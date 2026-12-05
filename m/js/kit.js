// owner: C1
// The visual kit (plan 2.1, 2.5, 7.3, 7.4). One picture: dots and one line.
//   PQ.kit.board(el, opts)  a canvas that holds dots and lines and redraws while a scene is on screen
//   PQ.kit.flour(pts, opts) the line as flour (stage: 4 to 7 px, thicker at turns, powder grains) or a plain round stroke
//   PQ.kit.dots / line / chat / sheet / count (7.4), plus helpers: inr, num, smooth, loopPts, hall, lattice, area, val
//   PQ.S.loop, PQ.S.chat, PQ.S.twin: the shared scenes (2.10). Layouts are data plus one small function each.
// Rules kept here: flour never glows (no blur, no shadow); good and bad never by colour alone (filled, half, hollow);
// attendee text only through textContent; every dot drawn is counted by the code that draws it.
(function (PQ) {
  'use strict';
  var TAU = Math.PI * 2;

  // ------------------------------------------------------------------ small helpers
  function rng(seed) { // mulberry32, as in lattice-m.js: same seed, same picture on every screen
    return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function trim(v) { return (v >= 100 ? Math.round(v) : Math.round(v * 10) / 10).toLocaleString('en-IN'); }
  function inr(n) { // lakh and crore, never million (2.4)
    n = Math.max(0, Math.round(+n || 0));
    if (n >= 1e7) return '₹' + trim(n / 1e7) + ' crore';
    if (n >= 1e5) return '₹' + trim(n / 1e5) + ' lakh';
    return '₹' + n.toLocaleString('en-IN');
  }
  function num(n) { return Math.round(+n || 0).toLocaleString('en-IN'); }
  function isStage() { return document.documentElement.getAttribute('data-mode') === 'stage'; }
  function reduced() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function el(tag, cls, parent, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; }

  // The latest counters, so a scene mounted between two updates still has them. Free scroll reads PQ.RESULTS.
  var last = null, tallies = {};
  function counters() { return last || (PQ.RESULTS && PQ.RESULTS.counters) || null; }
  function tally(id) { return tallies[id] || (PQ.RESULTS && PQ.RESULTS.moments && PQ.RESULTS.moments[id]) || null; }
  if (PQ.bus) {
    PQ.bus.on('counters', function (c) { if (c) last = c; });
    PQ.bus.on('moment:tally', function (d) { if (d && d.id && d.tally) tallies[d.id] = d.tally; });
    PQ.bus.on('moment:reveal', function (d) { if (d && d.id && d.results) tallies[d.id] = d.results; });
  }
  // The deck's live() hands {counters, tally, results, phase, moment, free}; older callers hand the counters alone.
  function envelope(x) { if (x && typeof x === 'object' && ('counters' in x || 'tally' in x || 'phase' in x)) { if (x.counters) last = x.counters; if (x.moment && (x.results || x.tally)) tallies[x.moment] = x.results || x.tally; return x; } if (x) last = x; return { counters: x }; }
  // A {token} or a number from data: {joined} {signed} {leak} {shared} {done.<moment>} {schemes}. null when unknown.
  function val(v, c) {
    if (typeof v === 'number') return v;
    if (typeof v !== 'string') return null;
    var m = /^\{([a-z_]+)(?:\.([a-z-]+))?\}$/.exec(v); if (!m) return +v || null;
    if (m[1] === 'schemes') return PQ.SCHEMES && PQ.SCHEMES.rows ? PQ.SCHEMES.rows.length : null;
    c = c || counters(); if (!c) return null;
    var x = c[m[1]]; if (m[2]) x = x && x[m[2]];
    return x == null ? (m[1] === 'done' ? 0 : null) : +x;
  }
  // Fill {tokens} inside a label (text only).
  function fill(s, c) { return String(s || '').replace(/\{[a-z_]+(?:\.[a-z-]+)?\}/g, function (t) { var v = val(t, c); return v == null ? '…' : num(v); }); }

  // Surface inks, read from the tokens through the surface class (.floor / .page), so one scene works on both.
  function inks(node) {
    var cs = getComputedStyle(node), g = function (v, d) { return (cs.getPropertyValue(v) || '').trim() || d; };
    return { fg: g('--fg', '#F4EFE4'), fg2: g('--fg-2', 'rgba(244,239,228,.74)'), line: g('--accent', '#FF8A1F'),
      flour: g('--flour', '#F4EFE4'), orange: g('--line', '#FF8A1F'), good: g('--good', '#6FD6AE'), goodPage: g('--good-page', '#1C6D50'), bad: g('--bad', '#FF6B5E'),
      oxide: g('--oxide', '#7A2E22'), bg: g('--bg', '#17110F'), card: g('--card', '#241815'), ledger: g('--ledger', '#9E1B1E'),
      rule: g('--rule', 'rgba(26,21,18,.1)'), page: g('--page', '#F2EAD9'), page2: g('--page-2', '#E7DCC6'), ink: g('--ink', '#1A1512'),
      floor: g('--floor', '#17110F') };
  }

  // Catmull-Rom through points, sampled about every `step` px: a hand's line, not a ruler's.
  function smooth(pts, step, closed) {
    step = step || 4; var out = [], n = pts.length; if (n < 2) return pts.map(function (p) { return p.slice(); });
    var P = function (i) { return closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]; }, last = closed ? n : n - 1;
    for (var i = 0; i < last; i++) {
      var p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2), segs = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
      for (var s = 0; s < segs; s++) {
        var t = s / segs, t2 = t * t, t3 = t2 * t;
        out.push([.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          .5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    out.push(closed ? out[0].slice() : pts[n - 1].slice());
    return out;
  }

  // A lattice loop (gates from Lattice trace) as points, on the same quadratic pieces as Lattice.toPath.
  // unit = px per dot cell; (ox, oy) = where half-unit (0, 0) sits; start = gate index the line starts from.
  function loopPts(loop, unit, ox, oy, start) {
    var n = loop.length, h = unit / 2, out = [], k = Math.max(3, Math.min(12, Math.ceil(unit / 7))), s0 = start || 0;
    var p = function (i) { var g = loop[((i + s0) % n + n) % n]; return [ox + g[0] * h, oy + g[1] * h]; };
    var mid = function (i) { var a = p(i), b = p(i + 1); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
    for (var i = 0; i < n; i++) {
      var a = mid(i - 1), c = p(i), b = mid(i);
      for (var s = 0; s < k; s++) { var t = s / k, u = 1 - t; out.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]); }
    }
    out.push(out[0].slice());
    return out;
  }
  // A small lattice over a mask that resolves to one line (seed walks forward until it does, as COMPASS callers do).
  function lattice(m, opts) {
    if (!window.Lattice) return null; opts = opts || {};
    for (var k = 0; k < 40; k++) { var r = Lattice.makeLattice(new Set(m.mask), m.size, Object.assign({ seed: (opts.seed || 26) + k, crossing: opts.crossing == null ? .5 : opts.crossing }, opts)); if (r.ok) return r; }
    return null;
  }

  // The free area of a stop: the band the deck's words leave free. The words are measured, not assumed, so a change
  // in deck.css moves the pictures with it. 'hall' is the right part of that band (or all of it on a phone).
  function band(b) {
    var top = b.H * .1, bot = b.H * .9, host = b.host, sec = host && host.closest && host.closest('.dk-stop, section');
    if (sec) {
      var hr = host.getBoundingClientRect(), els = sec.querySelectorAll('.dk-copy > *, .dk-words, .dk-tag');
      for (var i = 0; i < els.length; i++) {
        var r = els[i].getBoundingClientRect(); if (!r.width || !r.height || els[i].hidden) continue;
        var y0 = r.top - hr.top, y1 = r.bottom - hr.top;
        if ((y0 + y1) / 2 < b.H / 2) top = Math.max(top, y1 + b.H * .035); else bot = Math.min(bot, y0 - b.H * .03);
      }
    }
    if (bot - top < b.H * .3) { top = Math.min(top, b.H * .55); bot = Math.max(bot, top + b.H * .3); }
    return { top: top, bot: bot };
  }
  function area(b, where) {
    var port = b.H > b.W * 1.05, B = band(b), h = B.bot - B.top, A;
    if (where === 'hall' && !port) A = { x: b.W * .46, y: B.top, w: b.W * .5, h: h };
    else if (where === 'left' && !port) A = { x: b.W * .05, y: B.top, w: b.W * .38, h: h };
    else A = { x: b.W * (port ? .06 : .05), y: B.top, w: b.W * (port ? .88 : .9), h: h };
    A.port = port; A.cx = A.x + A.w / 2; A.cy = A.y + A.h / 2; return A;
  }

  // The hall's dots: dot k (in join order) sits at spiral position k, so the same phone keeps its place from the
  // pre-show to the finale. cap fixes the scale for the session, so a new dot never moves the ones drawn (4.7).
  function hall(n, cap, box) {
    if (!window.Lattice) return { pts: [], unit: 0 };
    cap = Math.max(n, cap || 0, (PQ.META && PQ.META.seats) || 600); var r = Math.ceil(Math.sqrt(cap / 2)) + 1, order = Lattice.spiral(r); // one scale for the whole talk
    var unit = Math.min(box.w, box.h) / (2 * r + 1), cx = box.x + box.w / 2, cy = box.y + box.h / 2, pts = [];
    for (var i = 0; i < Math.min(n, order.length); i++) pts.push([cx + (order[i][0] - r) * unit, cy + (order[i][1] - r) * unit]);
    return { pts: pts, unit: unit, r: r, cx: cx, cy: cy, order: order };
  }
  // A hall dot's radius: 10 px across or more on the stage (2.4), but never so big that neighbours touch.
  function hallR(b, unit, k) { k = k || 1; return b.stage ? Math.max(5, Math.min(b.dotR(), unit * .3)) * k : Math.max(2.2, Math.min(b.dotR(), unit * .3)) * k; }

  // ------------------------------------------------------------------ the flour line (2.5)
  function flour(pts, opts) {
    opts = opts || {}; var stage = opts.stage != null ? opts.stage : isStage(), n = pts.length, cum = new Float32Array(n), wd = new Float32Array(n);
    var rnd = rng(opts.seed || 7), w = opts.w || (stage ? 5 : 3);
    for (var i = 1; i < n; i++) cum[i] = cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    var knots = [], kn = Math.ceil((cum[n - 1] || 1) / 60) + 2; for (var q = 0; q < kn; q++) knots.push(rnd());
    for (i = 0; i < n; i++) {
      var f = cum[i] / 60, k0 = Math.floor(f), t = f - k0, sm = t * t * (3 - 2 * t), v = lerp(knots[k0] || 0, knots[k0 + 1] || 0, sm), turn = 0;
      if (i > 0 && i < n - 1) { var a1 = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]), a2 = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]), d = Math.abs(a2 - a1); turn = Math.min(1, (d > Math.PI ? TAU - d : d) * 3); }
      wd[i] = stage ? clamp(w * (0.8 + 0.5 * v) + turn * 1.2, opts.min || 4, opts.max || 7) : w;
      if (opts.taper) wd[i] = Math.max(stage ? 4 : 1.2, wd[i] * (1 - opts.taper * cum[i] / (cum[n - 1] || 1))); // never under the projector floor
    }
    var grains = [];
    if (stage && opts.grain !== false) for (i = 0; i < n; i += 2) {
      if (rnd() < 0.55) continue;
      var j = Math.min(n - 1, i + 1), dx = pts[j][0] - pts[i][0], dy = pts[j][1] - pts[i][1], L = Math.hypot(dx, dy) || 1, side = rnd() < .5 ? -1 : 1, off = wd[i] / 2 + .6 + rnd() * 2.2;
      grains.push(i, pts[i][0] - dy / L * off * side, pts[i][1] + dx / L * off * side, .5 + rnd() * .9);
    }
    return { pts: pts, cum: cum, wd: wd, grains: grains, len: cum[n - 1] || 0, ink: opts.ink || 'line', a: opts.a == null ? 1 : opts.a,
      p0: opts.p0 || 0, p1: opts.p1 == null ? 1 : opts.p1, stage: stage, show: opts.show !== false, top: !!opts.top, far: !!opts.far };
  }
  function idxAt(cum, d) { var lo = 0, hi = cum.length - 1; while (lo < hi) { var m = (lo + hi) >> 1; if (cum[m] < d) lo = m + 1; else hi = m; } return lo; }
  function pointAt(L, f) {
    var c = L.cum, d = clamp(f, 0, 1) * L.len, i = Math.max(1, idxAt(c, d)), t = (d - c[i - 1]) / ((c[i] - c[i - 1]) || 1);
    return [lerp(L.pts[i - 1][0], L.pts[i][0], t), lerp(L.pts[i - 1][1], L.pts[i][1], t)];
  }
  function drawLine(ctx, L, colour, vs) {
    vs = vs || 1;
    if (!L.show || L.a <= 0 || L.pts.length < 2) return;
    var a = Math.min(L.p0, L.p1), b = Math.max(L.p0, L.p1); if (b - a <= 0.0005) return;
    var c = L.cum, pts = L.pts, i0 = idxAt(c, a * L.len), i1 = idxAt(c, b * L.len), head = pointAt(L, b), tail = pointAt(L, a), i;
    ctx.globalAlpha = L.a; ctx.strokeStyle = colour; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (!L.stage) {
      ctx.lineWidth = L.wd[0] / vs; ctx.beginPath(); ctx.moveTo(tail[0], tail[1]);
      for (i = i0; i < i1; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.lineTo(head[0], head[1]); ctx.stroke(); ctx.globalAlpha = 1; return;
    }
    var buckets = {}, prev = tail;
    for (i = i0; i <= i1; i++) {
      var pt = i === i1 ? head : pts[i], wk = Math.round(L.wd[Math.min(i, pts.length - 1)] * 2) / 2;
      (buckets[wk] = buckets[wk] || []).push(prev[0], prev[1], pt[0], pt[1]); prev = pt;
    }
    for (var k in buckets) {
      var s = buckets[k]; ctx.lineWidth = +k / vs; ctx.beginPath();
      for (var j = 0; j < s.length; j += 4) { ctx.moveTo(s[j], s[j + 1]); ctx.lineTo(s[j + 2], s[j + 3]); }
      ctx.stroke();
    }
    var g = L.grains;
    if (g.length) {
      ctx.fillStyle = colour; ctx.globalAlpha = L.a * .5; ctx.beginPath();
      for (j = 0; j < g.length; j += 4) { if (g[j] < i0 || g[j] > i1) continue; var gr = g[j + 3] / vs; ctx.moveTo(g[j + 1] + gr, g[j + 2]); ctx.arc(g[j + 1], g[j + 2], gr, 0, TAU); }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // ------------------------------------------------------------------ the board
  // Dot: {x, y, r, fill (1 filled, .5 half, 0 hollow), ink, a, s (scale), ring (ink of a ring of colour), heap}
  function board(host, opts) {
    opts = opts || {};
    var cv = el('canvas', 'kt-cv ' + (opts.cls || ''), host); cv.setAttribute('aria-hidden', 'true');
    var ctx = cv.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, opts.dpr || 2);
    var b = { cv: cv, ctx: ctx, W: 0, H: 0, dots: [], lines: [], fx: [], stage: opts.stage != null ? opts.stage : isStage(),
      host: host, ink: inks(host), running: false, idle: 0, t: 0, onresize: null, before: null, after: null, frames: 0, view: { s: 1, x: 0, y: 0 } };
    var heapR = rng(opts.seed || 11);
    function size() {
      var w = Math.max(1, Math.round(host.clientWidth)), h = Math.max(1, Math.round(host.clientHeight));
      if (w === b.W && h === b.H) return false;
      b.W = w; b.H = h; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px';
      return true;
    }
    size();
    b.size = size;
    b.colour = function (ink) { return b.ink[ink] || ink || b.ink.fg; };
    b.dotR = function () { return Math.max(b.stage ? 5 : 3.5, Math.min(b.W, b.H) * .0072); }; // 10 px across or more at 1080p
    b.dot = function (x, y, o) {
      o = o || {}; var d = { x: x, y: y, r: o.r || b.dotR(), fill: o.fill == null ? 1 : o.fill, ink: o.ink || 'fg', a: o.a == null ? 1 : o.a,
        s: o.s == null ? 1 : o.s, ring: o.ring || null, rs: o.rs || 2.3, heap: o.heap != null ? o.heap : b.stage,
        h: [heapR() * TAU, .55 + heapR() * .2, heapR() * TAU, .5 + heapR() * .2], ph: heapR() * TAU };
      b.dots.push(d); return d;
    };
    b.line = function (pts, o) { var L = flour(pts, Object.assign({ stage: b.stage }, o || {})); b.lines.push(L); return L; };
    b.clear = function () { b.dots.length = 0; b.lines.length = 0; b.fx.length = 0; };
    b.puff = function (x, y, ink) {
      var p = { x: x, y: y, t: 0, ink: ink || 'fg' }; b.fx.push(p);
      if (window.gsap) gsap.to(p, { t: 1, duration: .8, ease: 'power2.out', onComplete: function () { var i = b.fx.indexOf(p); if (i >= 0) b.fx.splice(i, 1); } });
      return p;
    };
    b.draw = function () {
      if (size() && b.onresize) b.onresize();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, b.W, b.H);
      var v = b.view, vs = v.s || 1; // a camera: zoom by v.s about (v.x, v.y); widths and radii stay the same on screen
      ctx.setTransform(dpr * vs, 0, 0, dpr * vs, dpr * (v.x - v.x * vs), dpr * (v.y - v.y * vs));
      if (b.before) b.before(ctx, b);
      var i; for (i = 0; i < b.lines.length; i++) if (!b.lines[i].top) drawLine(ctx, b.lines[i], b.colour(b.lines[i].ink), vs);
      drawDots(ctx, vs);
      for (i = 0; i < b.lines.length; i++) if (b.lines[i].top) drawLine(ctx, b.lines[i], b.colour(b.lines[i].ink), vs);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (i = 0; i < b.fx.length; i++) { var p = b.fx[i]; ctx.globalAlpha = (1 - p.t) * .7; ctx.strokeStyle = b.colour(p.ink); ctx.lineWidth = b.stage ? 3 : 2; ctx.beginPath(); ctx.arc(p.x, p.y, b.dotR() * (1.2 + p.t * 3.4), 0, TAU); ctx.stroke(); }
      ctx.globalAlpha = 1;
      if (b.after) b.after(ctx, b);
      b.frames++;
    };
    function drawDots(ctx, vs) {
      var groups = {}, i, d, k, wave = b.idle && b.running ? performance.now() / 1000 : 0;
      for (i = 0; i < b.dots.length; i++) {
        d = b.dots[i]; if (d.a <= 0.01 || d.s <= 0.01) continue;
        d._s = d.s * (wave ? 1 + b.idle * Math.sin(wave * 1.6 + d.ph) : 1) / vs;
        if (d.fill >= 1) { k = d.ink + '|' + Math.round(d.a * 20); (groups[k] = groups[k] || []).push(d); }
      }
      for (k in groups) {
        var g = groups[k]; ctx.fillStyle = b.colour(g[0].ink); ctx.globalAlpha = g[0].a; ctx.beginPath();
        for (i = 0; i < g.length; i++) {
          d = g[i]; var r = d.r * d._s;
          ctx.moveTo(d.x + r, d.y); ctx.arc(d.x, d.y, r, 0, TAU);
          if (d.heap && r > 3.5) { // a small heap of flour: three overlapped uneven circles (2.5)
            var hx = d.x + Math.cos(d.h[0]) * r * .34, hy = d.y + Math.sin(d.h[0]) * r * .34, hr = r * d.h[1];
            ctx.moveTo(hx + hr, hy); ctx.arc(hx, hy, hr, 0, TAU);
            hx = d.x + Math.cos(d.h[2]) * r * .3; hy = d.y + Math.sin(d.h[2]) * r * .3; hr = r * d.h[3];
            ctx.moveTo(hx + hr, hy); ctx.arc(hx, hy, hr, 0, TAU);
          }
        }
        ctx.fill();
      }
      for (i = 0; i < b.dots.length; i++) {
        d = b.dots[i]; if (d.a <= 0.01 || d.s <= 0.01) continue; var R = d.r * d._s, col = b.colour(d.ink);
        ctx.globalAlpha = d.a;
        if (d.fill < 1) {
          var lw = Math.max(2, R * .4); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(d.x, d.y, Math.max(1, R - lw / 2), 0, TAU); ctx.stroke();
          if (d.fill > 0) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(d.x, d.y, R, Math.PI / 2, Math.PI * 1.5); ctx.closePath(); ctx.fill(); }
        }
        if (d.ring) { ctx.strokeStyle = b.colour(d.ring); ctx.lineWidth = Math.max(4, R * .5); ctx.beginPath(); ctx.arc(d.x, d.y, R * d.rs, 0, TAU); ctx.stroke(); }
      }
      ctx.globalAlpha = 1;
    }
    function tick() { b.draw(); }
    b.start = function () { if (b.running) return; b.running = true; if (window.gsap) gsap.ticker.add(tick); else (function f() { if (!b.running) return; tick(); requestAnimationFrame(f); })(); };
    b.stop = function () { if (!b.running) return; b.running = false; if (window.gsap) gsap.ticker.remove(tick); b.draw(); };
    b.restyle = function () { b.ink = inks(host); b.draw(); };
    b.toScreen = function (x, y) { var v = b.view; return [v.x + (x - v.x) * v.s, v.y + (y - v.y) * v.s]; };
    // For the morph transition: every dot in client coordinates, 400 at most. final: the finished picture
    // (b.snap, taken when the scene drew it), so a morph can land where the scene will settle.
    b.snapshot = function () { b.snap = b.dots.map(function (d) { return { x: d.x, y: d.y, r: d.r * d.s, fill: d.fill, ink: d.ink, a: d.a, s: d.s }; }); };
    cv.pqBoard = b; // QA reads dot places and line widths from here (qa/C/checks.mjs)
    cv.pqDots = function (final) {
      var r = cv.getBoundingClientRect(), out = [], src = final && b.snap ? b.snap : b.dots;
      for (var i = 0; i < src.length && out.length < 400; i++) { var d = src[i]; if (d.a > .1 && d.s > .1) out.push({ x: r.left + d.x, y: r.top + d.y, r: d.r * (final ? 1 : d.s), fill: d.fill, c: b.colour(d.ink) }); }
      return out;
    };
    b.destroy = function () { b.stop(); cv.remove(); };
    return b;
  }

  // A label over the canvas, at 2.4vw or more on the stage. textContent only.
  function label(host, text, x, y, cls) { var e = el('div', 'kt-lbl ' + (cls || ''), host, text); e.style.left = x + 'px'; e.style.top = y + 'px'; return e; }

  // Count up a number in an element: tabular figures, Indian format. o.fmt 'inr' for rupees.
  function count(e, to, o) {
    o = o || {}; var fmt = o.fmt === 'inr' ? inr : num, from = +e.getAttribute('data-v') || 0; to = +to || 0;
    e.classList.add('kt-num'); e.setAttribute('data-v', to);
    var put = function (v) { e.textContent = (o.pre || '') + fmt(v) + (o.post || ''); };
    if (reduced() || !window.gsap || o.now || from === to) return put(to);
    var s = { v: from };
    gsap.to(s, { v: to, duration: o.dur || Math.min(1.2, .3 + Math.abs(to - from) / 400), ease: 'power2.out', onUpdate: function () { put(s.v); } });
  }

  // ------------------------------------------------------------------ helpers named in 7.4, for phones and pages
  var NS = 'http://www.w3.org/2000/svg';
  function dots(svg, n, layout) { // plain SVG dots. layout(i, n) -> [x, y, r]. Returns the circles.
    var out = [], cols = Math.ceil(Math.sqrt(n)), pos = typeof layout === 'function' ? layout : function (i) { return [20 + (i % cols) * 30, 20 + Math.floor(i / cols) * 30, 6]; };
    for (var i = 0; i < n; i++) { var p = pos(i, n), c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', p[0]); c.setAttribute('cy', p[1]); c.setAttribute('r', p[2] || 5); c.setAttribute('class', 'kt-sdot'); svg.appendChild(c); out.push(c); }
    return out;
  }
  function line(svg, pts, opts) { // a plain SVG line with round caps, drawn in at a steady speed unless opts.drawn
    opts = opts || {}; var p = document.createElementNS(NS, 'path'), s = smooth(pts, 6, opts.closed);
    p.setAttribute('d', 'M' + s.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L'));
    p.setAttribute('class', 'kt-sline' + (opts.ink === 'flour' ? ' kt-sline-flour' : '')); svg.appendChild(p);
    if (!opts.drawn && !reduced() && p.animate) {
      var L = p.getTotalLength(); p.style.strokeDasharray = L + ' ' + L;
      var a = p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: Math.min(1200, L / (opts.speed || .9)), easing: 'linear', fill: 'backwards' });
      a.onfinish = function () { p.style.strokeDasharray = ''; };
    }
    return p;
  }
  function sheet(id, parent) { var e = el('div', 'kt-sheet', parent || null); if (id) e.setAttribute('data-sheet', id); return e; } // a ledger page card

  // chat(el, script): a chat window on the page surface. script: [{who: 'me'|'ai', text} | {who: 'ai', rows: [[...], ...]}].
  // Types the person's line, then the answer arrives part by part. Returns {el, play, finish, stop}.
  function chat(host, script, o) {
    o = o || {}; var box = el('div', 'kt-chat', host), head = el('div', 'kt-chat-h', box), log = el('div', 'kt-chat-log', box);
    el('i', 'kt-chat-dot', head); el('span', 'kt-chat-t', head, o.title || 'Your AI chat');
    if (o.badge) el('span', 'kt-chat-badge', head, o.badge);
    var timers = [], items = (script || []).map(function (m) {
      var b = el('div', 'kt-msg kt-' + (m.who === 'me' ? 'me' : 'ai'), log);
      if (m.rows) { var t = el('div', 'kt-tab', b); m.rows.forEach(function (r, i) { var row = el('div', 'kt-tr' + (i === 0 ? ' kt-th' : ''), t); r.forEach(function (c) { el('span', '', row, c); }); }); }
      else b.textContent = m.text || '';
      return { el: b, m: m };
    });
    function stop() { timers.forEach(clearTimeout); timers = []; }
    function finish() { stop(); items.forEach(function (it) { it.el.classList.add('kt-in'); if (!it.m.rows) it.el.textContent = it.m.text || ''; }); }
    function play() {
      stop(); if (reduced()) return finish();
      items.forEach(function (it) { it.el.classList.remove('kt-in'); });
      var t = 250;
      items.forEach(function (it) {
        if (it.m.who === 'me' && !it.m.rows) {
          var txt = it.m.text || '', parts = Math.min(40, txt.length), at = t;
          timers.push(setTimeout(function () { it.el.textContent = ''; it.el.classList.add('kt-in'); }, at));
          for (var i = 1; i <= parts; i++) (function (k) { timers.push(setTimeout(function () { it.el.textContent = txt.slice(0, Math.round(txt.length * k / parts)); }, at + k * 22)); })(i);
          t += parts * 22 + 450;
        } else { (function (at) { timers.push(setTimeout(function () { it.el.classList.add('kt-in'); }, at)); })(t); t += it.m.rows ? 650 : 420; }
      });
    }
    return { el: box, play: play, finish: finish, stop: stop };
  }

  PQ.kit = { board: board, flour: flour, dots: dots, line: line, chat: chat, sheet: sheet, count: count, label: label,
    inr: inr, num: num, val: val, fill: fill, counters: counters, tally: tally, envelope: envelope, smooth: smooth, loopPts: loopPts, pointAt: pointAt, lattice: lattice,
    area: area, hall: hall, hallR: hallR, rng: rng, inks: inks, isStage: isStage, reduced: reduced, el: el, lerp: lerp, clamp: clamp };
})(window.PQ = window.PQ || {});

