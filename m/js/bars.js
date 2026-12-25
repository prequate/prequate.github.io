// owner: D
// The stage picture for any moment kind, as dots (plan 4.4, 2.10 scene 8, 7.3, 7.4).
//   PQ.bars.mount(el, moment)  -> { open(), tally(t), reveal(t), counters(c), enter(dir), leave() }
//       moment: an id from PQ.MOMENTS, or { id }. It listens to the bus by itself, so a caller may only mount it.
//   PQ.S.bars(el, api)          the scene for stops 16, 21, 25, 30, 33 (states histogram, two, four, groups).
// Phases: idle (the question only: a faint scale), open (each answer is a dot gathering on a ring, with the count;
// no split is shown, so nobody anchors on it), reveal (every dot flies to its column). Live tallies keep easing in.
// Tally shapes are gavs__tally's (supabase/migrations/0001_gavs.sql):
//   predict {n, bins[], median, guess_avg}  vote/pick {n, counts[]}  match {n, fields[[...]]}  words {n, words[{t,c}]}
//   tap/do {n}. A typed show-of-hands count arrives with manual: true.
// Free scroll reads PQ.RESULTS.moments[id] (results.js); null shows the question only (4.1).
// Typed words are drawn with textContent only (7.3). Needs PQ.sc from scenes-fn.js.
(function (PQ) {
  PQ.S = PQ.S || {};
  var sc = PQ.sc;
  if (!sc) { PQ.bars = { mount: function () { return null; } }; return; }
  var clamp = sc.clamp, lerp = sc.lerp, seg = sc.seg, E = sc.ease;

  var LAYOUT = { predict: 'histogram', vote: 'cols', pick: 'pick', match: 'groups', words: 'words', tap: 'field', do: 'field' };
  var NEED = 3;    // stop 30 sorts the hall by the fourth question: what you need most

  function build(v, mid, layoutName) {
    var C = v.col, ctx = v.ctx, m = (PQ.MOMENTS || {})[mid] || { kind: 'vote', options: [] };
    var kind = m.kind, lay = layoutName || LAYOUT[kind] || 'cols';
    if (lay === 'two' || lay === 'four') lay = 'cols' + (lay === 'two' ? '2' : '4');
    var st = { phase: 'idle', tally: null, revealT: 0, joined: 0, date: '' };
    var dots = [], L = {}, lastT = null;
    var spec = m.spec || {};

    // ---------------- words on the layer
    var numN = v.text('sc-num sc-pooln', '0'), numL = v.text('sc-lab sc-pooll', 'answers'),
      foot = v.text('sc-lab sc-foot', '');
    numN.setAttribute('data-sc-num', 'hall'); foot.setAttribute('data-sc-num', 'hall');
    var colLabs = [], colNums = [], extra = {};

    function options() {
      if (kind === 'predict') return null;
      if (kind === 'match') { var f = (m.options || [])[lay === 'groups' ? NEED : 0]; return f ? f.options.map(function (o) { return o.label; }) : []; }
      return (m.options || []).map(function (o) { return o.label; });
    }
    var OPTS = options();
    var K = kind === 'predict' ? (spec.bins || 10) : OPTS ? OPTS.length : 0;

    if (kind === 'predict') {
      var lo = spec.min || 0, hi = spec.max == null ? 10 : spec.max, nb = K, centred = nb === hi - lo + 1;
      L.vx = function (val) { var f = (val - lo) * nb / (hi - lo + 1); return L.x0 + L.colW * (f + (centred ? 0.5 : 0)); };
      var step = centred ? 1 : v.narrow ? 60 : 30;   // phones: fewer ticks so the labels never touch
      for (var val = lo; val <= hi; val += step) {
        var tl = v.text('sc-lab sc-tick', String(val) + (val + step > hi && !centred ? ' days' : ''));
        tl.setAttribute('data-sc-num', 'axis'); tl._val = val; colLabs.push(tl);
      }
      extra.med = v.text('sc-lab sc-mark', ''); extra.med.setAttribute('data-sc-num', 'hall');
      extra.gs = v.text('sc-lab sc-mark2', ''); extra.gs.setAttribute('data-sc-num', 'hall');
    } else if (lay === 'cols2') {
      (m.options || []).forEach(function (o, i) {
        var c = v.text('sc-card sc-opt2'), b = document.createElement('b'); b.textContent = o.label;
        var p = document.createElement('span'); p.textContent = o.text || o.label;
        c.appendChild(b); c.appendChild(p); c.setAttribute('data-sc-num', 'copy'); colLabs.push(c);
        var n = v.text('sc-num sc-coln', ''); n.setAttribute('data-sc-num', 'hall'); colNums.push(n);
      });
    } else if (lay === 'pick' || lay === 'words') {
      // labels made as data arrives (words) or now (pick)
      if (lay === 'pick') OPTS.forEach(function (o) { var e = v.text('sc-lab sc-optl', o); e.setAttribute('data-sc-num', 'copy'); colLabs.push(e); });
    } else if (lay !== 'field') {
      OPTS.forEach(function (o) {
        var e0 = v.text('sc-lab sc-optl', o); e0.setAttribute('data-sc-num', 'copy'); colLabs.push(e0);
        var n = v.text('sc-num sc-coln', ''); n.setAttribute('data-sc-num', 'hall'); colNums.push(n);
      });
    }
    if (lay === 'groups') {     // four switches: the hall's most common answer to each question
      extra.sw = (m.options || []).map(function (f, i) {
        var row = v.text('sc-swrow'), q = document.createElement('div'); q.className = 'sc-swq'; q.textContent = f.q;
        var a = document.createElement('div'); a.className = 'sc-swa'; a.textContent = ' ';
        row.appendChild(q); row.appendChild(a); row._a = a; row.setAttribute('data-sc-num', 'axis'); return row;
      });
    }
    if (lay === 'cols4') {      // stop 33: ten questions circle one tired dot; each comes back filled, half or hollow
      extra.orbit = true;
    }

    // ---------------- data -> per-column counts
    function counts() {
      var t = st.tally;
      if (!t) return null;
      if (kind === 'predict') return (t.bins || []).slice(0, K);
      if (kind === 'match') { var f = t.fields && t.fields[lay === 'groups' ? NEED : 0]; return f ? f.slice(0, K) : null; }
      if (kind === 'vote' || kind === 'pick') return (t.counts || []).slice(0, K);
      return null;
    }
    function answered() { var t = st.tally; return t && t.n != null ? +t.n : 0; }

    // ---------------- geometry
    function layout() {
      // On a phone the answer count runs across the top, so everything else starts one line lower.
      colLabs.forEach(function (c) { c._h = 0; });   // label heights are read again after a resize
      var R = L.R = v.narrow ? { x: v.R.x, y: v.R.y + v.fs * 1.7, w: v.R.w, h: v.R.h - v.fs * 1.7 } : v.R;
      L.area = { x: R.x, y: R.y, w: R.w, h: R.h };
      if (lay === 'cols4' && !v.narrow) L.area = { x: R.x + R.w * 0.3, y: R.y, w: R.w * 0.7, h: R.h };
      if (lay === 'groups' && !v.narrow) L.area = { x: R.x + R.w * 0.4, y: R.y + v.fs * 1.4, w: R.w * 0.6, h: R.h - v.fs * 1.4 };
      if (lay === 'groups' && v.narrow) {   // phones: the four switches stack first, the six groups fill what is left
        extra.sw.forEach(function (row) { row.style.width = R.w + 'px'; });
        var swH = extra.sw.reduce(function (h, row) { return h + row.offsetHeight + v.fs * 0.3; }, 0);
        L.area = { x: R.x, y: R.y + swH + v.fs * 0.4, w: R.w, h: R.h - swH - v.fs * 0.4 };
      }
      if (lay === 'cols4' && v.narrow) L.area = { x: R.x, y: R.y + R.h * 0.22, w: R.w, h: R.h * 0.78 };
      var A = L.area;
      L.x0 = A.x; L.x1 = A.x + A.w;
      L.colW = K ? A.w / K : A.w;
      var labH = v.fs * (lay === 'cols4' || lay === 'cols' ? 2.6 : 1.4);
      L.yb = A.y + A.h - labH - v.fs * 0.3;
      L.yt = A.y + (kind === 'predict' ? v.fs * 4.2 : v.fs * 1.6);
      if (lay === 'cols2') {
        L.colW = A.w / 2;
        colLabs.forEach(function (c) { c.style.width = (L.colW * 0.9) + 'px'; });
        L.cardH = Math.max.apply(null, colLabs.map(function (c) { return c.offsetHeight; }).concat([v.fs * 3]));   // the cards as they wrap
        L.yt = A.y + L.cardH + v.fs * (v.narrow ? 4 : 2.2); L.yb = A.y + A.h - v.fs * 0.2;   // phones: room for the count line under the cards
      }
      if (lay === 'cols' || lay === 'cols4') colLabs.forEach(function (c) { c.style.width = (L.colW * 0.94) + 'px'; });
      if (lay === 'groups') {
        var gc = v.narrow ? 2 : 3, gr = Math.ceil(K / gc);
        L.cell = [A.w / gc, A.h / gr];
        L.gpos = OPTS.map(function (o, i) { return [A.x + L.cell[0] * (i % gc + 0.5), A.y + L.cell[1] * Math.floor(i / gc) + L.cell[1] * 0.42]; });
        colLabs.forEach(function (c) { c.style.width = (L.cell[0] * 0.94) + 'px'; });
        var swW = v.narrow ? R.w : R.w * 0.36;
        extra.sw.forEach(function (row) { row.style.width = swW + 'px'; });
      }
      if (lay === 'pick') {
        var pc = v.narrow ? 3 : 4, pr = Math.ceil(K / pc);
        L.cell = [A.w / pc, A.h / pr];
        L.ppos = OPTS.map(function (o, i) { return [A.x + L.cell[0] * (i % pc + 0.5), A.y + L.cell[1] * Math.floor(i / pc) + L.cell[1] * 0.3]; });
        colLabs.forEach(function (c) { c.style.width = (L.cell[0] * 0.94) + 'px'; });
      }
      // the pool ring
      L.pc = [A.x + A.w / 2, lay === 'cols2' ? (L.yt + L.yb) / 2 : A.y + A.h * 0.5];
      L.pr = Math.min(A.w, (lay === 'cols2' ? L.yb - L.yt : A.h)) * 0.42;
      if (extra.orbit) L.orbit = v.narrow ? [R.x + R.w / 2, R.y + R.h * 0.1, Math.min(R.w * 0.2, R.h * 0.09)]
                                         : [R.x + R.w * 0.13, R.y + R.h * 0.45, Math.min(R.w * 0.1, R.h * 0.3)];
      relayout();
    }
    // spacing so the fullest column fits
    function relayout() {
      var c = counts() || [], max = Math.max.apply(null, c.concat([1])), n = Math.max(answered(), sum(c));
      var H = Math.max(10, L.yb - L.yt), W = lay === 'groups' ? L.cell[0] * 0.7 : lay === 'cols2' ? L.colW * 0.46 : L.colW * 0.78;
      if (lay === 'groups') H = L.cell[1] * 0.55;
      var sp = Math.min(46 * Math.max(0.5, v.s), W / 2, Math.sqrt(W * H / max));
      for (var k = 0; k < 40; k++) {
        var per = Math.max(1, Math.floor(W / sp)), rows = Math.ceil(max / per);
        if (rows * sp <= H) break;
        sp *= 0.94;
      }
      if (lay === 'groups') sp = Math.min(sp, Math.min(W, H) / (1.24 * Math.sqrt(max)));   // the fullest sunflower fits its cell
      L.sp = Math.max(4, sp); L.per = Math.max(1, Math.floor(W / L.sp)); L.dr = clamp(L.sp * 0.36, 2.2, 16 * Math.max(1, v.s));
      // pool spacing for n answers on rings inward from L.pr
      var cap = 0, psp = clamp(Math.sqrt(Math.PI * L.pr * L.pr * 0.75 / Math.max(1, n)), 7, 34 * Math.max(0.5, v.s));
      L.psp = psp; L.pdr = clamp(psp * 0.34, 2.2, 13 * Math.max(1, v.s));
      L.rings = [];
      for (var r = L.pr; r > L.pr * 0.45 && cap < 5000; r -= psp) { var k2 = Math.max(6, Math.floor(2 * Math.PI * r / psp)); L.rings.push([r, k2]); cap += k2; }
      L.cap = cap;
    }
    function sum(a) { var s = 0; for (var i = 0; i < a.length; i++) s += +a[i] || 0; return s; }
    function poolPos(i) {
      var k = 0, j = i;
      while (k < L.rings.length - 1 && j >= L.rings[k][1]) { j -= L.rings[k][1]; k++; }
      var ring = L.rings[k], a = -Math.PI / 2 + (j / ring[1]) * 2 * Math.PI + k * 0.37;
      return [L.pc[0] + Math.cos(a) * ring[0], L.pc[1] + Math.sin(a) * ring[0]];
    }
    function slotPos(col, j) {
      if (lay === 'groups') {
        var g = L.gpos[col];
        var d = L.sp * 0.62 * Math.sqrt(j + 0.5), a = j * 2.39996;
        return [g[0] + Math.cos(a) * d, g[1] + Math.sin(a) * d];
      }
      if (lay === 'pick') {
        var p = L.ppos[col], d2 = L.sp * 0.5 * Math.sqrt(j + 0.5), a2 = j * 2.39996;
        return [p[0] + Math.cos(a2) * d2, p[1] + Math.sin(a2) * d2];
      }
      if (lay === 'field') {
        var d3 = L.psp * 0.58 * Math.sqrt(j + 0.5), a3 = j * 2.39996;
        return [L.pc[0] + Math.cos(a3) * d3, L.pc[1] + Math.sin(a3) * d3];
      }
      var cx = L.x0 + L.colW * (col + 0.5), per = L.per;
      return [cx + ((j % per) - (per - 1) / 2) * L.sp, L.yb - L.sp * 0.55 - Math.floor(j / per) * L.sp];
    }

    // ---------------- dots: one per answer while open; one per vote at reveal
    function targets() {
      var c = counts(), n = answered(), out = [];
      if (st.phase === 'reveal' && c && lay !== 'field' && lay !== 'words') {
        var seq = [], idx = [];
        c.forEach(function (x, ci) { idx[ci] = 0; for (var q = 0; q < (+x || 0); q++) seq.push(ci); });
        var perm = sc.shuffle(range(seq.length), 2026);     // dots from all round the ring go to every column
        for (var d = 0; d < seq.length; d++) { var cc = seq[perm[d]]; out.push({ col: cc, pos: slotPos(cc, idx[cc]++) }); }
        return out;
      }
      if (lay === 'field') { for (var f = 0; f < n; f++) out.push({ col: 0, pos: slotPos(0, f) }); return out; }
      if (st.phase === 'open' || st.phase === 'reveal') for (var p = 0; p < Math.min(n, L.cap); p++) out.push({ col: -1, pos: poolPos(p) });
      return out;
    }
    function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
    function sync() {          // grow or shrink the dot list to match the targets; set each target
      var tg = targets(), now = v.now(), n0 = dots.length;
      var stagger = Math.min(0.012, 1.2 / Math.max(1, tg.length));
      for (var i = 0; i < tg.length; i++) {
        var d = dots[i];
        if (!d) {
          var from = st.phase === 'reveal' && lay !== 'field' ? [tg[i].pos[0], v.R.y - 20] : [tg[i].pos[0], tg[i].pos[1]];
          d = dots[i] = { x: from[0], y: from[1], a: 0, born: now + (i - n0) * Math.min(0.03, 0.6 / Math.max(1, tg.length - n0)) };
        }
        if (d.col !== tg[i].col && st.phase === 'reveal') d.delay = now + i * stagger * (tg.length > 150 ? 0.5 : 1);
        d.tx = tg[i].pos[0]; d.ty = tg[i].pos[1]; d.col = tg[i].col;
      }
      dots.length = tg.length;
      if (v.reduce || typeof sc.T === 'number') dots.forEach(function (d) { d.x = d.tx; d.y = d.ty; d.a = 1; d.born = -99; d.delay = 0; });
    }

    // ---------------- drawing
    function draw(t, amb) {
      var dt = lastT == null ? 0.016 : clamp(t - lastT, 0, 0.1); lastT = t;
      var ent = E.out(seg(t, 0, 0.5)), c = counts(), rev = st.phase === 'reveal' && (c || lay === 'field' || lay === 'words');
      var A = L.area, ghost = rev ? 1 : 0.4;
      var k = 1 - Math.exp(-dt * 7);
      // scale / columns
      if (kind === 'predict') {
        ctx.globalAlpha = ent * ghost; ctx.strokeStyle = C.fg2; ctx.lineWidth = Math.max(1.5, 2 * v.s);
        ctx.beginPath(); ctx.moveTo(L.x0, L.yb); ctx.lineTo(L.x1, L.yb); ctx.stroke(); ctx.globalAlpha = 1;
        colLabs.forEach(function (tl) {   // the last tick keeps inside the frame
          var w = tl._w || (tl._w = tl.offsetWidth), x = L.vx(tl._val), ax = x + w / 2 > v.R.x + v.R.w ? 1 : 0.5;   // width read once, not every frame
          v.put(tl, ax === 1 ? Math.min(x + w / 2, v.R.x + v.R.w) : x, L.yb + v.fs * 0.35, ax, 0, ent * ghost);
        });
      } else if (lay === 'cols' || lay === 'cols4') {
        ctx.globalAlpha = ent * ghost; ctx.strokeStyle = C.fg2; ctx.lineWidth = Math.max(1.5, 2 * v.s);
        ctx.beginPath(); ctx.moveTo(L.x0, L.yb); ctx.lineTo(L.x1, L.yb); ctx.stroke(); ctx.globalAlpha = 1;
        colLabs.forEach(function (lb, i) { v.put(lb, L.x0 + L.colW * (i + 0.5), L.yb + v.fs * 0.35, 0.5, 0, ent * (rev ? 1 : 0.6)); });
      } else if (lay === 'cols2') {
        colLabs.forEach(function (cd, i) { v.put(cd, L.x0 + L.colW * (i + 0.5), A.y, 0.5, 0, ent); });
      } else if (lay === 'groups') {
        colLabs.forEach(function (lb, i) { v.put(lb, L.gpos[i][0], L.gpos[i][1] + L.cell[1] * 0.36, 0.5, 0, ent * (rev ? 1 : 0.5)); });
        var big = c && rev ? c.indexOf(Math.max.apply(null, c)) : -1;
        colLabs.forEach(function (lb, i) { lb.classList.toggle('sc-top', i === big); });
        var R = L.R;
        extra.sw.forEach(function (row, i) {
          var f = st.tally && st.tally.fields && st.tally.fields[i], ans = ' ';
          if (f && rev) { var mx = Math.max.apply(null, f); if (mx > 0) ans = m.options[i].options[f.indexOf(mx)].label; }
          if (row._a._t !== ans) { row._a._t = ans; row._a.textContent = ans; row._a.classList.remove('sc-flip'); void row._a.offsetWidth; row._a.classList.add('sc-flip'); }
          var y = v.narrow ? R.y + extra.sw.slice(0, i).reduce(function (h, r) { return h + r.offsetHeight + v.fs * 0.3; }, 0) : R.y + i * (R.h / 4);
          v.put(row, R.x, y, 0, 0, ent);
        });
      } else if (lay === 'pick') {
        colLabs.forEach(function (lb, i) { v.put(lb, L.ppos[i][0], L.ppos[i][1] + L.cell[1] * 0.38, 0.5, 0, ent); });
      }
      // the orbit at stop 33: ten questions round one tired dot
      if (extra.orbit && L.orbit) {
        var o = L.orbit, rr0 = Math.max(4, o[2] * 0.13);
        sc.dot(ctx, o[0], o[1], rr0 * 1.6 * ent, { fill: C.fg, alpha: 0.85 });
        for (var q = 0; q < 10; q++) {
          var a = (q / 10) * 6.283 + (v.reduce ? 0 : amb * 0.35), cyc = v.reduce ? q : (amb * 0.8 + q * 0.7), ph = Math.floor(cyc) % 3;
          var dist = o[2] * (0.62 + 0.38 * (v.reduce ? 1 : Math.abs(Math.cos((cyc % 1) * Math.PI))));
          var x = o[0] + Math.cos(a) * dist, y = o[1] + Math.sin(a) * dist;
          sc.dot(ctx, x, y, rr0 * ent, ph === 0 ? { fill: C.fg } : ph === 1 ? { half: true, fill: C.fg, ring: C.fg } : { ring: C.fg, lw: Math.max(1.5, rr0 * 0.3) });
        }
      }
      // the dots
      var now = t;
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        if (now < d.born) continue;
        if (!d.delay || now >= d.delay) { d.x += (d.tx - d.x) * k; d.y += (d.ty - d.y) * k; }
        d.a = Math.min(1, d.a + dt * 5);
        if (v.reduce || typeof sc.T === 'number') { d.x = d.tx; d.y = d.ty; d.a = 1; }
        var r = d.col < 0 ? L.pdr : lay === 'field' ? L.psp * 0.3 : L.dr;
        var bob = v.reduce ? 0 : Math.sin(amb * 1.1 + i * 0.7) * 0.7 * Math.max(0.6, v.s);   // the hall breathes: a slow sub-pixel bob, never a reshuffle
        sc.dot(ctx, d.x, d.y + bob, r, { fill: lay === 'field' ? C.accent : C.fg, alpha: d.a * ent, orb: lay === 'field' });
      }
      // counts
      var n = answered();
      var pool = !rev && (st.phase === 'open' || st.phase === 'reveal');
      var ntxt = String(n);
      if (numN._t !== ntxt) { numN._t = ntxt; numN.textContent = ntxt; }
      v.put(numN, L.pc[0], L.pc[1], 0.5, 0.62, (pool || lay === 'field') && st.tally ? ent : pool ? ent : 0);
      if (numL._t !== (n === 1 ? 'answer' : 'answers')) { numL._t = n === 1 ? 'answer' : 'answers'; numL.textContent = numL._t; }
      v.put(numL, L.pc[0], L.pc[1] + v.fs * 0.2, 0.5, 0, pool ? ent : 0);
      if (rev && c && colNums.length) colNums.forEach(function (cn, i) {
        var s = String(c[i] || 0);
        if (cn._t !== s) { cn._t = s; cn.textContent = s; }
        var ca = ent * seg(sc.since(v, st.revealT), 0.6, 1.0), nc = c[i] || 0;
        if (lay === 'groups') {      // under its label, so it never meets the row above
          var gp = L.gpos[i], lb = colLabs[i];
          v.put(cn, gp[0], gp[1] + L.cell[1] * 0.36 + (lb ? lb._h || (lb._h = lb.offsetHeight) : v.fs * 1.2), 0.5, 0, ca);
        } else if (lay === 'pick') {
          var pp = L.ppos[i], rad = L.sp * 0.5 * Math.sqrt(nc + 0.5);
          v.put(cn, pp[0], pp[1] - rad - L.sp * 0.6, 0.5, 1, ca);
        } else {
          var h = Math.ceil(nc / L.per) * L.sp;
          v.put(cn, L.x0 + L.colW * (i + 0.5), L.yb - h - L.sp * 0.4, 0.5, 1, ca);
        }
      }); else colNums.forEach(function (cn) { v.put(cn, 0, 0, 0, 0, 0); });
      // predict markers: the hall's middle answer, and what the hall guessed about itself
      if (kind === 'predict') {
        var tl2 = st.tally, show = rev && tl2 && tl2.median != null;
        var ma = show ? seg(sc.since(v, st.revealT), 0.9, 1.3) : 0;
        if (show) {
          var mx2 = L.vx(+tl2.median), gx = tl2.guess_avg != null ? L.vx(+tl2.guess_avg) : null;
          sc.stroke(ctx, sc.poly([[mx2, L.yb], [mx2, L.yt - v.fs * 0.4]]), ma, C.accent, Math.max(3, 4 * v.s));
          if (gx != null) { ctx.setLineDash([Math.max(4, 8 * v.s), Math.max(4, 8 * v.s)]); sc.stroke(ctx, sc.poly([[gx, L.yb], [gx, L.yt + v.fs * 0.8]]), ma, C.fg, Math.max(2, 3 * v.s)); ctx.setLineDash([]); }
          var mt = 'Hall: ' + fmt(tl2.median), gt = gx != null ? 'Hall guessed: ' + fmt(tl2.guess_avg) : '';
          if (extra.med._t !== mt) { extra.med._t = mt; extra.med.textContent = mt; }
          if (extra.gs._t !== gt) { extra.gs._t = gt; extra.gs.textContent = gt; }
          var ax = mx2 > (L.x0 + L.x1) / 2 ? 1 : 0;
          v.put(extra.med, mx2 + (ax ? -1 : 1) * v.fs * 0.3, L.yt - v.fs * 0.4, ax, 1, ma);
          if (gx != null) { var gax = gx > (L.x0 + L.x1) / 2 ? 1 : 0; v.put(extra.gs, gx + (gax ? -1 : 1) * v.fs * 0.3, L.yt + v.fs * 0.8, gax, 0, ma); }
          else v.put(extra.gs, 0, 0, 0, 0, 0);
        } else { v.put(extra.med, 0, 0, 0, 0, 0); v.put(extra.gs, 0, 0, 0, 0, 0); }
      }
      // words: the hall's top words as labelled dots that grow with their count
      if (lay === 'words' && rev && st.tally && st.tally.words) drawWords(t, ent);
      // the line under it all: count, show of hands, the date in free scroll
      var ft = '';
      if (st.tally && (rev || lay === 'field')) {
        ft = st.tally.manual ? 'Show of hands' : n + (n === 1 ? ' answer' : ' answers');
        if (rev && !st.tally.manual && n < 10 && lay !== 'field') ft += '. Fewer than 10: show of hands.';
        if (st.date) ft += ' · GAVS, ' + st.date;
      }
      if (foot._t !== ft) { foot._t = ft; foot.textContent = ft; }
      v.put(foot, v.R.x + v.R.w, lay === 'cols2' ? L.area.y + L.cardH + v.fs * 0.5 : v.R.y, 1, 0, ft ? ent : 0);   // cols2: under the cards
    }
    function fmt(x) { x = +x; return Math.abs(x - Math.round(x)) < 0.05 ? String(Math.round(x)) : x.toFixed(1); }
    var wordNodes = [];
    function drawWords(t, ent) {
      var w = st.tally.words.slice(0, 8), max = Math.max.apply(null, w.map(function (x) { return x.c; }).concat([1]));
      var A = L.area, cols = v.narrow ? 2 : 4;
      w.forEach(function (x, i) {
        var node = wordNodes[i] || (wordNodes[i] = v.text('sc-lab sc-word', ''));
        var label = x.t.charAt(0) === '#' ? ((m.options || [])[+x.t.slice(1)] || {}).label || '' : x.t;
        if (node._t !== label) { node._t = label; node.textContent = label; }    // textContent only: typed words (7.3)
        var cx = A.x + A.w * ((i % cols) + 0.5) / cols, cy = A.y + A.h * (Math.floor(i / cols) + 0.4) / Math.ceil(w.length / cols);
        var r = L.pr * 0.16 * (0.35 + 0.65 * Math.sqrt(x.c / max)) * E.back(seg(sc.since(v, st.revealT), 0.1 * i, 0.1 * i + 0.6));
        sc.dot(ctx, cx, cy, r, { fill: i === 0 ? C.accent : C.fg });
        v.put(node, cx, cy + L.pr * 0.18, 0.5, 0, ent);
      });
      for (var j = w.length; j < wordNodes.length; j++) v.put(wordNodes[j], 0, 0, 0, 0, 0);
    }

    // ---------------- inputs
    function setPhase(p) {
      if (p === st.phase) return;
      st.phase = p;
      if (p === 'reveal') st.revealT = v.now();
      sync(); v.kick();
    }
    var api2 = {
      open: function () { setPhase(st.phase === 'reveal' ? 'reveal' : 'open'); },
      tally: function (t) { if (!t || t.ok === false) return; st.tally = t; relayout(); sync(); v.kick(); },
      reveal: function (t) { if (t && t.ok !== false) st.tally = t; relayout(); setPhase('reveal'); sync(); v.kick(); },
      counters: function (c) {
        if (!c) return;
        st.joined = +c.joined || 0;
        if ((kind === 'do' || kind === 'tap') && c.done && c.done[mid] != null) {
          st.tally = Object.assign({}, st.tally || {}, { n: +c.done[mid] });
          if (st.phase === 'idle') st.phase = 'open';
          relayout(); sync(); v.kick();
        }
      },
      state: function () { return st; }
    };
    v.on('moment:open', function (d) { if (d && d.id === mid) api2.open(); });
    v.on('moment:tally', function (d) { if (d && d.id === mid) api2.tally(d.tally); });
    v.on('moment:reveal', function (d) { if (d && d.id === mid) api2.reveal(d.results || st.tally); });
    v.on('stage:state', function (row) {
      if (!row || row.moment_id !== mid) return;
      if (row.phase === 'open') api2.open();
      if (row.phase === 'reveal') api2.reveal(row.results || st.tally);
    });
    v.on('counters', function (c) { api2.counters(c); });
    if (v.free) {           // free scroll: the snapshot, or the question only
      var res = PQ.RESULTS && PQ.RESULTS.moments && PQ.RESULTS.moments[mid];
      if (res && res.ok !== false) { st.tally = res; st.phase = 'reveal'; st.date = (PQ.META && PQ.META.date) || ''; }
    }
    return { END: 1.2, layout: function () { layout(); sync(); }, draw: draw, api: api2,
      // B's deck calls live({counters, tally, results, phase, moment, free}); a bare counters object also works.
      live: function (x) {
        if (!x) return;
        if (!('counters' in x || 'phase' in x || 'tally' in x || 'results' in x)) return api2.counters(x);
        if (x.counters) api2.counters(x.counters);
        if (x.moment && x.moment !== mid) return;
        if (x.tally) api2.tally(x.tally);
        if (x.phase === 'open') api2.open();
        if (x.phase === 'reveal') api2.reveal(x.results || x.tally || st.tally);
      },
      _reenter: function () { st.revealT = st.phase === 'reveal' && v.free ? 0.4 : st.revealT; dots.forEach(function (d) { if (st.phase === 'reveal' && v.free && !v.reduce) { d.x = d.tx; d.y = v.R.y - 20; d.delay = 0.4 + Math.random() * 0.8; } }); } };
  }

  // the bars scene: stops 16, 21, 25, 30, 33
  PQ.S.bars = function (el, api) {
    var mid = api && api.slide && api.slide.moment;
    var s = sc.mount('bars', el, api, function (v, state) {
      var lay = state === 'histogram' ? null : state === 'groups' ? 'groups' : state;
      return build(v, mid, lay);
    });
    var enter = s.enter;
    s.enter = function (dir) { var b = s._v.scene; if (b && b._reenter && (dir || 1) > 0) b._reenter(); enter(dir); };
    return s;
  };

  // the stage picture for any moment, for any caller
  PQ.bars = {
    mount: function (el, moment) {
      var id = typeof moment === 'string' ? moment : moment && moment.id;
      if (!id || !PQ.MOMENTS || !PQ.MOMENTS[id]) return null;
      var mode = document.documentElement.getAttribute('data-mode');
      var api = { stage: mode === 'stage', reduce: false, slide: { moment: id }, state: null };
      var s = sc.mount('bars', el, api, function (v) { return build(v, id, null); });
      s.enter(1);
      var b = s._v.scene.api;
      return { open: b.open, tally: b.tally, reveal: b.reveal, counters: b.counters, enter: s.enter, leave: s.leave };
    }
  };
})(window.PQ = window.PQ || {});
