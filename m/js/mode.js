// owner: B
// The URL picks the page and the mode (plan 4.1). Sets <html data-mode>, the session and the reduced-motion flag,
// and emits mode:change once every deferred script has run (DOMContentLoaded), so every listener hears it.
//   /?stage -> stage   /?notes -> notes   /?desk -> desk   / -> free   /join -> phone   /library   /t/<task> -> task
// Any mode takes ?s=<session>, checked against ^[a-z0-9-]{3,32}$ (plan 7.3); anything else is ignored.
(function (PQ) {
  var q = new URLSearchParams(location.search);
  var path = location.pathname.replace(/\.html$/, '');
  var mode = /^\/join\/?$/.test(path) ? 'phone'
    : /^\/library\/?$/.test(path) ? 'library'
    : /^\/t(\/|$)/.test(path) ? 'task'
    : q.has('stage') ? 'stage' : q.has('notes') ? 'notes' : q.has('desk') ? 'desk' : 'free';

  var liveId = (PQ.META && PQ.META.session) || 'gavs26-ai';
  var s = q.get('s');
  var session = (s && /^[a-z0-9-]{3,32}$/.test(s)) ? s : liveId;
  var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;

  PQ.mode = {
    get: function () { return mode; },
    session: session,
    reduce: !!(mq && mq.matches),
    // Links between windows (notes, desk) keep ?s=, so a rehearsal never drives the live session.
    url: function (m) { return '/?' + m + (session !== liveId ? '&s=' + session : ''); }
  };
  if (mq && mq.addEventListener) mq.addEventListener('change', function (e) { PQ.mode.reduce = e.matches; });

  document.documentElement.setAttribute('data-mode', mode);
  document.addEventListener('DOMContentLoaded', function () { if (PQ.bus) PQ.bus.emit('mode:change', { mode: mode }); });
})(window.PQ = window.PQ || {});
