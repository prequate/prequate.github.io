// owner: B
// The deck (plan 4.1, 4.2, 7.3, 7.4). Two ways to move through the same stops:
//   stage (?stage): a slide switcher. One stop on screen; a key, clicker press or swipe runs the transition and swaps it.
//                   No scroll position, so no snap or address-bar bug can reach the one screen that must not fail.
//   free (/):       native scroll snap, one stop per swipe, the entrance plays on arrival. Reads PQ.RESULTS (4.1).
// Every stop's words are built from data.js at load (cheap text); scenes are mounted only within one stop of the
// current one and unmounted beyond it. A scene that throws is caught, logged and replaced by the slide's words.
//
// Contracts with other panes (C's fx contract in tasks/status/requests.md):
// - Stage: PQ.fx.run(name, {from, to, dir, fromSlide, toSlide, swap}) for every change. fx calls swap() once, at the
//   covered moment: the deck makes `to` current, hides `from`, sets the surface and calls the scene's enter(dir).
//   PQ.fx.end() finishes a running transition at once; fx also ends itself on any keydown or pointerdown (2.8).
//   fx draws the thread line itself, on every run and on deck:enter. Without PQ.fx.run the deck cross-fades.
// - Free scroll: no fx.run (the page scrolls natively); the copy rises 24 px on arrival, fx keeps the thread.
// - Layout agreed with C: words top-left (top 30% of the stop), small and honesty tags bottom-left (bottom 9%).
// - Scene api (7.3): {state, stage, reduce, bus, slide, data}. live(x) gets {counters, tally, results, phase, moment, free}.
// - Token values ({joined}, {x}, {top} ...) are set with textContent only: {top} is a word typed by an attendee (7.3).
(function (PQ) {
  var deckEl = document.getElementById('deck');
  var mode = PQ.mode ? PQ.mode.get() : 'free';
  var isStage = mode === 'stage', isFree = mode === 'free';
  var noop = function () {};
  if (!deckEl || !(isStage || isFree)) {
    if (deckEl) deckEl.hidden = true;
    PQ.deck = { slides: [], at: 0, go: noop, show: noop, guard: noop, play: noop };
    return;
  }

  var ALL = PQ.SLIDES || [];
  var slides = ALL.filter(function (s) { return isStage ? !s.free_only : !s.stage_only; });
  var MOMENTS = PQ.MOMENTS || {};
  var bus = PQ.bus;
  var reduce = function () { return !!(PQ.mode && PQ.mode.reduce); };
  var els = [], fills = [], inst = {};
  var at = -1, guards = [], tr = null, prog = 0;
  var ctx = { counters: null, tallies: {}, manual: {}, phase: 'idle' };
  var TOKEN_MOMENT = { top: 'rules-word' };          // tokens that read a moment other than the slide's own

  // ---------------------------------------------------------------- numbers and tokens
  function inr(v) {
    v = Number(v) || 0;
    var f = function (x) { return (Math.round(x * 10) / 10).toLocaleString('en-IN'); };
    if (v >= 1e7) return f(v / 1e7) + ' crore';
    if (v >= 1e5) return f(v / 1e5) + ' lakh';
    return Math.round(v).toLocaleString('en-IN');
  }
  function num(v) { return (Math.round(Number(v) * 10) / 10).toLocaleString('en-IN'); }

  function optionLabel(mid, t) {   // a words tally names chips as '#3'
    var m = /^#(\d+)$/.exec(t || ''), o = MOMENTS[mid] && MOMENTS[mid].options;
    return m && o && o[+m[1]] ? o[+m[1]].label : t;
  }

  // The value of one token for one slide, or undefined if nothing is known yet.
  function value(name, slide) {
    var c = ctx.counters;
    if (name === 'leak') return c && c.leak != null ? inr(c.leak) : undefined;
    if (/^(joined|signed|shared)$/.test(name)) return c && c[name] != null ? num(c[name]) : undefined;
    if (name.indexOf('done.') === 0) return c ? num((c.done || {})[name.slice(5)] || 0) : undefined;
    if (name === 'twin') return ctx.twin;
    var mid = TOKEN_MOMENT[name] || slide.moment, t = mid && (ctx.tallies[mid] || ctx.manual[mid]);
    if (!t) return undefined;
    if (name === 'x') return t.median != null ? num(Math.round(t.median)) : undefined;
    if (name === 'y') return t.guess_avg != null ? num(Math.round(t.guess_avg)) : undefined;
    if (name === 'top') return t.words && t.words[0] ? optionLabel(mid, t.words[0].t) : undefined;
    return undefined;
  }

  // Our own HTML (data.js) goes in as HTML; every token becomes a span filled with textContent.
  function setTpl(el, tpl, slide) {
    var missing = false, spans;
    el.innerHTML = String(tpl).replace(/\{([a-z0-9.-]+)\}/gi, function (_, k) { return '<span data-tk="' + k + '"></span>'; });
    spans = el.querySelectorAll('[data-tk]');
    for (var i = 0; i < spans.length; i++) {
      var v = value(spans[i].getAttribute('data-tk'), slide);
      if (v === undefined) missing = true; else spans[i].textContent = v;
    }
    return !missing;
  }

  // A headline drops any sentence whose live number is not known yet ("{joined} phones. One room." shows
  // "One room."): the question only, never a blank or a made-up number (4.1). Nothing left: the free-scroll line.
  function known(tpl, slide) {
    return String(tpl).split(/(?<=[.?!])\s+/).filter(function (part) {
      var ok = true;
      part.replace(/\{([a-z0-9.-]+)\}/gi, function (_, k) { if (value(k, slide) === undefined) ok = false; });
      return ok;
    }).join(' ');
  }
  function fill(n) {
    var s = slides[n], f = fills[n];
    if (!f) return;
    var w = known(s.words, s);
    if (/[a-z0-9]/i.test(w.replace(/<[^>]+>/g, ''))) setTpl(f.words, w, s); else f.words.textContent = s.free || '';
    f.lines.forEach(function (li, i) { li.hidden = !setTpl(li, s.lines[i], s); });
    if (f.small) f.small.hidden = !setTpl(f.small, s.small, s);
    if (f.reveal) {
      var on = isFree ? !!(s.moment && ctx.tallies[s.moment]) : (ctx.phase === 'reveal' && n === at);
      f.reveal.hidden = !(on && setTpl(f.reveal, s.reveal, s));
    }
    if (f.hands) f.hands.hidden = !!ctx.counters && !anyManual();
  }
  function anyManual() { for (var k in ctx.manual) return true; return !!(ctx.counters && ctx.counters.manual); }
  function fillAll() { for (var i = 0; i < slides.length; i++) fill(i); }

  // ---------------------------------------------------------------- build
  function make(tag, cls, parent, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }

  // The surface a stop starts on. A stop with a second transition inside it (stop 12: weave, then the scene sweeps
  // to the page) starts on the floor; its scene flips the class and emits theme:change itself.
  function surface(s) { return s.then ? 'floor' : (s.theme === 'page' ? 'page' : 'floor'); }

  function build() {
    deckEl.textContent = '';   // stops 0 and 1 were plain HTML for the first paint; rebuilt here from the same data
    slides.forEach(function (s, i) {
      if (s.n !== i) console.warn('[deck] stop order: index ' + i + ' holds n ' + s.n);
      var sec = make('section', 'dk-stop ' + surface(s), deckEl);
      sec.id = 's-' + s.id;
      sec.setAttribute('data-n', s.n);
      sec.setAttribute('data-id', s.id);
      sec.setAttribute('data-act', s.act);
      sec.setAttribute('data-scene', s.scene);
      sec.setAttribute('aria-label', 'Stop ' + s.n);
      if (s.fx === 'still') sec.classList.add('dk-still');
      make('div', 'dk-scene', sec);
      var copy = make('div', 'dk-copy', sec), f = { lines: [] };
      f.words = make(i === 0 ? 'h1' : 'h2', 'dk-words', copy);
      if (s.lines && s.lines.length) {
        var ul = make('ul', 'dk-lines', copy);
        s.lines.forEach(function () { f.lines.push(make('li', '', ul)); });
      }
      if (s.reveal) { f.reveal = make('p', 'dk-reveal', copy); f.reveal.hidden = true; }
      if (isFree && s.free && !/\{/.test(s.words)) make('p', 'dk-free', copy, s.free);
      if (s.id === 'sources') sources(copy);
      var badge = [s.tag, s.when].filter(Boolean).join(' · ');   // the honesty label sits low, never above the words
      if (s.small || s.hands || badge) {
        var foot = make('div', 'dk-foot', sec);
        if (s.small) f.small = make('p', 'dk-small', foot);
        if (s.hands) f.hands = make('p', 'dk-small dk-hands', foot, s.hands);
        if (badge) make('p', 'dk-tag', foot, badge);
      }
      els.push(sec);
      fills.push(f);
    });
    fillAll();
  }

  function sources(copy) {   // stop 49: every figure and where it came from (free scroll only)
    var ul = make('ul', 'dk-src', copy);
    Object.keys(PQ.SRC || {}).forEach(function (k) {
      var row = PQ.SRC[k], li = make('li', '', ul);
      make('span', '', li, row[0]);
      if (row[1] && /^https:\/\//.test(row[1])) {
        var a = make('a', '', li, 'Open source'); a.href = row[1]; a.rel = 'noopener'; a.target = '_blank';
      }
    });
  }

  // ---------------------------------------------------------------- scenes
  function sceneApi(s) { return { state: s.state, stage: isStage, reduce: reduce(), bus: bus, slide: s, data: PQ }; }
  function broke(n, e) {
    console.warn('[deck] scene ' + slides[n].scene + ' at stop ' + n + ' failed; showing the words only.', e);
    els[n].classList.add('dk-broken');
    if (inst[n]) inst[n].s = null;
  }
  function call(n, fn, arg) {
    var i = inst[n];
    if (!i || !i.s || typeof i.s[fn] !== 'function') return;
    try { i.s[fn](arg); } catch (e) { broke(n, e); }
  }
  function mount(n) {
    if (inst[n] || n < 0 || n >= slides.length) return;
    var s = slides[n], f = PQ.S && PQ.S[s.scene];
    inst[n] = { s: null };
    if (typeof f !== 'function') return;     // 'none' (stop 10, the sources) or a scene not built yet: words only
    try { inst[n].s = f(els[n].querySelector('.dk-scene'), sceneApi(s)) || null; } catch (e) { broke(n, e); }
    if (isFree && PQ.RESULTS) call(n, 'live', liveFor(n, true));
  }
  function unmount(n) {
    if (!inst[n]) return;
    call(n, 'leave');
    delete inst[n];
    els[n].querySelector('.dk-scene').textContent = '';
  }
  function window1(n) {
    for (var k in inst) if (Math.abs(k - n) > 1) unmount(+k);
    mount(n); mount(n - 1); mount(n + 1);
  }
  function liveFor(n, free) {
    var s = slides[n], mid = s.moment;
    return { counters: ctx.counters, tally: mid ? ctx.tallies[mid] || null : null,
      results: mid ? (ctx.manual[mid] || (ctx.phase === 'reveal' || free ? ctx.tallies[mid] : null) || null) : null,
      phase: free ? 'reveal' : ctx.phase, moment: mid || null, free: !!free };
  }
  function pushLive() { if (at >= 0) call(at, 'live', liveFor(at, isFree)); }

  // ---------------------------------------------------------------- transitions (stage)
  function finish() {   // any input ends the current animation at once (2.8)
    if (!tr) return;
    var t = tr; tr = null;
    if (PQ.fx && typeof PQ.fx.end === 'function') { try { PQ.fx.end(); } catch (e) { console.warn('[deck] fx.end', e); } }
    t.anims.forEach(function (a) { try { a.cancel(); } catch (e) {} });
    t.swap();
  }
  function inert(e, on) {
    if (on) { e.setAttribute('inert', ''); e.setAttribute('aria-hidden', 'true'); }
    else { e.removeAttribute('inert'); e.removeAttribute('aria-hidden'); }
  }

  function stageSwap(from, to, s, prev, dir, onSwap) {
    finish();
    var t = { anims: [], done: false };
    t.swap = function () {
      if (t.done) return; t.done = true;
      if (from !== to) { from.classList.remove('is-on'); from.hidden = false; inert(from, true); }
      to.hidden = false; to.classList.add('is-on'); inert(to, false);
      onSwap();
    };
    var end = function () { if (tr === t) tr = null; t.swap(); };
    tr = t;
    if (from === to || !prev) { end(); return; }
    var fx = PQ.fx;
    if (fx && typeof fx.run === 'function') {
      var p;
      try { p = fx.run(s.fx, { from: from, to: to, dir: dir, fromSlide: prev, toSlide: s, swap: t.swap }); }
      catch (e) { console.warn('[deck] fx ' + s.fx, e); }
      Promise.resolve(p).then(end, end);
      return;
    }
    // No fx: a cross-fade (150 ms with reduced motion); 'still' and 'cut' swap at once.
    t.swap();
    if (s.fx === 'still' || s.fx === 'cut' || !to.animate) { end(); return; }
    var a = to.animate([{ opacity: 0 }, { opacity: 1 }], { duration: reduce() ? 150 : 720, easing: 'cubic-bezier(.65,0,.35,1)' });
    t.anims.push(a);
    a.onfinish = end;
  }

  // ---------------------------------------------------------------- free scroll
  var aim = null;   // a scroll this file started; a stop passed on the way there is not a visit
  function scrollTo(n) {
    aim = { n: n, t: Date.now() };
    var smooth = !reduce() && Math.abs(n - at) <= 2;
    deckEl.scrollTo({ top: els[n].offsetTop, behavior: smooth ? 'smooth' : 'auto' });
  }
  function arrive(n, s) {
    if (reduce() || s.fx === 'still') return;
    var el = els[n];
    el.classList.remove('dk-arrive'); void el.offsetWidth; el.classList.add('dk-arrive');
  }

  // ---------------------------------------------------------------- moving
  function index(target) {
    if (typeof target === 'number') return target;
    for (var i = 0; i < slides.length; i++) if (slides[i].id === target) return i;
    return /^\d+$/.test(String(target)) ? +target : -1;
  }

  function show(target, via, dirIn) {
    var n = index(target);
    if (isNaN(n) || n < 0 || n >= slides.length) return false;
    if (n === at) { if (isFree && via !== 'scroll') scrollTo(n); return false; }
    var prev = at >= 0 ? slides[at] : null, s = slides[n];
    var dir = dirIn || (n > at ? 1 : -1);
    if (playing && via !== 'auto') stopPlay();
    if (prev) {
      bus.emit('deck:leave', { id: prev.id, n: prev.n, dir: dir });
      call(at, 'leave');
    }
    var from = at >= 0 ? els[at] : els[n];
    at = n; PQ.deck.at = n;
    ctx.phase = 'idle';
    document.documentElement.setAttribute('data-stop', n);
    document.documentElement.setAttribute('data-phase', 'idle');
    els.forEach(function (e, i) { if (i === n) e.setAttribute('aria-current', 'step'); else e.removeAttribute('aria-current'); });
    window1(n);
    fill(n);
    var entered = function () {   // the covered moment on the stage; at once in free scroll
      setSurface(surface(s));
      call(n, 'enter', dir);
      pushLive();
    };
    if (isStage) stageSwap(from, els[n], s, prev, dir, entered);
    else { if (via !== 'scroll') scrollTo(n); arrive(n, s); entered(); }
    // At once, not after the cover: the stage pushes this stop to the phones without waiting for an animation.
    bus.emit('deck:enter', { id: s.id, n: s.n, act: s.act, dir: dir, via: via || 'key' });
    if (isStage) { try { sessionStorage.setItem('gavs.deck.at', String(n)); } catch (e) {} }
    else if (history.replaceState) history.replaceState(null, '', location.pathname + location.search + '#' + s.id);
    return true;
  }

  var curTheme = null;
  function setSurface(t) {
    if (t === curTheme) return;
    curTheme = t;
    document.body.classList.remove('floor', 'page'); document.body.classList.add(t);
    bus.emit('theme:change', { to: t });
  }
  // A scene may change the surface inside its stop (stop 12 sweeps to the page): follow it.
  bus.on('theme:change', function (d) {
    if (!d || (d.to !== 'floor' && d.to !== 'page') || d.to === curTheme) return;
    curTheme = d.to; document.body.classList.remove('floor', 'page'); document.body.classList.add(d.to);
  });

  function go(d, via) {
    for (var i = 0; i < guards.length; i++) {
      try { if (guards[i](d, at) === true) return; } catch (e) { console.warn('[deck] guard', e); }
    }
    show(at + d, via || 'key', d);
  }

  // ---------------------------------------------------------------- autoplay (W on the stage, ?play in free scroll)
  // Stops 1 to 5, about ten seconds each, with captions from the spoken lines (no stage directions, no owner tags).
  // Any key, swipe or scroll by hand ends it.
  var playT = null, playing = false, capEl = null;
  function caption(text) {
    if (!capEl) { capEl = make('p', 'dk-caption', document.getElementById('ui') || document.body); capEl.setAttribute('aria-live', 'polite'); }
    capEl.textContent = text || '';
    capEl.hidden = !text;
  }
  function captions(s) {
    return (s.say || []).filter(function (l) { return !/[\[(]/.test(l) && !/^If /.test(l); }).slice(0, 3);
  }
  function play() {
    stopPlay();
    var n = 1, k = 0;
    show(1, 'auto');
    playing = true;
    (function step() {
      var ls = captions(slides[n]);
      if (k < ls.length) { caption(ls[k++]); playT = setTimeout(step, 10000 / ls.length); return; }
      if (n >= 5) { playT = setTimeout(stopPlay, 800); return; }
      k = 0; show(++n, 'auto'); step();
    })();
  }
  function stopPlay() {
    if (playT) clearTimeout(playT);
    playT = null; playing = false;
    if (capEl) caption('');
  }

  // ---------------------------------------------------------------- input
  function typing(t) { return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(t.tagName)); }
  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return;
    var k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown' || k === ' ' || k === 'Spacebar') { e.preventDefault(); finish(); go(1, 'key'); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp') { e.preventDefault(); finish(); go(-1, 'key'); }
    else if (k === 'Home') { e.preventDefault(); show(0, 'jump'); }
    else if (k === 'End') { e.preventDefault(); show(slides.length - 1, 'jump'); }
    else if (isFree && (k === 'w' || k === 'W')) { play(); }
  });

  if (isStage) {   // swipe on a tablet; the clicker sends keys
    var sx = 0, sy = 0, st = 0;
    deckEl.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; st = Date.now(); }, { passive: true });
    deckEl.addEventListener('pointerup', function (e) {
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Date.now() - st > 800 || Math.max(Math.abs(dx), Math.abs(dy)) < 60) return;
      finish();
      go((Math.abs(dx) > Math.abs(dy) ? dx : dy) < 0 ? 1 : -1, 'key');
    }, { passive: true });
  }

  // ---------------------------------------------------------------- live data
  function flatTally(t) { return t && typeof t === 'object' ? t : null; }
  bus.on('counters', function (c) {
    if (!c || c.ok === false) return;
    ctx.counters = c;
    if (c.manual && typeof c.manual === 'object') for (var k in c.manual) if (c.manual[k]) ctx.tallies[k] = c.manual[k];
    fillAll(); pushLive();
  });
  bus.on('moment:tally', function (d) { if (d && d.id && flatTally(d.tally) && d.tally.ok !== false) { ctx.tallies[d.id] = d.tally; if (at >= 0 && slides[at].moment === d.id) pushLive(); } });
  bus.on('moment:open', function (d) { if (d && at >= 0 && slides[at].moment === d.id) { ctx.phase = 'open'; document.documentElement.setAttribute('data-phase', 'open'); fill(at); pushLive(); } });
  bus.on('moment:reveal', function (d) {
    if (!d) return;
    if (d.results && d.results.ok !== false) { ctx.tallies[d.id] = d.results; if (d.results.manual) ctx.manual[d.id] = d.results; }
    if (at >= 0 && slides[at].moment === d.id) { ctx.phase = 'reveal'; document.documentElement.setAttribute('data-phase', 'reveal'); }
    fillAll(); pushLive();
  });
  bus.on('moment:close', function (d) {
    if (d && at >= 0 && slides[at].moment === d.id) { ctx.phase = 'idle'; document.documentElement.setAttribute('data-phase', 'idle'); fill(at); pushLive(); }
  });

  // ---------------------------------------------------------------- start
  build();
  if (isFree && PQ.RESULTS && typeof PQ.RESULTS === 'object') {   // after the talk: the hall's real numbers (4.1)
    ctx.counters = PQ.RESULTS.counters || null;
    var ms = PQ.RESULTS.moments || {};
    for (var m in ms) if (ms[m] && ms[m].ok !== false) ctx.tallies[m] = ms[m];
    fillAll();
  }

  PQ.deck = {
    slides: slides,
    at: 0,
    go: go,
    show: function (id, via) { finish(); return show(id, via || 'jump'); },
    guard: function (fn) { if (typeof fn === 'function') guards.push(fn); },
    play: play,
    el: function (n) { return els[n]; },
    set: function (k, v) { ctx[k] = v; fillAll(); },     // e.g. set('twin', 'Recorded on 22 December')
    finish: finish
  };

  var first = 0;
  if (isStage) { try { first = +(sessionStorage.getItem('gavs.deck.at') || 0) || 0; } catch (e) {} }
  else if (location.hash) { var h = index(decodeURIComponent(location.hash.slice(1))); if (h >= 0 && h < slides.length) first = h; }
  if (isStage) els.forEach(function (e) { inert(e, true); });
  show(first, 'jump');
  if (isFree) {
    if (first) requestAnimationFrame(function () { deckEl.scrollTo({ top: els[first].offsetTop, behavior: 'auto' }); });
    // The stop is read where the scroll comes to rest (snap), not on the way: a key-driven smooth scroll or a fling
    // that passes a stop is not a visit to it.
    var restT = null;
    var settle = function () {
      clearTimeout(restT);
      var y = deckEl.scrollTop, best = 0, d = Infinity;
      for (var i = 0; i < els.length; i++) { var k = Math.abs(els[i].offsetTop - y); if (k < d) { d = k; best = i; } }
      var wait = aim ? 1200 - (Date.now() - aim.t) : 0;
      if (aim && best !== aim.n && wait > 0) { restT = setTimeout(settle, wait); return; }   // still on its way
      aim = null;
      if (best !== at) show(best, 'scroll');
    };
    deckEl.addEventListener('scroll', function () { clearTimeout(restT); restT = setTimeout(settle, 160); }, { passive: true });
    if ('onscrollend' in window) deckEl.addEventListener('scrollend', settle);
    // A mouse wheel or trackpad: one stop per flick. Snap alone lets a short wheel turn spring back, and a trackpad's
    // glide would skip stops. Touch keeps native snap (one stop per swipe, checked in qa/B/swipe-probe.mjs).
    var acc = 0, quietT = null, locked = false, movedAt = 0;
    var unlock = function () {   // the glide has ended, and the last move had time to land
      var left = 600 - (Date.now() - movedAt);
      if (left > 0) { quietT = setTimeout(unlock, left); return; }
      locked = false; acc = 0;
    };
    deckEl.addEventListener('wheel', function (e) {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      e.preventDefault();
      clearTimeout(quietT);
      quietT = setTimeout(unlock, 220);
      if (locked) return;
      acc += e.deltaY * (e.deltaMode === 1 ? 40 : 1);
      if (Math.abs(acc) < 40) return;
      locked = true; movedAt = Date.now();
      go(acc > 0 ? 1 : -1, 'key');
      acc = 0;
    }, { passive: false });
  }
  bus.emit('deck:ready', { slides: slides });
  if (isFree && new URLSearchParams(location.search).has('play')) play();
})(window.PQ = window.PQ || {});
