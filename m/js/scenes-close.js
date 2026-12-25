// owner: C3
// Bespoke scenes for the close (plan 2.10, 3): signGuide (45), roomLattice (half 28, full 46), above (rise 47, last 48).
// The peak (46): every pledged dot is joined by one unbroken line, Bharat's line. The orange line from stop 28 starts
// again from its open end; the white flour line comes in from the left edge; they meet and the line comes home.
// A late pledge moves no dot already drawn: dot k sits at spiral place k for the whole talk (PQ.kit.hall), and
// Lattice.communal(n) changes only the gates next to the new dot (qa/lattice/growth.test.mjs).
// Before 46 the line never closes round the hall (2.1 rule 6a): stop 28 stops it at 94 per cent.
// On screen the drawing is the "pledge mark" (OWNER RULING 3). Code ids keep `lattice`.
(function (PQ) {
  'use strict';
  PQ.S = PQ.S || {};
  var K = PQ.kit;
  if (!K) return;
  function SEED() { return (PQ.META && PQ.META.latticeSeed) || 26; }
  function address() { var b = (PQ.META && PQ.META.base) || ''; return b.replace(/^https?:\/\//, '').replace(/\/$/, '') + '/join'; }
  function counts(cn) { var j = Math.max(0, K.val('{joined}', cn) || 0), s = Math.max(0, K.val('{signed}', cn) || 0); return { joined: Math.max(j, s), signed: s }; }
  // Swap a line's points in place, keeping how far it is drawn and how it looks.
  function reline(b, L, pts, o) {
    var keep = { a: L.a, p0: L.p0, p1: L.p1, show: L.show, top: L.top, ink: L.ink };
    Object.assign(L, K.flour(pts, Object.assign({ stage: b.stage }, o || {})), keep);
  }
  function qr(host, x, y, s, labels) {
    if (!(PQ.META && PQ.META.qr)) return null;
    var p = K.el('div', 'sx-qr', host); p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.width = p.style.height = s + 'px';
    var img = K.el('img', '', p); img.src = PQ.META.qr; img.alt = 'QR code to join'; labels.push(p); return p;
  }

  // ====================================================================== signGuide (45)
  // One phone, enlarged, as a guide: a 5 by 5 grid of dots, a finger touching some of them, and one line finding its
  // way round exactly those. Pledges from the hall arrive beside it, each a small pledge mark that shrinks into a dot.
  var MARKS = [ // touched cells; each set is joined, so the line resolves to one loop
    ['2,0', '2,1', '1,2', '2,2', '3,2', '2,3', '2,4'],
    ['1,1', '2,1', '3,1', '1,2', '2,2', '3,2', '1,3', '2,3', '3,3'],
    ['0,1', '1,1', '1,2', '2,2', '3,2', '3,3', '4,3']
  ];
  PQ.S.signGuide = function (host, api) {
    host.classList.add('sx-sign');
    var seen = -1;
    return K.scene(host, api, function (c) {
      var b = c.b, A = K.area(b, 'hall'), port = A.port;
      var ph = port ? Math.min(A.h, A.w * 1.6) : Math.min(A.h, A.w * 1.5), pw = ph * .52, px = port ? A.cx - pw / 2 : A.x + A.w - pw - A.w * .06, py = A.cy - ph / 2;
      var gu = pw * .17, gx0 = px + (pw - gu * 5) / 2, gy0 = py + ph * .3, grid = [], i, j;
      for (j = 0; j < 5; j++) for (i = 0; i < 5; i++) grid.push(b.dot(gx0 + (i + .5) * gu, gy0 + (j + .5) * gu, { ink: 'fg', r: Math.max(b.dotR(), gu * .11), a: .85 }));
      b.before = function (x) { // the phone: an outline only, so it reads as a guide and not a product shot
        x.globalAlpha = .7; x.strokeStyle = b.colour('fg2'); x.lineWidth = b.stage ? 4 : 2;
        x.beginPath(); if (x.roundRect) x.roundRect(px, py, pw, ph, pw * .12); else x.rect(px, py, pw, ph); x.stroke();
        x.beginPath(); x.moveTo(px + pw * .4, py + ph * .045); x.lineTo(px + pw * .6, py + ph * .045); x.stroke(); x.globalAlpha = 1;
      };
      var loops = MARKS.map(function (m, q) {
        var k = K.lattice({ mask: m, size: 5 }, { seed: SEED() + q, crossing: .5 }); if (!k) return null;
        return { cells: m.map(function (s) { var p = s.split(',').map(Number); return p[1] * 5 + p[0]; }), line: b.line(K.loopPts(k.trace()[0], gu, gx0, gy0), { ink: 'line', w: 5, p1: 0 }) };
      }).filter(Boolean);
      var finger = b.dot(px + pw * .8, py + ph * .9, { ink: 'fg', r: gu * .34, a: 0, heap: false });
      var ring = b.dot(finger.x, finger.y, { ink: 'fg', fill: 0, r: gu * .34, a: 0, heap: false });
      // the finished picture: the first mark, drawn
      if (loops[0]) { loops[0].cells.forEach(function (k) { grid[k].ink = 'line'; grid[k].a = 1; }); loops[0].line.p1 = 1; }
      // pledges from the hall land in quiet rows left of the phone (above the stop's words on a phone)
      var tray = port ? { x: A.x, w: A.w, y: py - b.H * .03, dir: -1 } : { x: A.x, w: px - A.x - A.w * .1, y: A.y + A.h - b.dotR() * 2, dir: -1 }, landed = 0;
      function spot(n) { var step = b.dotR() * 4.2, cols = Math.max(4, Math.floor(tray.w / step)); return [tray.x + (n % cols + .5) * step, tray.y + tray.dir * Math.floor(n / cols) * step]; }
      function arrive(n) {
        if (landed >= 60) return; // the rows hold sixty; the full count is in the stop's words
        var at = spot(landed++), mk = K.lattice({ mask: MARKS[n % MARKS.length], size: 5 }, { seed: SEED() + 9 + n }), u = b.dotR() * 2;
        var dot = b.dot(at[0], at[1], { ink: 'line', r: b.dotR() });
        if (!mk || c.reduce || !window.gsap) { b.draw(); return; }
        var ox = at[0] - 2.5 * u, oy = at[1] - 2.5 * u - b.dotR() * 9, L = b.line(K.loopPts(mk.trace()[0], u, ox, oy), { ink: 'line', w: 4, min: 4, max: 4.5, grain: false });
        var g = { s: 1 }, base = L.pts.map(function (p) { return p.slice(); }), cx = at[0], cy = oy + 2.5 * u;
        dot.s = 0;
        gsap.timeline()
          .fromTo(L, { p1: 0 }, { p1: 1, duration: .7, ease: 'none' })
          .to(g, { s: 0, duration: .55, ease: 'power3.in', onUpdate: function () {
            var p = base.map(function (q) { return [cx + (q[0] - cx) * g.s, cy + (q[1] - cy) * g.s + (at[1] - cy) * (1 - g.s)]; });
            reline(b, L, p, { w: 4, min: 4, max: 4.5, grain: false });
          } }, '+=.25')
          .set(L, { show: false }).to(dot, { s: 1, duration: .35, ease: 'back.out(3)' }, '-=.1');
      }
      return { idle: .03, play: function (tl) {
        loops.forEach(function (Lp) { Lp.line.p1 = 0; }); grid.forEach(function (d) { d.ink = 'fg'; d.a = .85; });
        K.arrive(tl, grid, 0, { each: .02 });
        tl.to([finger, ring], { a: function (k) { return k ? .9 : .28; }, duration: .3 }, .7);
        var t = 1;
        loops.forEach(function (Lp, q) { // three marks: touched dot by dot, then the line finds its way round them
          Lp.cells.forEach(function (k) {
            var d = grid[k];
            tl.to([finger, ring], { x: d.x, y: d.y, duration: .32, ease: 'power2.inOut' }, t);
            tl.set(d, { ink: 'line', a: 1 }, t + .3); tl.fromTo(d, { s: 1.6 }, { s: 1, duration: .3, ease: 'back.out(3)' }, t + .3);
            t += .38;
          });
          tl.to([finger, ring], { x: px + pw * .8, y: py + ph * .92, duration: .5, ease: 'power2.inOut' }, t);
          tl.fromTo(Lp.line, { p1: 0 }, { p1: 1, duration: 1.4, ease: 'power1.inOut' }, t + .1);
          t += 2.6;
          if (q < loops.length - 1) {
            tl.to(Lp.line, { a: 0, duration: .4 }, t - .4); tl.set(Lp.line, { p1: 0, a: 1 }, t);
            Lp.cells.forEach(function (k) { tl.set(grid[k], { ink: 'fg', a: .85 }, t); });
          }
        });
        tl.to([finger, ring], { a: 0, duration: .4 }, t);
      }, live: function (cn) {
        var s = counts(cn).signed;
        if (seen >= 0 && s > seen) for (var n = seen; n < s && n < seen + 12; n++) arrive(n);
        seen = s;
      } };
    });
  };

  // ====================================================================== roomLattice: half (28), full (46)
  var MEET = .62;
  // The room's square: tall, right of the words, the same at 28 and 46 so the dots keep their places between them.
  function roomBox(b) {
    var A = K.area(b, 'hall'); if (A.port) return A;
    var h = Math.min(b.H * .86, b.W * .56), cx = b.W * .66, cy = b.H * .5, B = { x: cx - h / 2, y: cy - h / 2, w: h, h: h, cx: cx, cy: cy };
    return B;
  }
  PQ.S.roomLattice = function (host, api) {
    host.classList.add('sx-room');
    var st = { signed: -1, joined: -1 };
    return K.scene(host, api, function (c) {
      var b = c.b, full = c.state === 'full', A = roomBox(b), N = counts(K.counters()), cap = Math.max(N.joined, (PQ.META && PQ.META.seats) || 600);
      var H = K.hall(Math.max(N.joined, 1), cap, A), u = H.unit, r = K.hallR(b, u), ds = [], i;
      function loose(k) { var q = K.rng(1000 + k); return [(q() - .5) * u * 1.1, (q() - .5) * u * 1.1]; } // the same jitter for the same place, every time
      function placeDot(k, signed) {
        var p = H.pts[k], j = signed ? [0, 0] : loose(k), d = ds[k] || (ds[k] = b.dot(0, 0, { ink: 'fg', r: r }));
        d.x = p[0] + j[0]; d.y = p[1] + j[1]; d.ink = signed ? 'flour' : 'fg'; d.a = signed ? 1 : .4; d.r = signed ? rS() : r * .9;
        return d;
      }
      // the line round the first n places, starting at its leftmost point (where the flour line comes in)
      function loopFor(n) {
        if (n < 1 || !window.Lattice) return null;
        var cm = Lattice.communal(n, SEED()), loop = cm.lattice.trace()[0], rr = (cm.size - 1) / 2, ox = H.cx - (rr + .5) * u, oy = H.cy - (rr + .5) * u, best = 0;
        for (var q = 1; q < loop.length; q++) if (loop[q][0] < loop[best][0] || (loop[q][0] === loop[best][0] && loop[q][1] > loop[best][1])) best = q;
        return K.loopPts(loop, u, ox, oy, best);
      }
      function entryPts(p0) { var e = world(-12, b.H * .49), m = world(b.W * .3, b.H * .5); return K.smooth([e, [Math.min(m[0], p0[0] - u * 3), (e[1] * 2 + p0[1]) / 3], p0], 8); }
      var s = Math.min(N.signed, H.pts.length), pts = loopFor(s);
      function zoomFor(n) { var sz = 2 * (Math.ceil(Math.sqrt(Math.max(1, n) / 2)) + 1) + 1; return K.clamp(Math.min(A.w, A.h) / ((sz + 4) * u), 1, 2.4); }
      var view = { s: zoomFor(s), x: H.cx, y: H.cy }; b.view = view;
      // sizes on screen (the camera keeps radii and widths in screen px): 10 px dots and a 4 px line at the floor,
      // never so large that the line has no room between the dots
      function rS() { return K.clamp(u * view.s * .2, b.stage ? 5 : 2.5, 9); }
      function lw() { return K.clamp(u * view.s * .17, b.stage ? 4 : 2, 6); }
      function world(sx, sy) { return [view.x + (sx - view.x) / view.s, view.y + (sy - view.y) / view.s]; }
      for (i = 0; i < H.pts.length; i++) placeDot(i, i < s);
      var opts = { w: lw(), min: lw(), max: lw() * 1.3 }, orange = b.line(pts || [[0, 0], [1, 0]], Object.assign({ ink: 'line' }, opts)), white = null, entry = null;
      if (!pts) orange.show = false;
      st.signed = s; st.joined = N.joined;
      var trayDots = [], lbl = null;
      if (!full) {
        // stop 28: the line has gone round the pledged dots so far and stops, its end open. The tray, large: three of seven.
        orange.p1 = .94;
        var L = K.area(b, 'left'), tg = A.port ? b.W * .1 : Math.min(L.w / 7.4, b.H * .085), tx = A.port ? b.W * .5 - 3 * tg : L.x + tg * .5, ty = A.port ? A.y + A.h + b.H * .05 : L.cy;
        for (i = 0; i < 7; i++) trayDots.push(b.dot(tx + i * tg, ty, { ink: i < 3 ? 'line' : 'fg', fill: i < 3 ? 1 : 0, r: tg * .26, heap: false }));
      } else {
        // stop 46: the white line comes in from the left edge to the loop's start and runs backward to meet the orange
        var Lf = K.area(b, 'left');
        lbl = A.port ? c.lbl(address(), b.W * .5, Math.min(b.H * .9, A.y + A.h + b.H * .035), 'kt-center sx-addr') : c.lbl(address(), Lf.x, Lf.y + Lf.h * .8, 'sx-addr');
        if (pts) {
          entry = b.line(entryPts(pts[0]), Object.assign({ ink: 'flour', a: .55 }, opts, { w: 4.5 }));
          white = b.line(pts, Object.assign({ ink: 'flour', show: false }, opts));
        }
      }
      function grow(cn, animate) { // a late pledge: the next place is taken in; nothing already drawn moves
        var N2 = counts(cn), j2 = Math.min(N2.joined, cap), k;
        if (j2 > st.joined) { H = K.hall(j2, cap, A); for (k = st.joined; k < j2; k++) { var d = placeDot(k, k < st.signed); if (animate && window.gsap && !c.reduce) gsap.from(d, { s: 0, duration: .4, ease: 'back.out(2.4)' }); } st.joined = j2; }
        var s2 = Math.min(N2.signed, H.pts.length);
        if (s2 <= st.signed) { b.draw(); return; }
        for (k = st.signed; k < s2; k++) {
          var dq = placeDot(k, true);
          if (animate && window.gsap && !c.reduce) { var lj = loose(k); gsap.from(dq, { x: dq.x + lj[0], y: dq.y + lj[1], duration: .6, ease: 'power3.out' }); b.puff(dq.x, dq.y, 'line'); }
        }
        st.signed = s2;
        var np = loopFor(s2); if (!np) return;
        var z = zoomFor(s2); if (z < view.s - .01) { if (animate && window.gsap && !c.reduce) gsap.to(view, { s: z, duration: 1.2, ease: 'power2.inOut' }); else view.s = z; }
        reline(b, orange, np, opts); orange.show = true;
        if (white) reline(b, white, np, opts);
        if (entry) reline(b, entry, entryPts(np[0]), Object.assign({}, opts, { w: 4.5 }));
        b.draw();
      }
      var running = false;
      return { idle: full ? .025 : .04, play: function (tl) {
        var dsS = ds.slice(0, st.signed), dsU = ds.slice(st.signed);
        K.arrive(tl, dsS, 0, { from: 'center', each: Math.min(.01, .9 / Math.max(1, dsS.length)) });
        K.arrive(tl, dsU, .3, { from: 'edges', each: Math.min(.01, .9 / Math.max(1, dsU.length)) });
        if (!full) {
          tl.fromTo(orange, { p1: 0 }, { p1: .94, duration: 3.2, ease: 'power1.inOut' }, .6);
          K.arrive(tl, trayDots, 1.2, { each: .1 });
          return;
        }
        // the peak: the orange starts again from where stop 28 left it, faster and faster; the white meets it
        running = true;
        tl.set(lbl, { opacity: 0 }, 0);
        if (white) tl.set(white, { show: true, a: 1, p0: 1, p1: 1 }, 0);
        tl.fromTo(orange, { p1: .3 }, { p1: MEET, duration: 9, ease: 'power2.in' }, .8);
        if (entry) tl.fromTo(entry, { p1: 0, a: 1 }, { p1: 1, duration: 1.6, ease: 'power1.in' }, .9);
        if (white) tl.fromTo(white, { p0: 1 }, { p0: MEET, duration: 7.3, ease: 'power2.in' }, 2.5);
        tl.call(function () { if (PQ.bus) PQ.bus.emit('sfx', { name: 'chord' }); }, null, 9.8);
        tl.set(orange, { p1: 1 }, 9.8); // one line now, home
        if (white) tl.to(white, { a: 0, duration: 1.1, ease: 'power1.inOut' }, 9.8);
        if (entry) tl.to(entry, { a: .55, duration: 1.1 }, 9.8);
        if (dsS.length) tl.fromTo(dsS, { s: 1 }, { s: 1.3, duration: .3, yoyo: true, repeat: 1, ease: 'power2.out', stagger: { each: Math.min(.002, .8 / dsS.length) } }, 9.85);
        tl.to(lbl, { opacity: 1, duration: .8 }, 11);
        tl.call(function () { running = false; grow(K.counters(), true); }, null, 11);
      }, live: function (cn) {
        if (running) return; // the line finishes first, then takes the late pledges in
        grow(cn, true);
      }, leave: function () { running = false; } };
    });
  };

  // ====================================================================== above: rise (47), last (48)
  // The camera lifts straight up. The hall's line becomes one loop in a larger drawing: the thread that has run from
  // slide to slide since stop 1. Forty-eight dots on it, one per stop, with the act words beside them.
  function path48(A0) {
    var A = { x: A0.x + A0.w * .02, y: A0.y + A0.h * .1, w: A0.w * .96, h: A0.h * .8, port: A0.port }, S = (PQ.SLIDES || []).filter(function (s) { return s.n >= 1 && s.n <= 48; }).sort(function (a, z) { return a.n - z.n; });
    var cols = A.port ? 6 : 12, rows = Math.ceil(48 / cols), cw = A.w / cols, rh = A.h / rows, dots = [], line = [], k;
    for (k = 0; k < 48; k++) {
      var row = Math.floor(k / cols), col = row % 2 ? cols - 1 - (k % cols) : k % cols, sl = S[k] || {}, e = sl.edge || { in: [0, .5], out: [1, .5] };
      dots.push({ x: A.x + (col + .5) * cw, y: A.y + (row + .5) * rh + ((e.out[1] + e.in[1]) / 2 - .5) * rh * .5, n: k + 1, act: sl.act });
    }
    for (k = 0; k < 48; k++) { // between two stops the thread dips by the first stop's out edge, or turns at a row's end
      var d = dots[k], nx = dots[k + 1], ed = (S[k] || {}).edge || { out: [1, .5] };
      line.push([d.x, d.y]);
      if (nx) line.push(Math.abs(d.y - nx.y) < rh * .6 ? [(d.x + nx.x) / 2, (d.y + nx.y) / 2 + (ed.out[1] - .5) * rh * .7] : [d.x + (Math.floor(k / cols) % 2 ? -cw * .5 : cw * .5), (d.y + nx.y) / 2]);
    }
    return { dots: dots, pts: K.smooth(line, 8), rh: rh, cw: cw };
  }
  PQ.S.above = function (host, api) {
    host.classList.add('sx-above');
    var seen = -1;
    return K.scene(host, api, function (c) {
      var b = c.b, A = c.A, last = c.state === 'last', P = path48(A), words = {}, shown = {}, i;
      (PQ.ACTS || []).forEach(function (a) { words[a.id] = a.word; });
      var thread = b.line(P.pts, { ink: 'flour', w: 4.5, min: 4, max: 5, a: .8 });
      var ds = P.dots.map(function (d) { return b.dot(d.x, d.y, { ink: d.n === 46 ? 'line' : 'flour', r: b.dotR() * (d.n === 46 ? 1.5 : 1.05) }); });
      P.dots.forEach(function (d) { // each act's own word, beside its first stop
        var w = words[d.act]; if (!w || w === 'PREQUATE' || shown[w]) return; shown[w] = 1;
        c.lbl(w, d.x, d.y - P.rh * .34, 'kt-center sx-act');
      });
      // the hall's line, small, round stop 46's dot
      var d46 = P.dots[45], N = counts(K.counters());
      if (N.signed > 0 && window.Lattice) {
        var cm = Lattice.communal(Math.min(N.signed, 1500), SEED()), R = Math.min(P.rh, P.cw) * .42, mu = 2 * R / cm.size;
        b.line(K.loopPts(cm.lattice.trace()[0], mu, d46.x - R, d46.y - R), { ink: 'line', w: 4, min: 4, max: 4, grain: false });
        ds[45].a = 0;
      }
      // stop 48: new dots outside the drawing's edge, one each time someone shares; the line reaches out to them
      var reach = [];
      function addShared(k, animate) {
        if (reach.length >= 240) return;
        var q = K.rng(500 + k), side = q(), t = q(), x = A.x + A.w * (.04 + t * .92), y = side < .5 ? A.y + q() * A.h * .05 : A.y + A.h * (.95 + q() * .05); // just outside the drawing, above or below it
        var near = P.dots.reduce(function (m, d) { return Math.hypot(d.x - x, d.y - y) < Math.hypot(m.x - x, m.y - y) ? d : m; }, P.dots[0]);
        var d = b.dot(x, y, { ink: 'flour', r: b.dotR() }), L = b.line([[near.x, near.y], [(near.x + x) / 2, (near.y + y) / 2 + 6], [x, y]], { ink: 'flour', w: 4, min: 4, max: 4, a: .45, grain: false });
        reach.push(L);
        if (animate && window.gsap && !c.reduce) { gsap.fromTo(L, { p1: 0 }, { p1: 1, duration: .8, ease: 'power2.out' }); gsap.from(d, { s: 0, duration: .45, ease: 'back.out(2.4)', delay: .6 }); }
      }
      if (last) {
        var sh = Math.max(0, K.val('{shared}') || 0); for (i = 0; i < sh; i++) addShared(i, false); seen = sh;
        var qs = Math.max(b.H * .1, 64);
        qr(c.host, b.W * .955 - qs, b.H * .93 - qs * 1.05, qs, c.labels);
        c.lbl(address(), b.W * .955, b.H * .965, 'kt-right sx-addr-sm');
      }
      return { idle: .03, play: function (tl) {
        if (!last) {
          tl.fromTo(b.view, { s: 7, x: d46.x, y: d46.y }, { s: 1, duration: 3.6, ease: 'power3.inOut' }, 0);
          tl.fromTo(thread, { p0: .9, p1: .96 }, { p0: 0, p1: 1, duration: 3.2, ease: 'power2.inOut' }, .2);
          K.arrive(tl, ds.filter(function (d, k) { return k !== 45; }), .6, { each: .03 });
          c.labels.forEach(function (e, k) { tl.fromTo(e, { opacity: 0 }, { opacity: 1, duration: .5, clearProps: 'opacity' }, 2.4 + k * .12); });
        } else if (reach.length) {
          tl.fromTo(reach, { p1: 0 }, { p1: 1, duration: .8, stagger: Math.min(.03, 1.5 / reach.length) }, .2);
        }
      }, live: function (cn) {
        if (!last) return;
        var sh = Math.max(0, K.val('{shared}', cn) || 0);
        for (var k = Math.max(0, seen); k < sh && k < seen + 30; k++) addShared(k, true);
        seen = Math.max(seen, sh); b.draw();
      } };
    });
  };
})(window.PQ = window.PQ || {});
