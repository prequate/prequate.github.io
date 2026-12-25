// owner: E
// The phone companion (/join, plan 4.3). One card at a time. Follows the stage row from net.js (stage:state);
// steps by hand when the network is gone; never changes the card under a person who is typing, has a sheet open,
// or is in another app (a pill says "New on stage. Tap to catch up.").
// The tray and the Pledge button appear from stop 12 (cost-but) for good.
(function (PQ) {
  if (!PQ.mode || PQ.mode.get() !== 'phone') return;
  var store = PQ.store, bus = PQ.bus, C, h;
  var SL = PQ.SLIDES || [], LAST = 48;                    // stop 49 (sources) is free scroll only
  var byId = {}; SL.forEach(function (s) { byId[s.id] = s; });
  var S = { n: null, row: null, follow: true, pend: null, sheet: null, net: { rt: 'off', online: true, queued: 0 } };
  var el = {};

  function $(id) { return document.getElementById(id); }
  function ui() { return store.get('ui') || {}; }
  function setUi(k, v) { var u = ui(); u[k] = v; store.set('ui', u); }
  function maxSeen() { return ui().max || 0; }
  function reduce() { return PQ.mode.reduce; }
  function stopOf(row) { var s = row && byId[row.slide_id]; return s ? Math.min(s.n, LAST) : null; }

  // ---------------------------------------------------------------- tokens in our own stage words
  function ctx() {
    var c = (S.row && S.row.counters) || {}, t = {};
    ['joined', 'signed', 'shared'].forEach(function (k) { if (c[k] != null) t[k] = Number(c[k]).toLocaleString('en-IN'); });
    if (c.leak != null) t.leak = C.inr(c.leak).slice(1);
    if (c.done) for (var k in c.done) t['done.' + k] = c.done[k];
    var r = (store.get('results') || {})['rules-word'];
    if (r && r.words && r.words[0]) t.top = C.wordLabel(r.words[0].t, PQ.MOMENTS['rules-word']);
    return t;
  }
  // Fill {tokens}. A sentence whose number is not known yet is dropped, so the phone never shows "{joined}".
  function words(html) {
    var t = ctx();
    var parts = String(html || '').match(/[^.!?]+[.!?]*\s*/g) || [];
    var out = parts.map(function (p) {
      var bad = false, s = p.replace(/\{([\w.\-]+)\}/g, function (m, k) { if (t[k] == null) { bad = true; return m; } return t[k]; });
      return bad ? '' : s;
    }).join('');
    var tpl = document.createElement('template'); tpl.innerHTML = out.trim();   // our data.js only; mends any split <em>
    return tpl.innerHTML;
  }
  function quiet(slide, lead) {
    var w = words(slide.words);
    var kids = [h('p', { class: 'ph-k ph-k-quiet num', text: 'On the big screen' }),
      w.replace(/<[^>]+>/g, '').trim() ? h('h1', { class: 'ph-h', html: w }) : h('h1', { class: 'ph-h', text: slide.free || 'Watch the big screen.' })];
    if (lead) kids.push(h('p', { class: 'ph-lead', text: lead }));
    var dot = C.me().dot;
    kids.push(h('div', { class: 'ph-you', 'aria-hidden': 'true' }, [h('i', { class: 'ph-orb' }), h('span', { class: 'num', text: dot ? 'You are dot ' + dot : 'Your dot' })]));
    return h('div', { class: 'ph-c ph-quiet' }, kids);
  }

  // ---------------------------------------------------------------- stop cards (data.js `phone` says what each shows)
  var stops = {};
  stops.join = function (host) {
    var me = C.me(), a = C.answers(), step = (me.trade == null && !ui().skipTrade) ? 'trade' : !a.leak ? 'leak' : 'done';
    if (step === 'trade') {
      host.appendChild(h('div', { class: 'ph-c ph-join' }, [
        h('h1', { class: 'ph-h', html: 'Scan. <em>Place your dot.</em>' }),
        PQ.META.knJoin ? h('p', { class: 'ph-kn', lang: 'kn', text: PQ.META.knJoin }) : null,
        h('p', { class: 'ph-lead', text: 'What does your business do? One tap.' }),
        h('div', { class: 'ph-chips' }, (PQ.TRADES || []).map(function (t, i) {
          return h('button', { class: 'ph-chip', type: 'button', onclick: function () { PQ.net.join(i); draw(); } }, t);
        })),
        h('button', { class: 'ph-link', type: 'button', onclick: function () { setUi('skipTrade', 1); draw(); } }, 'Skip this')
      ]));
      return;
    }
    if (step === 'leak') {
      host.appendChild(h('p', { class: 'ph-k', text: PQ.MOMENTS.leak.q }));
      C.show('leak', host, { after: draw });
      return;
    }
    var dot = me.dot;
    host.appendChild(h('div', { class: 'ph-c ph-join' }, [
      h('div', { class: 'ph-me-big' }, [h('i', { class: 'ph-orb', 'aria-hidden': 'true' }), h('b', { class: 'num', text: dot ? String(dot) : '' })]),
      h('h1', { class: 'ph-h', text: me.closed ? 'Doors open on the day.' : dot ? 'Your dot is on the floor.' : 'Your dot is saved.' }),
      h('p', { class: 'ph-lead', text: me.closed ? 'Your answers are saved on your phone. They count when the doors open.'
        : dot ? 'Dot ' + dot + '. Look for it on the big screen.' : me.locked ? 'This hall is full on our side, so you are not counted. Everything still works.' : 'Your dot number arrives when your phone has signal.' }),
      a.leak && a.leak.v ? h('p', { class: 'ph-lead', text: 'Your figure, ' + C.inr(C.leakFigure(a.leak.v)) + ', is in the hall\'s number.' }) : null,
      h('p', { class: 'ph-small', text: 'No AI app yet? Install ChatGPT or Claude now, or sit beside someone who has.' })
    ]));
    C.drop(host, 'd0');
  };
  stops['rules-rings'] = function (host, slide) {
    host.appendChild(quiet(slide));
    var g = h('div', { class: 'ph-rings' });
    (PQ.LADDER || []).forEach(function (r, i) {
      var line = h('p', { class: 'ph-small', hidden: true, text: r.line });
      g.appendChild(h('button', { class: 'ph-ring', type: 'button', 'aria-expanded': 'false', style: '--i:' + i, onclick: function () {
        line.hidden = !line.hidden; this.setAttribute('aria-expanded', String(!line.hidden));
      } }, [h('span', { class: 'ph-ring-n num', text: String(i + 1) }), h('b', { text: r.label }), line]));
    });
    host.appendChild(g);
    host.appendChild(h('button', { class: 'ph-gift', type: 'button', onclick: function () { sheet('drop', 'd0'); } }, 'Your welcome gift: how to talk to AI'));
  };
  stops['cost-but'] = function (host, slide) {
    host.appendChild(quiet(slide, 'Your tray is below. Seven gifts land there, one for each part of the talk. Prompts are free. The pledge fills the last dot.'));
  };
  stops['sales-sheet'] = function (host, slide) {
    host.appendChild(quiet(slide, 'Coming in this drop: One sheet for every lead (lead-sheet-prequate).'));
  };
  stops['voice-shape'] = function (host, slide) {
    host.appendChild(quiet(slide));
    (slide.lines || []).forEach(function (l) {          // two short source cards: the figure, and who reported it
      host.appendChild(h('article', { class: 'ph-src' }, [h('p', { class: 'ph-lead', text: l }), h('p', { class: 'ph-small', text: slide.small || '' })]));
    });
  };
  stops['cash-ladder'] = function (host, slide) { host.appendChild(quiet(slide, 'Use a copy of your list. Remove what you would not show a stranger.')); };
  stops['half-sign'] = function (host, slide) { signCard(host, slide); };
  stops['close-sign'] = function (host, slide) { signCard(host, slide); };
  stops['schemes-honest'] = function (host, slide) {
    var v = C.answers()['schemes-match'];
    host.appendChild(quiet(slide));
    if (v && v.v) { var c = h('div', { class: 'ph-c' }, [h('h2', { class: 'ph-q', text: 'Your list again' })]); C.schemeResult(c, v.v); host.appendChild(c); }
    else host.appendChild(h('button', { class: 'ph-btn ph-wide', type: 'button', onclick: function () { sheet('moment', 'schemes-match'); } }, 'Make my list: four taps'));
  };
  stops['people-lie'] = function (host, slide) { host.appendChild(quiet(slide, 'Nobody types. Just watch.')); };
  stops['monday-holds'] = function (host, slide) {
    var t = store.get('tray') || {}, n = (PQ.DROPS || []).filter(function (d) { return d.dot && d.dot < 7 && t[d.id]; }).length;
    host.appendChild(quiet(slide));
    host.appendChild(h('p', { class: 'ph-big num', text: n + ' of 7.' }));
    host.appendChild(h('p', { class: 'ph-lead', text: C.signed() ? 'Your tray is full.' : n >= 6 ? 'One left. The pledge fills it.' : 'The pledge fills the last one.' }));
    if (!C.signed()) host.appendChild(h('button', { class: 'ph-btn ph-wide ph-primary', type: 'button', onclick: function () { sheet('sign'); } }, 'Take the pledge'));
  };
  stops['build-word'] = function (host, slide) {
    var t = ctx(), w = store.get('word');
    host.appendChild(h('div', { class: 'ph-c ph-quiet' }, [
      h('p', { class: 'ph-k', text: t.top ? 'The hall said' : 'On the big screen' }),
      h('h1', { class: 'ph-h', text: t.top || 'The hall\'s top irritation.' }),
      h('p', { class: 'ph-lead', text: w ? 'You said: ' + w + '.' : 'You have not said yours yet.' }),
      w ? null : h('button', { class: 'ph-btn ph-wide', type: 'button', onclick: function () { sheet('moment', 'rules-word'); } }, 'Say mine')
    ]));
  };
  stops['build-live'] = function (host, slide) {
    var t = ctx();
    host.appendChild(h('div', { class: 'ph-c' }, [h('p', { class: 'ph-k', text: 'The exact prompt on the big screen' }),
      C.prompt('build-my-tool', t.top ? { word: t.top } : null, { open: true })]));
  };
  stops['close-number'] = function (host, slide) {
    host.appendChild(quiet(slide));
    var v = C.answers().leak;
    var c = h('div', { class: 'ph-c' }, [h('h2', { class: 'ph-q', text: 'Your part of it' })]);
    if (v && v.v) leakMine(c, v.v);
    else c.appendChild(h('button', { class: 'ph-btn ph-wide', type: 'button', onclick: function () { sheet('moment', 'leak'); } }, 'Add mine: three taps'));
    host.appendChild(c);
  };
  function leakMine(c, v) {
    var m = PQ.MOMENTS.leak;
    c.appendChild(h('p', { class: 'ph-big num', text: C.inr(C.leakFigure(v)) }));
    c.appendChild(h('ul', { class: 'ph-mine' }, m.options.map(function (q, i) { return h('li', {}, [h('span', { text: q.q }), h('b', { text: q.options[v[i]].label })]); })));
    c.appendChild(h('p', { class: 'ph-small', text: m.label }));
  }
  // Stop 44: the early-list wording from plan 4.6. [OWNER TO CONFIRM each line: listed in tasks/status/E.md]
  var NETWORK = [
    'The prompts, skills and sheets from today stay yours. After the pledge, the skills and your own filled-in prompts open in the Library.',
    'Every tool and prompt Prequate builds for Indian businesses reaches you before it is public.',
    'Our notes on what is working with AI in Indian businesses, as they come out.',
    'When a problem needs a researcher, or your business is ready to raise money, ask us. We will tell you plainly whether we can introduce you. No fee. Leave any time with one message.'
  ];
  stops['close-open'] = function (host, slide) {
    host.appendChild(h('div', { class: 'ph-c ph-quiet' }, [h('h1', { class: 'ph-h', html: words(slide.words) })]));
    var g = h('div', { class: 'ph-rings' });
    (slide.lines || []).forEach(function (l, i) {
      var p = h('p', { class: 'ph-small', hidden: true, text: NETWORK[i] || '' });
      g.appendChild(h('button', { class: 'ph-ring ph-line-b', type: 'button', 'aria-expanded': 'false', onclick: function () { p.hidden = !p.hidden; this.setAttribute('aria-expanded', String(!p.hidden)); } }, [h('b', { text: l }), p]));
    });
    host.appendChild(g);
  };
  stops['close-line'] = function (host, slide) {
    if (!C.signed()) return signCard(host, slide);
    host.appendChild(h('div', { class: 'ph-c ph-quiet' }, [h('h1', { class: 'ph-h', html: words(slide.words) })]));
    host.appendChild(mark());
    host.appendChild(h('p', { class: 'ph-lead', text: 'Your tray is full.' }));
    homeButtons(host, true);
  };
  stops['close-last'] = function (host, slide) { home(host, slide); };

  // The form, the pad and the PACK step are G's (PQ.sign.mount shows the form, or the success screen once signed).
  function signCard(host, slide) {
    if (slide.id !== 'close-sign') host.appendChild(h('div', { class: 'ph-c ph-quiet' }, [   // at 45 the form's own header names the pledge
      h('h1', { class: 'ph-h', html: words(slide.words) }),
      (slide.lines || []).length && !C.signed() ? h('ul', { class: 'ph-pledge' }, slide.lines.map(function (l) { return h('li', { text: l }); })) : null
    ]));
    var box = h('div', { class: 'ph-signhost' });
    host.appendChild(box);
    mountSign(box);
  }
  function mountSign(box) {
    if (PQ.sign && typeof PQ.sign.mount === 'function') { try { PQ.sign.mount(box); } catch (e) {} if (box.firstChild) return; }
    // G's form is not in yet: say so plainly, and keep the paper route.
    box.appendChild(h('div', { class: 'ph-c' }, [
      h('p', { class: 'ph-lead', text: PQ.META.pledgeText }),
      h('p', { class: 'ph-small', text: 'The pledge form opens here. If it does not, a helper has a paper pledge card.' }),
      h('a', { class: 'ph-btn ph-wide', href: '/library' }, 'Open the Library')
    ]));
  }
  // Their own pledge mark: the dots they touched, joined by one line (Lattice), drawn small (4.6, stop 46).
  function mark() {
    var s = store.get('sign') || {}, dots = s.dots || s.kolam_dots || [];
    if (PQ.pad && typeof PQ.pad.svg === 'function' && dots.length) { try { return PQ.pad.svg(dots, { cls: 'ph-mark', label: 'Your ' + (PQ.META.word || 'pledge mark'), draw: true }); } catch (e) {} }
    var NS = 'http://www.w3.org/2000/svg', u = 20, svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('class', 'ph-mark'); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Your ' + (PQ.META.word || 'pledge mark'));
    for (var i = 0; i < 25; i++) {
      var c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', (i % 5) * u + u / 2); c.setAttribute('cy', ((i / 5) | 0) * u + u / 2); c.setAttribute('r', dots.indexOf(i) > -1 ? 3.2 : 1.6);
      c.setAttribute('class', dots.indexOf(i) > -1 ? 'on' : '');
      svg.appendChild(c);
    }
    if (window.Lattice && dots.length) {
      try {
        var k = Lattice.makeLattice(new Set([(dots[0] % 5) + ',' + ((dots[0] / 5) | 0)]), 5, { seed: (PQ.META.latticeSeed || 26) + dots.length, sym: false });
        for (var j = 1; j < dots.length; j++) k.add(dots[j] % 5, (dots[j] / 5) | 0);
        var loops = k.trace(), p = document.createElementNS(NS, 'path');
        p.setAttribute('d', Lattice.toPath(loops[0], u)); svg.insertBefore(p, svg.firstChild);
      } catch (e) {}
    }
    return svg;
  }
  function homeButtons(host, line) {
    var code = C.me().code, lib = C.base() + '/library' + (code ? '?r=' + code : '');
    var cardBox = h('div', { class: 'ph-dl-body' });
    var share = !C.signed() ? null : PQ.share && typeof PQ.share.pledgeCard === 'function' && (store.get('sign') || {}).dots
      ? h('button', { class: 'ph-btn ph-wide', type: 'button', onclick: function () { this.hidden = true; PQ.share.pledgeCard(cardBox); } }, 'Share my pledge card')
      : h('a', { class: 'ph-btn ph-wide', target: '_blank', rel: 'noopener', href: C.wa('I took ' + PQ.META.pledge + ' at the Prequate AI masterclass. Free Prequate AI prompts for our businesses: ' + lib),
          onclick: function () { bus.emit('share:click', { what: 'pledge', channel: 'wa' }); } }, 'Share my pledge');
    host.appendChild(h('div', { class: 'ph-stack' }, line ? [
      h('a', { class: 'ph-btn ph-wide ph-primary', href: '/library' }, 'Open the Library'),
      h('a', { class: 'ph-btn ph-wide', target: '_blank', rel: 'noopener', href: C.wa('My Prequate AI tools: ' + lib) }, 'Send to my WhatsApp'),
      share, cardBox
    ] : [
      C.delegate('sales', 'Send one task to my team'),
      h('a', { class: 'ph-btn ph-wide', target: '_blank', rel: 'noopener', href: C.wa('I found the Prequate AI Library. Free AI prompts and tools for businesses like ours: ' + lib),
        onclick: function () { bus.emit('share:click', { what: 'library', channel: 'wa' }); } }, 'Send the Library to another owner'),
      share, cardBox,
      h('a', { class: 'ph-btn ph-wide ph-ghost', href: '/library' }, 'Open the Library')
    ]));
  }
  // Stop 48, and the home screen after the talk.
  var PLAN = ['Monday: send one follow-up to a quiet lead.', 'Tuesday: put every open lead in one sheet.', 'Wednesday: sort what customers owe you by age.',
    'Thursday: write the ten staff answers on one page.', 'Friday: pick your five Monday numbers.', 'Saturday: take your scheme list to your CA.', 'Sunday: build a first version of your own tool.'];
  function home(host, slide) {
    var s = store.get('sign') || {}, lvl = +s.level || 0;
    host.appendChild(h('div', { class: 'ph-c ph-quiet' }, [h('h1', { class: 'ph-h', html: words(slide.words) })]));
    if (C.signed()) host.appendChild(mark()); else host.appendChild(h('button', { class: 'ph-btn ph-wide ph-primary', type: 'button', onclick: function () { sheet('sign'); } }, 'Take the pledge'));
    homeButtons(host);
    if (lvl >= 2) host.appendChild(h('section', { class: 'ph-c' }, [h('h2', { class: 'ph-q', text: 'Your 7 days' }),
      h('ol', { class: 'ph-plan' }, PLAN.map(function (p) { return h('li', { text: p }); }))]));
    else host.appendChild(h('p', { class: 'ph-small', text: 'Every tool from today is in the Library. Start with the one that irritates you most.' }));
  }

  // ---------------------------------------------------------------- one card
  function cardFor(n) {
    var slide = SL[n], host = el.card;
    C.clear(host);
    host.removeAttribute('data-moment');
    document.body.classList.toggle('ph-hot', !!(slide.moment === 'raise' && C.answers().raise == null));
    var row = S.row && stopOf(S.row) === n ? S.row : null;
    var reveal = !!(row && row.phase === 'reveal' && slide.moment && (row.moment_id == null || row.moment_id === slide.moment));
    if (reveal && row.results) { var r = store.get('results') || {}; r[slide.moment] = row.results; store.set('results', r); }
    if (stops[slide.id]) stops[slide.id](host, slide);
    else if (slide.moment) C.show(slide.moment, host, { reveal: reveal || !!(store.get('results') || {})[slide.moment] && n < maxSeen, results: reveal ? row.results : null });
    else if (slide.drop) { host.appendChild(quiet(slide)); C.drop(host, slide.drop); }
    else host.appendChild(quiet(slide, slide.phone === 'Watch the big screen.' ? 'Watch the big screen.' : null));
    if (slide.drop && slide.moment && !stops[slide.id]) C.drop(host, slide.drop);   // stop 37: the pick, and Drop 6 lands with it
    host.setAttribute('data-stop', slide.id);
    focusPull(host);
  }
  function focusPull(host) {
    if (reduce() || !host.animate) return;
    host.animate([{ opacity: 0, filter: 'blur(10px)', transform: 'scale(.985)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }],
      { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
  }
  function go(n, how) {
    n = Math.max(0, Math.min(LAST, n));
    var same = n === S.n;
    if (!same) touched = 0;                                // only a touch on THIS card counts as busy
    S.n = n; setUi('at', n);
    if (n > maxSeen()) setUi('max', n);
    land(n);
    if (n >= 12) document.body.classList.add('ph-has-tray');
    el.step.textContent = n === 0 ? 'Start' : 'Stop ' + n;
    el.prev.disabled = n === 0; el.next.disabled = n === LAST;
    hidePill();
    cardFor(n);
    if (!same && how !== 'redraw') { el.card.scrollTop = 0; window.scrollTo(0, 0); }
  }
  function draw() { if (S.n != null) go(S.n, 'redraw'); }

  // ---------------------------------------------------------------- drops land as the stage reaches them
  function land(n) {
    var t = store.get('tray') || {}, fresh = null;
    (PQ.DROPS || []).forEach(function (d) {
      if (!d.dot || d.dot === 7 || t[d.id]) return;
      var s = byId[d.at];
      if (s && s.n <= n) { t[d.id] = Date.now(); if (s.n === n) fresh = d.id; }
    });
    if (fresh) t.fresh = fresh;
    store.set('tray', t);
    bus.emit('tray:draw', {});
    if (fresh) { bus.emit('drop:land', { id: fresh }); flour(fresh); }
  }
  function flour(id) {                                     // a pinch of flour falls and one tray dot fills
    var dot = el.tray.querySelector('[data-drop="' + id + '"]');
    if (!dot || reduce() || !document.body.animate) return;
    var r = dot.getBoundingClientRect(), o = h('i', { class: 'ph-fall', 'aria-hidden': 'true' });
    document.body.appendChild(o);
    var a = o.animate([{ transform: 'translate(' + (innerWidth / 2) + 'px,' + (innerHeight * 0.3) + 'px) scale(2.4)', opacity: 0 },
      { opacity: 1, offset: 0.25 },
      { transform: 'translate(' + (r.left + r.width / 2) + 'px,' + (r.top + r.height / 2) + 'px) scale(1)', opacity: 1 }],
      { duration: 900, easing: 'cubic-bezier(.55,0,.75,.2)' });
    a.onfinish = function () { o.remove(); };
  }

  // ---------------------------------------------------------------- following the stage; never locked
  // Busy = typing, a sheet open, in another app, or half way through the pledge form (touched in the last 60 s).
  var touched = 0;
  function busy() {
    var a = document.activeElement;
    var recent = Date.now() - touched < 60000;
    var signing = el.card.querySelector('.ph-signhost') && !C.signed() && recent;
    var typing = a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && (recent || a.value);   // a field focused by script alone is not typing
    return !!(S.sheet || document.hidden || signing || typing);
  }
  function onStage(row) {
    S.row = row;
    if (row.state === 'ended' && !Object.keys(C.answers()).length && !C.me().dot && !C.signed()) { location.replace('/library'); return; }
    if (row.state === 'setup') document.body.classList.add('ph-setup'); else document.body.classList.remove('ph-setup');
    var n = stopOf(row);
    if (n == null) return;
    if (row.state === 'ended') n = LAST;                   // afterwards the phone opens on its home screen
    if (S.n == null) return go(n);
    if (!S.follow) { if (n !== S.n) pill('The big screen is on stop ' + n + '. Tap to follow it.', n); return; }
    if (n === S.n) {                                        // same stop: a phase change (open, reveal) or new counters
      if (busy()) { var m = SL[n].moment; if (m && row.phase === 'reveal') pill('The answer is on the big screen. Tap to see it.', n); return; }
      return draw();
    }
    if (busy()) { pill('New on stage. Tap to catch up.', n); land(n); return; }
    go(n);
  }
  function pill(text, n) { S.pend = n; el.pill.textContent = text; el.pill.hidden = false; }
  function hidePill() { S.pend = null; el.pill.hidden = true; }

  // ---------------------------------------------------------------- status strip
  function status(st) {
    if (st) S.net = st;
    var me = C.me(), rt = S.net.rt;
    var label = rt === 'live' ? 'Live' : rt === 'poll' ? 'Following' : 'Saved on your phone';
    if (S.net.queued) label += ' · ' + S.net.queued + ' to send';
    el.net.setAttribute('data-rt', rt);
    el.netText.textContent = label;
    el.dot.textContent = me.closed ? 'Not open yet' : me.dot ? 'Dot ' + me.dot : me.locked ? 'Not counted' : 'Your dot';
  }

  // ---------------------------------------------------------------- sheets: tray, a drop, a missed moment, the pledge
  function sheet(kind, id) {
    var body = C.clear(el.sheetBody);
    S.sheet = kind;
    el.sheetTitle.textContent = kind === 'tray' ? 'Your tray' : kind === 'sign' ? PQ.META.pledge : kind === 'drop' ? 'Your gift' : 'Answer it now';
    if (kind === 'tray') trayBody(body);
    else if (kind === 'drop') C.drop(body, id);
    else if (kind === 'moment') { var x = {}; C.show(id, body, x); }
    else if (kind === 'sign') { body.appendChild(h('p', { class: 'ph-lead', text: PQ.META.pledgeText })); var b = h('div', { class: 'ph-signhost' }); body.appendChild(b); mountSign(b); if (bus) PQ.net.send('log', { k: 'sign_open', ref: 'tray' }); }
    el.sheet.hidden = false;
    document.body.classList.add('ph-sheet-open');
    el.close.focus();
    if (!reduce() && el.panel.animate) el.panel.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.16,1,.3,1)' });
  }
  function closeSheet() {
    if (!S.sheet) return;
    S.sheet = null; el.sheet.hidden = true; document.body.classList.remove('ph-sheet-open');
    if (S.pend != null) el.pill.focus(); else draw();
  }
  function trayBody(body) {
    var t = store.get('tray') || {}, sg = C.signed(), a = C.answers(), max = maxSeen();
    var list = h('ul', { class: 'ph-tlist' });
    (PQ.DROPS || []).filter(function (d) { return d.dot; }).forEach(function (d) {
      var on = d.dot === 7 ? sg : !!t[d.id];
      list.appendChild(h('li', {}, [h('button', { class: 'ph-titem' + (on ? ' on' : ''), type: 'button', disabled: !on && d.dot !== 7, onclick: function () {
        if (d.dot === 7 && !sg) return sheet('sign');
        sheet('drop', d.id);
      } }, [h('span', { class: 'ph-tdot' + (on ? ' on' : ''), 'aria-hidden': 'true' }), h('b', { text: d.title }), h('span', { class: 'ph-small', text: on ? d.land : d.dot === 7 ? 'Fills when you take the pledge.' : 'Still to come.' })])]));
    });
    body.appendChild(list);
    body.appendChild(h('button', { class: 'ph-link', type: 'button', onclick: function () { sheet('drop', 'd0'); } }, 'Your welcome gift'));
    // A moment the person missed stays answerable from the tray until the session ends (4.3).
    var missed = Object.keys(PQ.MOMENTS || {}).filter(function (m) {
      if (a[m] != null || m === 'raise') return false;
      var s = SL.filter(function (x) { return x.moment === m; })[0];
      return m === 'leak' || (s && s.n < max);
    });
    if (missed.length && (!S.row || S.row.state !== 'ended')) {
      body.appendChild(h('h3', { class: 'ph-q', text: 'You missed these. Answer any time.' }));
      body.appendChild(h('div', { class: 'ph-stack' }, missed.map(function (m) {
        return h('button', { class: 'ph-btn ph-wide ph-ghost', type: 'button', onclick: function () { sheet('moment', m); } }, PQ.MOMENTS[m].q);
      })));
    }
  }

  // ---------------------------------------------------------------- in-app browsers (4.3)
  function inApp() {
    var u = navigator.userAgent || '';
    return /FBAN|FBAV|FB_IAB|Instagram|Line\/|WhatsApp|GSA\/|MicroMessenger|Snapchat|LinkedInApp|Twitter|PhonePe|Paytm|; wv\)/i.test(u);
  }
  function banner() {
    if (!inApp()) return;
    var u = navigator.userAgent, android = /Android/i.test(u), carry = PQ.net.carry();
    var b = h('div', { class: 'ph-inapp', role: 'region', 'aria-label': 'Open in your browser' });
    b.appendChild(h('p', { text: 'You are inside another app. Open this page in your browser to keep your dot.' }));
    if (android) {
      b.appendChild(h('a', { class: 'ph-btn ph-wide ph-primary', href: 'intent://' + location.host + location.pathname + '?' + carry + '#Intent;scheme=' + location.protocol.slice(0, -1) + ';package=com.android.chrome;end' }, 'Open in Chrome'));
    } else {
      var msg = h('p', { class: 'ph-small', role: 'status' });
      var link = location.origin + location.pathname + '#' + carry;
      b.appendChild(h('button', { class: 'ph-btn ph-wide ph-primary', type: 'button', onclick: function () {
        var done = function (y) { msg.textContent = y ? 'Link copied. Open Safari and paste it in the address bar.' : 'Tap ··· at the top, then Open in Safari.'; };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(link).then(function () { done(true); }, function () { done(false); }); else done(false);
      } }, 'Open in Safari'));
      b.appendChild(msg);
    }
    document.body.insertBefore(b, el.card);
  }

  // ---------------------------------------------------------------- start
  function start() {
    C = PQ.cards; h = C.h;
    el = { card: $('card'), tray: $('tray'), pill: $('ph-pill'), sheet: $('ph-sheet'), panel: $('ph-panel'), sheetBody: $('ph-sheet-body'), sheetTitle: $('ph-sheet-title'),
      close: $('ph-close'), net: $('ph-net'), netText: $('ph-net-text'), dot: $('ph-dot'), step: $('ph-step'), prev: $('ph-prev'), next: $('ph-next'), sign: $('ph-sign') };
    banner();
    C.tray(el.tray);
    el.card.addEventListener('pointerdown', function () { touched = Date.now(); });
    el.card.addEventListener('input', function () { touched = Date.now(); });
    el.prev.addEventListener('click', function () { S.follow = false; go(S.n - 1); if (S.row && stopOf(S.row) !== S.n) pill('Back to the big screen: stop ' + stopOf(S.row) + '.', stopOf(S.row)); });
    el.next.addEventListener('click', function () { S.follow = false; go(S.n + 1); if (S.row && stopOf(S.row) !== S.n) pill('Back to the big screen: stop ' + stopOf(S.row) + '.', stopOf(S.row)); });
    el.pill.addEventListener('click', function () { var n = S.pend; S.follow = true; closeSheet(); if (n != null) go(n); });
    el.close.addEventListener('click', closeSheet);
    el.sheet.addEventListener('click', function (e) { if (e.target === el.sheet) closeSheet(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
    el.sign.addEventListener('click', function () { sheet(C.signed() ? 'tray' : 'sign'); });
    bus.on('tray:open', function () { sheet('tray'); });
    bus.on('stage:state', onStage);
    bus.on('net:status', status);
    bus.on('net:joined', function () { status(); if (S.n === 0 || S.n == null) draw(); });
    bus.on('net:closed', function () { status(); });
    bus.on('sign:done', function () {
      var t = store.get('tray') || {}; t.fresh = 'd7'; store.set('tray', t);
      bus.emit('tray:draw', {}); flour('d7'); syncSign();
    });
    bus.on('net:sent', function (d) { if (d && d.kind === 'sign') syncSign(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && S.pend != null && S.follow && !S.sheet) go(S.pend); });
    syncSign();
    status(PQ.net.status);
    var at = ui().at, seen = maxSeen();
    if (seen >= 12) document.body.classList.add('ph-has-tray');
    if (S.n == null) go(at != null ? at : 0);               // the saved card at once; the stage row moves it on arrival
    var r = PQ.net.last(); if (r) onStage(r);
  }
  function syncSign() {
    var s = C.signed();
    el.sign.textContent = s ? 'Pledged' : 'Pledge';
    el.sign.classList.toggle('on', s);
    if (s) document.body.classList.add('ph-has-tray');
  }
  document.addEventListener('DOMContentLoaded', start);
  PQ.companion = { go: go, sheet: sheet, state: function () { return { n: S.n, follow: S.follow, pend: S.pend, sheet: S.sheet }; } };
})(window.PQ = window.PQ || {});
