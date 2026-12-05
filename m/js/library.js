// owner: G
// The Tools & Prompts Library (plan 4.9). Prompts first and free; skills, templates and the personal set open on
// signing the pledge (a soft gate kept on this phone, 4.6). Everything is drawn from prompts.js and pack-data.js.
// Every share link for another owner lands here: ?r=<code> is checked (7.3) and kept as the referrer for signing.
(function (PQ) {
  var $ = function (id) { return document.getElementById(id); };
  function h(tag, cls, text, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function S(k) { return PQ.store ? PQ.store.get(k) : null; }
  function signed() { return PQ.sign && PQ.sign.state && PQ.sign.state() !== 'none'; }
  var ITEMS = ((PQ.PACK && PQ.PACK.items) || []);
  var FNS = (PQ.PACK && PQ.PACK.fns) || [];
  var FIRST = ['plain-words', 'describe-business', 'start-here', 'maestro']; // Start here, in the order a beginner needs them
  function order(a, b) {
    return FNS.indexOf(a.fn) - FNS.indexOf(b.fn) || (FIRST.indexOf(a.id) + 1 || 99) - (FIRST.indexOf(b.id) + 1 || 99) || (a.stop || 0) - (b.stop || 0);
  }

  // ---------- the referrer ----------
  (function () {
    var r = new URLSearchParams(location.search).get('r');
    var me = S('me') || {};
    if (r && /^[A-Z2-9]{6}$/.test(r) && r !== me.code) { PQ.store.set('ref', r); PQ.share.log('library', r); }
  })();

  // ---------- the pledge, or "You are in" ----------
  var NETWORK = [ // 4.6 early-list wording. It promises access, not results.
    ['Tools first.', 'Every tool and prompt Prequate builds for Indian businesses reaches you before it is public.'], // [OWNER TO CONFIRM which exist today; the rest say "Proposed"]
    ['Research first.', 'Our notes on what is working with AI in Indian businesses.'],                               // [OWNER TO CONFIRM format and how often]
    ['Our researcher network.', 'When you have a problem that needs one, ask us, and we will introduce you where there is a fit.'], // [OWNER TO CONFIRM]
    ['Our investor network.', 'When your business is ready to raise money, ask us, and we will tell you plainly whether we can introduce you.'], // [OWNER TO CONFIRM]
    ['No fee.', 'Leave any time with one message.']
  ];

  function you(fresh) {
    var sec = $('you'); if (!sec) return;
    sec.textContent = '';
    sec.classList.toggle('is-in', signed());
    if (!signed()) return pledgeCta(sec);

    var rec = PQ.sign.data() || {}, me = S('me') || {};
    var head = h('div', 'lb-in-head', null, sec);
    var t = h('h2', 'lb-h2', 'You are in.' + (me.dot ? ' Dot ' + me.dot + '.' : ''), head); t.id = 'lb-you-h';
    tray(head);
    var early = rec.fields && rec.fields.consent && rec.fields.consent.updates;
    h('p', 'lb-in-sub', early ? 'You are on the early list. New tools reach you on WhatsApp first.'
      : 'Want new tools first? Change your details and tick early access.', head);

    var pl = h('details', 'lb-pledge', null, sec); pl.open = !!fresh || !rec.sent;
    h('summary', '', 'My pledge, my PACK code and my pledge card', pl);
    var box = h('div', null, null, pl);
    PQ.sign.mount(box);

    var mine = h('div', 'lb-mine', null, sec);
    h('h3', 'lb-h3', 'Your own set', mine);
    h('p', 'lb-sec-sub', 'Made from your answers in the hall. Yours alone: it does not work for anyone else.', mine);
    var grid = h('div', 'lb-grid lb-grid-mine', null, mine);
    personal(grid, rec);
  }

  function pledgeCta(sec) {
    var wrap = h('div', 'lb-join', null, sec);
    var left = h('div', 'lb-join-net', null, wrap);
    var t = h('h2', 'lb-h2', 'You are part of Prequate\'s network.', left); t.id = 'lb-you-h';
    var ul = h('ul', 'lb-net', null, left);
    NETWORK.forEach(function (n) { var li = h('li', null, null, ul); h('strong', '', n[0], li); li.appendChild(document.createTextNode(' ' + n[1])); });
    var card = h('div', 'lb-join-card', null, wrap);
    var orb = h('div', 'lb-orb lb-orb-card', null, card); orb.setAttribute('aria-hidden', 'true');
    h('p', 'sg-kicker', (PQ.META && PQ.META.pledge) || 'The Bharat AI Pledge', card);
    h('p', 'lb-join-pledge', (PQ.META && PQ.META.pledgeText) || '', card);
    h('p', 'lb-join-what', 'Sign with your mark. It opens the skills, the sheets, your own set and the early list.', card);
    var b = h('button', 'sg-btn sg-btn-main', 'Take the pledge', card); b.type = 'button';
    b.addEventListener('click', function () { openSign(); });
  }
  function openSign() {
    var sec = $('you'); if (!sec) return;
    if (signed()) { sec.scrollIntoView({ behavior: PQ.mode && PQ.mode.reduce ? 'auto' : 'smooth', block: 'start' }); return; }
    sec.textContent = ''; sec.classList.add('is-signing');
    var box = h('div', 'lb-sign', null, sec);
    PQ.sign.mount(box);
    sec.scrollIntoView({ behavior: PQ.mode && PQ.mode.reduce ? 'auto' : 'smooth', block: 'start' });
    var f = box.querySelector('input'); if (f) f.focus({ preventScroll: true });
  }

  function tray(parent) {
    var t = S('tray'), open = {};
    if (Array.isArray(t)) t.forEach(function (x) { open[typeof x === 'object' && x ? x.id : x] = true; });
    else if (t && typeof t === 'object') Object.keys(t).forEach(function (k) { if (t[k]) open[k] = true; });
    if (!Object.keys(open).length) return; // signed here, not in the hall: no empty tray of "to come"
    var row = h('ol', 'lb-tray', null, parent); row.setAttribute('aria-label', 'Your tray of seven');
    (PQ.DROPS || []).filter(function (d) { return d.dot; }).forEach(function (d) {
      var on = d.dot === 7 ? signed() : !!open[d.id];
      var li = h('li', on ? 'is-on' : '', null, row);
      h('span', 'lb-tray-dot', null, li).setAttribute('aria-hidden', 'true');
      h('span', 'lb-tray-name', d.title + (on ? '' : ' (to come)'), li);
    });
  }

  function word() {
    var w = S('word');
    if (typeof w === 'string') return w;
    if (w && typeof w.text === 'string') return w.text;
    var o = PQ.MOMENTS && PQ.MOMENTS['rules-word'] && PQ.MOMENTS['rules-word'].options;
    if (w && w.chip != null && o && o[w.chip]) return o[w.chip].label;
    return '';
  }
  function val(a, m) { var x = a && a[m]; return x && typeof x === 'object' && 'v' in x ? x.v : x; } // E stores {moment: {v, sent}}
  function labels(moment, value) {
    var m = PQ.MOMENTS && PQ.MOMENTS[moment]; if (!m || !Array.isArray(value)) return [];
    if (m.kind === 'match') return value.map(function (v, i) { var f = m.options[i]; return f && f.options[v] ? f.options[v].label : ''; });
    return value.map(function (v) { return m.options[v] ? m.options[v].label : ''; }).filter(Boolean);
  }

  var PLAN = [ // the 7-day plan, one job a day, each a prompt in this Library
    ['describe-business', 'Write the 10 lines about your business. Save them.'],
    ['follow-up', 'Send three quiet leads a follow-up.'],
    ['collections', 'Sort what customers owe you, oldest first.'],
    ['lead-sheet', 'Put every open lead in one sheet. Send it to your team as a task.'],
    ['monday-note', 'Set your five Monday numbers and their limits.'],
    ['scheme-finder', 'Make your list of schemes. Send it to your CA.'],
    ['build-my-tool', 'Build a first version of the tool for your irritation.']
  ];
  function personal(grid, rec) {
    var ans = S('answers') || {}, level = (rec.fields && rec.fields.level) || 1;

    // My 7-day plan, by my level
    var plan = h('article', 'sg-pc lb-plan', null, grid);
    h('h3', 'sg-pc-job', 'My 7-day plan', plan);
    h('p', 'sg-pc-name', ['', 'Mild: pick any one', 'Medium: one a day', 'Fire: one a day, and we call to ask how it went'][level], plan);
    var ol = h('ol', 'lb-days', null, plan), fixFirst = rec.more && rec.more.fix;
    var days = PLAN.slice();
    var FIXP = { Sales: 'follow-up', Voice: 'content-engine', Cash: 'collections', Schemes: 'scheme-finder', People: 'staff-answers', Monday: 'monday-note' };
    if (fixFirst && FIXP[fixFirst]) { // the function I said to fix first goes on day 2
      days = days.filter(function (d) { return d[0] !== FIXP[fixFirst]; });
      days.splice(1, 0, [FIXP[fixFirst], 'Start with what you said to fix first: ' + fixFirst + '.']);
      days = days.slice(0, 7);
    }
    days.forEach(function (d, i) {
      var li = h('li', null, null, ol); h('strong', '', 'Day ' + (i + 1) + '. ', li);
      var a = h('a', null, d[1], li); a.href = '#p-' + d[0];
    });

    var w = word();
    if (w) PQ.share.promptCard(grid, 'build-my-tool', { title: 'My build brief: ' + w, fill: { word: w } });
    var five = labels('monday-five', val(ans, 'monday-five'));
    if (five.length) {
      var f = {}; five.forEach(function (x, i) { f['n' + (i + 1)] = x; });
      PQ.share.promptCard(grid, 'monday-note', { title: 'My Monday note', fill: f });
    }
    var sm = val(ans, 'schemes-match');
    if (Array.isArray(sm)) {
      var lab = labels('schemes-match', sm);
      var card = PQ.share.promptCard(grid, 'scheme-finder', { title: 'My scheme list', fill: { state: lab[2], business: lab[1], need: lab[3] } });
      var rows = PQ.schemes && PQ.schemes.match ? PQ.schemes.match(sm) : ((PQ.SCHEMES && PQ.SCHEMES.rows) || []);
      if (card && rows.length) {
        var ul = h('ul', 'lb-schemes', null), note = card.querySelector('.sg-pc-line');
        rows.slice(0, 6).forEach(function (r) { var li = h('li', null, null, ul), a = h('a', null, r.name, li); a.href = r.link; a.target = '_blank'; a.rel = 'noopener'; });
        card.insertBefore(ul, note ? note.nextSibling : null);
        h('p', 'sg-note', 'Worth checking with your CA. Not a promise you qualify. ' + ((PQ.SCHEMES && PQ.SCHEMES.note) || ''), card);
      }
    }
    if (!w && !five.length && !Array.isArray(sm)) {
      var e = h('article', 'sg-pc lb-empty', null, grid);
      h('h3', 'sg-pc-job', 'More of your own set comes from the hall', e);
      h('p', 'sg-pc-line', 'Your build brief, your Monday note and your scheme list fill in from your answers at the talk, on this phone. Here, start with Which three first: it asks six questions and gives you three tools and a 7-day plan with names on it.', e);
      PQ.share.promptCard(grid, 'start-here');
    }
  }

  // ---------- prompts ----------
  var cards = [], fn = 'All';
  function prompts() {
    var grid = $('lb-grid'), fns = $('lb-fns'); if (!grid) return;
    var list = ITEMS.filter(function (x) { return x.kind !== 'proposed' && x.starter; });
    list.sort(order);
    ['All'].concat(FNS.filter(function (f) { return list.some(function (x) { return x.fn === f; }); })).forEach(function (f) {
      var b = h('button', 'lb-fn', f, fns); b.type = 'button'; b.setAttribute('aria-pressed', String(f === 'All'));
      b.addEventListener('click', function () { fn = f; [].forEach.call(fns.children, function (c) { c.setAttribute('aria-pressed', String(c === b)); }); filter(); });
    });
    list.forEach(function (x) {
      var c = PQ.share.promptCard(grid, x.id);
      if (!c) return;
      var tag = h('p', 'lb-fn-tag', x.fn); c.insertBefore(tag, c.firstChild);
      cards.push({ el: c, fn: x.fn, text: [x.job, x.name, x.line, x.fn, x.starter, x.description].join(' ').toLowerCase() });
    });
    $('lb-q').addEventListener('input', filter);
    filter();
  }
  function filter() {
    var q = ($('lb-q').value || '').trim().toLowerCase(), words = q.split(/\s+/).filter(Boolean), n = 0;
    cards.forEach(function (c) {
      var show = (fn === 'All' || c.fn === fn) && words.every(function (w) { return c.text.indexOf(w) > -1; });
      c.el.hidden = !show; if (show) n++;
    });
    var out = $('lb-count'); out.textContent = '';
    if (n) out.textContent = n + (n === 1 ? ' system' : ' systems') + (fn !== 'All' ? ' for ' + fn : '') + (q ? ' matching "' + q + '"' : '') + '.';
    else {
      out.textContent = 'Nothing for "' + q + '" yet. Say the job in your own words to Find the right tool. ';
      var b = h('button', 'sg-link', 'Show it', out); b.type = 'button';
      b.addEventListener('click', function () { $('lb-q').value = 'right tool'; fn = 'All'; [].forEach.call($('lb-fns').children, function (c) { c.setAttribute('aria-pressed', String(c.textContent === 'All')); }); filter(); });
    }
  }

  // ---------- skills, templates, proposed ----------
  // Signed: real download links. Not signed: one plain line per row, and one pledge button per section (not 20).
  function gate(parent, label, href, ref, main) {
    if (signed()) {
      var a = h('a', 'sg-btn lb-get' + (main ? ' sg-btn-main' : ' sg-btn-quiet'), null, parent); a.href = href; a.setAttribute('download', '');
      a.appendChild(PQ.share.icon('down')); h('span', '', label, a);
      a.addEventListener('click', function () { PQ.share.log('download', ref); });
      return a;
    }
    if (main) { var b = h('button', 'sg-btn sg-btn-main lb-get', 'Take the pledge to download', parent); b.type = 'button'; b.addEventListener('click', openSign); return b; }
    return h('p', 'lb-lockline lb-get', 'After the pledge', parent);
  }
  function skills() {
    var box = $('lb-skills'); if (!box) return; box.textContent = '';
    var full = h('div', 'lb-full', null, box);
    h('div', 'lb-orb lb-orb-card', null, full).setAttribute('aria-hidden', 'true');
    h('h3', 'lb-h3', 'The whole pack', full);
    h('p', 'lb-sec-sub', 'Ten skills, every sheet and the install guide. One zip.' + (signed() ? '' : ' Free with the pledge.'), full);
    if (PQ.PACK && PQ.PACK.fullZip) gate(full, 'Download the full pack', PQ.PACK.fullZip, 'full', true);
    var ul = h('ul', 'lb-skill-list', null, box);
    ITEMS.filter(function (x) { return x.kind === 'skill'; }).sort(order).forEach(function (x) {
      var li = h('li', null, null, ul);
      h('p', 'lb-fn-tag', x.fn, li);
      h('h3', 'lb-skill-job', x.job, li);
      var meta = h('p', 'lb-skill-meta', x.name + ' · ', li);
      if (x.example) { var e = h('a', null, 'See an example', meta); e.href = x.example; }
      gate(li, 'Download zip', x.zip, x.name);
    });
    var tl = $('lb-tpls'); tl.textContent = '';
    var seen = {};
    ITEMS.slice().sort(order).forEach(function (x) {
      (x.templates || []).forEach(function (t) {
        if (seen[t.href]) return; seen[t.href] = 1;
        var li = h('li', null, null, tl), nm = h('span', 'lb-tpl-name', t.name, li);
        h('span', 'lb-tpl-type', (t.type || t.href.split('.').pop()).toUpperCase(), nm);
        h('span', 'lb-tpl-for', 'For ' + x.job, li);
        gate(li, 'Download', t.href, t.href.split('/').pop());
      });
    });
    var pl = $('lb-proposed'); pl.textContent = '';
    ITEMS.filter(function (x) { return x.kind === 'proposed'; }).forEach(function (x) {
      var li = h('li', null, null, pl);
      h('strong', '', x.job, li); h('span', 'sg-pc-name', x.name, li);
      h('span', 'lb-soon', 'Proposed. Coming to the early list in January.', li);
    });
  }

  function deepLink() {
    var m = /^#p-([a-z0-9-]+)$/.exec(location.hash); if (!m) return;
    var c = document.getElementById('p-' + m[1]); if (!c) return;
    c.hidden = false; var d = c.querySelector('details'); if (d) d.open = true;
    c.classList.add('is-target');
    c.scrollIntoView({ block: 'center' });
  }

  function start() {
    you(false); prompts(); skills(); deepLink();
    window.addEventListener('hashchange', deepLink);
    if (PQ.bus) PQ.bus.on('sign:done', function (x) {
      if (x && x.queued) { you(true); skills(); }
    });
  }
  PQ.library = { openSign: openSign, render: start };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(window.PQ = window.PQ || {});
