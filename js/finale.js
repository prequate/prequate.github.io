/* Finale: through a wormhole, out into the Prequate spiral; an electron falls along it to the centre, the light opens onto
   the office photo and settles into "What one of us learns, all of us keep." Scroll scrubs every phase (a sticky stage in a
   300svh section); "Play the ending" auto-scrolls the same path. Reduced motion shows the final frame with a fade.
   Load before js/gavs.js: the deck builds its rail and counters from the sections that exist when it runs. */
(() => {
  const deck = document.getElementById("deck"); if (!deck) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SITE = "https://ai.builtatprequate.com";
  const WA = "https://wa.me/?text=" + encodeURIComponent("Sharing the Prequate AI masterclass. Free AI tools for our business, worth a look for our team: " + SITE);

  // ---- the spiral: Archimedean, outside in, with an arc-length table so dots and the electron move by true distance ----
  const TURNS = 4.6, R0 = 455, R1 = 8, N = 620, P = [], L = [0];
  for (let i = 0; i <= N; i++) { const u = i / N, a = -Math.PI / 2 + u * TURNS * 2 * Math.PI, r = R0 + (R1 - R0) * u; P.push([r * Math.cos(a), r * Math.sin(a)]); }
  for (let i = 1; i <= N; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const TOT = L[N];
  const at = f => { const s = f * TOT; let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] < s) lo = m; else hi = m; }
    const k = (s - L[lo]) / ((L[hi] - L[lo]) || 1); return [P[lo][0] + (P[hi][0] - P[lo][0]) * k, P[lo][1] + (P[hi][1] - P[lo][1]) * k]; };
  const d = "M" + P.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L");
  const ND = 34, DF = Array.from({length: ND}, (_, i) => (i + 1) / (ND + 1));
  const dots = DF.map((f, i) => { const [x, y] = at(f); return `<circle class="fin-dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(4.2 + (i % 3) * 1.2).toFixed(1)}"/>`; }).join("");

  let wi = 0; const w = s => `<span class="fin-w" style="--i:${wi++}">${s}</span>`;
  const line = ["What", "one", "of", "us", "learns,"].map(w).join(" ") + " <em>" + ["all", "of", "us", "keep."].map(w).join(" ") + "</em>";

  const sec = document.createElement("section");
  sec.className = "sc t-dark fin"; sec.dataset.id = "finale"; sec.dataset.title = "What one of us learns"; sec.dataset.seg = "Close"; sec.dataset.do = "Stay for the last minute.";
  sec.innerHTML = `<div class="in"><div class="fin-stage">
  <div class="fin-scene"><div class="fin-ph"><img src="/img/office-walk.jpg" alt="Two Prequate partners walking outside the Jayanagar office" width="1203" height="1161" loading="lazy" decoding="async"><i class="fin-hi"></i><i class="fin-lo"></i><i class="fin-gr"></i></div><i class="fin-scrim"></i></div>
  <canvas class="fin-cv" aria-hidden="true"></canvas>
  <svg class="fin-sp" viewBox="-500 -500 1000 1000" aria-hidden="true">
    <defs><radialGradient id="fin-eg"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".22" stop-color="#FFE9D2"/><stop offset=".55" stop-color="#FF9633" stop-opacity=".5"/><stop offset="1" stop-color="#F96900" stop-opacity="0"/></radialGradient>
    <radialGradient id="fin-cg"><stop offset="0" stop-color="#FFF4E8"/><stop offset=".3" stop-color="#FF9633" stop-opacity=".7"/><stop offset="1" stop-color="#F96900" stop-opacity="0"/></radialGradient></defs>
    <circle class="fin-core" r="170" fill="url(#fin-cg)"/>
    <path class="fin-glow" d="${d}" pathLength="1"/><path class="fin-line" d="${d}" pathLength="1"/>
    <g>${dots}</g>
    <path class="fin-tr1" d="${d}" pathLength="1"/><path class="fin-tr2" d="${d}" pathLength="1"/>
    <g class="fin-e" opacity="0"><circle r="46" fill="url(#fin-eg)"/><circle r="6" fill="#FFFFFF"/></g>
  </svg>
  <div class="fin-end">
    <h2 class="fin-h">${line}</h2>
    <div class="fin-acts"><button type="button" class="fin-btn fin-ai" data-myai><span>Open in my AI</span><svg aria-hidden="true"><use href="#i-arrow"/></svg></button><a class="fin-btn fin-go" href="#desk">Open my AI desk</a><a class="fin-btn fin-sh" href="${WA}" target="_blank" rel="noopener">Share this with my team</a><a class="fin-btn fin-sh fin-cr" href="https://startups.builtatprequate.com" target="_blank" rel="noopener">Claim free startup credits</a></div>
    <p class="fin-legal">© 2026 <a href="https://www.prequateadvisory.com/" target="_blank" rel="noopener">Prequate Advisory</a>, by <a href="https://www.linkedin.com/in/tanmayaroraaa/" target="_blank" rel="noopener author">Tanmay Arora</a>. Prequate™ and Prequate Protocols™ are trademarks of Prequate Advisory. Keep this notice when you use or share this.</p>  </div>
  <button class="fin-play" type="button"><svg aria-hidden="true"><use href="#i-play"/></svg><span>Play the ending</span></button>
</div></div>`;
  deck.appendChild(sec);

  // ---- the last screen: every signature on the pledge wall, the live count and share (the credit is the static footer in index.html) ----
  // Reads gavs_live_pledge_wall through the deck's runtime (read only). Never invents a count: offline shows only this phone's own pledge.
  const INVITE = "I signed the Bharat AI Pledge at the Prequate AI masterclass. Free Prequate AI tools for your business, and every signature:";
  const wl = document.createElement("section");
  wl.className = "sc wl"; wl.dataset.id = "wall"; wl.dataset.title = "Every signature"; wl.dataset.seg = "Close"; wl.dataset.do = "Find your name. Then bring one more.";
  wl.innerHTML = `<div class="in">
  <p class="kick"><i></i>The Bharat AI Pledge</p>
  <h2 class="disp">Everyone who <em>signed.</em></h2>
  <p class="wl-n" aria-live="polite"></p>
  <ul class="wl-sigs" aria-label="Signatures on the pledge"></ul>
  <p class="wl-close">Every name here made the same promise: AI at work in their business within 7 days. Now bring one more.</p>
  <div class="wl-acts">
    <a class="fin-btn wl-wa" href="https://wa.me/?text=${encodeURIComponent(INVITE + " " + SITE)}" target="_blank" rel="noopener">Share on WhatsApp</a>
    <a class="fin-btn wl-mail" href="mailto:?subject=${encodeURIComponent("The Bharat AI Pledge · Prequate AI masterclass")}&amp;body=${encodeURIComponent(INVITE + " " + SITE)}">Share by email</a>
    <button type="button" class="fin-btn wl-native" hidden>More ways to share</button>
  </div>
  <aside class="wl-hi" aria-labelledby="wl-hi-h">
    <h3 id="wl-hi-h">Come build <em>Bharat</em> with us.</h3>
    <p>Want to talk to a person? We read every note.</p>
    <p class="wl-hi-a"><a href="https://www.linkedin.com/company/prequate/" target="_blank" rel="noopener noreferrer">Say hello on LinkedIn</a><a href="mailto:tanmay@prequate.one?subject=${encodeURIComponent("Hello from the AI masterclass")}">Write to Tanmay</a></p>
  </aside>
</div>`; /* 8 Dec, user: no SOS button; a very soft way to reach a human, at the very end */
  deck.appendChild(wl);
  {
    const nat = wl.querySelector(".wl-native"), list = wl.querySelector(".wl-sigs"), cnt = wl.querySelector(".wl-n");
    if (navigator.share) { nat.hidden = false; nat.addEventListener("click", () => navigator.share({title: "The Bharat AI Pledge", text: INVITE, url: SITE}).catch(() => {})); }
    const FONTS = ["wl-f0", "wl-f1", "wl-f2"]; // the gate's three signature hands (js/gate.js), sized in css/finale.css
    let lastK = null, vis = false;
    const paint = wall => {
      let mine = null; try { mine = JSON.parse(localStorage.getItem("gavs-pledge") || "null"); } catch (e) {}
      const signed = !!(mine && mine.name);
      // the same filter and count rule as Bharat's chip (js/chip.js), so the two numbers on this page agree
      let rows = [], n = null;
      if (wall && Array.isArray(wall.list)) { const own = wall.list.filter(p => p && p.fn !== "funding"); rows = own.filter(p => p.name);
        n = Math.max(0, (wall.n || 0) - (wall.list.length - own.length), own.length); }
      let k = signed && mine.id != null ? rows.findIndex(x => x.id === mine.id) : -1;
      if (signed && k < 0 && (mine.id == null || rows.every(x => x.id < mine.id))) { rows.push({id: mine.id, name: mine.name}); k = rows.length - 1; if (n != null) n++; }
      const key = JSON.stringify([n, rows.map(r => r.id + r.name), k]); if (key === lastK) return; lastK = key;
      cnt.textContent = n == null ? "" : n === 0 ? "Yours can be the first signature." : n === 1 ? "1 person has signed." : `${n.toLocaleString("en-IN")} people have signed.`;
      wl.classList.toggle("wl-many", rows.length > 40); wl.classList.toggle("wl-lots", rows.length > 150);
      list.replaceChildren(...rows.map((r, i) => { const li = document.createElement("li");
        li.className = "wl-sig " + FONTS[i === k ? (mine.sig | 0) % 3 : Math.abs(r.id | 0) % 3] + (i === k ? " me" : "");
        li.textContent = r.name; if (i === k) li.setAttribute("aria-label", r.name + ", your signature"); return li; }));
    };
    const pull = () => { const R = window.GAVS_RT; if (!R || !R.read) return paint(null); R.read("wall").then(paint, () => { if (lastK == null) paint(null); }); };
    new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) pull(); }, {rootMargin: "300px"}).observe(wl);
    setInterval(() => { if (vis && !document.hidden) pull(); }, 10000);
    addEventListener("gavs:lead", () => { lastK = null; if (vis) pull(); });
  }

  const q = s => sec.querySelector(s), stage = q(".fin-stage"), end = q(".fin-end"), play = q(".fin-play");
  // The AI desk is another builder's section; use the deck's curtain cut when it is there, the plain anchor otherwise.
  q(".fin-go").addEventListener("click", e => { const rt = window.GAVS_RT; if (rt && rt.go && document.querySelector('[data-id="desk"]')) { e.preventDefault(); rt.go("desk"); } });

  if (calm) {
    sec.classList.add("fin-calm"); stage.style.setProperty("--q", 1); stage.style.setProperty("--ui", 1); stage.style.setProperty("--rv", 1.4); stage.classList.add("fin-ready");
    new IntersectionObserver(es => { if (es[0].isIntersecting) sec.classList.add("fin-seen"); }, {threshold: .25}).observe(sec);
    return;
  }

  const cv = q(".fin-cv"), cx2 = cv.getContext("2d"), line1 = q(".fin-line"), glow = q(".fin-glow"), tr1 = q(".fin-tr1"), tr2 = q(".fin-tr2"), el = q(".fin-e"), core = q(".fin-core"), dotEl = [...sec.querySelectorAll(".fin-dot")];
  const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, seg = (p, a, b) => cl((p - a) / (b - a)), sm = x => x * x * (3 - 2 * x);
  let W = 0, H = 0, M = 1, dpr = 1;
  function size() { const w2 = stage.clientWidth, h2 = stage.clientHeight; if (w2 === W && h2 === H) return; W = w2; H = h2; M = Math.min(W, H); dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  addEventListener("resize", size);

  // tunnel: rings and streaks at a depth z, projected as F / z so they rush toward you; the throat bends with time
  const rings = Array.from({length: 30}, (_, i) => ({z: (i + 1) / 30, c: i % 7 === 3 ? "#FFE3C4" : i % 3 ? "#FF9633" : "#F96900", dash: i % 3 === 1, s: Math.random() < .5 ? -1 : 1}));
  const streaks = Array.from({length: innerWidth < 600 ? 90 : 160}, () => ({a: Math.random() * 6.283, k: .55 + Math.random() * .9, z: Math.random()}));
  const embers = Array.from({length: 34}, () => ({x: Math.random(), y: Math.random(), v: 6 + Math.random() * 14, r: .6 + Math.random() * 1.3, ph: Math.random() * 6.283, a: .2 + Math.random() * .5}));
  let T = 0;
  const bend = z => [Math.sin(T * .55 + z * 2.6) * z * M * .16, Math.cos(T * .43 + z * 2.2) * z * M * .1];
  function tunnel(a, v, dt) {
    const c = cx2, F = M * .07, X = W / 2, Y = H / 2, dz = v * dt * .35;
    const [fx, fy] = bend(1), g = c.createRadialGradient(X + fx, Y + fy, 0, X + fx, Y + fy, M * .42);
    g.addColorStop(0, "rgba(255,226,196,.9)"); g.addColorStop(.18, "rgba(255,150,51,.45)"); g.addColorStop(1, "rgba(249,105,0,0)");
    c.globalAlpha = a; c.fillStyle = g; c.fillRect(X + fx - M * .42, Y + fy - M * .42, M * .84, M * .84);
    rings.forEach(r => { r.z -= dz; if (r.z <= .04) r.z += 1; const z = r.z, rad = F / z, al = a * cl((1 - z) / .3) * cl((z - .04) / .1) * .8; if (al < .01) return;
      const [ox, oy] = bend(z); c.globalAlpha = al; c.strokeStyle = r.c; c.lineWidth = Math.min(7, .5 + .28 / z);
      if (r.dash) { c.setLineDash([rad * .9, rad * .45]); c.lineDashOffset = -T * rad * .9 * r.s; }
      c.beginPath(); c.arc(X + ox, Y + oy, rad, 0, 6.283); c.stroke(); if (r.dash) c.setLineDash([]); });
    // streaks: one stroke per alpha bucket instead of one per streak
    c.strokeStyle = "#FFE9D2"; c.lineWidth = 1.2; const len = .03 + v * .05, B = [[], [], [], []];
    streaks.forEach(s => { s.z -= dz * 1.3; if (s.z <= .03) { s.z += 1; s.a = Math.random() * 6.283; } const z0 = s.z; if (z0 > .92) return; B[Math.min(3, (1 - z0) * 4 | 0)].push(s); });
    B.forEach((bk, i) => { if (!bk.length) return; c.globalAlpha = a * (i + .5) / 4 * .85; c.beginPath();
      bk.forEach(s => { const z0 = s.z, z1 = z0 + len, [o0x, o0y] = bend(z0), [o1x, o1y] = bend(z1), ca = Math.cos(s.a) * s.k * F, sa = Math.sin(s.a) * s.k * F;
        c.moveTo(X + o0x + ca / z0, Y + o0y + sa / z0); c.lineTo(X + o1x + ca / z1, Y + o1y + sa / z1); }); c.stroke(); });
  }
  function emb(a, dt) { const c = cx2; c.fillStyle = "#FFC48A";
    embers.forEach(e => { e.y -= e.v * dt / H; if (e.y < -.02) { e.y = 1.02; e.x = Math.random(); } const x = (e.x + Math.sin(T * .5 + e.ph) * .01) * W, y = e.y * H;
      c.globalAlpha = a * e.a * (.6 + .4 * Math.sin(T * 2 + e.ph)); c.beginPath(); c.arc(x, y, e.r, 0, 6.283); c.fill(); }); }

  // arrival: a burst of light, a shock ring and a flash, timed (not scrubbed) so it lands like a hit
  let burst = null;
  function boom(now) { burst = {t0: now, ps: Array.from({length: W < 600 ? 80 : 130}, () => ({a: Math.random() * 6.283, s: (.25 + Math.random() * .9) * M * 1.1, r: .8 + Math.random() * 2, w: Math.random() < .4}))}; chime(); }
  function drawBurst(now) { const e = (now - burst.t0) / 1000, c = cx2, X = W / 2, Y = H / 2; if (e > 2.4) { burst = null; return; }
    if (e < .7) { const g = c.createRadialGradient(X, Y, 0, X, Y, M * .9); g.addColorStop(0, "rgba(255,244,232,1)"); g.addColorStop(.3, "rgba(255,150,51,.5)"); g.addColorStop(1, "rgba(249,105,0,0)"); c.globalAlpha = .7 * (1 - e / .7); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    const sr = M * .06 + (1 - Math.exp(-e * 2.2)) * Math.hypot(W, H) * .6; c.globalAlpha = Math.max(0, .9 * (1 - e / 1.3)); c.strokeStyle = "#FFD2A6"; c.lineWidth = 2 + 6 * Math.max(0, 1 - e); c.beginPath(); c.arc(X, Y, sr, 0, 6.283); c.stroke();
    burst.ps.forEach(p => { const dist = p.s * (1 - Math.exp(-e * 2.6)), al = Math.max(0, 1 - e / 2); if (!al) return; c.globalAlpha = al; c.fillStyle = p.w ? "#FFF4E8" : "#FF9633"; c.beginPath(); c.arc(X + Math.cos(p.a) * dist, Y + Math.sin(p.a) * dist, p.r * (1 + (1 - al)), 0, 6.283); c.fill(); }); }

  // sound: a soft rising tone at the centre, only after a real gesture and only if the deck's sound is on
  let ac = null, gest = false; const mark = () => { gest = true; };
  addEventListener("pointerdown", mark, {capture: true, passive: true}); addEventListener("keydown", mark, {capture: true});
  function chime() {
    let s = "on"; try { s = localStorage.getItem("pq-sound") || "on"; } catch (e) {}
    if (/^(off|false|0)$/.test(s) || !(gest || (navigator.userActivation && navigator.userActivation.hasBeenActive))) return;
    try { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = ac || new A(); if (ac.state === "suspended") ac.resume();
      const n = ac.currentTime, g = ac.createGain(), f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.setValueAtTime(900, n); f.frequency.exponentialRampToValueAtTime(3200, n + 1.4);
      g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(.11, n + .35); g.gain.exponentialRampToValueAtTime(.0001, n + 2.6); f.connect(g); g.connect(ac.destination);
      [[196, "sine", 1], [294, "triangle", .45], [392, "sine", .3]].forEach(([hz, ty, v]) => { const o = ac.createOscillator(), og = ac.createGain(); o.type = ty; o.frequency.setValueAtTime(hz, n); o.frequency.exponentialRampToValueAtTime(hz * 2, n + 1.5); og.gain.value = v; o.connect(og); og.connect(f); o.start(n); o.stop(n + 2.7); });
    } catch (e) {}
  }

  // tap to play: drive the page's own scroll so the scrub stays the single source of truth; any user scroll takes over
  let auto = 0;
  const span = () => sec.offsetHeight - stage.offsetHeight;
  const stop = () => { if (auto) cancelAnimationFrame(auto); auto = 0; };
  play.addEventListener("click", () => { const r = sec.getBoundingClientRect(), y0 = scrollY, y1 = scrollY + r.top + span(), dur = Math.max(2500, 12000 * (y1 - y0) / span()), t0 = performance.now();
    gest = true; stop(); play.classList.add("off");
    const step = now => { const k = cl((now - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; scrollTo({top: y0 + (y1 - y0) * e, behavior: "instant"}); auto = k < 1 ? requestAnimationFrame(step) : 0; };
    auto = requestAnimationFrame(step); });
  ["wheel", "touchstart", "keydown"].forEach(ev => addEventListener(ev, stop, {passive: true}));
  // keyboard users who tab into the actions before the scene has played land on the finished frame
  end.addEventListener("focusin", () => { if (!stage.classList.contains("fin-ready")) { stop(); scrollTo({top: scrollY + sec.getBoundingClientRect().top + span(), behavior: "instant"}); } });

  // the frame: scroll progress p in [0,1] drives every phase
  let run = false, raf = 0, last = 0, lastP = 0, vel = 0, arrived = false, ready = false, playOff = false;
  const set = (k, v) => stage.style.setProperty(k, v.toFixed(4));
  function frame(now) {
    raf = 0; if (!run) return; size();
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; T += dt;
    const r = sec.getBoundingClientRect(), p = cl(-r.top / Math.max(1, span()));
    vel = vel * .88 + ((p - lastP) / dt) * .12; lastP = p;

    const tun = 1 - sm(seg(p, .2, .36)), spIn = sm(seg(p, .16, .3)), draw = sm(seg(p, .18, .44)), t = Math.pow(seg(p, .44, .7), 1.25),
      out = sm(seg(p, .71, .84)), rv = sm(seg(p, .7, .86)), qq = seg(p, .76, .9), ui = sm(seg(p, .86, .93));
    set("--so", spIn * (1 - out)); set("--ss", (2.4 - 1.4 * sm(seg(p, .14, .34))) * (1 + out * 1.6)); set("--rot", p * 70 - 20);
    set("--rv", rv); set("--q", qq); set("--ui", ui);
    const off = (1 - draw).toFixed(4); line1.style.strokeDashoffset = off; glow.style.strokeDashoffset = off;
    // the electron: on the spiral at fraction t, trails as short dashes behind it
    if (t > 0 && t < 1) { const [x, y] = at(t); el.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(1 + t * .6).toFixed(3)})`); el.setAttribute("opacity", "1");
      tr1.style.strokeDashoffset = (-(t - .1)).toFixed(4); tr2.style.strokeDashoffset = (-(t - .035)).toFixed(4); tr1.style.opacity = tr2.style.opacity = ""; }
    else { el.setAttribute("opacity", "0"); tr1.style.opacity = tr2.style.opacity = "0"; }
    core.style.opacity = (t * t * (1 - out) * .9).toFixed(3); core.setAttribute("r", (60 + 140 * t).toFixed(0));
    DF.forEach((f, i) => { const o = dotEl[i], on = draw >= f, lit = t >= f; if (o._on !== on) { o._on = on; o.classList.toggle("on", on); } if (o._lit !== lit) { o._lit = lit; o.classList.toggle("lit", lit); } });

    if (t >= 1 && !arrived) { arrived = true; boom(now); } else if (p < .68 && arrived) { arrived = false; burst = null; }
    const rd = ui > .4; if (rd !== ready) { ready = rd; stage.classList.toggle("fin-ready", rd); }
    const po = p > .64 || !!auto; if (po !== playOff) { playOff = po; play.classList.toggle("off", po); }

    const c = cx2; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.globalCompositeOperation = "lighter";
    if (tun > .005) tunnel(tun, .22 + 1.3 * sm(seg(p, 0, .26)) + Math.min(2.5, Math.abs(vel) * 5), dt);
    emb(.25 + .75 * rv, dt);
    if (rv > 0 && rv < 1) { c.globalAlpha = .8 * Math.sin(Math.PI * rv); c.strokeStyle = "#FF9633"; c.lineWidth = 2.5; c.beginPath(); c.arc(W / 2, H / 2, rv * .75 * Math.hypot(W, H) / Math.SQRT2, 0, 6.283); c.stroke(); }
    if (burst) drawBurst(now);
    c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  }
  new IntersectionObserver(es => { run = es[0].isIntersecting; if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } if (!run) stop(); }, {rootMargin: "80px"}).observe(sec);
})();
