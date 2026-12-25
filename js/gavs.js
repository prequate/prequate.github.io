/* Prequate AI masterclass live room (GAVS 2026). Built on the IIGF 2026 live room (Prequate): one page is the big screen and
   every phone. Votes go to Supabase through locked-down functions; phones get a random id, nothing personal. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const C = window.GAVS, PACK = (window.PQ && PQ.PACK) || {items: []}, ITEM = Object.fromEntries(PACK.items.map(i => [i.id, i]));
  const API = "https://lfdkqrnmvjxulmnsqgya.supabase.co/rest/v1/rpc/", KEY = "sb_publishable_KVtkiwr5xO2XTOZxhEq5ig_v3fu2G1P";
  let live = null; // null = not known yet, true = room connected, false = this phone only
  const raw = (fn, body) => fetch(API + fn, {method: "POST", headers: {apikey: KEY, "Content-Type": "application/json"}, body: JSON.stringify(body || {})})
    .then(r => r.status === 204 ? null : r.json().catch(() => ({})).then(j => { if (!r.ok) { const e = new Error(j.message || "failed"); e.status = r.status; throw e; } return j; }));
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  // ---- every answer gets through: a busy or unreachable room retries with growing, random gaps; meanwhile the answer waits
  // on the phone (the outbox) and goes the next time the room answers. Only writes that overwrite the same row go here
  // (vote, join, the private note), so a repeat can never count anyone twice. Upvotes toggle, so they never retry.
  // The newest answer for a question owns its slot: an older one still retrying stops, so it can never land last.
  // Sends for one slot run one at a time. The pledge keeps its own on-phone copy (pledge.js).
  const SAFE = /^gavs_live_(vote|join|bet_note)$/, OUTK = "gavs-outbox";
  const passing = e => !e.status || e.status === 408 || e.status === 429 || e.status >= 500;
  const slot = (fn, b) => fn + ":" + (b.p_poll || "");
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const same = (k, body) => { const c = (store(OUTK) || {})[k]; return !!c && JSON.stringify(c[1]) === JSON.stringify(body); };
  function park(fn, body) { const q = store(OUTK) || {}; q[slot(fn, body)] = [fn, body]; store(OUTK, q); }
  function unpark(k, body) { if (!same(k, body)) return; const q = store(OUTK) || {}; delete q[k]; store(OUTK, q); }
  const chain = {};
  const inTurn = (k, job) => (chain[k] = (chain[k] || Promise.resolve()).catch(() => {}).then(job));
  function hard(fn, body) {
    const k = slot(fn, body); park(fn, body);
    return inTurn(k, async () => {
      for (let n = 0; ; n++) {
        if (!same(k, body)) return null; // a newer answer took the slot, or this one already went
        try { const r = await raw(fn, body); unpark(k, body); return r; }
        catch (e) { if (!passing(e)) { unpark(k, body); throw e; } if (n >= 2) throw e; await wait((900 << n) * (0.6 + Math.random() * 0.8)); }
      }
    });
  }
  // send whatever is current in each slot (never a stale copy), one slot at a time
  function flush() { Object.keys(store(OUTK) || {}).forEach((k, i) => setTimeout(() => inTurn(k, () => { const c = (store(OUTK) || {})[k]; if (!c) return;
    return raw(c[0], c[1]).then(() => unpark(k, c[1]), e => { if (!passing(e)) unpark(k, c[1]); }); }), i * 400)); }
  setTimeout(flush, 2000 + Math.random() * 4000); setInterval(() => { if (!document.hidden) flush(); }, 30000 + Math.random() * 10000);
  addEventListener("online", () => setTimeout(flush, Math.random() * 5000));
  const rpc = (fn, body) => (SAFE.test(fn) ? hard(fn, body) : raw(fn, body));
  const me = (() => { let k = store("gavs-me"); if (!k || !/^[a-z0-9]{8,32}$/.test(k)) { k = (crypto.randomUUID ? crypto.randomUUID().replace(/-/g, "") : Math.random().toString(36).slice(2) + Date.now().toString(36)).slice(0, 20); store("gavs-me", k); } return k; })();
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mine = store("gavs-mine") || {};
  const ups = new Set(store("gavs-ups") || []);
  let asked = store("gavs-asked") || 0;
  const pad = n => String(n).padStart(2, "0");
  const OK = '<svg aria-hidden="true"><use href="#i-ok"/></svg>';
  const toast = msg => { $$(".toast").forEach(t => t.remove()); const t = document.createElement("div"); t.className = "toast"; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 3400); };
  window.GAVS_RT = {rpc, store, me, esc, toast};
  // ---- reads for the audience come from the CDN (api/live.js), so a full hall costs the database almost nothing.
  // The host reads the database directly (instant). On a laptop dev server there is no /api, so it reads directly too.
  // EDGE_READS: switch on once the Vercel team is on Pro. On Hobby, a full hall polling through Vercel could use up the
  // month's included requests in one session and Vercel would pause the whole site; reading the database directly only
  // gets slower under load (phones then poll less often, and every vote still lands through the outbox above).
  const EDGE_READS = false;
  const EDGE = EDGE_READS && /\.vercel\.app$/.test(location.hostname), READS = {tally: "gavs_live_tally", wall: "gavs_live_pledge_wall"};
  const read = what => (window.GAVS_RT.HOST || !EDGE ? raw(READS[what]) : fetch("/api/live?fn=" + what).then(r => {
    if (!r.ok) throw new Error("edge " + r.status); const age = +r.headers.get("age") || 0;
    return r.json().then(j => { if (j && typeof j === "object") j._age = age; return j; }); }));
  window.GAVS_RT.read = read;

  // ---- roles ----
  const qs = new URLSearchParams(location.search);
  let HOST = null;
  try { if (qs.get("host")) { sessionStorage.setItem("gavs-host", qs.get("host")); history.replaceState(null, "", location.pathname + location.hash); } HOST = sessionStorage.getItem("gavs-host"); } catch (e) {}
  window.GAVS_RT.HOST = HOST;
  if (HOST) { $("#hostbar").hidden = false; $("#role").hidden = false; $("#role").textContent = "Host"; document.body.classList.add("is-host"); }
  else $("#follow").hidden = false;

  // ---- sound: a soft tick on every answer ----
  let sound = true; try { sound = localStorage.getItem("pq-sound") !== "off"; } catch (e) {}
  const sb = $("#sndb"), syncS = () => { sb.setAttribute("aria-pressed", String(sound)); sb.setAttribute("aria-label", sound ? "Sound on" : "Sound off"); sb.classList.toggle("off", !sound); };
  syncS(); sb.onclick = () => { sound = !sound; try { localStorage.setItem("pq-sound", sound ? "on" : "off"); } catch (e) {} syncS(); };
  let ac = null;
  const sfx = (f = 660) => { if (!sound) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const n = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = "triangle"; o.frequency.value = f;
    g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(.12, n + .015); g.gain.exponentialRampToValueAtTime(.0001, n + .5); o.connect(g); g.connect(ac.destination); o.start(n); o.stop(n + .55); } catch (e) {} };

  // ---- builders ----
  const optHTML = (v, k, d, extra = "", pre = "") => `<button type="button" data-v="${v}"${extra}><span class="ot">${pre}<span class="yp">${OK}<span>Your pick</span></span><span class="pc"></span></span><span class="k">${IC(k)}${k}</span>${d ? `<span class="d">${d}</span>` : ""}</button>`;
  function IC(l) { return window.PQ_ICON ? window.PQ_ICON.html(l) : ""; }
  const cols = n => ["", "", "two", "three", "four", "five"][n] || "";
  { const tools = PACK.items.filter(i => i.zip).map(i => `<span><i>${esc(i.fn)}</i> <b>${esc(i.job)}</b> <i>· ${esc(i.id)}-prequate</i></span>`).join(""); $("#ticker").innerHTML = `<div>${tools}${tools}</div>`; }
  $('.opts[data-poll="warm"]').innerHTML = C.WARM.map(([v, k, d]) => optHTML(v, k, d)).join("");
  $("#facts").innerHTML = [["", "", "16", [16, "", ""], "years"], ["", "", "2,000+", [2000, "", "+"], "projects"],
    ["", "", "800+", [800, "", "+"], "firms helped"]]
    .map(([x, l, b, c, p], i) => `<div class="fact rv" style="--i:${i}">${x ? `<span class="fx"><span>${x}</span><span>${l}</span></span>` : ""}<b${c ? ` data-to="${c[0]}" data-pre="${c[1]}" data-suf="${c[2]}"` : ""}>${b}</b><p>${esc(p)}</p></div>`).join("");
  $("#mand").innerHTML = C.WHATIF.map(([v, k, d, p]) => `<button type="button" data-v="${v}"><span class="k">${IC(k)}${k}</span><span class="d">${esc(d)}</span>${p ? `<span class="pb">${esc(p)}</span>` : ""}<span class="n"></span></button>`).join("");
  $("#lambno").innerHTML = C.LAMB_NO.map(t => `<li data-step>${esc(t)}</li>`).join("");
  $("#lambyes").textContent = C.LAMB_YES;
  const BET = window.GAVS_SURVEY.polls.bet.opts;
  $('.opts[data-poll="bet"]').innerHTML = BET.map(([v, k, d]) => optHTML(v, k, d)).join("");
  // the "why" behind a bet: private to Prequate (no function returns it); kept on the phone until the room is reachable
  const betSend = t => (window.GAVS_MYAI ? window.GAVS_MYAI.note("bet", t) : rpc("gavs_live_bet_note", {p_voter: me, p_note: t})).then(() => { store("gavs-bet-pending", null); $("#betn").textContent = "Got it. Thank you. This shapes what we build next."; })
    .catch(err => { if (/bad text/i.test(err.message)) { $("#betn").textContent = "A few words, please (3 to 220 letters)."; return; } store("gavs-bet-pending", t); $("#betn").textContent = "Saved on this phone. It sends when the room connects."; });
  $('.opts[data-poll="bet"]').addEventListener("click", e => { const b = e.target.closest('button[data-v="other"]'); if (b) setTimeout(() => $("#beti").focus(), 250); });
  $("#betf").addEventListener("submit", e => { e.preventDefault(); const t = $("#beti").value.trim(); if (!t) return; $("#beti").value = ""; betSend(t); });
  if (store("gavs-bet-pending")) betSend(store("gavs-bet-pending"));
  $('.opts[data-poll="in"]').innerHTML = [["in", "I'm in", ""], ["show", "Show me first", ""]].map(([v, k, d]) => optHTML(v, k, d)).join("");

  // ---- AI school: four chapter screens, each a stepper of lessons ----
  const CH = C.CHAPTERS || [], L = CH.flatMap(c => c.lessons);
  // a lesson's skill: a full -prequate skill from the pack, or one written for that lesson
  const SKC = window.GAVS_CUSTOM_SKILLS || {};
  const skillOf = l => { if (!l.skill) return null; const c = SKC[l.skill]; if (c) return {id: l.skill, name: c.name, job: c.job, full: c.full, zip: null};
    const it = ITEM[l.skill]; if (!it || !(it.full || it.starter)) return null; return {id: l.skill, name: it.name || it.id, job: it.job, line: it.line, full: it.full || it.starter, zip: it.zip}; };
  const SV = d => `<svg class="sv" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const IC_COPY = SV('<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>'), IC_GET = SV('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'), IC_GO = d => SV(d > 0 ? '<path d="M5 12h14M13 6l6 6-6 6"/>' : '<path d="M19 12H5M11 6l-6 6 6 6"/>');
  const skillHTML = l => { const k = skillOf(l); if (!k) return "";
    return `<div class="skc"><span class="skn">/${esc(k.name)}</span><div class="skb"><a class="pbtn main" target="_blank" rel="noopener" data-try="${esc(k.id)}" href="https://claude.ai/new?q=${encodeURIComponent(k.full)}">Try in Claude</a>
      <button type="button" class="pbtn icb" data-skcopy="${esc(k.id)}" aria-label="Copy the skill" title="Copy">${IC_COPY}</button>${k.zip ? `<a class="pbtn icb" href="${esc(k.zip)}" download aria-label="Install the skill" title="Install">${IC_GET}</a>` : ""}</div></div>`; };
  const paneHTML = l => `<div class="pane" data-pane="${l.id}"><div class="lg"><div class="lt">
      <h2 class="disp">${l.t}</h2>${skillHTML(l)}</div>
      <div class="lv"><div class="viz" data-viz="${esc(l.viz || "")}" data-fallback="/img/lessons/${esc(l.id)}.jpg"></div></div></div>
      ${l.q ? `<div class="lquiz"><p class="qq">${esc(l.q)}</p><div class="opts ${cols(l.opts.length)}" data-poll="l-${l.id}">${l.opts.map(([v, k]) => optHTML(v, esc(k), "", v === l.right ? ' data-right="1"' : "")).join("")}</div>
        <p class="why">${esc(l.why || "")}</p><p class="count" data-count="l-${l.id}"></p></div>` : ""}</div>`;
  { let at = $("#lessons-at");
    CH.forEach((c, ci) => {
      const panes = c.lessons.map(paneHTML).join("");
      at.insertAdjacentHTML("beforebegin", `<section class="sc t-dark school ch-${ci + 1}" data-id="school-${ci + 1}" data-title="AI school ${ci + 1} · ${esc(c.t)}" data-seg="AI school" data-do="Tap a lesson. Answer its check." data-ch="${ci}">
        <div class="orb sm" aria-hidden="true"><i class="glow"></i><i class="cor"></i><i class="cor2"></i><i class="disc"></i></div>
        <div class="in"><div class="chead"><p class="kick"><i></i>${esc(c.lvl || "")}</p>
          <div class="tabs" role="tablist">${c.lessons.map((l, k) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${!k}" aria-label="Lesson ${k + 1}: ${esc(l.short || l.t.replace(/<[^>]+>/g, ""))}" title="${esc(l.short || "")}"><i class="tick">${OK}</i></button>`).join("")}</div></div>
          <div class="panes">${panes}</div>
          <div class="pnav"><button type="button" class="pbtn icb" data-step="-1" aria-label="Previous lesson">${IC_GO(-1)}</button><button type="button" class="pbtn main icb" data-step="1" aria-label="Next">${IC_GO(1)}</button></div></div></section>`);
    });
    at.remove(); }
  // moving pictures: each lesson's visual is live HTML (js/viz.js, js/agents.js); a still image if a script is missing
  $$(".viz[data-viz]").forEach(el => { const k = el.dataset.viz, V = window.GAVS_VIZ || {};
    try { if (k === "agents" && window.GAVS_AGENTS) { el.classList.add("wide"); window.GAVS_AGENTS(el); el.insertAdjacentHTML("afterend", HOST ? `<a class="pqai" href="https://project-scaffold-five.vercel.app/#firm" target="_blank" rel="noopener"><i></i><span>See it running inside Prequate AI</span><b>Open</b></a>` : `<button type="button" class="pqai" data-agfull><i></i><span>Full screen</span><b>Play</b></button>`); } else if (V[k]) V[k](el); else throw 0; }
    catch (e) { el.innerHTML = `<img src="${esc(el.dataset.fallback)}" alt="" loading="lazy">`; } });
  // full screen for the agent scene: the real Fullscreen API where it exists; on iPhone, lift the scene to <body> as an overlay
  // (a transformed section would trap a fixed overlay inside itself) and put it back on close
  let agPh = null;
  const agClose = () => { const v = $(".viz.agfull"); if (!v || !agPh) return; v.classList.toggle("agfull", false); agPh.replaceWith(v); agPh = null; $$(".agx").forEach(x => x.replaceWith("")); document.documentElement.classList.toggle("agfull-on", false); };
  const agOpen = v => { agPh = document.createComment("ag"); v.replaceWith(agPh); document.body.appendChild(v); v.classList.add("agfull"); document.body.insertAdjacentHTML("beforeend", `<button type="button" class="agx" aria-label="Close full screen">Close</button>`); document.documentElement.classList.add("agfull-on"); };
  document.addEventListener("click", e => { const f = e.target.closest("[data-agfull]"); if (f) { const v = f.previousElementSibling;
      if (v.requestFullscreen && !/iP(hone|ad)/.test(navigator.userAgent)) v.requestFullscreen().catch(() => agOpen(v)); else agOpen(v); return; }
    if (e.target.closest(".agx")) agClose(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") agClose(); });
  document.addEventListener("click", e => { const b = e.target.closest("[data-try],[data-skcopy]"); if (!b) return; const id = b.dataset.try || b.dataset.skcopy, k = skillOf({skill: id}); if (!k) return;
    if (b.dataset.skcopy) e.preventDefault();
    (navigator.clipboard ? navigator.clipboard.writeText(k.full) : Promise.reject()).then(() => toast(b.dataset.try ? `Opening ${(b.textContent.match(/Claude|ChatGPT|Grok|Perplexity|Copilot/) || ["your AI"])[0]}. The prompt is copied too: paste it if the box is empty.` : "Skill copied. Paste it into Claude."), () => { if (b.dataset.skcopy) toast("Copy failed. Use Try it in Claude."); }); });
  const li = {};
  function setLesson(ci, k, quiet) {
    const sec = $(`[data-id="school-${ci + 1}"]`); if (!sec) return; const n = CH[ci].lessons.length; k = Math.max(0, Math.min(n - 1, k)); const changed = li[ci] !== undefined && li[ci] !== k; li[ci] = k;
    $$(".tabs [data-tab]", sec).forEach(b => b.setAttribute("aria-selected", String(+b.dataset.tab === k)));
    const tabs = $(".tabs", sec), onT = $(`.tabs [data-tab="${k}"]`, sec); // keep the active tab in view on phones (horizontal only)
    if (tabs && onT && tabs.scrollWidth > tabs.clientWidth) { const a = tabs.getBoundingClientRect(), r = onT.getBoundingClientRect(); tabs.scrollTo({left: tabs.scrollLeft + r.left - a.left - (a.width - r.width) / 2, behavior: calm || quiet ? "auto" : "smooth"}); }
    $$(".pane", sec).forEach((p, j) => { p.classList.toggle("on", j === k); if (j === k && changed && !calm) { p.classList.remove("enter"); void p.offsetWidth; p.classList.add("enter"); } });
    $('[data-step="-1"]', sec).disabled = k === 0; $('[data-step="1"]', sec).setAttribute("aria-label", k === n - 1 ? (ci === CH.length - 1 ? "On to the six functions" : "Next chapter") : "Next lesson");
    if (HOST && !quiet) broadcast(); turn();
  }

  document.addEventListener("click", e => {
    const t = e.target.closest(".school [data-tab]"); if (t) { setLesson(+t.closest(".school").dataset.ch, +t.dataset.tab); return; }
    const st = e.target.closest(".school [data-step]"); if (st) { const ci = +st.closest(".school").dataset.ch, k = li[ci] + +st.dataset.step;
      if (k >= CH[ci].lessons.length) go(ids[ids.indexOf("school-" + (ci + 1)) + 1]); else setLesson(ci, k); }
  });

  // ---- six functions: one screen each. Vote on the front; the card flips to the AI fix and the gift ----
  const F = C.FUNCS, FI = Object.fromEntries(F.map(f => [f.id, f]));
  /* 8 Dec plain pass: a tool is its name and two buttons. The prompt is for the AI, not the reader: whole and copyable, folded under "See the words" */
  const itemCard = (id, k, all) => { const it = ITEM[id]; if (!it) return ""; const p = it.starter || "", tr = p === it.full ? ` data-try="${esc(id)}"` : "", zip = it.zip ? `<a class="pbtn" href="${esc(it.zip)}" download>Download the skill</a>` : "";
    return `<div class="gitem${k ? "" : " on"}" data-item="${k}">${all.length > 1 ? "" : `<p class="gl">${IC("gift")}<b>${esc(it.job)}</b></p>`}
      ${p ? `<div class="pbtns"><button type="button" class="pbtn main" data-copy="${esc(p)}">Copy the prompt</button><a class="pbtn" target="_blank" rel="noopener"${tr} href="https://claude.ai/new?q=${encodeURIComponent(p)}">Open in Claude</a></div>
      <details class="gwords"><summary>See the words</summary><pre class="pr">${esc(p)}</pre><div class="pbtns"><a class="pbtn" target="_blank" rel="noopener"${tr} href="https://chatgpt.com/?q=${encodeURIComponent(p)}">Open in ChatGPT</a>${zip}</div></details>` : zip}</div>`; };
  { let at = $("#funcs-at");
    F.forEach(f => {
      const its = f.items.filter(id => ITEM[id]);
      /* front: the vote, and the problem as one picture and a stamp. back: what AI does, 3 steps, the tool to take home */
      at.insertAdjacentHTML("beforebegin", `<section class="sc t-dark round fn" data-id="f-${f.id}" data-title="${pad(f.n)} · ${esc(f.t)}" data-seg="Six functions" data-do="Tap an answer. Get your tool." data-poll="f-${f.id}" data-gift="${f.id}">
        <div class="rbg" aria-hidden="true"><div class="ph glow-bg"></div><div class="shade"></div><div class="bignum">${pad(f.n)}</div></div>
        <div class="in"><div class="fgrid"><div class="rl">
          <div class="rno rv"><b>${pad(f.n)}</b><p class="kick" style="margin:0"><i></i>${esc(f.s || f.t)}</p></div>
          <h2 class="disp">${f.q}</h2>
          <div class="opts ${cols(f.opts.length)} rv" style="--i:2" data-poll="f-${f.id}">${f.opts.map(([v, k, d]) => optHTML(v, esc(k), esc(d))).join("")}</div>
          <p class="count" data-count="f-${f.id}"></p>
          ${HOST ? `<button type="button" class="cta hostfix" data-fix="${f.id}"><span>Show the AI fix</span></button>` : ""}
        </div>
        <div class="flip rv" style="--i:1"><div class="fcard">
          <div class="fside front"><div class="pcard"><span class="ppic" aria-hidden="true">${window.PQ_ICON ? window.PQ_ICON.html(f.pic) : ""}</span>
            <div class="stamp">${esc(f.stamp)}<small>Before AI</small></div>
            <p class="proom">${IC("room")}<span class="lv">?</span></p></div></div>
          <div class="fside back"><div class="gpanel">
            <h3 class="gh">${IC("ai fix")}${esc(f.fix)}</h3>
            <ol class="gsteps">${f.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol>
            ${its.length > 1 ? `<div class="gtabs">${its.map((id, k) => `<button type="button" data-it="${k}" aria-pressed="${!k}">${IC("gift")}${esc(ITEM[id].job)}</button>`).join("")}</div>` : ""}
            ${its.map(itemCard).join("")}
            <div class="gbtns"><button type="button" class="pbtn wa" data-delegate="${f.task}">Send to my team</button><button type="button" class="pbtn" data-unflip>Back</button></div></div></div>
        </div></div></div></div></section>`);
    });
    at.remove(); }
  /* phones: the card sits under the vote, so bring it into view once it flips */
  document.addEventListener("click", e => { const b = e.target.closest(".fn .opts button[data-v]"); if (!b) return; const fl = b.closest(".fn").querySelector(".flip");
    setTimeout(() => { if (fl.getBoundingClientRect().top > innerHeight * .6) fl.scrollIntoView({behavior: calm ? "auto" : "smooth", block: "start"}); }, 500); });
  const shown = new Set(store("gavs-shown") || []);
  function paintFlips() { F.forEach(f => { const s = $(`[data-id="f-${f.id}"]`), o = !!mine["f-" + f.id] || shown.has(f.id); s.classList.toggle("flipped", o && !s._front); }); }
  document.addEventListener("click", e => {
    const fx = e.target.closest("[data-fix]"); if (fx) { const id = fx.dataset.fix, s = $(`[data-id="f-${id}"]`); s._front = false; shown.add(id); store("gavs-shown", [...shown]); paintFlips(); broadcast(); return; }
    const uf = e.target.closest("[data-unflip]"); if (uf) { const s = uf.closest(".fn"); s._front = true; s.classList.remove("flipped"); broadcast(); return; }
    const it = e.target.closest(".gtabs [data-it]"); if (it) { const p = it.closest(".gpanel"); $$(".gtabs [data-it]", p).forEach(b => b.setAttribute("aria-pressed", String(b === it))); $$(".gitem", p).forEach(g => g.classList.toggle("on", g.dataset.item === it.dataset.it)); }
  });

  // ---- gifts: 0 on arrival, 1 to 6 by voting, 7 by pledging ----
  const GIFTS = [{n: 0, t: "How to talk to AI", items: ["plain-words", "describe-business"], open: () => true},
    ...F.map(f => ({n: f.n, t: f.t, items: f.items, fn: f.id, open: () => !!HOST || !!mine["f-" + f.id]})),
    {n: 7, t: "The whole AI Asset Pack", items: ["start-here", "maestro", "build-my-tool"], open: () => !!HOST || !!store("gavs-pledge"), pledge: true}];
  // a gift also opens on phones when the presenter shows the fix on the big screen
  GIFTS.forEach(g => { if (g.fn) { const o = g.open; g.open = () => o() || shown.has(g.fn); } });
  function paintGifts() {
    const got = GIFTS.filter(g => g.n && g.open()).length; $("#giftn").textContent = `${got}/7`;
    if (window.__pqGot !== got) { window.__pqGot = got; dispatchEvent(new CustomEvent("gavs:toolkit", {detail: {got, all: got >= 7 || !!HOST}})); }
    $("#giftgrid").innerHTML = GIFTS.map(g => { const o = g.open();
      return `<div class="gft${o ? " open" : ""}"><span class="gn">${g.n ? `Tool ${g.n}` : "Welcome tool"}</span><h3>${esc(g.t)}</h3>
        ${o ? `<ul>${g.items.map(id => ITEM[id] ? `<li><b>${esc(ITEM[id].job)}</b> ${ITEM[id].zip ? `<a href="${esc(ITEM[id].zip)}" download>skill</a>` : ""} <a href="/library#prompts">prompt</a></li>` : "").join("")}${g.pledge ? `<li><a href="${esc(PACK.fullZip || "/library")}" download>Download the full pack</a></li>` : ""}</ul>`
          : `<p>${g.pledge ? "Take the Bharat AI Pledge to unlock it." : "Answer the vote to unlock it."}</p><button type="button" data-go="${g.pledge ? "pledge" : "f-" + g.fn}" data-x>Go there</button>`}</div>`; }).join("");
  }
  window.GAVS_RT.paintGifts = () => paintGifts();
  $("#giftb").onclick = () => { $("#files").hidden = false; lock(); };
  $("#files").addEventListener("click", e => { if (e.target.id === "files" || e.target.closest("[data-x]")) { $("#files").hidden = true; lock(); } });
  const lock = () => { document.body.style.overflow = !$("#files").hidden ? "hidden" : ""; };

  // ---- delegate and share on WhatsApp (opens WhatsApp; nothing is sent for you) ----
  const base = location.origin;
  const wa = t => window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank", "noopener");
  document.addEventListener("click", e => {
    const d = e.target.closest("[data-delegate]"); if (d) { const f = F.find(x => x.task === d.dataset.delegate);
      wa(`I am at the Prequate AI masterclass. Please try this by Friday: ${f.t.toLowerCase()}.\n${f.steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}\nThe steps and the ready prompt: ${base}/t/${f.task}`); return; }
    const c = e.target.closest("[data-copy]"); if (c) { const t = c.dataset.copy; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast("Copied. Paste it into Claude or ChatGPT."), () => toast("Press and hold the prompt to copy it.")); return; }
    const g = e.target.closest("[data-go]"); if (g && !g.closest("#rail")) { e.preventDefault(); go(g.dataset.go); }
  });
  if ($("#sharewa")) $("#sharewa").onclick = () => wa(`I just learned how to put AI to work in my business at the Prequate AI masterclass. Free Prequate AI tools and prompts here: ${base}`);

  // ---- section chrome: meta row and rail ----
  let cur = "cover";
  const secs = $$(".sc"), ids = secs.map(s => s.dataset.id), N = secs.length;
  secs.forEach((s, i) => { if (s.dataset.id === "cover") return; const m = document.createElement("div"); m.className = "meta"; m.innerHTML = `<b>${pad(i + 1)} / ${N}</b><span>${esc(s.dataset.title)}</span><span>${esc(s.dataset.seg)}</span>`; s.prepend(m); });
  $("#rail").innerHTML = secs.map(s => `<button type="button" data-go="${s.dataset.id}"><i></i><span>${esc(s.dataset.title)}</span></button>`).join("");
  $("#rail").addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) go(b.dataset.go); });

  // ---- voting ----
  let T = {};
  const queue = {};
  function vote(poll, choice) {
    mine[poll] = choice; store("gavs-mine", mine); markMine(); sfx(poll.startsWith("l-") ? 784 : 660);
    if (poll.startsWith("f-")) { const sec = $(`[data-id="${poll}"]`); sec._front = false; paintGifts(); paintFlips(); giftBurst(sec); toast(`Tool ${FI[poll.slice(2)].n} of 7 unlocked.`); }
    queue[poll] = (queue[poll] || Promise.resolve()).then(() => rpc("gavs_live_vote", {p_poll: poll, p_voter: me, p_choice: choice})).then(pull1).catch(err => {
      if (/bad choice|bad poll/i.test(err.message)) toast("That didn't go through. Tap your answer again.");
      else { setLive(false); if (!poll.startsWith("f-") && !store("gavs-saved-note")) { store("gavs-saved-note", 1); toast("Saved. See the room's answers at the end."); } } });
  }
  document.addEventListener("click", e => {
    const b = e.target.closest(".opts button[data-v]"); if (b) { burst(b); vote(b.closest(".opts").dataset.poll, b.dataset.v); return; }
    const u = e.target.closest(".up[data-id]"); if (u) { upvote(+u.dataset.id, u); return; }
  });
  let pick = (mine.first || "").split(",").filter(Boolean);
  $("#mand").addEventListener("click", e => { const b = e.target.closest("button[data-v]"); if (!b) return; const v = b.dataset.v; burst(b);
    pick = pick.includes(v) ? [] : [v]; /* pick one (owner, 8 Dec: fewer choices) */
    if (pick.length) vote("first", pick.join(",")); else { delete mine.first; store("gavs-mine", mine); markMine(); } });
  function markMine() {
    $$(".opts[data-poll]").forEach(o => { $$("button", o).forEach(b => b.classList.toggle("me", mine[o.dataset.poll] === b.dataset.v));
      const pn = o.closest(".pane"); if (pn) { const a = !!mine[o.dataset.poll] || !!HOST; pn.classList.toggle("answered", a); const sc = pn.closest(".school"), k = $$(".pane", sc).indexOf(pn); const tb = $(`[data-tab="${k}"]`, sc); if (tb) tb.classList.toggle("done", !!mine[o.dataset.poll]); } });
    paintFlips();
    $$("#mand button").forEach(b => b.classList.toggle("me", pick.includes(b.dataset.v)));
    turn();
  }

  // ---- motion helpers ----
  function setPct(el, v) { if (!el) return; if (v === null) { el.textContent = ""; el._v = 0; return; } const from = el._v || 0; el._v = v;
    if (calm || from === v || !el.isConnected) { el.textContent = v + "%"; return; } const t0 = performance.now();
    const step = now => { if (el._v !== v) return; const p = Math.min(1, (now - t0) / 750); el.textContent = Math.round(from + (v - from) * (1 - Math.pow(1 - p, 3))) + "%"; if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
  function burst(b) { b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); if (calm) return;
    const r = b.getBoundingClientRect(), w = document.createElement("div"); w.className = "burst"; w.setAttribute("aria-hidden", "true");
    w.style.left = (r.left + r.width / 2) + "px"; w.style.top = (r.top + r.height / 2) + "px";
    for (let i = 0; i < 12; i++) { const d = document.createElement("i"), a = i / 12 * Math.PI * 2 + Math.random() * .3, dist = 46 + Math.random() * 46;
      d.style.setProperty("--dx", (Math.cos(a) * dist).toFixed(1) + "px"); d.style.setProperty("--dy", (Math.sin(a) * dist).toFixed(1) + "px"); d.style.setProperty("--s", (.6 + Math.random() * .8).toFixed(2)); w.appendChild(d); }
    document.body.appendChild(w); setTimeout(() => w.remove(), 900); }

  // ---- questions and upvotes ----
  $("#askf").addEventListener("submit", e => { e.preventDefault();
    const inp = $("#aski"), note = $("#askn"), v = inp.value.trim(); if (!v) return; const btn = e.target.querySelector("button"); btn.disabled = true;
    rpc("gavs_live_word", {p_wall: "ask", p_voter: me, p_word: v}).then(() => { inp.value = ""; asked++; store("gavs-asked", asked); note.textContent = "Sent. Upvote the questions you want answered first."; sfx(); turn(); pull1(); })
      .catch(err => { note.textContent = /limit/.test(err.message) ? "That is your three. Thank you!" : /bad text/.test(err.message) ? "Try a shorter question, without < or >." : "The room isn't connected right now. Raise your hand and ask us out loud."; })
      .finally(() => { btn.disabled = false; }); });
  let armed = null, armT = 0; const gone = new Set();
  function paintQs() {
    const ask = (T.ask || []).filter(q => !gone.has(q.id));
    $("#qs").innerHTML = ask.length ? ask.map(q => `<div class="q${HOST ? " hq" : ""}"><button type="button" class="up${ups.has(q.id) ? " me" : ""}" data-id="${q.id}" aria-label="Upvote"><svg aria-hidden="true"><use href="#i-up"/></svg><b>${q.up || 0}</b></button><p>${esc(q.q)}</p>${HOST ? `<button type="button" class="qdel${armed === q.id ? " arm" : ""}" data-del="${q.id}" aria-label="Delete this question">${armed === q.id ? "Tap again to delete" : '<svg aria-hidden="true"><use href="#i-x"/></svg><span>Delete</span>'}</button>` : ""}</div>`).join("")
      : `<p class="empty">${live === false ? "No questions yet. Ask out loud." : "No questions yet."}</p>`;
  }
  $("#qs").addEventListener("click", e => { const d = e.target.closest("[data-del]"); if (!d || !HOST) return; e.stopPropagation(); const id = +d.dataset.del;
    if (armed !== id) { armed = id; clearTimeout(armT); armT = setTimeout(() => { armed = null; paintQs(); }, 4000); paintQs(); return; }
    armed = null; clearTimeout(armT); gone.add(id); paintQs();
    rpc("gavs_live_del_word", {p_key: HOST, p_id: id}).then(pull1).catch(() => { gone.delete(id); paintQs(); toast("Delete didn't go through. Check the host link."); }); });
  function upvote(id, btn) {
    const on = !ups.has(id); on ? ups.add(id) : ups.delete(id); store("gavs-ups", [...ups]);
    btn.classList.toggle("me", on); const n = btn.querySelector("b"); n.textContent = Math.max(0, (+n.textContent || 0) + (on ? 1 : -1));
    rpc("gavs_live_upvote", {p_id: id, p_voter: me}).then(pull1).catch(() => toast("That didn't go through. Tap the arrow again."));
  }

  // ---- painting: real counts only. With no room connection a phone shows its own answer and says so. ----
  const pct = (n, t) => t ? Math.round(100 * n / t) : 0;
  const sum = c => Object.values(c || {}).reduce((a, b) => a + b, 0);
  const waitTxt = () => ""; /* 8 Dec: no filler under every question */ // offline: say nothing under every poll; vote() toasts "Saved" once
  function paintOpts() {
    $$(".opts[data-poll]").forEach(o => { const poll = o.dataset.poll, c = (T.polls || {})[poll] || {}, tot = sum(c);
      $$("button[data-v]", o).forEach(b => { const n = c[b.dataset.v] || 0; b.style.setProperty("--p", pct(n, tot) + "%"); setPct(b.querySelector(".pc"), tot ? pct(n, tot) : null); });
      const cnt = $(`[data-count="${poll}"]`); if (!cnt) return;
      if (!tot) { cnt.textContent = waitTxt(); cnt.classList.remove("peer"); return; }
      /* peers, live: what the other owners in this room are choosing right now */
      const tb = $$("button[data-v]", o).sort((x, y) => (c[y.dataset.v] || 0) - (c[x.dataset.v] || 0))[0], k = tb && tb.querySelector(".k"), d = tb && tb.querySelector(".d");
      const lab = k ? (k.textContent.trim().length <= 2 && d ? `${k.textContent.trim()}: ${d.textContent.trim()}` : k.textContent.trim()) : "";
      cnt.classList.add("peer");
      cnt.innerHTML = `<i></i><b>Live</b> ${tot} ${tot === 1 ? "owner" : "owners"} in this room answered${lab ? ` · most picked <strong>${esc(lab.length > 60 ? lab.slice(0, 58) + "…" : lab)}</strong> (${pct(c[tb.dataset.v] || 0, tot)}%)` : ""}`; });
  }
  function median(counts, order) { const tot = order.reduce((a, k) => a + (counts[k] || 0), 0); if (!tot) return null; let run = 0; for (const k of order) { run += counts[k] || 0; if (run >= tot / 2) return k; } return null; }
  function paintCols(wrap, poll, order) {
    const c = (T.polls || {})[poll] || {}, tot = order.reduce((a, k) => a + (c[k] || 0), 0), mx = Math.max(1, ...order.map(k => c[k] || 0));
    $$("button[data-v]", wrap).forEach(b => { const n = c[b.dataset.v] || 0; b.querySelector(".col").style.setProperty("--p", (tot ? 100 * n / mx * .88 : 0) + "%"); b.querySelector(".col b").textContent = tot ? pct(n, tot) + "%" : ""; });
    return tot;
  }
  const SHORT = {sales: "Sales", mkt: "Marketing", cash: "Money in", schemes: "Schemes", people: "Staff", monday: "Weekly numbers"};
  const topOf = (c, opts) => opts.map(o => [o, c[o[0]] || 0]).sort((a, b) => b[1] - a[1])[0];
  $("#verdicts").innerHTML = F.map((f, i) => `<article class="vc rv" style="--i:${i}" data-vr="${f.id}"><div class="vh"><span><strong>${esc(SHORT[f.id] || f.t)}</strong></span></div>
    <div class="vw"><strong class="vtop">—</strong><em class="vpc"></em></div><p class="vn"></p></article>`).join("");

  function render(t) {
    T = t; $("#ppl").textContent = t.people || 0; $(".room") && ($(".room").hidden = !t.people);
    paintOpts();
    const P = t.polls || {}, V = t.voters || {};
    F.forEach(f => { const c = P["f-" + f.id] || {}, tot = sum(c), sec = $(`[data-id="f-${f.id}"]`), lv = $(".lv", sec), st = $(".stamp", sec), v = $(`.vc[data-vr="${f.id}"]`);
      if (!tot) { lv.textContent = "?"; st.innerHTML = `${esc(f.stamp)}<small>Before AI</small>`; $(".vtop", v).textContent = "—"; setPct($(".vpc", v), null); $(".vn", v).textContent = ""; v.classList.remove("has"); return; }
      const top = topOf(c, f.opts), lt = `${top[0][1]} · ${pct(top[1], tot)}%`;
      if (lv.textContent !== lt) { lv.textContent = lt; if (!calm) { lv.classList.remove("flash"); void lv.offsetWidth; lv.classList.add("flash"); } }
      st.innerHTML = `The room<small>${tot} ${tot === 1 ? "answer" : "answers"}</small>`;
      $(".vtop", v).textContent = top[0][1].length <= 2 && top[0][2] ? `${top[0][1]}: ${top[0][2]}` : top[0][1]; /* a lettered option (A/B) needs its words */ setPct($(".vpc", v), pct(top[1], tot)); $(".vn", v).textContent = `${tot} ${tot === 1 ? "vote" : "votes"}`; v.classList.add("has"); });
    const m = P.first || {}, mv = C.WHATIF.map(([k]) => [k, m[k] || 0]).sort((a, b) => b[1] - a[1]), mmax = mv[0][1] || 1;
    $$("#mand button").forEach(b => { const n = m[b.dataset.v] || 0, rank = mv.findIndex(x => x[0] === b.dataset.v);
      b.querySelector(".n").textContent = n || ""; b.style.setProperty("--p", (100 * n / mmax) + "%"); b.classList.toggle("top", n > 0 && rank < 3); b.style.order = mv[0][1] ? rank : 0; });
    $('[data-count="first"]').textContent = V.first ? `${V.first} ${V.first === 1 ? "vote" : "votes"}` : "";
    $("#top5").innerHTML = mv.filter(x => x[1]).slice(0, 3).map(([k, n]) => `<li>${esc(C.WHATIF.find(x => x[0] === k)[1])}<small>${n}</small></li>`).join("") || '<li class="wait">—</li>';
    { const b = P.bet || {}, bv = BET.map(([k, l]) => [l, b[k] || 0]).filter(x => x[1]).sort((x, y) => y[1] - x[1]).slice(0, 3);
      const MY = window.GAVS_MYAI, top3 = (c, list, el, w) => { const v = list.map(([k, l]) => [l, c[k] || 0]).filter(x => x[1]).sort((x, y) => y[1] - x[1]).slice(0, 3);
        $(el).innerHTML = v.map(([l, n]) => `<li>${esc(l)}<small>${n}</small></li>`).join("") || `<li class="wait">${w}</li>`; };
      
      $("#bet3").innerHTML = bv.map(([l, n]) => `<li>${esc(l)}<small>${n}</small></li>`).join("") || '<li class="wait">—</li>'; }
    { let r = 0, n = 0; L.forEach(l => { const c = P["l-" + l.id] || {}; n += sum(c); r += c[l.right] || 0; }); $("#csum").innerHTML = n ? `<b>${pct(r, n)}%</b><span>right</span>` : "<span>—</span>"; } /* one number, not 16 rows (owner, 8 Dec) */
    paintQs(); markMine();
    offset = Date.parse(t.now) + 1000 * (t._age || 0) - Date.now(); if (!/^f-/.test(t.section || "")) started = t.started && Date.parse(t.now) - Date.parse(t.started) < 3 * 3600e3 ? Date.parse(t.started) : null; tick();
    if (window.GAVS_PLEDGE) window.GAVS_PLEDGE.count(t.pledged || 0);
    if (!HOST && t.section && !/^f-/.test(t.section) && t.section !== lastSec) { const first = lastSec === null; lastSec = t.section; if (followOn && !(first && t.section === "cover")) applyToken(t.section); }
  }
  function setLive(v) { if (live === v) return; live = v; document.body.classList.toggle("offline", v === false); if (v === false) { T = {}; paintOpts(); render({polls: {}, voters: {}, ask: [], people: 0}); } }

  // ---- turn bar ----
  function state(id) {
    const s = secs[ids.indexOf(id)]; if (!s) return null;
    if (id === "whatif") return pick.length >= 3 ? true : pick.length ? `${pick.length} of 3 picked` : false;
    if (id === "ask") return asked > 0;
    if (/^school-/.test(id)) { const c = CH[+s.dataset.ch], n = c.lessons.filter(l => l.q).length, d = c.lessons.filter(l => l.q && mine["l-" + l.id]).length; return !n ? null : d >= n ? true : d ? `${d} of ${n} checks` : false; }
    if (s.dataset.poll) return !!mine[s.dataset.poll];
    return null;
  }
  function turn() {
    const i = ids.indexOf(cur), s = secs[i]; if (!s) return; const d = cur === "cover" ? (HOST ? "Scan the code to join the room. It works without an app." : "You're in. Answer on every screen.") : s.dataset.do || "";
    $("#tn").textContent = `${pad(i + 1)} / ${N} · ${s.dataset.title}`;
    $("#tx").textContent = HOST && /^(Tap|Pick|Ask|Answer)/.test(d) ? "On your phone: " + d.charAt(0).toLowerCase() + d.slice(1) : d;
    const ts = $("#ts"), poll = s.dataset.poll;
    if (HOST) { const n = poll ? ((T.voters || {})[poll] || 0) : null; ts.className = "ts" + (n ? " done" : ""); ts.textContent = n === null ? "" : `${n} answered`; }
    else { const st = state(cur); ts.className = "ts" + (st === true || st === "Unlocked" ? " done" : st === null ? "" : " go"); ts.innerHTML = st === true ? OK + (s.dataset.gift ? "Gift unlocked" : "Done") : st === null ? "" : typeof st === "string" ? esc(st) : "Your turn"; }
    $("#tprev").disabled = i === 0; $("#tnext").disabled = i === N - 1;
  }
  $("#tprev").onclick = () => go(ids[Math.max(0, ids.indexOf(cur) - 1)]);
  $("#tnext").onclick = () => go(ids[Math.min(N - 1, ids.indexOf(cur) + 1)]);

  // ---- clock and polling ----
  let lastSec = null, offset = 0, started = null;
  function tick() {
    if (!started) { $("#ctime").textContent = "90:00"; $("#cseg").textContent = "GAVS 2026 · Bangalore Palace"; return; }
    const s = Math.max(0, Math.floor((Date.now() + offset - started) / 1000)), mm = Math.floor(s / 60);
    $("#ctime").textContent = pad(mm) + ":" + pad(s % 60);
    const seg = C.SEG.find(x => mm >= x[0] && mm < x[1]); $("#cseg").textContent = seg ? `${seg[0]}–${seg[1]} min · ${seg[2]}` : "Over time";
  }
  setInterval(tick, 1000);
  let timer = 0, last = "";
  let crowd = 0;
  const pull1 = () => read("tally").then(t => { crowd = t.people || 0; setLive(true); const k = JSON.stringify([t.polls, t.ask, t.people, t.section, t.started, t.pledged]); if (k !== last) { last = k; render(t); } }).catch(() => setLive(false));
  const loop = () => { pull1().finally(() => { clearTimeout(timer); timer = setTimeout(loop, document.hidden ? 9000 : live === false ? 20000 * (0.75 + Math.random() / 2) : HOST ? 1500 : pace(crowd)); }); };
  // a bigger crowd polls less often: on the CDN this keeps the request bill sane, direct it keeps the database breathing
  function pace(n) { const ms = EDGE ? (n > 20000 ? 10000 : n > 2000 ? 5000 : 2500) : (n > 3000 ? 15000 : n > 1000 ? 8000 : n > 300 ? 5000 : 2500); return ms * (0.85 + Math.random() * 0.3); }
  // automated browsers (tests, crawlers driven by webdriver) never count as people in the room
  if (!navigator.webdriver) setTimeout(() => rpc("gavs_live_join", {p_voter: me}).catch(() => {}), HOST ? 0 : Math.random() * 3000); loop();
  document.addEventListener("visibilitychange", () => { if (!document.hidden) loop(); });

  // ---- follow mode, broadcast and keys ----
  let followOn = store("gavs-follow") !== false;
  const fb = $("#followb"), syncF = () => { fb.setAttribute("aria-pressed", String(followOn)); fb.querySelector("span").textContent = followOn ? "Following the big screen" : "Follow the big screen"; };
  syncF(); fb.onclick = () => { followOn = !followOn; store("gavs-follow", followOn); syncF(); if (followOn && lastSec) applyToken(lastSec); };
  const typing = () => /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "");
  function go(id, soft) { const s = secs.find(x => x.dataset.id === id); if (!s || (soft && typing())) return;
    const jump = () => s.scrollIntoView({behavior: "auto", block: "start"});
    if (window.GAVS_CUT && Math.abs(s.getBoundingClientRect().top) > 40) window.GAVS_CUT(jump, s.dataset.title); else s.scrollIntoView({behavior: calm ? "auto" : "smooth", block: "start"}); }
  window.GAVS_RT.go = go;
  const token = () => { const s = secs[ids.indexOf(cur)]; if (!s) return cur;
    if (s.dataset.ch !== undefined) return cur + "-" + ((li[+s.dataset.ch] || 0) + 1);
    if (s.classList.contains("fn")) return s.classList.contains("flipped") ? cur + "-fix" : cur;
    return cur; };
  function applyToken(tok) { let m;
    if ((m = /^school-(\d+)-(\d+)$/.exec(tok))) { go("school-" + m[1], true); setLesson(+m[1] - 1, +m[2] - 1, true); return; }
    if ((m = /^(f-[a-z]+)-fix$/.exec(tok))) { go(m[1], true); const s = $(`[data-id="${m[1]}"]`); if (s) { s._front = false; shown.add(m[1].slice(2)); store("gavs-shown", [...shown]); paintGifts(); paintFlips(); } return; }
    go(tok, true); }
  let bt = 0, sent = null;
  function broadcast() { if (!HOST) return; clearTimeout(bt); bt = setTimeout(() => { const t = token(); if (t === sent) return; sent = t; rpc("gavs_live_host", {p_key: HOST, p_section: t}).catch(() => { $("#hostbar b").textContent = "Host key not accepted"; }); }, 350); }
  const io = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) { cur = e.target.dataset.id; const i = ids.indexOf(cur);
    $$("#rail button").forEach((b, j) => b.classList.toggle("on", j === i)); $("#progi").style.width = (100 * i / (N - 1)) + "%"; turn(); broadcast(); paintChap();
    if (history.replaceState) history.replaceState(null, "", cur === "cover" ? location.pathname : "#" + cur); } }); }, {rootMargin: "-48% 0px -48% 0px"});
  const fmt = n => n.toLocaleString("en-IN");
  function countUp(b) { const to = +b.dataset.to, pre = b.dataset.pre, suf = b.dataset.suf; if (calm) return; const t0 = performance.now();
    const step = now => { const p = Math.min(1, (now - t0) / 1600), v = Math.round(to * (1 - Math.pow(1 - p, 3))); b.textContent = pre + fmt(v) + suf; if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
  const seen = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const s = e.target; if (s.classList.contains("seen")) return; s.classList.add("seen"); $$("[data-to]", s).forEach(countUp); }), {threshold: .2});
  secs.forEach(s => { io.observe(s); seen.observe(s); });
  let spRaf = 0;
  const depth = () => { spRaf = 0; const vh = innerHeight; secs.forEach(s => { const r = s.getBoundingClientRect(); if (r.bottom < -vh || r.top > 2 * vh) return;
    const v = r.top > 0 ? -Math.min(1, r.top / vh) : r.bottom < vh ? Math.min(1, (vh - r.bottom) / vh) : 0; s.style.setProperty("--sp", v.toFixed(3)); s.style.setProperty("--spa", Math.abs(v).toFixed(3)); }); };
  if (!calm) { addEventListener("scroll", () => { if (!spRaf) spRaf = requestAnimationFrame(depth); }, {passive: true}); addEventListener("resize", depth); depth(); }
  const pendingSteps = s => (s ? $$("[data-step]", s).filter(x => !x.classList.contains("on")) : []);
  function stepNext(s) { const p = pendingSteps(s); if (!p.length) return false; p[0].classList.add("on"); if (!calm) sfx(520 + 40 * ($$("[data-step].on", s).length % 6)); return true; }
  const stepAll = s => $$("[data-step]", s).forEach(x => x.classList.add("on"));
  { let timer = 0;
    const auto = s => { clearInterval(timer); if (calm) { stepAll(s); return; } setTimeout(() => stepNext(s), 400); timer = setInterval(() => { if (!stepNext(s)) clearInterval(timer); }, 1100); };
    const bo = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting || HOST) return; auto(e.target); }), {threshold: .45});
    secs.filter(s => $("[data-step]", s)).forEach(s => {
      bo.observe(s);
      s.addEventListener("click", e => { if (HOST && !e.target.closest("button,a,input")) stepNext(s); }); }); }
  $("#tnext").onclick = () => { const i = ids.indexOf(cur); if (HOST && stepNext(secs[i])) return; go(ids[Math.min(N - 1, i + 1)]); };
  addEventListener("keydown", e => {
    if (typing() || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Escape") { $("#files").hidden = true; lock(); qrov.hidden = true; return; }
    const i = ids.indexOf(cur);
    if (["ArrowRight", "ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !e.shiftKey)) { e.preventDefault(); if (HOST && stepNext(secs[i])) return; go(ids[Math.min(N - 1, i + 1)]); }
    else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); go(ids[Math.max(0, i - 1)]); }
    else if (/^[1-9]$/.test(e.key) && /^school-/.test(cur)) setLesson(+secs[i].dataset.ch, +e.key - 1);
    else if ((e.key === "f" || e.key === "F") && HOST && /^f-/.test(cur)) $(`[data-id="${cur}"] [data-fix]`).click();
    else if (e.key === "q" || e.key === "Q") qrov.hidden = !qrov.hidden;
    else if (e.key === "g" || e.key === "G") { $("#files").hidden = !$("#files").hidden; lock(); }
    else if ((e.key === "t" || e.key === "T") && HOST) hostAct("start");
  });

  // ---- QR overlay ----
  const qrov = $("#qrov");
  $("#qrb").onclick = () => { qrov.hidden = false; };
  qrov.addEventListener("click", e => { if (e.target === qrov || e.target.closest("[data-close]")) qrov.hidden = true; });

  // ---- host controls ----
  function hostAct(a) {
    if (a === "start") rpc("gavs_live_host", {p_key: HOST, p_section: cur, p_start: true}).then(pull1).catch(() => toast("Host key not accepted."));
    if (a === "reset") { const s = secs[ids.indexOf(cur)], w = cur === "ask" ? "ask" : cur === "fx" ? "hours" : s && s.dataset.ch !== undefined ? "l-" + CH[+s.dataset.ch].lessons[li[+s.dataset.ch] || 0].id : s && s.dataset.poll; if (!w) return toast("Nothing to reset on this screen.");
      if (confirm("Clear all answers on this screen?")) rpc("gavs_live_reset", {p_key: HOST, p_what: w}).then(pull1).catch(() => toast("Reset failed.")); }
    if (a === "all" && confirm("Clear every vote and question for a fresh session?")) rpc("gavs_live_tally").then(async T => { for (const w of Object.keys(T.polls || {}).filter(w => !/^f-/.test(w)).concat("ask")) await rpc("gavs_live_reset", {p_key: HOST, p_what: w}); }).then(() => /* never "all": it would wipe the Funding votes (f- polls) too */ { store("gavs-mine", {}); pull1(); }).catch(() => toast("Reset failed."));
  }
  $("#hostbar").addEventListener("click", e => { const b = e.target.closest("[data-h]"); if (b) hostAct(b.dataset.h); });


  // ---- chapters: one bar to jump anywhere ----
  const CHAPS = [["Welcome", "cover"], ["Why AI, why now", "why"], ["AI school", "school-1"], ["Your AI team", "field"], ["Six functions", "f-sales"], ["Your questions", "bet"], ["Your plan", "blueprint"], ["The close", "finale"]].filter(([, id]) => ids.indexOf(id) > -1);
  $("#chap").innerHTML = CHAPS.map(([t, id], i) => `<button type="button" data-go="${id}"><b>${i + 1}</b><span>${t}</span></button>`).join("");
  const chapOf = id => { let k = 0; CHAPS.forEach(([, s], i) => { if (ids.indexOf(s) <= ids.indexOf(id)) k = i; }); return k; };
  function paintChap() { const k = chapOf(cur); $$("#chap button").forEach((b, i) => { b.classList.toggle("on", i === k); b.classList.toggle("past", i < k); });
    const on = $("#chap .on"); if (on && innerWidth < 760) $("#chap").scrollTo({left: on.offsetLeft - 16, behavior: "smooth"}); }

  // short phones: the chapter strip tucks away while scrolling down, comes back on any scroll up (css/polish.css)
  let lastY = scrollY; addEventListener("scroll", () => { const y = scrollY, d = y - lastY; if (Math.abs(d) < 6) return; document.body.classList.toggle("chap-hide", d > 0 && y > 80); lastY = y; }, {passive: true});


  // ---- gift burst: orange paper squares from the flipped card ----
  function giftBurst(sec) { if (calm || !sec) return; const c = $(".flip", sec); if (!c) return; const r = c.getBoundingClientRect(), w = document.createElement("div"); w.className = "gburst"; w.style.left = (r.left + r.width / 2) + "px"; w.style.top = (r.top + r.height / 2) + "px";
    for (let i = 0; i < 34; i++) { const p = document.createElement("i"), a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 240;
      p.style.cssText = `--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d - 80).toFixed(0)}px;--r:${(Math.random() * 720 - 360).toFixed(0)}deg;background:${i % 4 ? "#FF6900" : "#F7F3EE"};animation-delay:${(Math.random() * .12).toFixed(2)}s`; w.appendChild(p); }
    document.body.appendChild(w); setTimeout(() => w.remove(), 1600); sfx(988); setTimeout(() => sfx(1318), 120); }

  // ---- motion: kinetic headlines, a reading light on lesson text, focus pull on scroll, the orb follows the pointer ----
  function splitWords(el) { let k = 0;
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) { const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(p => { if (!p) return; if (/^\s+$/.test(p)) { f.appendChild(document.createTextNode(p)); return; } const o = document.createElement("span"); o.className = "w"; const i = document.createElement("span"); i.textContent = p; i.style.setProperty("--wi", k++); o.appendChild(i); f.appendChild(o); });
        c.replaceWith(f); }
      else if (c.nodeType === 1 && !c.classList.contains("w")) walk(c); });
    walk(el); el.classList.add("kin"); }
  $$(".sc h1.disp, .sc h2.disp, .gh").forEach(splitWords);
  const reads = calm ? [] : $$(".read").map(el => { const ws = [];
    const walk = n => [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(p => { if (!p) return; if (/^\s+$/.test(p)) { f.appendChild(document.createTextNode(p)); return; } const s = document.createElement("span"); s.className = "rw"; s.textContent = p; ws.push(s); f.appendChild(s); }); c.replaceWith(f); } else if (c.nodeType === 1) walk(c); });
    walk(el); el.classList.add("reading"); return {el, ws, n: -1}; });
  function readTick() { const vh = innerHeight; reads.forEach(r => { const b = r.el.getBoundingClientRect(); if (!b.height || b.bottom < 0 || b.top > vh) return;
    const p = Math.max(0, Math.min(1, (vh * .9 - b.top) / (b.height + vh * .2))), n = Math.ceil(p * r.ws.length);
    if (n !== r.n) { r.ws.forEach((w, i) => w.classList.toggle("lit", i < n)); r.n = n; } }); }
  if (!calm) {
    addEventListener("scroll", () => requestAnimationFrame(readTick), {passive: true}); readTick();
    addEventListener("pointermove", e => { document.body.style.setProperty("--mx", ((e.clientX / innerWidth - .5) * 2).toFixed(3)); document.body.style.setProperty("--my", ((e.clientY / innerHeight - .5) * 2).toFixed(3)); }, {passive: true});
    document.addEventListener("click", e => { if (e.target.closest(".school [data-tab], .school [data-step]")) setTimeout(readTick, 30); });
  }
  const kin = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add("inview"); }), {rootMargin: "-18% 0px -18% 0px"});
  secs.forEach(s => kin.observe(s));

  CH.forEach((c, ci) => setLesson(ci, 0, true)); paintGifts(); markMine(); turn(); paintChap(); /* 11 Dec: the hours screen (fx) is gone, owner */
  if (location.hash && ids.includes(location.hash.slice(1))) setTimeout(() => go(location.hash.slice(1)), 60);
})();
