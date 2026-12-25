/* Motion layer: opening title, curtain cuts between screens, cursor, magnetic buttons, ripples, staggered entrances.
   With "reduce motion" on, the same moments still happen as fades (CSS handles that), never as movement. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. opening title: letters rise, a counter runs, the panel wipes up into the cover
  const intro = document.createElement("div"); intro.id = "intro";
  intro.innerHTML = `<div class="ibg"></div><div class="iw"><p class="ik">Prequate AI masterclass · Bangalore Palace</p><h1 class="ih">${"PREQUATE".split("").map((c, i) => `<span style="--k:${i}">${c}</span>`).join("")}</h1><p class="it">The AI masterclass</p><div class="ibar"><i></i></div><b class="in0">0</b></div>`;
  document.body.appendChild(intro); document.documentElement.classList.add("intro-on");
  const n0 = $(".in0", intro), t0 = performance.now(), D = still ? 600 : 1500;
  (function tick(t) { const p = Math.min(1, (t - t0) / D); n0.textContent = Math.round(p * 100); if (p < 1) requestAnimationFrame(tick); })(t0);
  setTimeout(() => { intro.classList.add("out"); document.documentElement.classList.remove("intro-on"); document.documentElement.classList.add("intro-done"); }, D + 150);
  setTimeout(() => intro.remove(), D + 1400);

  // 2. curtain cut: an orange wipe carries you to the next screen, with its name
  const cut = document.createElement("div"); cut.id = "cut"; cut.innerHTML = `<i class="c1"></i><i class="c2"></i><b></b>`; document.body.appendChild(cut);
  let busy = false;
  window.GAVS_CUT = (jump, title) => {
    if (busy) { jump(); return; } busy = true; $("b", cut).textContent = title || "";
    cut.className = "in";
    setTimeout(() => { jump(); cut.className = "hold"; }, 430);
    setTimeout(() => { cut.className = "out"; }, 620);
    setTimeout(() => { cut.className = ""; busy = false; }, 1250);
  };

  // 3. staggered entrances: number every block inside each screen so they arrive one after another
  $$(".sc > .in").forEach(inn => [...inn.children].forEach((c, i) => { c.classList.add("st"); c.style.setProperty("--ci", Math.min(i, 8)); }));
  $$(".opts").forEach(o => [...o.children].forEach((b, i) => b.style.setProperty("--oi", i)));

  // 4. ripple from the exact point you tap
  document.addEventListener("pointerdown", e => {
    const b = e.target.closest(".opts button, .pbtn, .chap button, .tabs button, .pbch button, .tnav button, #tnext, #tprev"); if (!b) return;
    const r = b.getBoundingClientRect(), s = document.createElement("span"); s.className = "rip2";
    s.style.left = (e.clientX - r.left) + "px"; s.style.top = (e.clientY - r.top) + "px"; b.appendChild(s); setTimeout(() => s.remove(), 700);
  }, {passive: true});

  if (!fine || still) return;

  // 5. cursor: a dot and a lagging ring that grows over anything you can press
  const dot = document.createElement("div"), ring = document.createElement("div"); dot.id = "cdot"; ring.id = "cring"; ring.innerHTML = "<span></span>";
  document.body.append(dot, ring); document.documentElement.classList.add("has-cursor");
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  let gone = false; // hidden while the pointer is outside the window; any move brings it back (pointerenter on document is unreliable)
  addEventListener("pointermove", e => { if (gone) { gone = false; dot.style.opacity = ring.style.opacity = ""; } mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px,${my}px)`;
    const h = e.target.closest("button, a, input, select, textarea, [data-tab]"); ring.classList.toggle("hot", !!h);
    ring.classList.toggle("vote", !!(h && h.closest(".opts"))); $("span", ring).textContent = h && h.closest(".opts") ? "Vote" : ""; }, {passive: true});
  addEventListener("pointerdown", () => ring.classList.add("press")); addEventListener("pointerup", () => ring.classList.remove("press"));
  document.addEventListener("pointerout", e => { if (!e.relatedTarget) { gone = true; dot.style.opacity = ring.style.opacity = 0; } });
  (function loop() { rx += (mx - rx) * .16; ry += (my - ry) * .16; ring.style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(loop); })();

  // 6. magnetic buttons with a light that follows the pointer across them
  const MAG = ".opts button, .pbtn, .chap button, .tabs button, .chipb, #tnext, #tprev";
  document.addEventListener("pointermove", e => {
    const b = e.target.closest(MAG); if (!b) return; const r = b.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    b.style.setProperty("--px", x + "px"); b.style.setProperty("--py", y + "px");
    const k = b.closest(".opts") ? 8 : 5; b.style.translate = `${((x / r.width - .5) * k).toFixed(1)}px ${((y / r.height - .5) * k).toFixed(1)}px`;
  }, {passive: true});
  document.addEventListener("pointerout", e => { const b = e.target.closest(MAG); if (b && !b.contains(e.relatedTarget)) b.style.translate = ""; }, {passive: true});
})();
