// owner: D
// Function scenes for stops 15 to 38, except 28 (plan 2.10, 3, 7.3): salesLine, lane, weeks, mondayPage.
// Also PQ.sc, D's small drawing core, which bars.js uses too (bars.js loads after this file).
//
// How every scene here works
// - One canvas for dots and lines, one DOM layer on top for words (textContent only, 7.3).
// - A scene is a picture of time: draw(t), t in seconds since enter. The entrance ends at END; after END only slow
//   ambient motion runs. Reduced motion draws t = END once, with the ambient frozen (7.3, 2.8).
// - Going back (dir -1) shows the finished picture. The deck calls leave() on any move, which stops the clock.
// - The scene keeps clear of the slide's own words: it measures .dk-words / .dk-lines / .dk-small / .dk-tag in the
//   same stop and draws in the largest free horizontal band.
// - Lines are a plain round stroke (the plan's own fallback for the flour line, 2.5) until PQ.kit.flour lands.
// - Numbers in the word layer carry data-sc-num: 'hall' (from the hall), 'illus' (the slide is tagged Illustration),
//   'axis' (a scale or a step, not a claim). qa/D/numbers.mjs checks every one against data.js.
// - QA: PQ.sc.T = <seconds> freezes every scene at that time; PQ.sc.RV = <seconds> freezes a reveal.
(function (PQ) {
  PQ.S = PQ.S || {};
  var sc = PQ.sc = PQ.sc || {};

  // ------------------------------------------------------------------ maths
  var clamp = sc.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = sc.lerp = function (a, b, p) { return a + (b - a) * p; };
  var seg = sc.seg = function (t, a, b) { return b <= a ? (t >= a ? 1 : 0) : clamp((t - a) / (b - a), 0, 1); };
  var E = sc.ease = {
    out: function (p) { return p >= 1 ? 1 : 1 - Math.pow(2, -10 * p); },           // close to --e-out
    inout: function (p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; },
    back: function (p) { var c1 = 1.2, c3 = c1 + 1; return p >= 1 ? 1 : 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); }
  };
  sc.rng = function (seed) {               // mulberry32: the same seed draws the same picture in every state
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0; var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  sc.shuffle = function (arr, seed) {
    var r = sc.rng(seed), a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  };
  // Seconds since a moment was revealed (QA can freeze it with PQ.sc.RV, or a frozen clock shows it finished).
  sc.since = function (v, t0) { return typeof sc.RV === 'number' ? sc.RV : typeof sc.T === 'number' ? 99 : v.reduce ? 99 : Math.max(0, v.now() - t0); };
  sc.inr = function (n) {                  // Indian grouping: 4180000 -> 41,80,000
    var s = String(Math.round(Math.abs(n))), last = s.slice(-3), rest = s.slice(0, -3);
    if (rest) last = ',' + last;
    return (n < 0 ? '-' : '') + rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + last;
  };

  // ------------------------------------------------------------------ the view: canvas + word layer + clock
  sc.view = function (el, api, name) {
    var root = document.createElement('div');
    root.className = 'sc-root sc-' + name;
    var cv = document.createElement('canvas');
    cv.className = 'sc-cv'; cv.setAttribute('aria-hidden', 'true');
    var layer = document.createElement('div');
    layer.className = 'sc-layer';
    root.appendChild(cv); root.appendChild(layer);
    el.appendChild(root);

    var v = {
      el: el, root: root, cv: cv, ctx: cv.getContext('2d'), layer: layer, api: api || {},
      W: 0, H: 0, dpr: 1, R: { x: 0, y: 0, w: 0, h: 0 }, s: 1, col: {},
      stage: !!(api && api.stage), reduce: !!(api && api.reduce),
      t: 0, t0: 0, running: false, raf: 0, scene: null, dead: false, offs: []
    };
    if (!v.reduce && window.matchMedia) v.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    v.mode = document.documentElement.getAttribute('data-mode') || 'free';
    v.free = !v.stage && v.mode !== 'stage';

    v.colors = function () {
      var cs = getComputedStyle(el);
      var g = function (n, d) { var x = cs.getPropertyValue(n).trim(); return x || d; };
      v.col = {
        fg: g('--fg', '#F4EFE4'), fg2: g('--fg-2', 'rgba(244,239,228,.74)'), accent: g('--accent', '#FF8A1F'),
        ok: g('--ok', '#6FD6AE'), bad: g('--warn', '#FF6B5E'), card: g('--card', '#241815'), bg: g('--bg', '#17110F'),
        ledger: g('--ledger', '#9E1B1E'), lineInk: g('--line-ink', '#A54100'), ink: g('--ink', '#1A1512'), page: g('--page', '#F2EADB')
      };
    };

    // The largest horizontal band of the slide not covered by the slide's own words.
    v.measure = function () {
      var r = el.getBoundingClientRect();
      v.W = Math.max(1, r.width); v.H = Math.max(1, r.height);
      var stop = el.closest('.dk-stop') || el.parentElement, bands = [];
      if (stop) {
        var list = stop.querySelectorAll('.dk-words, .dk-lines, .dk-small, .dk-tag, .dk-reveal, .dk-badge');
        for (var i = 0; i < list.length; i++) {
          var b = list[i];
          if (b === el || b.contains(el) || el.contains(b)) continue;
          var q = b.getBoundingClientRect();
          if (!q.width || !q.height || getComputedStyle(b).visibility === 'hidden') continue;
          if (q.right <= r.left || q.left >= r.right) continue;
          var top = q.top - r.top, bot = q.bottom - r.top;
          if (bot <= 0 || top >= v.H) continue;
          bands.push([Math.max(0, top), Math.min(v.H, bot)]);
        }
      }
      bands.sort(function (a, b) { return a[0] - b[0]; });
      var best = [0, v.H], bestLen = -1, y = 0;
      bands.concat([[v.H, v.H]]).forEach(function (b) {
        if (b[0] - y > bestLen) { bestLen = b[0] - y; best = [y, b[0]]; }
        y = Math.max(y, b[1]);
      });
      var pad = parseFloat(getComputedStyle(el).getPropertyValue('--pad')) || Math.max(16, v.W * 0.05);
      if (pad > v.W * 0.1) pad = v.W * 0.05;
      var gap = Math.max(10, v.H * 0.025);
      v.R = { x: pad, y: best[0] + gap, w: Math.max(60, v.W - pad * 2), h: Math.max(60, best[1] - best[0] - gap * 2) };
      v.s = clamp(Math.min(v.W / 1920, v.H / 1080), 0.18, 2.5);
      v.narrow = v.R.w / v.R.h < 1.15 || v.W < 720;
      v.dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(v.W * v.dpr); cv.height = Math.round(v.H * v.dpr);
      cv.style.width = v.W + 'px'; cv.style.height = v.H + 'px';
      v.ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
      v.fs = parseFloat(getComputedStyle(layer).fontSize) || 18;   // --fs-small: the smallest word allowed
    };

    v.text = function (cls, txt) {
      var s = document.createElement('div');
      s.className = 'sc-t ' + (cls || '');
      if (txt != null) s.textContent = txt;
      s.style.visibility = 'hidden';
      layer.appendChild(s);
      s._k = '';
      return s;
    };
    // Place a word box: anchor ax, ay in 0..1 of its own size. Writes only when something changed.
    v.put = function (node, x, y, ax, ay, alpha) {
      if (!node) return;
      var a = alpha == null ? 1 : clamp(alpha, 0, 1);
      var k = Math.round(x) + ',' + Math.round(y) + ',' + (ax || 0) + ',' + (ay || 0) + ',' + a.toFixed(2);
      if (node._k === k) return;
      node._k = k;
      node.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px) translate(' + (-(ax || 0) * 100) + '%,' + (-(ay || 0) * 100) + '%)';
      node.style.opacity = String(a);
      node.style.visibility = a <= 0.01 ? 'hidden' : 'visible';
    };
    v.on = function (name, fn) { if (PQ.bus) { PQ.bus.on(name, fn); v.offs.push([name, fn]); } };
    v.offAll = function () { v.offs.forEach(function (o) { PQ.bus.off(o[0], o[1]); }); v.offs = []; };

    // The clock
    v.now = function () {
      if (typeof sc.T === 'number') return sc.T;
      if (v.reduce || !v.running) return v.t;
      return (performance.now() - v.t0) / 1000;
    };
    v.frame = function () {
      if (v.dead || !v.scene) return;
      var t = v.now();
      v.t = t;
      v.ctx.clearRect(0, 0, v.W, v.H);
      // the ambient clock always runs on real time while the scene runs, even when QA freezes t with PQ.sc.T
      var amb = v.reduce ? 0 : v.running ? (performance.now() - v.t0) / 1000 : t;
      try { v.scene.draw(t, amb); } catch (e) { v.stop(); throw e; }
    };
    var tick = function () {
      v.raf = 0;
      if (v.dead) return;
      v.frame();
      if (v.running && !v.reduce) v.raf = requestAnimationFrame(tick);
    };
    v.start = function (dir, end) {
      v.stop();
      if (v.reduce || dir < 0) {
        v.t = end; v.t0 = performance.now() - end * 1000;
        if (!v.reduce) { v.running = true; v.raf = requestAnimationFrame(tick); } else v.frame();
        return;
      }
      v.t0 = performance.now(); v.running = true; v.t = 0;
      v.raf = requestAnimationFrame(tick);
    };
    v.stop = function () { v.running = false; if (v.raf) cancelAnimationFrame(v.raf); v.raf = 0; };
    v.kick = function () { if (!v.running) v.frame(); };   // redraw once (live data while still)
    v.destroy = function () {
      v.dead = true; v.stop();
      if (v.ro) v.ro.disconnect();
      v.offAll();
      if (root.parentNode) root.parentNode.removeChild(root);
    };
    return v;
  };

  // Mount helper shared by every D scene. build(v, state) -> { END, layout(), draw(t, amb), live?(c) }
  sc.mount = function (name, el, api, build) {
    var v = sc.view(el, api, name), state = api && api.state;
    var setup = function () {
      v.offAll();
      v.layer.textContent = '';
      v.colors(); v.measure();
      v.scene = build(v, state);
      if (v.scene.layout) v.scene.layout();
    };
    setup();
    v.t = v.reduce ? v.scene.END : 0;     // drawn once now, so a neighbour stop is never blank
    v.frame();
    if (window.ResizeObserver) {
      var last = '';
      v.ro = new ResizeObserver(function () {
        var r = el.getBoundingClientRect(), k = Math.round(r.width) + 'x' + Math.round(r.height);
        if (k === last || v.dead) return;
        last = k; v.colors(); v.measure();
        if (v.scene.layout) v.scene.layout();
        v.kick();
      });
      v.ro.observe(el);
    }
    return {
      enter: function (dir) { v.colors(); v.measure(); if (v.scene.layout) v.scene.layout(); v.start(dir || 1, v.scene.END); },
      set: function (s) { if (s === state) return; state = s; v.stop(); setup(); v.start(1, v.scene.END); },
      live: function (c) { if (v.scene.live) { v.scene.live(c); v.kick(); } },
      leave: function () { v.destroy(); },
      _v: v
    };
  };

  // ------------------------------------------------------------------ drawing
  // A dot. o: {fill, ring, half, lw, alpha, heap}. heap draws the flour heap of 2.5 (three uneven circles), stage only.
  sc.dot = function (ctx, x, y, r, o) {
    if (!(r > 0.2)) return;
    ctx.globalAlpha = o.alpha == null ? 1 : clamp(o.alpha, 0, 1);
    var lw = o.lw || Math.max(1.5, r * 0.3);
    // Owner ruling 5: an orange dot is the brand orb, a soft-focus halo round a crisp core (the one glow allowed).
    if (o.orb && o.fill && /^#[0-9a-f]{6}$/i.test(o.fill)) {
      var g0 = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * 2.2);
      g0.addColorStop(0, o.fill + '3d'); g0.addColorStop(1, o.fill + '00');
      ctx.fillStyle = g0; ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, 6.283); ctx.fill();
    }
    if (o.fill && !o.half) {
      ctx.fillStyle = o.fill;
      if (o.heap != null && r > 5) {
        var rr = sc.rng(o.heap * 7919 + 13);
        for (var k = 0; k < 3; k++) {
          var a = rr() * 6.283, d = r * 0.14;
          ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.82 + rr() * 0.08), 0, 6.283); ctx.fill();
        }
      } else { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); }
    }
    if (o.half) {
      ctx.fillStyle = o.fill || o.ring;
      ctx.beginPath(); ctx.arc(x, y, r, Math.PI / 2, Math.PI * 1.5); ctx.closePath(); ctx.fill();
    }
    if (o.ring && (!o.fill || o.half)) {
      ctx.strokeStyle = o.ring; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r - lw / 2), 0, 6.283); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };

  // A polyline with cumulative length, drawn up to a fraction p (the line is drawn by a hand: 2.1 rule 5).
  sc.poly = function (pts) {
    var cum = [0], L = 0;
    for (var i = 1; i < pts.length; i++) { L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); cum.push(L); }
    return { pts: pts, cum: cum, L: L };
  };
  sc.stroke = function (ctx, P, p, color, lw, alpha) {
    if (!P || P.pts.length < 2 || p <= 0) return;
    var upto = P.L * clamp(p, 0, 1), pts = P.pts;
    ctx.globalAlpha = alpha == null ? 1 : clamp(alpha, 0, 1);
    ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) {
      if (P.cum[i] <= upto) { ctx.lineTo(pts[i][0], pts[i][1]); continue; }
      var f = (upto - P.cum[i - 1]) / Math.max(1e-6, P.cum[i] - P.cum[i - 1]);
      ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f));
      break;
    }
    ctx.stroke(); ctx.globalAlpha = 1;
  };
  // One line that goes round every dot in order: a loop round each dot, joined.
  sc.thread = function (centres, rad) {
    var pts = [], n = 18;
    for (var i = 0; i < centres.length; i++) {
      var c = centres[i], prev = i ? centres[i - 1] : [c[0] - rad * 3, c[1]];
      var a0 = Math.atan2(prev[1] - c[1], prev[0] - c[0]);
      for (var k = 0; k <= n; k++) { var a = a0 + (k / n) * 6.283; pts.push([c[0] + Math.cos(a) * rad, c[1] + Math.sin(a) * rad]); }
    }
    return sc.poly(pts);
  };
  // A loose ring drawn by a hand (a salesman's ring of colour round his dots)
  sc.ring = function (cx, cy, r, seed) {
    var rr = sc.rng(seed), pts = [], ph = rr() * 6.283, w1 = 0.04 + rr() * 0.03;
    for (var k = 0; k <= 72; k++) {
      var a = ph + (k / 72) * 6.283, d = r * (1 + w1 * Math.sin(a * 2 + ph) + 0.02 * Math.sin(a * 5));
      pts.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return sc.poly(pts);
  };
  // Sunflower positions inside a disc of radius rad.
  sc.sun = function (n, rad, jitter, seed) {
    var out = [], rr = sc.rng(seed || 1);
    for (var i = 0; i < n; i++) {
      var d = rad * Math.sqrt((i + 0.5) / Math.max(1, n)), a = i * 2.39996 + (rr() - 0.5) * (jitter || 0);
      out.push([Math.cos(a) * d, Math.sin(a) * d]);
    }
    return out;
  };

  function rr(ctx, x, y, w, h, r) {
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
  }
  sc.rrect = rr;
  // Small glyphs on a lead (2.1 rule 1 allows one small glyph): 0 call, 1 visiting card, 2 WhatsApp bubble, 3 website
  sc.glyph = function (ctx, kind, x, y, g, color, alpha) {
    if (!(g > 0.5)) return;
    ctx.globalAlpha = alpha == null ? 1 : clamp(alpha, 0, 1);
    ctx.strokeStyle = color; ctx.lineWidth = Math.max(1.5, g * 0.12); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    if (kind === 0) {           // a mobile phone
      rr(ctx, x - g * 0.32, y - g * 0.5, g * 0.64, g, g * 0.14); ctx.moveTo(x - g * 0.08, y + g * 0.32); ctx.lineTo(x + g * 0.08, y + g * 0.32);
    } else if (kind === 1) {    // a visiting card
      rr(ctx, x - g * 0.6, y - g * 0.36, g * 1.2, g * 0.72, g * 0.1); ctx.moveTo(x - g * 0.36, y - g * 0.06); ctx.lineTo(x + g * 0.2, y - g * 0.06);
      ctx.moveTo(x - g * 0.36, y + g * 0.14); ctx.lineTo(x + g * 0.02, y + g * 0.14);
    } else if (kind === 2) {    // a chat bubble
      ctx.arc(x, y - g * 0.05, g * 0.42, 2.3, 2.3 + 5.6); ctx.lineTo(x - g * 0.42, y + g * 0.45); ctx.closePath();
    } else {                    // a website: a globe
      ctx.arc(x, y, g * 0.45, 0, 6.283); ctx.moveTo(x - g * 0.45, y); ctx.lineTo(x + g * 0.45, y);
      ctx.moveTo(x, y - g * 0.45); ctx.ellipse(x, y, g * 0.18, g * 0.45, 0, -Math.PI / 2, Math.PI * 1.5);
    }
    ctx.stroke(); ctx.globalAlpha = 1;
  };
  sc.tick = function (ctx, x, y, g, color, p) {     // an approve tick, drawn by a hand
    if (p <= 0) return;
    sc.stroke(ctx, sc.poly([[x - g * 0.45, y], [x - g * 0.12, y + g * 0.32], [x + g * 0.48, y - g * 0.36]]), p, color, Math.max(2, g * 0.2));
  };

  // The tray of seven (4.5): `full` dots filled, the newest filling at p.
  sc.tray = function (v, cx, cy, r, full, p, alpha) {
    var ctx = v.ctx, gap = r * 3.1, x0 = cx - gap * 3, a = alpha == null ? 1 : alpha;
    for (var i = 0; i < 7; i++) {
      var x = x0 + gap * i, isNew = i === full - 1, on = i < full - 1;
      var rad = isNew ? r * (1 + 0.3 * Math.sin(Math.PI * clamp(p, 0, 1))) : r;
      sc.dot(ctx, x, cy, rad, { ring: v.col.fg2, lw: Math.max(2, r * 0.14), alpha: a });
      if (on) sc.dot(ctx, x, cy, rad, { fill: v.col.accent, alpha: a, orb: true });
      else if (isNew && p > 0) sc.dot(ctx, x, cy, rad * E.out(clamp(p, 0, 1)), { fill: v.col.accent, alpha: a, orb: true });
    }
  };
  // The five steps (PQ.LADDER) in a corner: `lit` rings lit; the newest lights at p.
  sc.ladder = function (v, x, y, r, lit, p, label) {
    var ctx = v.ctx, gap = r * 3;
    if (label && !label.hasAttribute('data-sc-num')) label.setAttribute('data-sc-num', 'axis');   // a step number, not a claim
    sc.stroke(ctx, sc.poly([[x, y], [x + gap * 4, y]]), 1, v.col.fg2, Math.max(1.5, r * 0.18), 0.5);
    for (var i = 0; i < 5; i++) {
      var on = i < lit - 1 || (i === lit - 1 && p > 0), q = i === lit - 1 ? E.back(clamp(p, 0, 1)) : 1;
      sc.dot(ctx, x + gap * i, y, r, { fill: v.col.card, ring: v.col.fg2, half: false, lw: Math.max(1.5, r * 0.22) });
      sc.dot(ctx, x + gap * i, y, r, { ring: v.col.fg2, lw: Math.max(1.5, r * 0.22) });
      if (on) sc.dot(ctx, x + gap * i, y, r * q, { fill: v.col.accent });
    }
    if (label) v.put(label, x + gap * 4 + r * 2.2, y, 0, 0.5, clamp(p * 3, 0, 1));
  };

  // ------------------------------------------------------------------ the leads (one set, every salesLine state)
  // 32 leads, 4 salesmen, 8 each. Suresh is salesman 1. Stages: 0 New, 1 Called, 2 Quoted, 3 Talks, 4 Won.
  // An illustration: no count of these leads is ever printed on stops that are not tagged.
  var STAGES = ['New', 'Called', 'Quoted', 'Talks', 'Won'];
  var SURESH = 1;
  var LEADS = (function () {
    var r = sc.rng(1515), out = [];
    var stageOf = [[0, 0, 0, 1, 2, 2, 3, 4], [0, 0, 1, 1, 2, 2, 3, 4], [0, 1, 1, 2, 2, 3, 3, 4], [0, 0, 1, 1, 2, 2, 3, 0]];
    var quietIdx = { 0: [1, 3, 5], 2: [0, 4], 3: [2, 5] };   // untouched for seven days (not Suresh's)
    for (var m = 0; m < 4; m++) for (var k = 0; k < 8; k++) {
      out.push({ i: out.length, owner: m, k: k, src: Math.floor(r() * 4), stage: stageOf[m][k],
        quiet: m === SURESH ? k % 2 === 0 : (quietIdx[m] || []).indexOf(k) >= 0 });
    }
    sc.shuffle(out.map(function (l) { return l.i; }), 77).forEach(function (id, o) { out[id].order = o; });
    return out;
  })();
  sc.LEADS = LEADS;

  function sheetGeom(v) {
    var R = v.R, g = {};
    if (!v.narrow) {
      g.chat = { x: R.x, y: R.y, w: R.w * 0.34, h: R.h };
      g.sheet = { x: R.x + R.w * 0.38, y: R.y, w: R.w * 0.62, h: R.h };
    } else {
      g.chat = { x: R.x, y: R.y, w: R.w, h: R.h * 0.36 };
      g.sheet = { x: R.x, y: R.y + R.h * 0.4, w: R.w, h: R.h * 0.6 };
    }
    var S = g.sheet;
    g.head = Math.max(v.fs * 1.7, S.h * 0.14);
    g.foot = Math.max(v.fs * 1.7, S.h * 0.14);
    g.margin = Math.max(10, S.w * 0.035);
    var inner = S.w - g.margin * 1.6;
    g.colW = inner / 5;
    g.cols = STAGES.map(function (n, c) { return S.x + g.margin * 1.3 + g.colW * (c + 0.5); });
    var body = S.h - g.head - g.foot;
    g.rowH = body / 3;
    var per = 3;
    g.dr = clamp(Math.min(g.colW / (per * 3.4), g.rowH * 0.2), 3.5, 18 * Math.max(1, v.s));
    var counts = [0, 0, 0, 0, 0];
    var ord = LEADS.slice().sort(function (a, b) { return ((a.owner === SURESH) - (b.owner === SURESH)) || a.i - b.i; });
    g.pos = {};
    ord.forEach(function (l) {
      var j = counts[l.stage]++, row = Math.floor(j / per), c = j % per, dx = g.colW / per;
      g.pos[l.i] = [g.cols[l.stage] + (c - 1) * dx, S.y + g.head + g.rowH * (row + 0.5)];
    });
    // One line round every lead: it weaves along each row, over one dot and under the next,
    // and turns at the end of the row into the next one.
    var dx = g.colW / per, A = Math.max(g.dr * 1.9, Math.min(dx * 0.42, g.rowH * 0.3)), pts = [];
    var xs = LEADS.map(function (l) { return g.pos[l.i][0]; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), n = Math.round((x1 - x0) / dx);
    for (var row = 0; row < 3; row++) {       // every row spans the whole sheet, so the turns are straight down
      var ys = S.y + g.head + g.rowH * (row + 0.5);
      var xe = x1;
      if (row === 2) {   // the last row ends at its last lead
        var last = LEADS.map(function (l) { return g.pos[l.i]; }).filter(function (q) { return Math.abs(q[1] - ys) < 1; });
        if (last.length) xe = Math.max.apply(null, last.map(function (q) { return q[0]; }));
      }
      var steps = (Math.round((xe - x0) / dx) + 1) * 14, rev = row % 2 === 1;
      for (var k = 0; k <= steps; k++) {
        var f = k / steps, x = lerp(x0 - dx / 2, xe + dx / 2, rev ? 1 - f : f);
        pts.push([x, ys - A * Math.cos(Math.PI * (x - x0) / dx)]);
      }
    }
    g.weave = sc.poly(pts);
    return g;
  }

  function drawSheet(v, g, a, t) {     // the ledger card: one red margin rule, hand-ruled rows, five columns
    if (a <= 0) return;
    var ctx = v.ctx, S = g.sheet;
    ctx.globalAlpha = a;
    ctx.fillStyle = v.col.card; ctx.beginPath(); rr(ctx, S.x, S.y, S.w, S.h, Math.max(8, 16 * v.s)); ctx.fill();
    var drawP = E.out(seg(t, 0, 0.9));
    ctx.strokeStyle = v.col.ledger; ctx.lineWidth = Math.max(1.5, 2.5 * v.s);
    ctx.beginPath(); ctx.moveTo(S.x + g.margin, S.y + 6); ctx.lineTo(S.x + g.margin, S.y + 6 + (S.h - 12) * drawP); ctx.stroke();
    ctx.strokeStyle = v.col.fg2; ctx.globalAlpha = a * 0.3; ctx.lineWidth = Math.max(1, 1.2 * v.s);
    for (var k = 0; k <= 3; k++) {
      var y = S.y + g.head + g.rowH * k;
      ctx.beginPath(); ctx.moveTo(S.x + g.margin, y); ctx.lineTo(S.x + g.margin + (S.w - g.margin * 1.3) * drawP, y); ctx.stroke();
    }
    for (var c = 1; c < 5; c++) {
      var x = g.cols[c] - g.colW / 2;
      ctx.beginPath(); ctx.moveTo(x, S.y + g.head * 0.25); ctx.lineTo(x, S.y + g.head * 0.25 + (S.h - g.head * 0.25 - g.foot) * drawP); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // A chat window (allowed on the page at 17 and 18, 2.1 rule 1). Newest at the bottom; older lines slide up.
  function chatBox(v, lines) {
    var box = v.text('sc-chat');
    box.setAttribute('aria-label', 'Chat with an AI');
    var b = lines.map(function (x) {
      var d = document.createElement('div');
      d.className = 'sc-bub ' + (x.who === 'ai' ? 'sc-ai' : 'sc-me') + (x.old ? ' sc-old' : '');
      d._full = x.text || ''; d._n = -1;
      if (x.old) { d.textContent = d._full; d._n = d._full.length; }
      box.appendChild(d); return d;
    });
    return { box: box, b: b };
  }
  function type(node, p) {
    var n = Math.round(node._full.length * clamp(p, 0, 1));
    if (n === node._n) return;
    node._n = n; node.textContent = node._full.slice(0, n);
    node.style.display = n ? '' : 'none';
  }
  function placeBox(v, g, box, a) {
    var c = g.chat;
    box.style.width = c.w + 'px'; box.style.maxHeight = c.h + 'px';
    v.put(box, c.x, c.y, 0, 0, a);
  }
  function stageLabels(v) { return STAGES.map(function (n) { return v.text('sc-lab sc-col', n); }); }
  function sample(lang) {
    var T = PQ.PROMPTS && PQ.PROMPTS['follow-up'] && PQ.PROMPTS['follow-up'].langs;
    var s = (T && T[lang]) || 'Namaste {who} ji. Following up on your enquiry for {what}. Shall I go ahead, yes or no?';
    return s.replace('{who}', 'Ramesh').replace('{what}', 'corrugated boxes');
  }

  // ------------------------------------------------------------------ salesLine (15, 17, 18, 19, 20)
  PQ.S.salesLine = function (el, api) {
    return sc.mount('salesLine', el, api, function (v, state) {
      var slide = (api && api.slide) || {};
      var C = v.col, ctx = v.ctx;
      var B = { diary: diary, sheet: sheet, red: red, send: send, drop: drop }[state] || diary;
      return B();

      // ---- 15 diary: leads arrive from four edges; untouched for seven days, they go hollow; Suresh leaves with his.
      function diary() {
        var L = {}, labDay = v.text('sc-lab sc-day', 'Day 1'), labS = v.text('sc-lab sc-name', 'Suresh'),
          labQ = v.text('sc-lab sc-q', 'Open quotes today: ?');
        labDay.setAttribute('data-sc-num', 'axis');
        var quiet = LEADS.filter(function (l) { return l.quiet && l.owner !== SURESH; });
        var sures = LEADS.filter(function (l) { return l.owner === SURESH; });
        function layout() {
          var R = v.R, two = v.narrow;
          L.cr = two ? Math.min(R.w * 0.21, R.h * 0.16) : Math.min(R.w * 0.1, R.h * 0.3);
          L.c = [0, 1, 2, 3].map(function (m) {
            return two ? [R.x + R.w * (m % 2 ? 0.73 : 0.27), R.y + R.h * (m < 2 ? 0.27 : 0.66)]
                       : [R.x + R.w * (0.125 + 0.25 * m), R.y + R.h * (0.44 + (m % 2 ? 0.05 : -0.03))];
          });
          L.dr = clamp(L.cr * 0.12, 4, 24 * Math.max(1, v.s));
          L.g = L.dr * 1.2;
          L.pos = {}; L.from = {};
          [0, 1, 2, 3].forEach(function (m) {
            var mine = LEADS.filter(function (l) { return l.owner === m; }), sp = sc.sun(8, L.cr * 0.74, 0.5, 40 + m);
            mine.forEach(function (l, k) {
              var p = [L.c[m][0] + sp[k][0], L.c[m][1] + sp[k][1] + L.g * 0.5];
              L.pos[l.i] = p;
              var e = l.src, j = (l.order % 7) / 7;
              L.from[l.i] = e === 0 ? [-60, p[1] + (j - 0.5) * 80] : e === 1 ? [p[0] + (j - 0.5) * 120, -60]
                : e === 2 ? [v.W + 60, p[1] + (j - 0.5) * 80] : [p[0] + (j - 0.5) * 120, v.H + 60];
            });
          });
          L.rings = [0, 1, 2, 3].map(function (m) { return sc.ring(L.c[m][0], L.c[m][1] + L.g * 0.3, L.cr * 1.08, 90 + m); });
        }
        function draw(t, amb) {
          var dayP = seg(t, 3.7, 6.0), day = 1 + Math.floor(dayP * 6.0001);
          if (labDay._d !== day) { labDay._d = day; labDay.textContent = 'Day ' + day; labDay.classList.toggle('sc-bad', day >= 7); }
          v.put(labDay, v.R.x + v.R.w, v.R.y, 1, 0, seg(t, 3.4, 3.8));
          var leave = E.inout(seg(t, 7.6, 9.2)), offX = -(L.c[SURESH][0] + L.cr * 1.4 + 40) * leave;
          for (var m = 0; m < 4; m++) {        // each salesman's ring, drawn by a hand round his group
            var rp = E.out(seg(t, 2.4 + m * 0.18, 3.6 + m * 0.18)), sur = m === SURESH;
            ctx.save(); if (sur) ctx.translate(offX, 0);
            ctx.setLineDash(sur ? [] : [Math.max(4, 9 * v.s), Math.max(5, 11 * v.s)]);
            sc.stroke(ctx, L.rings[m], rp, sur ? C.fg : C.fg2, sur ? Math.max(2.5, 4 * v.s) : Math.max(1.5, 2.2 * v.s), sur ? 1 : 0.7);
            ctx.restore(); ctx.setLineDash([]);
          }
          v.put(labS, L.c[SURESH][0] + offX, L.c[SURESH][1] + L.cr * 1.12 + L.g * 0.6, 0.5, 0, seg(t, 3.0, 3.6) * (1 - seg(t, 8.8, 9.2)));
          LEADS.forEach(function (l) {
            var a0 = 0.15 + l.order * 0.075, p = E.out(seg(t, a0, a0 + 1.05));
            if (p <= 0) return;
            var to = L.pos[l.i], fr = L.from[l.i];
            var x = lerp(fr[0], to[0], p) + Math.sin(amb * 0.6 + l.i) * 1.4 * v.s, y = lerp(fr[1], to[1], p) + Math.cos(amb * 0.5 + l.i * 1.7) * 1.4 * v.s;
            var qi = quiet.indexOf(l), si = sures.indexOf(l);
            var hol = qi >= 0 ? seg(t, 6.0 + qi * 0.16, 6.25 + qi * 0.16) : 0;
            var dark = si >= 0 ? seg(t, 8.1 + si * 0.12, 8.5 + si * 0.12) : 0;
            var heap = v.stage ? l.i : null;
            if (dark > 0) {
              sc.dot(ctx, x, y, L.dr, { fill: C.fg, alpha: 1 - dark, heap: heap });
              sc.dot(ctx, x, y, L.dr, { ring: C.fg2, alpha: 0.3 * dark });
            } else if (hol > 0) {
              sc.dot(ctx, x, y, L.dr, { fill: C.fg, alpha: 1 - hol, heap: heap });
              sc.dot(ctx, x, y, L.dr, { ring: C.bad, alpha: hol, lw: Math.max(2, L.dr * 0.3) });
            } else sc.dot(ctx, x, y, L.dr, { fill: C.fg, heap: heap });
            sc.glyph(ctx, l.src, x, y - L.dr - L.g * 0.8, L.g, C.fg2, (1 - dark * 0.8) * clamp(p * 1.4, 0, 1));
          });
          v.put(labQ, v.R.x + v.R.w / 2, v.R.y + v.R.h, 0.5, 1, seg(t, 9.3, 9.9));
        }
        return { END: 10.2, layout: layout, draw: draw };
      }

      // ---- 17 sheet: one plain sentence types itself; five columns appear; the leads fly in. Step one lights.
      function sheet() {
        var g, ch = chatBox(v, [{ who: 'me', text: slide.chat || 'Make me a lead sheet with a total by stage.' }]),
          labs = stageLabels(v), lad = v.text('sc-lab sc-ladl', 'Step 1: Capture');
        var mine = LEADS.filter(function (l) { return l.owner !== SURESH; });
        function layout() { g = sheetGeom(v); }
        function draw(t, amb) {
          placeBox(v, g, ch.box, E.out(seg(t, 0, 0.5)));
          type(ch.b[0], seg(t, 0.5, 3.9));
          ch.box.classList.toggle('sc-caret', t < 4.2);
          drawSheet(v, g, seg(t, 4.0, 4.6), t - 4.0);
          labs.forEach(function (lb, c) { v.put(lb, g.cols[c], g.sheet.y + g.head * 0.52, 0.5, 0.5, seg(t, 4.3 + c * 0.1, 4.7 + c * 0.1)); });
          var R = v.R;
          mine.forEach(function (l, k) {
            var a0 = 5.0 + k * 0.06, p = E.out(seg(t, a0, a0 + 0.9));
            if (p <= 0) return;
            var to = g.pos[l.i], fr = [R.x + R.w * (0.1 + 0.8 * ((l.order * 37) % 100) / 100), -30];
            var x = lerp(fr[0], to[0], p), y = lerp(fr[1], to[1], p) + Math.sin(amb * 0.8 + l.i) * v.s * p;
            sc.dot(ctx, x, y, g.dr, { fill: C.fg, alpha: clamp(p * 2, 0, 1) });
          });
          sc.ladder(v, g.sheet.x + g.margin * 1.6, g.sheet.y + g.sheet.h - g.foot * 0.5, Math.max(5, g.dr * 0.6), 1, seg(t, 7.0, 7.5), lad);
        }
        return { END: 8.0, layout: layout, draw: draw };
      }

      // ---- 18 red: day seven, quiet leads go red; one sentence drafts a follow-up for each, you approve;
      // Suresh's leads come back and fill; one line goes round every lead.
      function red() {
        var g, first = ((PQ.SLIDES || []).filter(function (s) { return s.id === 'sales-sheet'; })[0] || {}).chat || '';
        var ch = chatBox(v, [{ who: 'me', text: first, old: true }, { who: 'me', text: slide.chat || 'Write a follow-up for every red lead.' },
          { who: 'ai', text: 'Drafted one for each red lead. For example:' }, { who: 'ai', text: sample('en') }]);
        ch.b[3].lang = 'en'; ch.b[3].classList.add('sc-draft');
        var ok = document.createElement('div'); ok.className = 'sc-ok'; ok.textContent = 'Approve'; ch.box.appendChild(ok);
        var labs = stageLabels(v), dayL = v.text('sc-lab sc-day', 'Day 1'), lad = v.text('sc-lab sc-ladl', 'Step 3: Automate');
        dayL.setAttribute('data-sc-num', 'axis');
        var reds = LEADS.filter(function (l) { return l.owner !== SURESH && l.quiet; });
        var sures = LEADS.filter(function (l) { return l.owner === SURESH; });
        var thread;
        function layout() { g = sheetGeom(v); thread = g.weave; }
        function draw(t, amb) {
          placeBox(v, g, ch.box, 1);
          type(ch.b[1], seg(t, 4.2, 5.4)); type(ch.b[2], seg(t, 5.8, 6.3)); type(ch.b[3], seg(t, 6.4, 7.6));
          ch.box.classList.toggle('sc-caret', t > 4.0 && t < 5.6);
          var okA = seg(t, 7.6, 8.0);
          ok.style.display = okA > 0 ? '' : 'none'; ok.style.opacity = String(okA); ok.classList.toggle('sc-on', t > 8.6);
          drawSheet(v, g, 1, 9);
          labs.forEach(function (lb, c) { v.put(lb, g.cols[c], g.sheet.y + g.head * 0.52, 0.5, 0.5, 1); });
          var day = 1 + Math.floor(seg(t, 0.4, 2.8) * 6.0001);
          if (dayL._d !== day) { dayL._d = day; dayL.textContent = 'Day ' + day; dayL.classList.toggle('sc-bad', day >= 7); }
          v.put(dayL, g.sheet.x + g.sheet.w - g.margin * 0.6, g.sheet.y + g.sheet.h - g.foot * 0.5, 1, 0.5, 1 - seg(t, 9.6, 10.0));
          var lineP = seg(t, 11.0, 12.2);           // --t-scene caps a line at 1.2 s (2.8)
          LEADS.forEach(function (l) {
            var p = g.pos[l.i], x = p[0], y = p[1] + Math.sin(amb * 0.8 + l.i) * 0.8 * v.s;
            if (l.owner === SURESH) {          // Suresh's dark dots come back from the edge, land, and fill
              var k = sures.indexOf(l), a0 = 9.2 + k * 0.13, q = E.out(seg(t, a0, a0 + 0.8));
              if (q <= 0) return;
              x = lerp(-40, x, q); y = lerp(v.R.y + v.R.h * (0.2 + 0.08 * k), y, q);
              var fill = seg(t, a0 + 0.6, a0 + 0.9);
              sc.dot(ctx, x, y, g.dr, { ring: C.fg2, alpha: 1 - fill });
              if (fill > 0) sc.dot(ctx, x, y, g.dr * E.out(fill), { fill: C.fg });
              return;
            }
            var ri = reds.indexOf(l);
            if (ri < 0) { sc.dot(ctx, x, y, g.dr, { fill: C.fg }); return; }
            var goRed = seg(t, 2.9 + ri * 0.18, 3.1 + ri * 0.18), draft = E.back(seg(t, 7.8 + ri * 0.1, 8.2 + ri * 0.1)),
              appr = seg(t, 8.6 + ri * 0.08, 8.9 + ri * 0.08);
            if (appr >= 1) sc.dot(ctx, x, y, g.dr, { fill: C.fg });
            else {
              sc.dot(ctx, x, y, g.dr, { fill: C.fg, alpha: 1 - goRed });
              sc.dot(ctx, x, y, g.dr, { ring: C.bad, alpha: goRed, lw: Math.max(2, g.dr * 0.32) });
              if (appr > 0) sc.dot(ctx, x, y, g.dr * E.out(appr), { fill: C.fg });
            }
            if (draft > 0) {     // a drafted message beside the red lead, with its Approve tick
              var gg = g.dr * 1.6 * draft, bx = x + g.dr * 1.2 + gg * 0.5, by = y - g.dr * 1.0 - gg * 0.3;
              var fade = 1 - seg(t, 9.2, 9.8);
              sc.glyph(ctx, 2, bx, by, gg, C.accent, clamp(draft, 0, 1) * fade);
              if (fade > 0) sc.tick(ctx, bx, by - gg * 0.05, gg * 0.55, C.accent, appr);
            }
          });
          sc.stroke(ctx, thread, lineP, C.accent, Math.max(2.5, 4 * Math.max(0.6, v.s)));
          sc.ladder(v, g.sheet.x + g.margin * 1.6, g.sheet.y + g.sheet.h - g.foot * 0.5, Math.max(5, g.dr * 0.6), 3, seg(t, 8.0, 8.5), lad);
        }
        return { END: 12.4, layout: layout, draw: draw };
      }

      // ---- 19 send: one quiet lead, large; the hall's dots turn orange as phones send. A sample flips language.
      function send() {
        var L = {}, hall = { joined: 0, done: 0, shown: 0, known: false },
          num = v.text('sc-num sc-count', ''), numL = v.text('sc-lab sc-countl', 'sent or ready'),
          when = v.text('sc-lab sc-when', ''); when.setAttribute('data-sc-num', 'hall');
        num.setAttribute('data-sc-num', 'hall');
        var card = v.text('sc-card sc-langs'), samp = document.createElement('div');
        samp.className = 'sc-lab sc-samp'; samp.textContent = 'Sample message';
        var sw = document.createElement('div'); sw.className = 'sc-switch'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Language of the sample');
        var msg = document.createElement('p'); msg.className = 'sc-msg';
        var T = PQ.PROMPTS && PQ.PROMPTS['follow-up'] && PQ.PROMPTS['follow-up'].langs;
        var langs = [['en', 'English'], ['kn', 'ಕನ್ನಡ'], ['te', 'తెలుగు'], ['hi', 'हिंदी']].filter(function (l) { return l[0] === 'en' || (T && T[l[0]]); });
        var pick = -1;
        var btns = langs.map(function (l, i) {
          var b = document.createElement('button'); b.type = 'button'; b.textContent = l[1]; b.lang = l[0];
          b.addEventListener('click', function () { pick = i; b.blur(); v.kick(); });   // blur: Space stays the deck's
          sw.appendChild(b); return b;
        });
        card.appendChild(samp); card.appendChild(sw); card.appendChild(msg);
        var queue = [], order = [];
        function counters(c) {
          if (!c) return;
          var j = +c.joined || 0, d = c.done && c.done['sales-send'] != null ? +c.done['sales-send'] : 0;
          hall.known = true;
          if (j !== hall.joined) { hall.joined = j; if (L.r1) layoutSeats(); }
          if (d > hall.done && !v.reduce && typeof sc.T !== 'number') {
            var now = v.now(), k = Math.min(d - hall.done, 400), st = Math.min(0.08, 1.5 / k);
            for (var i = 0; i < k; i++) queue.push(now + i * st);
          }
          hall.done = d;
        }
        function layoutSeats() {
          var n = Math.max(hall.joined, hall.done), r0 = L.r0, r1 = L.r1, area = Math.PI / 2 * (r1 * r1 - r0 * r0);
          var sp = clamp(Math.sqrt(area / Math.max(1, n)) * 0.92, 9, 46 * Math.max(0.5, v.s));
          var seats = [], rad = r0 + sp / 2;
          while (seats.length < n && rad < r1 + sp * 8) {
            var cnt = Math.max(1, Math.floor(Math.PI * rad / sp));
            for (var k = 0; k < cnt && seats.length < n; k++) {
              var a = Math.PI + (k + 0.5) / cnt * Math.PI;
              seats.push([L.cx + Math.cos(a) * rad, L.cy + Math.sin(a) * rad]);
            }
            rad += sp;
          }
          L.seats = seats; L.sr = clamp(sp * 0.34, 3, 16 * Math.max(1, v.s));
          order = sc.shuffle(seats.map(function (s, i) { return i; }), 1919);
        }
        function layout() {
          var R = v.R;
          if (!v.narrow) {
            L.r1 = Math.min(R.h * 0.68, R.w * 0.27); L.cx = R.x + Math.max(L.r1, R.w * 0.26); L.cy = R.y + L.r1;
            L.card = { x: R.x + R.w * 0.58, y: R.y + R.h * 0.04, w: R.w * 0.42 };
          } else {
            L.r1 = Math.min(R.h * 0.3, R.w * 0.5); L.cx = R.x + R.w / 2; L.cy = R.y + L.r1;
            L.card = { x: R.x, y: L.cy + L.r1 * 0.5 * 0.56 + v.fs * 2.6, w: R.w };
          }
          L.r0 = L.r1 * 0.48; L.dot = L.r0 * 0.5;
          card.style.width = L.card.w + 'px';
          layoutSeats();
        }
        if (v.free) {
          var res = PQ.RESULTS && PQ.RESULTS.counters;
          if (res) { counters(res); queue = []; when.textContent = 'GAVS, ' + ((PQ.META && PQ.META.date) || ''); }
        }
        v.on('counters', function (c) { counters(c); v.kick(); });
        function draw(t, amb) {
          var cx = L.cx, cy = L.cy, ent = E.out(seg(t, 0, 0.8)), seats = L.seats || [];
          var sent = Math.min(hall.done, seats.length), doneAt = {};
          for (var i = 0; i < sent; i++) doneAt[order[i]] = i;
          seats.forEach(function (s, i) {           // the hall: one dot per phone joined
            var a = clamp(ent * 1.3 - (i / Math.max(1, seats.length)) * 0.3, 0, 1), di = doneAt[i];
            if (di == null) { sc.dot(ctx, s[0], s[1], L.sr, { ring: C.fg2, alpha: a * 0.8, lw: Math.max(1.2, L.sr * 0.3) }); return; }
            var qk = queue.length - (sent - di), qi = qk >= 0 ? queue[qk] : null;
            var lit = qi == null ? 1 : seg(t, qi, qi + 0.2);
            if (lit < 1) sc.dot(ctx, s[0], s[1], L.sr, { ring: C.fg2, alpha: a * (1 - lit) });
            if (lit > 0) sc.dot(ctx, s[0], s[1], L.sr, { fill: C.accent, alpha: a, orb: true });
            if (qi != null) {                      // a short line toward the centre
              var p = seg(t, qi, qi + 0.75);
              if (p > 0 && p < 1) {
                var dx = cx - s[0], dy = cy - s[1], d = Math.hypot(dx, dy), stopAt = (d - L.dot * 1.15) / d;
                var h = E.out(p) * stopAt, tl = Math.max(0, h - 0.22);
                sc.stroke(ctx, sc.poly([[s[0] + dx * tl, s[1] + dy * tl], [s[0] + dx * h, s[1] + dy * h]]), 1, C.accent, Math.max(1.5, L.sr * 0.5), 1 - p * 0.5);
              }
            }
          });
          // the one quiet lead: hollow and red; it fills from below as the hall sends
          var pulse = v.reduce ? 0 : 0.5 + 0.5 * Math.sin(amb * 2.2);
          var share = hall.joined ? clamp(hall.done / hall.joined, 0, 1) : 0;
          hall.shown += (share - hall.shown) * (v.reduce || typeof sc.T === 'number' ? 1 : 0.06);
          if (!v.reduce) sc.dot(ctx, cx, cy, L.dot * (1.1 + 0.16 * pulse), { ring: C.bad, alpha: 0.35 * (1 - pulse) * ent, lw: Math.max(1.5, L.dot * 0.03) });
          if (hall.shown > 0.002) {
            ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, L.dot, 0, 6.283); ctx.clip();
            ctx.globalAlpha = 0.9; ctx.fillStyle = C.accent;
            ctx.fillRect(cx - L.dot, cy + L.dot - 2 * L.dot * hall.shown, L.dot * 2, 2 * L.dot * hall.shown);
            ctx.restore(); ctx.globalAlpha = 1;
          }
          sc.dot(ctx, cx, cy, L.dot * E.back(ent), { ring: C.bad, lw: Math.max(4, L.dot * 0.09) });
          var shownN = (hall.known || !v.free) ? hall.done : null;
          if (num._v !== shownN) { num._v = shownN; num.textContent = shownN == null ? '' : String(shownN); }
          var below = cy + L.dot * 1.22;
          v.put(num, cx, below, 0.5, 0, shownN == null ? 0 : ent);
          v.put(numL, cx, below + num.offsetHeight * 0.92, 0.5, 0, shownN == null ? 0 : ent);
          v.put(when, cx, below + num.offsetHeight * 0.92 + v.fs * 1.3, 0.5, 0, when.textContent ? ent : 0);
          if (v.narrow) L.card.y = below + num.offsetHeight * 0.92 + numL.offsetHeight + (when.textContent ? v.fs * 1.3 : 0) + v.fs;   // the card waits under the count
          // the sample, flipping language every 3.2 s until someone picks one
          var li = pick >= 0 ? pick : (v.reduce ? 0 : Math.floor(Math.max(0, amb - 1.0) / 3.2) % langs.length);
          if (msg._li !== li) {
            msg._li = li; msg.lang = langs[li][0]; msg.textContent = sample(langs[li][0]);
            btns.forEach(function (b, i) { b.setAttribute('aria-pressed', i === li ? 'true' : 'false'); });
          }
          v.put(card, L.card.x, L.card.y, 0, 0, E.out(seg(t, 0.6, 1.2)));
          if (queue.length && queue[queue.length - 1] + 1 < t) queue = [];
        }
        return { END: 1.6, layout: layout, draw: draw, live: function (x) { counters(x && 'counters' in x ? x.counters : x); } };   // B's live(x) or bare counters
      }

      // ---- 20 drop: the sheet folds to three groups; the first tray dot fills.
      function drop() {
        var g, G = {}, names = ['Value by stage', 'Leads gone quiet', 'Quotes due this week'],
          labs = names.map(function (n) { return v.text('sc-lab sc-grp', n); }), trayL = v.text('sc-lab sc-trayl', '1 of 7');
        trayL.setAttribute('data-sc-num', 'axis');
        function grp(l) { return l.quiet ? 1 : (l.stage === 2 || l.stage === 3) ? 2 : 0; }
        var thread;
        function layout() {
          g = sheetGeom(v); thread = g.weave;
          var R = v.R;
          G.r = Math.min(R.w * (v.narrow ? 0.13 : 0.075), R.h * 0.17);
          G.c = [0, 1, 2].map(function (k) { return [R.x + R.w * (k * 2 + 1) / 6, R.y + G.r + R.h * 0.04]; });
          G.pos = {};
          var by = [[], [], []]; LEADS.forEach(function (l) { by[grp(l)].push(l); });
          by.forEach(function (arr, k) { var sp = sc.sun(arr.length, G.r, 0.4, 300 + k); arr.forEach(function (l, j) { G.pos[l.i] = [G.c[k][0] + sp[j][0], G.c[k][1] + sp[j][1]]; }); });
          G.tr = Math.min(R.h * 0.075, R.w * (v.narrow ? 0.045 : 0.03)); G.ty = R.y + R.h * 0.76;
          labs.forEach(function (lb) { lb.style.maxWidth = (R.w / 3 * 0.92) + 'px'; });
        }
        function draw(t, amb) {
          var fold = E.inout(seg(t, 0.4, 1.6));
          drawSheet(v, g, 1 - seg(t, 0.2, 0.9), 9);
          sc.stroke(ctx, thread, 1, C.accent, Math.max(2.5, 4 * Math.max(0.6, v.s)), 1 - seg(t, 0, 0.5));
          var dr = lerp(g.dr, Math.max(3.5, g.dr * 0.85), fold);
          LEADS.forEach(function (l) {
            var a = g.pos[l.i], b = G.pos[l.i], d = 0.02 * (l.order % 12), f = E.inout(seg(t, 0.4 + d, 1.5 + d));
            var q = grp(l) === 1;
            sc.dot(ctx, lerp(a[0], b[0], f) + Math.sin(amb * 0.7 + l.i) * v.s * f, lerp(a[1], b[1], f), dr,
              q ? { ring: C.bad, lw: Math.max(2, dr * 0.32), alpha: f } : { fill: C.fg });
            if (q && f < 1) sc.dot(ctx, lerp(a[0], b[0], f), lerp(a[1], b[1], f), dr, { fill: C.fg, alpha: 1 - f });
          });
          labs.forEach(function (lb, k) { v.put(lb, G.c[k][0], G.c[k][1] + G.r + v.fs * 0.45, 0.5, 0, seg(t, 1.5 + k * 0.12, 1.9 + k * 0.12)); });
          var ta = E.out(seg(t, 1.9, 2.4));
          sc.tray(v, v.R.x + v.R.w / 2, G.ty, G.tr * (0.7 + 0.3 * ta), 1, seg(t, 2.6, 3.3), ta);
          v.put(trayL, v.R.x + v.R.w / 2, G.ty + G.tr * 1.9, 0.5, 0, seg(t, 3.0, 3.4));
        }
        return { END: 3.6, layout: layout, draw: draw };
      }
    });
  };

  // ------------------------------------------------------------------ lane (24 flow, 26 sorted)
  PQ.S.lane = function (el, api) {
    return sc.mount('lane', el, api, function (v, state) {
      var C = v.col, ctx = v.ctx, L = {};
      var ticks = [0, 30, 60, 90].map(function (d) { var n = v.text('sc-lab sc-tick', d === 90 ? '90+ days' : String(d)); n.setAttribute('data-sc-num', 'axis'); return n; });
      function axis(y0, x0, x1) {
        L.x0 = x0; L.x1 = x1; L.ay = y0;
        L.dx = function (days) { return lerp(x0, x1, clamp(days, 0, 120) / 120); };
      }
      function drawAxis(a) {
        ctx.globalAlpha = a; ctx.strokeStyle = C.fg2; ctx.lineWidth = Math.max(1.5, 2 * v.s);
        ctx.beginPath(); ctx.moveTo(L.x0, L.ay); ctx.lineTo(L.x1, L.ay); ctx.stroke();
        [0, 30, 60, 90].forEach(function (d, i) {
          var x = L.dx(d), tk = 8 * Math.max(0.6, v.s);
          ctx.beginPath(); ctx.moveTo(x, L.ay - tk); ctx.lineTo(x, L.ay + tk); ctx.stroke();
          v.put(ticks[i], x, L.ay + v.fs * 0.45, i === 0 ? 0.2 : i === 3 ? 0.1 : 0.5, 0, a);
        });
        ctx.globalAlpha = 1;
      }
      return state === 'sorted' ? sorted() : flow();

      // ---- 24: invoices drift right; past 30 they are half full, past 60 hollow and red, past 90 they pile.
      // Above, the days of the month: the cash runs out by the 20th.
      function flow() {
        var cashL = v.text('sc-lab', 'Cash in bank'), dayL = v.text('sc-lab sc-bad', 'The 20th'), q = v.text('sc-lab sc-q', 'Past 60 days: ?');
        dayL.setAttribute('data-sc-num', 'axis'); q.setAttribute('data-sc-num', 'axis');
        var SP = 0.13, VEL = 19, INV = [];          // one invoice every 0.13 s, drifting 19 days a second
        var r = sc.rng(2424);
        for (var i = 0; i < 1200; i++) {
          var u = r(), paid = u < 0.34 ? 10 + r() * 20 : u < 0.6 ? 31 + r() * 28 : u < 0.78 ? 61 + r() * 28 : 999;
          INV.push({ s: -2.2 + i * SP, paid: paid, y: r(), k: i });
        }
        function layout() {
          var R = v.R;
          L.dayY = R.y + R.h * 0.06; L.dayX0 = R.x + (v.narrow ? 0 : R.w * 0.17); L.dayX1 = R.x + R.w;
          L.dr = clamp((L.dayX1 - L.dayX0) / 30 * 0.27, 3, 13 * Math.max(1, v.s));
          axis(R.y + R.h * 0.84, R.x, R.x + R.w * (v.narrow ? 0.84 : 0.9));
          L.top = R.y + R.h * 0.34; L.bot = L.ay - v.fs * 0.5;
          L.r = clamp(Math.min(R.h, R.w * 1.2) * 0.022, 4, 14 * Math.max(1, v.s));   // phones: the width decides
          L.pileX = R.x + R.w - L.r * 1.4;
        }
        function draw(t, amb) {
          var ent = E.out(seg(t, 0, 0.7));
          drawAxis(ent);
          var pile = 0, per = Math.max(2, Math.floor((L.bot - L.top) / (L.r * 2.3)));
          var tt = v.reduce ? 9 : amb + 6;     // the stream is a pure function of time; it was already flowing before we arrived
          for (var n = 0; n < INV.length; n++) {
            var iv = INV[n], age = (tt - iv.s) * VEL;
            if (age < 0) break;
            var y = lerp(L.top + L.r, L.bot - L.r, iv.y);
            if (iv.paid < 999 && age >= iv.paid) {    // paid: it rises toward the cash row and goes
              var up = (age - iv.paid) / VEL;
              if (up > 0.6) continue;
              var p = E.out(up / 0.6);
              sc.dot(ctx, L.dx(iv.paid), lerp(y, L.dayY, p), L.r * (1 - p * 0.5), { fill: C.fg, alpha: (1 - p) * ent });
              continue;
            }
            if (age >= 90) {                          // piles against the right edge
              var j = pile++, col = Math.floor(j / per), row = j % per;
              if (col > 3) continue;
              var land = E.out(clamp((age - 90) / 14, 0, 1));
              sc.dot(ctx, lerp(L.dx(90), L.pileX - col * L.r * 2.3, land), lerp(y, L.bot - L.r - row * L.r * 2.3, land), L.r,
                { ring: C.bad, lw: Math.max(2, L.r * 0.32), alpha: ent });
              continue;
            }
            var o = age < 30 ? { fill: C.fg, heap: v.stage ? iv.k : null } : age < 60 ? { half: true, fill: C.fg, ring: C.fg } : { ring: C.bad, lw: Math.max(2, L.r * 0.32) };
            o.alpha = ent;
            sc.dot(ctx, L.dx(age), y + Math.sin(amb * 1.3 + iv.k) * 1.2 * v.s, L.r, o);
          }
          // the days of the month: thirty dots of cash, gone by the 20th
          var dp = seg(t, 0.8, 6.5), day = 1 + Math.floor(dp * 19.0001), gone = Math.round(30 * Math.min(1, day / 20));
          for (var d = 0; d < 30; d++) {
            var x = lerp(L.dayX0 + L.dr, L.dayX1 - L.dr, d / 29), a = clamp(ent * 2 - d / 30, 0, 1);
            var hol = d >= 30 - gone;
            if (d === day - 1 && dp < 1) sc.dot(ctx, x, L.dayY, L.dr * 1.9, { ring: C.fg2, alpha: a, lw: Math.max(1.5, L.dr * 0.22) });
            sc.dot(ctx, x, L.dayY, L.dr, hol ? { ring: d >= 19 ? C.bad : C.fg2, alpha: a, lw: Math.max(1.5, L.dr * 0.35) } : { fill: C.fg, alpha: a });
          }
          var x20 = lerp(L.dayX0 + L.dr, L.dayX1 - L.dr, 19 / 29);
          if (dp >= 1) sc.dot(ctx, x20, L.dayY, L.dr * 1.9, { ring: C.bad, lw: Math.max(1.5, L.dr * 0.25) });
          v.put(cashL, v.narrow ? L.dayX0 : L.dayX0 - L.dr * 3, L.dayY + (v.narrow ? L.dr * 2.2 : 0), v.narrow ? 0 : 1, v.narrow ? 0 : 0.5, ent);
          v.put(dayL, x20, L.dayY + L.dr * 2.4, 0.5, 0, seg(t, 6.2, 6.7));
          var qa = seg(t, 6.8, 7.4);
          v.put(q, L.dx(90), L.top - L.r * 1.5, 0.5, 1, qa);
          ctx.globalAlpha = qa * 0.6; ctx.strokeStyle = C.bad; ctx.setLineDash([6, 8]); ctx.lineWidth = Math.max(1, 1.5 * v.s);
          ctx.beginPath(); ctx.moveTo(L.dx(60), L.top - L.r); ctx.lineTo(L.dx(60), L.ay); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
        }
        return { END: 7.6, layout: layout, draw: draw };
      }

      // ---- 26: a messy debtor list sorts by age; soft, firm and final reminders rise from the 30, 60 and 90 groups.
      function sorted() {
        var listL = v.text('sc-lab', 'Your debtor list'), big = v.text('sc-lab sc-big', '₹8 lakh, 75 days'),
          cards = [['Soft', '30 days'], ['Firm', '60 days'], ['Final', '90 days']].map(function (c) {
            var n = v.text('sc-card sc-rem'), h = document.createElement('b'); h.textContent = c[0];
            var s = document.createElement('span'); s.textContent = ' at ' + c[1]; n.appendChild(h); n.appendChild(s);
            for (var k = 0; k < 2; k++) n.appendChild(document.createElement('i'));
            n.setAttribute('data-sc-num', 'axis'); return n;
          }), lad = v.text('sc-lab sc-ladl', 'Step 3: Automate');
        big.setAttribute('data-sc-num', 'illus');
        var D = [], r = sc.rng(2626);
        for (var i = 0; i < 40; i++) {
          var u = r();
          D.push({ age: i === 0 ? 75 : u < 0.3 ? 5 + r() * 24 : u < 0.6 ? 31 + r() * 28 : u < 0.82 ? 61 + r() * 28 : 91 + r() * 25, k: i });
        }
        function bucket(a) { return a < 30 ? 0 : a < 60 ? 1 : a < 90 ? 2 : 3; }
        function layout() {
          var R = v.R;
          axis(R.y + R.h * 0.86, R.x + (v.narrow ? 0 : R.w * 0.02), R.x + R.w);
          var per = 5;
          L.r = clamp(Math.min(R.h * 0.03, (L.x1 - L.x0) / 4 / per / 2.9), 4, 16 * Math.max(1, v.s));
          var cnt = [0, 0, 0, 0];
          L.to = {};
          D.forEach(function (d) {
            if (d.k === 0) return;
            var b = bucket(d.age), j = cnt[b]++;
            L.to[d.k] = [L.dx(b * 30 + 15) + ((j % per) - (per - 1) / 2) * L.r * 2.6, L.ay - L.r * 2 - Math.floor(j / per) * L.r * 2.6];
          });
          L.to[0] = [L.dx(75), L.ay - L.r * 2 - Math.ceil(cnt[2] / per) * L.r * 2.6 - L.r * 4.2];   // the one large debt, above its group
          L.from = {};
          D.forEach(function (d, i) { L.from[d.k] = [R.x + L.r * 2 + (i % 3) * L.r * 2.6, R.y + v.fs * 1.6 + Math.floor(i / 3) * L.r * 2.6]; });
          L.cw = v.narrow ? R.w : (L.x1 - L.x0) / 4 * 0.94;   // phones: the three cards stack as a list
          cards.forEach(function (c) { c.style.width = L.cw + 'px'; });
        }
        function draw(t, amb) {
          var R = v.R;
          v.put(listL, R.x, R.y, 0, 0, (1 - seg(t, 1.0, 1.4)) * E.out(seg(t, 0, 0.4)));
          drawAxis(seg(t, 0.6, 1.1));
          D.forEach(function (d, i) {
            var b = bucket(d.age), p = E.inout(seg(t, 1.0 + i * 0.05, 2.0 + i * 0.05));
            var a = L.from[d.k], z = L.to[d.k], x = lerp(a[0], z[0], p), y = lerp(a[1], z[1], p) + Math.sin(amb + i) * 0.8 * v.s;
            if (d.k === 0) { sc.dot(ctx, x, y, L.r * (1 + 1.6 * E.back(seg(t, 4.6, 5.2))), { half: true, fill: C.fg, ring: C.fg }); return; }
            sc.dot(ctx, x, y, L.r, b === 0 ? { fill: C.fg } : b === 1 ? { half: true, fill: C.fg, ring: C.fg } : { ring: C.bad, lw: Math.max(2, L.r * 0.3) });
          });
          v.put(big, L.dx(75), L.to[0][1] - L.r * 3.2, 0.5, 1, seg(t, 4.8, 5.3));
          cards.forEach(function (c, i) {
            var p = E.out(seg(t, 2.6 + i * 0.35, 3.4 + i * 0.35));
            if (v.narrow) v.put(c, R.x + (1 - p) * v.fs, R.y + i * (c.offsetHeight + v.fs * 0.4), 0, 0, p);
            else v.put(c, L.dx(i * 30 + 45), lerp(L.ay - R.h * 0.4, R.y, p), 0.5, 0, p);
          });
          sc.ladder(v, R.x + L.r, R.y + R.h - L.r * 0.6, Math.max(5, L.r * 0.7), 3, seg(t, 5.3, 5.8), lad);
        }
        return { END: 6.0, layout: layout, draw: draw };
      }
    });
  };

  // ------------------------------------------------------------------ weeks (27): thirteen weeks of cash
  PQ.S.weeks = function (el, api) {
    return sc.mount('weeks', el, api, function (v) {
      var C = v.col, ctx = v.ctx, L = { k: 0 }, late = null;   // null: the script flips it; true/false: the presenter did
      // Illustration (stop 27 is tagged): closing cash in lakh, weeks 1 to 13, before and after "30 days late".
      var BASE = [14, 12, 13, 11, 10, 9, 10, 11, 12, 11, 13, 14, 15];
      var LATE = [14, 12, 13, 8, 4, -3, -1, 2, 6, 8, 11, 13, 14];
      var sw = v.text('sc-toggle');
      var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'sc-sw'; btn.setAttribute('role', 'switch');
      var knob = document.createElement('span'); knob.className = 'sc-knob'; knob.setAttribute('aria-hidden', 'true');
      var lab = document.createElement('span'); lab.textContent = 'Customers pay 30 days late';
      btn.appendChild(knob); btn.appendChild(lab); sw.appendChild(btn); sw.setAttribute('data-sc-num', 'illus');
      btn.addEventListener('click', function () { late = !(L.k > 0.5); btn.blur(); v.kick(); });   // blur: Space stays the deck's
      var zero = v.text('sc-lab', '₹0'), w1 = v.text('sc-lab sc-tick', 'Week 1'), w6 = v.text('sc-lab sc-tick sc-bad', 'Week 6'), w13 = v.text('sc-lab sc-tick', 'Week 13');
      [zero, w1, w6, w13].forEach(function (n) { n.setAttribute('data-sc-num', 'axis'); });
      var tot = v.text('sc-tots');
      function mk(name, digits, diff) {
        var b = document.createElement('div'); b.className = 'sc-tot';
        var n = document.createElement('div'); n.className = 'sc-totl'; n.textContent = name;
        var d = document.createElement('div'); d.className = 'sc-totn';
        d.appendChild(document.createTextNode('₹' + digits.slice(0, diff)));
        var x = document.createElement('span'); x.className = 'sc-diff'; x.textContent = digits.charAt(diff); d.appendChild(x);
        d.appendChild(document.createTextNode(digits.slice(diff + 1)));
        b.appendChild(n); b.appendChild(d); b.setAttribute('data-sc-num', 'illus'); tot.appendChild(b); return x;
      }
      var aiT = sc.inr(4180000), bkT = sc.inr(4130000), di = 0;
      while (aiT.charAt(di) === bkT.charAt(di)) di++;
      var d1 = mk('The AI\'s total', aiT, di), d2 = mk('Your books', bkT, di);
      var trayL = v.text('sc-lab sc-trayl', '3 of 7'); trayL.setAttribute('data-sc-num', 'axis');
      function layout() {
        var R = v.R;
        L.cx0 = R.x + R.w * 0.02; L.cx1 = R.x + R.w * (v.narrow ? 0.86 : 0.6);
        L.top = R.y + v.fs * 2.6; L.bot = R.y + R.h * (v.narrow ? 0.5 : 0.8);
        L.y = function (val) { return lerp(L.bot, L.top, (val + 4) / 20); };    // scale: -4 to 16 lakh
        L.zy = L.y(0);
        L.r = clamp((L.cx1 - L.cx0) / 13 * 0.15, 4, 13 * Math.max(1, v.s));
        L.side = v.narrow ? { x: R.x, y: R.y + R.h * 0.6, w: R.w } : { x: R.x + R.w * 0.68, y: R.y + R.h * 0.02, w: R.w * 0.32 };
        tot.style.width = L.side.w + 'px';
        L.tray = v.narrow ? [R.x + R.w / 2, R.y + R.h * 0.94] : [R.x + R.w * 0.84, R.y + R.h * 0.86];
        L.tr = Math.min(R.h * 0.04, (v.narrow ? R.w : R.w * 0.32) / 24);
      }
      function draw(t, amb) {
        var ent = E.out(seg(t, 0, 0.6));
        var target = late == null ? E.inout(seg(t, 2.6, 3.6)) : (late ? 1 : 0);
        if (late == null || v.reduce || !v.running) L.k = target; else L.k += (target - L.k) * 0.14;
        var k = L.k;
        btn.setAttribute('aria-checked', k > 0.5 ? 'true' : 'false');
        v.put(sw, L.cx0, v.R.y, 0, 0, ent);
        ctx.globalAlpha = ent; ctx.strokeStyle = C.fg; ctx.lineWidth = Math.max(1.5, 2 * v.s);    // the rule at ₹0
        ctx.beginPath(); ctx.moveTo(L.cx0, L.zy); ctx.lineTo(L.cx1, L.zy); ctx.stroke(); ctx.globalAlpha = 1;
        v.put(zero, L.cx1 + v.fs * 0.35, L.zy, 0, 0.5, ent);
        var pts = BASE.map(function (b, i) { return [lerp(L.cx0, L.cx1, i / 12), L.y(lerp(b, LATE[i], k))]; });
        var P = sc.poly(pts), drawP = seg(t, 0.5, 1.5), lw = Math.max(2.5, 4 * Math.max(0.6, v.s));
        sc.stroke(ctx, P, drawP, C.accent, lw);
        if (k > 0.02 && drawP >= 1) {           // the part under the rule turns red
          ctx.save(); ctx.beginPath(); ctx.rect(0, L.zy, v.W, v.H); ctx.clip();
          sc.stroke(ctx, P, 1, C.bad, lw * 1.2);
          ctx.restore();
        }
        pts.forEach(function (p, i) {
          var a = seg(t, 0.4 + i * 0.07, 0.6 + i * 0.07), under = lerp(BASE[i], LATE[i], k) < 0;
          sc.dot(ctx, p[0], p[1], L.r, under ? { ring: C.bad, alpha: a, lw: Math.max(2, L.r * 0.32) } : { fill: C.fg, alpha: a });
        });
        v.put(w1, pts[0][0], L.bot + v.fs * 0.3, 0, 0, ent);
        v.put(w6, pts[5][0], L.bot + v.fs * 0.3, 0.5, 0, clamp(k * 2 - 0.4, 0, 1));
        v.put(w13, pts[12][0], L.bot + v.fs * 0.3, 1, 0, ent);
        v.put(tot, L.side.x, L.side.y, 0, 0, E.out(seg(t, 4.4, 5.0)));
        var on = seg(t, 5.3, 5.5) > 0;          // circle the one digit that differs
        d1.classList.toggle('sc-on', on); d2.classList.toggle('sc-on', on);
        var ta = E.out(seg(t, 6.2, 6.6));
        sc.tray(v, L.tray[0], L.tray[1], L.tr, 3, seg(t, 6.6, 7.3), ta);
        v.put(trayL, L.tray[0], L.tray[1] + L.tr * 1.9, 0.5, 0, seg(t, 6.9, 7.3));
      }
      return { END: 7.6, layout: layout, draw: draw };
    });
  };

  // ------------------------------------------------------------------ mondayPage (37): pick five of twelve
  // The hall's picks come from the tally (bus moment:tally / moment:reveal / stage:state, or PQ.RESULTS in free
  // scroll). No answers yet: twelve equal dots and an empty page. Open: dots grow with their count. Reveal: the top
  // five move onto the page under "Monday, 9:00", each with a thin line back to the tool it came from; one goes red;
  // the three-line note types itself (slide.note; a '{red}' token in it becomes the red row's name).
  var TOOL = [3, 1, 3, 0, 0, 3, 0, 2, 0, 3, 1, 3];   // option -> tool: 0 lead sheet, 1 debtor list, 2 staff page, 3 books
  var TOOLS = ['Lead sheet', 'Debtor list', 'Staff page', 'Books'];
  PQ.S.mondayPage = function (el, api) {
    var slide = (api && api.slide) || {}, mid = slide.moment || 'monday-five';
    var m = (PQ.MOMENTS || {})[mid] || { options: [], spec: { k: 5 } };
    var opts = (m.options || []).map(function (o) { return o.label; }), K = (m.spec && m.spec.k) || 5;
    var tally = null, phase = 'idle', revealAt = 0;
    function redOpt(tp) { return tp.indexOf(0) >= 0 ? 0 : tp[0]; }   // "Cash in bank" if the hall picked it
    var s = sc.mount('mondayPage', el, api, function (v) {
      var C = v.col, ctx = v.ctx, L = {};
      var labs = opts.map(function (o) { var e = v.text('sc-lab sc-opt', o); e.setAttribute('data-sc-num', 'copy'); return e; });
      var page = v.text('sc-mpage'), head = document.createElement('div'); head.className = 'sc-mhead'; head.textContent = 'Monday, 9:00';
      page.setAttribute('data-sc-num', 'copy');   // the rows are option labels from data.js; the head is a time
      page.appendChild(head);
      var rows = [];
      for (var i = 0; i < K; i++) { var r0 = document.createElement('div'); r0.className = 'sc-mrow'; r0.textContent = ' '; page.appendChild(r0); rows.push(r0); }
      var note = document.createElement('div'); note.className = 'sc-note'; page.appendChild(note);
      var noteL = (slide.note || []).map(function (s0) { var d = document.createElement('div'); d._full = s0; d._n = -1; note.appendChild(d); return d; });
      note.setAttribute('data-sc-num', 'illus');
      var nL = v.text('sc-lab sc-n', ''); nL.setAttribute('data-sc-num', 'hall');
      var tools = TOOLS.map(function (n) { return v.text('sc-lab sc-tool', n); });
      function counts() { return tally && tally.counts ? tally.counts.slice(0, opts.length) : null; }
      function top() {
        var c = counts(); if (!c) return null;
        return opts.map(function (o, i) { return i; }).sort(function (a, b) { return (c[b] || 0) - (c[a] || 0) || a - b; }).slice(0, K);
      }
      function layout() {
        var R = v.R, cols = v.narrow ? 3 : 4, rowsN = Math.ceil(opts.length / cols);
        var top0 = v.fs * 1.5;   // the answer count sits above the grid
        if (v.narrow) {          // phones: the page takes the height its rows need, the grid takes the rest
          page.style.width = R.w + 'px'; page.style.height = 'auto';
          var ph = Math.min(page.offsetHeight, R.h * 0.62);
          L.page = { x: R.x, y: R.y + R.h - ph, w: R.w, h: ph };
          L.grid = { x: R.x, y: R.y + top0, w: R.w, h: R.h - ph - top0 - v.fs };
        } else {
          L.grid = { x: R.x, y: R.y + top0, w: R.w * 0.56, h: R.h * 0.78 - top0 };
          L.page = { x: R.x + R.w * 0.6, y: R.y, w: R.w * 0.4, h: R.h };
        }
        L.cell = [L.grid.w / cols, L.grid.h / rowsN];
        L.dr = clamp(Math.min(L.cell[0], L.cell[1]) * 0.12, 4, 18 * Math.max(1, v.s));
        L.pos = opts.map(function (o, i) { return [L.grid.x + L.cell[0] * (i % cols + 0.5), L.grid.y + L.cell[1] * Math.floor(i / cols) + L.dr * 1.2]; });
        labs.forEach(function (lb) { lb.style.width = (L.cell[0] * 0.96) + 'px'; });
        page.style.width = L.page.w + 'px'; page.style.height = L.page.h + 'px';
        L.rad = parseFloat(getComputedStyle(page).borderTopLeftRadius) || 12;
        L.margin = parseFloat(getComputedStyle(page).paddingLeft) || 24;
        L.tools = TOOLS.map(function (n, i) { return [L.grid.x + L.grid.w * (i + 0.5) / 4, R.y + R.h * 0.9]; });
      }
      function draw(t, amb) {
        var c = counts(), tp = top(), max = c ? Math.max.apply(null, c.concat([1])) : 1;
        var rv = phase !== 'reveal' ? 0 : sc.since(v, revealAt);
        var ent = E.out(seg(t, 0, 0.7)), shown = tp && rv > 0;
        var pa = E.out(seg(t, 0.3, 0.9)), P0 = L.page;
        v.put(page, P0.x, P0.y, 0, 0, pa);
        ctx.globalAlpha = pa; ctx.fillStyle = C.page; ctx.beginPath(); sc.rrect(ctx, P0.x, P0.y, P0.w, P0.h, L.rad); ctx.fill();
        ctx.fillStyle = C.ledger; ctx.fillRect(P0.x + L.margin - 2, P0.y, 2, P0.h); ctx.globalAlpha = 1;
        var red = tp ? redOpt(tp) : null;
        var rowsY = rows.map(function (r0) { return [L.page.x + r0.offsetLeft + L.dr * 1.6, L.page.y + r0.offsetTop + r0.offsetHeight / 2]; });
        rows.forEach(function (r0, i) {
          var opt = shown ? tp[i] : null, lbl = opt == null ? ' ' : opts[opt];
          if (r0._l !== lbl) { r0._l = lbl; r0.textContent = lbl; }
          r0.classList.toggle('sc-red', !!(shown && rv > 2.6 && opt === red));
          r0.style.opacity = opt == null ? '1' : String(seg(rv, 0.8 + i * 0.12, 1.2 + i * 0.12));
        });
        opts.forEach(function (o, i) {
          var p = L.pos[i], n = c ? (c[i] || 0) : 0, size = c ? 0.55 + 0.95 * Math.sqrt(n / max) : 1;
          var ti = shown ? tp.indexOf(i) : -1, r = L.dr * size * ent;
          if (ti >= 0) {           // it grows and moves onto the page
            var q = E.inout(seg(rv, 0.2 + ti * 0.12, 1.1 + ti * 0.12)), to = rowsY[ti];
            var x = lerp(p[0], to[0], q), y = lerp(p[1], to[1], q), isRed = i === red && rv > 2.6;
            sc.dot(ctx, p[0], p[1], L.dr * 0.8, { ring: C.fg2, alpha: 0.6 * q });
            if (!v.narrow) {      // a thin line back to the tool it came from
              var lp = seg(rv, 1.4 + ti * 0.1, 2.2 + ti * 0.1), tl = L.tools[TOOL[i]];
              // It leaves from the page's edge, runs down the gutter and along under the grid, so it never crosses words.
              var lx = Math.min(x, L.page.x - L.dr), gx = L.page.x - L.dr * (2 + ti * 1.1), hy = tl[1] - L.dr * (1.8 + ti * 0.55);
              sc.stroke(ctx, sc.poly([[lx, y], [gx, y], [gx, hy], [tl[0], hy], [tl[0], tl[1] - L.dr * 1.2]]), lp, isRed ? C.bad : C.fg2, Math.max(1, 1.5 * v.s), 0.8);
            }
            var onPage = q > 0.6;
            sc.dot(ctx, x, y, lerp(r, L.dr * 0.9, q), isRed ? { ring: C.ledger, lw: Math.max(2, L.dr * 0.32) } : { fill: onPage ? C.lineInk : C.accent, orb: true });
            v.put(labs[i], p[0], p[1] + L.dr * 1.9, 0.5, 0, ent * (1 - q * 0.5));
          } else {
            var wob = Math.sin(amb * 1.1 + i) * 0.8 * v.s;
            sc.dot(ctx, p[0], p[1] + wob, Math.max(r, 2), !c || n > 0 ? { fill: C.fg, alpha: shown ? 0.45 : 1, heap: v.stage ? i + 900 : null } : { ring: C.fg2 });
            v.put(labs[i], p[0], p[1] + L.dr * 1.9, 0.5, 0, ent * (shown ? 0.55 : 1));
          }
        });
        if (!v.narrow) tools.forEach(function (tl, i) {
          var a = shown ? seg(rv, 1.2, 1.6) : 0;
          sc.dot(ctx, L.tools[i][0], L.tools[i][1], L.dr * 0.8, { ring: C.fg2, alpha: a });
          v.put(tl, L.tools[i][0], L.tools[i][1] + L.dr * 0.4, 0.5, 0, a);
        });
        noteL.forEach(function (d, i) {           // the note types itself
          var txt = d._full.replace('{red}', red != null ? opts[red] : '');
          var p = shown ? seg(rv, 2.8 + i * 1.0, 3.7 + i * 1.0) : 0, n = Math.round(txt.length * p);
          if (d._n !== n) { d._n = n; d.textContent = n ? txt.slice(0, n) : ''; }
        });
        var nn = tally && tally.n != null ? tally.n : null;
        var ntxt = nn == null ? '' : tally.manual ? 'Show of hands' : nn + (nn === 1 ? ' answer' : ' answers') + (nn < 10 && phase === 'reveal' ? '. Show of hands.' : '');
        if (v.free && tally && tally._date) ntxt += ' · GAVS, ' + tally._date;
        if (nL._t !== ntxt) { nL._t = ntxt; nL.textContent = ntxt; }
        v.put(nL, L.grid.x, v.R.y, 0, 0, ntxt ? ent : 0);
      }
      return { END: 1.0, layout: layout, draw: draw };
    });
    var v = s._v;
    function apply(tl, ph) {
      if (tl) tally = tl;
      if (ph && ph !== phase) { phase = ph; if (ph === 'reveal') revealAt = v.now(); }
      v.kick();
    }
    v.on('moment:open', function (d) { if (d && d.id === mid) apply(null, 'open'); });
    v.on('moment:tally', function (d) { if (d && d.id === mid) apply(d.tally, null); });
    v.on('moment:reveal', function (d) { if (d && d.id === mid) apply(d.results || tally, 'reveal'); });
    v.on('stage:state', function (row) {
      if (row && row.moment_id === mid && row.phase && row.phase !== 'idle') apply(row.results || null, row.phase);
    });
    if (v.free) {
      var res = PQ.RESULTS && PQ.RESULTS.moments && PQ.RESULTS.moments[mid];
      if (res) { tally = Object.assign({ _date: (PQ.META && PQ.META.date) || '' }, res); phase = 'reveal'; revealAt = 0.6; v.kick(); }
    }
    // B's deck calls live({counters, tally, results, phase, moment, free}); it lands in the same place as the bus events
    s.live = function (x) {
      if (!x || (x.moment && x.moment !== mid)) return;
      apply(x.phase === 'reveal' ? (x.results || x.tally || null) : (x.tally || null), x.phase && x.phase !== 'idle' ? x.phase : null);
    };
    return s;
  };
})(window.PQ = window.PQ || {});
