/* The AI stack (owner, 11 Dec): the first screen after the welcome. Five steps, bottom to top, adapted from Project Scaffold's
   ladder exhibit (data.js PQ.LADDER) for Indian business owners, plus multimodal AI as a side rail. Tap a step to see it work.
   Later sections carry data-stk (1-6) so each one says which step it teaches. Words stay grade 5; icons are drawn, never emoji. */
(() => {
  const sec = document.querySelector('[data-id="stack"] .stk');
  if (!sec) return;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"})[c]);

  /* bottom to top. k: key, n: step, name: the word to learn, say: what it does, was: the Project Scaffold name, demo: 3 lines */
  const STEPS = [
    {k: "llm", n: 1, name: "LLM", say: "Guesses the next word.", was: "Foundation models",
      demo: ["You type: My best customer is…", "It adds: …always on time with money.", "It does not know your customer. It only guesses words."]},
    {k: "chat", n: 2, name: "Chatbot", say: "Talks with you.", was: "Trained to chat",
      demo: ["You: Write a reply to an angry customer.", "It: Here is a short, polite reply…", "It sounds right. It read nothing. Check it first."]},
    {k: "tools", n: 3, name: "Plugins", say: "Uses your apps.", was: "Trained to use tools",
      demo: ["It opens your Excel sheet and your bills.", "It finds who has not paid this month.", "It follows the steps you set. Nothing more."]},
    {k: "agent", n: 4, name: "Agent", say: "Plans and does the job.", was: "Trained to plan, reason and act",
      demo: ["You: Get my late money back.", "It makes a list, writes the reminders, checks who paid.", "It asks you before it sends. You sign."]},
    {k: "team", n: 5, name: "Agent team", say: "Many AIs work together.", was: "Trained to talk to each other",
      demo: ["One AI finds late bills. One writes the reminders.", "One checks the numbers and sends one back.", "You read the last page and say yes."]}];
  const RAIL = {k: "multi", n: 6, name: "Multimodal", say: "Sees, hears, speaks.", was: "Multimodal AI",
    demo: ["Send a photo of a bill. It reads it.", "Send a voice note in Kannada. It writes the list.", "It can talk back in your own language."]};

  /* 24-unit line icons in the house style (adapted from the Project Scaffold ladder) */
  const IC = {
    llm: '<path d="M3 12h3M8.5 12h3M14 12h3"/><circle cx="20" cy="12" r="1.6"/>',
    chat: '<path d="M4 5h16v11h-9l-4 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',
    tools: '<circle cx="6" cy="12" r="2.5"/><path d="M8.5 12h3"/><path d="M15.5 7.5L20 12l-4.5 4.5L11 12z"/>',
    agent: '<path d="M19 12a7 7 0 1 1-2-5M17 3v4h-4"/><circle cx="12" cy="12" r="1.6"/>',
    team: '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M10.5 7.3L6.5 15.7M13.5 7.3l4 8.4M7.5 18h9"/>',
    multi: '<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.5"/>'};
  const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
  const block = (s, i) => `<button type="button" class="stk-b" data-k="${s.k}" data-n="${s.n}" style="--i:${i}" aria-pressed="false">
    ${svg(s.k)}<span class="stk-t"><b>${esc(s.name)}</b><small>${esc(s.say)}</small></span></button>`;

  sec.innerHTML = `<div class="stk-head">
      <p class="kick"><i></i>The AI stack</p>
      <h2 class="disp">Ascend this <em>stack.</em></h2>
      <p class="stk-sub">We'd like you to climb it, one step at a time.</p>
    </div>
    <div class="stk-body">
      <div class="stk-tower">
        ${STEPS.slice().reverse().map((s, i) => block(s, 4 - i)).join("")}
        <button type="button" class="stk-rail" data-k="multi" data-n="6" aria-pressed="false">${svg("multi")}<span class="stk-t"><b>${RAIL.name}</b><small>${RAIL.say}</small></span></button>
      </div>
      <div class="stk-demo" aria-live="polite" hidden></div>
    </div>`;

  const demo = sec.querySelector(".stk-demo"), all = [...STEPS, RAIL];
  sec.addEventListener("click", e => {
    const b = e.target.closest("[data-k]"); if (!b) return;
    const s = all.find(x => x.k === b.dataset.k), on = b.getAttribute("aria-pressed") !== "true";
    sec.querySelectorAll("[data-k]").forEach(x => x.setAttribute("aria-pressed", String(x === b && on)));
    demo.hidden = !on; if (!on) return;
    demo.innerHTML = `<p class="stk-dk">${s.n < 6 ? `Step ${s.n} · ` : ""}${esc(s.was)}</p><ol>${s.demo.map((l, i) => `<li style="--i:${i}">${esc(l)}</li>`).join("")}</ol>`;
  });

  /* the tower builds up, block by block, the first time it is seen */
  const root = sec.closest(".sc");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { root.classList.add("stk-on"); io.disconnect(); } }), {threshold: .25});
    io.observe(root);
  } else root.classList.add("stk-on");

  /* every later section names the step it teaches: the session is one climb up this stack */
  const TAG = {instant: 2, warm: 2, whatif: 3, "school-1": 1, "school-2": 2, "school-3": 3, "school-4": 4, field: 3, team: 4, loop: 4, roadmap: 5,
    "f-sales": 3, "f-mkt": 3, "f-cash": 3, "f-schemes": 3, "f-people": 3, "f-monday": 3, bet: 4, blueprint: 5, desk: 3};
  const label = n => (n === 6 ? RAIL.name : `Step ${n} · ${all[n - 1].name}`);
  const tag = () => Object.entries(TAG).forEach(([id, n]) => { const s = document.querySelector(`[data-id="${id}"]`); if (!s || s.dataset.stk) return; s.dataset.stk = n;
    /* a grid container places items by area, so the tag goes into its first block instead */
    let box = s.querySelector(":scope > .in") || s.querySelector(".in") || s;
    if (/grid/.test(getComputedStyle(box).display) && box.firstElementChild) box = box.firstElementChild;
    box.insertAdjacentHTML("afterbegin", `<span class="stk-tag" role="note" aria-label="${label(n)}" data-l="${label(n)}"></span>`); });
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", tag) : tag();
})();
