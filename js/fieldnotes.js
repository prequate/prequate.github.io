/* "What works in the field": eight moves people report using, each with its source and a one-click way to try it.
   Classic script loaded before js/gavs.js: inserts one section before [data-id="team"], else before [data-id="ask"].
   Research and sources: tasks/research/field-notes.md. No stats on screen; every claim is linked. */
(() => {
  const at = document.querySelector('[data-id="team"]') || document.querySelector('[data-id="ask"]');
  if (!at || document.querySelector('[data-id="field"]')) return;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  const claude = p => "https://claude.ai/new?q=" + encodeURIComponent(p);
  const KEY = "gavs-field";
  const get = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  const put = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* id, chip, outcome (<=4 words on screen), move (<=20 words, under Source), sources [[label, url]], then either p (a ready prompt) or steps.
     8 Dec plain pass: cut from 8 cards to the 3 a shop owner can use tonight. */
  const M = [
    {id: "voice", chip: "Karpathy", out: "Speak, don't type.",
      move: "Talk instead of typing. Karpathy speaks about half his questions, and most of them on his phone.",
      src: [["his talk, How I use LLMs", "https://www.youtube.com/watch?v=EWvNQjAaOHw"]],
      p: "I'm going to talk, not type. I run a business in India and I'll speak in English, Hindi or a mix of both, using the microphone. Your job is to turn my rambling into something usable, and save it as a file I can act on.\n\nSTEP 0 · KNOW MY BUSINESS\nIf this chat already knows my business (my business-profile.json pasted here, or saved in a Claude Project or ChatGPT memory), use it and say \"Using your profile\" in one line. If not, or if parts are missing, interview me first, ONE lettered question at a time (A to D plus \"E. Other: type it\"), only for what is missing: my sector; size (people and yearly turnover band); city and language; my top 3 priorities this quarter; the tools I use (Tally, WhatsApp, Excel and so on); what success looks like in 90 days. Then give business-profile.json: {\"sector\": \"\", \"people\": 0, \"turnover_band\": \"\", \"city\": \"\", \"language\": \"\", \"priorities\": [\"\", \"\", \"\"], \"tools\": [\"\"], \"success_90_days\": \"\", \"updated\": \"DD-MM-YYYY\"}. Tell me to paste this file at the top of every future chat, or save it in Claude Projects or ChatGPT memory. Skip any later question the profile already answers.\n\nHOW WE WORK\n- Ask first, build second. Ask me the STEP 1 questions ONE at a time, with the lettered options; mark the one you recommend. Wait for my answer (a letter is enough).\n- Then do the work yourself, not advice. Never ask for phone numbers, PAN, Aadhaar, GSTIN or bank details.\n\nSTEP 1 · ASK (3 questions)\nQ1. What do you want out of it? A. A WhatsApp message B. An email C. A to-do list for my team D. Notes on a decision E. Other: type it\nQ2. Who reads it? A. Only me B. My team C. A customer D. A supplier or bank E. Other: type it\nQ3. Language of the clean version? A. English B. Hindi C. The same mix I speak D. Both English and Hindi E. Other: type it\nThen wait for my voice note.\n\nRESEARCH\nIf I mention a fact that needs checking (a rate, a date, a rule), check it if you can search the web and cite it as (site, date read). If you cannot, write \"Not checked live\" and list it.\n\nBUILD\nA. The clean version in the format I chose. Keep my tone: direct and polite.\nB. A short list of anything I left unclear.\nC. File voice-notes.json: {\"date\": \"DD-MM-YYYY\", \"format\": \"\", \"clean_text\": \"\", \"todos\": [{\"task\": \"\", \"owner\": \"\", \"by\": \"\"}], \"unclear\": [\"\"]}\nAnd voice-notes.csv, one row per to-do. Put each file in its own code block with its name on top. Then \"How to use\": open the CSV in Google Sheets (File > Import) or Excel (Data > From Text/CSV); keep the JSON and paste it into a new chat next time with \"update this\".\n\nCHECK before you show me, and fix what fails\nDo not add facts, numbers, names or promises I did not say. Show one line: \"Checked: ...\".\n\nMY NEXT 7 DAYS\nA table: day, task, who, minutes, \"done means\". Then ask ONE question about the next step, with options A to C.\n\nLAST STEP · SHOW ME\nBuild one visual: a single self-contained HTML page (inline CSS, no links or libraries), or a Claude artifact if you can. It shows the clean note as a card with its action list beside it, and my 7-day plan as a board. Use every number and detail from your output, nothing new. Very simple to read: big numbers, short labels, one idea per block, fits a phone. Simple CSS animations only (fade in, bars growing). Make it look exceptional: clean type, generous space, one accent colour. At the bottom: \"Built with Prequate · prequateadvisory.com · Tanmay Arora · linkedin.com/in/tanmayaroraaa\".\nThen keep my profile fresh: ask 1 or 2 more lettered questions that would sharpen my business profile, and give the updated business-profile.json in full. Ask the next-step question last.\n\nRules: plain English; rupees with Indian grouping (₹1,18,000; ₹4.5 lakh; ₹1.2 crore); dates DD-MM-YYYY. Start now with Step 0."},
    {id: "replies", chip: "Reddit, r/smallbusiness", out: "Ready customer replies.",
      move: "Log two weeks of customer messages, sort out the repeats, then let AI draft those replies.",
      src: [["reddit.com/r/smallbusiness", "https://www.reddit.com/r/smallbusiness/comments/1r398xt/i_automated_80_of_my_customer_service_responses/"]],
      p: "Help me cut the time my team spends answering customers. I run a business in India; customers reach us on WhatsApp, phone and email. Goal: a two-week log, reply templates for every repeat question, and a file my team saves as quick replies.\n\nSTEP 0 · KNOW MY BUSINESS\nIf this chat already knows my business (my business-profile.json pasted here, or saved in a Claude Project or ChatGPT memory), use it and say \"Using your profile\" in one line. If not, or if parts are missing, interview me first, ONE lettered question at a time (A to D plus \"E. Other: type it\"), only for what is missing: my sector; size (people and yearly turnover band); city and language; my top 3 priorities this quarter; the tools I use (Tally, WhatsApp, Excel and so on); what success looks like in 90 days. Then give business-profile.json: {\"sector\": \"\", \"people\": 0, \"turnover_band\": \"\", \"city\": \"\", \"language\": \"\", \"priorities\": [\"\", \"\", \"\"], \"tools\": [\"\"], \"success_90_days\": \"\", \"updated\": \"DD-MM-YYYY\"}. Tell me to paste this file at the top of every future chat, or save it in Claude Projects or ChatGPT memory. Skip any later question the profile already answers.\n\nHOW WE WORK\n- Ask first, build second. Ask me the STEP 1 questions ONE at a time, with the lettered options; mark the one you recommend. Wait for my answer (a letter is enough).\n- Then do the work yourself, not advice. Never ask for phone numbers, PAN, Aadhaar, GSTIN or bank details.\n\nSTEP 1 · ASK (5 questions)\nQ1. What do you sell? A. Products to shops and dealers B. Products to households C. Services D. Products to factories E. Other: type it\nQ2. Who answers customers today? A. Me B. One person in the office C. The salespeople D. Whoever is free E. Other: type it\nQ3. Your tone? A. Warm and simple (recommended) B. Formal C. Short and quick D. Friendly, with the customer's language E. Other: type it\nQ4. Languages? A. English B. English and Hindi C. English and Kannada, Telugu or Tamil D. Three or more E. Other: type it\nQ5. What must a reply never promise? A. Refunds B. Discounts C. Delivery dates D. All three E. Other: type it\n\nRESEARCH\nIf you can search the web, check what WhatsApp Business offers today for quick replies, labels and away messages, and cite it as (site, date read). If you cannot, write \"Not checked live\" and say where to check: the WhatsApp Business help centre.\n\nBUILD\nA. A simple log for two weeks: date, channel, type of question, time taken to answer.\nB. When I paste the log or 20 real messages: group them by type using only my data, and write a reply template for each repeat type in my languages, under 60 words each. Mark the types a person must always handle, such as complaints, refunds and price changes.\nC. File quick-replies.json: {\"replies\": [{\"type\": \"\", \"shortcut\": \"/\", \"english\": \"\", \"other_language\": \"\", \"person_must_handle\": false, \"blanks_to_fill\": [\"\"]}]}\nAnd quick-replies.csv, plus customer-log.csv with the log columns. Put each file in its own code block with its name on top. Then \"How to use\": open the CSV in Google Sheets (File > Import) or Excel (Data > From Text/CSV); keep the JSON and paste it into a new chat next time with \"update this\".\nD. How to save each template as a WhatsApp Business quick reply, in 4 steps.\n\nCHECK before you show me, and fix what fails\nNever invent prices, policies, numbers or delivery times; leave a [blank] wherever I must fill one in; nothing promises what I ruled out. Show one line: \"Checked: ...\".\n\nMY NEXT 7 DAYS\nA table: day, task, who, minutes, \"done means\". Then ask ONE question about the next step, with options A to C.\n\nLAST STEP · SHOW ME\nBuild one visual: a single self-contained HTML page (inline CSS, no links or libraries), or a Claude artifact if you can. It shows a bar chart of question types by count and time spent, and the top quick replies as cards, and my 7-day plan as a board. Use every number and detail from your output, nothing new. Very simple to read: big numbers, short labels, one idea per block, fits a phone. Simple CSS animations only (fade in, bars growing). Make it look exceptional: clean type, generous space, one accent colour. At the bottom: \"Built with Prequate · prequateadvisory.com · Tanmay Arora · linkedin.com/in/tanmayaroraaa\".\nThen keep my profile fresh: ask 1 or 2 more lettered questions that would sharpen my business profile, and give the updated business-profile.json in full. Ask the next-step question last.\n\nRules: plain English; rupees with Indian grouping (₹1,18,000; ₹4.5 lakh; ₹1.2 crore); dates DD-MM-YYYY. Start now with Step 0."},
    {id: "research", chip: "Claude docs", out: "Find suppliers, with proof.",
      move: "Switch on Research. It runs search after search, reads connected Gmail and Drive, and cites its sources.",
      src: [["Claude docs", "https://support.claude.com/en/articles/11088861-use-research-on-claude"]],
      steps: ["Needs a paid Claude plan, with web search on.",
        "Click + at the bottom left of the message box, then Research. A blue marker shows it is on.",
        "Ask: “Find 10 suppliers of [item] in [state] with GST registration, minimum order and contact page. Link every fact. Say not found rather than guess.”",
        "Start it on the web or desktop app. On the phone it searches only the web, not your Gmail or Drive."]}
  ];

  const ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const ARROW = ic('<path d="M7 17L17 7M9 7h8v8"/>'), CHECK = ic('<path class="fno-ck" d="M5 12.5l4.5 4.5L19 7.5"/>'), PLUS = ic('<path d="M12 5v14M5 12h14"/>');
  const tried = new Set(get());

  const card = m => {
    const on = tried.has(m.id);
    const act = m.p
      ? `<a class="fno-try" href="${esc(claude(m.p))}" target="_blank" rel="noopener" data-try aria-label="Try it in Claude"><span class="fno-ti">${ARROW}${CHECK}</span><span class="fno-tl">${on ? "Tried" : "Try it"}</span></a>`
      : `<button type="button" class="fno-try fno-how" aria-expanded="false" aria-controls="fno-s-${m.id}"><span class="fno-ti">${PLUS}${CHECK}</span><span class="fno-tl">${on ? "On" : "See steps"}</span></button>
         <ol class="fno-steps" id="fno-s-${m.id}" hidden>${m.steps.map(s => Array.isArray(s)
           ? `<li><a class="fno-sl" href="${esc(claude(s[1]))}" target="_blank" rel="noopener">${esc(s[0])} ${ARROW}</a></li>`
           : `<li>${esc(s)}</li>`).join("")}<li class="fno-done"><button type="button" class="fno-ok" data-done>${CHECK}<span>Done, it is on</span></button></li></ol>`;
    return `<article class="fno-card${on ? " is-tried" : ""}" data-m="${m.id}" role="listitem" aria-labelledby="fno-o-${m.id}">
      <h3 class="fno-out" id="fno-o-${m.id}">${esc(m.out)}</h3>
      <div class="fno-act">${act}</div>
      <details class="fno-more"><summary>Source</summary>
        <span class="fno-chip">${esc(m.chip)}</span><p class="fno-move">${esc(m.move)}</p>
        <p class="fno-src">From ${m.src.map(([l, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a>`).join(" and ")}, read 2 Dec 2026. Results people report are their own.</p></details>
    </article>`;
  };

  at.insertAdjacentHTML("beforebegin", `<section class="sc t-dark fnotes" data-id="field" data-title="What works in the field" data-seg="Your AI team" data-do="Pick one. Try it tonight.">
  <div class="in">
    <header class="fno-head">
      <p class="kick"><i></i>Field notes</p>
      <h2 class="disp">Try one <em>tonight.</em></h2>
    </header>
    <div class="fno-rail" role="list" aria-label="Three moves" tabindex="0">${M.map(card).join("")}</div>
    <p class="fno-tally" aria-live="polite"></p>
  </div>
</section>`);

  const sec = document.querySelector('[data-id="field"]'), rail = sec.querySelector(".fno-rail"), tally = sec.querySelector(".fno-tally");
  const paint = () => { tally.textContent = tried.size ? `${tried.size} of ${M.length} tried` : ""; };
  const mark = (el, label) => {
    const id = el.dataset.m, first = !tried.has(id);
    tried.add(id); put([...tried]); paint();
    el.classList.add("is-tried");
    if (!calm) { el.classList.remove("is-pop"); void el.offsetWidth; el.classList.add("is-pop"); }
    const tl = el.querySelector(".fno-try .fno-tl"); if (tl && label) tl.textContent = label;
    navigator.vibrate?.(8);
    if (first && window.GAVS_RT && GAVS_RT.toast) GAVS_RT.toast(label === "Tried" ? "Opened in Claude. Answer its questions first." : "Switched on. One move down.");
  };
  paint();

  sec.addEventListener("click", e => {
    const el = e.target.closest(".fno-card"); if (!el) return;
    if (e.target.closest("[data-try]")) return mark(el, "Tried");
    if (e.target.closest("[data-done]")) return mark(el, "On");
    const how = e.target.closest(".fno-how");
    if (how) {
      const ol = el.querySelector(".fno-steps"), open = how.getAttribute("aria-expanded") !== "true";
      how.setAttribute("aria-expanded", String(open)); ol.hidden = !open; el.classList.toggle("is-open", open);
    }
  });

  /* tilt toward the finger on tap or press; links and buttons still work as normal */
  if (!calm) {
    let cur = null;
    const reset = () => { if (cur) { cur.style.removeProperty("--rx"); cur.style.removeProperty("--ry"); cur.classList.remove("is-press"); cur = null; } };
    sec.addEventListener("pointerdown", e => {
      const el = e.target.closest(".fno-card"); if (!el) return;
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      reset(); cur = el;
      el.style.setProperty("--rx", (-y * 7).toFixed(2) + "deg"); el.style.setProperty("--ry", (x * 9).toFixed(2) + "deg");
      el.classList.add("is-press");
    }, {passive: true});
    ["pointerup", "pointercancel", "pointerleave"].forEach(t => sec.addEventListener(t, reset, {passive: true}));
    rail.addEventListener("scroll", reset, {passive: true});
  }
})();
