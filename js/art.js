/* Custom vector art, drawn by your scroll. Each SVG gets --p (0 to 1) from how far it has travelled up the screen;
   CSS turns --p into line drawing, bars growing and pieces arriving. Phones get the same art, sized for one hand. */
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const L = 'pathLength="1"';

  const CH = [
    // 1. how AI works: it picks the next word by probability
    `<svg viewBox="0 0 340 190" class="art a1" data-scrub role="img" aria-label="AI picking the next word: order 62 percent, time 23 percent, patience 9 percent">
      <rect x="8" y="10" width="324" height="44" rx="12" class="box"/>
      <text x="24" y="38" class="tx">Thank you for your</text><rect x="196" y="23" width="3" height="20" class="caret"/>
      ${[["order", .62, 78], ["time", .23, 118], ["patience", .09, 158]].map(([w, v, y], i) => `
      <g class="row" style="--t:${.15 + i * .12}"><text x="14" y="${y + 6}" class="tw${i ? "" : " win"}">${w}</text>
      <rect x="104" y="${y - 9}" width="190" height="18" rx="9" class="track"/><rect x="104" y="${y - 9}" width="190" height="18" rx="9" class="bar${i ? "" : " win"}" style="--w:${v}"/>
      <text x="334" y="${y + 6}" text-anchor="end" class="pc">${Math.round(v * 100)}%</text></g>`).join("")}
    </svg>`,
    // 2. talking to AI: a brief goes in, a draft comes back
    `<svg viewBox="0 0 340 190" class="art a2" data-scrub role="img" aria-label="A chat: you send a clear brief, AI sends back a draft">
      <g class="piece" style="--t:.05"><path ${L} class="ln" d="M120 14h196a12 12 0 0 1 12 12v30a12 12 0 0 1-12 12H140l-14 12v-12h-6a12 12 0 0 1-12-12V26a12 12 0 0 1 12-12z"/>
      <path d="M120 14h196a12 12 0 0 1 12 12v30a12 12 0 0 1-12 12H140l-14 12v-12h-6a12 12 0 0 1-12-12V26a12 12 0 0 1 12-12z" class="fillo"/>
      <text x="126" y="38" class="bt">Follow up Suresh. Warm.</text><text x="126" y="56" class="bt">3 lines. Kannada.</text></g>
      <g class="piece" style="--t:.35"><path ${L} class="ln" d="M24 96h196a12 12 0 0 1 12 12v52a12 12 0 0 1-12 12H24a12 12 0 0 1-12-12v-52a12 12 0 0 1 12-12z"/>
      <circle cx="30" cy="114" r="7" class="dot"/>
      <path ${L} class="ln type" style="--t:.45" d="M46 114h150"/><path ${L} class="ln type" style="--t:.55" d="M28 134h178"/><path ${L} class="ln type" style="--t:.65" d="M28 154h120"/></g>
      <g class="piece" style="--t:.75"><rect x="250" y="134" width="78" height="30" rx="15" class="send"/><text x="289" y="154" text-anchor="middle" class="st2">Send</text></g>
    </svg>`,
    // 3. make AI yours: your apps wire into one assistant
    `<svg viewBox="0 0 340 190" class="art a3" data-scrub role="img" aria-label="Your apps connected to Claude: mail, drive, sheets, chat, calendar, files">
      ${[[50, 40, "Mail"], [170, 22, "Drive"], [290, 40, "Sheets"], [50, 150, "Chat"], [170, 168, "Calendar"], [290, 150, "Files"]].map(([x, y, t], i) => `
      <path ${L} id="w${i}" class="ln wire" style="--t:${.08 + i * .08}" d="M170 95 Q ${(170 + x) / 2 + (i % 2 ? 18 : -18)} ${(95 + y) / 2} ${x} ${y}"/>
      <g class="piece" style="--t:${.2 + i * .08}"><rect x="${x - 30}" y="${y - 13}" width="60" height="26" rx="13" class="chip"/><text x="${x}" y="${y + 5}" text-anchor="middle" class="ct">${t}</text></g>
      <circle r="3.5" class="spark"><animateMotion dur="${2.4 + i * .3}s" repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1" calcMode="linear"><mpath href="#w${i}"/></animateMotion></circle>`).join("")}
      <circle cx="170" cy="95" r="30" class="hub"/><circle cx="170" cy="95" r="30" class="hubring"/><text x="170" y="101" text-anchor="middle" class="ht">Claude</text>
    </svg>`,
    // 4. the secrets: the blindfold comes off, then one Claude becomes a team (PREQUATE TURBO)
    `<svg viewBox="0 0 340 190" class="art a4" data-scrub role="img" aria-label="Give AI eyes, then use PREQUATE TURBO to run a team of Claudes">
      <g transform="translate(78 95)"><path ${L} class="ln" d="M-62 0C-40-36 40-36 62 0C40 36-40 36-62 0z"/>
      <circle r="18" class="iris"/><circle r="8" class="pupil"/><circle cx="-5" cy="-5" r="3" class="glint"/>
      <g class="blind"><rect x="-74" y="-12" width="148" height="24" rx="6"/><text y="5" text-anchor="middle">BLIND</text></g>
      <text y="62" text-anchor="middle" class="cap">Search · Thinking · Screenshots</text></g>
      <g transform="translate(250 95)"><circle r="16" class="node main"/><text y="5" text-anchor="middle" class="nt">AI</text>
      ${[-70, -35, 0, 35, 70].map((a, i) => { const r = 62, x = Math.cos((a - 0) * Math.PI / 180) * r * .9, y = Math.sin(a * Math.PI / 180) * r; return `
      <path ${L} class="ln fan" style="--t:${.5 + i * .06}" d="M14 0L${x.toFixed(0)} ${y.toFixed(0)}"/>
      <g class="piece" style="--t:${.58 + i * .06}"><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="10" class="node"/></g>`; }).join("")}
      <text y="80" text-anchor="middle" class="cap">PREQUATE TURBO: a team on one job</text></g>
    </svg>`
  ];

  const FN = {
    sales: `<path ${L} d="M8 14h34a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6H24l-10 8v-8H8a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6z"/><path ${L} d="M40 50a14 14 0 1 0 14-14"/><path ${L} d="M54 30v6h-6"/>`,
    mkt: `<path ${L} d="M8 26v12h8l22 12V14L16 26z"/><path ${L} d="M16 38l4 14h7l-3-12"/><path ${L} d="M46 24c4 4 4 12 0 16"/><path ${L} d="M52 18c8 8 8 20 0 28"/>`,
    cash: `<circle ${L} cx="26" cy="32" r="20"/><path ${L} d="M18 22h16M18 29h16M22 22c8 0 8 14 0 14h-4l12 10"/><path ${L} d="M50 12v20M44 18l6-6 6 6"/>`,
    schemes: `<path ${L} d="M14 6h26l12 12v40H14z"/><path ${L} d="M40 6v12h12"/><path ${L} d="M22 28h20M22 36h20M22 44h10"/><circle ${L} cx="44" cy="48" r="9"/><path ${L} d="M40 48l3 3 6-6"/>`,
    people: `<circle ${L} cx="22" cy="22" r="8"/><path ${L} d="M8 50c0-10 6-16 14-16s14 6 14 16"/><circle ${L} cx="44" cy="26" r="7"/><path ${L} d="M36 38c3-2 5-3 8-3 7 0 12 5 12 14"/>`,
    monday: `<path ${L} d="M8 56h50"/><path ${L} d="M8 56V8"/><path ${L} d="M12 46l12-12 10 8 18-22"/><path ${L} d="M44 20h8v8"/>`
  };

  // place chapter art in each AI school chapter header
  $$(".school .chead").forEach((h, i) => { if (!CH[i]) return; const w = document.createElement("div"); w.className = "artw"; w.innerHTML = CH[i]; h.appendChild(w); h.classList.add("has-art"); });
  // place a drawn icon on each function screen
  $$(".fn").forEach(s => { const id = (s.dataset.id || "").replace(/^f-/, ""), rl = s.querySelector(".rl"); if (!FN[id] || !rl) return;
    const g = document.createElement("div"); g.className = "fglyph"; g.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true">${FN[id]}</svg>`; rl.prepend(g); });
  // an orange ribbon behind every screen, drawn by the scroll
  const RIB = ["M-20 120 C 220 20, 420 260, 700 140 S 1100 40, 1460 180", "M-20 300 C 300 420, 520 60, 820 220 S 1200 380, 1460 120", "M-20 60 C 180 260, 560 300, 760 120 S 1180 -20, 1460 260"];
  $$(".sc").forEach((s, i) => { if (s.classList.contains("cover")) return; const r = document.createElement("div"); r.className = "ribbon"; r.setAttribute("aria-hidden", "true");
    r.innerHTML = `<svg viewBox="0 0 1440 400" preserveAspectRatio="none" data-scrub><path ${L} d="${RIB[i % 3]}"/><path ${L} class="r2" d="${RIB[(i + 1) % 3]}"/></svg>`; s.prepend(r); });

  // scroll drives --p on everything marked data-scrub
  const items = $$("[data-scrub]"); let ticking = false;
  const run = () => { ticking = false; const vh = innerHeight; items.forEach(el => { const b = el.getBoundingClientRect(); if (b.bottom < -50 || b.top > vh + 50) return;
    const p = Math.max(0, Math.min(1, (vh * .95 - b.top) / (vh * .55 + b.height * .4))); el.style.setProperty("--p", p.toFixed(3)); }); };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, {passive: true}); addEventListener("resize", run); run();
  document.addEventListener("click", e => { if (e.target.closest("[data-tab],[data-step],[data-go]")) setTimeout(run, 60); });
})();
