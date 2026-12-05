// owner: G
// The Bharat AI Pledge: the sign-up and the pledge mark (plan 4.6, owner ruling 3). Two short steps in one place:
// 1. you (first name, WhatsApp number, business, how far, consent), 2. your mark (the pad, or "Draw it for me").
// "Sign" never waits for the network: the sign-up is saved on the phone (gavs.sign), sent once through E's queue
// (bus 'sign:submit'), and the phone unlocks at once. The success screen is the PACK step (WhatsApp, private code).
// API (7.4): PQ.sign.mount(el) and .state() -> 'none' | 'queued' | 'sent'.
// Bus: emits sign:submit {client_id, args}, sign:done {n, queued, pack}, sign:more {args}; hears sign:landed {ok, n, pack, why}.
(function (PQ) {
  var views = [];
  var LEVELS = [ // 4.6. [OWNER TO CONFIRM the message counts and who makes the Fire calls]
    { v: 1, name: 'Mild', dots: 1, says: 'The tools. One message, Monday 9:00.' },
    { v: 2, name: 'Medium', dots: 2, says: 'A 7-day plan. Three messages: Monday, day 3, day 7.' },
    { v: 3, name: 'Fire', dots: 3, says: 'The plan, three messages, and one call to ask how it went.' }
  ];
  var ROLES = ['Owner', 'Next generation', 'Function head', 'Other'];
  var FIX = ['Sales', 'Voice', 'Cash', 'Schemes', 'People', 'Monday'];

  function M(k, fb) { return (PQ.META && PQ.META[k]) || fb; }
  function get() { return (PQ.store && PQ.store.get('sign')) || null; }
  function put(v) { if (PQ.store) PQ.store.set('sign', v); }
  function me() { return (PQ.store && PQ.store.get('me')) || {}; }
  function state() { var s = get(); return !s || !s.client_id ? 'none' : s.sent ? 'sent' : 'queued'; }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = new Uint8Array(16); crypto.getRandomValues(b); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128;
    var x = Array.prototype.map.call(b, function (n) { return (n + 256).toString(16).slice(1); }).join('');
    return x.slice(0, 8) + '-' + x.slice(8, 12) + '-' + x.slice(12, 16) + '-' + x.slice(16, 20) + '-' + x.slice(20);
  }
  function phone10(v) { var d = String(v || '').replace(/\D/g, ''); if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return /^[6-9]\d{9}$/.test(d) ? d : null; }
  function waNumber() { var n = String(M('wa', '')).replace(/\D/g, ''); return n.length >= 10 && n.length <= 15 ? n : ''; }
  function ref() { var r = PQ.store && PQ.store.get('ref'); var m = me(); r = (m && m.ref) || r; return /^[A-Z2-9]{6}$/.test(r || '') ? r : null; }

  function h(tag, cls, text, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function field(form, id, label, attrs, hint) {
    var w = h('div', 'sg-field', null, form), l = h('label', 'sg-label', label, w); l.htmlFor = id;
    var row = h('div', 'sg-inrow', null, w);
    if (attrs.prefix) h('span', 'sg-prefix', attrs.prefix, row);
    var i = h('input', 'sg-input', null, row); i.id = id; i.name = id;
    for (var k in attrs) if (k !== 'prefix') i.setAttribute(k, attrs[k]);
    var err = h('p', 'sg-err', null, w); err.id = id + '-err'; i.setAttribute('aria-describedby', err.id);
    if (hint) h('p', 'sg-hint', hint, w);
    return { input: i, err: err };
  }

  // ---------- the form ----------
  function form(el, prev) {
    el.textContent = '';
    var f0 = (prev && prev.fields) || {};
    var wrap = h('div', 'sg-flow', null, el);
    var top = h('header', 'sg-top', null, wrap);
    h('p', 'sg-kicker', M('pledge', 'The Bharat AI Pledge'), top);
    h('h2', 'sg-title', 'Take the pledge. Get your tools.', top);
    h('p', 'sg-pledge', M('pledgeText', ''), top);
    if (M('knSign', '')) { var kn = h('p', 'sg-kn', M('knSign', ''), top); kn.lang = 'kn'; } // [OWNER TO CONFIRM] one Kannada line, checked by a native reader
    var steps = h('ol', 'sg-steps', null, wrap); steps.setAttribute('aria-label', 'Two steps');
    var s1 = h('li', 'is-on', 'You', steps), s2 = h('li', '', 'Your mark', steps);

    // step 1
    var f = h('form', 'sg-form', null, wrap); f.noValidate = true;
    var nm = field(f, 'sg-first', 'First name', { autocomplete: 'given-name', maxlength: '40', autocapitalize: 'words', enterkeyhint: 'next' });
    var ph = field(f, 'sg-phone', 'WhatsApp number', { prefix: '+91', inputmode: 'numeric', autocomplete: 'tel-national', maxlength: '20', enterkeyhint: 'next' }, 'Your tools come on WhatsApp. No calls unless you pick Fire.');
    var bz = field(f, 'sg-biz', 'Business name', { autocomplete: 'organization', maxlength: '80', enterkeyhint: 'done' });
    nm.input.value = f0.first || ''; ph.input.value = f0.phone || ''; bz.input.value = f0.business || '';

    var lv = h('fieldset', 'sg-levels', null, f); h('legend', 'sg-label', 'How far will you go?', lv);
    var lvRow = h('div', 'sg-level-row', null, lv);
    LEVELS.forEach(function (L) {
      var l = h('label', 'sg-level', null, lvRow), r = h('input', null, null, l);
      r.type = 'radio'; r.name = 'sg-level'; r.value = L.v; r.checked = (f0.level || 1) === L.v;
      var heat = h('span', 'sg-heat', null, l); heat.setAttribute('aria-hidden', 'true');
      for (var k = 0; k < 3; k++) h('i', k < L.dots ? 'is-on' : '', null, heat);
      h('strong', '', L.name, l); h('span', 'sg-level-says', L.says, l);
    });

    var cs = h('fieldset', 'sg-consent', null, f); h('legend', 'sg-label', 'Your say', cs);
    function tick(id, text, req, on) {
      var l = h('label', 'sg-tick', null, cs), c = h('input', null, null, l); c.type = 'checkbox'; c.id = id; c.checked = !!on;
      h('span', '', text + (req ? ' (needed)' : ' (optional)'), l);
      return c;
    }
    var c0 = f0.consent || {};
    var cA = tick('sg-c1', 'Prequate may store these details and contact me about the AI tools and this session.', true, c0.contact);
    var cB = tick('sg-c2', 'Send me early access to new Prequate tools and research on WhatsApp.', false, c0.updates);
    var cC = tick('sg-c3', 'Share my name and business name with the GAVS organisers.', false, c0.gavs);
    var cErr = h('p', 'sg-err', null, cs); cErr.id = 'sg-c1-err'; cA.setAttribute('aria-describedby', cErr.id);
    privacy(cs);

    var next = h('button', 'sg-btn sg-btn-main', 'Next: your mark', f); next.type = 'submit';

    // step 2
    var p2 = h('section', 'sg-step2', null, wrap); p2.hidden = true; p2.setAttribute('aria-labelledby', 'sg-step2-h');
    var h2 = h('h3', 'sg-title2', 'Sign with your mark.', p2); h2.id = 'sg-step2-h'; h2.tabIndex = -1;
    h('p', 'sg-hint', 'Touch a dot, then touch or drag to the dots that glow. Five dots or more. Or let us draw one from your name.', p2);
    var row = h('div', 'sg-mark-row', null, p2);
    var padEl = h('div', null, null, row);
    var auto = h('button', 'sg-auto', null, row); auto.type = 'button';
    var ghost = h('span', 'sg-auto-ghost', null, auto); ghost.setAttribute('aria-hidden', 'true');
    h('span', 'sg-auto-label', 'Draw it for me', auto);
    var autoSub = h('span', 'sg-auto-sub', null, auto);
    var signErr = h('p', 'sg-err', null, p2);
    var acts = h('div', 'sg-acts', null, p2);
    var back = h('button', 'sg-btn sg-btn-quiet', 'Back', acts); back.type = 'button';
    var go = h('button', 'sg-btn sg-btn-main', 'Sign the pledge', acts); go.type = 'button';
    var ready = false;
    var pad = PQ.pad.mount(padEl, { dots: prev && prev.dots, onChange: function (x) { ready = x.ok; if (x.ok) signErr.textContent = ''; } });

    function setGhost() {
      ghost.textContent = '';
      ghost.appendChild(PQ.pad.svg(PQ.pad.walk(nm.input.value), { cls: 'is-ghost', label: '' }));
      autoSub.textContent = nm.input.value.trim() ? 'A pattern made from ' + nm.input.value.trim().split(/\s+/)[0] : 'A pattern made from your name';
    }

    function check() {
      var ok = true, first = null;
      function bad(x, msg) { x.err.textContent = msg; x.input.setAttribute('aria-invalid', msg ? 'true' : 'false'); if (msg) { ok = false; first = first || x.input; } }
      bad(nm, nm.input.value.trim() ? '' : 'Your first name, please.');
      bad(ph, phone10(ph.input.value) ? '' : 'Enter the 10-digit WhatsApp number, without +91.');
      bad(bz, bz.input.value.trim() ? '' : 'Your business name, please.');
      cErr.textContent = cA.checked ? '' : 'Tick this box so we may keep your details and send your tools.';
      cA.setAttribute('aria-invalid', cA.checked ? 'false' : 'true');
      if (!cA.checked) { ok = false; first = first || cA; }
      if (first) first.focus();
      return ok;
    }
    function show(step) {
      f.hidden = step !== 1; p2.hidden = step !== 2;
      s1.className = step === 1 ? 'is-on' : 'is-done'; s2.className = step === 2 ? 'is-on' : '';
      if (step === 2) { setGhost(); h2.focus(); } else nm.input.focus();
    }
    f.addEventListener('submit', function (e) { e.preventDefault(); if (check()) show(2); });
    back.addEventListener('click', function () { show(1); });
    auto.addEventListener('click', function () { pad.auto(nm.input.value); signErr.textContent = ''; autoSub.textContent = 'Done. Tap again for the same mark, or draw your own.'; });
    go.addEventListener('click', function () {
      if (!ready) { signErr.textContent = 'Your mark needs ' + PQ.pad.MIN + ' dots or more. Or tap "Draw it for me".'; return; }
      if (!check()) { show(1); return; }
      submit({
        first: nm.input.value.trim().replace(/\s+/g, ' ').slice(0, 40), phone: phone10(ph.input.value),
        business: bz.input.value.trim().replace(/\s+/g, ' ').slice(0, 80),
        level: +((lv.querySelector('input:checked') || {}).value || 1),
        consent: { contact: true, updates: cB.checked, gavs: cC.checked }
      }, pad.dots());
    });
  }

  function privacy(parent) {
    var d = h('details', 'sg-privacy', null, parent);
    h('summary', '', 'What we keep, and why', d);
    // [OWNER TO CONFIRM wording, retention and the removal contact; VERIFY with a legal read under the DPDP Act] (4.6)
    [
      'We keep: your first name, WhatsApp number, business name, how far you will go, your three ticks, and the dots of your mark. No email, no address, no ID.',
      'Why: to send the tools and the messages you picked, and to count the pledges in this room. Your name and number never appear on the big screen.',
      'We share your name and business with the GAVS organisers only if you tick that box. We never sell your details.',
      'How long: until you ask us to delete them, or [OWNER TO CONFIRM the date] at the latest for sign-ups never confirmed on WhatsApp.',
      'To delete: send DELETE to Prequate on WhatsApp, from the same number. [OWNER TO CONFIRM]'
    ].forEach(function (t) { h('p', '', t, d); });
    return d;
  }

  function submit(fields, dots) {
    var prev = get();
    var rec = { fields: fields, dots: dots, client_id: uuid(), at: Date.now(), sent: false, ver: M('consentVersion', 'v1'),
      more: prev && prev.more, pack: null, n: null };
    put(rec);
    var args = {
      p_client_id: rec.client_id, p_first_name: fields.first, p_phone: fields.phone, p_business: fields.business,
      p_level: fields.level, p_consent_contact: true, p_consent_updates: fields.consent.updates, p_consent_gavs: fields.consent.gavs,
      p_consent_version: rec.ver, p_kolam_dots: dots, p_ref: ref()
    };
    if (PQ.bus) { PQ.bus.emit('sign:submit', { client_id: rec.client_id, args: args }); PQ.bus.emit('sign:done', { n: null, queued: true, pack: null }); }
    if (PQ.bus) PQ.bus.emit('sfx', { name: 'sign' });
    refresh(true);
  }

  function landed(x) {
    var rec = get(); if (!rec || !x) return;
    if (x.client_id && x.client_id !== rec.client_id) return; // an answer for an older sign-up
    if (x.ok) {
      rec.sent = true; rec.refused = null; rec.n = x.n == null ? rec.n : x.n;
      if (/^[A-Z2-9]{6}$/.test(x.pack || '')) { rec.pack = x.pack; var m = me(); m.pack = x.pack; PQ.store.set('me', m); }
      put(rec);
      if (PQ.bus) PQ.bus.emit('sign:done', { n: rec.n, queued: false, pack: rec.pack });
    } else { rec.refused = x.why || 'refused'; put(rec); }
    refresh(false);
  }

  // ---------- after signing ----------
  function done(el, fresh) {
    var rec = get(); el.textContent = '';
    var wrap = h('div', 'sg-done' + (fresh ? ' is-fresh' : ''), null, el);
    var hero = h('div', 'sg-done-hero', null, wrap);
    hero.appendChild(PQ.pad.svg(rec.dots, { cls: 'is-big', label: 'My pledge mark', draw: fresh }));
    var txt = h('div', 'sg-done-txt', null, hero);
    var dot = me().dot;
    h('p', 'sg-kicker', M('pledge', 'The Bharat AI Pledge'), txt);
    var t = h('h2', 'sg-title', 'Pledged' + (rec.fields && rec.fields.first ? ', ' + rec.fields.first : '') + '.', txt); t.tabIndex = -1;
    h('p', 'sg-done-sub', (dot ? 'Dot ' + dot + '. ' : '') + 'Your tools are open.', txt);
    var st = h('p', 'sg-net', null, txt); st.setAttribute('role', 'status');
    var why = rec.refused;
    st.textContent = rec.sent ? 'Signed and saved' + (rec.n ? '. Pledge number ' + rec.n + ' in this room.' : '.')
      : why === 'device' ? 'Saved on your phone. Show this screen to a helper.'
      : why ? 'This did not go through. Check your number and sign again.'
      : 'Saved on your phone. Will send when you have signal.';
    st.className = 'sg-net ' + (rec.sent ? 'is-ok' : why && why !== 'device' ? 'is-bad' : 'is-wait');

    // The PACK step: the last step of signing, not a later option (4.6).
    var pk = h('section', 'sg-pack', null, wrap); pk.setAttribute('aria-labelledby', 'sg-pack-h');
    var ph = h('h3', 'sg-pack-h', 'Get your tools on WhatsApp', pk); ph.id = 'sg-pack-h';
    if (rec.pack) {
      var a = h('a', 'sg-btn sg-btn-pack', null, pk);
      a.href = PQ.share.wa('PACK ' + rec.pack, waNumber()); a.target = '_blank'; a.rel = 'noopener';
      a.appendChild(PQ.share.icon('send')); h('span', '', 'Send PACK to get your tools on WhatsApp', a);
      a.addEventListener('click', function () { PQ.share.log('share', 'pack', { ch: 'wa' }); });
      h('p', 'sg-hint', 'It opens a chat with Prequate with "PACK ' + rec.pack + '" filled in. Press send. The code is yours alone: it proves the number is yours.', pk);
      if (!waNumber()) h('p', 'sg-err', '[OWNER TO CONFIRM Prequate\'s WhatsApp Business number in PQ.META.wa]', pk);
    } else {
      h('p', 'sg-pack-wait', 'Your private PACK code arrives here when your phone has signal. Your tools below are already open.', pk);
    }
    var later = h('button', 'sg-link', 'Later', pk); later.type = 'button';

    var more = h('section', 'sg-more', null, wrap);
    var cardB = h('button', 'sg-btn sg-btn-quiet', 'Make my pledge card', more); cardB.type = 'button';
    var cardBox = h('div', null, null, more);
    cardB.addEventListener('click', function () { cardB.hidden = true; PQ.share.pledgeCard(cardBox); });
    later.addEventListener('click', function () { cardB.hidden ? cardBox.focus() : cardB.focus(); });
    step2(more, rec);
    var edit = h('button', 'sg-link', 'Change my details', more); edit.type = 'button';
    edit.addEventListener('click', function () { form(el, get()); });
    if (fresh) t.focus();
  }

  // Step two, optional, rewarded with Drop 8 (4.6): city, role, the one function to fix first.
  function step2(parent, rec) {
    var box = h('details', 'sg-step3', null, parent);
    h('summary', '', rec.more ? 'Your three answers are in. Change them' : 'Three taps more: get "Which three first"', box);
    var f = h('form', 'sg-form', null, box); f.noValidate = true;
    var c = field(f, 'sg-city', 'City', { autocomplete: 'address-level2', maxlength: '60' });
    var m = rec.more || {};
    c.input.value = m.city || '';
    function chips(legend, list, name, cur) {
      var fs = h('fieldset', 'sg-chips', null, f); h('legend', 'sg-label', legend, fs);
      list.forEach(function (x, i) {
        var l = h('label', 'sg-chip', null, fs), r = h('input', null, null, l);
        r.type = 'radio'; r.name = name; r.value = String(i); r.checked = cur === i;
        h('span', '', x, l);
      });
      return fs;
    }
    var rl = chips('You are', ROLES, 'sg-role', m.role);
    var fx = chips('Fix first', FIX, 'sg-fix', FIX.indexOf(m.fix));
    var ok = h('button', 'sg-btn', 'Save my answers', f); ok.type = 'submit';
    var note = h('p', 'sg-note', null, f); note.setAttribute('aria-live', 'polite');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var role = rl.querySelector('input:checked'), fix = fx.querySelector('input:checked');
      var r = get(); r.more = { city: c.input.value.trim().slice(0, 60), role: role ? +role.value : null, fix: fix ? FIX[+fix.value] : null };
      put(r);
      if (PQ.bus) PQ.bus.emit('sign:more', { args: { p_client_id: r.client_id, p_city: r.more.city, p_role: r.more.role, p_fix_first: r.more.fix } });
      note.textContent = 'Saved. "Which three first" is open in your tools.';
    });
  }

  function render(v, fresh) { if (state() === 'none') form(v.el, null); else done(v.el, fresh); }
  function refresh(fresh) { views = views.filter(function (v) { return v.el.isConnected; }); views.forEach(function (v) { render(v, fresh); }); }

  function mount(el) {
    if (!el) return;
    el.classList.add('sg-root');
    views = views.filter(function (v) { return v.el !== el && v.el.isConnected; });
    var v = { el: el }; views.push(v); render(v, false);
  }

  if (PQ.bus) PQ.bus.on('sign:landed', landed);
  // Another tab of the same browser signed: follow it.
  window.addEventListener('storage', function (e) { if (e.key && /(^|\.)sign$/.test(e.key)) refresh(false); });

  PQ.sign = { mount: mount, state: state, data: get };
})(window.PQ = window.PQ || {});
