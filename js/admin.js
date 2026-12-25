// Masterclass admin. Every write goes through the same host-key-checked database functions the presenter view uses.
(() => {
  const API = "https://lfdkqrnmvjxulmnsqgya.supabase.co/rest/v1/rpc/", PUB = "sb_publishable_KVtkiwr5xO2XTOZxhEq5ig_v3fu2G1P";
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  const human = k => String(k).replace(/[-_]+/g, " ").replace(/^./, c => c.toUpperCase());
  async function rpc(fn, body) {
    const r = await fetch(API + fn, {method: "POST", headers: {apikey: PUB, "Content-Type": "application/json"}, body: JSON.stringify(body || {})});
    const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { j = t; }
    if (!r.ok) { const err = new Error((j && j.message) || "HTTP " + r.status); err.code = j && j.code; err.status = r.status; throw err; }
    return j;
  }
  // the deck's 28 screens, in order (qa/v3/admin-test.mjs fails if this drifts from the live page)
  const SECS = [["cover", "Welcome"], ["stack", "Ascend the stack"], ["instant", "Try it now"], ["warm", "Warm-up"], ["why", "Why listen to us"], ["whatif", "What if"], ["lamb", "The honest deal"], ["school-1", "AI school 1 · How AI works"], ["school-2", "AI school 2 · Talk to it"], ["school-3", "AI school 3 · Beyond chat"], ["school-4", "AI school 4 · Agents"], ["field", "What works in the field"], ["team", "Hire agents, not people"], ["loop", "Why you still sign"], ["roadmap", "The whole company in 12 months"], ["f-sales", "01 · Sales automation"], ["f-mkt", "02 · Marketing automation"], ["f-cash", "03 · Finance and cash planning"], ["f-schemes", "04 · Grants and government schemes"], ["f-people", "05 · HR and your people"], ["f-monday", "06 · Management reporting"], ["bet", "Your one bet"], ["ask", "Open floor"], ["map", "What the room decided"], ["blueprint", "Your AI blueprint"], ["desk", "Your AI desk"], ["pledge", "The Bharat AI Pledge"], ["finale", "What one of us learns"], ["wall", "Every signature"]].map(([id, t]) => ({id, t}));
  const POLLS = {in: "Are you in?", bet: "Their one bet", warm: "Warm-up", first: "What to automate first", hours: "Hours a machine could do", want: "What AI should do first", value: "What they value most"};
  const SV = (window.GAVS_SURVEY || {polls: {}}).polls;
  Object.keys(SV).forEach(k => { POLLS[k] = POLLS[k] || SV[k].short; });
  const choiceName = (p, k) => { const o = SV[p] && SV[p].opts.find(x => x[0] === k); return o ? o[1] : human(k); };
  let KEY = sessionStorage.getItem("gavs-admin") || "", leads = null, leadsState = "", timer = 0;

  // gate: a harmless host call (hide question -1) says yes or no without changing anything
  const check = k => rpc("gavs_live_del_word", {p_key: k, p_id: -1}).then(() => true, e => { if (/not host/.test(e.message)) return false; throw e; });
  $("#gf").addEventListener("submit", async e => {
    e.preventDefault(); const k = $("#gk").value.trim().toUpperCase(); $("#gerr").textContent = "Checking…";
    try { if (!(await check(k))) { $("#gerr").textContent = "That key is not the host key."; return; } KEY = k; sessionStorage.setItem("gavs-admin", k); open(); }
    catch (err) { $("#gerr").textContent = "Can't reach the room right now. Check the connection and try again."; }
  });
  $("#out").addEventListener("click", () => { sessionStorage.removeItem("gavs-admin"); location.reload(); });
  // the site's light/dark switch (same key as the main site, so the choice follows the host)
  const thm = $("#themeb"), root = document.documentElement, syncT = () => { const l = root.classList.contains("light"); thm.setAttribute("aria-label", l ? "Switch to dark mode" : "Switch to light mode"); thm.setAttribute("aria-pressed", String(l)); };
  thm.addEventListener("click", () => { root.classList.toggle("light"); try { localStorage.setItem("pq-theme", root.classList.contains("light") ? "light" : "dark"); } catch (e) {} syncT(); }); syncT();

  async function open() {
    $("#gate").hidden = true; $("#app").hidden = false; $("#out").hidden = false; $("#gk").value = "";
    $("#present").href = "/?host=" + encodeURIComponent(KEY);
    tick(); clearInterval(timer); timer = setInterval(() => { if (!document.hidden) tick(); }, 5000);
  }

  async function tick() {
    let T;
    try { T = await rpc("gavs_live_tally"); $("#live").textContent = "Live"; $("#live").className = "ad-live on"; }
    catch (e) { $("#live").textContent = "Offline, retrying"; $("#live").className = "ad-live"; return; }
    const sec = SECS.find(s => s.id === T.section);
    $("#s-people").textContent = T.people; $("#s-pledged").textContent = T.pledged; $("#s-section").textContent = sec ? sec.t : (T.section || "–");
    if (T.started) { const m = Math.floor((new Date(T.now) - new Date(T.started)) / 60000); $("#s-clock").textContent = m < 90 ? `${m} of 90 min` : `${m} min (over by ${m - 90})`; } else $("#s-clock").textContent = "Not started";
    $("#secs").innerHTML = SECS.map((s, i) => `<button type="button" data-go="${esc(s.id)}" class="${s.id === T.section ? "on" : ""}"><small>${String(i + 1).padStart(2, "0")}</small>${esc(s.t)}</button>`).join("");
    const pollName = p => POLLS[p] || human(p);
    const polls = Object.keys(T.polls || {});
    $("#polls").innerHTML = polls.length ? polls.map(p => { const c = T.polls[p], tot = Object.values(c).reduce((a, b) => a + b, 0) || 1;
      return `<div class="ad-poll"><h3>${esc(pollName(p))} <small>${T.voters[p] || 0} answered</small></h3>${Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, n]) =>
        `<div class="ad-bar"><span>${esc(choiceName(p, k))}</span><i style="--w:${Math.round(100 * n / tot)}%"></i><b>${n}</b></div>`).join("")}</div>`; }).join("") : `<p class="ad-empty">No answers yet.</p>`;
    $("#qs").innerHTML = (T.ask || []).length ? T.ask.map(q => `<li><b>${q.up}</b><span>${esc(q.q)}</span><button type="button" data-hideq="${q.id}">Hide</button></li>`).join("") : `<li class="ad-empty">No questions yet.</li>`;
    if (!$("#resets .armed")) $("#resets").innerHTML = polls.map(p => `<button type="button" class="ad-danger" data-reset="${esc(p)}">Clear “${esc(pollName(p))}” votes</button>`).join("") || `<p class="ad-empty">Nothing to clear.</p>`;
    try { const W = await rpc("gavs_live_pledge_wall"); $("#wall").innerHTML = W.list.length ? W.list.map(p => `<span>${esc(p.name)}<small>${esc(p.fn || "")}</small><button type="button" data-hidep="${p.id}" aria-label="Hide ${esc(p.name)}">×</button></span>`).join("") : `<p class="ad-empty">No pledges yet.</p>`; } catch (e) {}
    loadLeads();
  }

  async function loadLeads() {
    try { leads = await rpc("gavs_live_admin", {p_key: KEY}); leadsState = "ok"; }
    catch (e) { leadsState = e.status === 404 || e.code === "PGRST202" ? "missing" : "error"; }
    paintLeads();
  }
  function paintLeads() {
    const box = $("#leads"); $("#csv").disabled = leadsState !== "ok";
    if (leadsState === "missing") { box.innerHTML = `<p class="ad-empty">The leads list needs one database approval (a read-only function that only the host key can open). Until then, run the leads query in Supabase.</p>`; return; }
    if (leadsState !== "ok") { box.innerHTML = `<p class="ad-empty">Couldn't load leads. Retrying.</p>`; return; }
    const q = $("#lq").value.trim().toLowerCase();
    const rows = leads.leads.filter(l => !q || [l.name, l.business, l.email, l.phone].join(" ").toLowerCase().includes(q));
    box.innerHTML = `<p class="ad-hint">${leads.leads.length} leads${q ? `, ${rows.length} matching` : ""} · ${leads.notes.length} notes from people who did not pledge</p>` + (rows.length ? `<div class="ad-tw"><table><thead><tr><th>When</th><th>Name</th><th>Business</th><th>Email</th><th>Phone</th><th>Job</th><th>Bet</th><th>Their words</th></tr></thead><tbody>${rows.map(l =>
      `<tr class="${l.hidden ? "hid" : ""}"><td>${esc(new Date(l.at).toLocaleString("en-IN", {day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"}))}</td><td>${esc(l.name)}</td><td>${esc(l.business)}</td><td>${l.email ? `<a href="mailto:${esc(l.email)}">${esc(l.email)}</a>` : ""}</td><td>${esc(l.phone)}</td><td>${esc(human(l.fn || ""))}</td><td>${esc(human(l.bet || ""))}</td><td>${esc(l.note)}</td></tr>`).join("")}</tbody></table></div>` : `<p class="ad-empty">No leads${q ? " match" : " yet"}.</p>`);
  }
  $("#lq").addEventListener("input", paintLeads);
  $("#csv").addEventListener("click", () => {
    const cols = ["at", "name", "business", "email", "phone", "fn", "line", "news", "bet", "want", "value", "alloc", "sector", "team", "stage", "govt", "work", "note", "hidden"];
    const POLL = {bet: "bet", want: "want", value: "value", alloc: "p-alloc", sector: "p-sector", team: "p-team", stage: "p-stage", govt: "p-govt", work: "p-work"};
    const val = (l, c) => (POLL[c] && l[c] ? String(l[c]).split(",").map(k => choiceName(POLL[c], k)).join(" + ") : l[c]); // answers as words, not ids
    const cell = v => { let s = String(v == null ? "" : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }; // ' stops spreadsheet formulas
    const csv = [cols.join(",")].concat(leads.leads.map(l => cols.map(c => cell(val(l, c))).join(","))).join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + csv], {type: "text/csv"})); a.download = "gavs-leads.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });

  const armed = new WeakMap();
  document.addEventListener("click", async e => {
    const b = e.target.closest("button"); if (!b || !KEY) return;
    const run = async (fn, body) => { b.disabled = true; try { await rpc(fn, Object.assign({p_key: KEY}, body)); } catch (err) { $("#live").textContent = "That did not work: " + err.message; } b.disabled = false; tick(); };
    if (b.dataset.go) run("gavs_live_host", {p_section: b.dataset.go, p_start: false});
    else if (b.id === "start") { const T = await rpc("gavs_live_tally").catch(() => ({})); run("gavs_live_host", {p_section: T.section || "cover", p_start: true}); }
    else if (b.dataset.hideq) run("gavs_live_del_word", {p_id: +b.dataset.hideq});
    else if (b.dataset.hidep) run("gavs_live_pledge_hide", {p_id: +b.dataset.hidep});
    else if (b.dataset.reset) {
      if (!armed.get(b)) { armed.set(b, b.textContent); b.textContent = "Tap again to confirm"; b.classList.add("armed"); setTimeout(() => { if (b.isConnected && armed.get(b)) { b.textContent = armed.get(b); b.classList.remove("armed"); armed.delete(b); } }, 3000); return; }
      armed.delete(b); b.classList.remove("armed");
      if (b.dataset.reset === "every") { b.textContent = "Erase every answer and question"; const T = await rpc("gavs_live_tally").catch(() => null); if (!T) { $("#live").textContent = "That did not work: can't reach the room"; return; } for (const p of Object.keys(T.polls || {}).filter(p => !/^f-/.test(p)).concat("ask")) await run("gavs_live_reset", {p_what: p}); return; } // never 'all': it would wipe the Funding room (f- polls) too
      run("gavs_live_reset", {p_what: b.dataset.reset});
    }
  });

  if (KEY) check(KEY).then(ok => ok ? open() : sessionStorage.removeItem("gavs-admin"), () => open());
})();
