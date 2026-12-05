// owner: E
// The phone's cards (plan 4.3 to 4.5): the seven moment kinds, the drops, the stop cards, the tray.
// PQ.cards.show(momentId, host?, x?)  one moment card (host defaults to #card)
// PQ.cards.tray(el)                   the tray of seven dots; redraws on drop:land, sign:done, net:sent
// PQ.cards.drop(host, dropId)         one drop's gifts
// Rules: no tap waits for the network (an answer is saved, shown as counted, then queued by net.js on moment:answer).
// Text typed by a person, or from a URL, is only ever set with textContent (7.3). innerHTML is used only for our own
// data.js words, which may hold <em>.
(function (PQ) {
  var store = PQ.store, bus = PQ.bus;
  var LANGS = [['en', 'English'], ['kn', 'ಕನ್ನಡ'], ['te', 'తెలుగు'], ['hi', 'हिन्दी']];
  var GAPS = [['d7', 'About a week ago'], ['d30', 'About a month ago'], ['last', 'Longer. Last try.']];
  var EXEMPT = { leak: 1 };                                // answer may change after the reveal (and tap, do)

  // ---------------------------------------------------------------- small helpers
  function h(tag, a, kids) {
    var e = document.createElement(tag), k;
    a = a || {};
    for (k in a) {
      var v = a[k];
      if (v == null || v === false) continue;
      if (k === 'text') e.textContent = v;
      else if (k === 'html') e.innerHTML = v;              // our own data.js only
      else if (k === 'class') e.className = v;
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    [].concat(kids || []).forEach(function (c) { if (c != null && c !== false) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }
  function M(id) { return (PQ.MOMENTS || {})[id]; }
  function answers() { return store.get('answers') || {}; }
  function ans(id) { var a = answers()[id]; return a ? a.v : null; }
  function setAns(id, v) {
    var a = answers(); a[id] = { v: v, sent: false, at: Date.now() }; store.set('answers', a);
    if (bus) bus.emit('moment:answer', { id: id, value: v });
  }
  function results(id) { return (store.get('results') || {})[id] || null; }
  function draft(key, val) {
    var d = store.get('draft') || {};
    if (arguments.length < 2) return d[key];
    if (val === null || val === '') delete d[key]; else d[key] = val;
    store.set('draft', d);
  }
  function me() { return PQ.net && PQ.net.me ? PQ.net.me() : (store.get('me') || {}); }
  function signed() {
    var s = store.get('sign');
    return !!(me().pack || (s && (s.sent || s.queued || s.done)) || (PQ.sign && typeof PQ.sign.state === 'function' && /^(queued|sent)$/.test(PQ.sign.state() || '')));
  }
  function trim1(x) { return String(Math.round(x * 10) / 10); }
  function inr(n) {
    n = Math.round(+n || 0);
    if (n >= 1e7) return '₹' + trim1(n / 1e7) + ' crore';
    if (n >= 1e5) return '₹' + trim1(n / 1e5) + ' lakh';
    return '₹' + n.toLocaleString('en-IN');
  }
  function fill(s, t) {                                    // {tokens} in a plain string; unknown ones stay
    return String(s || '').replace(/\{([\w.\-]+)\}/g, function (m, k) { return t[k] != null ? t[k] : m; });
  }
  function label(o) { return o ? (o.text ? o.label + ': ' + o.text : o.label) : ''; }
  function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function base() {
    var b = PQ.META && PQ.META.base;
    return b && !/[<>]/.test(b) ? b.replace(/\/+$/, '') : location.origin;
  }
  function log(k, ref) { if (PQ.net && PQ.net.send) PQ.net.send('log', { k: k, ref: String(ref || '').slice(0, 40) }); }
  function ok(text) { return h('p', { class: 'ph-ok', role: 'status', text: text }); }
  function kick(text) { return h('p', { class: 'ph-k', text: text }); }
  function wa(text) { return 'https://wa.me/?text=' + encodeURIComponent(text); }

  // ---------------------------------------------------------------- prompt card
  // The prompt card is G's (PQ.share.promptCard: Copy, Open in my AI, Send to my team). If share.js did not load,
  // this plain floor is used: the prompt in a box to long-press, Open, Copy (4.4).
  function prompt(id, fills, opts) {
    var P = (PQ.PROMPTS || {})[id];
    var box = h('div', { class: 'ph-prompt' });
    if (!P) return box;
    if (PQ.share && typeof PQ.share.promptCard === 'function') {
      try { PQ.share.promptCard(box, id, { fill: fills || null, open: !!(opts && opts.open) }); } catch (e) {}
      if (box.firstChild) { box.className = 'ph-pc'; return box; }
    }
    var text = fill(P.starter, fills || {});
    var pre = h('pre', { class: 'ph-pre', tabindex: '0', text: text });
    var msg = h('p', { class: 'ph-ok', role: 'status' });
    box.appendChild(h('h3', { text: P.job }));
    if (P.skill) box.appendChild(h('p', { class: 'ph-pq', text: P.skill }));
    if (P.line) box.appendChild(h('p', { class: 'ph-line', text: P.line }));
    var det = h('details', { class: 'ph-det' }, [h('summary', { text: 'Show the prompt' }), pre]);
    if (opts && opts.open) det.open = true;
    box.appendChild(det);
    box.appendChild(h('div', { class: 'ph-row' }, [
      h('a', { class: 'ph-btn', href: 'https://chatgpt.com/?q=' + encodeURIComponent(text), target: '_blank', rel: 'noopener', onclick: function () { log('open_ai', id); } }, 'Open in ChatGPT'),
      h('a', { class: 'ph-btn', href: 'https://claude.ai/new?q=' + encodeURIComponent(text), target: '_blank', rel: 'noopener', onclick: function () { log('open_ai', id); } }, 'Open in Claude'),
      h('button', { class: 'ph-btn ph-ghost', type: 'button', onclick: function () {
        log('copy', id);
        copy(text, pre).then(function (y) { msg.textContent = y ? 'Copied. Paste it into your AI.' : 'Press and hold the prompt to copy it.'; det.open = true; });
      } }, 'Copy')
    ]));
    box.appendChild(msg);
    return box;
  }
  function copy(text, el) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return sel(el); });
    return Promise.resolve(sel(el));
  }
  function sel(el) {
    try { var r = document.createRange(); r.selectNodeContents(el); var s = getSelection(); s.removeAllRanges(); s.addRange(r); return document.execCommand('copy'); } catch (e) { return false; }
  }

  // The delegate card is G's (PQ.share.delegate returns the form: name, deadline, WhatsApp). It opens under a button.
  // Floor if share.js did not load: a WhatsApp link with the task, written as the boss (4.8).
  function delegate(task, labelText) {
    var T = (PQ.TASKS || {})[task];
    if (!T) return null;
    if (PQ.share && typeof PQ.share.delegate === 'function') {
      var wrap = h('div', { class: 'ph-dl' }), body = h('div', { class: 'ph-dl-body', hidden: true });
      var b = h('button', { class: 'ph-btn ph-wide', type: 'button', 'aria-expanded': 'false', onclick: function () {
        if (!body.firstChild) { var f = null; try { f = PQ.share.delegate(task); } catch (e) {} if (f && f.nodeType) body.appendChild(f); else body.appendChild(h('a', { class: 'ph-btn ph-wide', href: floorLink(), target: '_blank', rel: 'noopener' }, 'Send on WhatsApp')); }
        body.hidden = !body.hidden; b.setAttribute('aria-expanded', String(!body.hidden));
      } }, labelText || 'Send this to ' + T.to);
      wrap.appendChild(b); wrap.appendChild(body);
      return wrap;
    }
    function floorLink() {
      var c = me().code;
      return wa(fill(T.msg, { name: 'Hello', deadline: T.deadline || 'Friday', link: base() + '/t/' + task + (c ? '?r=' + c : '') }));
    }
    var code = me().code, link = base() + '/t/' + task + (code ? '?r=' + code : '');
    var text = fill(T.msg, { name: 'Hello', deadline: T.deadline || 'Friday', link: link });
    return h('a', { class: 'ph-btn ph-wide', href: wa(text), target: '_blank', rel: 'noopener',
      onclick: function () { if (bus) bus.emit('share:click', { what: 'delegate', channel: 'wa' }); } }, labelText || 'Send this to ' + T.to);
  }

  // ---------------------------------------------------------------- reveal maths
  function median(r) { return r && r.median != null ? Math.round(+r.median) : null; }
  function top(r, m, k) {                                  // the hall's top k options, by count
    if (!r) return [];
    if (r.words) return r.words.slice(0, k).map(function (w) { return wordLabel(w.t, m); });
    if (!r.counts) return [];
    return r.counts.map(function (c, i) { return [c, i]; }).filter(function (x) { return x[0] > 0; })
      .sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; }).slice(0, k)
      .map(function (x) { return m.options[x[1]].label; });
  }
  function wordLabel(t, m) {
    var i = /^#(\d+)$/.exec(t || '');
    return i && m.options[+i[1]] ? m.options[+i[1]].label : t;
  }
  function few(r) {
    if (!r) return null;
    if (r.manual) return 'Show of hands.';
    return r.n < 10 ? 'Fewer than 10 answers: show of hands.' : null;
  }
  function splitRows(r, m) {                               // the hall's split, as a row of dots per option
    var n = (r.counts || []).reduce(function (s, c) { return s + c; }, 0) || 1;
    return h('div', { class: 'ph-split' }, (r.counts || []).map(function (c, i) {
      var p = Math.round(100 * c / n);
      return h('div', { class: 'ph-split-row' }, [
        h('span', { class: 'ph-split-l', text: m.options[i] ? m.options[i].label : String(i + 1) }),
        h('span', { class: 'ph-split-bar', style: '--p:' + p + '%' }),
        h('span', { class: 'ph-split-n num', text: p + '%' })
      ]);
    }));
  }
  function counted(r) { return r && r.n != null ? h('p', { class: 'ph-small num', text: (r.manual ? 'Show of hands' : r.n + ' answers in this hall') + '.' }) : null; }

  // ---------------------------------------------------------------- moment cards (4.4)
  var kinds = {};

  kinds.tap = function (host, id, x) {
    var m = M(id), done = ans(id) === true;
    var dot = me().dot;
    host.appendChild(h('div', { class: 'ph-c ph-tap' }, done ? [
      h('p', { class: 'ph-big', text: dot ? 'You are dot ' + dot + '.' : 'Counted.' }),
      h('p', { class: 'ph-lead', text: dot ? 'Look up. You are on the floor.' : 'Your dot number arrives when your phone has signal.' })
    ] : [
      h('button', { class: 'ph-here', type: 'button', onclick: function () { setAns(id, true); redraw(host, id, x); } }, m.q),
      h('p', { class: 'ph-lead', text: 'One tap. Then look up.' })
    ]));
  };

  kinds.vote = function (host, id, x) {
    var m = M(id), mine = ans(id), r = x.reveal ? (x.results || results(id)) : null;
    var locked = r && mine != null && !EXEMPT[id];
    var c = h('div', { class: 'ph-c' }, [h('h2', { class: 'ph-q', text: m.q })]);
    var opts = h('div', { class: 'ph-opts' });
    m.options.forEach(function (o, i) {
      opts.appendChild(h('button', { class: 'ph-opt' + (o.text ? ' ph-opt-long' : ''), type: 'button', 'aria-pressed': String(mine === i), disabled: locked,
        onclick: function () { setAns(id, i); redraw(host, id, x); } },
        o.text ? [h('b', { text: o.label }), h('span', { text: o.text })] : o.label));
    });
    c.appendChild(opts);
    if (r) {
      c.appendChild(h('p', { class: 'ph-reveal', text: mine != null ? 'You picked ' + m.options[mine].label + '.' : 'The hall has answered.' }));
      if (r.counts) c.appendChild(splitRows(r, m));
      var f = few(r); if (f) c.appendChild(h('p', { class: 'ph-small', text: f }));
      c.appendChild(counted(r));
      if (m.why) c.appendChild(h('p', { class: 'ph-why', text: m.why }));
    } else if (mine != null) c.appendChild(ok('Counted. You can change it until the reveal.'));
    host.appendChild(c);
  };

  kinds.predict = function (host, id, x) {
    var m = M(id), sp = m.spec, ui = m.ui || {}, mine = ans(id) || {};
    var r = x.reveal ? (x.results || results(id)) : null;
    var step = draft(id + '.step') || (mine.own == null ? 'own' : mine.guess == null ? 'guess' : 'done');
    if (r && mine.own != null) step = 'done';
    var c = h('div', { class: 'ph-c' });
    function set(st) { draft(id + '.step', st === 'done' ? null : st); redraw(host, id, x); }
    function pickNum(v) {
      if (step === 'own') { setAns(id, { own: v }); set('guess'); }
      else { setAns(id, { own: mine.own, guess: v }); set('done'); }
    }
    if (step === 'done') {
      c.appendChild(h('h2', { class: 'ph-q', text: m.q }));
      c.appendChild(h('div', { class: 'ph-pair' }, [
        h('div', {}, [h('span', { class: 'ph-small', text: 'Yours' }), h('b', { class: 'ph-num num', text: String(mine.own) })]),
        h('div', {}, [h('span', { class: 'ph-small', text: 'Your guess for the hall' }), h('b', { class: 'ph-num num', text: mine.guess != null ? String(mine.guess) : '?' })])
      ]));
      if (r) {
        var xx = median(r);
        var t = { own: mine.own, guess: mine.guess != null ? mine.guess : '?', x: xx != null ? xx : '?', '10-x': xx != null ? 10 - xx : '?' };
        c.appendChild(h('p', { class: 'ph-reveal', text: fill(m.reveal, t) }));
        if (xx != null && mine.guess != null) {
          var off = Math.abs(mine.guess - xx);
          c.appendChild(h('p', { class: 'ph-lead', text: off === 0 ? 'Your guess was exact.' : 'Your guess was ' + off + ' away.' }));
        }
        var f = few(r); if (f) c.appendChild(h('p', { class: 'ph-small', text: f }));
        c.appendChild(counted(r));
        if (m.why) c.appendChild(h('p', { class: 'ph-why', text: fill(m.why, t) }));
      } else {
        c.appendChild(ok('Locked. The hall\'s answer comes on the big screen.'));
        c.appendChild(h('button', { class: 'ph-link', type: 'button', onclick: function () { set('own'); } }, 'Change my answer'));
      }
      host.appendChild(c); return;
    }
    if (r && mine.own == null && median(r) != null) c.appendChild(h('p', { class: 'ph-reveal', text: 'The hall says ' + median(r) + '. Add yours: it still counts.' }));
    c.appendChild(kick(step === 'own' ? 'Your business' : 'Now guess this hall'));
    c.appendChild(h('h2', { class: 'ph-q', text: step === 'own' ? m.q : (m.q2 || 'Now guess this hall.') }));
    if (ui.buttons || sp.max - sp.min <= 10) {             // eleven number buttons, one tap each
      var g = h('div', { class: 'ph-nums' });
      for (var v = sp.min; v <= sp.max; v++) (function (v) {
        var cur = step === 'own' ? mine.own : mine.guess;
        g.appendChild(h('button', { class: 'ph-n num', type: 'button', 'aria-pressed': String(cur === v), onclick: function () { pickNum(v); } }, String(v)));
      })(v);
      c.appendChild(g);
    } else {                                               // big minus and plus, quick picks, no slider
      var key = id + '.' + step, st = ui.step || 1;
      var val = draft(key); if (val == null) val = (step === 'own' ? mine.own : mine.guess); if (val == null) val = (ui.quick && ui.quick[1]) || sp.min;
      var out = h('output', { class: 'ph-num num', 'aria-live': 'polite', text: String(val) });
      function bump(d) { val = Math.max(sp.min, Math.min(sp.max, val + d)); out.textContent = String(val); draft(key, val); qs.forEach(function (b) { b.setAttribute('aria-pressed', String(+b.textContent === val)); }); }
      c.appendChild(h('div', { class: 'ph-step' }, [
        h('button', { class: 'ph-pm', type: 'button', 'aria-label': 'Minus ' + st, onclick: function () { bump(-st); } }, '−'),
        h('div', { class: 'ph-val' }, [out, h('span', { class: 'ph-small', text: 'days' })]),
        h('button', { class: 'ph-pm', type: 'button', 'aria-label': 'Plus ' + st, onclick: function () { bump(st); } }, '+')
      ]));
      var qs = (ui.quick || []).map(function (q) { return h('button', { class: 'ph-chip num', type: 'button', 'aria-pressed': String(q === val), onclick: function () { bump(q - val); } }, String(q)); });
      c.appendChild(h('div', { class: 'ph-quick' }, qs));
      c.appendChild(h('button', { class: 'ph-btn ph-wide ph-primary', type: 'button', onclick: function () { draft(key, null); pickNum(val); } }, step === 'own' ? 'This is my number' : 'This is my guess'));
    }
    if (step === 'guess') c.appendChild(ok('Yours is counted: ' + mine.own + '.'));
    host.appendChild(c);
  };

  kinds.pick = function (host, id, x) {
    var m = M(id), k = m.spec.k, mine = ans(id), r = x.reveal ? (x.results || results(id)) : null;
    var locked = r && mine != null;
    var picked = draft(id + '.pick') || (mine ? mine.slice() : []);
    var c = h('div', { class: 'ph-c' }, [h('h2', { class: 'ph-q', text: m.q })]);
    var countEl = h('p', { class: 'ph-small num', 'aria-live': 'polite' });
    var send = h('button', { class: 'ph-btn ph-wide ph-primary', type: 'button', onclick: function () {
      setAns(id, picked.slice()); draft(id + '.pick', null); redraw(host, id, x);
    } });
    function sync() {
      countEl.textContent = picked.length + ' of ' + k + ' picked.' + (picked.length === k ? '' : ' Tap to choose.');
      send.textContent = picked.length ? 'Send my ' + picked.length : 'Pick up to ' + k;
      send.disabled = !picked.length || locked || (mine && mine.join() === picked.join());
    }
    var g = h('div', { class: 'ph-chips' });
    m.options.forEach(function (o, i) {
      var b = h('button', { class: 'ph-chip', type: 'button', 'aria-pressed': String(picked.indexOf(i) > -1), disabled: locked, onclick: function () {
        var at = picked.indexOf(i);
        if (at > -1) picked.splice(at, 1);
        else if (picked.length < k) picked.push(i);
        else { countEl.textContent = k + ' is the limit. Tap one to take it out.'; return; }
        b.setAttribute('aria-pressed', String(at === -1)); draft(id + '.pick', picked); sync();
      } }, o.label);
      g.appendChild(b);
    });
    c.appendChild(countEl); c.appendChild(g);
    if (r) {
      var t = { mine: mine ? list(mine.map(function (i) { return m.options[i].label; })) : 'none yet', top5: list(top(r, m, k)) || 'not in yet' };
      c.appendChild(h('p', { class: 'ph-reveal', text: fill(m.reveal, t) }));
      var f = few(r); if (f) c.appendChild(h('p', { class: 'ph-small', text: f }));
      c.appendChild(counted(r));
      if (m.why) c.appendChild(h('p', { class: 'ph-why', text: m.why }));
      if (mine == null) c.appendChild(send);
    } else {
      c.appendChild(send);
      if (mine) c.appendChild(ok('Counted: ' + list(mine.map(function (i) { return m.options[i].label; })) + '.'));
    }
    sync();
    host.appendChild(c);
  };

  kinds.match = function (host, id, x) {
    var m = M(id), mine = ans(id), part = draft(id + '.part') || [];
    var c = h('div', { class: 'ph-c' });
    if (mine && !draft(id + '.redo')) {
      c.appendChild(h('h2', { class: 'ph-q', text: id === 'leak' ? 'Your figure' : m.reveal.split('. ')[0] + '.' }));
      (id === 'leak' ? leakResult : id === 'schemes-match' ? schemeResult : function () {})(c, mine);
      if (EXEMPT[id] || !x.reveal) c.appendChild(h('button', { class: 'ph-link', type: 'button', onclick: function () { draft(id + '.redo', 1); draft(id + '.part', null); redraw(host, id, x); } }, 'Change my answers'));
      host.appendChild(c); return;
    }
    var i = part.length, q = m.options[i];
    c.appendChild(kick((id === 'leak' ? 'Tap ' : 'Question ') + (i + 1) + ' of ' + m.options.length));
    c.appendChild(h('h2', { class: 'ph-q', text: q.q }));
    var g = h('div', { class: 'ph-opts' });
    q.options.forEach(function (o, j) {
      g.appendChild(h('button', { class: 'ph-opt', type: 'button', 'aria-pressed': String(mine && mine[i] === j), onclick: function () {
        part = part.concat([j]);
        if (part.length === m.options.length) { setAns(id, part); draft(id + '.part', null); draft(id + '.redo', null); if (x.after) return x.after(); }
        else draft(id + '.part', part);
        redraw(host, id, x);
      } }, o.label));
    });
    c.appendChild(g);
    if (q.note) c.appendChild(h('p', { class: 'ph-small', text: q.note }));
    if (i > 0) c.appendChild(h('button', { class: 'ph-link', type: 'button', onclick: function () { draft(id + '.part', part.slice(0, -1)); redraw(host, id, x); } }, 'Back one question'));
    host.appendChild(c);
  };
  function leakFigure(v) {
    var w = M('leak').spec.w, cap = M('leak').spec.cap || 5000000;
    if (!v || v.length < 3) return null;
    return Math.min(w[0][v[0]] * w[1][v[1]] * w[2][v[2]], cap);
  }
  function leakResult(c, v) {
    var m = M('leak');
    c.appendChild(h('p', { class: 'ph-big num', text: inr(leakFigure(v)) }));
    c.appendChild(h('p', { class: 'ph-lead', text: m.reveal.replace(/^Your figure: ₹\{mine\}\.\s*/, '') }));
    c.appendChild(h('ul', { class: 'ph-mine' }, m.options.map(function (q, i) { return h('li', {}, [h('span', { text: q.q }), h('b', { text: q.options[v[i]].label })]); })));
    c.appendChild(h('p', { class: 'ph-small', text: m.why }));
  }
  function schemeRows(v) {
    var rows = [];
    if (PQ.schemes && typeof PQ.schemes.match === 'function') { try { rows = PQ.schemes.match(v) || []; } catch (e) { rows = []; } }
    else if (PQ.SCHEMES) rows = PQ.SCHEMES.rows.slice();  // shortcut: H's match() is missing; shows every row until it lands
    return rows.slice(0, 6);
  }
  function schemeResult(c, v) {
    var m = M('schemes-match'), trader = v[1] === 1;
    var rows = schemeRows(v);
    c.appendChild(h('p', { class: 'ph-lead', text: 'A starting list. Not advice.' }));
    if (trader) c.appendChild(h('p', { class: 'ph-note', text: 'You trade, so the list is shorter. Many schemes are written for makers. Ask your CA.' }));
    rows.forEach(function (r) {
      c.appendChild(h('article', { class: 'ph-scheme' }, [
        h('h3', { text: r.name }),
        h('p', { text: r.oneLine }),
        trader && r.traders ? h('p', { class: 'ph-small', text: 'If you trade: ' + r.traders }) : null,
        r.status === 'not-checked' ? h('p', { class: 'ph-small', text: 'Not yet checked against the official page.' }) : null,
        r.link ? h('a', { href: r.link, target: '_blank', rel: 'noopener', text: 'Official page' }) : null
      ]));
    });
    c.appendChild(h('p', { class: 'ph-small', text: m.why + (PQ.SCHEMES ? ' ' + PQ.SCHEMES.note : '') }));
    var d = delegate('ca', 'Send this to my CA'); if (d) c.appendChild(d);
  }

  kinds.words = function (host, id, x) {
    var m = M(id), mine = ans(id), r = x.reveal ? (x.results || results(id)) : null;
    var c = h('div', { class: 'ph-c ph-words' }, [h('h2', { class: 'ph-q', text: m.q })]);
    var status = h('p', { class: 'ph-ok', role: 'status' });
    var g = h('div', { class: 'ph-chips' });
    m.options.forEach(function (o, i) {
      g.appendChild(h('button', { class: 'ph-chip', type: 'button', 'aria-pressed': String(!!(mine && mine.chip === i)), onclick: function () {
        setAns(id, { chip: i }); store.set('word', o.label);
        [].forEach.call(g.children, function (b, j) { b.setAttribute('aria-pressed', String(j === i)); });
        status.textContent = 'Counted: ' + o.label + '.';
      } }, o.label));
    });
    c.appendChild(g);
    var max = m.spec.max || 24, key = id;
    var inp = h('input', { class: 'ph-in', type: 'text', maxlength: String(max), autocomplete: 'off', enterkeyhint: 'send', 'aria-label': m.q2 || 'Type it', placeholder: m.q2 || 'Or type it' });
    inp.value = draft(key) || (mine && mine.text) || '';
    inp.addEventListener('input', function () { draft(key, inp.value); });
    function sendText() {
      var t = inp.value.replace(/\s+/g, ' ').trim();
      if (!t) { status.textContent = 'Type a few words first.'; return; }
      setAns(id, { text: t }); store.set('word', t); draft(key, null);
      [].forEach.call(g.children, function (b) { b.setAttribute('aria-pressed', 'false'); });
      status.textContent = 'Counted. Typed words reach the big screen after a helper reads them.';
      inp.blur();
    }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); sendText(); } });
    c.appendChild(h('div', { class: 'ph-type' }, [inp, h('button', { class: 'ph-btn ph-primary', type: 'button', onclick: sendText }, 'Send')]));
    c.appendChild(status);
    if (mine && !r) status.textContent = 'Counted: ' + (store.get('word') || '') + '. You can change it.';
    if (r) {
      var t = { top5: list(top(r, m, 5)) || 'not in yet', word: store.get('word') || 'nothing yet' };
      c.appendChild(h('p', { class: 'ph-reveal', text: fill(m.reveal, t) }));
      c.appendChild(counted(r));
      if (m.why) c.appendChild(h('p', { class: 'ph-why', text: m.why }));
    }
    host.appendChild(c);
  };

  kinds['do'] = function (host, id, x) { (id === 'sales-send' ? salesSend : buildTurn)(host, id, x); };

  function salesSend(host, id, x) {
    var m = M(id), ui = m.ui, P = (PQ.PROMPTS || {})['follow-up'] || {};
    var d = draft(id) || {}, isDone = ans(id) === true;
    function keep() { draft(id, d); }
    var c = h('div', { class: 'ph-c ph-send' }, [h('h2', { class: 'ph-q', text: m.q })]);
    var who = h('input', { class: 'ph-in', type: 'text', maxlength: '40', autocomplete: 'off', placeholder: 'Ramesh, Sri Balaji Traders' });
    var what = h('input', { class: 'ph-in', type: 'text', maxlength: '80', autocomplete: 'off', placeholder: '200 cartons, ₹48,000 plus GST' });
    who.value = d.who || ''; what.value = d.what || '';
    who.addEventListener('input', function () { d.who = who.value; keep(); });
    what.addEventListener('input', function () { d.what = what.value; keep(); });
    c.appendChild(h('label', { class: 'ph-field' }, [h('span', { text: 'Who went quiet?' }), who]));
    c.appendChild(h('label', { class: 'ph-field' }, [h('span', { text: 'What did they ask about?' }), what]));
    function chips(title, opts, k) {
      var g = h('div', { class: 'ph-chips', role: 'group', 'aria-label': title });
      opts.forEach(function (o) {
        g.appendChild(h('button', { class: 'ph-chip', type: 'button', 'aria-pressed': String(d[k] === o[0]), lang: k === 'lang' ? o[0] : null, onclick: function () {
          d[k] = o[0]; keep(); [].forEach.call(g.children, function (b, j) { b.setAttribute('aria-pressed', String(opts[j][0] === o[0])); });
        } }, o[1]));
      });
      return h('div', { class: 'ph-field' }, [h('span', { text: title }), g]);
    }
    if (!d.gap) d.gap = 'd7';
    if (!d.lang) d.lang = 'en';
    c.appendChild(chips('How long ago?', GAPS, 'gap'));
    c.appendChild(chips('Language', LANGS, 'lang'));
    var out = h('div', { class: 'ph-out' });
    function write() {
      var tpl = (P.langsByGap && P.langsByGap[d.lang] && P.langsByGap[d.lang][d.gap]) || (P.langs && P.langs[d.lang]) || '';
      d.msg = fill(tpl, { who: (who.value || '').trim() || '…', what: (what.value || '').trim() || '…' }); keep();
      showMsg();
    }
    function showMsg() {
      clear(out);
      if (!d.msg) return;
      var ta = h('textarea', { class: 'ph-in ph-msg', rows: '4', lang: d.lang, 'aria-label': 'Your message' });
      ta.value = d.msg;
      var link = h('a', { class: 'ph-btn ph-wide ph-wa', href: wa(d.msg), target: '_blank', rel: 'noopener', onclick: function () { if (bus) bus.emit('share:click', { what: 'follow-up', channel: 'wa' }); } }, 'Open in WhatsApp');
      ta.addEventListener('input', function () { d.msg = ta.value; keep(); link.href = wa(d.msg); });
      out.appendChild(ta); out.appendChild(link);
    }
    c.appendChild(h('button', { class: 'ph-btn ph-wide ph-primary', type: 'button', onclick: write }, 'Write it for me'));
    c.appendChild(out); showMsg();
    var upBox = h('div');
    function upFill() {                                    // built on open, so it carries what was typed after the card drew
      clear(upBox);
      upBox.appendChild(prompt('follow-up', { who: d.who, what: d.what, when: (GAPS.filter(function (g) { return g[0] === d.gap; })[0] || [])[1], language: (LANGS.filter(function (l) { return l[0] === d.lang; })[0] || [])[1] }));
    }
    upFill();
    c.appendChild(h('details', { class: 'ph-det ph-up', ontoggle: function (e) { if (e.target.open) upFill(); } }, [h('summary', { text: 'Make it better with AI' }), upBox]));
    c.appendChild(h('p', { class: 'ph-small', text: ui.note }));
    if (isDone) {
      c.appendChild(ok('Counted. One lead is moving.'));
      var dg = delegate('sales', 'Send the rest to my sales person'); if (dg) c.appendChild(dg);
    } else {
      c.appendChild(h('div', { class: 'ph-row' }, ui.done.map(function (t, i) {
        return h('button', { class: 'ph-btn' + (i ? ' ph-ghost' : ' ph-primary'), type: 'button', onclick: function () { setAns(id, true); d.when = t; keep(); redraw(host, id, x); } }, t);
      })));
    }
    host.appendChild(c);
  }

  function buildTurn(host, id, x) {
    var m = M(id), word = store.get('word'), isDone = ans(id) === true;
    var c = h('div', { class: 'ph-c' }, [
      h('h2', { class: 'ph-q', text: word ? 'At minute 10 you said: ' + word + '.' : m.q }),
      h('p', { class: 'ph-lead', text: word ? 'Let us fix it. Four minutes.' : 'Type your irritation into the prompt, or answer its first question.' }),
      prompt('build-my-tool', word ? { word: word } : null, { open: true })
    ]);
    if (isDone) c.appendChild(ok('Counted. Keep going after the talk: it saves your place.'));
    else c.appendChild(h('button', { class: 'ph-btn ph-wide ph-primary', type: 'button', onclick: function () { setAns(id, true); redraw(host, id, x); } }, m.ui.done[0]));
    c.appendChild(h('p', { class: 'ph-small', text: 'No AI app? Hand your phone to whoever will build it, or send it on.' }));
    var dg = delegate('build', 'Send it to whoever will build it'); if (dg) c.appendChild(dg);
    host.appendChild(c);
  }

  function redraw(host, id, x) { clear(host); show(id, host, x); }
  function show(id, host, x) {
    host = host || document.getElementById('card');
    var m = M(id);
    if (!m || !host || !kinds[m.kind]) return;
    x = x || {};
    host.setAttribute('data-moment', id);
    kinds[m.kind](host, id, x);
  }

  // ---------------------------------------------------------------- drops (4.5)
  function personal(promptId) {                            // the fills that signing opens (4.6)
    if (!signed()) return null;
    var a = answers();
    if (promptId === 'monday-note' && a['monday-five'] && a['monday-five'].v) {
      var o = M('monday-five').options, f = {};
      a['monday-five'].v.forEach(function (i, j) { f['n' + (j + 1)] = o[i].label; });
      return f;
    }
    if (promptId === 'scheme-finder' && a['schemes-match'] && a['schemes-match'].v) {
      var q = M('schemes-match').options, v = a['schemes-match'].v;
      return { state: q[2].options[v[2]].label, business: q[1].options[v[1]].label + ', turnover ' + q[0].options[v[0]].label, need: q[3].options[v[3]].label };
    }
    if (promptId === 'build-my-tool' && store.get('word')) return { word: store.get('word') };
    return null;
  }
  function drop(host, dropId) {
    var D = (PQ.DROPS || []).filter(function (d) { return d.id === dropId; })[0];
    if (!D) return;
    var c = h('div', { class: 'ph-c ph-drop' }, [
      kick(D.dot ? 'Drop ' + D.dot + ' of 7 · ' + D.title : D.title),
      h('h2', { class: 'ph-q', text: D.land })
    ]);
    D.prompts.forEach(function (p) { c.appendChild(prompt(p, personal(p))); });
    if (D.dot && D.dot < 7 && !signed() && D.prompts.some(function (p) { return p === 'monday-note' || p === 'scheme-finder'; }))
      c.appendChild(h('p', { class: 'ph-note', text: 'Take the pledge and this prompt fills in with your own answers.' }));
    if (D.skills && D.skills.length) c.appendChild(h('p', { class: 'ph-small' }, [
      (D.skills.length > 1 ? 'The skills ' : 'The skill ') + D.skills.join(' and ') + ', with ' + (D.skills.length > 1 ? 'their sheets' : 'its sheet') + ', open in the ',
      h('a', { href: '/library', text: 'Library' }), ' after you pledge.']));
    var dg = D.task && delegate(D.task); if (dg) c.appendChild(dg);
    host.appendChild(c);
    log('drop', D.id);
  }

  // ---------------------------------------------------------------- the tray (seven dots, 4.5)
  function trayState() { return store.get('tray') || {}; }
  function tray(el) {
    if (!el) return;
    function draw() {
      var t = trayState(), sg = signed(), n = 0;
      clear(el);
      var row = h('div', { class: 'ph-dots', role: 'list' });
      (PQ.DROPS || []).filter(function (d) { return d.dot; }).forEach(function (d) {
        var on = d.dot === 7 ? sg : !!t[d.id];
        if (on) n++;
        row.appendChild(h('span', { role: 'listitem', class: 'ph-tdot' + (on ? ' on' : '') + (t.fresh === d.id ? ' fresh' : ''), 'data-drop': d.id,
          'aria-label': d.title + (on ? ', in your tray' : ', still to come') }));
      });
      var next = (PQ.DROPS || []).filter(function (d) { return d.dot && !(d.dot === 7 ? sg : t[d.id]); })[0];
      el.appendChild(h('button', { class: 'ph-trayb', type: 'button', 'aria-label': 'Your tray: ' + n + ' of 7. Open it.', onclick: function () { if (bus) bus.emit('tray:open', {}); } }, [
        row, h('span', { class: 'ph-tcount num', text: n === 7 ? 'Your tray is full' : n + ' of 7' + (next ? ' · Next: ' + next.title : '') })
      ]));
      if (t.fresh) { t.fresh = null; store.set('tray', t); }
    }
    draw();
    if (bus && !el._ph) { el._ph = 1; ['drop:land', 'sign:done', 'net:sent', 'tray:draw'].forEach(function (e) { bus.on(e, draw); }); }
  }

  PQ.cards = {
    show: show, tray: tray, drop: drop, prompt: prompt, delegate: delegate,
    h: h, clear: clear, fill: fill, inr: inr, list: list, signed: signed, me: me, answers: answers, draft: draft,
    leakFigure: leakFigure, schemeResult: schemeResult, top: top, wordLabel: wordLabel, wa: wa, base: base, log: log, kinds: kinds
  };
})(window.PQ = window.PQ || {});
