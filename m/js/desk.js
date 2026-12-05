// owner: B
// The desk (/?desk, plan 4.1, 4.11, 5.4): one helper on a second laptop or tablet.
// Health (signed and verified side by side), typed words to release, show-of-hands counts, the three kill switches
// and the thin-lattice switch, session state and Snapshot, paper sign-ups (saved here first, never lost) and PACK verify.
// Needs the host key (sessionStorage only). Attendee text is set with textContent only (7.3).
// The desk cannot drive the stage. What the stage must see goes into the session's frozen counters
// (gavs_session_set p_frozen): {manual: {moment: results}, thin: true, done: {...}, joined: n ...}. The stage reads
// them on its next counters poll. gavs_session_set replaces the whole frozen object, so this desk keeps its copy.
(function (PQ) {
  if (!PQ.mode || PQ.mode.get() !== 'desk') { PQ.desk = {}; return; }

  var session = PQ.mode.session;
  var KEY = 'gavs.host.' + session;
  var MOMENTS = PQ.MOMENTS || {};
  var key = null;
  try { key = sessionStorage.getItem(KEY); } catch (e) {}
  var store = PQ.store || { get: function () { return null; }, set: function () {} };
  var frozen = store.get('desk.frozen') || {};
  var counters = null;

  function el(tag, cls, parent, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
  }
  function rpc(name, args) {
    if (!PQ.net || typeof PQ.net.rpc !== 'function') return Promise.reject(new Error('no net'));
    var p; try { p = PQ.net.rpc(name, args); } catch (e) { return Promise.reject(e); }
    return Promise.resolve(p).then(function (r) {
      if (r === undefined) throw new Error('no backend');
      if (r && typeof r === 'object' && 'error' in r && 'data' in r) { if (r.error) throw r.error; return r.data; }
      return r;
    });
  }
  function host(a) { a.p_session = session; a.p_key = key; return a; }
  function say(msg, text, bad) { msg.textContent = text; if (bad) msg.setAttribute('data-bad', ''); else msg.removeAttribute('data-bad'); }
  function btn(parent, label, fn, cls) { var b = el('button', 'dk-btn ' + (cls || ''), parent, label); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function field(parent, label, type, attrs) {
    var l = el('label', '', parent, label), i = el('input', 'dk-in', l);
    i.type = type || 'text';
    for (var k in (attrs || {})) i.setAttribute(k, attrs[k]);
    return i;
  }

  document.body.className = 'page';
  var root = el('main', 'dk-desk', document.getElementById('ui') || document.body);
  document.title = 'Desk · ' + document.title;

  var head = el('header', 'dk-dhead', root);
  var h1 = el('h1', '', head, 'Desk'); el('span', '', h1, session);
  var pill = el('span', 'dk-pill', head, 'Not connected');

  var setNet = function (on) {
    pill.setAttribute('data-net', on ? 'live' : 'off');
    pill.textContent = on ? 'Connected' : 'No network. Paper sign-ups are saved here.';
  };

  if (!key) { keyForm(); return finish(); }
  build();
  return finish();

  function finish() { PQ.desk = { refresh: function () {} }; }

  // ---------------------------------------------------------------- the host key
  function keyForm(err) {
    var f = el('form', 'dk-key', root);
    el('p', '', f, 'Paste the host key for "' + session + '". It stays in this tab only.');
    var i = field(f, 'Host key', 'password', { autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
    var msg = el('p', 'dk-msg', f); msg.setAttribute('role', 'status');
    if (err) say(msg, err, true);
    var b = el('button', 'dk-btn is-go', f, 'Open the desk'); b.type = 'submit';
    setTimeout(function () { i.focus(); }, 0);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var k = i.value.trim();
      if (!k) { say(msg, 'Paste the key first.', true); return; }
      say(msg, 'Checking.');
      rpc('gavs_host_check', { p_session: session, p_key: k }).then(function (ok) {
        setNet(true);
        if (ok !== true) { say(msg, 'That key was not accepted for "' + session + '".', true); return; }
        key = k; try { sessionStorage.setItem(KEY, k); } catch (er) {}
        f.remove(); build();
      }, function () { setNet(false); say(msg, 'No network. The key cannot be checked yet. Try again when connected.', true); });
    });
  }

  // ---------------------------------------------------------------- the desk
  function build() {
    // Health. Signed and verified side by side, so helpers push PACK while the gap is large (4.6).
    var hl = el('dl', 'dk-health', root);
    var H = {};
    [['joined', 'Phones joined'], ['seen_3min', 'Seen in 3 min'], ['answers_1min', 'Answers, last minute'], ['signed', 'Pledged'],
     ['verified', 'Verified (PACK)'], ['paper', 'Paper'], ['words_waiting', 'Words waiting'], ['stage', 'Stage']].forEach(function (r) {
      var d = el('div', r[0] === 'stage' ? 'is-wide' : '', hl); el('dt', '', d, r[1]); H[r[0]] = el('dd', '', d, '·'); H[r[0] + '_box'] = d;
    });
    var grid = el('div', 'dk-dgrid', root);

    function health() {
      rpc('gavs_health', host({})).then(function (h) {
        setNet(true);
        if (!h || h.ok === false) { keyLost(); return; }
        ['joined', 'seen_3min', 'answers_1min', 'signed', 'verified', 'paper', 'words_waiting'].forEach(function (k) {
          H[k].textContent = Number(h[k] || 0).toLocaleString('en-IN');
        });
        if (h.words_waiting > 0) H.words_waiting_box.setAttribute('data-bad', ''); else H.words_waiting_box.removeAttribute('data-bad');
      }, function () { setNet(false); });
      rpc('gavs_host_counters', host({})).then(function (c) { if (c && c.ok !== false) counters = c; }, function () {});
    }
    PQ.bus.on('stage:state', function (r) {
      if (!r) return;
      H.stage.textContent = r.slide_id + (r.phase && r.phase !== 'idle' ? ' · ' + r.phase : '');
    });
    function stageRow() {   // the public row phones read; the same GET they use (E's PQ.net.stage when it returns one)
      var p = PQ.net && typeof PQ.net.stage === 'function' ? PQ.net.stage() : null;
      if (p && typeof p.then === 'function') p.then(function (r) { if (r && r.slide_id) PQ.bus.emit('stage:state', r); }, function () {});
      else if (p && p.slide_id) H.stage.textContent = p.slide_id + (p.phase && p.phase !== 'idle' ? ' · ' + p.phase : '');
    }
    function keyLost() {
      key = null; try { sessionStorage.removeItem(KEY); } catch (e) {}
      root.textContent = ''; root.appendChild(head); keyForm('The key was refused. Paste it again.');
    }

    // ---- Words: typed words stay hidden until a person releases them (5.4)
    var pw = el('section', 'dk-panel', grid);
    var hw = el('h2', '', pw, 'Typed words'); el('small', '', hw, 'stop 13');
    el('p', '', pw, 'Release a word only if it is fit for the big screen. Chips need no release.');
    var wl = el('ul', 'dk-words-list', pw);
    var wmsg = el('p', 'dk-msg', pw);
    var wordSig = '';
    function words() {
      rpc('gavs_words_list', host({ p_moment: 'rules-word' })).then(function (r) {
        if (!r || r.ok === false) return;
        var list = r.words || [], sig = JSON.stringify(list);
        if (sig === wordSig) return;
        wordSig = sig;
        wl.textContent = '';
        if (!list.length) { say(wmsg, 'No typed words yet.'); return; }
        say(wmsg, list.filter(function (w) { return !w.shown; }).length + ' waiting.');
        list.slice().sort(function (a, b) { return (a.shown - b.shown) || (a.id - b.id); }).forEach(function (w) {
          var li = el('li', '', wl);
          if (w.shown) li.setAttribute('data-shown', '');
          el('span', '', li, w.t);   // attendee text: textContent only
          btn(li, w.shown ? 'Hide' : 'Show', function () {
            rpc('gavs_word_show', host({ p_id: w.id, p_shown: !w.shown })).then(function () { wordSig = ''; words(); },
              function () { say(wmsg, 'No network. Try again.', true); });
          }, w.shown ? '' : 'is-go');
        });
      }, function () {});
    }

    // ---- Show of hands, typed here. Reaches the stage through the frozen counters.
    var ph = el('section', 'dk-panel', grid);
    var hh = el('h2', '', ph, 'Show of hands'); el('small', '', hh, 'marked manual');
    el('p', '', ph, 'When phones are down. Type the counts. The stage shows them at the reveal, or at once if already revealed.');
    var sel = el('select', 'dk-in', el('label', '', ph, 'Moment'));
    Object.keys(MOMENTS).filter(function (m) { return m !== 'leak'; }).forEach(function (m) {
      var s = (PQ.SLIDES || []).filter(function (x) { return x.moment === m; })[0];
      var o = el('option', '', sel, (s ? s.n + '. ' : '') + MOMENTS[m].q); o.value = m;
    });
    var hg = el('div', 'dk-grid', ph), hin = [];
    var hmsg = el('p', 'dk-msg', ph);
    var hr = el('div', 'dk-row', ph);
    function handFields() {
      hg.textContent = ''; hin = [];
      var m = MOMENTS[sel.value], k = m.kind, labels;
      if (k === 'vote' || k === 'pick') labels = (m.options || []).map(function (o) { return o.label; });
      else if (k === 'predict') labels = PQ.hands.bands(m.spec || {}).map(function (b) { return b.label; });
      else labels = [k === 'do' ? 'Done (hands up)' : 'Hands up'];
      labels.forEach(function (l) { hin.push(field(hg, l, 'number', { min: '0', max: '5000', inputmode: 'numeric' })); });
      var have = frozen.manual && frozen.manual[sel.value];
      say(hmsg, have ? 'Sent: ' + have.n + ' hands.' : '');
    }
    sel.addEventListener('change', handFields);
    btn(hr, 'Clear', function () {
      if (frozen.manual) delete frozen.manual[sel.value];
      if (frozen.done) delete frozen.done[sel.value];
      saveFrozen(hmsg, 'Cleared.');
      handFields();
    });
    btn(hr, 'Send to the stage', function () {
      var v = hin.map(function (i) { return Math.max(0, Math.min(5000, parseInt(i.value, 10) || 0)); });
      if (!v.some(Boolean)) { say(hmsg, 'Type at least one count.', true); return; }
      var m = MOMENTS[sel.value], r = PQ.hands.results(m.kind, m.spec || {}, v);
      frozen.manual = frozen.manual || {};
      frozen.manual[sel.value] = r;
      if (m.kind === 'do' || m.kind === 'tap') {   // the do counters on screen ({done.sales-send}) come from counters.done
        frozen.done = Object.assign({}, (counters && counters.done) || {}, frozen.done || {});
        frozen.done[sel.value] = r.n;
      }
      saveFrozen(hmsg, 'Sent: ' + r.n + ' hands. The stage shows it within 2 seconds.');
    }, 'is-go');
    handFields();

    // ---- The three kill switches, and the thin lattice (5.4, 4.7)
    var pk = el('section', 'dk-panel', grid);
    el('h2', '', pk, 'Switches');
    var kmsg = el('p', 'dk-msg', pk);
    var lockRow = el('div', 'dk-switch', pk), lockLbl = el('span', '', lockRow, 'Joins: open');
    btn(lockRow, 'Lock joins', function () {
      var on = !store.get('desk.locked');
      sessionSet({ p_joins_locked: on }, kmsg, function (r) {
        store.set('desk.locked', !!r.joins_locked); paintLock();
        say(kmsg, r.joins_locked ? 'Joins locked. New phones work but are not counted, and sign on paper.' : 'Joins open.');
      });
    });
    function paintLock() {
      var on = !!store.get('desk.locked');
      lockLbl.textContent = on ? 'Joins: locked' : 'Joins: open';
      lockRow.lastChild.textContent = on ? 'Open joins' : 'Lock joins';
    }
    paintLock();

    var maxRow = el('div', 'dk-row', pk);
    var maxIn = field(maxRow, 'Count only dots up to', 'number', { min: '1', max: '5000', inputmode: 'numeric' });
    if (store.get('desk.maxdot')) maxIn.value = store.get('desk.maxdot');
    btn(maxRow, 'Set', function () {
      var n = parseInt(maxIn.value, 10);
      if (!(n >= 1)) { say(kmsg, 'Type the dot count seen when the doors closed.', true); return; }
      sessionSet({ p_max_dot: n }, kmsg, function () { store.set('desk.maxdot', n); say(kmsg, 'Counting dots 1 to ' + n + ' only.'); });
    });
    btn(maxRow, 'Count all', function () {
      sessionSet({ p_clear_max_dot: true }, kmsg, function () { store.set('desk.maxdot', null); maxIn.value = ''; say(kmsg, 'Counting every dot.'); });
    });

    var frRow = el('div', 'dk-row', pk);
    var frSel = el('select', 'dk-in', el('label', '', frRow, 'Freeze'));
    [['leak', "The hall's number (₹)"], ['joined', 'Phones'], ['signed', 'Pledged'], ['shared', 'Shared']].forEach(function (o) {
      var op = el('option', '', frSel, o[1]); op.value = o[0];
    });
    var frIn = field(frRow, 'at', 'number', { min: '0', inputmode: 'numeric' });
    btn(frRow, 'Freeze', function () {
      var v = Number(frIn.value);
      if (!(v >= 0) || frIn.value === '') { say(kmsg, 'Type the value to hold.', true); return; }
      frozen[frSel.value] = v; saveFrozen(kmsg, 'Frozen.');
    });
    btn(frRow, 'Unfreeze', function () { delete frozen[frSel.value]; saveFrozen(kmsg, 'Live again.'); });

    var thinRow = el('div', 'dk-switch', pk), thinLbl = el('span', '', thinRow);
    var thinBtn = btn(thinRow, '', function () { frozen.thin = !frozen.thin; if (!frozen.thin) delete frozen.thin; saveFrozen(kmsg, 'Sent.'); paintThin(); });
    function paintThin() {
      thinLbl.textContent = frozen.thin ? 'Thin line: loose dots hidden at stop 46' : 'Thin line: off';
      thinBtn.textContent = frozen.thin ? 'Show all dots' : 'Hide loose dots';
    }
    paintThin();
    el('p', '', pk, 'Hide loose dots if fewer than half the phones have pledged by stop 46.');

    // ---- Session state and the snapshot (after the talk)
    var pss = el('section', 'dk-panel', grid);
    el('h2', '', pss, 'Session');
    var seg = el('div', 'dk-state', pss), smsg = el('p', 'dk-msg', pss);
    PQ.bus.on('stage:state', function (r) {   // the true state, from the public stage row
      if (!r || !r.state) return;
      store.set('desk.state', r.state);
      seg.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-st') === r.state)); });
    });
    ['setup', 'live', 'ended'].forEach(function (st) {
      var b = el('button', '', seg, st); b.type = 'button'; b.setAttribute('data-st', st);
      b.setAttribute('aria-pressed', String(store.get('desk.state') === st));
      b.addEventListener('click', function () {
        if (!confirm('Set "' + session + '" to ' + st + '?' + (st === 'live' ? ' Phones start writing.' : ''))) return;
        sessionSet({ p_state: st }, smsg, function (r) {
          store.set('desk.state', r.state);
          seg.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-st') === r.state)); });
          say(smsg, 'Session is ' + r.state + '.');
        });
      });
    });
    el('p', '', pss, 'After the talk: set ended, count only dots up to the last dot, then Snapshot.');
    var snapRow = el('div', 'dk-row', pss);
    btn(snapRow, 'Snapshot', function () {
      if (!confirm('Store every tally and counter now? Do this once, after the talk.')) return;
      rpc('gavs_snapshot', host({})).then(function (r) {
        if (!r || r.ok === false) { say(smsg, 'Refused.', true); return; }
        say(smsg, 'Snapshot stored. A copy is downloading for workstream F.');
        var a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify(r.snapshot, null, 2)], { type: 'application/json' }));
        a.download = 'gavs-snapshot-' + session + '.json'; a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
      }, function () { say(smsg, 'No network. Try again.', true); });
    });

    // ---- Paper sign-ups: saved on this device first, sent when the network allows. A lead is never lost.
    var pp = el('section', 'dk-panel', grid);
    var hp = el('h2', '', pp, 'Paper sign-ups'); var pcount = el('small', '', hp);
    el('p', '', pp, 'From the seat card. Only cards with the consent line signed.');
    var pf = el('form', 'dk-form', pp);
    var pName = field(pf, 'First name', 'text', { maxlength: '40', autocomplete: 'off' });
    var pPhone = field(pf, 'WhatsApp number (10 digits)', 'tel', { inputmode: 'numeric', maxlength: '14', autocomplete: 'off' });
    var pBiz = field(pf, 'Business name', 'text', { maxlength: '80', autocomplete: 'off' });
    var pmsg = el('p', 'dk-msg', pf); pmsg.setAttribute('role', 'status');
    var pb = el('button', 'dk-btn is-go', pf, 'Save sign-up'); pb.type = 'submit';
    var pq = el('ul', 'dk-queue', pp);
    pf.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = pName.value.trim(), ph10 = pPhone.value.replace(/\D/g, '').slice(-10), biz = pBiz.value.trim();
      if (!name) { say(pmsg, 'Type the first name.', true); pName.focus(); return; }
      if (!/^[6-9]\d{9}$/.test(ph10)) { say(pmsg, 'The number needs 10 digits, starting 6, 7, 8 or 9.', true); pPhone.focus(); return; }
      if (!biz) { say(pmsg, 'Type the business name.', true); pBiz.focus(); return; }
      var q = store.get('desk.paper') || [];
      q.push({ id: uuid(), name: name, phone: ph10, biz: biz, at: Date.now() });
      store.set('desk.paper', q);
      pf.reset(); pName.focus();
      say(pmsg, 'Saved on this device. Sending.');
      sendPaper(pmsg);
    });
    var sendingPaper = false;
    function sendPaper(msg) {
      var q = store.get('desk.paper') || [];
      paintPaper(q);
      if (sendingPaper || !q.length) return;
      sendingPaper = true;
      var item = q[0];
      rpc('gavs_signup_paper', host({ p_client_id: item.id, p_first_name: item.name, p_phone: item.phone, p_business: item.biz,
        p_consent_version: (PQ.META && PQ.META.consentVersion) || 'v1' })).then(function (r) {
        setNet(true);
        var rest = (store.get('desk.paper') || []).filter(function (x) { return x.id !== item.id; });
        if (r && r.ok) { store.set('desk.paper', rest); if (msg) say(msg, 'Sent. Pledged now: ' + r.n + '.'); }
        else if (r && r.why === 'invalid') { store.set('desk.paper', rest); keepBad(item); if (msg) say(msg, 'Refused as invalid. Kept in the list below to fix by hand.', true); }
        else if (r && r.ok === false) { if (msg) say(msg, 'Refused: check the host key. Kept on this device.', true); sendingPaper = false; paintPaper(); return; }
        sendingPaper = false;
        sendPaper(msg);
      }, function () {
        setNet(false); sendingPaper = false; paintPaper();
        if (msg) say(msg, 'No network. Saved on this device; it sends by itself when the network is back.', true);
      });
    }
    function keepBad(item) { var b = store.get('desk.paperbad') || []; b.push(item); store.set('desk.paperbad', b); }
    function paintPaper(q) {
      q = q || store.get('desk.paper') || [];
      var bad = store.get('desk.paperbad') || [];
      pcount.textContent = q.length ? q.length + ' waiting to send' : 'all sent';
      pq.textContent = '';
      q.forEach(function (x) { el('li', '', pq, 'Waiting: ' + x.name + ', ' + x.biz + ', ' + x.phone.slice(0, 2) + '******' + x.phone.slice(-2)); });
      bad.forEach(function (x) { el('li', '', pq, 'Refused, fix by hand: ' + x.name + ', ' + x.biz); });
    }
    paintPaper();

    // ---- Verify PACK pairs (after the event; 4.6, 5.5)
    var pv = el('section', 'dk-panel', grid);
    el('h2', '', pv, 'Verify PACK');
    el('p', '', pv, 'Paste the replier\'s sheet: one line per chat, the code then the sender\'s number. A row is verified only when both match.');
    var ta = el('textarea', 'dk-in', el('label', '', pv, 'Code, number'));
    ta.placeholder = 'K7M2QX, 98123 45610';
    var vmsg = el('p', 'dk-msg', pv);
    var vl = el('ul', 'dk-queue', pv);
    btn(el('div', 'dk-row', pv), 'Verify', function () {
      var pairs = ta.value.split(/\n+/).map(function (l) {
        var m = /([A-Za-z0-9]{6})\W+([+\d][\d\s-]{9,})/.exec(l.trim());
        return m ? { code: m[1].toUpperCase(), phone: m[2] } : null;
      }).filter(Boolean);
      if (!pairs.length) { say(vmsg, 'No pairs found. One line each: code, number.', true); return; }
      rpc('gavs_verify', host({ p_pairs: pairs })).then(function (r) {
        if (!r || r.ok === false) { say(vmsg, 'Refused.', true); return; }
        say(vmsg, r.verified + ' verified. ' + (r.no_match || []).length + ' matched nothing.');
        vl.textContent = '';
        (r.no_match || []).forEach(function (x) { el('li', '', vl, 'No match: ' + x.code + ', ' + x.phone); });
      }, function () { say(vmsg, 'No network. Try again.', true); });
    }, 'is-go');

    // ---- shared
    function sessionSet(args, msg, ok) {
      rpc('gavs_session_set', host(args)).then(function (r) {
        setNet(true);
        if (!r || r.ok === false) { say(msg, 'Refused: check the host key.', true); return; }
        ok(r);
      }, function () { setNet(false); say(msg, 'No network. Nothing changed. Try again.', true); });
    }
    function saveFrozen(msg, text) {
      store.set('desk.frozen', frozen);
      sessionSet({ p_frozen: frozen }, msg, function () { say(msg, text); });
    }

    health(); words(); stageRow();
    setInterval(health, 5000);
    setInterval(words, 3000);
    setInterval(stageRow, 5000);
    setInterval(function () { if ((store.get('desk.paper') || []).length) sendPaper(pmsg); }, 15000);
    window.addEventListener('online', function () { sendPaper(pmsg); });
  }

})(window.PQ = window.PQ || {});
