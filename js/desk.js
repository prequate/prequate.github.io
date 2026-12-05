/* Your AI desk: the part people keep using after the event. Plug-and-play systems (one tap opens Claude,
   pre-filled for their business), a 30-day plan with a streak, share with my team, and the library.
   Locked until the pledge (localStorage "gavs-pledge"). Classic script: runs before js/gavs.js, so it only
   builds DOM at load and reads window.GAVS_RT lazily inside handlers. */
(() => {
  const SITE = "https://gavs-ai-masterclass.vercel.app", DESK_URL = SITE + "/#desk";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[c]);
  const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const PACK = (window.PQ && PQ.PACK) || {items: []}, CUSTOM = window.GAVS_CUSTOM_SKILLS || {};
  const byId = id => (PACK.items || []).find(i => i.id === id) || {};

  /* ---------- icons: one stroke family, drawn here ---------- */
  const I = (d, cls = "") => `<svg class="dk-i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const IC = {
    arrow: I('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    check: I('<path d="M5 12.5l4.2 4.2L19 7"/>', "dk-ick"),
    down: I('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
    send: I('<path d="M4 12l16-8-6 16-2.5-6.5z"/>'),
    lock: I('<rect x="5" y="10.5" width="14" height="10" rx="3"/><path d="M8.5 10.5V7.8a3.5 3.5 0 017 0v2.7"/>'),
    cal: I('<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M9 3.5v4M15 3.5v4"/>'),
    phone: I('<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 17.5h2"/>'),
    chat: I('<path d="M5 18.5l1.2-3.6A7.5 7.5 0 1112 19.5a7.4 7.4 0 01-3.6-.9z"/>'),
    book: I('<path d="M5 5.5A2.5 2.5 0 017.5 3H19v15H7.5A2.5 2.5 0 005 20.5zM5 20.5A2.5 2.5 0 007.5 23H19"/>'),
    x: I('<path d="M7 7l10 10M17 7L7 17"/>')
  };

  /* ---------- plug-and-play systems: one outcome each ---------- */
  const FN = {sales: "Sales", mkt: "Marketing", cash: "Finance", schemes: "Schemes", people: "People", monday: "Reporting", start: "Start here"};
  const SYS = [
    {id: "follow-up", g: "sales", t: "Win back quiet leads", m: 5},
    {id: "collections", g: "cash", t: "Collect unpaid invoices faster", m: 10},
    {id: "photo", g: "cash", t: "Bill photos into a sheet", m: 5, custom: true},
    {id: "voice", g: "monday", t: "Voice note to action list", m: 3, custom: true},
    {id: "lead-sheet", g: "sales", t: "Every lead in one sheet", m: 15},
    {id: "cashflow-13week", g: "cash", t: "See 13 weeks of cash", m: 20},
    {id: "content-engine", g: "mkt", t: "One story, four posts", m: 10},
    {id: "monday-note", g: "monday", t: "Your Monday numbers note", m: 10},
    {id: "scheme-finder", g: "schemes", t: "Find schemes worth checking", m: 10},
    {id: "staff-answers", g: "people", t: "Answer staff questions once", m: 15},
    {id: "describe-business", g: "start", t: "Teach AI your business", m: 5}
  ].map(s => { const src = s.custom ? CUSTOM[s.id] || {} : byId(s.id); return Object.assign({}, s, {full: src.full || "", zip: s.custom ? null : src.zip || null}); })
   .filter(s => s.full);

  /* ---------- the 30-day plan: one 10-minute move a day, simple to advanced ---------- */
  const ref = id => () => (CUSTOM[id] || byId(id)).full || "";
  const MOVES = [
    ["Send one voice note, get the action list", ref("voice")],
    ["Photograph 10 bills into a sheet", ref("photo")],
    ["Describe your business in 10 lines", ref("describe-business")],
    ["Rewrite your WhatsApp greeting", "Rewrite my WhatsApp Business greeting and away message. Ask me what I sell, my hours and the languages my customers use. Give 3 versions under 40 words each: warm, crisp and festive. Mark which one you would pick and why.", "whatsapp-greeting"],
    ["Chase one quiet lead", ref("follow-up")],
    ["Answer your 10 most-asked customer questions", "Help me answer the 10 questions customers ask us most. First ask me to list them as they come (one line each). Then write a short, friendly answer for each, under 50 words, that I can save as WhatsApp quick replies. Flag any answer where you need a fact from me.", "quick-replies"],
    ["Turn one customer story into a post", ref("content-engine")],
    ["Draft reminders for 3 unpaid invoices", ref("collections")],
    ["Turn a customer request into a clear quotation", "Turn a customer's request into a clear quotation. Ask me to paste the request (WhatsApp or email) and my rates. Then give: items, quantity, rate, GST, total in rupees with Indian commas, delivery date, payment terms and validity. Ask before assuming any price.", "quotation"],
    ["Summarise one long email or chat thread", "I will paste a long email or WhatsApp thread. Give me: what was decided, what is still open, who owes what by when, and a 3-line reply I can send. Keep names exactly as written. Ask me to paste the thread.", "thread-summary"],
    ["Put every open lead in one sheet", ref("lead-sheet")],
    ["Translate your price list into two languages", "Translate my price list into the two languages my customers read most (ask me which). Keep product codes, numbers and units exactly as they are. Give it as a table I can paste into a sheet. Ask me to paste the list.", "price-list"],
    ["Prepare for tomorrow's customer meeting", "Prepare me for a customer meeting tomorrow. Ask me: who, what they bought before, what I want from the meeting. Then give one page: 3 goals, 5 questions to ask, 3 objections with calm answers, and the one thing to close on.", "meeting-prep"],
    ["Write a job post and 5 screening questions", "Write a job post for one role I need to fill (ask me which, the pay range and the city). Plain words, under 150 words. Then 5 screening questions with what a good answer sounds like, and a simple 1 to 5 scorecard.", "job-post"],
    ["Answer staff questions from one page", ref("staff-answers")],
    ["Find schemes worth checking", ref("scheme-finder")],
    ["Write your Monday note: five numbers", ref("monday-note")],
    ["List GST mismatches for your CA", "Help me list GST mismatches for my CA. Ask me to paste my purchase register rows and the GSTR-2B rows for the same month. Match them by supplier GSTIN and invoice number. Give a table of mismatches with the reason. Do not give tax advice; only list what to check.", "gst-mismatches"],
    ["Check a supplier contract for risks", "Read a supplier contract I paste and list the 10 clauses I should look at twice: payment terms, penalties, termination, liability, price changes, exclusivity. For each, quote the line and say in one sentence why it matters. This is a checklist for my lawyer, not legal advice.", "contract-check"],
    ["Plan 13 weeks of cash", ref("cashflow-13week")],
    ["Write the checklist for one task you repeat", "Turn one task my team repeats (ask me which) into a step-by-step checklist a new person could follow on day one. Ask me up to 5 questions, one at a time. Then give numbered steps, the mistakes to avoid, and what done looks like.", "task-checklist"],
    ["Plan 30 days of posts around festivals", "Plan 30 days of WhatsApp and Instagram posts for my business around the coming festivals and my trade's seasons. Ask me my city, products and languages first. Give a table: date, occasion, idea, caption under 30 words.", "festival-posts"],
    ["Compare two vendor quotes side by side", "Compare two vendor quotes I paste. Give a side-by-side table: price, GST, delivery, payment terms, warranty, hidden costs. Then the questions to ask each vendor before I decide. Ask me to paste both quotes.", "vendor-compare"],
    ["Build a stock reorder alert in a sheet", "Help me build a simple Google Sheet that turns a row red when stock falls below its reorder level. Ask me for my item list and how many days a supplier takes. Give columns, 3 sample rows, every formula with its cell, and the colour rule.", "stock-reorder"],
    ["Ask 5 customers what to fix, read the replies", "Write a 5-question feedback message I can send customers on WhatsApp (ask me what I sell and the language). Then, when I paste their replies, sort them into: praise, complaints, ideas, and the one thing to fix first.", "customer-feedback"],
    ["Find the 3 biggest time-wasters in your week", "Help me find the 3 biggest time-wasters in my week. Ask me to list what I did yesterday, hour by hour. Then tell me which tasks a machine could do, which a staff member could do, and which only I should do, with hours saved per week.", "time-wasters"],
    ["Write the job description for your first AI agent", "Help me write a job description for an AI agent that does one job in my business. Ask me which job. Then write: the goal, inputs it gets, what it produces, rules it must follow, what it must never do, and when it must ask a person. Keep it under one page.", "agent-job"],
    ["Build your own small tool", ref("build-my-tool")],
    ["Model a 5 percent price rise", "Model a 5 percent price rise for my business. Ask me for monthly sales, gross margin and how many customers I might lose. Show profit before and after in rupees with lakh and crore, the break-even customer loss, and a 3-line message to customers.", "price-rise"],
    ["Plan the next 90 days of AI in your business", "Using what you know about my business (ask me for my top 3 irritations, team size and what I have tried with AI), write a 90-day plan: one AI move per week, who owns it, the result to check, and the one thing to stop doing. One page.", "ai-90-days"]
  ].map(([t, p, f], i) => ({n: i + 1, t, p: f && window.GAVS_FRAME ? window.GAVS_FRAME(p, f) : p})); // inline moves get the toolkit frame (js/school.js)
  const LEVEL = n => n <= 10 ? "Simple" : n <= 20 ? "Useful" : "Advanced";

  /* ---------- state ---------- */
  const lead = () => { const l = get("gavs-pledge", null); return l && l.name ? l : null; };
  const doneSys = () => get("gavs-desk-done", {});
  const doneDays = () => get("gavs-desk-days", []);
  const invited = () => get("gavs-desk-invited", []);
  const startOf = l => { let t = l && l.t ? new Date(l.t) : null;
    if (!t || isNaN(t)) { t = new Date(get("gavs-desk-start", Date.now())); if (l) put("gavs-desk-start", +t); }
    t.setHours(0, 0, 0, 0); return t; };
  const dayNo = l => { const n = new Date(); n.setHours(0, 0, 0, 0); return Math.round((n - startOf(l)) / 864e5) + 1; };
  const today = l => Math.min(30, Math.max(1, dayNo(l)));
  const streak = l => { const d = new Set(doneDays()); let k = today(l); if (!d.has(k)) k--; let s = 0; while (k >= 1 && d.has(k)) { s++; k--; } return s; };
  const fnKey = f => { f = String(f || "").toLowerCase();
    return /sales/.test(f) ? "sales" : /mkt|market|voice|brand/.test(f) ? "mkt" : /cash|financ|fp&a|account/.test(f) ? "cash" : /scheme|grant|govern/.test(f) ? "schemes" : /people|hr\b|staff|hire/.test(f) ? "people" : /monday|report|manag/.test(f) ? "monday" : ""; };
  const fnText = f => { const F = ((window.GAVS || {}).FUNCS || []).find(x => x.id === f); return F ? F.t : f; };
  const first = l => String(l.name).trim().split(/\s+/)[0];
  const personal = (txt, l) => l ? `My business: ${l.business || "my business"}. My role: owner. Main focus: ${fnText(l.fn) || "growing the business"}.\n\n${txt}` : txt;
  const claude = txt => "https://claude.ai/new?q=" + encodeURIComponent(txt);

  /* ---------- feedback: toast, chime, haptic ---------- */
  const toast = msg => { const R = window.GAVS_RT; if (R && R.toast) return R.toast(msg);
    $$(".toast").forEach(t => t.remove()); const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 3400); };
  let ac;
  const chime = () => { navigator.vibrate && navigator.vibrate(12);
    try { const v = localStorage.getItem("pq-sound"); if (v === "off" || v === "false" || v === "0") return; } catch (e) {}
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime;
      [784, 1175].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), s = t + i * .09; o.type = "sine"; o.frequency.value = f;
        g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(.12, s + .015); g.gain.exponentialRampToValueAtTime(.0001, s + .38);
        o.connect(g); g.connect(ac.destination); o.start(s); o.stop(s + .42); }); } catch (e) {} };
  const copy = txt => (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => true, () => false);

  /* ---------- section ---------- */
  const sec = document.createElement("section");
  sec.className = "sc t-dark dk"; sec.id = "desk";
  Object.assign(sec.dataset, {id: "desk", title: "Your AI desk", seg: "Your AI desk", do: "Pick one system. Run it today."});
  sec.innerHTML = `<div class="in"><header class="dk-head"><div class="dk-hl"><h2 class="disp" id="dk-h">Your AI <em>desk</em></h2><p class="dk-sub" id="dk-sub"></p></div>
    <div class="dk-stats" id="dk-stats"></div></header>
    <div class="dk-wrap"><div class="dk-body" id="dk-body"></div>
    <div class="dk-lock" id="dk-lock" hidden><div class="dk-lockc"><span class="dk-lockic">${IC.lock}</span>
      <h3>Your desk unlocks when you sign the pledge</h3><p>${SYS.length} plug-and-play systems, a 30-day plan and team invites, set up for your business.</p>
      <button type="button" class="dk-b dk-b-glow" data-unlock>Sign the pledge to unlock ${IC.arrow}</button></div></div></div></div>`;
  const anchor = $('[data-id="pledge"]'), deck = $("#deck");
  if (anchor) anchor.before(sec); else if (deck) deck.appendChild(sec); else return;

  let sel = 0, pickSys = "", role = "Finance team", chips = [];

  const statsHtml = l => [[Object.keys(doneSys()).length, "systems run"], [l ? streak(l) : 0, "day streak"], [invited().length, "people invited"]]
    .map(([n, t], i) => `<div class="dk-stat" data-stat="${i}"><b>${n}</b><span>${t}</span></div>`).join("");

  function sysHtml(l) {
    const k = l ? fnKey(l.fn) : "", d = doneSys();
    const list = SYS.slice().sort((a, b) => (b.g === k) - (a.g === k));
    const cards = list.map((s, i) => `<article class="dk-c dk-s${d[s.id] ? " is-done" : ""}${s.g === k ? " is-mine" : ""}" data-sys="${esc(s.id)}" style="--i:${i}">
      <div class="dk-s-top"><span class="dk-tag">${esc(FN[s.g])}</span><span class="dk-min">${s.m} min</span></div>
      <h4 class="dk-s-t">${esc(s.t)}</h4>
      <span class="dk-tick" aria-hidden="true">${IC.check}</span><span class="dk-donel">${d[s.id] ? "Done" : ""}</span>
      <div class="dk-acts"><a class="dk-b dk-b-run" target="_blank" rel="noopener" data-run="${esc(s.id)}" href="${esc(claude(personal(s.full, l)))}">Run in Claude ${IC.arrow}</a>
      <div class="dk-acts2">${s.zip ? `<a class="dk-b dk-b-2" href="${esc(s.zip)}" download data-inst>${IC.down}Install skill</a>` : ""}<button type="button" class="dk-b dk-b-2" data-send="${esc(s.id)}">${IC.send}Send to my team</button></div></div></article>`).join("");
    const lib = `<a class="dk-c dk-lib" href="/library" style="--i:${list.length}">${IC.book}<b>${(PACK.items || []).length || 24} skills and prompts, <em>unlocked for you</em></b><span class="dk-lib-go">Open the library ${IC.arrow}</span></a>`;
    return `<div class="dk-sys"><div class="dk-sh"><h3 class="dk-h3">Plug-and-play systems</h3><p>One tap opens Claude, filled in for ${esc(l ? l.business || "your business" : "your business")}.</p></div><div class="dk-cards">${cards}${lib}</div></div>`;
  }

  function planHtml(l) {
    const T = today(l), d = new Set(doneDays()), n = sel || T, mv = MOVES[n - 1], st = l ? streak(l) : 0, over = l && dayNo(l) > 30;
    const dt = new Date(+startOf(l) + (n - 1) * 864e5).toLocaleDateString("en-IN", {day: "numeric", month: "short"});
    const btn = n > T ? `<button type="button" class="dk-b dk-b-glow" disabled>Opens on ${esc(dt)}</button>`
      : `<a class="dk-b dk-b-glow" target="_blank" rel="noopener" data-day="${n}" href="${esc(claude(personal(typeof mv.p === "function" ? mv.p() : mv.p, l)))}">${d.has(n) ? "Do it again" : "Do it in Claude"} ${IC.arrow}</a>`;
    const dots = MOVES.map(m => { const c = d.has(m.n) ? "is-done" : m.n === T ? "is-today" : m.n < T ? "is-past" : "is-future";
      return `<button type="button" class="dk-dot ${c}${m.n === n ? " is-sel" : ""}" data-dot="${m.n}" aria-label="Day ${m.n}: ${esc(m.t)}${d.has(m.n) ? ", done" : ""}">${d.has(m.n) ? IC.check : m.n}</button>`; }).join("");
    const bars = Array.from({length: 7}, (_, i) => `<i class="${i < Math.min(st, 7) ? "on" : ""}"></i>`).join("");
    return `<div class="dk-c dk-card dk-plan" style="--i:0">
      <div class="dk-plan-top"><h3 class="dk-h3">30-day plan</h3><div class="dk-streak" aria-label="${st} day streak"><span class="dk-bars">${bars}</span><b>${st}</b><span>day streak</span></div></div>
      <div class="dk-today${d.has(n) ? " is-done" : ""}${n === T ? " is-now" : ""}">
        <p class="dk-today-l">${over && n === T ? "Plan complete. Keep going" : n === T ? `Today · Day ${n}` : `Day ${n} · ${esc(dt)}`} <span>${LEVEL(n)} · 10 min</span></p>
        <h4 class="dk-today-t">${esc(mv.t)}</h4>${btn}</div>
      <div class="dk-dots" role="group" aria-label="30 days">${dots}</div>
      <div class="dk-plan-acts"><button type="button" class="dk-b dk-b-3" data-ics>${IC.cal}Add the daily reminder to my calendar</button>
      <details class="dk-home"><summary class="dk-b dk-b-3">${IC.phone}Save this desk to my home screen</summary>
        <p><b>iPhone</b> In Safari, tap Share, then Add to Home Screen.</p><p><b>Android</b> In Chrome, tap the three-dot menu, then Install app or Add to Home screen.</p></details></div></div>`;
  }

  function shareHtml(l) {
    const s = SYS.find(x => x.id === pickSys);
    return `<div class="dk-c dk-card dk-share" style="--i:1" id="dk-share">
      <h3 class="dk-h3">Send this desk to your team</h3>
      <div class="dk-roles" role="radiogroup" aria-label="Who are you inviting">${["Finance team", "Sales team", "My manager", "My partner"].map(r => `<button type="button" role="radio" aria-checked="${r === role}" class="dk-role${r === role ? " on" : ""}" data-role="${r}">${r}</button>`).join("")}</div>
      <label class="dk-chips" for="dk-em">${chips.map((c, i) => `<span class="dk-chip">${esc(c)}<button type="button" data-unchip="${i}" aria-label="Remove ${esc(c)}">${IC.x}</button></span>`).join("")}
        <input id="dk-em" type="email" inputmode="email" autocomplete="off" placeholder="${chips.length ? (chips.length < 5 ? "Add another" : "5 is the limit") : "name@company.com"}" ${chips.length >= 5 ? "disabled" : ""} aria-label="Email addresses, up to 5"></label>
      <p class="dk-err" id="dk-err" role="alert"></p>
      ${s ? `<p class="dk-with">Starting them on <b>${esc(s.t)}</b> <button type="button" data-unpick aria-label="Remove">${IC.x}</button></p>` : ""}
      <div class="dk-share-acts"><button type="button" class="dk-b dk-b-glow" data-invite>${IC.send}Send invite</button>
      <a class="dk-b dk-b-3" target="_blank" rel="noopener" data-wa href="https://wa.me/?text=${encodeURIComponent(waText(l))}">${IC.chat}Share on WhatsApp</a></div></div>`;
  }

  const ROLE_LINE = {"Finance team": "Start with Collect unpaid invoices faster and See 13 weeks of cash.", "Sales team": "Start with Win back quiet leads.", "My manager": "Start with the Monday numbers note.", "My partner": "Start with the 30-day plan: one 10-minute move a day."};
  const waText = l => `${l ? first(l) + " from " + (l.business || "our business") : "I"} shared the GAVS AI toolkit with you: plug-and-play AI systems for the business, one click each. ${DESK_URL}`;
  const mailBody = l => { const s = SYS.find(x => x.id === pickSys);
    return `Hi,\n\n${l.name}${l.business ? " from " + l.business : ""} invited you to the GAVS AI toolkit from the Prequate masterclass.\n\nOpen it here: ${DESK_URL}\n\nWhat's inside:\n- Plug-and-play AI systems: chase payments, read bills, follow up leads. One click each.\n- A 30-day plan: one 10-minute AI move a day.\n- ${(PACK.items || []).length || 24} skills and prompts in the library.\n\n${s ? "Start with this one: " + s.t + "." : ROLE_LINE[role]}\n`; };

  function render() {
    const l = lead();
    sec.classList.toggle("is-locked", !l);
    $("#dk-h").innerHTML = l ? `${esc(first(l))}'s AI <em>desk</em>` : "Your AI <em>desk</em>";
    $("#dk-sub").innerHTML = l ? `${esc(l.business || "")}${l.business ? " · " : ""}Day ${Math.min(30, Math.max(1, dayNo(l)))} of 30 <span class="dk-bm">Your desk lives on this phone. Bookmark it.</span>` : "Pick one system. Run it today.";
    $("#dk-stats").innerHTML = statsHtml(l);
    const body = $("#dk-body");
    body.innerHTML = `<div class="dk-grid">${sysHtml(l)}${planHtml(l)}${shareHtml(l)}</div>`;
    body.inert = !l; body.setAttribute("aria-hidden", String(!l));
    $("#dk-lock").hidden = !!l;
  }
  const paintStats = bump => { $("#dk-stats").innerHTML = statsHtml(lead()); if (bump != null) { const b = $(`[data-stat="${bump}"]`); b && b.classList.add("dk-bump"); } };
  const paintPlan = () => { const p = $(".dk-plan"); if (p) { p.outerHTML = planHtml(lead()); $(".dk-plan").classList.add("dk-static"); } };
  let painting = false; // replacing the card blurs its input; focusout must not repaint mid-replace
  const paintShare = keepFocus => { const s = $("#dk-share"); if (!s || painting) return; painting = true; try { s.outerHTML = shareHtml(lead()); } finally { painting = false; } $("#dk-share").classList.add("dk-static"); if (keepFocus) { const i = $("#dk-em"); i && !i.disabled && i.focus({preventScroll: true}); } };

  /* ---------- chips ---------- */
  const EMAIL = /^[^\s@,;<>"()]+@[^\s@,;<>"()]+\.[a-z]{2,}$/i;
  const err = m => { const e = $("#dk-err"); if (e) e.textContent = m || ""; const c = $(".dk-chips"); if (m && c) { c.classList.remove("dk-shake"); void c.offsetWidth; c.classList.add("dk-shake"); } };
  function addChips(raw) { const parts = String(raw).split(/[\s,;]+/).filter(Boolean); let bad = "";
    for (const p of parts) { if (chips.length >= 5) { bad = bad || "Five people at a time. Send these, then add more."; break; }
      if (!EMAIL.test(p)) { bad = `That email looks wrong: ${p}`; continue; }
      if (!chips.some(c => c.toLowerCase() === p.toLowerCase())) chips.push(p); }
    paintShare(true); if (bad) { err(bad); const i = $("#dk-em"); if (i) i.value = parts.filter(p => !EMAIL.test(p)).join(" "); }
    return !bad; }

  function clickVia(href) { const a = document.createElement("a"); a.href = href; a.style.display = "none"; document.body.appendChild(a); a.click(); a.remove(); }
  function invite() {
    const l = lead(); if (!l) return;
    const i = $("#dk-em"); if (i && i.value.trim() && !addChips(i.value)) return;
    if (!chips.length) { err("Type at least one email address."); return; }
    const emails = chips.slice(), done = how => { put("gavs-desk-invited", [...new Set([...invited(), ...emails.map(e => e.toLowerCase())])]);
      chips = []; paintShare(); paintStats(2); chime(); toast(how); };
    const mail = () => { clickVia(`mailto:${emails.join(",")}?subject=${encodeURIComponent(`${l.name} invited you to the GAVS AI toolkit`)}&body=${encodeURIComponent(mailBody(l))}`);
      done(emails.length > 1 ? `Invite ready for ${emails.length} people. Press send in your email app.` : "Invite ready. Press send in your email app."); };
    const ep = window.GAVS_INVITE_ENDPOINT;
    if (!ep) return mail();
    const b = $("[data-invite]"); if (b) { b.disabled = true; b.classList.add("is-busy"); }
    fetch(ep, {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({from_name: l.name, from_business: l.business || "", emails, role, url: DESK_URL})})
      .then(r => { if (!r.ok) throw new Error(r.status); done(`Invite sent to ${emails.length} ${emails.length > 1 ? "people" : "person"}.`); })
      .catch(() => { toast("Couldn't send directly. Opening your email instead."); setTimeout(mail, 900); })
      .finally(() => { const b2 = $("[data-invite]"); if (b2) { b2.disabled = false; b2.classList.remove("is-busy"); } });
  }

  /* ---------- .ics: a daily 9:00 IST reminder for 30 days ---------- */
  function ics() {
    const now = new Date(), f = d => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    let s = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 3, 30)); // 09:00 IST = 03:30 UTC
    if (s <= now) s = new Date(+s + 864e5);
    const txt = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Prequate//GAVS AI desk//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "BEGIN:VEVENT",
      `UID:gavs-desk-${+now}@gavs-ai-masterclass.vercel.app`, `DTSTAMP:${f(now)}`, `DTSTART:${f(s)}`, "DURATION:PT10M", "RRULE:FREQ=DAILY;COUNT=30",
      "SUMMARY:Your 10-minute AI move", `DESCRIPTION:Open your AI desk and do today's move: ${DESK_URL}`, `URL:${DESK_URL}`,
      "BEGIN:VALARM", "TRIGGER:PT0M", "ACTION:DISPLAY", "DESCRIPTION:Your 10-minute AI move", "END:VALARM", "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
    const u = URL.createObjectURL(new Blob([txt], {type: "text/calendar"})), a = document.createElement("a");
    a.href = u; a.download = "gavs-ai-desk-reminder.ics"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
    toast("Reminder saved. Open the file to add 30 days of 9:00 AM nudges.");
  }

  /* ---------- one delegated handler ---------- */
  sec.addEventListener("click", e => {
    const t = e.target;
    if (t.closest("[data-unlock]")) { const G = window.GAVS_GATE; if (G && typeof G.open === "function") G.open(); else { const p = $('[data-id="pledge"]'); p && p.scrollIntoView({behavior: "smooth"}); } return; }
    const l = lead(); if (!l) return;
    const run = t.closest("[data-run]");
    if (run) { const id = run.dataset.run, s = SYS.find(x => x.id === id), d = doneSys(), was = !!d[id];
      copy(personal(s.full, l)).then(ok => toast(ok ? "Opening Claude. Also copied, paste if empty." : "Opening Claude."));
      if (!was) { d[id] = Date.now(); put("gavs-desk-done", d); const c = run.closest(".dk-s"); c.classList.add("is-done", "dk-pop"); $(".dk-donel", c).textContent = "Done"; paintStats(0); }
      chime(); return; }
    const day = t.closest("[data-day]");
    if (day) { const n = +day.dataset.day, m = MOVES[n - 1], d = doneDays();
      copy(personal(typeof m.p === "function" ? m.p() : m.p, l)).then(ok => toast(ok ? "Opening Claude. Also copied, paste if empty." : "Opening Claude."));
      if (!d.includes(n)) { put("gavs-desk-days", d.concat(n)); setTimeout(() => { paintPlan(); const dt = $(`[data-dot="${n}"]`); dt && dt.classList.add("dk-pop"); $(".dk-today").classList.add("dk-pop"); paintStats(1); }, 60); }
      chime(); return; }
    const dot = t.closest("[data-dot]"); if (dot) { sel = +dot.dataset.dot === today(l) ? 0 : +dot.dataset.dot; paintPlan(); navigator.vibrate && navigator.vibrate(6); return; }
    if (t.closest("[data-ics]")) { ics(); chime(); return; }
    const send = t.closest("[data-send]"); if (send) { pickSys = send.dataset.send; paintShare(); const s = $("#dk-share"), r = s.getBoundingClientRect(); scrollTo({top: r.top + scrollY - Math.max(90, (innerHeight - r.height) / 2), behavior: "smooth"}); s.classList.add("dk-flash"); setTimeout(() => { const i = $("#dk-em"); i && i.focus({preventScroll: true}); }, 450); return; }
    if (t.closest("[data-unpick]")) { pickSys = ""; paintShare(); return; }
    const r = t.closest("[data-role]"); if (r) { role = r.dataset.role; $$(".dk-role", sec).forEach(b => { const on = b === r; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); }); navigator.vibrate && navigator.vibrate(6); return; }
    const u = t.closest("[data-unchip]"); if (u) { chips.splice(+u.dataset.unchip, 1); paintShare(true); return; }
    if (t.closest("[data-invite]")) { invite(); return; }
    if (t.closest("[data-wa]")) { chime(); return; }
  });
  sec.addEventListener("keydown", e => { if (e.target.id !== "dk-em") return;
    if (["Enter", ",", " ", ";"].includes(e.key)) { const v = e.target.value.trim(); if (v || e.key === "Enter") { e.preventDefault(); if (v) addChips(v); else if (chips.length) invite(); } }
    else if (e.key === "Backspace" && !e.target.value && chips.length) { chips.pop(); paintShare(true); } });
  sec.addEventListener("focusout", e => { if (!painting && e.target.id === "dk-em" && e.target.value.trim() && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest("[data-invite]"))) addChips(e.target.value); });
  sec.addEventListener("input", e => { if (e.target.id === "dk-em") err(""); });

  render();
  addEventListener("gavs:lead", () => { sel = 0; render(); sec.classList.add("dk-on"); });
  addEventListener("storage", e => { if (e.key && e.key.startsWith("gavs-")) render(); });
  // Staggered entrance once, when the desk first comes into view.
  if ("IntersectionObserver" in window) { const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { sec.classList.add("dk-on"); io.disconnect(); } }, {threshold: .08}); io.observe(sec); }
  else sec.classList.add("dk-on");
})();
