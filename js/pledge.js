/* The Bharat AI Pledge: adapted from the IIGF feedback board. A short form; every pledge adds one transistor
   to Bharat's chip (js/chip.js). Only name, function and line are public; email and phone stay with Prequate. */
(() => {
  const R = window.GAVS_RT, C = window.GAVS, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const {rpc, store, me, esc, toast} = R, HOST = R.HOST, sec = $('[data-id="pledge"]'), PACK = (window.PQ && PQ.PACK) || {};
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PLEDGE = "I'll put AI to work in my business within 7 days."; // the same words the entry gate signs (js/gate.js)
  if (HOST) sec.classList.add("host");

  sec.querySelector(".in").innerHTML = `
    <div class="fbhead"><div><p class="kick" id="pgkick"><i></i>Your turn · 60 seconds</p><h2 class="disp">The Bharat AI <em>Pledge</em></h2></div>
      <div class="fbstat" aria-live="polite"><b id="pgn">0</b><small id="pgnw">pledges on Bharat's chip</small></div></div>
    <div class="fbgrid">
      <form class="rcpt fbform" id="pgform" novalidate autocomplete="on">
        <div class="rh"><b>Prequate × GAVS 2026</b><span>The Bharat AI Pledge</span></div>
        <div class="fbhostq"><div class="jq"><img src="/img/qr-join.svg" alt="QR code"></div><p class="big">Scan to take the pledge</p><p class="sm">Your transistor joins Bharat's chip, and your phone unlocks the Library and the AI Asset Pack.</p></div>
        <p class="pgtext">“${PLEDGE}”</p>
        <div class="fbf">
          <label><span class="lt">Your name, as you'd sign it <em>*</em></span><input id="pgname" maxlength="60" autocomplete="name" required><span class="er">Add your name.</span></label>
          <p class="fbsig" id="pgsig" aria-hidden="true"></p>
          <label><span class="lt">Your business</span><input id="pgbiz" maxlength="80" autocomplete="organization"><span class="er">Keep it under 80 characters, without &lt; or &gt;.</span></label>
          <div class="fbf2">
            <label><span class="lt">WhatsApp number <em>*</em></span><input id="pgphone" type="tel" inputmode="tel" autocomplete="tel" maxlength="24" placeholder="+91" required><span class="er">Add a number with at least 8 digits.</span></label>
            <label><span class="lt">Email <em>*</em></span><input id="pgemail" type="email" inputmode="email" autocomplete="email" maxlength="120" required><span class="er">Check your email.</span></label>
          </div>
          <label><span class="lt">I'll start with</span><select id="pgfn"><option value="">Pick one</option>${C.FUNCS.map(f => `<option value="${f.id}">${esc(f.t)}</option>`).join("")}</select><span class="er"></span></label>
          <label><span class="lt">One line for the chip</span><input id="pgline" maxlength="160" placeholder="The first thing AI will do in my business"><span class="er">Keep it under 160 characters, without &lt; or &gt;.</span></label>
          <div class="fbopt"><label><input type="checkbox" id="pgnews">Optional: send me Prequate's newsletter and early access to state-of-the-art AI tools. Sent by Prequate Advisory to this email. Not needed for anything else on this site. Unsubscribe any time, from any email or by writing to tanmay@prequate.one.</label></div>
          <p class="fbpriv">Only your name, your function and your line appear, and only when someone taps Bharat's chip. Your number and email stay with Prequate Advisory.</p>
          <button class="fbgo" type="submit" id="pggo"><i></i><span>Sign the pledge</span></button>
          <p class="fbmsg" id="pgmsg" role="alert"></p>
        </div>
        <div class="fbdone"><p class="pgok">You're on Bharat's chip.</p><p class="fbsig" id="pgsig2"></p><p id="pgwhere"></p>
          <div class="pbtns col"><a class="pbtn main" href="/library">Open the Tools &amp; Prompts Library</a><a class="pbtn" href="${esc(PACK.fullZip || "/library")}" download>Download the AI Asset Pack</a><button type="button" class="pbtn" id="pgshare">Invite a friend on WhatsApp</button></div>
          <button type="button" id="pgedit">Edit my pledge</button></div>
      </form>
      <div class="pgchip" id="pgchip"></div>
    </div>`;

  const form = $("#pgform"), saved = store("gavs-pledge");
  $("#pgname").addEventListener("input", () => { $("#pgsig").textContent = $("#pgname").value.trim(); });
  const fill = d => { $("#pgname").value = d.name || ""; $("#pgbiz").value = d.business || ""; $("#pgphone").value = d.phone || ""; $("#pgemail").value = d.email || ""; $("#pgfn").value = d.fn || ""; $("#pgline").value = d.line || ""; $("#pgnews").checked = !!d.news; $("#pgsig").textContent = d.name || ""; };
  const signedUI = () => { sec.dataset.do = "Your pledge is on the chip. Open your toolkit."; $("#pgkick").lastChild.textContent = "Signed · your toolkit is open"; };
  const setN = n => { $("#pgn").textContent = n.toLocaleString("en-IN"); $("#pgnw").textContent = `${n === 1 ? "pledge" : "pledges"} on Bharat's chip`; };
  const showDone = d => { signedUI(); form.classList.add("sent"); $("#pgsig2").textContent = d.name; $("#pgwhere").textContent = d.pending ? "Saved on this phone. Your transistor joins the chip as soon as the room connects. Tool 7, the whole AI Asset Pack, is already unlocked." : d.dot ? `Transistor number ${d.dot}. Tool 7 is unlocked: the whole AI Asset Pack.` : "Tool 7 is unlocked: the whole AI Asset Pack."; };
  if (saved) { fill(saved); showDone(saved); }
  $("#pgedit").onclick = () => { form.classList.remove("sent"); $("#pgname").focus({preventScroll: true}); };
  $("#pgshare").onclick = () => window.open("https://wa.me/?text=" + encodeURIComponent(`I just took the Bharat AI Pledge at the GAVS 2026 AI masterclass by Prequate. Free AI tools and prompts for your business: ${location.origin}`), "_blank", "noopener");
  form.addEventListener("input", e => { const l = e.target.closest("label"); if (l) l.classList.remove("bad"); });
  const emailOk = v => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(v), phoneOk = v => /^[0-9 +()-]+$/.test(v) && v.replace(/\D/g, "").length >= 8, clean = v => !/[<>{}\\]/.test(v);
  let sending = false;
  const send = d => rpc("gavs_live_pledge", {p_voter: me, p_name: d.name, p_business: d.business, p_email: d.email, p_phone: d.phone, p_fn: d.fn, p_line: d.line, p_news: d.news});
  form.addEventListener("submit", e => {
    e.preventDefault(); if (sending) return;
    const d = {name: $("#pgname").value.trim().replace(/\s+/g, " "), business: $("#pgbiz").value.trim(), phone: $("#pgphone").value.trim(), email: $("#pgemail").value.trim(), fn: $("#pgfn").value, line: $("#pgline").value.trim().replace(/\s+/g, " "), news: $("#pgnews").checked};
    const checks = [["#pgname", d.name.length >= 2 && clean(d.name)], ["#pgbiz", d.business.length <= 80 && clean(d.business)], ["#pgphone", phoneOk(d.phone)], ["#pgemail", emailOk(d.email)], ["#pgline", d.line.length <= 160 && clean(d.line)]];
    let first = null; checks.forEach(([s, ok]) => { $(s).closest("label").classList.toggle("bad", !ok); if (!ok && !first) first = $(s); });
    if (first) { first.focus(); return; }
    sending = true; $("#pggo").disabled = true; $("#pggo span").textContent = "Signing…";
    send(d).then(id => { d.id = id; d.pending = false; done(d); pull(); })
      .catch(err => { const m = (err && err.message) || "";
        if (/email|phone|name|business|line/.test(m)) { $("#pgmsg").textContent = /email/.test(m) ? "Check your email address." : /phone/.test(m) ? "Check your number." : "Check your entries."; return; }
        d.pending = true; done(d); })  // no room connection: keep it on this phone, unlock anyway, retry on the next visit
      .finally(() => { sending = false; $("#pggo").disabled = false; $("#pggo span").textContent = "Sign the pledge"; });
  });
  function done(d) { store("gavs-pledge", d); showDone(d); R.paintGifts(); burst(); toast("Pledged. Tool 7 unlocked: the whole AI Asset Pack.");
    window.dispatchEvent(new CustomEvent("gavs:lead", {detail: d})); }  // contract (tasks/plan-v4.md): both chips add this signer's transistor
  if (saved && saved.pending) send(saved).then(id => { saved.id = id; saved.pending = false; store("gavs-pledge", saved); showDone(saved); pull(); }).catch(() => {});

  function burst() {
    if (calm) return; const r = $("#pggo").getBoundingClientRect(), w = document.createElement("div"); w.className = "fbburst"; w.style.left = (r.left + r.width / 2) + "px"; w.style.top = (r.top + r.height / 2) + "px";
    for (let i = 0; i < 22; i++) { const p = document.createElement("i"), a = Math.random() * Math.PI * 2, dist = 70 + Math.random() * 120;
      p.style.background = i % 3 ? "#FF6900" : "#F7F3EE"; p.style.setProperty("--dx", (Math.cos(a) * dist).toFixed(1) + "px"); p.style.setProperty("--dy", (Math.sin(a) * dist).toFixed(1) + "px"); p.style.setProperty("--r", (a * 57.3 + 90).toFixed(0) + "deg"); w.appendChild(p); }
    document.body.appendChild(w); setTimeout(() => w.remove(), 1300);
  }

  // ---- Bharat's chip: js/chip.js loads after this file, so the chip is made on first use ----
  let ch = null;
  const chip = () => ch || (ch = window.GAVS_CHIP ? window.GAVS_CHIP($("#pgchip")) : null);
  function draw(d) { const c = chip(); if (c) { c.feed(d); setN(c.n); } } // one count story: the header shows the chip's own number
  // names live only in the chip's own panel (js/chip.js: tap the chip); the host can hide a name from there
  document.addEventListener("click", e => { const b = e.target.closest(".chipd [data-hide]"); if (!b || !HOST) return;
    if (!b.classList.contains("arm")) { b.classList.add("arm"); b.textContent = "Tap again to hide"; return; }
    rpc("gavs_live_pledge_hide", {p_key: HOST, p_id: +b.dataset.hide}).then(pull).then(() => window.GAVS_CHIP.all.forEach(c => c !== ch && c.feed(ch.wall)))
      .catch(() => toast("Hide didn't go through.")); });
  let lastKey = "";
  function pull() { return R.read("wall").then(d => { const k = JSON.stringify(d.list); if (k === lastKey) return; lastKey = k; draw(d); })
    .catch(() => { if (lastKey === "") { draw(null); lastKey = "local"; } }); }
  window.GAVS_PLEDGE = {count: n => setN(Math.max(n, ch ? ch.n : 0))};
  let vis = false; new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) pull(); }, {rootMargin: "200px"}).observe(sec);
  setInterval(() => { if (vis && !document.hidden) pull(); }, 5000);
  addEventListener("DOMContentLoaded", () => { if (lastKey === "") draw(null); });
})();
