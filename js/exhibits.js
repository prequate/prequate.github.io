/* GAVS exhibits: three outcome screens recast from the Prequate AI-transformation deck.
   team = Exhibit 17 as an AI-team builder, loop = Exhibit 11 (errors multiply, so a person signs),
   roadmap = Exhibit 20 (quarter by quarter, each layer sits on the last) + the Indian models card.
   Classic script that runs BEFORE gavs.js, so gavs.js finds these sections for its navigation.
   GAVS_RT does not exist yet at load time: use it only inside handlers. */
(() => {
  // Indian models card: facts only from tasks/research/indian-models.md (2 Dec 2026). Items it marks UNVERIFIED are left out.
  const INDIAN_MODELS = [
    {name: "Sarvam AI", by: "Bengaluru", pick: "Calls, voice notes and scanned documents in Indian languages", fact: "Speech-to-text in 22 languages at ₹0.49 a minute (official, ex-GST). ₹100 free credit to try.", src: "https://docs.sarvam.ai/api-reference-docs/getting-started/pricing"},
    {name: "Gnani.ai", by: "Bengaluru", pick: "A collections or support call line in Hindi or Tamil", fact: "Voice AI built and run in India. Sold to companies, no public price.", src: "https://www.businesstoday.in/amp/technology/news/story/india-ai-impact-summit-2026-gnaniai-launches-5-billion-parameter-voice-ai-model-under-indiaai-mission-516400-2026-02-17"},
    {name: "BharatGPT", by: "CoRover", pick: "A WhatsApp FAQ or booking bot", fact: "A managed bot for website, app, IVR or WhatsApp. About ₹0.075 a WhatsApp message over Meta's fees.", src: "https://corover.ai/pricing/"},
    {name: "Claude, ChatGPT, Gemini", by: "Global", pick: "Thinking: writing, analysis, spreadsheets, English work", fact: "Still ahead on reasoning. Artificial Analysis scores Sarvam 105B at 18, below gpt-oss-120B at 33.", src: "https://artificialanalysis.ai/de/articles/sarvam-105b-Sarvam-30b-everything-you-need-to-know"}
  ];

  const at = document.getElementById("funcs-at") || document.querySelector('[data-id="ask"]');
  if (!at) return;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, phone = matchMedia("(max-width: 759px)");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  const toast = m => { if (window.GAVS_RT && GAVS_RT.toast) GAVS_RT.toast(m); };
  const claude = p => "https://claude.ai/new?q=" + encodeURIComponent(p);
  const copy = (t, ok) => (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast(ok), () => toast("Copy did not work here. Use the Claude button."));
  const inr = n => n >= 1e5 ? "₹" + (n / 1e5).toFixed(1).replace(/\.0$/, "") + " lakh" : "₹" + Math.round(n).toLocaleString("en-IN");
  const ic = d => `<svg class="ex-ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const I = {
    accounts: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>',
    collections: '<path d="M7 5h10M7 9h10M12 5c3.2 0 3.2 8-2.5 8H8l7 6"/>',
    sales: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4A1.5 1.5 0 0 1 4 14.5z"/><path d="M8.5 12l2.5-2.5 2 2 3-3"/>',
    marketing: '<path d="M4 10v4h3l8 4V6l-8 4H4zM18.5 9.5a3.5 3.5 0 0 1 0 5M7 14l1.5 5h2.5l-1-4.2"/>',
    hr: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6M16 14c3 0 5 2 5 5"/>',
    mis: '<path d="M4 20V11M10 20V4M16 20v-7M21 20H3"/>',
    you: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4 3-6.5 7-6.5s7 2.5 7 6.5"/>',
    lead: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
    ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>',
    never: '<circle cx="12" cy="12" r="8"/><path d="M6.5 6.5l11 11"/>',
    file: '<path d="M6 3.5h8l4 4v13H6zM14 3.5v4h4M9 12h6M9 15.5h6"/>',
    link: '<path d="M9 7H6.5a5 5 0 0 0 0 10H9M15 7h2.5a5 5 0 0 1 0 10H15M8 12h8"/>',
    pct: '<circle cx="7.5" cy="7.5" r="2.2"/><circle cx="16.5" cy="16.5" r="2.2"/><path d="M18 6L6 18"/>',
    send: '<path d="M4 12l16-8-6 16-3-6zM11 14l9-10"/>',
    arrow: '<path d="M5 12h13M13 6l6 6-6 6"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'
  };

  // ---------------------------------------------------------------- 1. team: hire agents, not people
  // pay = illustrative monthly salary (CTC) for the role in an Indian city; hrs = hours a week the agent hands back.
  const ROLES = [
    {k: "accounts", n: "Accounts clerk", pay: 30000, hrs: 12, sub: ["Bill entry", "Bank match", "GST check"],
      alone: ["Enters purchase bills into Tally from photos", "Matches the bank statement to the ledger every day", "Flags GST mismatches against GSTR-2B"],
      draft: ["The vendor payment run due this week", "Month-end journal entries", "Replies to vendor balance queries"],
      never: ["Releases a payment", "Files a GST return", "Edits books after they close"]},
    {k: "collections", n: "Collections", pay: 28000, hrs: 10, sub: ["Overdue list", "Reminders", "Promise log"],
      alone: ["Lists overdue bills every morning", "Ranks customers by amount and days late", "Logs every promise to pay"],
      draft: ["WhatsApp reminders to customers", "Escalation mail to a customer's owner", "The weekly cash forecast"],
      never: ["Changes credit terms", "Waives interest or a penalty", "Threatens legal action"]},
    {k: "sales", n: "Sales follow-up", pay: 35000, hrs: 10, sub: ["Lead log", "Follow-ups", "Pipeline"],
      alone: ["Logs every enquiry from WhatsApp, mail and IndiaMART", "Sets a follow-up date for each lead", "Sums up the pipeline every Monday"],
      draft: ["Quotes from your price list", "Follow-ups to leads gone quiet", "Meeting notes for the customer"],
      never: ["Offers a discount", "Promises a delivery date", "Accepts an order"]},
    {k: "marketing", n: "Marketing writer", pay: 40000, hrs: 8, sub: ["Post ideas", "Captions", "Reviews"],
      alone: ["Plans a month of post ideas", "Turns one product photo into five captions", "Tracks what competitors post"],
      draft: ["Every post before it goes live", "Brochure and catalogue copy", "Replies to Google reviews"],
      never: ["Posts on its own", "Claims anything about price or quality", "Comments on a competitor"]},
    {k: "hr", n: "HR desk", pay: 30000, hrs: 8, sub: ["Policy Q&A", "CV screen", "Attendance"],
      alone: ["Answers leave and policy questions from your handbook", "Screens CVs against the job brief", "Flags attendance gaps"],
      draft: ["Offer and appointment letters", "Interview shortlists", "The monthly payroll input sheet"],
      never: ["Hires or fires anyone", "Changes salary, PF or ESI details", "Shares one person's data with another"]},
    {k: "mis", n: "MIS analyst", pay: 45000, hrs: 10, sub: ["Daily sheet", "Alerts", "Dashboard"],
      alone: ["Pulls sales, stock and cash into one sheet daily", "Flags any number that moves more than 10%", "Builds the Monday dashboard"],
      draft: ["The month-end MIS pack for your bank", "Notes on why margins moved", "Stock reorder suggestions"],
      never: ["Sends numbers to a bank or investor", "Edits source data", "Guesses a missing number"]}
  ];
  const SEAT = 2000; // illustrative: about ₹2,000 a month per seat on a paid AI plan
  const RK = Object.fromEntries(ROLES.map(r => [r.k, r]));
  const COLS = [["alone", "Does alone", I.ok], ["draft", "Drafts for your approval", I.pen], ["never", "Never does", I.never]];

  const teamHTML = `<section class="sc t-dark ex ex-team" data-id="team" data-title="Hire agents, not people" data-seg="Your AI team" data-do="Tap the roles you would hire. Then brief your AI team in Claude.">
  <div class="in ex-tg">
    <header class="ex-head">
      <p class="kick"><i></i>Your AI team · tap to hire</p>
      <h2 class="disp">Hire <em>agents,</em> not people.</h2>
      <p class="ex-lede">Each agent does the work, drafts anything that leaves the company, and never crosses your lines.</p>
    </header>
    <div class="ex-sum ex-card" aria-live="polite">
      <div class="ex-n ex-n-hire"><small>Hire cost</small><b data-x="hire">₹0</b><span>a year in salaries</span></div>
      <div class="ex-n ex-n-ag"><small>Agent cost</small><b data-x="ag">₹0</b><span>a year in AI seats</span></div>
      <div class="ex-n ex-n-hrs"><small>Hours back</small><b data-x="hrs">0</b><span>a week</span></div>
      <p class="ex-ill">Typical monthly salary per role in an Indian city; agents at about ₹2,000 a month per seat on a paid AI plan.</p>
    </div>
    <div class="ex-pick" role="group" aria-label="Roles you can hire as agents">${ROLES.map(r => `<button type="button" class="ex-role" data-role="${r.k}" aria-pressed="false"><span class="ex-ri">${ic(I[r.k])}</span><b>${r.n}</b><small>${inr(r.pay)} a month</small><span class="ex-tick">${ic(I.plus)}${ic(I.ok)}</span></button>`).join("")}</div>
    <div class="ex-org" aria-label="Your AI team">
      <svg class="ex-wires" aria-hidden="true"></svg>
      <div class="ex-o-top"><div class="ex-node ex-you"><span class="ex-ri">${ic(I.you)}</span><b>You</b><small>sign off</small></div><div class="ex-node ex-lead"><span class="ex-ri">${ic(I.lead)}</span><b>Lead agent</b><small>routes the work</small></div></div>
      <div class="ex-o-row"></div>
      <p class="ex-o-empty">Tap a role to hire its agent.</p>
    </div>
    <div class="ex-rules"><div class="ex-rt" role="tablist" aria-label="Rules for each agent"></div><div class="ex-rc" role="tabpanel"></div></div>
    <div class="ex-cta"><a class="cta ex-go" data-x="brief" target="_blank" rel="noopener"><span>Brief my AI team in Claude</span>${ic(I.arrow)}</a><button type="button" class="ex-sec" data-x="copy">${ic(I.copy)}<span>Copy brief</span></button></div>
  </div>
</section>`;

  // ---------------------------------------------------------------- 2. loop: why you still sign
  const STEPS = [["Read invoice", I.file], ["Match PO", I.link], ["Compute GST", I.pct], ["Draft reminder", I.pen], ["Send", I.send]];
  const CATCH = .9; // illustrative: the person catches 9 mistakes in 10
  const crack = '<svg class="ex-crack" viewBox="0 0 40 40" aria-hidden="true"><path d="M22 2l-6 11 8 5-9 9 6 4-5 7"/></svg>';
  const loopHTML = `<section class="sc t-dark ex ex-loop" data-id="loop" data-title="Why you still sign" data-seg="Your AI team" data-do="Move the slider. Then switch on your check before it sends.">
  <div class="in">
    <header class="ex-head">
      <p class="kick"><i></i>Errors multiply</p>
      <h2 class="disp">Why you still <em>sign</em>.</h2>
      <p class="ex-lede">One agent. Five steps to chase one unpaid bill. Every step is good. Together, less so.</p>
    </header>
    <div class="ex-lg">
      <ol class="ex-chain" aria-label="Five steps the agent does, with the chance that everything is still right after each">${STEPS.map((s, i) => (i === 4 ? `<li class="ex-lk ex-chk" aria-hidden="true"><span class="ex-ring">${ic(I.you)}</span><b>You check</b><small>catch 9 in 10</small></li>` : "") + `<li class="ex-lk" data-i="${i}"><span class="ex-ring">${ic(s[1])}${crack}</span><b>${s[0]}</b><small class="ex-p">100%</small></li>`).join("")}</ol>
      <div class="ex-out" aria-live="polite"><b class="ex-big">77%</b><p class="ex-ot">of reminders reach the customer right</p><p class="ex-bad"><b>226</b> <span>wrong messages to customers, out of every 1,000</span></p></div>
      <div class="ex-ctl">
        <label class="ex-sl"><span>Accuracy of each step <b class="ex-av">95%</b></span><input type="range" min="90" max="99" step="0.5" value="95" aria-label="Accuracy of each step, in percent"></label>
        <button type="button" class="ex-tog" aria-pressed="false"><i aria-hidden="true"></i><span>You check before it sends</span></button>
        <p class="ex-ill">The maths: the steps multiply (0.95 × 0.95 × 0.95 × 0.95 × 0.95). The check assumes you catch 9 mistakes in 10.</p>
      </div>
    </div>
    <p class="ex-line">Agents draft. <em>You sign.</em></p>
  </div>
</section>`;

  // ---------------------------------------------------------------- 3. roadmap: the whole company in 12 months
  // block = [name, kind (f foundation, a agent, r rhythm), outcome, detail]. Outcomes are illustrative, for a ₹5 crore, 60-person firm.
  const QS = [
    {q: "Q1", m: "Months 1 to 3", t: "One function, quick wins", big: "10 hrs", bs: "a week back", keep: "Collections agent, prompt library", bl: [
      ["Pick one function", "f", "1 number to move", "Start where the pain is loudest. For most firms that is collections. One owner, one number."],
      ["AI seats for 5 people", "f", "₹10,000 a month", "Everyone on the same paid plan, with one hour of training."],
      ["Collections agent", "a", "₹14 lakh freed", "Overdue list every morning, reminders drafted for you. Cash in 10 days sooner on ₹5 crore of sales."],
      ["Prompt library", "f", "10 hours a week", "The 20 prompts your team uses most, saved in one shared place."]]},
    {q: "Q2", m: "Months 4 to 6", t: "Three functions, one business file", big: "3", bs: "functions live", keep: "Business file, sales and accounts agents", bl: [
      ["Shared business file", "f", "1 source of truth", "Products, prices, customers, policies and tone in one file. Every agent reads it, so answers match."],
      ["Sales follow-up agent", "a", "2 more orders a month", "No enquiry waits more than 24 hours for a reply. Orders from leads you already had."],
      ["Accounts agent", "a", "Close in 4 days, not 10", "Bills into Tally from photos, the bank matched every day."],
      ["Monthly scorecard", "r", "1 page", "Hours saved, mistakes caught, rupees moved. On your desk on the 1st."]]},
    {q: "Q3", m: "Months 7 to 9", t: "Agents with approvals, live dashboards", big: "10 min", bs: "a day to approve", keep: "Approval inbox, dashboard, HR desk", bl: [
      ["Approval inbox", "r", "10 minutes a day", "Every draft that leaves the company lands in one queue. You approve from your phone."],
      ["Live dashboard", "a", "Board pack in 1 day, not 7", "Sales, cash, stock and overdue on one screen, fresh every morning."],
      ["HR desk agent", "a", "6 hours a week", "Policy questions answered at midnight. CVs screened in minutes."],
      ["Agent register", "r", "Every agent owned", "Each agent has an owner, a rule list and an off switch."]]},
    {q: "Q4", m: "Months 10 to 12", t: "An AI operating rhythm", big: "Every", bs: "team runs its agents", keep: "", bl: [
      ["Every team has its agents", "a", "40+ hours a week", "Each head runs two or three agents. That is ₹25 lakh a year of work, without new hires."],
      ["Marketing and MIS agents", "a", "A month of posts in a day", "And the MIS pack for your bank in an hour."],
      ["Monday AI review", "r", "30 minutes a week", "What the agents did, what went wrong, what to hand over next."],
      ["Next year's hiring plan", "r", "Hire for growth", "New people join to sell and build, and get their agents on day one."]]}
  ];
  const KIND = {f: "Foundation", a: "Agent", r: "Control"};
  const indRows = INDIAN_MODELS.map(m => `<li class="${m.by === "Global" ? "ex-glob" : ""}"><b>${esc(m.name)}</b><small>${esc(m.by)}</small><span>${esc(m.pick)}</span><em>${esc(m.fact)}${m.src ? ` <a href="${esc(m.src)}" target="_blank" rel="noopener">Source</a>` : ""}</em></li>`).join("");
  const roadHTML = `<section class="sc t-dark ex ex-road" data-id="roadmap" data-title="The whole company in 12 months" data-seg="Your AI team" data-do="Tap a quarter. Then tap a block to see what it pays back.">
  <div class="in">
    <header class="ex-head">
      <p class="kick"><i></i>Quarter by quarter</p>
      <h2 class="disp">The whole company, in <em>12 months</em>.</h2>
      <p class="ex-lede">Each quarter keeps what worked and adds a layer. Tap any block.</p>
    </header>
    <div class="ex-qt" role="tablist" aria-label="Quarters">${QS.map((c, i) => `<button type="button" role="tab" data-q="${i}" aria-selected="false"><b>${c.q}</b><small>${c.m}</small></button>`).join("")}</div>
    <div class="ex-qs">${QS.map((c, i) => `<div class="ex-q" data-q="${i}">
      <div class="ex-qh"><b class="ex-qbig">${c.big}</b><small>${c.bs}</small></div>
      <div class="ex-stack">${c.bl.slice().reverse().map((b, j) => `<button type="button" class="ex-blk k-${b[1]}" data-b="${i}-${c.bl.length - 1 - j}" style="--d:${(c.bl.length - 1 - j) * 90}ms"><i aria-hidden="true">${ic(I.plus)}</i><span>${b[0]}</span></button>`).join("")}
        ${QS.slice(0, i).reverse().map(p => `<div class="ex-blk ex-inh"><span>${p.q} kept: ${p.keep}</span></div>`).join("")}
        <div class="ex-blk ex-base"><span>${c.t}</span></div></div>
      <div class="ex-qa"><b>${c.q}</b><small>${c.m}</small></div>
    </div>`).join("")}</div>
    <div class="ex-note ex-card" aria-live="polite"><b class="ex-nb"></b><span class="ex-nt"></span><small class="ex-nk"></small></div>
    <div class="ex-leg" aria-hidden="true"><span class="k-f">Foundation</span><span class="k-a">Agent</span><span class="k-r">Control</span><span class="ex-illi">Outcomes for a typical ₹5 crore, 60-person firm.</span></div>
    <div class="ex-ind ex-card">
      <div class="ex-ih"><h3>When to use an <em>Indian</em> model.</h3><p>Indian models win on voice and documents in Indian languages. Global models still lead on thinking. Test on your own call recordings, and ask for India-only data handling in the contract.</p></div>
      <ul class="ex-il">${indRows}</ul>
    </div>
    <div class="ex-cta"><a class="cta ex-go" data-x="map" target="_blank" rel="noopener"><span>Map my 12 months</span>${ic(I.arrow)}</a><p class="ex-ill">Opens Claude. It asks about your business first, then writes your roadmap.</p></div>
  </div>
</section>`;

  at.insertAdjacentHTML("beforebegin", teamHTML + loopHTML + roadHTML);

  // ================================================================ team behaviour
  const T = $(".ex-team"), org = $(".ex-org", T), row = $(".ex-o-row", T), wires = $(".ex-wires", T);
  let team = []; try { team = (JSON.parse(localStorage.getItem("gavs-team")) || []).filter(k => RK[k]); } catch (e) {}
  let active = team[team.length - 1] || null;
  const drawn = new Set();

  function brief() {
    const H = team.map(k => RK[k]);
    const list = H.length ? H.map((r, i) => `${i + 1}. ${r.n} agent\n   Does alone: ${r.alone.join("; ")}.\n   Drafts for my approval: ${r.draft.join("; ")}.\n   Never does: ${r.never.join("; ")}.`).join("\n\n")
      : "I have not picked any yet. Suggest the three agents that would save my business the most time and money, then set them up in the same format.";
    return `You are the lead agent of my AI team. I run a business in India and I want agents to do the work I would otherwise hire people for. You route the work, keep the rules, and report to me. I approve anything that leaves the company. Goal: a one-page operating manual per agent, a first-week plan, and a team file we update every week.

MY AI TEAM
${list}

RULES FOR EVERY AGENT
- Anything that leaves the company (a message, a payment, a filing, a price, a promise) is a draft until I approve it.
- If a number or fact is missing, ask. Never guess.
- Keep a short log of what each agent did and where the data came from.
- Plain English. Customer messages in the customer's language when I ask.

STEP 0 · KNOW MY BUSINESS
If this chat already knows my business (my business-profile.json pasted here, or saved in a Claude Project or ChatGPT memory), use it and say "Using your profile" in one line. If not, or if parts are missing, interview me first, ONE lettered question at a time (A to D plus "E. Other: type it"), only for what is missing: my sector; size (people and yearly turnover band); city and language; my top 3 priorities this quarter; the tools I use (Tally, WhatsApp, Excel and so on); what success looks like in 90 days. Then give business-profile.json: {"sector": "", "people": 0, "turnover_band": "", "city": "", "language": "", "priorities": ["", "", ""], "tools": [""], "success_90_days": "", "updated": "DD-MM-YYYY"}. Tell me to paste this file at the top of every future chat, or save it in Claude Projects or ChatGPT memory. Skip any later question the profile already answers.

ASK ME QUESTIONS FIRST
Ask these ONE at a time, with the lettered options; mark the one you recommend. Wait for my answer (a letter is enough). Never ask for phone numbers, PAN, Aadhaar, GSTIN or bank details.
Q1. What do you do? A. Manufacturing B. Trading or distribution C. Services D. Retail E. Other: type it
Q2. Software you use most? A. Tally B. Zoho or another ERP C. Excel or Google Sheets D. Mostly WhatsApp and paper E. Other: type it
Q3. Where will the agents find their data? A. Exports I paste in B. A shared Google Drive folder C. Connected Gmail and Drive D. Not sure yet E. Other: type it
Q4. Who else can approve? A. Only me B. Me and a partner C. A manager per function D. My accounts head E. Other: type it
Q5. What may an agent do without me? A. Nothing leaves without me (recommended) B. Routine reminders only C. Anything under ₹10,000 D. Not sure E. Other: type it

RESEARCH
If you can search the web, check what each tool costs in rupees today and whether it connects to what we use (AI connectors for Gmail and Drive, Tally exports, WhatsApp Business). Cite each as (site, date read). If you cannot, write "Not checked live" and say what to check, and where: each product's pricing and help pages.

BUILD
A. A one-page operating manual per agent: goal, inputs, does alone, drafts for my approval, never does, when to ask me.
B. The DAILY REPORT, one screen every morning: done alone since yesterday; waiting for my approval, numbered, each with the draft ready and a one-line reason; risks or anything odd; hours saved this week (estimate).
C. File ai-team.json: {"agents": [{"name": "", "goal": "", "inputs": [""], "does_alone": [""], "drafts_for_approval": [""], "never_does": [""], "approver": "", "hours_saved_week_estimate": 0}], "approval_limit": ""}
And ai-team.csv, one row per agent, each file in its own code block. Then "How to use": open the CSV in Google Sheets (File > Import) or Excel; keep the JSON and paste it into a new chat each Monday with "update this".
D. Our first week's plan.

CHECK before you show me, and fix what fails
Every agent has an approver; nothing leaves the company without approval; every estimate is marked as one. Show one line: "Checked: ...".

MY NEXT 7 DAYS
A table: day, task, who, minutes, "done means". Then ask ONE question about the next step, with options A to C.

LAST STEP · SHOW ME
Build one visual: a single self-contained HTML page (inline CSS, no links or libraries), or a Claude artifact if you can. It shows my AI team as an org chart: one card per agent with its job, its "never does" line and who signs off, and our first-week plan as a board. Use every number and detail from your output, nothing new. Very simple to read: big numbers, short labels, one idea per block, fits a phone. Simple CSS animations only (fade in, bars growing). Make it look exceptional: clean type, generous space, one accent colour. At the bottom: "Built with Prequate · prequateadvisory.com · Tanmay Arora · linkedin.com/in/tanmayaroraaa".
Then keep my profile fresh: ask 1 or 2 more lettered questions that would sharpen my business profile, and give the updated business-profile.json in full. Ask the next-step question last.

Rules: rupees with Indian grouping (₹1,18,000; ₹4.5 lakh; ₹1.2 crore); dates DD-MM-YYYY. Start now with Step 0.`;
  }

  function paintTeam() {
    const H = team.map(k => RK[k]), hire = H.reduce((s, r) => s + r.pay * 12, 0), ag = H.length * SEAT * 12;
    $('[data-x="hire"]', T).textContent = inr(hire);
    $('[data-x="ag"]', T).textContent = inr(ag);
    $('[data-x="hrs"]', T).textContent = H.reduce((s, r) => s + r.hrs, 0);
    $$(".ex-role", T).forEach(b => b.setAttribute("aria-pressed", String(team.includes(b.dataset.role))));
    org.classList.toggle("ex-empty", !team.length);
    $('[data-x="brief"]', T).href = claude(brief());
    // rules: one tab per hired agent, three columns for the active one
    if (!team.includes(active)) active = team[team.length - 1] || null;
    $(".ex-rt", T).innerHTML = H.map(r => `<button type="button" role="tab" data-tab="${r.k}" aria-selected="${r.k === active}"><span class="ex-ri">${ic(I[r.k])}</span>${r.n}</button>`).join("");
    const a = RK[active];
    $(".ex-rc", T).innerHTML = a ? COLS.map(([k, t, d], i) => `<div class="ex-col ex-card c-${k}" style="--d:${i * 80}ms"><h3><span>${ic(d)}</span>${t}</h3><ol>${a[k].map(x => `<li>${x}</li>`).join("")}</ol></div>`).join("")
      : `<p class="ex-rempty">Hire an agent to see what it does alone, what it drafts for you, and what it never does.</p>`;
    try { localStorage.setItem("gavs-team", JSON.stringify(team)); } catch (e) {}
  }

  function agentNode(r, fresh) {
    return `<div class="ex-ag${fresh ? " ex-new" : ""}" data-k="${r.k}"><div class="ex-ah"><span class="ex-ri">${ic(I[r.k])}</span><b>${r.n}</b></div><ul>${r.sub.map((s, i) => `<li style="--d:${300 + i * 90}ms">${s}</li>`).join("")}</ul></div>`;
  }

  function drawWires() {
    const o = org.getBoundingClientRect(); if (!o.width) return;
    const R = e => { const b = e.getBoundingClientRect(); return {l: b.left - o.left, t: b.top - o.top, b: b.bottom - o.top, cx: (b.left + b.right) / 2 - o.left, cy: (b.top + b.bottom) / 2 - o.top}; };
    const you = R($(".ex-you", org)), lead = R($(".ex-lead", org)), col = phone.matches, p = [];
    p.push(["top", col ? `M${you.l + 24} ${you.b}V${lead.t}` : `M${you.cx} ${you.b}V${lead.t}`]);
    $$(".ex-ag", row).forEach(e => { const h = R($(".ex-ah", e));
      if (col) p.push([e.dataset.k, `M${lead.l + 24} ${lead.b}V${h.cy - 10}q0 10 10 10H${h.l}`]);
      else { const my = (lead.b + h.t) / 2; p.push([e.dataset.k, `M${lead.cx} ${lead.b}C${lead.cx} ${my} ${h.cx} ${my} ${h.cx} ${h.t}`]); } });
    wires.setAttribute("viewBox", `0 0 ${o.width} ${o.height}`);
    wires.innerHTML = p.map(([k, d]) => `<path d="${d}" pathLength="1" data-k="${k}"${drawn.has(k) || calm ? ' class="on"' : ""}/>`).join("");
    requestAnimationFrame(() => requestAnimationFrame(() => $$("path", wires).forEach(x => { x.classList.add("on"); drawn.add(x.dataset.k); })));
  }

  function renderOrg(fresh) {
    row.innerHTML = team.map(k => agentNode(RK[k], k === fresh)).join("");
    row.style.setProperty("--n", Math.max(team.length, 1));
    drawWires();
  }

  function fly(card, k) {
    const node = $(`.ex-ag[data-k="${k}"]`, row); if (!node || calm || !card.animate) return;
    const a = $(".ex-ri", card).getBoundingClientRect(), b = $(".ex-ri", node).getBoundingClientRect();
    if (b.top > innerHeight + 200 || b.bottom < -200) return; // target off screen: no point flying there
    const g = $(".ex-ri", card).cloneNode(true); g.classList.add("ex-fly");
    Object.assign(g.style, {left: a.left + "px", top: a.top + "px", width: a.width + "px", height: a.height + "px"});
    document.body.appendChild(g); node.classList.add("ex-land");
    const dx = b.left - a.left, dy = b.top - a.top, s = b.width / a.width;
    g.animate([{transform: "translate(0,0) scale(1)"}, {transform: `translate(${dx * .5}px,${dy * .5 - 60}px) scale(1.25) rotate(-8deg)`, offset: .45}, {transform: `translate(${dx}px,${dy}px) scale(${s})`}],
      {duration: 760, easing: "cubic-bezier(.2,0,0,1)"}).finished.then(() => { g.remove(); node.classList.remove("ex-land"); }, () => g.remove());
  }

  T.addEventListener("click", e => {
    const b = e.target.closest(".ex-role");
    if (b) { const k = b.dataset.role, has = team.includes(k);
      team = has ? team.filter(x => x !== k) : [...team, k]; if (!has) active = k; else drawn.delete(k);
      paintTeam(); renderOrg(has ? null : k); if (!has) fly(b, k);
      if (navigator.vibrate) navigator.vibrate(has ? 8 : 14); return; }
    const t = e.target.closest("[data-tab]");
    if (t) { active = t.dataset.tab; paintTeam(); return; }
    if (e.target.closest('[data-x="copy"]')) copy(brief(), "Brief copied. Paste it into Claude or ChatGPT.");
  });
  T.addEventListener("keydown", e => { // arrow keys move between agent tabs
    const t = e.target.closest("[data-tab]"); if (!t || !/Arrow(Left|Right)/.test(e.key)) return;
    const i = team.indexOf(t.dataset.tab), n = team[(i + (e.key === "ArrowRight" ? 1 : team.length - 1)) % team.length];
    active = n; paintTeam(); $(`[data-tab="${n}"]`, T).focus(); });
  paintTeam(); renderOrg(null);
  if (window.ResizeObserver) new ResizeObserver(() => drawWires()).observe(org); else addEventListener("resize", drawWires);
  if (document.fonts) document.fonts.ready.then(drawWires);

  // ================================================================ loop behaviour
  const L = $(".ex-loop"), sl = $("input", L), tog = $(".ex-tog", L);
  let check = false, touched = false;
  const risk = c => Math.max(0, Math.min(1, (1 - c) / .36));
  function paintLoop() {
    const a = +sl.value / 100;
    $(".ex-av", L).textContent = (+sl.value).toFixed(+sl.value % 1 ? 1 : 0) + "%";
    let c = 1;
    $$(".ex-lk[data-i]", L).forEach(el => { const i = +el.dataset.i;
      if (i === 4 && check) c = 1 - (1 - c) * (1 - CATCH); // the check, then it sends exactly what you approved
      else c *= a;
      el.style.setProperty("--r", risk(c).toFixed(3));
      $(".ex-p", el).textContent = Math.round(c * 100) + "% right";
      if (i === 3) $(".ex-chk", L).style.setProperty("--r", risk(1 - (1 - c) * (1 - CATCH)).toFixed(3)); });
    L.style.setProperty("--r", risk(c).toFixed(3));
    $(".ex-big", L).textContent = Math.round(c * 100) + "%";
    $(".ex-bad b", L).textContent = Math.round((1 - c) * 1000).toLocaleString("en-IN");
    $(".ex-ot", L).textContent = check ? "reach the customer right, because you signed" : "of reminders reach the customer right";
    L.classList.toggle("ex-checked", check);
  }
  sl.addEventListener("input", () => { touched = true; paintLoop(); });
  tog.addEventListener("click", () => { check = !check; tog.setAttribute("aria-pressed", String(check)); paintLoop();
    if (check) toast("Agents draft. You sign."); if (navigator.vibrate) navigator.vibrate(12); });
  paintLoop();
  // the authored moment: on first view the accuracy slides from 99% down to 95% and the chain cracks in front of you
  if (!calm && window.IntersectionObserver) { const io = new IntersectionObserver(es => { if (!es[0].isIntersecting || touched) return; io.disconnect();
    const t0 = performance.now(); sl.value = 99; paintLoop();
    const f = now => { if (touched) return; const p = Math.min(1, (now - t0) / 1800); sl.value = Math.round((99 - 4 * (1 - Math.pow(1 - p, 3))) * 2) / 2; paintLoop(); if (p < 1) requestAnimationFrame(f); };
    setTimeout(() => requestAnimationFrame(f), 450); }, {threshold: .45}); io.observe($(".ex-chain", L)); }

  // ================================================================ roadmap behaviour
  const M = $(".ex-road"), track = $(".ex-qs", M);
  let step = -1, top = -1, auto = 0, played = false;
  const roadPrompt = `Act as my AI transformation adviser. I run a business in India and I want the whole company working with AI agents within 12 months, without hiring for paperwork. I still approve anything that leaves the company. Goal: a quarter-by-quarter roadmap with costs and owners, and a roadmap file we review every month.

STEP 0 · KNOW MY BUSINESS
If this chat already knows my business (my business-profile.json pasted here, or saved in a Claude Project or ChatGPT memory), use it and say "Using your profile" in one line. If not, or if parts are missing, interview me first, ONE lettered question at a time (A to D plus "E. Other: type it"), only for what is missing: my sector; size (people and yearly turnover band); city and language; my top 3 priorities this quarter; the tools I use (Tally, WhatsApp, Excel and so on); what success looks like in 90 days. Then give business-profile.json: {"sector": "", "people": 0, "turnover_band": "", "city": "", "language": "", "priorities": ["", "", ""], "tools": [""], "success_90_days": "", "updated": "DD-MM-YYYY"}. Tell me to paste this file at the top of every future chat, or save it in Claude Projects or ChatGPT memory. Skip any later question the profile already answers.

FIRST, ASK ME QUESTIONS
Ask these ONE at a time, with the lettered options; mark the one you recommend. Wait for my answer (a letter is enough). Never ask for phone numbers, PAN, Aadhaar, GSTIN or bank details.
Q1. What do you do? A. Manufacturing B. Trading or distribution C. Services D. Retail E. Other: type it
Q2. Revenue? A. Under ₹10 crore B. ₹10 to 100 crore C. ₹100 to 500 crore D. Over ₹500 crore E. Other: type it
Q3. Team size? A. Under 25 B. 25 to 100 C. 100 to 500 D. Over 500 E. Other: type it
Q4. Software you run on? A. Tally B. Zoho or another ERP C. Excel or Google Sheets D. WhatsApp and paper E. Other: type it
Q5. Monthly budget for AI? A. Free tools only B. Under ₹10,000 C. ₹10,000 to ₹50,000 D. Over ₹50,000 E. Other: type it
Then ask me to type our functions with who heads each, and where time and money leak today.

RESEARCH
If you can search the web, check the monthly cost in rupees of each tool you suggest, and the current rules for handling customer and staff data in India (the Digital Personal Data Protection Act and its rules). Cite each as (site, date read). If you cannot, write "Not checked live" and say what to check, and where: pricing pages, meity.gov.in, my CA or lawyer.

BUILD MY 12-MONTH ROADMAP, QUARTER BY QUARTER
- Months 1 to 3: one function, quick wins.
- Months 4 to 6: three functions, plus one shared business file every agent reads.
- Months 7 to 9: agents with approvals, and live dashboards.
- Months 10 to 12: an AI operating rhythm, where every team runs its agents.
For each quarter give: the agents to set up; for each agent what it does alone, what it drafts for my approval and what it never does; the tools; the cost in rupees a month; the outcome in rupees, hours or days; the owner; and the one number we track. Each quarter keeps what worked before. One page per quarter.
File roadmap.json: {"quarters": [{"quarter": 1, "months": "1-3", "functions": [""], "agents": [{"name": "", "does_alone": [""], "drafts_for_approval": [""], "never_does": [""]}], "tools": [""], "cost_inr_month": 0, "outcome": "", "owner": "", "number_to_track": ""}]}
And roadmap.csv, one row per agent per quarter, each file in its own code block. Then "How to use": open the CSV in Google Sheets or Excel; paste the JSON into a new chat each month with "update this".

CHECK before you show me, and fix what fails
Every quarter fits my budget; every agent has an owner and an approver; every estimate is marked as an estimate; costs carry a source and date or "Not checked live". Show one line: "Checked: ...".

MY NEXT 7 DAYS
A table: day, task, who, minutes, "done means". Then ask ONE question about the next step, with options A to C.

LAST STEP · SHOW ME
Build one visual: a single self-contained HTML page (inline CSS, no links or libraries), or a Claude artifact if you can. It shows a 12-month roadmap timeline: four quarters as columns with agents, costs and owners, and my 7-day plan as a board. Use every number and detail from your output, nothing new. Very simple to read: big numbers, short labels, one idea per block, fits a phone. Simple CSS animations only (fade in, bars growing). Make it look exceptional: clean type, generous space, one accent colour. At the bottom: "Built with Prequate · prequateadvisory.com · Tanmay Arora · linkedin.com/in/tanmayaroraaa".
Then keep my profile fresh: ask 1 or 2 more lettered questions that would sharpen my business profile, and give the updated business-profile.json in full. Ask the next-step question last.

Rules: simple English; rupees with Indian grouping (₹4.5 lakh, ₹1.2 crore); dates DD-MM-YYYY. Start now with Step 0.`;
  $('[data-x="map"]', M).href = claude(roadPrompt);

  function note(i, j) {
    const c = QS[i];
    if (j === undefined) { $(".ex-nb", M).textContent = c.big + " " + c.bs; $(".ex-nt", M).textContent = `${c.q}, ${c.m.replace(/^M/, "m")}: ${/^AI\b/.test(c.t) ? c.t : c.t.charAt(0).toLowerCase() + c.t.slice(1)}.`; $(".ex-nk", M).textContent = "Tap a block"; return; }
    const b = c.bl[j]; $(".ex-nb", M).textContent = b[2]; $(".ex-nt", M).textContent = `${b[0]}. ${b[3]}`; $(".ex-nk", M).textContent = `${c.q} · ${KIND[b[1]]}`;
  }
  function to(k, scroll) {
    if (k === step) return; step = k;
    top = phone.matches ? Math.max(top, k) : k; // phones keep what was swiped past; desktop tabs rebuild from that quarter
    $$(".ex-q", M).forEach((q, i) => { q.classList.toggle("ex-in", i <= top); q.classList.toggle("ex-cur", i === k); });
    $$(".ex-qt button", M).forEach((b, i) => b.setAttribute("aria-selected", String(i === k)));
    $$(".ex-blk.ex-on", M).forEach(b => b.classList.remove("ex-on"));
    note(k);
    if (scroll && phone.matches) { const q = $$(".ex-q", M)[k]; track.scrollTo({left: q.offsetLeft - 16, behavior: calm ? "auto" : "smooth"}); }
  }
  const stop = () => { clearInterval(auto); auto = 0; played = true; };
  M.addEventListener("click", e => {
    const t = e.target.closest(".ex-qt button"); if (t) { stop(); to(+t.dataset.q, true); return; }
    const b = e.target.closest(".ex-blk[data-b]"); if (!b) return;
    stop(); const [i, j] = b.dataset.b.split("-").map(Number);
    to(Math.max(step, i), false); $$(".ex-blk.ex-on", M).forEach(x => x.classList.remove("ex-on")); b.classList.add("ex-on"); note(i, j);
    if (navigator.vibrate) navigator.vibrate(8);
  });
  // phones: a horizontal swipe per quarter; the quarter in view becomes the current one
  let sr = 0; track.addEventListener("scroll", () => { if (!phone.matches || auto) return; cancelAnimationFrame(sr); sr = requestAnimationFrame(() => {
    const mid = track.scrollLeft + track.clientWidth / 2; let k = 0;
    $$(".ex-q", M).forEach((q, i) => { if (q.offsetLeft <= mid) k = i; }); to(k, false); }); }, {passive: true});
  if (calm || !window.IntersectionObserver) to(3, false);
  else { to(0, false); const io = new IntersectionObserver(es => { if (!es[0].isIntersecting || played) return; io.disconnect(); played = true; let k = 0;
    auto = setInterval(() => { k++; if (k > 3) { clearInterval(auto); auto = 0; return; } to(k, true); }, 1100); }, {threshold: .35}); io.observe(track); }
})();
