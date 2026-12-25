/* The gate: the opening of the GAVS 2026 room. A wormhole loader with the Prequate sonic logo, code rain and two pills,
   a one-question-at-a-time pledge signed in your own hand, then the dive (card, chip, circuits, neurons, your business)
   and "Then you wake up." Classic script, loads after gavs.js. Lead contract: tasks/plan-v4.md. */
(() => {
  const R = window.GAVS_RT; if (!R) return;
  const D = document, html = D.documentElement, body = D.body, $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
  body.classList.add("gt-init"); // lifts the pre-paint veil in gate.css
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const signed = () => !!(R.store("gavs-pledge") || {}).name;
  let hostQ = false; try { hostQ = new URLSearchParams(location.search).has("host"); } catch (e) {}
  if (R.HOST || hostQ) { window.GAVS_GATE = {open: () => false}; return; }

  const FONTS = [["Mrs Saint Delafield", 1.25], ["Homemade Apple", .74], ["Allura", 1.12]];
  if (!$('link[href*="Homemade+Apple"]')) { const l = D.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Allura&family=Homemade+Apple&family=Mrs+Saint+Delafield&display=swap"; D.head.appendChild(l); }
  const REV = ["Under ₹1 crore", "₹1 to ₹10 crore", "₹10 to ₹50 crore", "Over ₹50 crore"], TGT = ["2x", "5x", "10x", "Just more profit"];
  const GOALS = [["Save time", "Time"], ["Cut costs", "Costs"], ["Sell more", "Sales"], ["Scale without hiring", "Scale"]];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { const x = clamp((v - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

  // ---- sound: the site's own files; nothing plays before the first gesture or when the switch is off ----
  let gest = false; const SND = {};
  const muted = () => { try { return ["off", "false", "0"].includes(localStorage.getItem("pq-sound")); } catch (e) { return false; } };
  const src = n => n === "sonic" ? "/audio/sonic-logo.mp3" : `/audio/sfx/${n}.mp3`;
  const preload = () => ["sonic", "tap", "step", "back", "toggle", "glitch", "riser", "whoosh", "deep", "spark"].forEach(n => { if (!SND[n]) { const a = new Audio(); a.preload = "auto"; a.src = src(n); SND[n] = a; } });
  const sfx = (n, v = .6) => { if (!gest || muted()) return; try { const a = SND[n] ? SND[n].cloneNode() : new Audio(src(n)); a.volume = v; const p = a.play(); if (p) p.catch(() => {}); } catch (e) {} };

  // ---- returning lead: a short welcome, then the site ----
  if (signed()) {
    const lead = R.store("gavs-pledge"), w = D.createElement("div"); w.id = "gt"; w.className = "gt-back"; w.setAttribute("role", "status");
    w.innerHTML = `<p>Welcome back, <em>${R.esc(String(lead.name).trim().split(/\s+/)[0])}</em>.</p>`;
    body.appendChild(w); html.classList.add("gt-lock");
    setTimeout(() => w.classList.add("gt-out"), 900);
    setTimeout(() => { w.remove(); html.classList.remove("gt-lock"); }, 1250);
    window.GAVS_GATE = {open: () => false};
    return;
  }

  let gt = null, cv, cx, W = 0, H = 0, dpr = 1, raf = 0, mode = "worm", last = 0, timers = [], restore = [], t0 = 0;
  const later = (ms, f) => timers.push(setTimeout(f, ms));
  const rain = {cols: [], fs: 16, speed: 1, grey: 0, greyT: 0, pour: 0, pourT: 0, dim: 1}, parts = [], worm = {rings: [], streaks: [], warp: 1};
  let lead = null, sig = 0, diveT0 = 0, G = null, stage = "", step = 0;
  const ans = {name: "", business: "", rev: "", target: "", goals: [], phone: "", email: ""};

  const SAY = {"Scale without hiring": "Grow without hiring", "Run on agents": "Let AI do routine jobs", "2x": "Twice as big", "5x": "5 times bigger", "10x": "10 times bigger"}; // plain words on screen; the stored value stays (blueprint keys on it)
  const opt = (v, i, k) => `<button type="button" class="gt-o" role="${k === "goals" ? "checkbox" : "radio"}" aria-checked="false" data-v="${R.esc(v)}">${window.PQ_ICON ? window.PQ_ICON.html(SAY[v] || v) : ""}<span>${R.esc(SAY[v] || v)}</span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>`;
  const Q = [
    /* owner, 11 Dec: said verbatim, first thing after the orange pill */
    {k: "why", q: `<span>Companies are spending billions to make AI smarter than people.</span> <span>We need an equal effort to make people smarter with AI.</span> <span>That's why we're building <em>the AI masterclass.</em></span>`,
      hint: "We're building a frontier human development lab. We start with one-to-one learning, made for each person, so people work smarter with AI."},
    {k: "name", q: "First, your name.", input: `<input id="gt-in-name" class="gt-in" maxlength="60" autocomplete="name" autocapitalize="words" enterkeyhint="next" placeholder="As you'd sign it">`},
    {k: "business", q: "Your business?", input: `<input id="gt-in-business" class="gt-in" maxlength="80" autocomplete="organization" enterkeyhint="next" placeholder="Business name">`},
    {k: "rev", q: "Yearly sales (turnover)?", opts: REV},
    {k: "target", q: "How big do you want it in 3 years?", opts: TGT},
    {k: "goals", q: "What should AI do for you?", hint: "Pick all that fit.", opts: GOALS.map(g => g[0])},
    {k: "phone", q: "Your WhatsApp.", input: `<div class="gt-ph"><span aria-hidden="true">+91</span><input id="gt-in-phone" class="gt-in" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="14" enterkeyhint="next" placeholder="98765 43210"></div>`},
    {k: "email", q: "Your email.", input: `<input id="gt-in-email" class="gt-in" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" maxlength="120" enterkeyhint="next" placeholder="name@business.in">`},
    {k: "sign", q: "I'll put AI to work in my business within 7 days."}];

  function build() {
    gt = D.createElement("div"); gt.id = "gt"; gt.setAttribute("role", "dialog"); gt.setAttribute("aria-modal", "true"); gt.setAttribute("aria-label", "The Bharat AI Pledge");
    const steps = Q.map((s, i) => `<section class="gt-q" data-k="${s.k}" hidden aria-labelledby="gt-q${i}">
        ${s.input ? `<label class="gt-qt" id="gt-q${i}" for="gt-in-${s.k}">${s.q}</label>` : `<h2 class="gt-qt" id="gt-q${i}" tabindex="-1">${s.q}</h2>`}
        ${s.hint ? `<p class="gt-hint">${s.hint}</p>` : ""}
        ${s.input ? s.input : ""}
        ${s.opts ? `<div class="gt-opts${s.k === "goals" ? " gt-multi" : ""}" role="${s.k === "goals" ? "group" : "radiogroup"}" aria-labelledby="gt-q${i}">${s.opts.map((v, j) => opt(v, j, s.k)).join("")}</div>` : ""}
        ${s.k === "sign" ? `<div class="gt-sigw"><button type="button" class="gt-sig" aria-describedby="gt-sigh"><span class="gt-sign"></span></button>
          <div class="gt-sigl"><span class="gt-signame"></span><span id="gt-sigh">Tap to change your signature</span></div><div class="gt-stamp" aria-hidden="true"></div></div>
          <label class="gt-consent"><input type="checkbox" id="gt-news"><span>Optional: send me Prequate's newsletter and early access to the newest AI tools. Sent by Prequate Advisory to this email. Not needed for anything else on this site. Unsubscribe any time, from any email or by writing to tanmay@prequate.one.</span></label>` : ""}
        <p class="gt-e" id="gt-e-${s.k}" aria-live="assertive"></p></section>`).join("");
    gt.innerHTML = `<canvas class="gt-c" aria-hidden="true"></canvas><div class="gt-vig" aria-hidden="true"></div>
      <div class="gt-load"><img class="gt-mark" src="/img/pq.svg" alt="Prequate" width="577" height="83"><p class="gt-tag"><span class="pqx"><b>AI masterclass</b><i aria-hidden="true">×</i><span>GAVS 2026</span></span><span>Bangalore Palace</span></p>
        <div class="yg"><p class="yg-h">What you will do and get</p><ul><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20h18M6 20v-7M12 20V5M18 20v-10"/></svg><b>Vote live</b><small>Results show right away.</small></li><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h7"/><path d="M15.5 4.5l4 4L9 19l-5 1 1-5z"/></svg><b>Bharat AI Pledge</b><small>Signed by you.</small></li><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h4v16H4zM10 4h4v16h-4zM16 5.2l3.4-.9 3.1 14.6-3.4.9z"/></svg><b>AI library</b><small>Free AI tools.</small></li><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/></svg><b>Plug-and-play tools</b><small>Copy, paste, use.</small></li></ul></div>
        <button type="button" class="gt-enter"><span>Enter</span></button><p class="gt-snd">Sound on</p></div>
      <section class="gt-intro">
        <h2 class="gt-h" tabindex="-1"><span class="gt-sr">Your business is running on yesterday. Choose.</span><span class="gt-t1" aria-hidden="true"></span><span class="gt-t2" aria-hidden="true"></span></h2>
        <p class="gt-stay" aria-live="polite"></p>
        <div class="gt-pills" inert>
          <button type="button" class="gt-choice gt-grey" data-pick="stay"><span class="gt-float"><span class="gt-pill" aria-hidden="true"><i></i><i></i></span></span><b>Stay where I am</b><small>Tomorrow looks like today.</small></button>
          <button type="button" class="gt-choice gt-orange" data-pick="go"><span class="gt-float"><span class="gt-pill" aria-hidden="true"><i></i><i></i></span></span><b>Show me everything</b><small>See what AI does for your business. No going back.</small></button>
        </div>
      </section>
      <form class="gt-card" novalidate aria-label="The Bharat AI Pledge">
        <div class="gt-bar" aria-hidden="true"><i></i></div>
        <div class="gt-top"><button type="button" class="gt-bk" aria-label="Back"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M19 12H6M11 6l-6 6 6 6"/></svg></button><span class="gt-brand">The Bharat AI <em>Pledge</em></span><span class="gt-n" aria-live="polite"></span></div>
        <div class="gt-steps">${steps}</div>
        <div class="gt-foot"><button type="submit" class="gt-go"><span>Next</span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6"/></svg></button>
          <p class="gt-pv">Stored securely by Prequate Advisory. Used only to send your toolkit and session follow-ups.</p></div>
      </form>
      <p class="gt-cap" aria-live="polite"></p>
      <div class="gt-wake" aria-hidden="true"><i class="gt-sun"></i><h2 class="gt-w1">Then you wake up.</h2><p class="gt-w2">Every piece of it can be built today. <em>Starting with yours.</em></p></div>
      <div class="gt-flash" aria-hidden="true"></div>
      <button type="button" class="gt-skip">Skip</button>`;
    body.appendChild(gt);
    cv = $(".gt-c", gt); cx = cv.getContext("2d");
    html.classList.add("gt-lock");
    [...body.children].forEach(el => { if (el === gt || el.tagName === "SCRIPT" || el.inert) return; el.inert = true; restore.push(el); });
    const main = $("main"); if (main) main.setAttribute("aria-hidden", "true");
    addEventListener("resize", size); size(); vv();
    if (window.visualViewport) visualViewport.addEventListener("resize", vv);
    gt.addEventListener("pointerdown", () => { gest = true; }, true);
    gt.addEventListener("keydown", onKey);
    wire();
  }
  // the card follows the visible viewport, so the phone keyboard never covers the field or the Next button
  function vv() { if (!gt) return; const v = window.visualViewport; gt.style.setProperty("--gt-vh", (v ? v.height : innerHeight) + "px"); gt.style.setProperty("--gt-vt", (v ? v.offsetTop : 0) + "px"); }

  function size() {
    W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * dpr | 0; cv.height = H * dpr | 0;
    const ph = W < 700; rain.fs = ph ? 15 : 17; const gap = rain.fs * (ph ? 1.45 : 1.08), n = Math.ceil(W / gap);
    rain.cols = Array.from({length: n}, (_, i) => ({x: i * gap + gap / 2, y: -Math.random() * H / rain.fs * 1.2, v: 7 + Math.random() * 16, hot: Math.random() < .3, g: glyph()}));
    worm.rings = Array.from({length: 22}, (_, i) => ({z: (i + 1) / 22, w: i % 3 === 0}));
    worm.streaks = Array.from({length: ph ? 140 : 260}, () => ({a: Math.random() * Math.PI * 2, z: Math.random(), r: .6 + Math.random() * .8, w: Math.random() < .35}));
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = "#0b0b0b"; cx.fillRect(0, 0, cv.width, cv.height);
    if (calm && mode === "worm") drawWorm(0, 1 / 60);
    if (calm && mode === "rain") staticRain();
    if (calm && mode === "dive" && G) drawStatic();
  }
  const GL = Array.from("ABCDEFGHJKLMNPQRSTUVWXYZ0123456789₹₹₹०१२३४५६७८९अआकखगघचजटडतदनपबमयरलवसहಅಆಕಗಚಜಟತದನಪಮಯರಲವಸಹஅஆகஙசஞடணதநபமயரலவழளఅఆకగచజటతదనపమయరలవసహ");
  const glyph = () => GL[Math.random() * GL.length | 0];
  const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;

  function staticRain() { // reduced motion: a still glyph texture, no loop
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.fillStyle = "#0b0b0b"; cx.fillRect(0, 0, W, H); cx.font = `${rain.fs}px "JetBrains Mono", ui-monospace, monospace`; cx.textAlign = "center";
    rain.cols.forEach(c => { for (let y = rain.fs; y < H; y += rain.fs * 1.2) { if (Math.random() < .55) continue; cx.globalAlpha = .08 + Math.random() * .4; cx.fillStyle = c.hot ? "#FF9633" : "#F96900"; cx.fillText(glyph(), c.x, y); } });
    cx.globalAlpha = 1;
  }

  // ---- the one loop: wormhole, rain, burst particles, then the dive ----
  function start() { if (!raf && !calm) { last = 0; raf = requestAnimationFrame(frame); } }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60; last = now;
    if (mode === "dive") return drawDive((now - diveT0) / 1000);
    if (mode === "worm") return drawWorm((now - t0) / 1000, dt);
    const k = 1 - Math.pow(.02, dt);
    rain.grey += (rain.greyT - rain.grey) * k; rain.pour += (rain.pourT - rain.pour) * k * 1.6;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.fillStyle = `rgba(11,11,11,${1 - Math.pow(1 - .075 * rain.dim, dt * 60)})`; cx.fillRect(0, 0, W, H);
    cx.font = `${rain.fs}px "JetBrains Mono", ui-monospace, monospace`; cx.textAlign = "center";
    const sp = rain.speed * (1 - .78 * rain.grey) * (1 + rain.pour * 2.6), head = mix([255, 228, 204], [205, 205, 205], rain.grey);
    const tr = [mix([249, 105, 0], [92, 92, 92], rain.grey), mix([255, 150, 51], [120, 120, 120], rain.grey)], mx = W / 2, my = H * .46;
    for (const c of rain.cols) {
      c.acc = (c.acc || 0) + c.v * sp * dt;
      while (c.acc >= 1) {
        c.acc -= 1; const y0 = c.y * rain.fs, f0 = rain.pour * sm(0, H, y0);
        cx.fillStyle = tr[c.hot ? 1 : 0]; cx.fillText(c.g, c.x + (mx - c.x) * f0, y0 + (my - y0) * f0 * .25);
        c.y += 1; c.g = glyph();
        const y = c.y * rain.fs, f = rain.pour * sm(0, H, y);
        cx.fillStyle = head; cx.fillText(c.g, c.x + (mx - c.x) * f, y + (my - y) * f * .25);
        if (y > H + Math.random() * H * .6) { c.y = -Math.random() * 8; c.v = 7 + Math.random() * 16; }
      }
    }
    if (parts.length) { cx.globalCompositeOperation = "lighter";
      for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
        p.vx *= .985; p.vy = p.vy * .985 + 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        cx.globalAlpha = clamp(p.life / p.max, 0, 1); cx.fillStyle = p.c;
        if (p.t) cx.fillText(p.t, p.x, p.y); else cx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); }
      cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over"; }
  }
  // the wormhole: rings rush toward you through a curving tunnel, warp streaks stretch past
  function drawWorm(t, dt) {
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.fillStyle = calm ? "#050505" : "rgba(5,5,5,.38)"; cx.fillRect(0, 0, W, H);
    const v = (.28 + Math.min(t, 2.4) * .12) * worm.warp, M = Math.max(W, H), F = Math.min(W, H) * .085;
    const ctr = z => [W / 2 + Math.sin(t * .9 + z * 5) * W * .05 * z, H * .46 + Math.cos(t * .7 + z * 4) * H * .04 * z];
    cx.globalCompositeOperation = "lighter"; cx.lineCap = "round";
    worm.rings.sort((a, b) => b.z - a.z).forEach(r => { if (!calm) { r.z -= dt * v; if (r.z < .03) r.z += 1; }
      const rad = F / r.z; if (rad > M * 1.4) return; const [x, y] = ctr(r.z), a = sm(1, .7, r.z) * (1 - sm(.2, .04, r.z));
      cx.strokeStyle = r.w ? `rgba(255,236,214,${.55 * a})` : `rgba(249,105,0,${.7 * a})`; cx.lineWidth = Math.max(.6, 3.2 / (r.z * 6)); cx.beginPath(); cx.ellipse(x, y, rad, rad * .86, 0, 0, Math.PI * 2); cx.stroke();
      if (r.w) { cx.strokeStyle = `rgba(255,150,51,${.12 * a})`; cx.lineWidth = Math.max(2, 14 / (r.z * 6)); cx.stroke(); } });
    worm.streaks.forEach(s => { if (!calm) { s.z -= dt * v * 1.6 * s.r; if (s.z < .02) { s.z += 1; s.a = Math.random() * Math.PI * 2; } }
      const p = (z, c) => [c[0] + Math.cos(s.a) * F * 1.1 / z, c[1] + Math.sin(s.a) * F * .95 / z], c1 = ctr(s.z), [x1, y1] = p(s.z, c1), [x2, y2] = p(s.z + .05 * worm.warp, ctr(s.z + .05));
      const a = sm(1, .6, s.z); cx.strokeStyle = s.w ? `rgba(255,244,234,${.8 * a})` : `rgba(255,150,51,${.75 * a})`; cx.lineWidth = Math.max(.7, 1.6 / (s.z * 3)); cx.beginPath(); cx.moveTo(x2, y2); cx.lineTo(x1, y1); cx.stroke(); });
    const [gx, gy] = ctr(1), g = cx.createRadialGradient(gx, gy, 0, gx, gy, F * 2.6); g.addColorStop(0, "rgba(255,240,224,.55)"); g.addColorStop(.4, "rgba(249,105,0,.18)"); g.addColorStop(1, "rgba(249,105,0,0)");
    cx.fillStyle = g; cx.beginPath(); cx.arc(gx, gy, F * 2.6, 0, 7); cx.fill(); cx.globalCompositeOperation = "source-over";
  }
  function burst(x, y) {
    const n = W < 700 ? 140 : 220;
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * (W < 700 ? 420 : 620), m = .7 + Math.random() * .9;
      parts.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 140, life: m, max: m, s: 1.5 + Math.random() * 3.5,
        c: ["#FF9633", "#F96900", "#FFE3C8", "#FFFFFF"][i % 4], t: i % 5 === 0 ? glyph() : ""}); }
  }

  function setStage(s) { stage = s; gt.dataset.s = s; }

  // ---- stage 0: the loader. Enter is the first gesture, so the sonic logo can play ----
  function loader() {
    setStage("load"); t0 = performance.now(); mode = "worm";
    if (calm) drawWorm(0, 1 / 60); else start();
    later(calm ? 200 : 1500, () => { gt.classList.add("gt-loaded"); $(".gt-enter", gt).focus({preventScroll: true}); });
  }
  function enter() {
    if (stage !== "load") return; gest = true; preload(); sfx("sonic", .9); buzz(15);
    setStage("warp"); worm.warp = 4.5;
    later(calm ? 150 : 750, () => { mode = "rain"; worm.warp = 1; cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = "#0b0b0b"; cx.fillRect(0, 0, cv.width, cv.height);
      if (calm) staticRain(); setStage("choose"); typeIn(); });
  }

  // ---- stage 1: the headline types in, then the pills ----
  function typeIn() {
    const t1 = $(".gt-t1", gt), t2 = $(".gt-t2", gt), a = "Your business is running on yesterday.", b = "Choose.";
    const ready = () => { gt.classList.add("gt-ready"); $(".gt-pills", gt).inert = false; $(".gt-h", gt).focus({preventScroll: true}); };
    if (calm) { t1.textContent = a; t2.textContent = b; return ready(); }
    t1.classList.add("gt-car"); let i = 0;
    const tick = () => { if (!gt) return; if (i < a.length) { t1.textContent = a.slice(0, ++i); return later(18 + Math.random() * 24, tick); }
      if (i === a.length) { i++; t1.classList.remove("gt-car"); t2.classList.add("gt-car"); return later(320, tick); }
      const j = i - a.length - 1; if (j < b.length) { t2.textContent = b.slice(0, j + 1); i++; return later(70, tick); }
      later(450, () => t2.classList.remove("gt-car")); ready(); };
    later(250, tick);
  }

  // ---- stage 2: the pills ----
  function wire() {
    $(".gt-enter", gt).addEventListener("click", enter);
    $$(".gt-choice", gt).forEach(b => b.addEventListener("click", () => { gest = true; buzz(15); b.dataset.pick === "go" ? pickGo(b) : pickStay(); }));
    if (fine && !calm) { let q = 0, ev = null;
      gt.addEventListener("pointermove", e => { ev = e; if (q) return; q = requestAnimationFrame(() => { q = 0; if (stage !== "choose") return;
        $$(".gt-pill", gt).forEach(p => { const r = p.getBoundingClientRect(), dx = clamp((ev.clientX - r.left - r.width / 2) / (W / 2), -1, 1), dy = clamp((ev.clientY - r.top - r.height / 2) / (H / 2), -1, 1);
          p.style.setProperty("--ry", (dx * 22).toFixed(1) + "deg"); p.style.setProperty("--rx", (-dy * 16).toFixed(1) + "deg"); }); }); }); }
    $(".gt-skip", gt).addEventListener("click", () => finish(true));
    wireForm();
  }
  function pickStay() {
    if (stage !== "choose") return; setStage("stay"); sfx("glitch", .5);
    $(".gt-pills", gt).inert = true; rain.greyT = 1; if (calm) cv.classList.add("gt-grey");
    const s = $(".gt-stay", gt); s.textContent = "The room moves on without you.";
    later(2300, () => { if (!gt) return; s.textContent = ""; rain.greyT = 0; cv.classList.remove("gt-grey"); setStage("choose"); $(".gt-pills", gt).inert = false; $(".gt-grey", gt).focus({preventScroll: true}); });
  }
  function pickGo(b) {
    if (stage !== "choose") return; setStage("pour"); $(".gt-pills", gt).inert = true; sfx("spark", .6);
    const r = $(".gt-pill", b).getBoundingClientRect(); gt.classList.add("gt-crack");
    if (!calm) { burst(r.left + r.width / 2, r.top + r.height / 2); rain.pourT = 1; }
    later(calm ? 200 : 950, openForm);
  }
  function openForm() {
    if (!gt) return; setStage("form"); rain.pourT = 0; rain.speed = .4; rain.dim = .6; $(".gt-pills", gt).inert = true; go(0); start();
  }

  // ---- stage 3: the pledge, one question at a time ----
  const cur = () => $$(".gt-q", gt)[step];
  function go(n, back) {
    const qs = $$(".gt-q", gt), from = qs[step], to = qs[n], form = $(".gt-card", gt);
    if (from && from !== to) { from.classList.remove("gt-qin", "gt-qback"); from.classList.add(back ? "gt-qoutb" : "gt-qout"); setTimeout(() => { from.hidden = true; from.classList.remove("gt-qout", "gt-qoutb"); }, calm ? 0 : 260); }
    step = n; to.hidden = false; to.classList.remove("gt-qout", "gt-qoutb"); void to.offsetWidth; to.classList.add(back ? "gt-qback" : "gt-qin");
    $(".gt-bar i", form).style.transform = `scaleX(${(n + 1) / Q.length})`;
    $(".gt-n", form).textContent = `${n + 1} of ${Q.length}`;
    $(".gt-bk", form).hidden = n === 0;
    const last = Q[n].k === "sign"; form.classList.toggle("gt-last", last);
    $(".gt-go span", form).textContent = last ? "Sign. No going back." : "Next";
    if (last) paintSig();
    const f = $(".gt-in", to) || $(".gt-o[aria-checked=true]", to) || $(".gt-o", to) || $(".gt-qt", to);
    setTimeout(() => { if (gt && step === n) f.focus({preventScroll: true}); }, calm ? 0 : 120);
  }
  function err(k, m) { const e = $("#gt-e-" + k, gt), q = cur(); e.textContent = m || ""; const i = $(".gt-in", q); if (i) m ? i.setAttribute("aria-invalid", "true") : i.removeAttribute("aria-invalid");
    if (m) { q.classList.remove("gt-shake"); void q.offsetWidth; q.classList.add("gt-shake"); buzz([20, 40, 20]); sfx("back", .4); } return !m; }
  const clean = v => !/[<>{}\\]/.test(v);
  function check() { // validate the current step and keep its answer
    const k = Q[step].k, q = cur(), val = (($(".gt-in", q) || {}).value || "").trim().replace(/\s+/g, " ");
    if (k === "name") { ans.name = val; return err(k, val.length >= 2 && clean(val) ? "" : "Add your name, the way you'd sign it."); }
    if (k === "business") { ans.business = val; return err(k, val.length >= 2 && clean(val) ? "" : "Add your business name."); }
    if (k === "rev" || k === "target") return err(k, ans[k] ? "" : "Tap one.");
    if (k === "goals") return err(k, ans.goals.length ? "" : "Pick at least one.");
    if (k === "phone") { let d = val.replace(/\D/g, ""); if (d.length === 12 && d.startsWith("91")) d = d.slice(2); if (d.length === 11 && d[0] === "0") d = d.slice(1); ans.phone = "+91" + d;
      return err(k, /^[6-9]\d{9}$/.test(d) ? "" : d ? "Enter a 10-digit mobile number starting with 6, 7, 8 or 9." : "Add your WhatsApp number."); }
    if (k === "email") { ans.email = val; return err(k, /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(val) ? "" : val ? "Check your email, for example name@business.in." : "Add your email."); }
    return true;
  }
  function next() { if (stage !== "form") return; if (!check()) return; if (Q[step].k === "sign") return sign(); sfx("step", .5); buzz(8); go(step + 1); }
  function paintSig() { const sg = $(".gt-sign", gt), sb = $(".gt-sig", gt); sg.textContent = ans.name; sg.style.fontFamily = `"${FONTS[sig][0]}", cursive`; sg.style.setProperty("--fk", FONTS[sig][1]);
    $(".gt-signame", gt).textContent = ans.name; sb.setAttribute("aria-label", `Your signature, style ${sig + 1} of ${FONTS.length}. Change style`);
    const fit = () => { if (!gt) return; sg.style.setProperty("--fit", 1); const room = sb.clientWidth - 16, w = sg.scrollWidth; sg.style.setProperty("--fit", w > room ? (room / w).toFixed(3) : 1); };
    fit(); if (D.fonts && D.fonts.load) D.fonts.load(`40px "${FONTS[sig][0]}"`).then(fit, () => {}); }
  function wireForm() {
    const form = $(".gt-card", gt);
    form.addEventListener("submit", e => { e.preventDefault(); next(); });
    $(".gt-bk", form).addEventListener("click", () => { if (stage !== "form" || !step) return; sfx("back", .5); go(step - 1, true); });
    form.addEventListener("input", e => { if (e.target.classList.contains("gt-in")) { const k = Q[step].k; if ($("#gt-e-" + k, gt).textContent) err(k, ""); } });
    $$(".gt-opts", form).forEach(g => g.addEventListener("click", e => { const b = e.target.closest(".gt-o"); if (!b || stage !== "form") return; const k = Q[step].k;
      if (k === "goals") { const on = b.getAttribute("aria-checked") !== "true"; b.setAttribute("aria-checked", String(on)); ans.goals = $$(".gt-o[aria-checked=true]", g).map(x => x.dataset.v); sfx("toggle", .5); buzz(8); err(k, ""); return; }
      $$(".gt-o", g).forEach(x => x.setAttribute("aria-checked", String(x === b))); ans[k] = b.dataset.v; sfx("tap", .6); buzz(10); err(k, "");
      later(calm ? 0 : 260, () => { if (Q[step].k === k) next(); }); }));
    $(".gt-sig", form).addEventListener("click", () => { if (stage !== "form") return; sig = (sig + 1) % FONTS.length; paintSig(); sfx("toggle", .5); buzz(8); });
  }

  function sign() {
    setStage("sign"); const form = $(".gt-card", gt); $(".gt-go", form).disabled = true; $(".gt-bk", form).disabled = true; $(".gt-go span", form).textContent = "Signing";
    lead = {name: ans.name, business: ans.business, email: ans.email, phone: ans.phone, fn: ans.goals[0] || "", line: "", news: !!(gt.querySelector("#gt-news") || {}).checked, t: Date.now(), sig, rev: ans.rev, target: ans.target, goals: ans.goals.slice()};
    // save without blocking: the record lands when the server answers or after 2 s, whichever comes first
    let ok = false, done = false;
    const commit = () => { if (done) return; done = true; if (!ok) lead.pending = true; R.store("gavs-pledge", lead);
      window.dispatchEvent(new CustomEvent("gavs:lead", {detail: lead})); try { R.paintGifts && R.paintGifts(); } catch (e) {} };
    R.rpc("gavs_live_pledge", {p_voter: R.me, p_name: lead.name, p_business: lead.business, p_email: lead.email, p_phone: lead.phone, p_fn: String(lead.fn || "").toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "").slice(0, 24), p_line: `${lead.rev} → ${lead.target} · ${lead.goals.join(", ")}`.slice(0, 160), p_news: !!lead.news})
      .then(id => { ok = true; lead.id = id; delete lead.pending; if (done) R.store("gavs-pledge", lead); }, () => { lead.pending = true; })
      .then(commit);
    setTimeout(commit, 2000);
    const sg = $(".gt-sign", form); sg.classList.remove("gt-write"); void sg.offsetWidth; sg.classList.add("gt-write");
    sfx("riser", .6); buzz([12, 60, 12]);
    const day = new Date().toLocaleDateString("en-IN", {day: "numeric", month: "short", year: "numeric"});
    $(".gt-stamp", form).textContent = `Signed · ${day} · Bengaluru`;
    later(calm ? 250 : 1000, () => { form.classList.add("gt-stamped"); buzz(30); $(".gt-go span", form).textContent = "There's no going back."; });
    later(calm ? 1800 : 2000, dive);
  }

  function rng(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function routes(r, n, lim, step, span) { // Manhattan traces, like a routed board
    const q = v => Math.round(v / step) * step, out = [];
    for (let i = 0; i < n; i++) { let x = q((r() * 2 - 1) * lim), y = q((r() * 2 - 1) * lim); const pts = [[x, y]], k = 2 + (r() * 4 | 0);
      for (let j = 0; j < k; j++) { if ((j + i) % 2) y = q(clamp(y + (r() * 2 - 1) * span, -lim, lim)); else x = q(clamp(x + (r() * 2 - 1) * span, -lim, lim)); pts.push([x, y]); }
      let len = 0; for (let j = 1; j < pts.length; j++) len += Math.abs(pts[j][0] - pts[j - 1][0]) + Math.abs(pts[j][1] - pts[j - 1][1]);
      out.push({pts, len, d: r(), o: r()}); }
    return out;
  }
  function geo() {
    const r = rng(2026), ph = W < 700, blocks = [];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) blocks.push([-.84 + i * .28, -.84 + j * .28, ["#1b1b1b", "#212121", "#171717", "#2a1c11"][r() * 4 | 0]]);
    const neurons = [], somas = [[0, 0]], ns = ph ? 5 : 7;
    for (let i = 1; i < ns; i++) { const a = i / (ns - 1) * Math.PI * 2 + r() * .5; somas.push([Math.cos(a) * (.55 + r() * .25), Math.sin(a) * (.55 + r() * .25)]); }
    const grow = (x, y, a, l, dep, o) => { const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; neurons.push([x, y, x2, y2, o, dep]);
      if (dep < 4) { const s = .32 + r() * .35; grow(x2, y2, a - s, l * .7, dep + 1, o + .18 + r() * .06); grow(x2, y2, a + s, l * .7, dep + 1, o + .18 + r() * .06); } };
    somas.forEach(([x, y]) => { const k = 5 + (r() * 2 | 0); for (let i = 0; i < k; i++) grow(x, y, i / k * Math.PI * 2 + r() * .6, .17 + r() * .08, 0, r() * .1); });
    const sats = Array.from({length: ph ? 10 : 16}, (_, i) => ({a: i / (ph ? 10 : 16) * Math.PI * 2 + r() * .3, d: 1.28 + r() * .35, ph: r()}));
    return {blocks, die: routes(r, 30, .84, .07, .5), circ: routes(r, ph ? 55 : 90, 1.7, .05, .7), somas, neurons, sats, edges: Array.from({length: 30}, () => r())};
  }
  const DIVE = [.1, .75, 1.4, 2.05], RATE = 2.4, Z1 = Math.log(1 / .22) / RATE;
  const CAPS = ["Inside your signature, a chip.", "Inside the chip, circuits.", "Inside the circuits, something that learns.", "And what it learns is your business."];
  function dive() {
    if (!gt) return; G = geo(); setStage("dive"); rain.dim = 1; mode = "dive"; parts.length = 0;
    const form = $(".gt-card", gt), s = $(".gt-sigw", form).getBoundingClientRect(), c = form.getBoundingClientRect();
    form.style.transformOrigin = `${(s.left + s.width * .35 - c.left).toFixed(0)}px ${(s.top + s.height * .45 - c.top).toFixed(0)}px`;
    $(".gt-skip", gt).focus({preventScroll: true}); sfx("whoosh", .7); sfx("deep", .7); buzz(20);
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = "#070707"; cx.fillRect(0, 0, cv.width, cv.height);
    diveT0 = performance.now();
    const cap = $(".gt-cap", gt);
    DIVE.forEach((t, k) => later(t * 1000 + 100, () => { cap.classList.remove("on"); later(120, () => { cap.textContent = CAPS[k]; cap.classList.add("on"); }); if (calm) staticPhase(k); }));
    if (calm) cv.style.opacity = 0; else start();
    later(2950, () => { $(".gt-flash", gt).classList.add("on"); sfx("spark", .5); });
    later(3200, wake);
  }
  function staticPhase(k) { cv.style.opacity = 0; later(200, () => { if (!gt) return; drawDive(k === 3 ? 6 : DIVE[k] + Z1, k); cv.style.opacity = 1; }); }
  function drawStatic() { const k = DIVE.filter(t => (performance.now() - diveT0) / 1000 >= t).length - 1; if (k >= 0) drawDive(k === 3 ? 6 : DIVE[k] + Z1, k); }

  function seg(pts, frac) { // draw a polyline up to a fraction of its length
    const total = pts.reduce((a, p, i) => i ? a + Math.abs(p[0] - pts[i - 1][0]) + Math.abs(p[1] - pts[i - 1][1]) : 0, 0);
    let left = total * frac; cx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length && left > 0; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.abs(bx - ax) + Math.abs(by - ay), u = Math.min(1, left / (l || 1)); cx.lineTo(ax + (bx - ax) * u, ay + (by - ay) * u); left -= l; }
  }
  function cam(z) { const U = Math.min(W, H) * .44, k = dpr * z * U; cx.setTransform(k, 0, 0, k, dpr * W / 2, dpr * H / 2); return 1 / (z * U); }
  function drawDive(t, only) {
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over"; cx.fillStyle = "#070707"; cx.fillRect(0, 0, cv.width, cv.height);
    const zs = DIVE.map((s, k) => { if (only !== undefined) return k === only ? 1 : 0; const z = .22 * Math.exp((t - s) * RATE); return k === 3 && z > 1 ? 1 + (t - s - Z1) * .05 : z; });
    const al = zs.map((z, k) => only !== undefined ? (k === only ? 1 : 0) : sm(.22, .6, z) * (k === 3 ? 1 : 1 - sm(2.6, 5.5, z)));
    // 1. the silicon die
    if (al[0] > .01) { const px = cam(zs[0]), p = only !== undefined ? 1 : clamp((t - DIVE[0]) / .8, 0, 1); cx.globalAlpha = al[0];
      cx.fillStyle = "#121212"; cx.fillRect(-1, -1, 2, 2); cx.strokeStyle = "#3a3a3a"; cx.lineWidth = px * 1.5; cx.strokeRect(-1, -1, 2, 2);
      G.blocks.forEach(([x, y, c]) => { cx.fillStyle = c; cx.fillRect(x + .012, y + .012, .256, .256); });
      cx.fillStyle = "#6b4a2e"; for (let i = 0; i < 12; i++) { const u = -.82 + i * .149; cx.fillRect(u, -.97, .05, .035); cx.fillRect(u, .935, .05, .035); cx.fillRect(-.97, u, .035, .05); cx.fillRect(.935, u, .035, .05); }
      cx.globalCompositeOperation = "lighter"; cx.lineCap = "round"; cx.lineJoin = "round";
      G.die.forEach(tr => { const f = clamp((p * 1.5 - tr.d * .5) / .5, 0, 1); if (!f) return;
        cx.beginPath(); seg(tr.pts, f); cx.strokeStyle = "rgba(249,105,0,.22)"; cx.lineWidth = px * 6; cx.stroke(); cx.strokeStyle = "#FF9633"; cx.lineWidth = px * 1.6; cx.stroke(); });
      const g = .04 + p * .02; cx.fillStyle = `rgba(255,190,130,${(.4 + p * .6) * (1 - sm(1.4, 2.6, zs[0]))})`; cx.fillRect(-g, -g, g * 2, g * 2);
      cx.globalCompositeOperation = "source-over"; }
    // 2. deeper: the circuits, pulses running down every trace
    if (al[1] > .01) { const px = cam(zs[1]); cx.globalAlpha = al[1]; cx.globalCompositeOperation = "lighter"; cx.lineCap = "round";
      cx.beginPath(); G.circ.forEach(tr => seg(tr.pts, 1)); cx.strokeStyle = "rgba(249,105,0,.38)"; cx.lineWidth = px * 1.3; cx.stroke();
      cx.fillStyle = "#FF9633"; G.circ.forEach(tr => { const [a, b] = [tr.pts[0], tr.pts[tr.pts.length - 1]]; cx.fillRect(a[0] - px * 2.5, a[1] - px * 2.5, px * 5, px * 5); cx.fillRect(b[0] - px * 2.5, b[1] - px * 2.5, px * 5, px * 5); });
      G.circ.forEach(tr => { const pt = at(tr.pts, (t * .7 + tr.o) % 1); /* one bright packet per trace */ cx.fillStyle = "#FFE6CC"; cx.beginPath(); cx.arc(pt[0], pt[1], px * 2.6, 0, 7); cx.fill(); cx.fillStyle = "rgba(255,150,51,.25)"; cx.beginPath(); cx.arc(pt[0], pt[1], px * 8, 0, 7); cx.fill(); });
      cx.globalCompositeOperation = "source-over"; }
    // 3. the traces become neurons: branches grow and glow
    if (al[2] > .01) { const px = cam(zs[2]), p = only !== undefined ? 1 : clamp((t - DIVE[2] - .1) / .7, 0, 1); cx.globalAlpha = al[2]; cx.globalCompositeOperation = "lighter"; cx.lineCap = "round";
      for (let pass = 0; pass < 2; pass++) { cx.beginPath();
        G.neurons.forEach(([x, y, x2, y2, o]) => { const f = clamp((p * 1.15 - o) / .2, 0, 1); if (!f) return; cx.moveTo(x, y); cx.lineTo(x + (x2 - x) * f, y + (y2 - y) * f); });
        cx.strokeStyle = pass ? "#FFB477" : "rgba(249,105,0,.18)"; cx.lineWidth = px * (pass ? 1.2 : 5); cx.stroke(); }
      G.somas.forEach(([x, y], i) => { const r = .045 * (1 + .15 * Math.sin(t * 5 + i)); const g = cx.createRadialGradient(x, y, 0, x, y, r * 3.4); g.addColorStop(0, "rgba(255,236,214,1)"); g.addColorStop(.3, "rgba(255,150,51,.75)"); g.addColorStop(1, "rgba(249,105,0,0)"); cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r * 3.4, 0, 7); cx.fill(); });
      cx.globalCompositeOperation = "source-over"; }
    // 4. the neurons settle into a network: your business at the centre
    if (al[3] > .01) net(t, zs[3], al[3], only !== undefined ? 1 : clamp((t - DIVE[3]) / .8, 0, 1));
    cx.globalAlpha = 1;
  }
  function at(P, u) { let tot = 0; const L = []; for (let i = 1; i < P.length; i++) { const l = Math.abs(P[i][0] - P[i - 1][0]) + Math.abs(P[i][1] - P[i - 1][1]); L.push(l); tot += l; }
    let left = u * tot; for (let i = 1; i < P.length; i++) { if (left <= L[i - 1]) { const f = left / (L[i - 1] || 1); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f]; } left -= L[i - 1]; }
    return P[P.length - 1]; }
  function net(t, z, a, p) {
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.globalAlpha = a; const ph = W < 700, mx = W / 2, my = H / 2, rx = Math.min(W * .34, 420) * z, ry = Math.min(H * .27, 270) * z;
    const ring = GOALS.map((g, i) => { const an = -Math.PI / 2 + i / GOALS.length * Math.PI * 2; return {x: mx + Math.cos(an) * rx, y: my + Math.sin(an) * ry, l: g[1], on: lead.goals.includes(g[0]), i}; });
    const sats = G.sats.map(s => ({x: mx + Math.cos(s.a) * rx * s.d, y: my + Math.sin(s.a) * ry * s.d, ph: s.ph, n: ring.reduce((b, q) => Math.hypot(q.x - (mx + Math.cos(s.a) * rx * s.d), q.y - (my + Math.sin(s.a) * ry * s.d)) < Math.hypot(b.x - (mx + Math.cos(s.a) * rx * s.d), b.y - (my + Math.sin(s.a) * ry * s.d)) ? q : b, ring[0])}));
    const E = []; ring.forEach((q, i) => { E.push([q, {x: mx, y: my}, q.on]); E.push([q, ring[(i + 1) % ring.length], false]); }); sats.forEach(s => E.push([s, s.n, false]));
    cx.globalCompositeOperation = "lighter"; cx.lineCap = "round";
    E.forEach(([u, v, on], i) => { const f = clamp(p * 1.6 - i / E.length * .6, 0, 1); if (!f) return; cx.beginPath(); cx.moveTo(u.x, u.y); cx.lineTo(u.x + (v.x - u.x) * f, u.y + (v.y - u.y) * f);
      cx.strokeStyle = on ? "rgba(255,170,90,.85)" : "rgba(249,105,0,.4)"; cx.lineWidth = on ? 2.2 : 1.1; cx.stroke();
      if (f === 1) { const w = (t * (on ? 1.1 : .7) + G.edges[i % 30]) % 1; cx.fillStyle = "#FFE6CC"; cx.beginPath(); cx.arc(u.x + (v.x - u.x) * w, u.y + (v.y - u.y) * w, on ? 3 : 2, 0, 7); cx.fill(); } });
    const dot = (x, y, r, k) => { const g = cx.createRadialGradient(x, y, 0, x, y, r * 3); g.addColorStop(0, "rgba(255,240,224,1)"); g.addColorStop(.32, `rgba(255,150,51,${.85 * k})`); g.addColorStop(1, "rgba(249,105,0,0)"); cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r * 3, 0, 7); cx.fill(); };
    sats.forEach(s => dot(s.x, s.y, 2.5, sm(.3, .8, p)));
    ring.forEach(q => dot(q.x, q.y, q.on ? 9 : 6, sm(q.i * .06, q.i * .06 + .4, p)));
    dot(mx, my, 16 * (1 + .08 * Math.sin(t * 4)), sm(0, .3, p));
    cx.globalCompositeOperation = "source-over";
    // labels
    cx.textAlign = "center"; cx.textBaseline = "middle";
    const fs = ph ? 12 : 14; cx.font = `500 ${fs}px "Product Sans", "PS-fallback", system-ui, sans-serif`;
    ring.forEach(q => { const k = sm(.35 + q.i * .05, .75 + q.i * .05, p); if (!k) return; cx.globalAlpha = a * k; cx.fillStyle = q.on ? "#FFB477" : "rgba(244,239,233,.78)"; cx.fillText(q.l, q.x, q.y + (q.y < my ? -22 : 24)); });
    const biz = (lead.business || "Your business").slice(0, 32), fl = lead.fn || "AI at work", lab = `${biz} · ${fl}`, k = sm(.15, .55, p);
    if (k) { const F = ph ? 15 : 19; cx.font = `700 ${F}px "Product Sans", "PS-fallback", system-ui, sans-serif`; let s = lab; while (cx.measureText(s).width > W * .86 && s.length > 8) s = s.slice(0, -2);
      if (s !== lab) s = s.trim() + "…"; const w = cx.measureText(s).width + 28, y = my + (ph ? 52 : 62);
      cx.globalAlpha = a * k; cx.fillStyle = "rgba(7,7,7,.82)"; cx.beginPath(); cx.roundRect ? cx.roundRect(mx - w / 2, y - F, w, F * 2, F) : cx.rect(mx - w / 2, y - F, w, F * 2); cx.fill();
      cx.strokeStyle = "rgba(255,150,51,.55)"; cx.lineWidth = 1; cx.stroke(); cx.fillStyle = "#FFF4EA"; cx.fillText(s, mx, y + 1); }
  }


  // ---- stage 5: you wake up ----
  function wake() {
    if (!gt) return; setStage("wake"); cancelAnimationFrame(raf); raf = 0; mode = "off";
    $(".gt-cap", gt).classList.remove("on");
    $(".gt-wake", gt).removeAttribute("aria-hidden");
    $(".gt-flash", gt).classList.remove("on"); gt.classList.add("gt-sunrise", "gt-w1on");
    later(1100, () => gt.classList.add("gt-day"));
    later(2050, () => finish(false));
  }

  function finish(skipped) {
    if (!gt || gt.classList.contains("gt-out")) return;
    timers.forEach(clearTimeout); timers = [];
    if (lead && !signed()) { // a skip before the save timer fired still records the pledge
      if (lead.id == null) lead.pending = true; R.store("gavs-pledge", lead); window.dispatchEvent(new CustomEvent("gavs:lead", {detail: lead})); try { R.paintGifts && R.paintGifts(); } catch (e) {} }
    gt.classList.add("gt-out");
    setTimeout(close, skipped ? 380 : 450);
  }
  function close() {
    cancelAnimationFrame(raf); raf = 0; mode = "off"; parts.length = 0;
    removeEventListener("resize", size); if (window.visualViewport) visualViewport.removeEventListener("resize", vv);
    restore.forEach(el => { el.inert = false; }); restore = [];
    const main = $("main"); if (main) main.removeAttribute("aria-hidden");
    html.classList.remove("gt-lock"); gt.remove(); gt = null; cv = cx = null; G = null;
    scrollTo(0, 0);
    if (lead && R.toast) R.toast("Pledged. Tool 7 is unlocked: the whole AI Asset Pack.");
  }

  // ---- focus: trapped in the gate; Escape only skips the dive ----
  function onKey(e) {
    gest = true;
    if (e.key === "Escape") { e.preventDefault(); if (stage === "dive" || stage === "wake") finish(true); return; }
    if (stage === "form" && /^[a-f]$/i.test(e.key) && !e.metaKey && !e.ctrlKey && !/INPUT/.test(e.target.tagName)) { // letter keys pick options, like a typeform
      const b = $$(".gt-o", cur())["abcdef".indexOf(e.key.toLowerCase())]; if (b) { e.preventDefault(); b.click(); b.focus(); } return; }
    if (e.key !== "Tab") return;
    const f = $$("button, input, select, [tabindex]", gt).filter(el => !el.disabled && el.tabIndex >= 0 && !el.closest("[inert],[hidden]") && el.getClientRects().length && getComputedStyle(el).visibility !== "hidden");
    if (!f.length) return e.preventDefault();
    const i = f.indexOf(D.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (i === -1 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); }
  }

  function open(toForm) {
    if (signed()) return false;
    if (gt) { if (stage === "load" || stage === "choose" || stage === "stay") { gest = true; preload(); gt.classList.add("gt-ready", "gt-crack"); mode = "rain"; openForm(); } return true; }
    mode = "worm"; Object.assign(rain, {speed: 1, grey: 0, greyT: 0, pour: 0, pourT: 0, dim: 1}); lead = null; step = 0;
    Object.assign(ans, {name: "", business: "", rev: "", target: "", goals: [], phone: "", email: ""});
    build();
    if (toForm) { gest = true; preload(); mode = "rain"; if (calm) staticRain(); gt.classList.add("gt-ready", "gt-crack"); openForm(); } else loader();
    return true;
  }
  window.GAVS_GATE = {open: () => open(true)};
  open(false);
})();