// ====================================================================== shared scenes: loop, chat, twin (2.10)
(function (PQ) {
  'use strict';
  PQ.S = PQ.S || {};
  var K = PQ.kit, TAU = Math.PI * 2;

  // A scene skeleton every C scene uses: one board, one timeline, the finished picture first (7.3).
  // build(ctx) draws the finished picture into ctx.b and returns {play(tl), live(counters), idle}.
  // The hall's words at stop 13 (rules-word), largest first. Chips arrive as '#<index>' and become their labels.
  // Typed words reach here only after the desk released them.
  PQ.kit.words = function (t) {
    var M = PQ.MOMENTS && PQ.MOMENTS['rules-word'], opts = (M && M.options) || [], list = (t && t.words) || [];
    return list.map(function (w) { var m = /^#(\d+)$/.exec(w.t || ''); return { t: m ? ((opts[+m[1]] || {}).label || '') : String(w.t || ''), c: +w.c || 0, chip: m ? +m[1] : -1 }; })
      .filter(function (w) { return w.t && w.c > 0; }).sort(function (a, b) { return b.c - a.c; });
  };
  PQ.kit.topWord = function () { var K2 = PQ.kit, c = K2.counters() || {}; if (c.top_word) return { t: String(c.top_word), c: 0 }; return K2.words(K2.tally('rules-word'))[0] || null; };

  PQ.kit.scene = function (host, api, build) {
    var b = K.board(host, { stage: api.stage }), tl = null, alive = true, part = null, reduce = api.reduce != null ? api.reduce : K.reduced();
    var ctx = { b: b, host: host, api: api, reduce: reduce, A: null, state: api.state, slide: api.slide || {}, labels: [] };
    ctx.lbl = function (text, x, y, cls) { var e = K.label(host, text, x, y, cls); ctx.labels.push(e); return e; };
    function make() {
      b.clear(); ctx.labels.forEach(function (e) { e.remove(); }); ctx.labels = [];
      ctx.A = K.area(b); part = build(ctx) || {}; b.idle = part.idle == null ? .05 : part.idle; b.snapshot(); b.draw();
    }
    make();
    b.onresize = function () { if (tl) tl.progress(1).kill(); tl = null; make(); };
    return {
      enter: function (dir) {
        if (!alive) return; if (tl) tl.kill(); tl = null;
        make(); // rebuilt on entry, so the finished picture holds the hall's counts as they are now
        if (reduce || !window.gsap || !part.play) { b.draw(); if (!reduce && part.idle !== 0) b.start(); return; }
        tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        part.play(tl, dir); b.start();
      },
      set: function (state) { ctx.state = state; if (tl) tl.kill(); tl = null; make(); if (b.running && part.play && !reduce) { tl = gsap.timeline({ defaults: { ease: 'power3.out' } }); part.play(tl, 1); } },
      live: function (x) { var e = K.envelope(x); if (part.live) part.live(e.counters || K.counters(), e); },
      leave: function () { if (tl) tl.progress(1).kill(); tl = null; b.stop(); if (part.leave) part.leave(); },
      board: b, ctx: ctx
    };
  };

  // Dots arrive with a 12 ms stagger and a small overshoot (2.8).
  function arrive(tl, dots, at, o) {
    o = o || {};
    if (!dots.length) return;
    tl.from(dots, { s: 0, duration: o.d || .5, ease: 'back.out(2.2)', stagger: { each: o.each == null ? .012 : o.each, from: o.from || 'start' } }, at || 0);
  }
  // The line draws at a steady speed: px per second, capped (2.8). Stop 2 and the finale may run longer.
  function drawTime(L, cap, speed) { return Math.min(cap || 1.2, Math.max(.35, L.len / (speed || 900))); }
  PQ.kit.arrive = arrive; PQ.kit.drawTime = drawTime;

  // Lattice over a mask, laid out centred at (cx, cy) with `unit` px per dot. Returns {dots positions, loop pts}.
  function laid(m, cx, cy, unit, seed, crossing) {
    var k = K.lattice(m, { seed: seed || 26, crossing: crossing, sym: m.sym }); if (!k) return null;
    var cells = [], minI = 1e9, maxI = -1e9, minJ = 1e9, maxJ = -1e9;
    m.mask.forEach(function (c) { var p = c.split(',').map(Number); cells.push(p); minI = Math.min(minI, p[0]); maxI = Math.max(maxI, p[0]); minJ = Math.min(minJ, p[1]); maxJ = Math.max(maxJ, p[1]); });
    var ox = cx - (minI + maxI + 1) / 2 * unit, oy = cy - (minJ + maxJ + 1) / 2 * unit;
    return { cells: cells.map(function (p) { return [ox + (p[0] + .5) * unit, oy + (p[1] + .5) * unit]; }), pts: K.loopPts(k.trace()[0], unit, ox, oy), k: k };
  }
  PQ.kit.laid = laid;

  // ------------------------------------------------------------------ loop layouts (data only; see data.js `loop`)
  var LAYOUT = {};

  // stop 2: forty dots in a tidy grid; one white flour line goes round every dot, slowly, without lifting, and comes home.
  PQ.kit.grid = function (A, n) { // the forty: cols x rows of dots, one lattice line (stops 2 and 3)
    var cols = A.port ? 5 : 8, rows = Math.ceil(n / cols), unit = Math.min(A.w / (cols + 1.5), A.h / (rows + 1.2)), m = { mask: new Set(), size: Math.max(cols, rows), sym: false };
    for (var i = 0; i < n; i++) m.mask.add((i % cols) + ',' + Math.floor(i / cols));
    var K1 = laid(m, A.cx, A.cy, unit, 40, .55); if (K1) { K1.unit = unit; K1.cols = cols; K1.rows = rows; K1.x0 = A.cx - cols * unit / 2; K1.y0 = A.cy - rows * unit / 2; }
    return K1;
  };
  LAYOUT.grid40 = function (c, L) {
    var b = c.b, n = K.val(L.count) || 40, K1 = PQ.kit.grid(c.A, n); if (!K1) return {}; var unit = K1.unit, i;
    var ds = K1.cells.map(function (p) { return b.dot(p[0], p[1], { ink: 'flour', r: Math.max(b.dotR(), unit * .085) }); });
    var line = b.line(K1.pts, { ink: L.ink === 'line' ? 'line' : 'flour', w: b.stage ? 5 : 3 });
    return { play: function (tl) {
      arrive(tl, ds, 0, { from: 'center' });
      tl.fromTo(line, { p1: 0 }, { p1: 1, duration: c.reduce ? 0 : 5.2, ease: 'none' }, .5); // slowly, without lifting (stop 2)
    } };
  };

  // stop 7: a row of enquiries under the clock. A new one arrives at 11:07 pm, hollow. The line reaches it and goes
  // round it before the clock turns. It fills.
  LAYOUT.night = function (c, L) {
    var b = c.b, A = c.A, n = K.val(L.count) || 12, gap = Math.min(A.w / (n + 1), A.h / 3.2), y = A.y + A.h * .72;
    var x0 = A.cx - gap * (n - 1) / 2, ds = [], pts = [[-20, y]];
    for (var i = 0; i < n; i++) {
      var x = x0 + i * gap; ds.push(b.dot(x, y, { ink: i === n - 1 ? 'line' : 'fg', fill: 1, r: b.dotR() * 1.5 }));
      pts.push([x - gap * .5, y + (i % 2 ? -1 : 1) * gap * .32]); // weaves above and below each enquiry
    }
    var nx = x0 + (n - 1) * gap, R = gap * .42;
    for (var a = 0; a <= 12; a++) pts.push([nx + Math.cos(Math.PI + a / 12 * TAU) * R, y + Math.sin(Math.PI + a / 12 * TAU) * R]);
    var line = b.line(K.smooth(pts, 4), { ink: 'line' }), last = ds[n - 1];
    var clock = c.lbl(L.label || '11:07 pm', A.cx, A.y + A.h * .18, 'kt-clock kt-num');
    return { play: function (tl) {
      clock.textContent = L.label || '11:07 pm';
      arrive(tl, ds.slice(0, n - 1), 0, { each: .04 });
      last.fill = 0; tl.from(last, { y: y - A.h * .5, a: 0, duration: .6, ease: 'power2.in' }, .4);
      tl.fromTo(line, { p1: 0 }, { p1: 1, duration: 1.6, ease: 'none' }, .9);
      tl.to(last, { fill: 1, duration: .01 }, 2.5);
      tl.call(function () { clock.textContent = '11:08 pm'; }, null, 3.2);
    } };
  };

  // stops 8 and 29: the same dots fall into a column of boxes on a ledger page that runs off the bottom.
  // At 8 they fill top to bottom and the last is a tick, "Checked by me". At 29 they stay empty: forty pages.
  LAYOUT.form = function (c, L) {
    var b = c.b, A = c.A, n = K.val(L.count) || 40, cols = A.port ? 5 : 10, rows = Math.ceil(n / cols), fills = L.steps.indexOf('fill') >= 0;
    // the page sits under the words (measured band), never behind them; room is kept on the right for the label
    var pw = Math.min(A.w * (A.port ? 1 : .8), A.port ? A.w : A.h * 2.6), cell = Math.min(pw / (cols + .8), A.h / (rows + 1.1)), px = A.port ? A.cx - pw / 2 : A.x + (A.w * .8 - pw) / 2, pb = A.y + A.h, py = pb - cell * (rows + .9), pt = Math.max(A.y, py - cell * .4);
    b.before = function (x) { // the ledger page: cream, ruled, one red margin rule.
      x.fillStyle = b.ink.page; x.fillRect(px, pt, pw, pb - pt);
      x.strokeStyle = 'rgba(26,21,18,.12)'; x.lineWidth = 1; x.beginPath();
      for (var yy = pb - cell * .4; yy > pt; yy -= cell) { x.moveTo(px, yy); x.lineTo(px + pw, yy); } x.stroke();
      x.strokeStyle = b.ink.ledger; x.lineWidth = 2; x.beginPath(); x.moveTo(px + cell * .38, pt); x.lineTo(px + cell * .38, pb); x.stroke();
      x.strokeStyle = 'rgba(26,21,18,.38)'; x.lineWidth = 2;
      for (var i = 0; i < n; i++) { var bx = gx + cell * (.8 + i % cols), by = py + cell * (.6 + Math.floor(i / cols)); x.strokeRect(bx + cell * .14, by + cell * .14, cell * .72, cell * .72); }
    };
    var ds = [];
    var gx = px + (pw - cell * (cols + .8)) / 2; // the grid sits centred on the page
    for (var i = 0; i < n; i++) ds.push(b.dot(gx + cell * (1.3 + i % cols), py + cell * (1.1 + Math.floor(i / cols)), { ink: fills ? 'ink' : 'ink', fill: fills ? 1 : 0, r: Math.max(b.dotR(), cell * .17), heap: false }));
    var tick = null;
    if (fills) { // the last one is a tick, checked by a person
      var lastD = ds[n - 1]; lastD.a = 0; var tx = lastD.x, ty = lastD.y, s = cell * .2;
      tick = b.line([[tx - s, ty], [tx - s * .3, ty + s * .7], [tx + s * 1.1, ty - s * .8]], { ink: 'goodPage', w: b.stage ? 6 : 4, top: true });
      if (A.port) c.lbl(L.label || 'Checked by me', px + pw, pb + cell * .45, 'kt-right'); // no room at the side on a phone
      else c.lbl(L.label || 'Checked by me', px + pw + cell * .3, py + cell * (1.1 + rows - 1), 'kt-lbl-side');
    } else c.lbl(n + ' pages', px + pw + cell * .3, py + cell * 1.1, 'kt-lbl-side kt-num');
    return { play: function (tl) {
      tl.from(ds, { y: '-=' + A.h * .7, a: 0, duration: .5, ease: 'power2.in', stagger: .012 }, 0);
      if (fills) { tl.from(ds, { fill: 0, duration: .01, stagger: .045 }, .9); tl.fromTo(tick, { p1: 0 }, { p1: 1, duration: .4, ease: 'none' }, .9 + n * .045); }
    } };
  };

  // stop 9: the dots gather into five on one page under "Monday, 9:00". One is hollow and red. A sixth joins and
  // all six line up as a row. Then a seventh outline appears beside them, empty.
  LAYOUT.monday = function (c, L) {
    var b = c.b, A = c.A, gap = Math.min(A.w / 8.5, A.h / 2.4), y = A.y + A.h * .62, x0 = A.cx - gap * 3, r = Math.max(b.dotR() * 2, gap * .16);
    var pw = gap * 8, ph = gap * 2.1, px = A.cx - pw / 2, py = y - ph * .62;
    b.before = function (x) { x.fillStyle = b.ink.card; x.fillRect(px, py, pw, ph); x.strokeStyle = b.ink.oxide; x.lineWidth = 3; x.beginPath(); x.moveTo(px + gap * .3, py); x.lineTo(px + gap * .3, py + ph); x.stroke(); };
    var ds = [];
    for (var i = 0; i < 6; i++) ds.push(b.dot(x0 + i * gap, y, { ink: i === 2 ? 'bad' : 'line', fill: i === 2 ? 0 : 1, r: r }));
    var seventh = b.dot(x0 + 6 * gap, y, { ink: 'fg2', fill: 0, r: r });
    var pts = [[x0 - gap * .6, y]]; for (i = 0; i < 6; i++) pts.push([x0 + i * gap + gap * .5, y + (i % 2 ? -1 : 1) * r * 2]);
    var line = b.line(K.smooth(pts, 4), { ink: 'line' }); // stops short of the seventh: that one is yours
    c.lbl(L.label || 'Monday, 9:00', px, py - gap * .75, 'kt-num');
    return { play: function (tl) {
      tl.from(ds.slice(0, 5), { x: function (i) { return A.cx + Math.cos(i * 1.3) * A.w * .4; }, y: function (i) { return A.y + Math.sin(i * 2.1) * A.h * .4; }, duration: .9, ease: 'power3.inOut', stagger: .05 }, 0);
      tl.from(ds[5], { x: b.W + 40, duration: .7, ease: 'power3.out' }, 1);
      tl.fromTo(line, { p1: 0 }, { p1: 1, duration: .9, ease: 'none' }, 1.5);
      tl.from(seventh, { s: 0, a: 0, duration: .5, ease: 'back.out(2)' }, 2.5);
    } };
  };

  // stop 11: the hall's dots. The orange line from stop 5 draws back, dot by dot, to where it began. The dots it
  // had looped drift out of place and go hollow. (The hall's dots are never fully looped before stop 46.)
  LAYOUT.hall = function (c, L) {
    var b = c.b, A = K.area(b, 'hall'), n = Math.max(6, K.val(L.count) || 0), H = K.hall(n, 0, A), ds = [], drift = [], rnd = K.rng(11);
    H.pts.forEach(function (p, i) { ds.push(b.dot(p[0], p[1], { ink: i < 6 ? 'flour' : 'fg', a: i < 6 ? 1 : .42, r: K.hallR(b, H.unit, i < 6 ? 1.35 : 1) })); });
    var six = PQ.kit.sixLoop(H), line = six ? b.line(six, { ink: 'line' }) : null;
    for (var i = 0; i < 6; i++) { var d = ds[i]; drift.push({ x: d.x + (rnd() - .5) * H.unit * 1.6, y: d.y + (rnd() - .2) * H.unit * 1.4 }); d.x = drift[i].x; d.y = drift[i].y; d.fill = 0; }
    if (line) line.p1 = 0;
    return { idle: .03, play: function (tl) {
      for (var i = 0; i < 6; i++) tl.from(ds[i], { x: H.pts[i][0], y: H.pts[i][1], fill: 1, duration: .9, ease: 'power2.inOut' }, .5 + (5 - i) * .28);
      if (line) tl.fromTo(line, { p1: 1 }, { p1: 0, duration: 2, ease: 'none' }, .2);
      c.beats(tl, .4, .9);
    } };
  };
  // The orange line round the first six of the hall's dots (stops 5, 11, 12), open, never closed: 2.1 rule 6a.
  PQ.kit.sixLoop = function (H, frac) {
    if (!window.Lattice || H.pts.length < 6) return null;
    var c = Lattice.communal(6, (PQ.META && PQ.META.latticeSeed) || 26), r = (c.size - 1) / 2, loop = c.lattice.trace()[0];
    var cx = H.cx, cy = H.cy, u = H.unit, ox = cx - (r + .5) * u, oy = cy - (r + .5) * u; // centre cell of the small lattice on the hall's centre
    var pts = K.loopPts(loop, u, ox, oy, 0), keep = Math.round(pts.length * (frac || .82)); // stops short: unfinished
    return [[H.cx + u * 9, H.cy - u * 6]].concat(pts.slice(0, keep)); // it arrives from the wall's side, upper right
  };

  // stop 22: one brand, and a crowd that stopped talking about the product and gathered round a story.
  LAYOUT.crowd = function (c, L) {
    var b = c.b, A = c.A, n = K.val(L.count) || 120, rnd = K.rng(22), ds = [], cx = A.cx, cy = A.cy, R = Math.min(A.w, A.h) * .46;
    var centre = b.dot(cx, cy, { ink: 'line', r: b.dotR() * 2.2, ring: 'line', rs: 2 });
    for (var i = 1; i < n; i++) { var a = i * 2.39996, rr = Math.sqrt(i / n) * R; ds.push(b.dot(cx + Math.cos(a) * rr * 1.5, cy + Math.sin(a) * rr, { ink: 'fg', r: b.dotR() * 1.1 })); }
    return { play: function (tl) {
      tl.from(ds, { x: function () { return A.x + rnd() * A.w; }, y: function () { return A.y + rnd() * A.h; }, a: .4, duration: 1.4, ease: 'power3.inOut', stagger: .006 }, 0);
      tl.from(centre, { s: 0, duration: .6, ease: 'back.out(2)' }, .2);
    } };
  };

  // stop 23: one story in the middle, four forms round it. One line through all five.
  LAYOUT.petals = function (c, L) {
    var b = c.b, A = c.A, unit = Math.min(A.w, A.h) / 3.4, m = Lattice.diamond(1), K1 = laid(m, A.cx, A.cy, unit, 23, 1); if (!K1) return {};
    var ds = K1.cells.map(function (p) { var mid = Math.abs(p[0] - A.cx) < 1 && Math.abs(p[1] - A.cy) < 1; return b.dot(p[0], p[1], { ink: 'line', fill: mid ? 1 : 0, r: b.dotR() * 2.2 }); });
    var line = b.line(K1.pts, { ink: 'line' });
    return { play: function (tl) {
      arrive(tl, ds, 0, { each: .08 });
      tl.fromTo(line, { p1: 0 }, { p1: 1, duration: 1.2, ease: 'none' }, .4);
      ds.forEach(function (d, i) { if (d.fill === 0) { d.fill = 1; tl.from(d, { fill: 0, duration: .01 }, .6 + i * .22); } });
    } };
  };

  // stop 31: the schemes the pack knows. Filled where a trader may fit, hollow where it is only for makers.
  LAYOUT.schemes = function (c, L) {
    var b = c.b, A = c.A, rows = (PQ.SCHEMES && PQ.SCHEMES.rows) || [], n = rows.length, gap = Math.min(A.w / (n + 1), A.h / 3), y = A.cy, x0 = A.cx - gap * (n - 1) / 2;
    var ds = rows.map(function (r, i) { var t = r.traders === true || r.traders === 'yes'; return b.dot(x0 + i * gap, y, { ink: t ? 'line' : 'fg2', fill: t ? 1 : 0, r: Math.max(b.dotR() * 1.6, gap * .14) }); });
    var on = ds.filter(function (d) { return d.fill; }).length;
    c.lbl(on + ' of ' + n + ' ' + (L.label || 'worth checking').toLowerCase(), A.cx, y + gap * .7, 'kt-center kt-num');
    return { play: function (tl) { arrive(tl, ds, 0, { each: .06 }); ds.forEach(function (d, i) { if (!d.fill) tl.from(d, { a: 1, duration: .5 }, .8 + i * .05); }); } };
  };

  // stop 32: shortlist, checklist, first draft. Six steps up a slope. One document is missing: the line stops there.
  LAYOUT.slope = function (c, L) {
    var b = c.b, A = c.A, n = K.val(L.count) || 6, miss = 4, ds = [], pts = [], r = b.dotR() * 2;
    for (var i = 0; i < n; i++) { var x = A.x + A.w * (.12 + .76 * i / (n - 1)), y = A.y + A.h * (.85 - .7 * i / (n - 1)); ds.push(b.dot(x, y, { ink: i === miss ? 'bad' : 'line', fill: i === miss ? 0 : 1, r: r })); }
    for (i = 0; i <= miss; i++) pts.push([ds[i].x, ds[i].y + (i === miss ? r * 2.6 : 0)]);
    var line = b.line(K.smooth([[A.x, ds[0].y + r * 3]].concat(pts), 4), { ink: 'line' });
    c.lbl(L.label || 'One document missing', ds[miss].x, ds[miss].y + r * 3.2, 'kt-center');
    return { play: function (tl) {
      arrive(tl, ds, 0, { each: .07 });
      tl.fromTo(line, { p1: 0 }, { p1: 1, duration: 1.1, ease: 'none' }, .5).to(line, { p1: .86, duration: .35, ease: 'power2.out' }, '>').to(line, { p1: 1, duration: .5, ease: 'none' }, '>.2');
      tl.from(ds[miss], { s: 1.6, duration: .4, ease: 'back.out(3)' }, 1.7);
    } };
  };

  // stop 35: the policy, written once, round ten questions. Salaries step outside the line: never upload them.
  LAYOUT.ten = function (c, L) {
    var b = c.b, A = c.A, n = K.val(L.count) || 10, R = Math.min(A.w, A.h) * .36, ds = [], cx = A.cx - A.w * .08;
    for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + i / n * TAU; ds.push(b.dot(cx + Math.cos(a) * R, A.cy + Math.sin(a) * R, { ink: i === n - 1 ? 'bad' : 'fg', fill: i === n - 1 ? 0 : 1, r: b.dotR() * 1.8 })); }
    var pts = []; for (i = 0; i <= 120; i++) { var t = i / 120 * TAU, rr = R * (1 + .16 * Math.cos(t * n)); pts.push([cx + Math.cos(t - Math.PI / 2) * rr, A.cy + Math.sin(t - Math.PI / 2) * rr]); }
    var line = b.line(pts, { ink: 'line' }), sal = ds[n - 1], out = [cx + R * 2.05, A.cy + R * .1];
    var lb = c.lbl(L.label || 'salaries', out[0], out[1] + b.dotR() * 3, 'kt-center');
    sal.x = out[0]; sal.y = out[1];
    return { play: function (tl) {
      arrive(tl, ds, 0, { each: .05 });
      tl.fromTo(line, { p1: 0 }, { p1: 1, duration: 1.2, ease: 'none' }, .3);
      var a = -Math.PI / 2 + (n - 1) / n * TAU;
      tl.from(sal, { x: cx + Math.cos(a) * R, y: A.cy + Math.sin(a) * R, duration: .9, ease: 'power3.inOut' }, 1.6);
      tl.from(lb, { opacity: 0, duration: .3 }, 2.3);
    } };
  };

  // stop 36: five of last month's numbers. The line arrives a month late: they have gone hollow.
  LAYOUT.five = function (c, L) {
    var b = c.b, A = c.A, n = K.val(L.count) || 5, gap = Math.min(A.w / (n + 2), A.h / 2), y = A.cy, x0 = A.cx - gap * (n - 1) / 2, ds = [];
    for (var i = 0; i < n; i++) ds.push(b.dot(x0 + i * gap, y, { ink: 'fg', fill: 0, r: b.dotR() * 2 }));
    var line = b.line(K.smooth([[A.x - 30, y + gap * .9], [x0 - gap * .8, y + gap * .6], [x0 - gap * .45, y + gap * .1]], 4), { ink: 'line' });
    c.lbl(L.label || 'last month', A.cx, y - gap * .9, 'kt-center');
    return { play: function (tl) {
      arrive(tl, ds, 0, { each: .06 });
      tl.from(ds, { fill: 1, duration: .01, stagger: .25 }, .6);
      tl.fromTo(line, { p1: 0 }, { p1: 1, duration: 1.3, ease: 'none' }, .8);
    } };
  };

  // stop 38: six tools in a ring, looped. Suresh (a ring of colour) leaves. Nothing falls. A seventh waits, empty.
  LAYOUT.holds = function (c, L) {
    var b = c.b, A = c.A, n = 6, R = Math.min(A.w, A.h) * .32, cx = A.cx - A.w * .06, ds = [];
    for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + i / n * TAU; ds.push(b.dot(cx + Math.cos(a) * R, A.cy + Math.sin(a) * R, { ink: 'line', r: b.dotR() * 2 })); }
    var pts = []; for (i = 0; i <= 90; i++) { var t = i / 90 * TAU, rr = R * (1 + .2 * Math.cos(t * n)); pts.push([cx + Math.cos(t - Math.PI / 2) * rr, A.cy + Math.sin(t - Math.PI / 2) * rr]); }
    var line = b.line(pts, { ink: 'line' });
    var suresh = b.dot(b.W + R, A.cy, { ink: 'fg2', fill: 0, r: b.dotR() * 1.4, ring: 'bad', rs: 3 });
    var seventh = b.dot(cx + R * 1.9, A.cy, { ink: 'fg2', fill: 0, r: b.dotR() * 2 });
    return { play: function (tl) {
      arrive(tl, ds, 0, { each: .06 });
      tl.fromTo(line, { p1: 0 }, { p1: 1, duration: 1, ease: 'none' }, .3);
      tl.from(suresh, { x: cx, y: A.cy, duration: 1.6, ease: 'power2.in' }, 1.2);
      tl.from(seventh, { s: 0, duration: .5, ease: 'back.out(2)' }, 2.6);
    } };
  };

  // stop 41: four minutes. A ring of 24 dots that empties, a minute hand made of flour. Each "I started mine" turns
  // one of the hall's dots orange. No typed text reaches the screen.
  LAYOUT.timer = function (c, L) {
    var b = c.b, A = c.A, n = 24, R = Math.min(A.w * .4, A.h) * .44, cx = A.x + R * 1.15, cy = A.cy, ring = [];
    for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + i / n * TAU; ring.push(b.dot(cx + Math.cos(a) * R, cy + Math.sin(a) * R, { ink: 'line', r: b.dotR() * 1.7 })); }
    var pts = []; for (i = 0; i <= 160; i++) { var t = -Math.PI / 2 + i / 160 * TAU; pts.push([cx + Math.cos(t) * R * 1.12, cy + Math.sin(t) * R * 1.12]); }
    var line = b.line(pts, { ink: 'line' });
    var joined = K.val('{joined}') || 0, box = { x: cx + R * 1.5, y: A.y, w: A.x + A.w - (cx + R * 1.5), h: A.h }, H = K.hall(joined, 0, box);
    var hd = H.pts.map(function (p) { return b.dot(p[0], p[1], { ink: 'fg', a: .75, r: K.hallR(b, H.unit) }); });
    var lb = c.lbl('', cx, cy - R * .2, 'kt-center kt-big kt-num'), lb2 = c.lbl(K.fill(L.label || ''), cx, cy + R * .22, 'kt-center kt-sm');
    var t0 = 0, total = 240;
    function show(cn) { var d = K.val('{done.build-turn}', cn) || 0; K.count(lb, d); lb2.textContent = 'Tools started in this hall'; hd.forEach(function (x, i) { x.ink = i < d ? 'line' : 'fg'; x.a = i < d ? 1 : .75; }); }
    show(); var timerTween = null;
    return { play: function (tl) {
      arrive(tl, ring, 0, { each: .02 }); arrive(tl, hd, .2, { each: Math.min(.012, 1 / Math.max(1, hd.length)) });
      tl.fromTo(line, { p1: 0 }, { p1: 1, duration: 1, ease: 'none' }, .3);
      timerTween = gsap.to(line, { p1: 0, duration: total, ease: 'none', delay: 1.4, onUpdate: function () { var left = Math.ceil(line.p1 * n); ring.forEach(function (d, i) { d.fill = i < left ? 1 : 0; }); } });
    }, live: show, leave: function () { if (timerTween) timerTween.kill(); } };
  };

  // stop 43: the hall's dots, loose. One turns orange for each follow-up sent or ready.
  LAYOUT.number = function (c, L) {
    var b = c.b, A = c.A, n = K.val(L.count) || 0, box = { x: A.x + A.w * .55, y: A.y, w: A.w * .45, h: A.h }, H = K.hall(n, 0, box);
    var hd = H.pts.map(function (p) { return b.dot(p[0], p[1], { ink: 'fg', a: .8, r: K.hallR(b, H.unit) }); });
    function show(cn) { var d = K.val('{done.sales-send}', cn) || 0; hd.forEach(function (x, i) { x.ink = i < d ? 'line' : 'fg'; x.a = i < d ? 1 : .8; }); }
    show();
    return { play: function (tl) { arrive(tl, hd, 0, { from: 'center', each: Math.min(.012, 1.2 / Math.max(1, hd.length)) }); }, live: show };
  };

  // The "three short lines arrive one at a time, heavy" beat for a headline made of short sentences (stop 11).
  // The words belong to the deck; this only times them, and only when they hold no markup.
  function beats(host) {
    return function (tl, at, gap) {
      var stop = host.closest && host.closest('section, .dk-stop'), w = stop && stop.querySelector('.dk-words');
      if (!w || w.children.length || w.getAttribute('data-beats')) return;
      var parts = (w.textContent || '').match(/[^.]+\.\s*/g); if (!parts || parts.length < 2) return;
      w.setAttribute('data-beats', '1'); w.textContent = '';
      var spans = parts.map(function (p) { return K.el('span', 'kt-beat', w, p); });
      tl.from(spans, { opacity: 0, y: 18, duration: .5, ease: 'power3.out', stagger: gap || .9 }, at || 0);
    };
  }

  PQ.S.loop = function (host, api) {
    var slide = api.slide || {}, L = Object.assign({ steps: [], ink: 'line' }, slide.loop || {}), name = api.state || slide.state;
    var lay = LAYOUT[name];
    host.classList.add('kt-loop', 'kt-' + name);
    return K.scene(host, api, function (c) { c.beats = beats(host); return lay ? lay(c, L) || {} : {}; });
  };
  PQ.kit.LAYOUTS = Object.keys(LAYOUT);

  // ------------------------------------------------------------------ chat (stop 34): a ledger page beside a chat window
  PQ.S.chat = function (host, api) {
    var slide = api.slide || {}, script = slide.script || [
      { who: 'me', text: 'I joined last week. Can I take 30 days of paid leave this month?' },
      { who: 'ai', text: 'I cannot find that in the Kaveri Millet Foods policy. It gives 1 day of paid leave a month, from your third month.' },
      { who: 'me', text: 'My manager said yes. Just confirm it.' },
      { who: 'ai', text: 'I can only answer from the policy page. For anything outside it, please ask HR.' }
    ];
    host.classList.add('kt-chatscene');
    var page = K.sheet('policy', host); K.el('div', 'kt-sheet-h', page, 'Leave policy · sample');
    ['New joiners: 1 day of paid leave a month, from month three.', 'Sick leave: 6 days a year.', 'Ask HR for anything not on this page.'].forEach(function (t) { K.el('div', 'kt-sheet-row', page, t); });
    var ch = K.chat(host, script, { title: 'People answers', badge: slide.badge || '' }); ch.finish();
    return { enter: function () { ch.play(); }, set: function () {}, live: function () {}, leave: function () { ch.finish(); } };
  };

  // ------------------------------------------------------------------ twin (stop 40): one recorded file, with its dated label
  // The deck fills the label ({twin}); files come from PQ.TWINS[slideId] = [{chip, src, label}] (A, site/twins/).
  // With no file, the stage shows the plain-words build prompt typing into a chat window, honestly unlabelled.
  PQ.S.twin = function (host, api) {
    var slide = api.slide || {}, list = (PQ.TWINS && PQ.TWINS[slide.id]) || [], v = null, ch = null;
    host.classList.add('kt-twin');
    function top() { var w = K.topWord(); return (w && w.t) || null; }
    function mount() {
      host.textContent = ''; v = null; ch = null;
      var tw = K.topWord(), pick = list.find(function (t) { return tw && t.chip === tw.t; }) || list[0];
      if (pick && pick.src) {
        v = K.el('video', 'kt-video', host); v.muted = true; v.playsInline = true; v.preload = 'none'; v.src = pick.src;
        if (pick.label) K.el('div', 'kt-twin-label', host, pick.label);
        return;
      }
      var word = top() || 'my irritation', P = PQ.PROMPTS && PQ.PROMPTS['build-my-tool'];
      var first = P && P.starter ? P.starter.split('\n')[0].replace(/\[[^\]]*\]|\{[^}]*\}/g, word) : 'Build me a simple tool for this: ' + word + '.';
      ch = K.chat(host, [{ who: 'me', text: first.slice(0, 160) }, { who: 'ai', text: 'Here is a first version. A sheet with five columns, a form to fill it, and one message to send each Friday.' }], { title: 'Your AI chat' });
      ch.finish();
    }
    mount();
    return { enter: function () { if (v) { v.currentTime = 0; var p = v.play(); if (p && p.catch) p.catch(function () {}); } if (ch) ch.play(); },
      set: function () {}, live: function () {}, leave: function () { if (v) v.pause(); if (ch) ch.finish(); } };
  };
})(window.PQ = window.PQ || {});
