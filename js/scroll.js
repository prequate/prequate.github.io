/* Scroll layer, after Prequate Varsity: the page moves with your scroll and the landing shows the room as it changes.
   Loaded last. It adds to the existing markup and never rewrites it:
   1. a live strip on the cover: the room's own numbers (gavs.js paints them into the page; this only reads them), a line
      that rotates through what the room is choosing, a moving grid and a scroll cue
   2. a progress line under the header, a fill on the current chapter, and the section rail as dashes on wide screens
   3. scrubbed entrances: kicker labels wipe open and cards slide up from alternating sides, tied to their own scroll
      position (transform only, so anything on screen is always readable)
   4. numbers count up the first time they come into view
   5. the honest deal pins while each line lights as you read, then the "But" lands
   6. two reels of the take-home tools drifting in opposite directions
   Reduced motion: no scrubbing, no pin, no reels moving; the live numbers still update, without the tick. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, deck = $("#deck");
  if (!deck) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const phone = () => innerWidth <= 760;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  const num = t => { const m = String(t || "").replace(/,/g, "").match(/\d+(\.\d+)?/); return m ? +m[0] : null; };
  root.classList.add("sl-on");
  if (calm) root.classList.add("sl-calm");

  /* ---------- 1. the cover comes alive ---------- */
  const cover = $('.sc[data-id="cover"]');
  const pills = [];
  if (cover) {
    const grid = document.createElement("div"); grid.className = "sl-grid"; grid.setAttribute("aria-hidden", "true"); grid.innerHTML = "<i></i>";
    cover.prepend(grid);
    const live = document.createElement("div"); live.className = "sl-live";
    live.innerHTML = `<div class="sl-pills" role="list" aria-label="The room right now"></div>
      <p class="sl-feed" aria-live="off"><span class="sl-fl"></span><span class="sl-fw"><span class="sl-ft"></span></span></p>`;
    const at = $(".cbtns", cover); if (at) at.after(live); else ($(".ctext", cover) || cover).appendChild(live);    const P = $(".sl-pills", live);
    // every value is read from the page, never made up: gavs.js paints the room's tally, pledge.js the pledge count
    const off = () => document.body.classList.contains("offline");
    const lead = () => { try { return JSON.parse(localStorage.getItem("gavs-pledge") || "null"); } catch (e) { return null; } };
    const answers = () => $$(".count[data-count]").reduce((a, el) => { const m = /^(\d[\d,]*) (answer|people|person)/.exec(el.textContent.trim()); return a + (m ? +m[1].replace(/,/g, "") : 0); }, 0);
    // the chip beside this strip counts the room plus this phone's pledge if it has not synced yet: match it, else pledge.js's count
    const pledged = () => { const b = $$(".cover .chipw b").find(x => /so far/.test(x.parentNode.textContent)); return b ? b.textContent.trim() : $("#pgn") ? $("#pgn").textContent.trim() : "…"; };
    const DEF = [
      {k: "room", label: () => off() ? "Live room" : "In the room", val: () => off() ? "Offline" : (num($("#ppl") && $("#ppl").textContent) || "…"), live: () => !off()},
      {k: "pledge", label: () => off() ? "Your pledge" : "Pledges signed", val: () => off() ? (lead() && lead().name ? "Signed" : "Not yet") : pledged()},
      {k: "answers", label: () => "Answers in", val: () => answers(), show: () => !off()},
      {k: "kit", label: () => "Your toolkit", val: () => ($("#giftn") ? $("#giftn").textContent.trim() : "0/7")},
      {k: "hours", label: () => "Your hours, priced", val: () => $("#cout").textContent.trim(), note: "a year · from your answer", show: () => $("#calc") && !$("#calc").hidden}
    ];
    DEF.forEach(d => { const el = document.createElement("div"); el.className = "sl-pill"; el.setAttribute("role", "listitem"); el.dataset.k = d.k;
      el.innerHTML = `<i aria-hidden="true"></i><span class="sl-pl"></span><b class="sl-pv"></b>${d.note ? `<small>${esc(d.note)}</small>` : ""}`; P.appendChild(el); pills.push({d, el, v: null}); });
    const paintPills = () => pills.forEach(p => { const show = p.d.show ? p.d.show() : true; p.el.hidden = !show; if (!show) return;
      $(".sl-pl", p.el).textContent = p.d.label(); p.el.classList.toggle("is-live", !!(p.d.live && p.d.live()));
      const v = String(p.d.val()); if (v === p.v) return; const was = p.v; p.v = v; const b = $(".sl-pv", p.el);
      tick(b, was, v); if (was !== null && !calm) { p.el.classList.remove("sl-bump"); void p.el.offsetWidth; p.el.classList.add("sl-bump"); } });

    // the feed: what the room is choosing, from the vote tallies on this page; before any votes, what AI can do from tomorrow
    let feed = [], fi = 0, fkey = "";
    const buildFeed = () => {
      const picks = $$("#mand button").map(b => ({k: ($(".k", b) || {}).textContent || "", d: (($(".d", b) || {}).textContent || "").replace(/^What if…\s*/, ""), n: +(($(".n", b) || {}).textContent || 0)}));
      const voted = picks.filter(x => x.n > 0).sort((a, b) => b.n - a.n);
      const verdicts = $$(".vc.has").map(v => `${($(".vh strong", v) || {}).textContent || ""}: the room says “${($(".vtop", v) || {}).textContent || ""}”${($(".vpc", v) || {}).textContent ? ` · ${$(".vpc", v).textContent}` : ""}`);
      if (voted.length || verdicts.length) return {label: "The room is choosing", lines: voted.map((x, i) => `#${i + 1} ${x.k} · ${x.n} ${x.n === 1 ? "pick" : "picks"}`).concat(verdicts)};
      return {label: "From tomorrow, AI can", lines: picks.map(x => `${x.k}: ${x.d}`)};
    };
    const fl = $(".sl-fl", live), ft = $(".sl-ft", live);
    const nextLine = () => { const f = buildFeed(), k = JSON.stringify(f); if (k !== fkey) { fkey = k; feed = f.lines; fl.textContent = f.label; if (fi >= feed.length) fi = 0; }
      if (!feed.length) { ft.textContent = ""; return; }
      const t = feed[fi++ % feed.length];
      if (calm) { ft.textContent = t; return; }
      ft.classList.add("sl-out"); setTimeout(() => { ft.textContent = t; ft.classList.remove("sl-out"); ft.classList.add("sl-in"); void ft.offsetWidth; ft.classList.remove("sl-in"); }, 260); };

    // only while the cover is on screen: refresh the numbers every 1.5 s and turn the feed every 3.2 s
    let pt = 0, ftm = 0, onCover = true;
    const start = () => { if (pt) return; paintPills(); nextLine(); pt = setInterval(paintPills, 1500); ftm = setInterval(nextLine, 3200); };
    const stop = () => { clearInterval(pt); clearInterval(ftm); pt = ftm = 0; };
    new IntersectionObserver(es => es.forEach(e => { onCover = e.isIntersecting; cover.classList.toggle("sl-vis", onCover); if (onCover && !document.hidden) start(); else stop(); })).observe(cover);
    document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else if (onCover) start(); });
    // a scroll cue until the reader moves
    const cue = document.createElement("div"); cue.className = "sl-cue"; cue.setAttribute("aria-hidden", "true"); cue.innerHTML = "<i></i><span>Scroll</span>";
    document.body.appendChild(cue);
  }

  // a number that changes rolls to its new value
  function tick(el, from, to) {
    const a = num(from), b = num(to);
    if (calm || a === null || b === null || a === b || !/^\D*\d[\d,]*(\.\d+)?\D*$/.test(to) || Math.abs(b - a) > 1e6) { el.textContent = to; return; }
    const pre = to.match(/^\D*/)[0], suf = to.match(/\D*$/)[0], dec = (to.split(".")[1] || "").replace(/\D.*/, "").length, t0 = performance.now(), fmt = v => pre + (dec ? v.toFixed(dec) : Math.round(v).toLocaleString("en-IN")) + suf;
    el._sl = to;
    const step = now => { if (el._sl !== to) return; const p = Math.min(1, (now - t0) / 700); el.textContent = p < 1 ? fmt(a + (b - a) * (1 - Math.pow(1 - p, 3))) : to; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  /* ---------- 2. progress: a line under the header, a fill on the current chapter, the rail as dashes ---------- */
  const bar = $(".bar"), chap = $("#chap");
  const line = document.createElement("i"); line.className = "sl-prog"; line.setAttribute("aria-hidden", "true");
  if (bar) bar.appendChild(line);

  /* ---------- 3-6. the scroll engine: positions are measured from layout (offsetTop ignores transforms), so a frame
     only reads scrollY and writes custom properties; nothing it writes can move what it measures ---------- */
  const pageTop = el => { let y = 0; for (let x = el; x; x = x.offsetParent) y += x.offsetTop; return y; };
  const items = [];   // {el, top, h, k, was, set?}
  const add = (el, k = .5, set) => { el.classList.add("sl-s"); items.push({el, top: 0, h: 0, k, was: -1, set}); };

  if (!calm) {
    // kicker labels wipe open, left to right
    $$(".sc:not(.fin) .kick").forEach(el => { el.classList.add("sl-wipe"); add(el, .3); });
    // cards: slide up from alternating sides as each one arrives (Varsity: the questions slide in from both sides)
    const CARDS = ".facts > .fact, .vs > .vsc, #mand > button, .verdicts > .vc, .map2 > div, .ex-card";
    const groups = new Map();
    $$(CARDS).forEach(el => { if (el.closest(".fin")) return; const g = el.parentElement; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(el); });
    groups.forEach(list => list.forEach((el, i) => { el.classList.add("sl-card"); el.style.setProperty("--sl-side", i % 2 ? 1 : -1); add(el, .42); }));
    // the honest-deal lines light one by one (pinned when the screen fits; see measure)
  }
  const lamb = $('.sc[data-id="lamb"]'), lines = lamb ? $$("#lambno li", lamb) : [], yes = lamb && $(".yes", lamb);
  if (lamb && !calm && lines.length) {
    lamb.classList.add("sl-deal");
    items.push({el: lamb, top: 0, h: 0, k: 0, was: -1, deal: true});
  }

  // 6. reels: every tool in tonight's pack, two rows drifting apart as you scroll
  const PACK = (window.PQ && PQ.PACK && PQ.PACK.items) || [];
  const map = $('.sc[data-id="map"] > .in');
  let reels = null;
  if (map && PACK.length > 5) {
    const names = PACK.map(i => `${i.fn} · ${i.job}`).filter(Boolean), half = Math.ceil(names.length / 2);
    const row = (list, back) => `<div class="sl-mq${back ? " back" : ""}"><div class="sl-mt">${list.concat(list).map(n => `<span>${esc(n)}</span>`).join("")}</div></div>`;
    reels = document.createElement("div"); reels.className = "sl-reels";
    reels.innerHTML = `<p class="sl-rl">What you take home · ${names.length} prompts and skills in the AI Asset Pack</p><div aria-hidden="true">${row(names.slice(0, half))}${row(names.slice(half), true)}</div>`;
    map.appendChild(reels);
    if (!calm) items.push({el: reels, top: 0, h: 0, k: 0, was: -1, reel: true});
    new IntersectionObserver(es => es.forEach(e => reels.classList.toggle("sl-play", e.isIntersecting))).observe(reels);
  }

  // chapters: the sections each chapter button leads to, so the current one can show how far through it you are
  const secs = $$("#deck > .sc");
  let chaps = [], docH = 0, H = innerHeight, pinOK = false; const cue = $(".sl-cue");
  function measure() {
    H = innerHeight; docH = root.scrollHeight - H;
    // pin the honest deal only when the whole screen fits between the chapter bar and the bottom bar
    if (lamb && lamb.classList.contains("sl-deal")) { const inn = $(".in", lamb), fit = inn && inn.offsetHeight + (phone() ? 120 : 140) + 90 <= H;
      if (fit !== pinOK) { pinOK = fit; lamb.classList.toggle("sl-pin", fit); } }
    items.forEach(it => { it.top = pageTop(it.el); it.h = it.el.offsetHeight; });
    chaps = chap ? $$("button[data-go]", chap).map(b => { const s = $(`.sc[data-id="${b.dataset.go}"]`); return s ? pageTop(s) : null; }).filter(v => v !== null) : [];
    frame();
  }
  let raf = 0, lastY = -1;
  const queue = () => { if (!raf) raf = requestAnimationFrame(frame); };
  function frame() {
    raf = 0; const y = scrollY; lastY = y;
    line.style.transform = `scaleX(${docH > 0 ? clamp(y / docH).toFixed(4) : 0})`;
    if (chap && chaps.length) { const c = y + H * .5; let k = 0; for (let i = 0; i < chaps.length; i++) if (chaps[i] <= c) k = i;
      const end = chaps[k + 1] || docH + H; chap.style.setProperty("--sl-cp", clamp((c - chaps[k]) / (end - chaps[k])).toFixed(3)); }
    if (cue) cue.classList.toggle("gone", y > 40);
    if (calm) return;
    for (const it of items) {
      if (it.deal) { deal(it, y); continue; }
      if (it.reel) { if (it.top > y + H || it.top + it.h < y) continue; const p = clamp((y + H - it.top) / (H + it.h)); it.el.style.setProperty("--sl-r", p.toFixed(3)); continue; }
      // 0 as the element's top enters at the bottom of the window, 1 once it has risen k of the window
      let p; if (it.top > y + H + 80) p = 0; else if (it.top + it.h < y - 80) p = 1; else p = clamp((y + H - it.top) / (H * it.k));
      p = Math.round(p * 200) / 200; if (p === it.was) continue; it.was = p; it.el.style.setProperty("--sl-e", p);
    }
  }
  // the deal: progress through the pinned screen lights each line in turn, then lands the "But"
  function deal(it, y) {
    const span = pinOK ? it.h - H : H * .9, start = pinOK ? it.top : it.top - H * .55, p = clamp((y - start) / Math.max(1, span));
    const r = Math.round(p * 200) / 200; if (r === it.was) return; it.was = r;
    const n = lines.length; lines.forEach((li, i) => li.style.setProperty("--sl-k", clamp(r * (n + 1.4) - i).toFixed(3)));
    if (yes) yes.style.setProperty("--sl-k", clamp(r * (n + 1.4) - n).toFixed(3));
  }

  // 4. numbers count up the first time they come into view; if anyone else rewrites the number meanwhile, theirs wins
  const COUNT = ".ex-big, .ex-av, .ex-qbig, .lsum b, .dk-stat b, .fbstat b";
  const counted = new WeakSet();
  const countIO = calm ? null : new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const el = e.target; countIO.unobserve(el); if (counted.has(el)) return; counted.add(el);
    const to = el.textContent.trim(); if (!/^[₹]?\d[\d,]*(\.\d+)?\s?(%|\+|x| ?hrs| ?lakh| ?crore)?$/.test(to) || num(to) < 2) return;
    const b = num(to), pre = to.match(/^\D*/)[0], suf = to.match(/[^\d,.]*$/)[0], dec = (to.split(".")[1] || "").replace(/\D.*/, "").length, t0 = performance.now(); let mine = to;
    const step = now => { if (el.textContent !== mine) return; const p = Math.min(1, (now - t0) / 1300), v = b * (1 - Math.pow(1 - p, 3));
      mine = p < 1 ? pre + (dec ? v.toFixed(dec) : Math.round(v).toLocaleString("en-IN")) + suf : to; el.textContent = mine; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); }), {threshold: .6});
  const watchCounts = () => { if (countIO) $$(COUNT).forEach(el => { if (!counted.has(el) && !el.children.length) countIO.observe(el); }); };

  // 8. a screen lands as soon as it enters, not a fifth of the way in, so nothing sits blank or blurred on arrival
  if (!calm) { const land = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("inview"); land.unobserve(e.target); } }), {rootMargin: "0px 0px -6% 0px"});
    secs.forEach(s => land.observe(s)); }

  // layout changes (lessons switching, cards flipping, votes reordering) move things: measure again, at most every 300 ms
  let mt = 0; const remeasure = () => { clearTimeout(mt); mt = setTimeout(() => { measure(); watchCounts(); }, 300); };
  if ("ResizeObserver" in window) new ResizeObserver(remeasure).observe(deck);
  addEventListener("resize", remeasure, {passive: true});
  addEventListener("scroll", queue, {passive: true});
  addEventListener("load", remeasure);
  // shortcut: reordering inside a grid (the what-if votes) does not resize the page, so measure again every 4 s; upgrade to a MutationObserver per grid if it shows
  setInterval(() => { if (!document.hidden) measure(); }, 4000);
  measure(); watchCounts();
})();
