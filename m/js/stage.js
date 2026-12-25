// owner: B
// Stage mode (plan 4.2): the host key, the driver seat, moments (open, reveal, next), the stage-only keys and chrome,
// and the BroadcastChannel('gavs') that feeds the notes window. Without a host key it is a plain local deck:
// rehearsal, and the fallback when the network is gone. Nothing here ever waits on the network.
//
// Server calls go through PQ.net.rpc(name, args) (E). Args use the SQL parameter names (p_session, p_key ...).
// The stage itself owns the push (gavs_stage_set) and the host polls (gavs_host_tally once a second while a moment is
// open, gavs_host_counters every 2 s on 'live' stops, every 10 s elsewhere), because only this window holds the key.
// It emits stage:push, stage:driving, moment:open, moment:reveal, moment:close, moment:tally and counters on the bus.
// The desk reaches the stage only through the server: gavs_session_set(p_frozen) puts {manual: {moment: results},
// thin: true, ...} into the counters, which this window reads on its next poll.
(function (PQ) {
  // A show of hands as results, the same shape as gavs__tally plus manual: true, so bars read both alike.
  // Three bands for a predict moment: the presenter asks them by hand (4.4). Used by the M key and the desk.
  function bands(spec) {
    var lo = spec.min || 0, hi = spec.max == null ? 10 : spec.max, nb = spec.bins || 10, out = [];
    for (var b = 0; b < 3; b++) {
      var i0 = Math.floor(b * nb / 3), i1 = Math.floor((b + 1) * nb / 3) - 1;
      var w = (hi - lo + 1) / nb, a = Math.round(lo + i0 * w), z = Math.min(hi, Math.round(lo + (i1 + 1) * w) - 1);
      out.push({ label: a + ' to ' + z, mid: Math.floor((i0 + i1) / 2) });
    }
    return out;
  }
  function manualResults(k, spec, v) {
    var n = v.reduce(function (a, b) { return a + b; }, 0);
    var r = { ok: true, kind: k, n: n, manual: true };
    if (k === 'vote' || k === 'pick') r.counts = v;
    else if (k === 'predict') {
      var nb = spec.bins || 10, lo = spec.min || 0, hi = spec.max == null ? 10 : spec.max, w = (hi - lo + 1) / nb;
      var bins = []; for (var i = 0; i < nb; i++) bins.push(0);
      bands(spec).forEach(function (b, j) { bins[b.mid] += v[j]; });
      var half = n / 2, run = 0, med = null;
      for (var j = 0; j < nb; j++) { run += bins[j]; if (run >= half && med === null) med = Math.round(lo + (j + 0.5) * w - 0.5); }   // the middle whole number of bin j
      r.bins = bins; r.median = med; r.guess_avg = null;
    }
    return r;
  }

  PQ.hands = { bands: bands, results: manualResults };

  if (!PQ.mode || PQ.mode.get() !== 'stage' || !PQ.deck || !PQ.deck.slides.length) { PQ.stage = {}; return; }

  var bus = PQ.bus, deck = PQ.deck, slides = deck.slides, MOMENTS = PQ.MOMENTS || {};
  var session = PQ.mode.session;
  var KEY = 'gavs.host.' + session;
  var me = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
  var ui = document.getElementById('ui');
  var chan = typeof BroadcastChannel === 'function' ? new BroadcastChannel('gavs') : null;

  var S = { key: null, driving: false, notDriving: false, online: null, seq: null, phase: 'idle', counters: null,
            tally: null, manual: {}, start: null, live: null };
  try { S.key = sessionStorage.getItem(KEY); S.start = +sessionStorage.getItem('gavs.deck.start') || null; } catch (e) {}

  // ---------------------------------------------------------------- small helpers
  function el(tag, cls, parent, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function cur() { return slides[deck.at]; }
  function moment(s) { return s && s.moment && s.moment !== 'leak' ? s.moment : null; }   // leak taps are open all the time
  function kind(mid) { return MOMENTS[mid] ? MOMENTS[mid].kind : null; }
  function hasReveal(mid) { var k = kind(mid); return !!k && k !== 'tap' && k !== 'do'; }

  // Any rpc: resolves to the function's JSON, rejects with no network, no backend (stub), or an HTTP error.
  function rpc(name, args) {
    if (!PQ.net || typeof PQ.net.rpc !== 'function') return Promise.reject(new Error('no net'));
    var p;
    try { p = PQ.net.rpc(name, args); } catch (e) { return Promise.reject(e); }
    return Promise.resolve(p).then(function (r) {
      if (r === undefined) throw new Error('no backend');
      if (r && typeof r === 'object' && 'error' in r && 'data' in r) { if (r.error) throw r.error; return r.data; }
      return r;
    });
  }
  function host(args) { args.p_session = session; args.p_key = S.key; return args; }
  function setNet(on) {
    S.online = on;
    dot.setAttribute('data-net', !S.key ? 'local' : on ? 'live' : 'off');
    tell();
  }

  // ---------------------------------------------------------------- chrome
  var num = el('p', 'dk-num', ui); num.setAttribute('aria-hidden', 'true');
  var numT = el('span', '', num), dot = el('i', 'dk-netdot', num);
  dot.setAttribute('data-net', 'local');
  var phones = el('p', 'dk-phones', ui); phones.hidden = true;
  var bar = el('button', 'dk-drive', ui); bar.type = 'button'; bar.hidden = true;
  el('b', '', bar, 'Not driving');
  el('span', '', bar, 'Another window has the room. Click here, or press H, to take the seat back.');
  bar.addEventListener('click', function () { claim(); });

  function paintPhones() {
    var c = S.counters;
    if (!c || c.joined == null) { phones.hidden = true; return; }
    phones.hidden = false;
    phones.textContent = '';
    el('b', '', phones, Number(c.joined).toLocaleString('en-IN'));
    phones.appendChild(document.createTextNode(Number(c.joined) === 1 ? ' phone here' : ' phones here'));
  }
  function paintNum() { numT.textContent = String(deck.at); }

  // Drop strip: "Drop 3 is in your tray." for one second, on the stops where a drop lands (4.5).
  function strip(s) {
    var d = (PQ.DROPS || []).filter(function (x) { return x.at === s.id && x.dot && !x.on; })[0];
    if (!d) return;
    var e = el('p', 'dk-strip', ui, 'Drop ' + d.dot + ' is in your tray.');
    setTimeout(function () { e.remove(); }, 1700);
  }

  // ---------------------------------------------------------------- the push (fire and forget; only the newest is sent)
  var sending = false, pending = null, retryT = null;
  function push(results) {
    var s = cur(), mid = moment(s);
    var row = { slide: s.id, moment: S.phase === 'idle' ? null : mid, phase: S.phase, results: results || null };
    bus.emit('stage:push', row);
    tell();
    if (!S.key) return;
    pending = row;
    if (!sending) flush();
  }
  function flush() {
    var row = pending; pending = null;
    if (!row || !S.key) return;
    sending = true;
    clearTimeout(retryT); retryT = null;
    rpc('gavs_stage_set', host({ p_driver: me, p_slide: row.slide, p_moment: row.moment, p_phase: row.phase, p_results: row.results }))
      .then(function (r) {
        setNet(true);
        if (!r || r.ok === false) { keyRefused(); return; }
        if (r.driving === false) driving(false); else { driving(true); S.seq = r.seq; }
      }, function () {
        setNet(false);
        if (!pending) pending = row;   // keep only the newest, and try again
        retryT = setTimeout(flush, 3000);
      })
      .then(function () { sending = false; if (pending && !retryT) flush(); });
  }

  function driving(on) {
    S.driving = on; S.notDriving = !on;
    bar.hidden = on;
    document.documentElement.toggleAttribute('data-notdriving', !on);
    bus.emit('stage:driving', { driving: on });
    tell();
  }
  function keyRefused() {
    S.key = null; S.driving = false;
    try { sessionStorage.removeItem(KEY); } catch (e) {}
    setNet(S.online);
    keyBox('That key was not accepted. Check it and try again.');
  }

  // The driver seat: the newest claim wins (gavs_drive). Other stage windows on this laptop hear it at once.
  function claim() {
    if (!S.key) { keyBox(); return; }
    rpc('gavs_drive', host({ p_driver: me })).then(function (r) {
      setNet(true);
      if (!r || r.ok === false) { keyRefused(); return; }
      driving(true);
      if (chan) chan.postMessage({ t: 'drive', id: me, session: session });
      push(S.phase === 'reveal' ? S.manual[moment(cur())] || null : null);
      poll(true);
    }, function () { setNet(false); setTimeout(function () { if (S.key && !S.driving) claim(); }, 5000); });
  }

  // ---------------------------------------------------------------- moments: open, reveal, then next (4.2)
  deck.guard(function (d) {
    var s = cur(), mid = moment(s);
    if (!mid) return false;
    if (d > 0) {
      if (S.phase === 'idle') { phase('open'); return true; }
      if (S.phase === 'open' && hasReveal(mid)) { reveal(); return true; }
      return false;
    }
    if (S.phase === 'reveal') { phase('open'); return true; }
    if (S.phase === 'open') { phase('idle'); return true; }
    return false;
  });

  function phase(p) {
    var mid = moment(cur());
    var was = S.phase;
    S.phase = p;
    document.documentElement.setAttribute('data-phase', p);
    if (p === 'open') { S.tally = null; bus.emit('moment:open', { id: mid }); }
    if (p === 'idle' && was !== 'idle') bus.emit('moment:close', { id: mid });
    push(null);
    poll(true);
  }

  function reveal(manual) {
    var mid = moment(cur());
    var typed = manual || S.manual[mid] || deskManual(mid);
    S.phase = 'reveal';
    document.documentElement.setAttribute('data-phase', 'reveal');
    push(typed || null);
    if (typed) { bus.emit('moment:reveal', { id: mid, results: typed }); tell(); return; }
    // The server counts at reveal; fetch the same total for this screen. Offline: the last tally seen, or none.
    var shown = false;
    var fall = setTimeout(function () { if (!shown) { shown = true; bus.emit('moment:reveal', { id: mid, results: S.tally }); tell(); } }, 1500);
    if (!S.key) { clearTimeout(fall); shown = true; bus.emit('moment:reveal', { id: mid, results: S.tally }); tell(); return; }
    rpc('gavs_host_tally', host({ p_moment: mid })).then(function (t) {
      setNet(true);
      if (shown || !t || t.ok === false) return;
      clearTimeout(fall); shown = true; S.tally = t;
      bus.emit('moment:reveal', { id: mid, results: t }); tell();
    }, function () { setNet(false); });
  }
  function deskManual(mid) { var m = S.counters && S.counters.manual; return m && m[mid] ? Object.assign({ manual: true }, m[mid]) : null; }

  // ---------------------------------------------------------------- host polls
  var tick = 0, inTally = false, inCount = false, lastDesk = '';
  function poll(now) {
    if (!S.key) return;
    var s = cur(), mid = moment(s);
    if (mid && S.phase === 'open' && !inTally) {
      inTally = true;
      rpc('gavs_host_tally', host({ p_moment: mid })).then(function (t) {
        setNet(true);
        if (t && t.ok !== false && moment(cur()) === mid) { S.tally = t; bus.emit('moment:tally', { id: mid, tally: t }); }
      }, function () { setNet(false); }).then(function () { inTally = false; });
    }
    var every = (s.live && s.live.length) || S.phase !== 'idle' ? 2 : 10;   // a moment in play: a desk count shows within 2 s
    if ((now || tick % every === 0) && !inCount) {
      inCount = true;
      rpc('gavs_host_counters', host({})).then(function (c) {
        setNet(true);
        if (!c || c.ok === false) return;
        S.counters = c;
        paintPhones();
        bus.emit('counters', c);
        // A show of hands typed at the desk while this moment is revealed: show it now.
        var m = moment(cur()), dm = m && deskManual(m), sig = dm ? JSON.stringify(dm) : '';
        if (dm && S.phase === 'reveal' && sig !== lastDesk) { lastDesk = sig; reveal(dm); }
        tell();
      }, function () { setNet(false); }).then(function () { inCount = false; });
    }
  }
  setInterval(function () { tick++; poll(false); }, 1000);
  // The tally for {top} at stop 39 is read once on arrival, from the words moment at stop 13.
  function prefetch(s) {
    if (!S.key || !/\{top\}/.test(s.words)) return;
    rpc('gavs_host_tally', host({ p_moment: 'rules-word' })).then(function (t) {
      if (t && t.ok !== false) bus.emit('moment:tally', { id: 'rules-word', tally: t });
    }, function () {});
  }

  // ---------------------------------------------------------------- every change of stop
  bus.on('deck:enter', function (d) {
    var s = slides[d.n];
    S.phase = 'idle'; S.tally = null; lastDesk = '';
    paintNum();
    if (d.n >= 1 && !S.start) { S.start = Date.now(); try { sessionStorage.setItem('gavs.deck.start', String(S.start)); } catch (e) {} }
    if (S.live && !S.live.closed && s.id !== 'build-live') { try { S.live.close(); } catch (e) {} S.live = null; }
    if (d.via !== 'jump' || d.n) strip(s);
    push(null);
    prefetch(s);
    poll(true);
  });

  // ---------------------------------------------------------------- the notes window (no network needed)
  function tell() {
    if (!chan) return;
    var s = cur();
    chan.postMessage({ t: 'state', session: session, n: deck.at, id: s.id, phase: S.phase, moment: moment(s),
      keyed: !!S.key, driving: S.driving, notDriving: !!S.key && S.notDriving, online: S.online, seq: S.seq,
      start: S.start, counters: S.counters, tally: S.tally, manual: S.manual[moment(s)] || null, black: !black.hidden });
  }
  if (chan) chan.onmessage = function (e) {
    var m = e.data || {};
    if (m.session && m.session !== session) return;
    if (m.t === 'drive' && m.id !== me && S.key) driving(false);
    if (m.t === 'hello') tell();
    if (m.t === 'cmd') {
      if (m.do === 'next') { deck.finish(); deck.go(1, 'key'); }
      else if (m.do === 'back') { deck.finish(); deck.go(-1, 'key'); }
      else if (m.do === 'go' && m.n != null) deck.show(+m.n, 'jump');
      else if (m.do === 'clock') { S.start = Date.now(); try { sessionStorage.setItem('gavs.deck.start', String(S.start)); } catch (er) {} tell(); }
      else if (m.do === 'black') toggleBlack();
    }
  };
  setInterval(tell, 5000);

  // ---------------------------------------------------------------- overlays
  var black = el('div', 'dk-black', ui); black.hidden = true;
  function toggleBlack() { black.hidden = !black.hidden; tell(); }

  var qr = null;
  function toggleQR() {
    if (qr) { qr.remove(); qr = null; return; }
    qr = el('div', 'dk-qr', ui);
    var fig = el('figure', '', qr), img = el('img', '', fig);
    img.alt = 'QR code to join'; img.src = '/m/img/qr-join.svg';
    img.onerror = function () { img.remove(); };
    var base = String((PQ.META && PQ.META.base) || '');
    var short = /^https?:\/\/[^<]+$/.test(base) ? base.replace(/^https?:\/\//, '') + '/join' : location.host + '/join';
    var cap = el('figcaption', '', fig, short);
    el('span', '', cap, 'Scan, or type the address. Place your dot.');
    qr.addEventListener('click', toggleQR);
  }

  var dlg = null;
  function closeDlg() { if (dlg) { dlg.remove(); dlg = null; } }
  function dialog(title, intro) {
    closeDlg();
    dlg = el('div', 'dk-dlg', ui);
    var f = el('form', '', dlg);
    f.setAttribute('autocomplete', 'off');
    el('h2', '', f, title);
    if (intro) el('p', '', f, intro);
    document.body.classList.add('dk-pointer');
    return f;
  }
  function buttons(f, ok) {
    var msg = el('p', 'dk-msg', f); msg.setAttribute('role', 'status');
    var row = el('div', 'dk-row', f);
    var c = el('button', 'dk-btn', row, 'Cancel'); c.type = 'button';
    c.addEventListener('click', function () { closeDlg(); document.body.classList.remove('dk-pointer'); });
    var b = el('button', 'dk-btn is-go', row, ok); b.type = 'submit';
    return msg;
  }

  // H: the host key. A password field, so the key never shows. Kept in sessionStorage only.
  function keyBox(err) {
    var f = dialog('Host key', S.key ? 'This window has a key. Press Use it to take the driver seat, or paste a new key.'
      : 'Paste the host key for "' + session + '". Do this with the screen black (B).');
    var lab = el('label', '', f, 'Key');
    var inp = el('input', 'dk-in', lab);
    inp.type = 'password'; inp.name = 'hostkey'; inp.autocomplete = 'off'; inp.spellcheck = false;
    inp.setAttribute('autocapitalize', 'off');
    var msg = buttons(f, S.key ? 'Use it' : 'Save key');
    if (err) { msg.textContent = err; msg.setAttribute('data-bad', ''); }
    setTimeout(function () { inp.focus(); }, 0);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var k = inp.value.trim();
      if (!k && S.key) { closeDlg(); claim(); return; }
      if (!k) { msg.textContent = 'Paste the key first.'; msg.setAttribute('data-bad', ''); return; }
      msg.removeAttribute('data-bad'); msg.textContent = 'Checking.';
      rpc('gavs_host_check', { p_session: session, p_key: k }).then(function (ok) {
        setNet(true);
        if (ok === true || (ok && ok.ok !== false && ok !== false && typeof ok === 'object')) { save(k); return; }
        msg.textContent = 'That key was not accepted for "' + session + '".'; msg.setAttribute('data-bad', '');
      }, function () {
        save(k);   // no network: keep it, and claim the seat when the network is back
        setNet(false);
      });
    });
    function save(k) {
      S.key = k;
      try { sessionStorage.setItem(KEY, k); } catch (e) {}
      closeDlg(); document.body.classList.remove('dk-pointer');
      claim();
    }
  }

  // M: a show of hands for the current moment. Totals only; marked manual (4.4, 5.4).
  function handsBox() {
    var mid = moment(cur());
    if (!mid) { flash('No moment on this stop.'); return; }
    var m = MOMENTS[mid], k = m.kind, spec = m.spec || {};
    var f = dialog('Show of hands', m.q);
    var fields = [];
    function box(label) {
      var lab = el('label', '', grid, label), inp = el('input', 'dk-in', lab);
      inp.type = 'number'; inp.min = '0'; inp.max = '5000'; inp.inputMode = 'numeric'; inp.value = '';
      fields.push(inp); return inp;
    }
    var grid = el('div', 'dk-grid', f);
    var labels;
    if (k === 'vote' || k === 'pick') labels = (m.options || []).map(function (o) { return o.label; });
    else if (k === 'predict') labels = bands(spec).map(function (b) { return b.label; });
    else labels = ['Hands up'];
    labels.forEach(box);
    var msg = buttons(f, 'Show it');
    setTimeout(function () { fields[0].focus(); }, 0);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = fields.map(function (i) { return Math.max(0, Math.min(5000, parseInt(i.value, 10) || 0)); });
      if (!v.some(Boolean)) { msg.textContent = 'Type at least one count.'; msg.setAttribute('data-bad', ''); return; }
      var r = manualResults(k, spec, v);
      S.manual[mid] = r;
      closeDlg(); document.body.classList.remove('dk-pointer');
      if (hasReveal(mid)) reveal(r);
      else { if (S.phase === 'idle') phase('open'); bus.emit('moment:tally', { id: mid, tally: r }); S.tally = r; push(null); }
      tell();
    });
  }
  // Number then Enter: jump to that stop.
  var jump = '', jumpEl = null, jumpT = null;
  function jumpKey(d) {
    jump = (jump + d).slice(-2);
    if (!jumpEl) jumpEl = el('p', 'dk-jump', ui);
    jumpEl.textContent = jump;
    el('small', '', jumpEl, 'Enter to go');
    clearTimeout(jumpT); jumpT = setTimeout(clearJump, 3000);
  }
  function clearJump() { jump = ''; if (jumpEl) { jumpEl.remove(); jumpEl = null; } }

  function flash(t) { var e = el('p', 'dk-strip', ui, t); setTimeout(function () { e.remove(); }, 1700); }

  // L at stop 40: the live AI in a second window. Esc or the next press here closes it.
  function liveAI() {
    if (cur().id !== 'build-live') { flash('L works on stop 40 only.'); return; }
    var url = (PQ.META && /^https:\/\//.test(PQ.META.liveAI || '')) ? PQ.META.liveAI : 'https://claude.ai/new';   // [OWNER TO CONFIRM which AI goes live]
    S.live = window.open(url, 'gavs-live', 'popup,width=1440,height=900');
  }

  function fullscreen() {
    if (document.fullscreenElement) document.exitFullscreen && document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {});
  }

  // ---------------------------------------------------------------- keys (capture: runs before the deck's own keys)
  window.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key, t = e.target;
    if (dlg) { if (k === 'Escape') { e.preventDefault(); closeDlg(); document.body.classList.remove('dk-pointer'); } return; }
    if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    // The live AI window is open: Esc or the next press closes it and returns to the deck.
    if (S.live && !S.live.closed && /^(Escape|ArrowRight|ArrowDown|PageDown| |ArrowLeft|ArrowUp|PageUp)$/.test(k)) {
      e.preventDefault(); try { S.live.close(); } catch (er) {} S.live = null; window.focus(); return;
    }
    if (/^[0-9]$/.test(k)) { e.preventDefault(); jumpKey(k); return; }
    if (k === 'Enter' && jump) { e.preventDefault(); var n = +jump; clearJump(); deck.show(n, 'jump'); return; }
    if (k === 'Backspace' && jump) { e.preventDefault(); jump = jump.slice(0, -1); if (!jump) clearJump(); else jumpKey(''); return; }
    if (k === 'Escape') {
      if (jump) clearJump(); else if (qr) toggleQR(); else if (!black.hidden) toggleBlack();
      else if (S.live && !S.live.closed) { try { S.live.close(); } catch (er) {} }
      return;
    }
    var u = k.length === 1 ? k.toUpperCase() : '';
    var act = { Q: toggleQR, M: handsBox, L: liveAI, W: function () { deck.play(); }, B: toggleBlack, F: fullscreen,
      H: function () { if (S.key && S.notDriving) claim(); else keyBox(); },
      N: function () { window.open(PQ.mode.url('notes'), 'gavs-notes', 'popup,width=1280,height=800'); },
      S: function () { if (PQ.sfx && typeof PQ.sfx.toggle === 'function') PQ.sfx.toggle(); } }[u];
    if (act) { e.preventDefault(); act(); }
  }, true);
  document.addEventListener('mousemove', function () {
    document.body.classList.add('dk-pointer');
    clearTimeout(document.body._dkT);
    document.body._dkT = setTimeout(function () { if (!dlg) document.body.classList.remove('dk-pointer'); }, 2500);
  }, { passive: true });

  // ---------------------------------------------------------------- start
  paintNum();
  setNet(null);
  if (S.key) claim();   // a reload mid-talk takes the seat back and re-sends this stop, so phones keep following
  else push(null);

  PQ.stage = {
    state: function () { return { key: !!S.key, driving: S.driving, phase: S.phase, online: S.online, seq: S.seq, counters: S.counters }; },
    claim: claim,
    hands: handsBox
  };
})(window.PQ = window.PQ || {});
