// owner: G
// The delegate task page, /t/<task>?r=<code> (plan 4.8). The task comes from the path and must be a key of PQ.TASKS;
// the sender's code comes from ?r= and must match ^[A-Z2-9]{6}$ (7.3). Anything else is ignored.
// "Done" adds one to the sender's "tasks done by my team" count (gavs_task_done), once per browser, and never waits.
(function (PQ) {
  function h(tag, cls, text, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  var m = /^\/t\/([a-z0-9-]{2,24})\/?$/.exec(location.pathname);
  var id = m && PQ.TASKS && Object.prototype.hasOwnProperty.call(PQ.TASKS, m[1]) ? m[1] : null;
  var r = new URLSearchParams(location.search).get('r');
  var code = r && /^[A-Z2-9]{6}$/.test(r) ? r : null;

  function start() {
    var main = document.getElementById('task'); if (!main) return;
    var lib = document.getElementById('tk-lib');
    if (lib && code) lib.href = '/library?r=' + code;
    if (code && PQ.store) PQ.store.set('ref', code);
    if (!id) {
      main.querySelector('.tk-ask').textContent = 'This task link is not complete.';
      h('p', 'tk-lead', 'Ask your colleague to send it again. Meanwhile every tool and prompt is free in the Library.', main);
      var a = h('a', 'sg-btn sg-btn-main', 'Open the Library', main); a.href = lib ? lib.href : '/library';
      return;
    }
    var t = PQ.TASKS[id];
    document.title = t.title + ' · A task for you';
    h('h2', 'tk-title', t.title + '.', main);
    var meta = h('p', 'tk-meta', null, main);
    h('span', null, 'About ' + t.minutes + ' minutes', meta); h('span', null, t.steps.length + ' steps', meta); h('span', null, 'Works in any AI app', meta);

    var ol = h('ol', 'tk-steps', null, main);
    t.steps.forEach(function (s) { h('li', null, s, ol); });

    var pbox = h('section', 'tk-prompt', null, main); pbox.setAttribute('aria-label', 'The ready prompt');
    h('h3', 'lb-h3', 'The ready prompt', pbox);
    PQ.share.promptCard(pbox, t.prompt, { send: false, open: true });

    // The files for this task: its own prompt's, and those of the drop that carries this task (sales: the lead sheet too).
    var ids = [t.prompt];
    (PQ.DROPS || []).forEach(function (d) { if (d.task === id) ids = ids.concat(d.prompts || []); });
    var files = [], seen = {};
    ((PQ.PACK && PQ.PACK.items) || []).forEach(function (x) {
      if (ids.indexOf(x.id) > -1) (x.templates || []).forEach(function (f) { if (!seen[f.href]) { seen[f.href] = 1; files.push(f); } });
    });
    if (files.length) {
      var tb = h('section', 'tk-tpl', null, main);
      h('h3', 'lb-h3', files.length > 1 ? 'Files to start from' : 'The file to start from', tb);
      var acts = h('div', 'sg-acts', null, tb);
      files.forEach(function (f) {
        var a = h('a', 'sg-btn sg-btn-quiet', null, acts); a.href = f.href; a.setAttribute('download', '');
        a.appendChild(PQ.share.icon('down')); h('span', '', f.name + ' (' + (f.type || f.href.split('.').pop()).toUpperCase() + ')', a);
        a.addEventListener('click', function () { PQ.share.log('download', f.href.split('/').pop()); });
      });
    }

    var dn = h('section', 'tk-done', null, main);
    var key = 'taskdone.' + id + '.' + (code || '-');
    var b = h('button', 'sg-btn sg-btn-main', 'I did it', dn); b.type = 'button';
    var st = h('p', 'tk-done-note', null, dn); st.setAttribute('role', 'status');
    function shown() {
      var done = PQ.store && PQ.store.get(key);
      b.disabled = !!done;
      b.textContent = done ? 'Done' : 'I did it';
      st.textContent = done ? (code ? 'Thank you. Your colleague will see one more task done by the team.' : 'Thank you. Tell your colleague it is done.')
        : 'Tap when it is done. ' + (code ? 'Your colleague sees one more task done by the team.' : '');
    }
    b.addEventListener('click', function () {
      if (PQ.store) PQ.store.set(key, Date.now());
      if (code && PQ.net && PQ.net.send) { try { PQ.net.send('task_done', { p_code: code, p_task: id }); } catch (e) {} }
      shown();
    });
    shown();
  }
  PQ.task = { id: id, code: code };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(window.PQ = window.PQ || {});
