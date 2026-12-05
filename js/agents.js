/* One terminal becomes a team of 40 agents. An animation of the pattern, not a recording.
   Usage: GAVS_AGENTS(emptyDiv). Runs only while on screen; honours prefers-reduced-motion. */
(function () {
  'use strict';

  var TABS = ['You', '3 agents', 'Checker', 'Sub\u00ADagents', 'ultra\u00ADcode']; // soft hyphens: clean break on very small phones
  var CAP = [
    'One prompt, in plain English.',
    'Three agents start at once, each in its own pane.',
    'A fourth agent checks the work and tries to break it.',
    'Each agent opens three of its own. One in every three checks.',
    'One person. A team of 40. You still sign the work.'
  ];
  var DUR = [3500, 3500, 5000, 3500, 5000]; // the checker and the finale get longer so the payoff can be read
  var HOLD = 12000, TICK = 100, MAXL = 12;
  var RATE = [0, 0.8, 0.5, 2.5, 5]; // streamed lines per tick, per step
  var PROMPT = 'Chase every overdue invoice this month. Then check the work.';

  // Main pane script per step: [ms after the step starts, line]. A line is [verb, text, tone].
  var SC = [
    [[0, ['$', 'claude', 'dim']], [400, ['>', PROMPT, 'prompt']]],
    [[0, ['·', 'launching 3 agents in parallel', 'em']], [500, ['·', 'Reader · Writer · Analyst', 'em']]],
    [[0, ['·', 'launching checker', 'em']], [3000, ['·', '2 errors found and fixed', 'ok']]],
    [[0, ['·', 'each agent opens 3 of its own', 'em']], [500, ['·', 'one in every three checks', 'em']]],
    [[0, ['>', 'ultracode', 'prompt']], [500, ['·', 'each subagent opens 3 more', 'em']], [1200, ['·', '40 panes working', 'em']]]
  ];
  var CHECK = [
    [300, ['Check', 'amount · invoice_004 · ok', 'ok']],
    [650, ['Check', 'amount · invoice_011 · ok', 'ok']],
    [1000, ['Check', 'amount · invoice_017 · MISMATCH ₹18,000', 'x'], 'hit'],
    [1400, ['Check', 'language · draft_09 · Hindi sent to a Kannada customer', 'x']],
    [1800, ['Fix', 'invoice_017 · ₹1,62,000 → ₹1,44,000']],
    [2150, ['Fix', 'draft_09 · rewritten in ಕನ್ನಡ']],
    [2500, ['Check', 'totals · 40 invoices · ok', 'ok']],
    [2900, ['', '2 errors fixed before anything was sent', 'hi'], 'stamp']
  ];
  var AG = [
    ['Reader · 40 invoice PDFs', 'read', ['PDFs 1–20', 'PDFs 21–40', 'Check totals'], ['read', 'read', 'check']],
    ['Writer · Kannada, Hindi, English', 'write', ['Kannada', 'Hindi + English', 'Check tone'], ['write', 'write', 'check']],
    ['Analyst · 13-week cash view', 'cash', ['Bank match', '13-week view', 'Check numbers'], ['cash', 'cash', 'check']]
  ];
  var CUST = ['Ravi Constructions', 'Sri Lakshmi Traders', 'Kaveri Textiles', 'Mehta Steel', 'Nandi Foods', 'Patil Agro', 'Shree Ganesh Hardware', 'Deccan Pharma', 'Udupi Caterers', 'Mysore Silks'];
  var LANG = ['ಕನ್ನಡ', 'हिन्दी', 'English'];

  window.GAVS_AGENTS = function (host) {
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    function pick(a) { return a[Math.floor(rnd() * a.length)]; }
    function num() { return ('00' + (1 + Math.floor(rnd() * 40))).slice(-3); }
    function lakh() { return '₹' + (0.8 + rnd() * 8).toFixed(1) + 'L'; }
    function gen(kind, short, tiny) {
      var n = num(), a = lakh();
      if (tiny) return kind === 'read' ? ['Read', n] : kind === 'write' ? ['✎', pick(CUST).split(' ')[0]] : kind === 'cash' ? ['+', a] : ['✓', n, 'ok'];
      if (kind === 'read') return short ? ['Read', 'inv ' + n] : ['Read', 'invoice_' + n + '.pdf · ' + a + ' · ' + (31 + Math.floor(rnd() * 90)) + ' days'];
      if (kind === 'write') { var c = pick(CUST); return short ? ['Draft', c.split(' ')[0]] : ['Draft', pick(['WhatsApp', 'Email']) + ' · ' + c + ' · ' + pick(LANG)]; }
      if (kind === 'cash') {
        var r = rnd(), wk = 1 + Math.floor(rnd() * 13);
        if (short) return ['Match', a];
        return r < 0.45 ? ['Update', 'cash week ' + wk + ' · +' + a] : r < 0.85 ? ['Match', 'payment · UTR ' + (1000 + Math.floor(rnd() * 9000)) + ' · ' + a] : ['Flag', 'week ' + wk + ' · gap ' + a];
      }
      if (short) return ['✓', n, 'ok'];
      return rnd() < 0.1 ? ['Check', 'invoice_' + n + ' · wrong due date · fixed', 'x'] : ['Check', 'invoice_' + n + ' · ok', 'ok'];
    }

    var root = document.createElement('div');
    root.className = 'ag';
    root.setAttribute('role', 'group');
    root.setAttribute('aria-label', 'Animation: one prompt becomes a team of 40 AI agents chasing overdue invoices');
    root.innerHTML = '<div class="ag-tabs"></div><div class="ag-term"><div class="ag-bar"><i></i><i></i><i></i><span>claude · overdue invoices</span><b class="ag-n"></b></div>' +
      '<div class="ag-stage" aria-hidden="true"></div><div class="ag-foot"><b></b><span></span></div></div>' +
      '<div class="ag-cap">One plain-English prompt becomes a team of 40 AI agents that chase overdue invoices, plus one that checks them.</div>';
    host.appendChild(root);
    var tabs = root.querySelector('.ag-tabs'), stage = root.querySelector('.ag-stage'), cnt = root.querySelector('.ag-n'),
      fnum = root.querySelector('.ag-foot b'), ftxt = root.querySelector('.ag-foot span');

    var P = [];
    // Header = name + detail. Narrow agents keep the name; narrow subagents keep the detail.
    function mk(name, detail, kind, lv, parent, cls) {
      var d = document.createElement('div'), h = document.createElement('div'), l = document.createElement('div');
      d.className = 'ag-p ag-off ag-l' + lv + ' ag-' + kind + (cls ? ' ' + cls : '');
      h.className = 'ag-h';
      h.innerHTML = '<span class="ag-hn"></span>' + (detail ? '<span class="ag-hd"></span>' : '');
      h.firstChild.textContent = name;
      if (detail) h.lastChild.textContent = detail;
      l.className = 'ag-ls';
      d.appendChild(h); d.appendChild(l); stage.appendChild(d);
      if (lv === 3) d.style.animationDelay = (-rnd() * 1.6).toFixed(2) + 's'; // desync the dot pulses
      var p = { i: P.length, d: d, ls: l, kind: kind, lv: lv, parent: parent, subs: [], vis: false, dot: false };
      P.push(p);
      return p;
    }
    var M = mk('You', '', 'main', 0, null);
    var A = AG.map(function (a) {
      var nm = a[0].split(' · ');
      var p = mk(nm[0], nm[1], a[1], 1, M);
      p.subs = a[2].map(function (t, j) {
        var s = mk(nm[0], t, a[3][j], 2, p);
        s.subs = [0, 1, 2].map(function (m) { return mk('Part ' + (m + 1), '', a[3][j], 3, s); });
        return s;
      });
      return p;
    });
    var C = mk('Checker', 'tries to break it', 'check', 1, M, 'ag-chk');
    var stamp = document.createElement('div');
    stamp.className = 'ag-stamp'; stamp.textContent = '2 errors caught';
    C.d.appendChild(stamp);

    function add(p, ln) {
      var e = document.createElement('div');
      e.className = 'ag-ln' + (ln[2] ? ' ag-' + ln[2] : '');
      if (ln[0]) { var v = document.createElement('span'); v.className = 'ag-v'; v.textContent = ln[0]; e.appendChild(v); e.appendChild(document.createTextNode(' ')); }
      var t = document.createTextNode(ln[1]);
      e.appendChild(t);
      p.ls.appendChild(e);
      if (p.ls.childNodes.length > MAXL) p.ls.removeChild(p.ls.firstChild);
      return t;
    }

    /* Geometry in px from the stage size. Hidden panes collapse into their nearest visible ancestor, so new panes grow out of it. */
    var nar = false;
    function layout(k) {
      var W = stage.clientWidth, H = stage.clientHeight, G = nar ? 5 : 6, R = {};
      if (!W || !H) return;
      function set(p, x, y, w, h) { R[p.i] = [x, y, w, h]; }
      if (k === 0) set(M, 0, 0, W, H);
      else if (!nar) {
        var mw = W * [0, 0.36, 0.28, 0.22, 0.16][k], rx = mw + G, rw = W - rx, third = (H - 2 * G) / 3;
        set(M, 0, 0, mw, H);
        if (k === 1) A.forEach(function (a, i) { set(a, rx, i * (third + G), rw, third); });
        if (k === 2) {
          var aw2 = rw * 0.42;
          A.forEach(function (a, i) { set(a, rx, i * (third + G), aw2, third); });
          set(C, rx + aw2 + G, 0, rw - aw2 - G, H);
        }
        if (k >= 3) {
          var aw = rw * (k === 3 ? 0.25 : 0.17), sx = rx + aw + G, sw = (rw - aw - 3 * G) / 3;
          A.forEach(function (a, i) {
            var y = i * (third + G);
            set(a, rx, y, aw, third);
            a.subs.forEach(function (s, j) {
              var x = sx + j * (sw + G);
              if (k === 3) return set(s, x, y, sw, third);
              var th = (third - G) / 2, qw = (sw - 2 * G) / 3;
              set(s, x, y, sw, th);
              s.subs.forEach(function (q, m) { set(q, x + m * (qw + G), y + th + G, qw, third - th - G); });
            });
          });
        }
      } else {
        // Phone: main pane on top, agents stacked below, sub-subagents as pulsing dots.
        var mh = Math.max(H * [0, 0.34, 0.18, 0.16, 0.13][k], 58);
        set(M, 0, 0, W, mh);
        if (k === 1) { var ah1 = (H - mh - 3 * G) / 3; A.forEach(function (a, i) { set(a, 0, mh + G + i * (ah1 + G), W, ah1); }); }
        if (k === 2) {
          var ah2 = H * 0.16, aw3 = (W - 2 * G) / 3, cy = mh + ah2 + 2 * G;
          A.forEach(function (a, i) { set(a, i * (aw3 + G), mh + G, aw3, ah2); });
          set(C, 0, cy, W, H - cy);
        }
        if (k >= 3) {
          var rh = (H - mh - 3 * G) / 3, ah = 26, sw2 = (W - 2 * G) / 3;
          A.forEach(function (a, i) {
            var y = mh + G + i * (rh + G), sy = y + ah + G, sh = rh - ah - G;
            set(a, 0, y, W, ah);
            a.subs.forEach(function (s, j) {
              var x = j * (sw2 + G);
              if (k === 3) return set(s, x, sy, sw2, sh);
              var dh = 14, dw = (sw2 - 2 * G) / 3;
              set(s, x, sy, sw2, sh - dh - G);
              s.subs.forEach(function (q, m) { set(q, x + m * (dw + G), sy + sh - dh, dw, dh); });
            });
          });
        }
      }
      var n = 0;
      P.forEach(function (p) {
        var r = R[p.i], q = p, st = p.d.style;
        p.vis = !!r;
        if (r) n++;
        else { while (!R[q.i]) q = q.parent; var o = R[q.i]; r = [o[0] + o[2] / 2, o[1] + o[3] / 2, 0, 0]; }
        st.left = r[0] + 'px'; st.top = r[1] + 'px'; st.width = r[2] + 'px'; st.height = r[3] + 'px';
        p.d.classList.toggle('ag-off', !p.vis);
        if (p.vis) {
          p.dot = r[3] < 22 || r[2] < 52; // too small to read: show a dot, never micro text
          p.short = r[2] < 170;
          p.d.classList.toggle('ag-dot', p.dot);
          p.d.classList.toggle('ag-ho', !p.dot && r[3] < 44); // header only
          p.d.classList.toggle('ag-nw', !p.dot && p.lv > 0 && r[2] < 200);
          p.d.classList.toggle('ag-big', p.lv === 0 && r[2] >= 520);
        }
      });
      return n;
    }

    var step = -1, clock = 0, stepAt = 0, nextAt = 0, ev = [], evI = 0, typed = null, acc = 0, rot = 0, timer = 0, lastN = 0;

    function setCount(n) {
      if (n === undefined || n === lastN) return; // undefined: laid out while hidden (size 0); the resize observer retries
      lastN = n;
      cnt.textContent = n + (n === 1 ? ' pane' : ' panes');
      if (!reduce) { cnt.classList.remove('ag-pop'); void cnt.offsetWidth; cnt.classList.add('ag-pop'); }
    }

    function fire(e) {
      if (e.p === M && e.l[2] === 'prompt' && e.l[1] === PROMPT && !reduce) { typed = add(M, ['>', '', 'prompt']); return; }
      add(e.p, e.l);
      if (e.f === 'hit') C.d.classList.add('ag-hit');
      if (e.f === 'stamp') C.d.classList.add('ag-stamped');
    }

    function feedOne(p) {
      if (!p.dot) add(p, gen(p.kind, p.short, p.lv === 3));
    }
    function feed(nLines) {
      var live = P.filter(function (p) { return p.vis && p.lv > 0 && p !== C; });
      if (!live.length) return;
      for (var i = 0; i < nLines; i++) { rot = (rot + 1 + Math.floor(rnd() * 5)) % live.length; feedOne(live[rot]); }
    }

    function go(k, user) {
      if (k === 0 || k === step) P.forEach(function (p) { p.ls.textContent = ''; });
      if (k === 2 || k === 0) { C.ls.textContent = ''; C.d.classList.remove('ag-hit', 'ag-stamped'); }
      step = k; stepAt = clock; nextAt = clock + (user ? HOLD : DUR[k]); typed = null;
      M.ls.textContent = '';
      for (var i = 0; i < k; i++) SC[i].forEach(function (x) { add(M, x[1]); });
      ev = SC[k].map(function (x) { return { t: x[0], p: M, l: x[1] }; });
      if (k === 2) ev = ev.concat(CHECK.map(function (x) { return { t: x[0], p: C, l: x[1], f: x[2] }; }));
      ev.sort(function (a, b) { return a.t - b.t; });
      evI = 0;
      setCount(layout(k));
      P.forEach(function (p) { if (p.vis && p.lv > 0 && p !== C && !p.ls.firstChild) for (var j = 0; j < (reduce ? 8 : 3); j++) feedOne(p); });
      [].forEach.call(tabs.children, function (b, j) {
        var on = j === k;
        b.setAttribute('aria-pressed', on);
        b.classList.remove('on');
        if (on) { b.style.setProperty('--ag-d', (nextAt - clock) + 'ms'); void b.offsetWidth; b.classList.add('on'); }
      });
      fnum.textContent = '0' + (k + 1);
      ftxt.textContent = CAP[k];
      if (reduce) { // final state of the step, no streaming
        ev.forEach(fire); evI = ev.length;
      }
    }

    function tick() {
      clock += TICK;
      var e = clock - stepAt;
      while (evI < ev.length && ev[evI].t <= e) fire(ev[evI++]);
      if (typed) typed.nodeValue = PROMPT.slice(0, Math.max(0, Math.floor((e - 400) / 26)));
      acc += RATE[step];
      var n = Math.floor(acc); acc -= n;
      if (n) feed(n);
      if (clock >= nextAt) go((step + 1) % 5, false);
    }

    TABS.forEach(function (t, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'ag-tab';
      b.innerHTML = '<b>0' + (i + 1) + '</b>';
      b.appendChild(document.createTextNode(t));
      b.onclick = function () { go(i, true); };
      tabs.appendChild(b);
    });

    function measure() {
      var w = root.clientWidth;
      if (!w) return;
      nar = w < 560;
      root.classList.toggle('ag-nar', nar);
    }
    measure();
    go(reduce ? 4 : 0, false); // reduced motion: open on the payoff; the tabs still show every step

    var lw = 0, lh = 0;
    new ResizeObserver(function () {
      measure();
      if (stage.clientWidth === lw && stage.clientHeight === lh) return;
      lw = stage.clientWidth; lh = stage.clientHeight;
      root.classList.add('ag-still'); // resize snaps; only story changes animate
      setCount(layout(step));
      requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.remove('ag-still'); }); });
    }).observe(root);

    if (!reduce) {
      new IntersectionObserver(function (es) {
        var v = es[es.length - 1].isIntersecting;
        if (v && !timer) { root.classList.add('ag-run'); timer = setInterval(tick, TICK); }
        else if (!v && timer) { root.classList.remove('ag-run'); clearInterval(timer); timer = 0; }
      }, { threshold: 0.15 }).observe(root);
    }
  };
})();
