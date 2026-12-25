// owner: C1
// Stage sound (plan 2.8): small synthesised sounds, no files. Stage only, silent at stop 10, quiet by default
// (a hall PA turns everything up). Hears the `sfx` event {name}. S on the stage keyboard toggles it (stage.js).
// PQ.sfx.play(name), .toggle(), .on() -> bool. Names: cut, sweep, step, open, reveal, chord.
(function (PQ) {
  'use strict';
  var ac = null, master = null, on = true, stop = -1, KEY = 'pq.sfx';
  try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) { /* private mode: keep the default */ }
  function stage() { return document.documentElement.getAttribute('data-mode') === 'stage'; }
  function ctx() {
    if (ac) return ac;
    var A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
    ac = new A(); master = ac.createGain(); master.gain.value = .22; master.connect(ac.destination); return ac;
  }
  function env(g, t, a, peak, d) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
  function tone(f, t, a, d, peak, type) { var o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.value = f; env(g, t, a, peak, d); o.connect(g); g.connect(master); o.start(t); o.stop(t + a + d + .05); return o; }
  function noise(t, d, peak, f0, f1, q) {
    var n = Math.ceil(ac.sampleRate * (d + .1)), buf = ac.createBuffer(1, n, ac.sampleRate), ch = buf.getChannelData(0);
    for (var i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
    var s = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = buf; bp.type = 'bandpass'; bp.Q.value = q || 1.2; bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1 || f0, t + d);
    env(g, t, Math.min(.05, d / 3), peak, d); s.connect(bp); bp.connect(g); g.connect(master); s.start(t); s.stop(t + d + .1);
  }
  var SOUNDS = {
    cut: function (t) { noise(t, .06, .5, 2400, 1800, 2); tone(90, t, .002, .09, .25); },
    sweep: function (t) { noise(t, .9, .35, 300, 3200, .9); },               // flour pushed across stone
    step: function (t) { tone(660, t, .004, .12, .18, 'triangle'); },
    open: function (t) { tone(392, t, .01, .5, .2); tone(587.3, t + .12, .01, .7, .2); },
    reveal: function (t) { [523.3, 784, 1046.5].forEach(function (f, i) { tone(f, t + i * .03, .005, 1.4 - i * .3, .14 / (i + 1)); }); },
    chord: function (t) { [196, 246.9, 293.7, 392].forEach(function (f, i) { tone(f, t + i * .08, .6, 2.6, .12, i % 2 ? 'sine' : 'triangle'); }); } // the line comes home
  };
  function play(name) {
    if (!on || !stage() || stop === 10 || !SOUNDS[name]) return;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches && name === 'sweep') return;
    if (!ctx()) return;
    if (ac.state === 'suspended') ac.resume();
    try { SOUNDS[name](ac.currentTime + .01); } catch (e) { /* a sound must never break the talk */ }
  }
  PQ.sfx = {
    play: play,
    toggle: function () { on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) { /* ignore */ } return on; },
    on: function () { return on; }
  };
  function mount() {
    if (!PQ.bus) return;
    PQ.bus.on('sfx', function (d) { play(d && d.name); });
    PQ.bus.on('deck:enter', function (d) { stop = d ? d.n : -1; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})(window.PQ = window.PQ || {});
