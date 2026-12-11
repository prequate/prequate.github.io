// The Library opens only after the Bharat AI Pledge on the main site (localStorage "gavs-pledge", same origin).
// Signed there: the Library treats you as signed. Not signed: a lock card sends you to sign first.
(function () {
  var lead = null; try { lead = JSON.parse(localStorage.getItem('gavs-pledge') || 'null'); } catch (e) {}
  var PQ = window.PQ || (window.PQ = {});
  if (lead && lead.name) {
    var s = PQ.sign; if (!s) return;
    var st = s.state, dt = s.data;
    s.state = function () { var v = st(); return v === 'none' ? 'sent' : v; };
    s.data = function () { return dt() || {client_id: String(lead.id || 'local'), sent: true, fields: {name: lead.name, consent: {updates: !!lead.news}}}; };
    return;
  }
  document.documentElement.classList.add('lb-locked');
  var w = document.createElement('div'); w.className = 'lb-lock'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-labelledby', 'lbl-h');
  w.innerHTML = '<div class="lb-lockc"><span class="lb-lockic" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span>' +
    '<h2 id="lbl-h">The Library opens when you <em>sign the pledge</em>.</h2><p>24 skills and prompts, plug-and-play. One minute to sign. Free.</p>' +
    '<a class="lb-lockb" href="/?pledge=1">Sign the pledge and open it</a></div>';
  document.addEventListener('DOMContentLoaded', function () { document.body.appendChild(w); [].forEach.call(document.querySelectorAll('body > header, body > main, #library, .lb-skip'), function (x) { x.setAttribute('inert', ''); x.setAttribute('aria-hidden', 'true'); }); /* nothing behind the lock card takes a tap or a Tab */ w.querySelector('a').focus(); });
})();
