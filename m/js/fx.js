// owner: C1
// The nine transitions (plan 2.9) and the thread line (2.1 rule 6).
//
// Contract with deck.js (B), also written in tasks/status/requests.md:
//   PQ.fx.run(name, {from, to, dir, fromSlide, toSlide, swap}) -> Promise
//     from, to: the .dk-stop sections. `to` is mounted (its scene drew its finished picture) but not yet current.
//     swap(): called once, at the covered moment. The deck makes `to` current, hides `from`, sets the theme and
//     calls the scene's enter(dir). Without swap, fx toggles `hidden` itself. Resolves once the cover has lifted.
//   PQ.fx.end(): finish a running transition at once. fx also ends itself on any keydown or pointerdown (capture),
//     so the presenter's click always wins (2.8), and the same press then moves on.
//   PQ.fx.thread(fromSlide, toSlide): the thread line, drawn into #thread. fx calls it on every run and on deck:enter.
// Reduced motion: every transition is a 150 ms cross-fade and the thread is shown already drawn.
// Nothing plays backwards as an ending; the thread leaves by the out edge and the next stop takes it from the in edge.
(function (PQ) {
  'use strict';
  var NAMES = ['thread', 'sweep', 'retract', 'weave', 'morph', 'cut', 'still', 'rise', 'iris'];
  var NS = 'http://www.w3.org/2000/svg', TAU = Math.PI * 2;
  var cur = null, lastCut = 0, veil = null, vctx = null;

  function reduced() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function stageish() { var m = document.documentElement.getAttribute('data-mode'); return m === 'stage' || m === 'notes'; }
  function tok(name, fb) { return (getComputedStyle(document.documentElement).getPropertyValue(name) || '').trim() || fb; }
  function ms(name, fb) { var v = tok(name, ''); return v ? parseFloat(v) * (/ms$/.test(v) ? 1 : 1000) : fb; }
  function surfaceBg(node) { return node && node.classList && node.classList.contains('page') ? tok('--page', '#F2EAD9') : tok('--floor', '#17110F'); }
  function sfx(name) { if (PQ.bus) PQ.bus.emit('sfx', { name: name }); }
  function kids(sec) { return sec ? [].slice.call(sec.children).filter(function (e) { return !e.hidden; }) : []; }
  function slideOf(sec) { if (!sec || !PQ.SLIDES) return null; var id = sec.getAttribute('data-id'), n = sec.getAttribute('data-n'); return PQ.SLIDES.find(function (s) { return s.id === id || String(s.n) === n; }) || null; }

  // ------------------------------------------------------------------ the thread line
  // From the stop's in edge, down to the floor's edge, along it, and up to the out edge. It keeps to the margins so it
  // never crosses the words. Stop n's out point and stop n+1's in point are the same height on opposite edges.
  var T = { svg: null, path: null, slide: null };
  function threadSvg() {
    if (T.svg && T.svg.isConnected) return T.svg;
    T.svg = document.getElementById('thread');
    if (!T.svg) { T.svg = document.createElementNS(NS, 'svg'); T.svg.id = 'thread'; T.svg.setAttribute('aria-hidden', 'true'); document.body.appendChild(T.svg); }
    T.svg.classList.add('fx-thread');
    return T.svg;
  }
  function threadD(s, W, H) {
    var e = (s && s.edge) || { in: [0, .6], out: [1, .6] }, yi = e.in[1] * H, yo = e.out[1] * H, yb = H * .935;
    var m = Math.min(W * .03, 40), f = function (v) { return v.toFixed(1); }; // it turns inside the margin, clear of the words
    return 'M-8 ' + f(yi) + ' C' + f(m * 1.1) + ' ' + f(yi) + ' ' + f(m * .7) + ' ' + f(yb) + ' ' + f(m * 2.6) + ' ' + f(yb) +
      ' L' + f(W - m * 2.6) + ' ' + f(yb) + ' C' + f(W - m * .7) + ' ' + f(yb) + ' ' + f(W - m * 1.1) + ' ' + f(yo) + ' ' + f(W + 8) + ' ' + f(yo);
  }
  function newPath(s, page) {
    var svg = threadSvg(), W = innerWidth, H = innerHeight, p = document.createElementNS(NS, 'path');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
    p.setAttribute('d', threadD(s, W, H)); p.setAttribute('class', 'fx-thr' + (page ? ' fx-thr-page' : ''));
    svg.appendChild(p); return p;
  }
  // Place (or draw in) the thread for a slide. o.draw: ms to draw it in from the in edge. Returns the path.
  function thread(fromSlide, toSlide, o) {
    o = o || {}; var s = toSlide || fromSlide; if (!s) return null;
    var page = s.theme === 'page';
    if (T.path && T.slide === s && !o.force) return T.path;
    [].slice.call(threadSvg().querySelectorAll('.fx-thr')).forEach(function (p) { if (p !== o.keep) p.remove(); });
    var p = newPath(s, page); T.path = p; T.slide = s;
    if (o.draw && !reduced() && p.animate) {
      var L = p.getTotalLength(); p.style.strokeDasharray = L + ' ' + L;
      var a = p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: o.draw, easing: 'linear', fill: 'backwards', delay: o.delay || 0 });
      a.onfinish = a.oncancel = function () { p.style.strokeDasharray = ''; };
      track(a);
    }
    return p;
  }
  // The current thread runs off by its out edge (forward) or draws back to its in edge (retract).
  function threadOut(mode, dur) {
    var p = T.path; if (!p || !p.animate || reduced()) return;
    var L = p.getTotalLength(); p.style.strokeDasharray = L + ' ' + L;
    var a = p.animate(mode === 'back' ? [{ strokeDashoffset: 0 }, { strokeDashoffset: L }] : [{ strokeDashoffset: 0 }, { strokeDashoffset: -L }],
      { duration: dur, easing: 'linear', fill: 'forwards' });
    a.onfinish = function () { p.remove(); };
    track(a); T.path = null; T.slide = null;
    return p;
  }

  // ------------------------------------------------------------------ the veil (a full-screen canvas for sweep, weave, morph)
  function getVeil() {
    if (veil && veil.isConnected) return veil;
    veil = document.createElement('canvas'); veil.className = 'fx-veil'; veil.setAttribute('aria-hidden', 'true'); document.body.appendChild(veil);
    vctx = veil.getContext('2d'); return veil;
  }
  function veilSize() { var v = getVeil(), d = Math.min(devicePixelRatio || 1, 1.5), W = innerWidth, H = innerHeight; if (v.width !== Math.round(W * d)) { v.width = Math.round(W * d); v.height = Math.round(H * d); } vctx.setTransform(d, 0, 0, d, 0, 0); vctx.clearRect(0, 0, W, H); v.style.display = 'block'; return { W: W, H: H }; }
  function veilOff() { if (veil) { vctx.setTransform(1, 0, 0, 1, 0, 0); vctx.clearRect(0, 0, veil.width, veil.height); veil.style.display = 'none'; } }

  // ------------------------------------------------------------------ run bookkeeping
  var anims = [], rafs = [];
  function track(a) { anims.push(a); return a; }
  function raf(fn, dur) { // a frame loop for dur ms; fn(t 0..1). Returns a promise.
    return new Promise(function (ok) {
      var t0 = performance.now(), id = { v: 0, done: ok, fn: fn };
      function f(now) { var t = Math.min(1, (now - t0) / dur); fn(t); if (t < 1) id.v = requestAnimationFrame(f); else { rafs.splice(rafs.indexOf(id), 1); ok(); } }
      rafs.push(id); id.v = requestAnimationFrame(f);
    });
  }
  function wait(msd) { return new Promise(function (ok) { var id = setTimeout(ok, msd); rafs.push({ t: id, done: ok }); }); }
  function anim(el, kf, o) { if (!el || !el.animate) return Promise.resolve(); var a = track(el.animate(kf, o)); return a.finished.catch(function () {}); }
  function animAll(els, kf, o) { return Promise.all(els.map(function (e) { return anim(e, kf, o); })); }
  function clearStyles(els) { els.forEach(function (e) { if (!e || !e.style) return; e.style.opacity = ''; e.style.transform = ''; e.style.filter = ''; e.style.clipPath = ''; e.style.zIndex = ''; e.style.visibility = ''; }); }

  // Finish now: every animation to its end, the swap done, the cover gone.
  function end() {
    if (!cur) return;
    var c = cur; cur = null;
    anims.forEach(function (a) { try { a.finish(); } catch (e) { try { a.cancel(); } catch (e2) {} } }); anims = [];
    rafs.forEach(function (r) { if (r.v) cancelAnimationFrame(r.v); if (r.t) clearTimeout(r.t); if (r.fn) { try { r.fn(1); } catch (e) {} } }); rafs = [];
    c.doSwap(); veilOff(); clearStyles(c.touched);
    if (c.toSlide) thread(null, c.toSlide, { force: !T.path || T.slide !== c.toSlide });
    c.resolve();
  }
  function onInput(e) { if (!cur) return; if (e.type === 'keydown' && (e.metaKey || e.ctrlKey || e.altKey)) return; end(); }
  addEventListener('keydown', onInput, true);
  addEventListener('pointerdown', onInput, true);

  // ------------------------------------------------------------------ the transitions
  var FX = {};

  // thread (the default): the line runs off the old slide; the new one arrives along it. Old content fades in 200 ms,
  // new content rises 24 px.
  FX.thread = function (c) {
    var slow = ms('--t-slow', 720), base = ms('--t-base', 320), ease = tok('--e-out', 'ease-out');
    threadOut('off', 360);
    return animAll(kids(c.from), [{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'linear', fill: 'forwards' }).then(function () {
      c.doSwap(); thread(null, c.toSlide, { draw: slow * .6, force: true });
      return animAll(kids(c.to), [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: base + 80, easing: ease });
    });
  };

  // sweep: an arc wipes across like a hand clearing yesterday's rangoli. Its leading edge pushes a band of flour.
  // The cover is the colour of the surface we arrive on, so floor and page change under the hand.
  FX.sweep = function (c) {
    var V = veilSize(), W = V.W, H = V.H, px = -W * .18, py = H * 1.45, R = Math.hypot(W - px, py) * 1.04, rnd = PQ.kit ? PQ.kit.rng(77) : Math.random;
    var bg = surfaceBg(c.to), dust = tok('--flour', '#F4EFE4'), a0 = -Math.PI * .62, a1 = Math.atan2(-py * .02, W * 1.2 - px), span = a1 - a0;
    var grains = []; for (var i = 0; i < 220; i++) grains.push([.25 + rnd() * .75, rnd(), .8 + rnd() * 2.6]);
    var e = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    function edge(ang, r) { return ang + .07 * Math.sin(r / R * Math.PI); } // the hand's curve
    function frame(lead, trail) {
      vctx.clearRect(0, 0, W, H); if (lead <= trail) return;
      vctx.fillStyle = bg; vctx.beginPath();
      var k, r, A;
      for (k = 0; k <= 24; k++) { r = R * k / 24; A = edge(lead, r); vctx.lineTo(px + Math.cos(A) * r, py + Math.sin(A) * r); }
      for (k = 24; k >= 0; k--) { r = R * k / 24; A = edge(trail, r); vctx.lineTo(px + Math.cos(A) * r, py + Math.sin(A) * r); }
      vctx.closePath(); vctx.fill();
      if (lead < a1 + .02) { // flour pushed along by the hand
        vctx.fillStyle = dust; vctx.globalAlpha = .8; vctx.beginPath();
        for (k = 0; k < grains.length; k++) { var g = grains[k]; r = R * g[0]; A = edge(lead, r) + g[1] * .025; var x = px + Math.cos(A) * r, y = py + Math.sin(A) * r; vctx.moveTo(x + g[2], y); vctx.arc(x, y, g[2], 0, TAU); }
        vctx.fill(); vctx.globalAlpha = 1;
      }
    }
    var old = threadOut('off', 380); thread(null, c.toSlide, { draw: 800, force: true, keep: old }); // the line never lifts
    var dur = Math.min(ms('--t-scene', 1200), 1000), swapped = false;
    return raf(function (t) {
      var lead = a0 + span * e(Math.min(1, t / .55)) * 1.06, trail = a0 + span * e(Math.max(0, (t - .45) / .55)) * 1.06;
      if (!swapped && t >= .5) { swapped = true; c.doSwap(); }
      frame(lead, trail);
    }, dur).then(function () { if (!swapped) c.doSwap(); veilOff(); });
  };

  // retract: the line draws back to where it started and the old picture's parts drift out of place.
  FX.retract = function (c) {
    var old = threadOut('back', 520); thread(null, c.toSlide, { draw: 900, force: true, keep: old }); // the line never lifts
    var rnd = PQ.kit ? PQ.kit.rng(3) : Math.random;
    return animAll(kids(c.from), [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate(' + ((rnd() - .5) * 18).toFixed(1) + 'px,' + (6 + rnd() * 10).toFixed(1) + 'px)' }],
      { duration: 520, easing: tok('--e-inout', 'ease-in-out'), fill: 'forwards' }).then(function () {
      c.doSwap(); thread(null, c.toSlide);
      return animAll(kids(c.to), [{ opacity: 0 }, { opacity: 1 }], { duration: ms('--t-base', 320), easing: 'linear' });
    });
  };

  // weave: the dots return and the line goes round them again. A row of flour dots crosses the screen, the orange
  // line weaves round them left to right, and the new stop is there when it has passed.
  FX.weave = function (c) {
    var V = veilSize(), W = V.W, H = V.H, n = 9, y = H * .6, gap = W / (n + 1), r = Math.max(5, H * .007) * 1.4, amp = gap * .28;
    var lineC = tok('--line', '#FF8A1F'), dotC = tok('--flour', '#F4EFE4'), pts = [];
    for (var i = 0; i <= 400; i++) { var x = -20 + (W + 40) * i / 400; pts.push([x, y + Math.sin((x - gap) / gap * Math.PI) * amp]); }
    var swapped = false, fromKids = kids(c.from);
    var old = threadOut('off', 300); thread(null, c.toSlide, { draw: 700, force: true, keep: old }); // the line never lifts
    animAll(fromKids, [{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' });
    return raf(function (t) {
      vctx.clearRect(0, 0, W, H);
      var head = Math.min(1, t / .75), tail = Math.max(0, (t - .55) / .45), sc = 1 - Math.max(0, (t - .7) / .3);
      vctx.fillStyle = dotC; vctx.beginPath();
      for (var k = 1; k <= n; k++) { var rr = r * Math.min(1, Math.max(0, t * 6 - k * .25)) * sc; if (rr > .2) { vctx.moveTo(gap * k + rr, y); vctx.arc(gap * k, y, rr, 0, TAU); } }
      vctx.fill();
      vctx.strokeStyle = lineC; vctx.lineWidth = Math.max(4, H * .0045); vctx.lineCap = 'round'; vctx.beginPath();
      var i0 = Math.floor(tail * 400), i1 = Math.floor(head * 400);
      for (var j = i0; j <= i1; j++) { if (j === i0) vctx.moveTo(pts[j][0], pts[j][1]); else vctx.lineTo(pts[j][0], pts[j][1]); }
      if (i1 > i0) vctx.stroke();
      if (!swapped && t >= .4) { swapped = true; c.doSwap(); animAll(kids(c.to), [{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: 'linear' }); }
    }, Math.min(ms('--t-scene', 1200), 1100)).then(function () { if (!swapped) c.doSwap(); veilOff(); });
  };

  // morph: the same dots fly to a new layout (canvas 2D, 400 dots at most). Dots come from each stop's scene canvas
  // (canvas.pqDots) or from SVG circles marked [data-dot] / .kt-sdot. With no dots on either side it is a sweep.
  function dotsIn(sec, final) {
    if (!sec) return [];
    var out = [];
    [].slice.call(sec.querySelectorAll('canvas')).forEach(function (cv) { if (cv.pqDots) out = out.concat(cv.pqDots(final)); });
    [].slice.call(sec.querySelectorAll('[data-dot], .kt-sdot')).forEach(function (d) { var r = d.getBoundingClientRect(); if (r.width) out.push({ x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2, fill: 1, c: getComputedStyle(d).fill || tok('--flour', '#fff') }); });
    return out.slice(0, 400);
  }
  FX.morph = function (c) {
    var A = dotsIn(c.from, false);
    if (!A.length) return FX.sweep(c);
    var old = threadOut('off', 400); thread(null, c.toSlide, { draw: 700, force: true, keep: old }); // the line never lifts
    // hide the old stop, put the new one in place under a zero opacity so its finished picture can be read
    c.from.style.opacity = '0'; c.touched.push(c.from);
    c.to.style.opacity = '0'; c.touched.push(c.to);
    c.doSwap();
    var B = dotsIn(c.to, true);
    if (!B.length) { c.to.style.opacity = ''; return anim(c.to, [{ opacity: 0 }, { opacity: 1 }], { duration: 320 }); }
    var V = veilSize(), W = V.W, H = V.H, n = Math.max(A.length, B.length), pairs = [];
    for (var i = 0; i < n; i++) { var a = A[i % A.length], b = B[i % B.length]; pairs.push([a, b, i >= A.length ? 'grow' : i >= B.length ? 'shrink' : '', (i % 23) / 23 * .18]); }
    var bg = surfaceBg(c.to);
    var e = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    return raf(function (t) {
      vctx.clearRect(0, 0, W, H);
      if (t < .12) { vctx.globalAlpha = 1 - t / .12; } // the old stop is gone; its colour lingers a moment
      vctx.globalAlpha = 1;
      for (var k = 0; k < pairs.length; k++) {
        var p = pairs[k], u = e(Math.min(1, Math.max(0, (t - p[3]) / .82))), x = p[0].x + (p[1].x - p[0].x) * u, y = p[0].y + (p[1].y - p[0].y) * u;
        var r = p[0].r + (p[1].r - p[0].r) * u; if (p[2] === 'grow') r = p[1].r * u; if (p[2] === 'shrink') r = p[0].r * (1 - u);
        if (r < .3) continue; vctx.fillStyle = u > .5 ? p[1].c : p[0].c; vctx.beginPath(); vctx.arc(x, y, r, 0, TAU); vctx.fill();
      }
    }, Math.min(ms('--t-scene', 1200), 900)).then(function () {
      thread(null, c.toSlide);
      c.to.style.opacity = '';
      veilOff();
      return anim(c.to, [{ opacity: .4 }, { opacity: 1 }], { duration: 160, easing: 'linear' });
    });
  };

  // cut: a hard cut with a small brightness step and a sound hit. Never white. Never more than three a second.
  FX.cut = function (c) {
    c.doSwap(); thread(null, c.toSlide, { force: true });
    var now = performance.now(); if (now - lastCut < 334) return Promise.resolve(); lastCut = now;
    sfx('cut');
    return anim(c.to, [{ filter: 'brightness(1.32)' }, { filter: 'brightness(1)' }], { duration: 220, easing: 'ease-out' });
  };

  // still: nothing animates. The slide is simply there. The thread sits still at the edge. (Stop 10 only.)
  FX.still = function (c) { c.doSwap(); thread(null, c.toSlide, { force: true }); return Promise.resolve(); };

  // rise: the camera lifts straight up from the floor. The old stop drops away beneath us; the above scene carries on.
  FX.rise = function (c) {
    var old = threadOut('off', 500); thread(null, c.toSlide, { draw: 900, force: true, keep: old }); // the line never lifts
    return animAll(kids(c.from), [{ transform: 'none', opacity: 1 }, { transform: 'scale(.62)', opacity: 0 }], { duration: 640, easing: tok('--e-inout', 'ease-in-out'), fill: 'forwards' }).then(function () {
      c.doSwap(); thread(null, c.toSlide);
      return animAll(kids(c.to), [{ opacity: 0, transform: 'scale(1.18)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: tok('--e-out', 'ease-out') });
    });
  };

  // iris: a dot grows until it fills the screen and becomes the next slide (opening an act).
  FX.iris = function (c) {
    var s = c.toSlide, e = s && s.edge ? s.edge.in : [0, .5], x = Math.round(innerWidth * .5), y = Math.round(innerHeight * (e[1] || .5));
    threadOut('off', 400);
    c.to.style.visibility = 'visible'; c.to.style.zIndex = '5'; c.to.hidden = false;
    return anim(c.to, [{ clipPath: 'circle(0.6% at ' + x + 'px ' + y + 'px)' }, { clipPath: 'circle(150% at ' + x + 'px ' + y + 'px)' }],
      { duration: Math.min(ms('--t-scene', 1200), 1000), easing: tok('--e-inout', 'ease-in-out') }).then(function () {
      c.doSwap(); thread(null, c.toSlide, { draw: 300, force: true });
    });
  };

  // Free scroll: the page scrolls natively; the entrance plays on arrival (2.9). The words rise 24 px, the line is placed.
  function arrive(c) {
    thread(null, c.toSlide, { draw: 500, force: true });
    if (c.toSlide && c.toSlide.fx === 'still') return Promise.resolve();
    return animAll(kids(c.to), [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: ms('--t-base', 320) + 160, easing: tok('--e-out', 'ease-out') });
  }

  // Reduced motion: a 150 ms cross-fade, the line already drawn.
  function fade(c) {
    var f = kids(c.from);
    return animAll(f, [{ opacity: 1 }, { opacity: 0 }], { duration: 75, fill: 'forwards' }).then(function () {
      c.doSwap(); thread(null, c.toSlide, { force: true });
      return animAll(kids(c.to), [{ opacity: 0 }, { opacity: 1 }], { duration: 75 });
    });
  }

  function run(name, o) {
    o = o || {};
    if (cur) end();
    var from = o.from || null, to = o.to || null;
    var c = { from: from, to: to, dir: o.dir || 1, swapped: false, touched: [], swapFn: o.swap || null,
      fromSlide: o.fromSlide || slideOf(from), toSlide: o.toSlide || slideOf(to) };
    c.doSwap = function () {
      if (c.swapped) return; c.swapped = true;
      if (c.swapFn) { try { c.swapFn(); } catch (e) { console.warn('[fx] swap', e); } }
      else { if (c.from) c.from.hidden = true; if (c.to) c.to.hidden = false; }
      if (c.to && c.to.style.visibility === 'hidden') c.to.style.visibility = '';
    };
    c.touched = c.touched.concat(kids(from), kids(to));
    var p = new Promise(function (ok) { c.resolve = ok; });
    cur = c;
    if (NAMES.indexOf(name) < 0) name = 'thread';
    if (o.signal && o.signal.addEventListener) o.signal.addEventListener('abort', function () { if (cur === c) end(); });
    var free = o.stage === false;
    // On the stage the arriving stop is already on top (deck.css .is-in); keep it hidden until the covered moment.
    if (!free && to && from && to !== from && !reduced()) { to.style.visibility = 'hidden'; c.touched.push(to); }
    var job = free ? arrive(c) : reduced() ? fade(c) : (!from ? FX.cut(c) : FX[name](c));
    Promise.resolve(job).then(function () {
      if (cur !== c) return;
      cur = null; anims = []; rafs = [];
      clearStyles(c.touched); veilOff(); c.doSwap(); c.resolve();
    }, function (e) { console.warn('[fx] ' + name, e); if (cur === c) end(); });
    return p;
  }

  // Free scroll, jumps and reloads: the thread follows the current stop, already drawn.
  if (PQ.bus) {
    PQ.bus.on('deck:enter', function (d) {
      if (cur || !PQ.SLIDES || !d) return;
      var s = PQ.SLIDES.find(function (x) { return x.id === d.id; }); if (s && T.slide !== s) thread(null, s, { force: true });
    });
  }
  var rt = 0;
  addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (T.slide && !cur) thread(null, T.slide, { force: true }); }, 120); });

  // The deck calls thread on every change of stop. While a transition runs, the transition owns the line.
  PQ.fx = { run: run, end: end, thread: function (a, b) { if (cur) return T.path; return thread(a, b, {}); }, names: NAMES,
    busy: function () { return !!cur; } };
})(window.PQ = window.PQ || {});
