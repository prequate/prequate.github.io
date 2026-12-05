// owner: C1
// The wordmark in round flour dots (plan 2.7): a 5 by 7 dot font, after the engine's wafer.js. PREQUATE with a small
// AI above it; on each act it re-forms into the act's word (SALES, VOICE, CASH ...), dots gliding to their new places.
// PQ.die.Word(canvas, opts).set(text, sup). Self-mounts on #wordmark. Ink follows the surface (flour on the floor).
(function (PQ) {
  'use strict';
  var F = { // 5 columns by 7 rows, read row by row
    A: '01110100011000111111100011000110001', C: '01110100011000010000100001000101110', D: '11110100011000110001100011000111110',
    E: '11111100001000011110100001000011111', H: '10001100011000111111100011000110001', I: '01110001000010000100001000010001110',
    L: '10000100001000010000100001000011111', M: '10001110111010110001100011000110001', N: '10001110011010110011100011000110001',
    O: '01110100011000110001100011000101110', P: '11110100011000111110100001000010000', Q: '01110100011000110001101011001001101',
    R: '11110100011000111110101001001010001', S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100',
    U: '10001100011000110001100011000101110', V: '10001100011000110001100010101000100', Y: '10001100010101000100001000010000100',
    B: '11110100011000111110100011000111110', G: '01110100011000010111100011000101111', K: '10001100101010011000101001001010001',
    W: '10001100011000110101101011101110001', ' ': '00000000000000000000000000000000000'
  };
  function cells(text, sup) { // dot positions in font units; the superscript sits above the last letter, half size
    var out = [], x = 0, t = String(text || '').toUpperCase();
    for (var k = 0; k < t.length; k++) {
      var g = F[t[k]] || F[' '];
      for (var i = 0; i < 35; i++) if (g[i] === '1') out.push({ x: x + i % 5, y: Math.floor(i / 5), r: 1 });
      x += 6;
    }
    var w = x - 1;
    if (sup) {
      var sx = w + 1.2, st = String(sup).toUpperCase();
      for (k = 0; k < st.length; k++) { var gs = F[st[k]] || F[' ']; for (i = 0; i < 35; i++) if (gs[i] === '1') out.push({ x: sx + (i % 5) * .5, y: -1 + Math.floor(i / 5) * .5, r: .5 }); sx += 3; }
      w = sx - .5;
    }
    return { dots: out, w: w };
  }

  function Word(canvas, opts) {
    opts = opts || {};
    var ctx = canvas.getContext('2d'), dots = [], ink = opts.ink || '#F4EFE4', W = 0, H = 0, dpr = 1, raf = 0;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2); W = canvas.clientWidth; H = canvas.clientHeight;
      if (canvas.width !== Math.round(W * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
    }
    function draw() {
      size(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.fillStyle = ink;
      for (var i = 0; i < dots.length; i++) { var d = dots[i]; if (d.s <= .01) continue; ctx.globalAlpha = d.a; ctx.beginPath(); ctx.arc(d.x, d.y, d.r * d.s, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    function layout(text, sup) { // font units to px: the word fills the canvas height (7 rows plus the superscript)
      size(); var c = cells(text, sup), top = sup ? 1 : 0, pitch = Math.min(H / (7 + top + .2), W / (c.w + 1)), r = pitch * .38;
      return c.dots.map(function (d) { return { x: (d.x + .5) * pitch, y: (d.y + top + .5) * pitch, r: r * d.r }; });
    }
    var api = { text: '', sup: '' };
    api.set = function (text, sup, now) {
      if (text === api.text && (sup || '') === api.sup && dots.length) return api;
      api.text = text; api.sup = sup || '';
      var to = layout(text, sup), anim = !now && window.gsap && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) && dots.length;
      while (dots.length < to.length) { var src = dots[dots.length % Math.max(1, dots.length)]; dots.push(src ? { x: src.x, y: src.y, r: src.r, s: 0, a: 1 } : { x: to[dots.length].x, y: to[dots.length].y, r: to[dots.length].r, s: 0, a: 1 }); }
      dots.forEach(function (d, i) {
        var t = to[i], go = t ? { x: t.x, y: t.y, r: t.r, s: 1, a: 1 } : { s: 0, a: 0 };
        if (anim) gsap.to(d, Object.assign({ duration: .9, ease: 'power3.inOut', delay: (i % 17) * .012, onUpdate: tick }, go)); else Object.assign(d, go);
      });
      if (anim) gsap.delayedCall(1.4, function () { dots = dots.filter(function (d) { return d.s > .01; }); });
      else dots = dots.filter(function (d) { return d.s > .01; });
      draw(); return api;
    };
    function tick() { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; draw(); }); }
    api.ink = function (c) { ink = c || ink; draw(); return api; };
    api.resize = function () { var t = api.text, s = api.sup; api.text = ''; dots = []; api.set(t, s, true); };
    api.draw = draw;
    return api;
  }
  PQ.die = { Word: Word, cells: cells };

  function mount() {
    var cv = document.getElementById('wordmark'); if (!cv || cv.pqWord) return;
    var w = cv.pqWord = Word(cv), ACT = {};
    (PQ.ACTS || []).forEach(function (a) { ACT[a.id] = a.word; });
    function fg() { return getComputedStyle(document.body).getPropertyValue('--fg').trim() || '#F4EFE4'; }
    function word(n) {
      var s = (PQ.SLIDES || []).find(function (x) { return x.n === n; }), wd = (s && ACT[s.act]) || 'PREQUATE';
      return wd === 'PREQUATE' ? ['PREQUATE', 'AI'] : [wd, ''];
    }
    w.ink(fg()).set('PREQUATE', 'AI', true);
    window.addEventListener('resize', function () { w.resize(); });
    if (!PQ.bus) return;
    PQ.bus.on('deck:enter', function (d) { var x = word(d && d.n); w.set(x[0], x[1]); });
    PQ.bus.on('theme:change', function () { requestAnimationFrame(function () { w.ink(fg()); }); });
    PQ.bus.on('mode:change', function () { w.ink(fg()); w.resize(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})(window.PQ = window.PQ || {});
