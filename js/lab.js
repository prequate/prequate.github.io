/* "Make yours": a report that rewrites itself as you answer. Runs only on this phone; nothing is stored or sent.
   Funding: the real engine (js/db.js, js/engine.js). AI: the real cost rules (js/lab-data.js, cut from js/blueprint.js by the page builder). Shared by both sites. */
(() => {
  const root = document.querySelector("[data-lab]"); if (!root) return;
  const kind = root.dataset.lab, $ = (s, r = root) => r.querySelector(s), $$ = (s, r = root) => [...r.querySelectorAll(s)], calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";"), LK = '<p class="lk"><b>GAVS</b><i>×</i><img src="/img/pq.svg" alt="Prequate"></p>';
  const A = kind === "fund" ? {name: "", biz: "", state: "KA", sector: "auto", turnover: "t3", days: "d90", collateral: "machinery"} : {name: "", biz: "", rev: "₹10 to ₹50 crore", heads: ["cold", "content", "pay"]};
  const book = $(".bk"), nav = $(".bk-nav"); let cur = 0, PAGES = [];

  const need = {fund: ["/js/db.js", "/js/engine.js"], ai: ["/js/lab-data.js"]}[kind];
  const load = () => need.reduce((p, src) => p.then(() => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); })), Promise.resolve()).then(start).catch(() => root.classList.add("is-off"));
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); load(); } }, {rootMargin: "900px"}).observe(root);

  const chips = (key, opts, multi) => { const box = $(`[data-chips="${key}"]`);
    box.innerHTML = opts.map(([v, t]) => `<button type="button" data-v="${esc(v)}" aria-pressed="false">${esc(t)}</button>`).join("");
    const paint = () => $$("button", box).forEach(b => b.setAttribute("aria-pressed", String(multi ? A[key].includes(b.dataset.v) : A[key] === b.dataset.v))); paint();
    box.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const v = b.dataset.v;
      if (!multi) A[key] = v; else if (!A[key].includes(v)) A[key] = [...A[key], v].slice(-3); // always exactly three: a new one replaces the oldest
      paint(); draw(+box.dataset.page); }); };
  const picks = (key, opts) => { const s = $(`[data-pick="${key}"]`); s.innerHTML = opts.map(o => `<option value="${esc(o.v)}">${esc(o.t)}</option>`).join(""); s.value = A[key]; s.addEventListener("change", () => { A[key] = s.value; draw(+s.dataset.page); }); };

  function start() {
    if (kind === "fund") { const Q = k => FUND_ENGINE.QUESTIONS.find(q => q.key === k).opts; ["state", "sector", "turnover"].forEach(k => picks(k, Q(k).filter(o => o.v !== "other"))); ["days", "collateral"].forEach(k => chips(k, Q(k).map(o => [o.v, o.t]))); }
    else { chips("rev", GAVS_LAB.REV.map(r => [r, r])); if (!A.heads.every(h => GAVS_LAB.KB.some(k => k.id === h))) A.heads = GAVS_LAB.KB.slice(0, 3).map(k => k.id); chips("heads", GAVS_LAB.KB.map(k => [k.id, k.t]), true); }
    $$("[data-text]").forEach(i => i.addEventListener("input", () => { A[i.dataset.text] = i.value.trim().slice(0, 40); draw(0); }));
    root.classList.add("is-on"); draw(0);
  }
  const cover = () => { const n = A.name || "Your name", z = Math.min(15, 150 / Math.max(...n.split(/\s+/).map(w => w.length), 6));
    return `<div class="pp cover">${LK}<div class="hero-art" aria-hidden="true">${kind === "fund" ? '<img class="poly" src="/img/bp/poly.webp" alt=""><img class="rup" src="/img/bp/rupee.webp" alt="">' : '<span class="ball"><span>Your<br>AI plan</span></span>'}</div><h3 style="font-size:${z.toFixed(1)}cqw">${esc(n)}</h3><p class="biz">${esc(A.biz || "Your business")}</p><p class="what">${kind === "fund" ? "Funding report" : "Your AI plan"}, 27 December 2026</p></div>`; };
  const steps = (xs, max) => `<div class="steps" style="--n:${xs.length}">${xs.map(x => `<div class="${x.v == null ? "wait" : ""}" style="--h:${x.v == null ? .5 : Math.max(.16, x.v / max).toFixed(3)}"><b>${x.big}</b><span>${esc(x.t)}</span></div>`).join("")}</div>`;
  const locked = (h, xs) => `<div class="pp dark lockd">${LK}<h3>${h}</h3><ul>${xs.map(x => `<li>${x}</li>`).join("")}</ul><p class="big">Attend the session to unlock</p><p class="when">${esc(root.dataset.when)}</p></div>`;

  function fund() {
    const E = FUND_ENGINE, p = {path: "run", state: A.state, sector: A.sector, turnover: A.turnover, days: A.days, collateral: A.collateral}, r = E.rankAll(p, FUND_DB), by = {}; r.forEach(x => { by[x.entry.kind] = (by[x.entry.kind] || 0) + 1; });
    const top = Math.max(1, ...Object.values(by)), D = E.score(p).dims, sure = D.filter(d => d.score != null), low = sure.slice().sort((a, b) => a.score / a.max - b.score / b.max)[0], st = E.STATES.find(s => s.v === A.state);
    return [["Cover", cover()],
      ["Money that fits", `<div class="pp paper">${LK}<h3>Money that fits you</h3><p class="num" data-to="${r.length}">${r.length}</p><p class="sub">grants, loans, guarantees and funds open to a business like yours in ${esc(st ? st.t : "your state")}</p><ul class="bars">${E.KINDS.map(k => `<li style="--w:${((by[k.kind] || 0) / top).toFixed(3)}"><b>${by[k.kind] || 0}</b><span>${esc(k.label)}</span><small>${esc(k.line)}</small></li>`).join("")}</ul></div>`],
      ["How a lender reads you", `<div class="pp dark">${LK}<h3>How a lender reads you</h3><p class="sub">Fix first: ${esc(low.label.toLowerCase())}. ${esc(low.text)}</p>${steps(D.map(d => ({v: d.score == null ? null : d.score / d.max, big: d.score == null ? "?" : Math.round(d.score / d.max * 100) + "%", t: d.label})), 1)}</div>`],
      ["The rest", locked("The full report runs 10 to 14 pages", ["The ask, on one page", "A plan worked back from the day you need the money", "Your next thirteen weeks", "Where applications go wrong"])]];
  }
  function ai() {
    const G = GAVS_LAB, T = A.heads.map(h => G.KB.find(k => k.id === h)), C = T.map(p => G.cost(p, {rev: A.rev})), rs = C.reduce((a, c) => a + c.rupees, 0), hy = C.reduce((a, c) => a + c.hy, 0), top = Math.max(...C.map(c => c.rupees)), ag = [...new Set(T.flatMap(p => p.ag))].slice(0, 4).map(a => G.AG[a]);
    return [["Cover", cover()],
      ["What it costs you", `<div class="pp dark">${LK}<h3>What three problems cost you</h3><p class="num">${G.inr(rs)}</p><p class="sub">and ${hy.toLocaleString("en-IN")} hours a year. An estimate from your answers.</p>${steps(T.map((p, i) => ({v: C[i].rupees, big: G.inr(C[i].rupees), t: p.t})), top)}</div>`],
      ["Your AI team", `<div class="pp paper">${LK}<h3>Your AI team</h3><ul class="crew">${ag.map(a => `<li><b>${esc(a[0])}</b><span>${esc(a[1])}</span><small>Never: ${esc(a[3].charAt(0).toLowerCase() + a[3].slice(1))}</small></li>`).join("")}</ul></div>`],
      ["Your 90 days", `<div class="pp paper">${LK}<h3>Your next 90 days</h3><ol class="rise">${[["30", "Prove it on one problem", T[0].road[0]], ["60", "Add the second", T[1].road[0]], ["90", "Run, measure, widen", T[0].road[2]]].map(d => `<li><h4>${d[1]}</h4><p>${esc(d[2])}</p><b>${d[0]}</b></li>`).join("")}</ol></div>`],
      ["The rest", locked("The full plan is yours in the session", ["Three small steps for each fix", "The prompts that do the work", "Five rules to stay safe", "A PDF in your name"])]];
  }
  function draw(to) {
    PAGES = kind === "fund" ? fund() : ai();
    if (book.children.length !== PAGES.length) { book.innerHTML = PAGES.map(() => '<article class="pg"></article>').join(""); nav.innerHTML = PAGES.map(([t], i) => `<button type="button" data-go="${i}">${t}</button>`).join(""); }
    [...book.children].forEach((el, i) => { if (el._h !== PAGES[i][1]) { el._h = PAGES[i][1]; el.innerHTML = PAGES[i][1]; } });
    go(to == null ? cur : to);
  }
  function go(n) {
    const was = cur; cur = Math.max(0, Math.min(PAGES.length - 1, n));
    [...book.children].forEach((el, i) => { el.style.zIndex = i < cur ? i : 20 - i; el.style.setProperty("--d", Math.max(0, i - cur)); el.classList.toggle("off", i < cur); el.classList.toggle("now", i === cur); el.inert = i !== cur; });
    [...nav.children].forEach((b, i) => b.setAttribute("aria-current", i === cur ? "page" : "false")); $("[data-back]").disabled = !cur; $("[data-next]").disabled = cur === PAGES.length - 1;
    if (was !== cur) count();
  }
  function count() { const e = $(".now [data-to]"); if (!e || calm) return; const to = +e.dataset.to, t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / 700); e.textContent = Math.round(to * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(f); })(t0); }
  root.addEventListener("click", e => { const b = e.target.closest("[data-go],[data-next],[data-back]"); if (b) go(b.dataset.go != null ? +b.dataset.go : cur + ("next" in b.dataset ? 1 : -1)); else if (e.target.closest(".pg.now")) go(cur + 1); });
  let sx = null; book.addEventListener("pointerdown", e => { sx = e.clientX; }); book.addEventListener("pointerup", e => { const d = e.clientX - sx; if (d > 40) { go(cur - 1); e.preventDefault(); book.addEventListener("click", x => x.stopPropagation(), {capture: true, once: true}); } });
  if (!calm && matchMedia("(hover:hover)").matches) root.addEventListener("pointermove", e => { const b = book.getBoundingClientRect(); book.style.setProperty("--ry", ((e.clientX - b.left - b.width / 2) / innerWidth * 16).toFixed(2) + "deg"); book.style.setProperty("--rx", (-(e.clientY - b.top - b.height / 2) / innerHeight * 9).toFixed(2) + "deg"); }, {passive: true});
})();
