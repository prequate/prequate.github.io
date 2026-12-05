// owner: E
// Transport (plan 4.10, 5.5). Plain fetch to /rest/v1/rpc/<name>, a plain GET of the stage row, and a bare
// Phoenix WebSocket for the private stage topic. No Supabase library: the phone works without one, and it saves 57 KB.
//
// PQ.net.rpc(name, args) -> Promise of the function's JSON body. Rejects on no network or an HTTP error.
// PQ.net.stage()         -> Promise of the public stage row (or null).
// PQ.net.send(kind, p)   -> queues a write and returns at once (the item id). Kinds (short names, or p_ names):
//   'join'      {trade, ref}                              gavs_join
//   'answer'    {moment, value}                           gavs_respond (a 'words' moment is routed to gavs_word)
//   'word'      {moment, chip} or {moment, text}          gavs_word
//   'sign'      {client_id?, first_name, phone, business, level, consent_contact, consent_updates, consent_gavs,
//                consent_version?, dots, ref?}             gavs_signup. client_id is added to p when missing.
//   'sign_more' {client_id?, city, role, fix_first}       gavs_signup_more
//   'log'       {k, ref, meta}                            gavs_log, batched up to 20
//   'task_done' {code, task}                              gavs_task_done
// PQ.net.status  {online, rt: 'live'|'poll'|'off', queued, joined}
// Bus out: net:status, stage:state (phone only), net:joined {dot, code, locked, closed}, net:sent {kind, p, res},
//          net:refused {kind, p, why}, net:closed {kind, p}, sign:landed {ok, n, pack, why} (for sign.js).
//          Bus in: moment:answer, sign:submit {client_id, args}, sign:more {args}, share:click.
//
// Config: window.PQ_CONFIG {url, key}, else PQ.META.sb when it holds a real address and key.
// Only /join follows the stage. /library and /t/ run the queue. The deck pages (stage, notes, desk, free) only
// answer rpc() and stage(): stage.js owns the driver seat and every host call (B's request).
(function (PQ) {
  var cfg = window.PQ_CONFIG || (PQ.META && PQ.META.sb) || {};
  var base = (/^https?:\/\/[^\s<>"]+$/.test(cfg.url || '') && /^[\w.\-]+$/.test(cfg.key || '')) ? cfg.url.replace(/\/+$/, '') : '';
  var mode = PQ.mode ? PQ.mode.get() : 'free';
  var session = PQ.mode ? PQ.mode.session : ((PQ.META && PQ.META.session) || 'gavs26-ai');
  var store = PQ.store, bus = PQ.bus;
  var follows = mode === 'phone';
  var queues = follows || mode === 'library' || mode === 'task';
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  var status = { online: navigator.onLine !== false, rt: 'off', queued: 0, joined: false };

  function emit(n, d) { if (bus) bus.emit(n, d); }
  function now() { return Date.now(); }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = new Uint8Array(16); crypto.getRandomValues(b);
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = Array.prototype.map.call(b, function (x) { return (x + 256).toString(16).slice(1); }).join('');
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  }

  // ---------------------------------------------------------------- calls
  function call(url, opts, ms) {
    if (!base) return Promise.reject(new Error('no backend'));
    var ctl = window.AbortController ? new AbortController() : null, t;
    if (ctl) { opts.signal = ctl.signal; t = setTimeout(function () { ctl.abort(); }, ms || 10000); }
    opts.headers = Object.assign({ apikey: cfg.key }, opts.headers || {});
    return fetch(base + url, opts).then(function (r) {
      clearTimeout(t);
      if (!r.ok) { var e = new Error('http ' + r.status); e.status = r.status; throw e; }
      return r.text().then(function (s) { return s ? JSON.parse(s) : null; });
    }, function (e) { clearTimeout(t); throw e; });
  }
  function rpc(name, args) {
    if (!/^gavs_[a-z_]+$/.test(name)) return Promise.reject(new Error('bad name'));
    return call('/rest/v1/rpc/' + name, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(args || {}) });
  }
  function stage() {
    return call('/rest/v1/gavs_stage?session_id=eq.' + encodeURIComponent(session) +
      '&select=seq,state,slide_id,moment_id,phase,results,counters', { method: 'GET' }, 8000)
      .then(function (a) { return (a && a[0]) || null; });
  }

  function setStatus(k, v) {
    if (status[k] === v) return;
    status[k] = v;
    emit('net:status', { online: status.online, rt: status.rt, queued: status.queued, joined: status.joined });
  }

  // ---------------------------------------------------------------- the device and me
  function me() { return store.get('me') || {}; }
  function setMe(patch) { var m = me(); for (var k in patch) m[k] = patch[k]; store.set('me', m); return m; }
  function device() {
    var d = store.get('device');
    if (!UUID.test(d || '')) { d = uuid(); store.set('device', d); }
    return d;
  }
  // Adopt a dot carried over from an in-app browser (#d=<uuid>, or ?d= from an Android intent link), with the
  // answers and word that rode along. Then remove them from the address, so a copied link does not clone the dot.
  function adopt() {
    var h = new URLSearchParams(location.hash.slice(1)), q = new URLSearchParams(location.search);
    var d = h.get('d') || q.get('d');
    var r = q.get('r');
    if (r && /^[A-Z2-9]{6}$/.test(r) && !me().ref) setMe({ ref: r });
    if (!d) return;
    if (UUID.test(d) && d.toLowerCase() !== store.get('device')) {
      store.set('device', d.toLowerCase());
      store.set('me', { ref: me().ref });                  // the old dot number belongs to the old id
      try {
        var a = JSON.parse(h.get('a') || q.get('a') || 'null');
        if (a && typeof a === 'object' && !Array.isArray(a)) store.set('answers', a);
        var w = h.get('w') || q.get('w');
        if (w && w.length <= 40) store.set('word', w);
      } catch (e) {}
    }
    q.delete('d'); q.delete('a'); q.delete('w');
    var qs = q.toString();
    try { history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '')); } catch (e) {}
  }

  // ---------------------------------------------------------------- the send queue (4.10)
  var Q = [], busy = false, timer = 0, joinTimer = 0;
  function save() {
    store.set('q', Q.map(function (x) { return { id: x.id, kind: x.kind, p: x.p, key: x.key, n: x.n, next: 0, hold: x.hold }; }));
    setStatus('queued', Q.length);
  }
  function keyOf(kind, p) {
    if (kind === 'answer' || kind === 'word') return 'a:' + p.moment;   // a newer answer replaces an older one
    if (kind === 'join' || kind === 'sign' || kind === 'sign_more') return kind;
    if (kind === 'task_done') return 't:' + (p.code || p.p_code) + ':' + (p.task || p.p_task);
    return null;
  }
  function send(kind, p) {
    p = p || {};
    if (kind === 'answer' && PQ.MOMENTS && PQ.MOMENTS[p.moment] && PQ.MOMENTS[p.moment].kind === 'words') {
      kind = 'word'; p = { moment: p.moment, chip: p.value && p.value.chip, text: p.value && p.value.text };
    }
    if (kind === 'sign' && !p.client_id && !p.p_client_id) p.client_id = uuid();
    if (kind === 'log') {                                  // merge into a waiting batch
      var tail = Q[Q.length - 1];
      if (tail && tail.kind === 'log' && !tail.fly && tail.p.events.length < 20) { tail.p.events.push(p); save(); kick(0); return tail.id; }
      p = { events: [p] };
    }
    var key = keyOf(kind, p);
    if (key) Q = Q.filter(function (it) { return it.key !== key || it.fly; });
    var item = { id: uuid(), kind: kind, p: p, key: key, n: 0, next: 0 };
    if (kind === 'join') Q.unshift(item); else Q.push(item);
    save(); kick(0);
    return item.id;
  }
  function args(it) {
    var p = it.p, a = {}, k, dev = device(), d, name;
    for (k in p) if (k.indexOf('p_') === 0) a[k] = p[k];    // callers may pass the SQL names; they win over short ones
    switch (it.kind) {
      case 'join': name = 'gavs_join'; d = { p_device: dev, p_trade: p.trade == null ? null : p.trade, p_ref: p.ref || me().ref || null }; break;
      case 'answer': name = 'gavs_respond'; d = { p_device: dev, p_moment: p.moment, p_value: p.value }; break;
      case 'word': name = 'gavs_word'; d = { p_device: dev, p_moment: p.moment, p_chip: p.chip == null ? null : p.chip, p_text: p.text == null ? null : p.text }; break;
      case 'sign': name = 'gavs_signup'; d = { p_device: dev, p_client_id: p.client_id, p_first_name: p.first_name, p_phone: p.phone,
          p_business: p.business, p_level: p.level == null ? null : p.level, p_consent_contact: !!p.consent_contact,
          p_consent_updates: !!p.consent_updates, p_consent_gavs: !!p.consent_gavs,
          p_consent_version: p.consent_version || (PQ.META && PQ.META.consentVersion) || 'v1',
          p_kolam_dots: p.dots || p.kolam_dots || null, p_ref: p.ref || me().ref || null }; break;
      case 'sign_more': name = 'gavs_signup_more'; d = { p_client_id: p.client_id || me().client, p_city: p.city || null, p_role: p.role == null ? null : p.role, p_fix_first: p.fix_first || null }; break;
      case 'log': name = 'gavs_log'; d = { p_device: dev, p_events: p.events }; break;
      case 'task_done': name = 'gavs_task_done'; d = { p_code: p.code, p_task: p.task }; break;
      default: name = it.kind; d = {};
    }
    d = Object.assign(d, a);
    d.p_session = session;
    if ('p_device' in d) d.p_device = dev;                  // always this browser's own id
    return [name, d];
  }
  function drop(it) { Q = Q.filter(function (x) { return x.id !== it.id; }); save(); }
  function kick(ms) { clearTimeout(timer); timer = setTimeout(pump, ms || 0); }
  function pump() {
    if (busy || !base) return;
    var t = now(), it = null, wait = Infinity;
    for (var i = 0; i < Q.length; i++) {
      if (Q[i].hold) continue;                             // a sign-up waiting for this phone to join again
      if (Q[i].next <= t) it = Q[i]; else wait = Q[i].next - t;
      break;                                               // strict order: nothing jumps a waiting item
    }
    if (!it) { if (wait < Infinity) kick(wait); return; }
    busy = true; it.fly = true;
    var c = args(it);
    rpc(c[0], c[1]).then(function (res) {
      busy = false; it.fly = false; setStatus('online', true);
      done(it, res || {});
      kick(0);
    }, function (e) {
      busy = false; it.fly = false;
      if (e.status && e.status >= 400 && e.status < 500 && e.status !== 408 && e.status !== 429) {
        // The server refused the shape of the call. Final, except a sign-up: a real lead is never thrown away.
        if (it.kind === 'sign') { it.hold = true; save(); } else drop(it);
        refused(it, 'http');
        kick(0); return;
      }
      if (!e.status) setStatus('online', false);
      it.n++;
      it.next = now() + Math.min(30000, 1000 * Math.pow(2, it.n - 1)) * (0.75 + Math.random() * 0.5);
      kick(it.next - now());
    });
  }
  function done(it, res) {
    if (res.ok === false) {
      if (res.why === 'device' && it.kind !== 'join') {    // this phone has no row (joins were locked, or the desk removed it)
        it.hold = true;                                    // kept until the phone has a row again; a join success releases it
        save();
        if (!me().locked) rejoin();                        // while locked, the 60 s join retry does it (F)
        emit('net:refused', { kind: it.kind, p: it.p, why: 'device', kept: true });
        return;
      }
      drop(it); refused(it, res.why || 'refused');
      return;
    }
    drop(it);
    if (res.closed) {                                      // the session is not live: dropped quietly
      if (it.kind === 'join') { setMe({ closed: true }); emit('net:joined', { closed: true }); }
      else { mark(it, false); emit('net:closed', { kind: it.kind, p: it.p }); }
      return;
    }
    if (it.kind === 'join') {
      clearTimeout(joinTimer);
      if (res.locked) {                                    // not counted, still fully working. Ask again every 60 s.
        setMe({ locked: true, closed: false });
        joinTimer = setTimeout(rejoin, 60000);
      } else if (res.dot != null) {
        var was = me().dot;
        setMe({ dot: res.dot, code: res.code, locked: false, closed: false });
        setStatus('joined', true);
        Q.forEach(function (x) { x.hold = false; });        // anything waiting for a row may go now
        if (was !== res.dot || it.p.resend) resend();
        save();
      }
      emit('net:joined', { dot: res.dot, code: res.code, locked: !!res.locked });
      return;
    }
    if (it.kind === 'sign') {                              // sign.js (G) writes gavs.sign and gavs.me.pack on sign:landed
      setMe({ client: it.p.client_id || it.p.p_client_id });
      emit('sign:landed', { ok: true, n: res.n, pack: res.pack });
    }
    mark(it, true);
    emit('net:sent', { kind: it.kind, p: it.p, res: res });
  }
  // gavs.answers holds {moment: {v, sent}}. An answer refused as 'closed' (doors not open yet) is sent again
  // after the next join, so an early scanner's three taps still count on the day.
  function refused(it, why) {
    emit('net:refused', { kind: it.kind, p: it.p, why: why });
    if (it.kind === 'sign') emit('sign:landed', { ok: false, why: why });
  }
  function mark(it, sent) {
    if (it.kind !== 'answer' && it.kind !== 'word') return;
    var a = store.get('answers') || {}, m = it.p.moment;
    if (a[m]) { a[m].sent = sent; store.set('answers', a); }
  }
  function resend() {
    var a = store.get('answers') || {};
    Object.keys(a).forEach(function (m) {
      if (a[m] && !a[m].sent && a[m].v != null && PQ.MOMENTS && PQ.MOMENTS[m] &&
          !Q.some(function (x) { return x.key === 'a:' + m; })) send('answer', { moment: m, value: a[m].v });
    });
  }
  function rejoin() {
    if (Q.some(function (x) { return x.kind === 'join'; })) return kick(0);
    send('join', { trade: me().trade == null ? null : me().trade, resend: true });
  }

  // ---------------------------------------------------------------- following the stage (5.5)
  var last = null, lower = 0, ws = null, hb = 0, wsTry = 0, wsTimer = 0, pollTimer = 0, wsOff = false;
  function take(row, via) {
    if (!row || typeof row.seq !== 'number' || typeof row.slide_id !== 'string') return;
    if (via === 'get' && last && row.seq < last.seq) {
      // Lower twice in a row from the GET (the trusted path) means the session was reset: accept it.
      if (++lower < 2) return;
    } else if (last && row.seq <= last.seq) { if (via === 'get') lower = 0; return; }
    lower = 0;
    last = row;
    store.set('stage', row);
    emit('stage:state', row);
  }
  function poll() {
    clearTimeout(pollTimer);
    if (!base) return;
    stage().then(function (row) {
      setStatus('online', true);
      if (status.rt === 'off') setStatus('rt', 'poll');
      take(row, 'get');
    }, function () {
      if (status.rt !== 'live') { setStatus('rt', 'off'); setStatus('online', false); }
    }).then(function () {
      var live = status.rt === 'live';
      var next = live ? 60000 + Math.random() * 30000 : 3000 + Math.random() * 2000;   // 3 to 5 s: the 6 s follow promise holds with a slow GET
      if (document.hidden && !live) next = 15000;
      pollTimer = setTimeout(poll, next);
    });
  }
  function sock() {
    if (!base || !window.WebSocket || ws || wsOff) return;
    clearTimeout(wsTimer);
    var s;
    try { s = new WebSocket(base.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(cfg.key) + '&vsn=1.0.0'); }
    catch (e) { return retrySock(); }
    ws = s;
    var ref = 1, topic = 'realtime:gavs:' + session + ':stage';
    function out(m) { if (s.readyState === 1) s.send(JSON.stringify(m)); }
    s.onopen = function () {
      out({ topic: topic, event: 'phx_join', ref: '1', join_ref: '1',
        payload: { config: { broadcast: { ack: false, self: false }, presence: { key: '' }, private: true } } });
      hb = setInterval(function () { out({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(++ref) }); }, 25000);
    };
    s.onmessage = function (e) {
      var m; try { m = JSON.parse(e.data); } catch (x) { return; }
      if (m.event === 'phx_reply' && m.ref === '1') {
        if (m.payload && m.payload.status === 'ok') { wsTry = 0; setStatus('online', true); setStatus('rt', 'live'); poll(); }
        else s.close();
      } else if (m.event === 'broadcast' && m.topic === topic && m.payload && m.payload.event === 'stage') {
        take(m.payload.payload, 'rt');
      } else if (m.event === 'phx_error' || m.event === 'phx_close' || (m.event === 'system' && m.payload && m.payload.status === 'error')) {
        s.close();
      }
    };
    s.onerror = function () { try { s.close(); } catch (x) {} };
    s.onclose = function () {
      clearInterval(hb);
      if (ws === s) ws = null;
      if (status.rt === 'live') { setStatus('rt', 'poll'); poll(); }   // amber: follow by GET at once
      retrySock();
    };
  }
  function retrySock() {
    clearTimeout(wsTimer);
    if (wsOff) return;
    wsTry++;
    wsTimer = setTimeout(sock, Math.min(60000, 2000 * Math.pow(2, Math.min(wsTry, 5))) * (0.75 + Math.random() * 0.5));
  }

  // ---------------------------------------------------------------- start
  function start() {
    Q = (store.get('q') || []).filter(function (x) { return x && x.id && x.kind; });
    status.queued = Q.length;
    adopt();
    if (follows) {
      last = store.get('stage');
      if (last) emit('stage:state', last);
      device();
      rejoin();                                            // every load: the same dot, or a new one if the desk removed it
      poll(); sock();
      setInterval(function () {                            // "seen in the last 3 minutes" on the desk
        if (!document.hidden && me().dot) rpc('gavs_ping', { p_session: session, p_device: device() }).catch(function () {});
      }, 90000);
    } else if (Q.some(function (x) { return x.hold; })) rejoin();
    kick(0);
    emit('net:status', { online: status.online, rt: status.rt, queued: status.queued, joined: status.joined });
  }
  if (queues) {
    window.addEventListener('online', function () {
      setStatus('online', true); Q.forEach(function (x) { x.next = 0; });
      if (me().locked) { clearTimeout(joinTimer); rejoin(); }   // back from a dead spot: ask for a dot now, not in 60 s
      kick(0); if (follows) { poll(); if (!ws) sock(); } });
    window.addEventListener('offline', function () { setStatus('online', false); if (!ws) setStatus('rt', 'off'); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) return;
      Q.forEach(function (x) { x.next = 0; }); kick(0);
      if (follows) { poll(); if (!ws) { wsTry = 0; sock(); } }
    });
    if (bus) {
      bus.on('moment:answer', function (d) { if (d && d.id) send('answer', { moment: d.id, value: d.value }); });
      // G's contract: sign:submit {client_id, args: gavs_signup params minus p_session and p_device}.
      bus.on('sign:submit', function (d) { if (d) send('sign', Object.assign({ client_id: d.client_id }, d.args || d)); });
      bus.on('sign:more', function (d) { if (d) send('sign_more', d.args || d); });
      bus.on('share:click', function (d) {
        d = d || {};
        send('log', { k: d.what === 'delegate' || d.what === 'task' ? 'delegate' : 'share', ref: String(d.what || d.channel || '').slice(0, 40) });
      });
    }
    document.addEventListener('DOMContentLoaded', start);
  }

  PQ.net = {
    rpc: rpc, send: send, stage: stage, status: status,
    device: device, me: me, setMe: setMe, backend: !!base,
    join: function (trade) { if (trade != null) setMe({ trade: trade }); send('join', { trade: trade == null ? me().trade : trade }); },
    last: function () { return last; },
    // The fragment that carries this dot (and its answers) into a real browser (4.3, in-app browsers).
    carry: function () {
      var a = store.get('answers'), w = store.get('word'), f = 'd=' + device();
      var aj = a ? JSON.stringify(a) : '';
      if (aj && aj.length < 1200) f += '&a=' + encodeURIComponent(aj);
      if (w) f += '&w=' + encodeURIComponent(w);
      return f;
    },
    // qa only: stop the socket for good, to prove the GET carries the phone (qa/E/follow.mjs).
    _kill: function () { wsOff = true; clearTimeout(wsTimer); if (ws) ws.close(); }
  };
})(window.PQ = window.PQ || {});
