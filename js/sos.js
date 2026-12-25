/* Prequate SOS: one-to-one paid guidance from Prequate. The answers unlock the route (owner, 8 Dec 2026): Rs 5 crore+
   turnover, a named need and within 12 months gets the direct line (book a call, email); everyone else gets Prequate's
   LinkedIn page, worded as a next step, never "not for you". Answers (turnover band, need, when, own words) are kept on the phone, added to the private lead line
   of the room's pledge row, and drafted into the email, LinkedIn note and booking note to Prequate.
   Fills every [data-sos] element. Shared by the AI and funding sites: keep both copies byte-identical. */
(() => {
  const CAL = "https://calendar.google.com/calendar/u/0/appointments/schedules/AcZssZ0CJrlqPeMBl3UIy8LkAAvqv-vBqpY4905yEqco963YCrQIFOmUYsCTNxlyTNLmj1xMhvGToNlp";
  const MAIL = "tanmay@prequate.one", LI = "https://www.linkedin.com/in/tanmayaroraaa/", PAGE = "https://www.linkedin.com/company/prequate/", KEY = "pq-sos";
  const D = document;
  const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[c]);

  const Q = [
    {k: "rev", q: "Yearly turnover", o: [["pre", "Pre-revenue"], ["u1", "Under ₹1 crore"], ["1-5", "₹1 to 5 crore"], ["5-25", "₹5 to 25 crore"],
      ["25-100", "₹25 to 100 crore"], ["100-500", "₹100 to 500 crore"], ["500+", "₹500 crore or more"]]},
    {k: "need", q: "A live need", o: [["equity", "Raise equity"], ["debt", "Loan or working capital"], ["grant", "Grants and schemes"],
      ["ai", "Put AI to work"], ["ma", "Buy or sell a business"], ["growth", "Growth or a turnaround"], ["other", "Something else"]], own: "In your own words (optional)"},
    {k: "when", q: "When", o: [["week", "This week"], ["month", "This month"], ["3m", "In 3 months"], ["12m", "In 12 months"], ["later", "Later"]]}];
  const label = (k, v) => { const q = Q.find(x => x.k === k), o = q && q.o.find(x => x[0] === v); return o ? o[1] : ""; };
  const BIG = new Set(["5-25", "25-100", "100-500", "500+"]), SOON = new Set(["week", "month", "3m", "12m"]);

  function prefill() {
    const s = get(KEY) || {}, a = Object.assign({}, s.a || {});
    const f = get("fund-profile"), l = get("gavs-pledge");
    if (!a.rev && f && f.turnover_cr != null) { const c = +f.turnover_cr; a.rev = c >= 500 ? "500+" : c >= 100 ? "100-500" : c >= 25 ? "25-100" : c >= 5 ? "5-25" : c >= 1 ? "1-5" : c > 0 ? "u1" : "pre"; }
    if (!a.rev && l && l.rev) { const r = l.rev; a.rev = /Under/i.test(r) ? "u1" : /250/.test(r) ? "100-500" : /50-250/.test(r) ? "25-100" : /10-50/.test(r) ? "5-25" : a.rev; }
    return a;
  }
  const done = a => !!(a.rev && a.need && a.when);
  /* unlocks the direct line, and flags the lead line "SOS!" for Prequate */
  const priority = a => BIG.has(a.rev) && a.need !== "other" && SOON.has(a.when);

  function lead() {
    const fd = get("fund-delegate") || {}, fo = get("fund-onboard") || {}, fp = get("fund-profile") || {}, g = get("gavs-pledge") || {};
    return {name: fd.name || fo.name || g.name || "", business: fo.business || fp.business || g.business || "", email: fd.email || fo.email || g.email || "",
      phone: fd.phone || fo.phone || g.phone || "", stage: fo.stage || fp.stage || "", state: fp.state || "", sector: fp.sector || g.industry || "", fn: g.fn || ""};
  }
  const ctxOf = el => (el && el.getAttribute("data-sos")) || "ai";
  function draft(a, ctx) {
    const L = lead(), topic = ctx === "funding" ? "funding" : "AI", rows = [
      ["Name", L.name], ["Business", L.business], ["Email", L.email], ["Phone", L.phone], ["Stage", L.stage], ["State", L.state], ["Sector", L.sector],
      ["Yearly turnover", label("rev", a.rev)], ["What I need", label("need", a.need)], ["When", label("when", a.when)], ["In my words", a.own]].filter(r => r[1]);
    return `Hello Prequate,\n\nI was at Prequate's ${topic} masterclass and would like Prequate in my corner.\n\n${rows.map(r => `${r[0]}: ${r[1]}`).join("\n")}\n\nCould we find a time to talk?\n\nThanks${L.name ? ",\n" + L.name.split(/\s+/)[0] : ""}`;
  }
  const short = (a, ctx) => { const L = lead(); return `Hello Prequate, I was at Prequate's ${ctx === "funding" ? "funding" : "AI"} masterclass. ${[L.business, label("rev", a.rev), label("need", a.need), label("when", a.when)].filter(Boolean).join(", ")}.${a.own ? " " + a.own : ""} Could we talk?${L.name ? " " + L.name : ""}`.slice(0, 290); };
  const line = () => { const s = get(KEY); if (!s || !s.a || !done(s.a)) return ""; const a = s.a;
    return `SOS${priority(a) ? "!" : ""} ${a.rev}/${a.need}/${a.when}${a.own ? " " + a.own.replace(/\s+/g, " ") : ""}`.slice(0, 90); };

  // the room's pledge row carries the private lead line; reuse each site's own writer where it has one
  function collect() {
    try {
      if (window.FUND_GATE && FUND_GATE.sync && FUND_GATE.signed && FUND_GATE.signed()) { FUND_GATE.sync().catch(() => {}); return; }
      const R = window.GAVS_RT, g = get("gavs-pledge");
      if (R && R.rpc && g && g.name && g.email && g.phone) {
        const fn = String(g.fn || "").toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "").slice(0, 24);
        R.rpc("gavs_live_pledge", {p_voter: R.me, p_name: g.name, p_business: g.business || "", p_email: g.email, p_phone: g.phone, p_fn: fn,
          p_line: [line(), g.line || ""].filter(Boolean).join(" | ").slice(0, 160), p_news: g.news === true}).catch(() => {});
      }
    } catch (e) {}
  }

  function paint(el) {
    const a = prefill(), ctx = ctxOf(el), ok = done(a), d = ok ? draft(a, ctx) : "";
    const subj = encodeURIComponent(`Prequate SOS, ${ctx === "funding" ? "funding" : "AI"}${lead().business ? ", " + lead().business : ""}`);
    const qs = Q.map(q => `<div class="sos-q" role="radiogroup" aria-label="${esc(q.q)}"><span class="sos-ql">${esc(q.q)}</span><div class="sos-os">${q.o.map(([val, t]) =>
      `<button type="button" class="sos-o" role="radio" aria-checked="${a[q.k] === val}" data-k="${q.k}" data-v="${val}">${esc(t)}</button>`).join("")}</div>${q.own ?
      `<label class="sos-own"><span class="vh">${esc(q.own)}</span><input type="text" maxlength="120" data-sos-own placeholder="${esc(q.own)}" value="${esc(a.own || "")}" autocomplete="off"></label>` : ""}</div>`).join("");
    const page = `<div class="sos-open" role="status">
        <p class="sos-ok"><i aria-hidden="true"></i>Your answers are with Prequate. Stay close on LinkedIn.</p>
        <div class="sos-acts">
          <a class="sos-a sos-pg" href="${PAGE}" target="_blank" rel="noopener noreferrer"><b>Follow Prequate on LinkedIn</b><span>New tools, funding windows and open sessions</span></a>
        </div>
        <p class="sos-fine">One-to-one calls open for businesses with ₹5 crore+ turnover and a need in the next 12 months. Change an answer above if that is you.</p></div>`;
    const open = `<div class="sos-open" role="status">
        <p class="sos-ok"><i aria-hidden="true"></i>Your note to Prequate is written. Send it the way you like.</p>
        <div class="sos-acts">
          <a class="sos-a sos-cal" href="${CAL}" target="_blank" rel="noopener noreferrer" data-copy-note><b>Book a call</b><span>Your note is copied for the booking form</span></a>
          <a class="sos-a" href="mailto:${MAIL}?subject=${subj}&amp;body=${encodeURIComponent(d)}"><b>Email Prequate</b><span>Opens with your note written</span></a>
          <a class="sos-a" href="${LI}" target="_blank" rel="noopener noreferrer" data-copy-note data-short><b>LinkedIn</b><span>Note copied: paste it in a message or a connect note</span></a>
        </div>
        <details class="sos-draft"><summary>See your note</summary><pre>${esc(d)}</pre></details>
        <p class="sos-fine">Paid guidance and paid partnerships only. Scope and fees are agreed before any work starts.</p></div>`;
    el.innerHTML = `<div class="sos-card">
      <div class="sos-hd"><span class="sos-badge">SOS</span><div><p class="sos-k">Prequate SOS, by invitation</p>
      <h3 class="sos-h">Want Prequate in your corner?</h3></div></div>
      <p class="sos-sub">One-to-one paid guidance on ${ctxOf(el) === "funding" ? "your raise: the right capital, the right terms, no sharks" : "putting AI to work across your business"}. Three taps and Prequate gets your note.</p>
      <div class="sos-qs">${qs}</div>${ok ? (priority(a) ? open : page) : ""}</div>`;
  }

  function paintAll() { D.querySelectorAll("[data-sos]").forEach(paint); }
  function save(patch) { const s = get(KEY) || {}; const was = done(s.a || {}); s.a = Object.assign(prefill(), patch); s.at = Date.now(); s.q = priority(s.a); put(KEY, s);
    dispatchEvent(new CustomEvent("pq:sos", {detail: {a: s.a, line: line()}})); if (done(s.a)) collect(); return !was && done(s.a); }
  async function copy(t) { try { await navigator.clipboard.writeText(t); return true; } catch (e) { return false; } }
  D.addEventListener("click", e => {
    const t = e.target.closest && e.target.closest(".sos-o, [data-copy-note]"); if (!t) return;
    if (t.matches("[data-copy-note]")) { const s = get(KEY) || {}, card = t.closest("[data-sos]"); copy(t.hasAttribute("data-short") ? short(s.a || {}, ctxOf(card)) : draft(s.a || {}, ctxOf(card))); return; }
    const opened = save({[t.dataset.k]: t.dataset.v}); paintAll();
    if (opened) { const c = D.querySelector(".sos-open .sos-a"); if (c) c.focus({preventScroll: true}); }
    else { const b = D.querySelector(`.sos-o[data-k="${t.dataset.k}"][data-v="${t.dataset.v}"]`); if (b) b.focus({preventScroll: true}); }
  });
  let ot = 0;
  D.addEventListener("input", e => { const i = e.target.closest && e.target.closest("[data-sos-own]"); if (!i) return; clearTimeout(ot);
    const v = i.value.replace(/\s+/g, " ").slice(0, 120); ot = setTimeout(() => { save({own: v.trim()}); D.querySelectorAll("[data-sos-own]").forEach(x => { if (x !== i) x.value = v; });
      D.querySelectorAll("[data-sos]").forEach(el => { const s = get(KEY) || {}, pre = el.querySelector(".sos-draft pre"), m = el.querySelector('.sos-a[href^="mailto:"]');
        if (pre) pre.textContent = draft(s.a, ctxOf(el)); if (m) m.href = m.href.replace(/body=.*$/, "body=" + encodeURIComponent(draft(s.a, ctxOf(el)))); }); }, 400); });
  addEventListener("gavs:lead", paintAll); addEventListener("fund:profile", paintAll); addEventListener("fund:onboard", paintAll);
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", paintAll); else paintAll();
  window.PQSOS = {paint: paintAll, prefill, line, draft, done};
})();
