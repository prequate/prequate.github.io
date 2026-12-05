// The Library path: the best few tools on top, the rest unlock one at a time.
// Runs after protocols.js and library.js have drawn the cards (reads prompts.js / pack-data.js only through them).
// Rule: the first TOP items start open; every item you work on (any button or link on an open card, not "Details")
// opens the next locked one. Progress lives in localStorage via PQ.store ('gavs.libpath'). The host sees everything.
(function (PQ) {
  var TOP = ['pp-turbo-prequate', 'pp-business-brain-prequate', 'pp-second-opinion-prequate', 'p-collections'];
  var KEY = 'libpath';
  var SVG = 'http://www.w3.org/2000/svg';
  var IC = { // one stroke weight, 24 box; static markup of ours
    turbo: '<path d="M13 3L5 14h6l-1 7 8-11h-6l1-7z"/>',
    brain: '<path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6"/>',
    loop: '<path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    up: '<path d="M4 18l6-6 4 4 6-8"/><path d="M15 8h5v5"/>',
    ask: '<path d="M4 5h16v11H9l-5 4z"/><path d="M10 9a2 2 0 1 1 2.5 1.9c-.4.2-.5.5-.5 1.1"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
    doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
    cup: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8"/>',
    shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
    hand: '<path d="M4 12h14M13 6l6 6-6 6"/>',
    mark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    flag: '<path d="M5 21V4h12l-2 4 2 4H5"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    star: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8"/>',
    horn: '<path d="M3 10v4h4l7 4V6L7 10z"/><path d="M17 9a4 4 0 0 1 0 6"/>',
    rupee: '<path d="M7 4h10M7 8.5h10M7 4c6 0 6 9 0 9h-.5L15 21"/>',
    bank: '<path d="M3 21h18M4 10h16M12 3l9 5H3zM6 10v8M10 10v8M14 10v8M18 10v8"/>',
    team: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
    tool: '<path d="M15 4a5 5 0 0 0-4.6 6.9L4 17.3V20h2.7l6.4-6.4A5 5 0 0 0 20 9l-3 1-2-2 1-3z"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7"/>',
    open: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.8a4 4 0 0 1 7.7-1.5"/>',
    tick: '<path d="M5 12.5l4.5 4.5L19 7.5"/>'
  };
  var BY_ID = { 'turbo': 'turbo', 'business-brain': 'brain', 'second-opinion': 'loop', 'fresh-eyes': 'eye', 'self-improving': 'up', 'interview-first': 'ask',
    'efficiency': 'check', 'monday-report': 'cal', 'plan-first': 'list', 'write-the-brief': 'doc', 'judge-panel': 'cup', 'always-on-rules': 'shield',
    'handoff-note': 'hand', 'recipe': 'mark', 'save-point': 'flag', 'teach-me': 'bulb' };
  var BY_FN = { 'Start here': 'star', 'Sales': 'chat', 'Voice': 'horn', 'Cash': 'rupee', 'Schemes': 'bank', 'People': 'team', 'Monday': 'cal', 'Build your own': 'tool' };
  var SHORT = { 'staff-answers': 'Answers for staff', 'describe-business': 'Describe my business', 'plain-words': 'Talk to AI plainly' }; // used only when the title runs past 5 words

  function h(tag, cls, text, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function icon(name, cls) {
    var s = document.createElementNS(SVG, 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', cls || 'lp-ic');
    s.innerHTML = IC[name] || IC.star;
    return s;
  }
  function host() {
    try { return !!(sessionStorage.getItem('gavs-host') || sessionStorage.getItem('gavs-admin') || new URLSearchParams(location.search).get('host')); } catch (e) { return false; }
  }
  function load() { var v = PQ.store && PQ.store.get(KEY); return Array.isArray(v) ? v : []; }
  function save(v) { if (PQ.store) PQ.store.set(KEY, v); }

  // ---------- reshape a card: icon, short title, one line, buttons; the rest behind "Details" ----------
  function protoCard(c, top) {
    var head = c.querySelector('.pp-head'), how = c.querySelector('.pp-how');
    var ic = h('span', 'lp-badge-ic'); ic.appendChild(icon(BY_ID[c.id.replace(/^pp-|-prequate$/g, '')]));
    head.insertBefore(ic, head.firstChild);
    var sum = how.querySelector('summary'); sum.textContent = 'Details';
    var demo = c.querySelector('.pp-demo');
    // top cards keep the animated before/after as their picture; the rest fold it into Details
    [top ? null : demo, c.querySelector('.pp-src'), c.querySelector('.pp-when')].forEach(function (e) { if (e) sum.after(e); });
  }
  function promptCard(c) {
    var it = ((PQ.PACK && PQ.PACK.items) || []).filter(function (x) { return 'p-' + x.id === c.id; })[0] || {};
    var head = c.querySelector('.sg-pc-head'), job = c.querySelector('.sg-pc-job'), det = c.querySelector('.sg-pc-prompt');
    var ic = h('span', 'lp-badge-ic'); ic.appendChild(icon(BY_FN[it.fn]));
    head.insertBefore(ic, head.firstChild);
    if (job && SHORT[it.id] && job.textContent.trim().split(/\s+/).length > 5) job.textContent = SHORT[it.id];
    if (det) {
      det.querySelector('summary').textContent = 'Details';
      [c.querySelector('.sg-pc-name'), c.querySelector('.sg-pc-line')].forEach(function (e) { if (e) det.querySelector('summary').after(e); });
    }
  }

  // ---------- the path ----------
  var units = [], prog, hostMode = host();
  function build() {
    var heroEnd = document.querySelector('.lb-hero'); if (!heroEnd || !document.getElementById('pp-grid')) return false;
    var sec = h('section', 'lb-sec lp'); sec.id = 'start'; sec.setAttribute('aria-labelledby', 'lp-h');
    var hd = h('div', 'lb-sec-head', null, sec);
    var t = h('h2', 'lb-h2', 'Start ', hd); t.id = 'lp-h'; h('em', null, 'here', t); t.appendChild(document.createTextNode('.'));
    prog = h('div', 'lp-prog', null, sec); prog.setAttribute('role', 'status');
    var grid = h('div', 'pp-grid lp-grid', null, sec);
    heroEnd.after(sec);

    TOP.forEach(function (id) { var c = document.getElementById(id); if (c) grid.appendChild(c); });
    [].forEach.call(document.querySelectorAll('.pp-card'), function (c) { protoCard(c, TOP.indexOf(c.id) > -1); units.push(c); });
    [].forEach.call(document.querySelectorAll('#start .sg-pc, #lb-grid > .sg-pc'), function (c) { promptCard(c); units.push(c); });
    units.sort(function (a, b) { return a.compareDocumentPosition(b) & 2 ? 1 : -1; }); // page order: "one above" means above on screen
    units.forEach(function (c) {
      c.classList.add('lp-unit');
      var tag = h('p', 'lp-tag'); (c.querySelector('.pp-head, .sg-pc-head')).appendChild(tag);
    });
    document.addEventListener('click', work);
    return true;
  }
  function openSet() {
    var done = load(), ids = units.map(function (c) { return c.id; });
    var n = TOP.length + done.filter(function (id) { return ids.indexOf(id) > -1; }).length, open = {};
    units.forEach(function (c, i) { open[c.id] = hostMode || i < n || done.indexOf(c.id) > -1; });
    return { open: open, done: done };
  }
  function paint(fresh) {
    var s = openSet(), total = units.length, count = 0, next = true;
    units.forEach(function (c) {
      var on = s.open[c.id], did = s.done.indexOf(c.id) > -1, tag = c.querySelector('.lp-tag');
      if (on) count++;
      c.classList.toggle('lp-locked', !on); c.classList.toggle('lp-done', did);
      c.classList.toggle('lp-next', !on && next); c.inert = !on;
      if (fresh && fresh === c.id) { c.classList.add('lp-new'); setTimeout(function () { c.classList.remove('lp-new'); }, 1600); }
      tag.textContent = '';
      tag.appendChild(icon(did ? 'tick' : on ? 'open' : 'lock', 'lp-tag-ic'));
      h('span', null, did ? 'Done' : on ? (hostMode ? 'Open' : 'Use to unlock more') : (next ? 'Next' : 'Locked'), tag);
      if (!on) next = false;
    });
    prog.textContent = '';
    prog.appendChild(icon(count < total ? 'lock' : 'open', 'lp-prog-ic'));
    var c = h('p', 'lp-count', null, prog); h('b', null, String(count), c); c.appendChild(document.createTextNode(' of ' + total + ' open'));
    h('p', 'lp-hint', hostMode ? 'Host view: all open.' : count < total ? 'Use any open tool to unlock the next.' : 'All open. Well done.', prog);
    var dots = h('ol', 'lp-dots', null, prog); dots.setAttribute('aria-hidden', 'true');
    units.forEach(function (u) { h('li', s.done.indexOf(u.id) > -1 ? 'is-done' : s.open[u.id] ? 'is-open' : '', null, dots); });
  }
  function work(e) {
    var b = e.target.closest && e.target.closest('a, button'); if (!b || b.closest('summary')) return;
    var c = b.closest('.lp-unit'); if (!c || c.classList.contains('lp-locked')) return;
    var done = load(); if (done.indexOf(c.id) > -1) return;
    var before = openSet().open;
    done.push(c.id); save(done);
    var after = openSet().open, fresh = null;
    units.forEach(function (u) { if (!before[u.id] && after[u.id]) fresh = u.id; });
    paint(fresh);
  }

  function start() { if (build()) paint(); }
  PQ.libpath = { units: function () { return units.map(function (c) { return c.id; }); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(window.PQ = window.PQ || {});
