// owner: G
// WhatsApp-first sharing (plan 4.8) and the one prompt card every page uses (7.4: E's companion and G's Library both
// call PQ.share.promptCard). Every share works with no server: wa.me link first, then the phone's share sheet, then copy.
// Untrusted text (names typed here, codes from the URL) only ever goes through textContent, value or fillText (7.3).
// API: PQ.share.wa(text, number) -> href   .delegate(taskId, opts) -> element   .promptCard(el, promptId, opts) -> element
//      .pledgeCard(el) -> element   .copy(text) -> Promise<bool>   .link(path) -> absolute url with my ?r= code
(function (PQ) {
  var CODE = /^[A-Z2-9]{6}$/;

  function h(tag, cls, text, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  // Small authored icons, one stroke weight. Static markup of ours, never user text.
  var ICON = {
    copy: '<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    open: '<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
    send: '<path d="M4 12.5a8 8 0 1 1 3.3 6.5L4 20l1-3.2a8 8 0 0 1-1-4.3z"/><path d="M9.5 10.5c.5 2 2 3.5 4 4l1.2-1.2 2 1-.4 1.4c-3.6.4-7.6-3.6-7.2-7.2l1.4-.4 1 2z"/>',
    down: '<path d="M12 4v11"/><path d="M7 10l5 5 5-5"/><path d="M5 20h14"/>',
    share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>'
  };
  function icon(name) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'sg-ic');
    s.innerHTML = ICON[name];
    return s;
  }
  function btn(cls, label, ic, parent) {
    var b = h('button', cls, null, parent); b.type = 'button';
    if (ic) b.appendChild(icon(ic));
    h('span', '', label, b);
    return b;
  }
  function anchor(cls, label, ic, href, parent) {
    var a = h('a', cls, null, parent); a.href = href; a.target = '_blank'; a.rel = 'noopener';
    if (ic) a.appendChild(icon(ic));
    h('span', '', label, a);
    return a;
  }

  function base() {
    var b = PQ.META && PQ.META.base;
    return /^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(b || '') ? b : location.origin; // PQ.META.base (decided 2 Dec); a bad value falls back to this site's own address
  }
  function code() { var me = PQ.store && PQ.store.get('me'); return me && CODE.test(me.code) ? me.code : null; }
  function link(path) { var c = code(); return base() + path + (c ? (path.indexOf('?') > -1 ? '&' : '?') + 'r=' + c : ''); }
  function digits(n) { var d = String(n || '').replace(/\D/g, ''); return d.length >= 10 && d.length <= 15 ? d : ''; }
  function wa(text, number) { return 'https://wa.me/' + digits(number) + '?text=' + encodeURIComponent(text); }
  function log(k, ref, meta) { try { if (PQ.net && PQ.net.send) PQ.net.send('log', { k: k, ref: ref, meta: meta || null }); } catch (e) {} }
  function emit(what, channel) { if (PQ.bus) PQ.bus.emit('share:click', { what: what, channel: channel }); }

  function copy(text) {
    function old() {
      var t = h('textarea', 'sg-offscreen', null, document.body); t.value = text; t.setAttribute('readonly', '');
      t.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} t.remove(); return ok;
    }
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return old(); });
    return Promise.resolve(old());
  }
  function fill(text, values) {
    return !values ? text : text.replace(/\{([a-z0-9]+)\}/gi, function (m, k) { var v = values[k]; return v == null || v === '' ? m : String(v); });
  }
  function ai(text) {
    var q = encodeURIComponent(text);
    return { chatgpt: 'https://chatgpt.com/?q=' + q, claude: 'https://claude.ai/new?q=' + q }; // [VERIFY] on iPhone and Android, signed in and out (4.4)
  }
  function taskFor(promptId) {
    var T = PQ.TASKS || {}, k;
    for (k in T) if (T[k].prompt === promptId && k !== 'ca') return k;
    return null;
  }

  // The delegate card (4.8): boss's voice, one task, one deadline, one link, under 400 characters.
  function delegate(taskId, opts) {
    opts = opts || {};
    var t = (PQ.TASKS || {})[taskId]; if (!t) return h('div');
    var box = h('div', 'sg-dl'), id = 'sg-dl-' + taskId + '-' + Math.random().toString(36).slice(2, 6);
    var lab = h('label', 'sg-label', 'Who is it for?', box); lab.htmlFor = id + '-n';
    var name = h('input', 'sg-input', null, box); name.id = id + '-n'; name.maxLength = 30; name.autocomplete = 'off';
    name.placeholder = 'First name, e.g. Ravi (' + t.to + ')';
    var dl = h('fieldset', 'sg-chips sg-dl-when', null, box); h('legend', 'sg-label', 'By when?', dl);
    var when = t.deadline || 'Friday';
    [when, 'Monday', 'the 7th day'].filter(function (v, i, a) { return a.indexOf(v) === i; }).forEach(function (v, i) {
      var l = h('label', 'sg-chip', null, dl), r = h('input', null, null, l);
      r.type = 'radio'; r.name = id + '-w'; r.value = v; r.checked = !i;
      h('span', '', v === 'the 7th day' ? 'In 7 days' : 'By ' + v, l);
    });
    var msg = h('p', 'sg-dl-msg', null, box); msg.setAttribute('aria-live', 'polite');
    var acts = h('div', 'sg-acts', null, box);
    var send = anchor('sg-btn sg-btn-wa', 'Send on WhatsApp', 'send', '#', acts);
    var cp = btn('sg-btn sg-btn-quiet', 'Copy', 'copy', acts);
    var shareB = navigator.share ? btn('sg-btn sg-btn-quiet', 'Share', 'share', acts) : null;
    var note = h('p', 'sg-note', null, box); note.setAttribute('aria-live', 'polite');

    function text() {
      var who = name.value.trim().replace(/\s+/g, ' ');
      var w = (dl.querySelector('input:checked') || {}).value || when;
      return t.msg.replace('{name}', who || 'Hi').replace('{deadline}', w).replace('{link}', link('/t/' + taskId));
    }
    function update() { var s = text(); msg.textContent = s; send.href = wa(s); }
    name.addEventListener('input', update); dl.addEventListener('change', update);
    send.addEventListener('click', function () { emit('delegate', 'wa'); }); // net logs share:click (7.4)
    cp.addEventListener('click', function () { copy(text()).then(function (ok) { note.textContent = ok ? 'Copied. Paste it in any chat.' : 'Press and hold the message above to copy it.'; }); log('delegate', taskId, { ch: 'copy' }); });
    if (shareB) shareB.addEventListener('click', function () { navigator.share({ text: text() }).catch(function () {}); emit('delegate', 'sheet'); });
    update();
    return box;
  }

  // The prompt card: Copy, Open in my AI, Send to my team. opts: {fill: {blank: value}, send: true, title, open}.
  function promptCard(el, promptId, opts) {
    opts = opts || {};
    var p = (PQ.PROMPTS || {})[promptId];
    if (!p) { var it = ((PQ.PACK && PQ.PACK.items) || []).filter(function (x) { return x.id === promptId; })[0]; p = it; }
    if (!p || !p.starter) return null;
    var text = fill(p.starter, opts.fill);
    var card = h('article', 'sg-pc'); card.id = 'p-' + promptId;
    var head = h('header', 'sg-pc-head', null, card);
    h('h3', 'sg-pc-job', opts.title || p.job, head);
    if (p.skill) h('p', 'sg-pc-name', p.skill, head);
    if (p.line) h('p', 'sg-pc-line', p.line, card);
    var det = h('details', 'sg-pc-prompt', null, card); if (opts.open) det.open = true;
    h('summary', '', 'See the prompt', det);
    var pre = h('pre', 'sg-pc-text', text, det); pre.tabIndex = 0;

    var acts = h('div', 'sg-acts', null, card);
    var cp = btn('sg-btn', 'Copy', 'copy', acts);
    var op = btn('sg-btn sg-btn-quiet', 'Open in my AI', 'open', acts); op.setAttribute('aria-expanded', 'false');
    var task = opts.send === false ? null : taskFor(promptId);
    var sd = opts.send === false ? null : btn('sg-btn sg-btn-quiet', 'Send to my team', 'send', acts);
    if (sd) sd.setAttribute('aria-expanded', 'false');

    var aiBox = h('div', 'sg-pc-ai', null, card); aiBox.hidden = true; aiBox.id = card.id + '-ai';
    op.setAttribute('aria-controls', aiBox.id);
    var links = ai(text);
    anchor('sg-btn sg-btn-quiet', 'ChatGPT', 'open', links.chatgpt, aiBox).addEventListener('click', function () { log('open_ai', promptId, { ai: 'chatgpt' }); });
    anchor('sg-btn sg-btn-quiet', 'Claude', 'open', links.claude, aiBox).addEventListener('click', function () { log('open_ai', promptId, { ai: 'claude' }); });
    h('p', 'sg-note', 'If the prompt does not show up there, come back, tap Copy and paste it.', aiBox);

    var team = null;
    if (sd) {
      team = h('div', 'sg-pc-team', null, card); team.hidden = true; team.id = card.id + '-team';
      sd.setAttribute('aria-controls', team.id);
    }
    var note = h('p', 'sg-note sg-pc-status', null, card); note.setAttribute('aria-live', 'polite');

    function toggle(b, box) {
      var open = box.hidden; box.hidden = !open; b.setAttribute('aria-expanded', String(open));
      [[op, aiBox], [sd, team]].forEach(function (x) { if (x[0] && x[0] !== b && x[1]) { x[1].hidden = true; x[0].setAttribute('aria-expanded', 'false'); } });
      return open;
    }
    cp.addEventListener('click', function () {
      copy(text).then(function (ok) {
        note.textContent = ok ? 'Copied. Paste it into ChatGPT, Claude, Gemini or Meta AI.' : 'Press and hold the prompt to copy it.';
        if (!ok) det.open = true;
        cp.classList.toggle('is-done', ok);
      });
      log('copy', promptId);
    });
    op.addEventListener('click', function () { toggle(op, aiBox); });
    if (sd) sd.addEventListener('click', function () {
      if (toggle(sd, team) && !team.firstChild) {
        if (task) team.appendChild(delegate(task));
        else { // no task card for this prompt: send the prompt itself
          var s = 'Try this AI prompt: ' + p.job + '.\n\n' + text + '\n\nMore tools: ' + link('/library');
          var a = anchor('sg-btn sg-btn-wa', 'Send on WhatsApp', 'send', wa(s), team);
          a.addEventListener('click', function () { emit('prompt:' + promptId, 'wa'); });
        }
      }
    });
    if (el) el.appendChild(card);
    return card;
  }

  // The pledge card (4.8, owner ruling 3): my mark, my business name if I choose, one line. Drawn on a canvas.
  function pledgeCard(el) {
    var sg = PQ.store && PQ.store.get('sign');
    if (!sg || !sg.dots) return null;
    var box = h('div', 'sg-card'), cv = h('canvas', 'sg-card-canvas', null, box);
    cv.width = 1080; cv.height = 1080; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'My pledge card: my mark and "I took the Bharat AI Pledge with Prequate".');
    var opt = h('label', 'sg-tick', null, box), cb = h('input', null, null, opt); cb.type = 'checkbox'; cb.checked = true;
    h('span', '', 'Show my business name on the card', opt);
    var acts = h('div', 'sg-acts', null, box);
    var shareB = btn('sg-btn', 'Share my pledge card', 'share', acts);
    var save = anchor('sg-btn sg-btn-quiet', 'Save', 'down', '#', acts); save.removeAttribute('target'); save.download = 'my-bharat-ai-pledge.png';
    var waA = anchor('sg-btn sg-btn-quiet', 'Send on WhatsApp', 'send', '#', acts);
    var note = h('p', 'sg-note', null, box); note.setAttribute('aria-live', 'polite');
    var line = 'I took the Bharat AI Pledge with Prequate';
    var words = line + '. ' + ((PQ.META && PQ.META.pledgeText) || '') + '\nFree Prequate AI tools for Indian businesses: ' + link('/library');
    waA.href = wa(words);
    waA.addEventListener('click', function () { emit('pledge', 'wa'); });

    function css(v, fb) { var x = getComputedStyle(box).getPropertyValue(v).trim(); return x || fb; }
    function paint() {
      var c = cv.getContext('2d'), W = 1080, ink = css('--ink', '#1A1512'), brand = css('--line', ''), paper = '#FFFFFF';
      if (!/^#[0-9a-f]{6}$/i.test(brand)) brand = '#FF6900'; // alpha is appended as two hex digits below
      if (!/^#[0-9a-f]{6}$/i.test(ink)) ink = '#1A1512';
      c.fillStyle = paper; c.fillRect(0, 0, W, W);
      var g = c.createRadialGradient(860, 250, 10, 860, 250, 420); // the brand orb, top right
      g.addColorStop(0, brand); g.addColorStop(.3, brand + 'CC'); g.addColorStop(1, brand + '00');
      c.fillStyle = g; c.fillRect(0, 0, W, W);
      // the mark, large, left of centre
      var u = 92, ox = 90, oy = 330;
      c.save(); c.translate(ox, oy);
      for (var d = 0; d < 25; d++) {
        var on = sg.dots.indexOf(d) > -1, x = (d % 5 + .5) * u, y = (((d / 5) | 0) + .5) * u;
        if (on) { var o = c.createRadialGradient(x, y, 0, x, y, u * .42); o.addColorStop(0, brand); o.addColorStop(.35, brand + 'AA'); o.addColorStop(1, brand + '00'); c.fillStyle = o; c.beginPath(); c.arc(x, y, u * .42, 0, 7); c.fill(); }
        c.fillStyle = on ? ink : 'rgba(26,21,18,.22)'; c.beginPath(); c.arc(x, y, on ? 7 : 4, 0, 7); c.fill();
      }
      var d0 = PQ.pad.path(sg.dots, u);
      if (d0 && window.Path2D) { c.strokeStyle = ink; c.lineWidth = 6; c.lineJoin = c.lineCap = 'round'; c.stroke(new Path2D(d0)); }
      c.restore();
      c.fillStyle = ink; c.textBaseline = 'alphabetic';
      c.font = '800 76px "Anek Latin", system-ui, sans-serif';
      c.fillText('I took the', 80, 150); c.fillText('Bharat AI Pledge.', 80, 236);
      c.font = 'italic 56px "Instrument Serif", Georgia, serif';
      c.fillText('With Prequate.', 600, 420 + 140);
      var biz = cb.checked && sg.fields && sg.fields.business ? String(sg.fields.business).slice(0, 40) : '';
      c.font = '600 40px "Anek Latin", system-ui, sans-serif';
      if (biz) c.fillText(biz, 600, 640, 420);
      c.font = '400 30px "Anek Latin", system-ui, sans-serif'; c.fillStyle = 'rgba(26,21,18,.68)';
      c.fillText('AI to work within 7 days.', 600, 700, 420); c.fillText('Teach one person.', 600, 742, 420);
      c.fillText('Prequate  ·  AI for Your Business', 80, 1010);
      try { save.href = cv.toDataURL('image/png'); } catch (e) {}
    }
    function go() { (document.fonts && document.fonts.load ? Promise.all([document.fonts.load('800 76px "Anek Latin"'), document.fonts.load('italic 56px "Instrument Serif"'), document.fonts.load('600 40px "Anek Latin"')]).catch(function () {}) : Promise.resolve()).then(paint); }
    cb.addEventListener('change', go);
    save.addEventListener('click', function () { log('share', 'pledge', { ch: 'save' }); });
    shareB.addEventListener('click', function () {
      emit('pledge', 'sheet');
      cv.toBlob(function (blob) {
        var file = blob && window.File ? new File([blob], 'my-bharat-ai-pledge.png', { type: 'image/png' }) : null;
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], text: words }).catch(function () {});
        } else { note.textContent = 'This browser cannot share pictures. Tap Save, then post it from your photos, or use Send on WhatsApp.'; }
      }, 'image/png');
    });
    go();
    if (el) el.appendChild(box);
    return box;
  }

  PQ.share = { wa: wa, delegate: delegate, promptCard: promptCard, pledgeCard: pledgeCard, copy: copy, link: link, base: base, fill: fill, ai: ai, log: log, icon: icon };
})(window.PQ = window.PQ || {});
