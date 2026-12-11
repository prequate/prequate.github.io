// owner: B
// The notes window (/?notes, plan 4.1): the current and next stop, the spoken lines, the clock against the run sheet,
// the counts, and the cut to make if the talk runs late. A second window on the stage laptop. It talks to the stage
// window over BroadcastChannel('gavs') only, so it needs no network. Its buttons and arrow keys drive the stage.
(function (PQ) {
  if (!PQ.mode || PQ.mode.get() !== 'notes') { PQ.notes = {}; return; }

  var SL = (PQ.SLIDES || []).filter(function (s) { return !s.free_only; });
  var MOMENTS = PQ.MOMENTS || {};
  var session = PQ.mode.session;
  var chan = typeof BroadcastChannel === 'function' ? new BroadcastChannel('gavs') : null;
  var st = null, heard = 0;

  // Planned start of each stop, in minutes from stop 1 (the run sheet, section 3).
  var plan = [], acc = 0;
  SL.forEach(function (s, i) { plan[i] = acc; if (s.n >= 1) acc += Number(s.min) || 0; });

  function el(tag, cls, parent, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function mmss(ms) {
    var neg = ms < 0, s = Math.floor(Math.abs(ms) / 1000);
    return (neg ? '-' : '') + Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
  }
  function plain(html) { var d = document.createElement('div'); d.innerHTML = html; return d; }   // our own data.js text

  // ---------------------------------------------------------------- layout
  document.body.className = 'floor';
  var root = el('main', 'dk-notes', document.getElementById('ui') || document.body);
  root.setAttribute('aria-label', 'Presenter notes');
  var top = el('header', 'dk-nbar', root);
  var clock = el('span', 'dk-clock', top, '0:00');
  var pace = el('span', 'dk-pace', top, 'Clock starts at stop 1');
  var sPhones = el('span', 'dk-stat', top), sSigned = el('span', 'dk-stat', top), sLink = el('span', 'dk-stat', top);

  var now = el('section', 'dk-now', root);
  var head = el('div', 'dk-nhead', now);
  var nNum = el('b', '', head, '0'), nId = el('span', '', head), nPh = el('span', 'dk-phase', head, 'idle');
  var nWords = el('h1', 'dk-nwords', now);
  var nSay = el('ol', 'dk-say', now);
  var nCue = el('ul', 'dk-cue', now);
  var nPress = el('p', 'dk-stat', now);

  var next = el('aside', 'dk-next', root);
  el('h3', '', next, 'Next');
  var xHead = el('p', '', next), xWords = el('p', 'dk-nwords', next), xSay = el('p', '', next);
  var cut = el('div', 'dk-cut', next); cut.hidden = true;
  var actBox = el('p', '', next);

  var foot = el('footer', 'dk-nfoot', root);
  function btn(label, fn, cls) { var b = el('button', 'dk-btn ' + (cls || ''), foot, label); b.type = 'button'; b.addEventListener('click', fn); return b; }
  btn('Back', function () { cmd('back'); });
  btn('Next', function () { cmd('next'); }, 'is-go');
  var bBlack = btn('Black screen', function () { cmd('black'); });
  btn('Restart clock', function () { if (confirm('Restart the talk clock from now?')) cmd('clock'); });

  function cmd(what, n) { if (chan) chan.postMessage({ t: 'cmd', do: what, n: n, session: session }); }

  // ---------------------------------------------------------------- tokens in the spoken lines
  function tokens(line, s) {
    var t = st && (st.manual || st.tally), c = (st && st.counters) || {};
    var x = t && t.median != null ? Math.round(t.median) : null, y = t && t.guess_avg != null ? Math.round(t.guess_avg) : null;
    return String(line).replace(/\{([a-z0-9.+-]+)\}/gi, function (m, k) {
      if (k === 'x' && x != null) return x;
      if (k === 'y' && y != null) return y;
      if (k === '10-x' && x != null) return 10 - x;
      if (/^(joined|signed|shared)$/.test(k) && c[k] != null) return Number(c[k]).toLocaleString('en-IN');
      if (k.indexOf('done.') === 0 && c.done) return c.done[k.slice(5)] || 0;
      return m;
    });
  }

  function sayList(ol, s, reveal) {
    ol.textContent = '';
    var lines = (reveal && s.say_reveal && s.say_reveal.length ? s.say_reveal : s.say) || [];
    if (!lines.length) el('li', 'is-tag', ol, 'No spoken line. Let the slide work.');
    lines.forEach(function (l) {
      var li = el('li', /^\(|^Notes:|^With fewer|^If /.test(l) ? 'is-tag' : '', ol);
      li.textContent = tokens(l, s);   // spoken lines are ours, but tokens may carry numbers: text only
    });
  }

  function nextPress(s, ph) {
    var mid = s.moment && s.moment !== 'leak' ? s.moment : null;
    if (!mid) return 'Next press: stop ' + (s.n + 1) + '.';
    var k = MOMENTS[mid] ? MOMENTS[mid].kind : '';
    var rev = k !== 'tap' && k !== 'do';
    if (ph === 'idle') return 'Next press opens the ' + k + ' moment on every phone.';
    if (ph === 'open' && rev) return 'Next press reveals the result. M types a show of hands.';
    return 'Next press: stop ' + (s.n + 1) + '.';
  }

  // ---------------------------------------------------------------- paint
  function paint() {
    var n = st ? st.n : 0, s = SL[n] || SL[0], ph = st ? st.phase : 'idle';
    nNum.textContent = String(s.n);
    nId.textContent = s.id + ' · ' + s.job + ' · ' + s.link + (s.never_cut ? ' · never cut' : '');
    nPh.textContent = ph; nPh.setAttribute('data-phase', ph);
    nWords.innerHTML = plain(s.words).innerHTML;
    sayList(nSay, s, ph === 'reveal');
    nCue.textContent = '';
    (s.cue || []).forEach(function (c) { el('li', '', nCue, tokens(c, s)); });   // presenter notes (talk.js), not spoken
    nPress.textContent = nextPress(s, ph) + '  Planned start ' + mmss((plan[n] || 0) * 60000) + ', ' + (s.min || 0) + ' min'
      + (s.hold ? ', ' + s.hold + ' s held silent' : '') + '.';

    var x = SL[n + 1];
    if (x) {
      xHead.textContent = 'Stop ' + x.n + ' · ' + x.id + (x.moment ? ' · moment' : '') + (x.drop ? ' · drop lands' : '');
      xWords.innerHTML = plain(x.words).innerHTML;
      xSay.textContent = (x.say && x.say[0]) ? tokens(x.say[0], x) : '';
    } else { xHead.textContent = 'End of the talk.'; xWords.textContent = ''; xSay.textContent = ''; }

    var act = (PQ.ACTS || []).filter(function (a) { return a.id === s.act; })[0];
    actBox.textContent = act && act.to > act.from ? act.title + ': minute ' + act.from + ' to ' + act.to + ' of the run sheet.' : '';

    var c = (st && st.counters) || null;
    sPhones.innerHTML = ''; sSigned.innerHTML = '';
    if (c) {
      el('b', '', sPhones, Number(c.joined || 0).toLocaleString('en-IN')); sPhones.appendChild(document.createTextNode(' phones'));
      el('b', '', sSigned, Number(c.signed || 0).toLocaleString('en-IN')); sSigned.appendChild(document.createTextNode(' signed'));
    }
    var link = !st ? 'No stage window. Open /?stage on this laptop.'
      : !st.keyed ? 'Local deck (no host key)'
      : st.notDriving ? 'NOT DRIVING. Press H on the stage.'
      : st.online === false ? 'Driving. No network: phones step by hand. Use M.'
      : 'Driving the room' + (st.seq ? ' · seq ' + st.seq : '');
    sLink.textContent = link;
    if (!st || st.notDriving || st.online === false) sLink.setAttribute('data-bad', ''); else sLink.removeAttribute('data-bad');
    bBlack.textContent = st && st.black ? 'Screen is black. Show it' : 'Black screen';
    tickClock();
  }

  function tickClock() {
    var n = st ? st.n : 0;
    if (Date.now() - heard > 12000 && st) { st = null; paint(); return; }
    if (!st || !st.start) { clock.textContent = '0:00'; pace.textContent = 'Clock starts at stop 1'; pace.removeAttribute('data-pace'); cut.hidden = true; return; }
    var el_ = Date.now() - st.start;
    clock.textContent = mmss(el_);
    var diff = el_ / 60000 - (plan[n] || 0);   // minutes behind (+) or ahead (-) of where this stop should start
    var a = Math.abs(diff);
    var secs = Math.round(a * 60);
    pace.textContent = a < 0.5 ? 'On time' : Math.floor(secs / 60) + ':' + ('0' + secs % 60).slice(-2) + (diff > 0 ? ' behind' : ' ahead');
    pace.setAttribute('data-pace', a < 0.5 ? 'ok' : diff > 0 ? 'behind' : 'ahead');
    var c = diff >= 1 ? (PQ.CUTS || []).filter(function (x) {
      var s = SL.filter(function (y) { return y.id === x.id; })[0]; return s && s.n > n; })[0] : null;
    cut.hidden = !c;
    if (c) {
      cut.textContent = '';
      el('b', '', cut, 'Cut next: ');
      var s = SL.filter(function (y) { return y.id === c.id; })[0];
      cut.appendChild(document.createTextNode('stop ' + s.n + ' (' + c.id + '). ' + c.how));
    }
  }

  // ---------------------------------------------------------------- input
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key;
    if (/^(ArrowRight|ArrowDown|PageDown| )$/.test(k)) { e.preventDefault(); cmd('next'); }
    else if (/^(ArrowLeft|ArrowUp|PageUp)$/.test(k)) { e.preventDefault(); cmd('back'); }
    else if (k === 'b' || k === 'B') cmd('black');
  });

  if (chan) {
    chan.onmessage = function (e) {
      var m = e.data || {};
      if (m.t !== 'state' || (m.session && m.session !== session)) return;
      st = m; heard = Date.now(); paint();
    };
    chan.postMessage({ t: 'hello', session: session });
  }
  setInterval(tickClock, 1000);
  paint();
  document.title = 'Notes · ' + document.title;
  PQ.notes = { state: function () { return st; } };
})(window.PQ = window.PQ || {});
