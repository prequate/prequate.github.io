// owner: G
// The pledge-mark pad (plan 4.6, owner ruling 3). A 5 by 5 grid of dots. Touch a dot, then touch or drag to more.
// Each new dot that sits next to the drawing is added with Lattice's add(), so the mark is one closed line every time.
// Stored: only the touched dots, in order (0 to 24, index = row * 5 + col). Same dots, same order, same seed:
// the same line on every screen (the success card, the Library, the stage).
// API (7.4): PQ.pad.mount(el, {onChange, dots}) -> pad, PQ.pad.dots(), PQ.pad.auto(name).
// Helpers: .path(dots, unit), .walk(name), .valid(dots), .build(dots), .svg(dots, opts).
(function (PQ) {
  var N = 5, U = 20, MIN = 5, NS = 'http://www.w3.org/2000/svg', uid = 0, last = null;

  function seed() { return (PQ.META && PQ.META.latticeSeed) || 26; }
  function ij(d) { return [d % N, (d / N) | 0]; }
  function at(i, j) { return i >= 0 && i < N && j >= 0 && j < N ? j * N + i : -1; }
  function nbrs(d) { var c = ij(d); return [at(c[0] + 1, c[1]), at(c[0] - 1, c[1]), at(c[0], c[1] + 1), at(c[0], c[1] - 1)].filter(function (x) { return x > -1; }); }
  function canAdd(dots, d) { return d > -1 && dots.indexOf(d) < 0 && (!dots.length || nbrs(d).some(function (n) { return dots.indexOf(n) > -1; })); }
  function valid(dots) {
    if (!Array.isArray(dots) || dots.length > 25) return false;
    for (var t = 0; t < dots.length; t++) if (!(dots[t] >= 0 && dots[t] < 25 && dots[t] % 1 === 0) || !canAdd(dots.slice(0, t), dots[t])) return false;
    return true;
  }

  // dots in touch order -> the loops of the line (one loop when all is well), or null.
  function build(dots) {
    if (!window.Lattice || !dots || !dots.length || !valid(dots)) return null;
    var c = ij(dots[0]), k = Lattice.makeLattice(new Set([c[0] + ',' + c[1]]), N, { seed: seed(), sym: false });
    for (var t = 1; t < dots.length; t++) { c = ij(dots[t]); if (!k.add(c[0], c[1])) return null; }
    return k.trace();
  }
  function path(dots, unit) { var l = build(dots); return l && l.length === 1 ? Lattice.toPath(l[0], unit || U) : ''; }

  // "Draw it for me": a symmetric pattern seeded by the first name. Dots are added in whole orbits (a quarter turn
  // or a mirror), so each dot added touches the drawing and the result is one line, like any drawn mark.
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function walk(name) {
    var r = rng(hash(String(name || '').trim().toLowerCase() || 'bharat')), turn = r() < 0.6;
    var orbit = turn
      ? function (d) { var o = [d], c = ij(d); for (var k = 0; k < 3; k++) { c = [4 - c[1], c[0]]; o.push(at(c[0], c[1])); } return o; }
      : function (d) { var c = ij(d); return [d, at(4 - c[0], c[1])]; };
    var want = turn ? 9 + 4 * ((r() * 3) | 0) : 9 + ((r() * 8) | 0), dots = [12];
    for (var guard = 0; dots.length < want && guard < 50; guard++) {
      var c = []; for (var d = 0; d < 25; d++) if (canAdd(dots, d)) c.push(d);
      if (!c.length) break;
      orbit(c[(r() * c.length) | 0]).forEach(function (x) { if (canAdd(dots, x)) dots.push(x); });
    }
    return dots;
  }

  function node(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function orbDef(s) { // the brand dot: a soft-focus orange orb (owner ruling 5). Colours come from CSS on the stops.
    var id = 'sg-orb-' + (++uid), g = node('radialGradient', { id: id }, node('defs', {}, s));
    node('stop', { offset: '0', 'class': 'sg-orb-0' }, g);
    node('stop', { offset: '.32', 'class': 'sg-orb-1' }, g);
    node('stop', { offset: '1', 'class': 'sg-orb-2' }, g);
    return 'url(#' + id + ')';
  }
  function reduce() { return !!(PQ.mode && PQ.mode.reduce); }

  // A still picture of a mark, for the success screen, the Library and the card. opts: {label, cls, draw}.
  function svg(dots, opts) {
    opts = opts || {};
    var s = node('svg', { viewBox: '0 0 100 100', 'class': 'sg-mark' + (opts.cls ? ' ' + opts.cls : ''), role: 'img', 'aria-label': opts.label || 'Pledge mark' });
    var orb = orbDef(s), p = node('path', { d: path(dots, U), 'class': 'sg-line' }, s);
    for (var d = 0; d < 25; d++) {
      var c = ij(d), on = dots.indexOf(d) > -1, x = (c[0] + .5) * U, y = (c[1] + .5) * U;
      if (on) node('circle', { cx: x, cy: y, r: 8.5, fill: orb, 'class': 'sg-orb is-on' }, s);
      node('circle', { cx: x, cy: y, r: on ? 2.4 : 1.3, 'class': 'sg-dot' + (on ? ' is-on' : '') }, s);
    }
    if (opts.draw && !reduce() && window.Lattice) requestAnimationFrame(function () { if (p.isConnected) Lattice.drawIn(p, { duration: 1400 }); });
    return s;
  }

  function mount(root, opts) {
    opts = opts || {};
    var dots = valid(opts.dots) ? opts.dots.slice() : [], cur = 12, down = false;
    root.textContent = '';
    root.classList.add('sg-pad');

    var s = node('svg', { viewBox: '-4 -4 108 108', 'class': 'sg-pad-svg', tabindex: '0', role: 'application',
      'aria-label': 'Pledge mark pad, 5 by 5 dots. Arrow keys move. Enter adds a dot. Backspace undoes.' });
    var orb = orbDef(s);
    var line = node('path', { 'class': 'sg-line', d: '' }, s);
    var flash = node('path', { 'class': 'sg-flash', d: '' }, s);
    var parts = [];
    for (var d = 0; d < 25; d++) {
      var c = ij(d), x = (c[0] + .5) * U, y = (c[1] + .5) * U;
      parts.push({ next: node('circle', { cx: x, cy: y, r: 5.5, 'class': 'sg-next' }, s),
        orb: node('circle', { cx: x, cy: y, r: 8.5, fill: orb, 'class': 'sg-orb' }, s),
        dot: node('circle', { cx: x, cy: y, r: 1.9, 'class': 'sg-dot' }, s) });
    }
    var cursor = node('circle', { r: 8, 'class': 'sg-cursor' }, s);
    root.appendChild(s);

    var bar = document.createElement('div'); bar.className = 'sg-pad-bar';
    var count = document.createElement('p'); count.className = 'sg-pad-count'; count.setAttribute('aria-live', 'polite');
    var undoB = button('Undo', function () { if (dots.length) { dots.pop(); draw(); } });
    var clearB = button('Clear', function () { dots = []; draw(); });
    bar.appendChild(count); bar.appendChild(undoB); bar.appendChild(clearB);
    root.appendChild(bar);

    function button(label, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = 'sg-ghost'; b.textContent = label; b.addEventListener('click', fn); return b; }

    function draw(added, all) {
      line.setAttribute('d', path(dots, U));
      for (var d = 0; d < 25; d++) {
        var on = dots.indexOf(d) > -1, p = parts[d];
        p.dot.setAttribute('class', 'sg-dot' + (on ? ' is-on' : ''));
        p.dot.setAttribute('r', on ? 2.4 : 1.9);
        p.orb.setAttribute('class', 'sg-orb' + (on ? ' is-on' : '') + (d === added ? ' is-new' : ''));
        p.next.setAttribute('class', 'sg-next' + (dots.length && canAdd(dots, d) ? ' is-next' : ''));
      }
      flash.setAttribute('d', '');
      if (added != null && !reduce() && dots.length > 1) { // the piece of line that took the new dot in, drawn over in orange
        var l = build(dots);
        if (l && l.length === 1) { flash.setAttribute('d', Lattice.toPath(l[0], U, ij(added))); Lattice.drawIn(flash, { duration: 560 }); }
      }
      if (all && !reduce() && dots.length) Lattice.drawIn(line, { duration: 1300 });
      var n = dots.length;
      count.textContent = !n ? 'Touch any dot to start.' : n < MIN ? n + (n === 1 ? ' dot. ' : ' dots. ') + (MIN - n) + ' more to go.' : n + ' dots. Your mark is ready.';
      undoB.disabled = clearB.disabled = !n;
      root.classList.toggle('is-ready', n >= MIN);
      place(cur);
      if (opts.onChange) opts.onChange({ dots: dots.slice(), ok: n >= MIN });
    }
    function add(d) {
      if (!canAdd(dots, d)) {
        if (dots.indexOf(d) < 0) { root.classList.remove('is-nudge'); void root.offsetWidth; root.classList.add('is-nudge'); count.textContent = 'Touch a glowing dot, next to your line.'; }
        return false;
      }
      dots.push(d); cur = d; draw(d); return true;
    }
    function place(d) { cur = d; var c = ij(d); cursor.setAttribute('cx', (c[0] + .5) * U); cursor.setAttribute('cy', (c[1] + .5) * U); }

    function pick(e, reach) {
      var r = s.getBoundingClientRect(), k = 108 / r.width;
      var x = (e.clientX - r.left) * k - 4, y = (e.clientY - r.top) * k - 4;
      var i = Math.round((x - U / 2) / U), j = Math.round((y - U / 2) / U), d = at(i, j);
      return d > -1 && Math.hypot(x - (i + .5) * U, y - (j + .5) * U) <= reach ? d : -1;
    }
    s.addEventListener('pointerdown', function (e) {
      down = true; try { s.setPointerCapture(e.pointerId); } catch (x) {}
      var d = pick(e, U * .62); if (d > -1) add(d);
      e.preventDefault();
    });
    s.addEventListener('pointermove', function (e) {
      if (!down) return;
      var d = pick(e, U * .36); // a drag takes a dot only near its centre, so a diagonal drag does not grab the corners
      if (d > -1 && canAdd(dots, d)) add(d);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { s.addEventListener(t, function () { down = false; }); });

    s.addEventListener('keydown', function (e) {
      var c = ij(cur), mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (mv) {
        var d = at(c[0] + mv[0], c[1] + mv[1]);
        if (d > -1) { place(d); count.textContent = 'Row ' + (((d / N) | 0) + 1) + ', column ' + (d % N + 1) + (dots.indexOf(d) > -1 ? ': in your mark.' : canAdd(dots, d) ? ': press Enter to add.' : '.'); }
        e.preventDefault();
      } else if (e.key === 'Enter' || e.key === ' ') { add(cur); e.preventDefault(); }
      else if (e.key === 'Backspace' || e.key === 'Delete') { if (dots.length) { dots.pop(); draw(); } e.preventDefault(); }
    });

    var pad = {
      el: root,
      dots: function () { return dots.slice(); },
      set: function (list, animate) { if (valid(list)) { dots = list.slice(); draw(null, animate); } },
      auto: function (name) { dots = walk(name); draw(null, true); return dots.slice(); },
      clear: function () { dots = []; draw(); }
    };
    draw(null, false);
    last = pad;
    return pad;
  }

  PQ.pad = {
    mount: mount,
    dots: function () { return last ? last.dots() : []; },
    auto: function (name) { return last ? last.auto(name) : walk(name); },
    path: path, walk: walk, valid: valid, build: build, svg: svg, MIN: MIN
  };
})(window.PQ = window.PQ || {});
