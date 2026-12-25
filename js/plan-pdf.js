/* Take-home PDF on the closing screen: one tap saves "<Business>-AI-plan-Prequate.pdf", built on the phone from this
   visitor's own answers. Nothing is sent anywhere: the plan is window.GAVS_BLUEPRINT() (js/blueprint.js, the same engine
   as the on-screen blueprint), plus "gavs-mine" (AI school checks) and "pq-myai" (Open in my AI). A missing answer drops
   its block; no number is invented, and every rupee figure says it is an estimate.
   No library: a small PDF writer embeds the site's own fonts (fonts/pdf/*.ttf, the woff2 files converted 1:1) as real
   vector text and draws the Prequate wordmark from img/pq.svg as vector paths. Loads after js/finale.js. */
(() => {
  const acts = document.querySelector('[data-id="finale"] .fin-acts'); if (!acts) return;
  const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const LABEL = "Download my AI plan (PDF)";
  acts.insertAdjacentHTML("afterbegin", `<button type="button" class="fin-btn pp-btn" hidden><svg aria-hidden="true"><use href="#i-file"/></svg><span>${LABEL}</span></button>`);
  const btn = acts.querySelector(".pp-btn"), lab = btn.querySelector("span");
  const paint = () => { btn.hidden = !(get("gavs-pledge") || {}).name; };
  paint(); addEventListener("gavs:lead", paint); addEventListener("storage", paint);

  /* ---------- assets: three fonts and the wordmark, fetched once from this site ---------- */
  let assets = null;
  const load = () => assets || (assets = Promise.all([...["ps-400", "ps-700", "awesome-italic"].map(f => fetch(`/fonts/pdf/${f}.ttf`).then(r => r.arrayBuffer())),
    fetch("/img/pq.svg").then(r => r.text()), Promise.all(["cover", "glance", "close"].map(n => fetch(`/img/plan/${n}.jpg`).then(r => { if (!r.ok) throw new Error(n); return r.arrayBuffer(); })))]).then(([a, b, c, svg, im]) => ({art: {ImC: new Uint8Array(im[0]), ImG: new Uint8Array(im[1]), ImE: new Uint8Array(im[2])}, F: {F1: ttf(a, "ProductSans-Regular"), F2: ttf(b, "ProductSans-Bold"), F3: ttf(c, "AwesomeSerif-Italic", true)}, mark: wordmark(svg)}))
    .catch(e => { assets = null; throw e; }));
  new IntersectionObserver(es => { if (es[0].isIntersecting && !btn.hidden) load().catch(() => {}); }, {rootMargin: "1200px"}).observe(acts);

  /* TrueType: the cmap (3,1 format 4), advance widths and the metrics a PDF font descriptor needs */
  function ttf(buf, name, italic) {
    const v = new DataView(buf), T = {};
    for (let i = 0, n = v.getUint16(4); i < n; i++) { const o = 12 + 16 * i; T[String.fromCharCode(...new Uint8Array(buf, o, 4))] = v.getUint32(o + 8); }
    const k = 1000 / v.getUint16(T.head + 18), nh = v.getUint16(T.hhea + 34), map = new Map();
    let st = 0;
    for (let i = 0, n = v.getUint16(T.cmap + 2); i < n; i++) { const r = T.cmap + 4 + 8 * i; if (v.getUint16(r) === 3 && v.getUint16(r + 2) === 1) st = T.cmap + v.getUint32(r + 4); }
    const x2 = v.getUint16(st + 6), E = st + 14, S = E + x2 + 2, D = S + x2, R = D + x2;
    for (let s = 0; s < x2; s += 2) {
      const e = v.getUint16(E + s), b = v.getUint16(S + s), d = v.getUint16(D + s), ro = v.getUint16(R + s);
      for (let c = b; c <= e && c !== 0xFFFF; c++) {
        let g = ro ? v.getUint16(R + s + ro + 2 * (c - b)) : c;
        if (g || !ro) g = (g + d) & 0xFFFF;
        if (g) map.set(c, g);
      }
    }
    const os2 = T["OS/2"];
    return {buf, name, italic, map, used: new Map(), adv: g => v.getUint16(T.hmtx + 4 * Math.min(g, nh - 1)) * k,
      bbox: [36, 38, 40, 42].map(o => Math.round(v.getInt16(T.head + o) * k)), asc: Math.round(v.getInt16(T.hhea + 4) * k),
      desc: Math.round(v.getInt16(T.hhea + 6) * k), cap: os2 ? Math.round(v.getInt16(os2 + 88) * k) : 700};
  }

  /* the wordmark: every <path> in pq.svg with its groups' translate/scale.
     shortcut: reads absolute M L H V C Z only (what pq.svg uses); a re-exported logo with relative commands needs more here */
  function wordmark(svg) {
    const doc = new DOMParser().parseFromString(svg, "image/svg+xml"), vb = doc.documentElement.getAttribute("viewBox").split(/[\s,]+/).map(Number);
    const tf = s => { let a = [1, 1, 0, 0];
      [...String(s || "").matchAll(/(translate|scale)\(([^)]*)\)/g)].reverse().forEach(([, k, v]) => { const n = v.trim().split(/[\s,]+/).map(Number);
        a = k === "scale" ? [a[0] * n[0], a[1] * (n[1] ?? n[0]), a[2] * n[0], a[3] * (n[1] ?? n[0])] : [a[0], a[1], a[2] + n[0], a[3] + (n[1] || 0)]; });
      return a; };
    const cmp = (o, i) => [o[0] * i[0], o[1] * i[1], o[0] * i[2] + o[2], o[1] * i[3] + o[3]];
    const paths = [...doc.querySelectorAll("path")].map(p => { let m = [1, 1, 0, 0];
      for (let e = p; e && e.tagName !== "svg"; e = e.parentElement) m = cmp(tf(e.getAttribute("transform")), m);
      return {d: p.getAttribute("d"), m}; });
    return {vb, paths, fill: doc.documentElement.getAttribute("fill") || "#FF9633"};
  }

  /* ---------- a small PDF writer: A4 points, top-left origin in this file's own calls ---------- */
  const W = 595.28, H = 841.89, n2 = x => +(+x).toFixed(2);
  const rgb = h => [1, 3, 5].map(i => n2(parseInt(h.slice(i, i + 2), 16) / 255)).join(" ");
  const mix = (a, b, t) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * t + parseInt(b.slice(i, i + 2), 16) * (1 - t)).toString(16).padStart(2, "0")).join("");
  let F, MARK, ART, pages, pg;
  const page = (dark) => { pg = {o: [], a: [], dark}; pages.push(pg); if (dark) rect(0, 0, W, H, C.night); return pg; };
  const rect = (x, y, w, h, c) => pg.o.push(`${rgb(c)} rg ${n2(x)} ${n2(H - y - h)} ${n2(w)} ${n2(h)} re f`);
  const hair = (x1, y1, x2, y2, c, lw = .5) => pg.o.push(`${rgb(c)} RG ${lw} w ${n2(x1)} ${n2(H - y1)} m ${n2(x2)} ${n2(H - y2)} l S`);
  function rrect(x, y, w, h, r, c, stroke) {
    const k = .5523 * r, X = x, Y = H - y - h, p = [[X + r, Y, "m"], [X + w - r, Y, "l"], [X + w - r + k, Y, X + w, Y + r - k, X + w, Y + r, "c"], [X + w, Y + h - r, "l"],
      [X + w, Y + h - r + k, X + w - r + k, Y + h, X + w - r, Y + h, "c"], [X + r, Y + h, "l"], [X + r - k, Y + h, X, Y + h - r + k, X, Y + h - r, "c"], [X, Y + r, "l"], [X, Y + r - k, X + r - k, Y, X + r, Y, "c"]];
    pg.o.push(`${rgb(c)} ${stroke ? "RG " + stroke + " w" : "rg"} ${p.map(q => q.map(v => typeof v === "number" ? n2(v) : v).join(" ")).join(" ")} h ${stroke ? "S" : "f"}`);
  }
  const dot = (cx, cy, r, c) => rrect(cx - r, cy - r, 2 * r, 2 * r, r, c);
  const enc = (f, s) => { let h = ""; for (const ch of s) { const u = ch.codePointAt(0), g = F[f].map.get(u); if (!g) continue; F[f].used.set(g, u); h += g.toString(16).padStart(4, "0"); } return h; };
  /* shortcut: a character the brand fonts lack (Devanagari, emoji) is skipped; a script font would be the upgrade if names arrive in Indic scripts */
  const wid = (f, s, z, tr = 0) => { let w = 0, n = 0; for (const ch of s) { const g = F[f].map.get(ch.codePointAt(0)); if (g) { w += F[f].adv(g); n++; } } return w * z / 1000 + tr * n; };
  const text = (x, y, s, f, z, c, tr = 0) => { const h = enc(f, s); if (h) pg.o.push(`BT /${f} ${n2(z)} Tf ${tr ? n2(tr) + " Tc " : ""}${rgb(c)} rg ${n2(x)} ${n2(H - y)} Td <${h}> Tj${tr ? " 0 Tc" : ""} ET`); };
  const link = (x, y, w, h, uri) => pg.a.push([x, y, w, h, uri]);
  function logo(x, y, h, c) {
    const {vb, paths} = MARK, s = h / vb[3], P = (m, px, py) => `${n2(x + (m[0] * px + m[2] - vb[0]) * s)} ${n2(H - (y + (m[1] * py + m[3] - vb[1]) * s))}`;
    const out = [];  /* one fill per path: pq.svg overlaps paths, and one combined nonzero fill would punch holes */
    for (const {d, m} of paths) {
      out.push(rgb(c) + " rg"); const t = d.match(/[MLHVCZ]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || []; let i = 0, cmd = "", cx = 0, cy = 0;
      while (i < t.length) {
        if (/^[A-Za-z]$/.test(t[i])) cmd = t[i++];
        const nb = () => +t[i++];
        if (cmd === "Z" || cmd === "z") { out.push("h"); continue; }
        if (cmd === "M") { cx = nb(); cy = nb(); out.push(P(m, cx, cy) + " m"); cmd = "L"; }
        else if (cmd === "L") { cx = nb(); cy = nb(); out.push(P(m, cx, cy) + " l"); }
        else if (cmd === "H") { cx = nb(); out.push(P(m, cx, cy) + " l"); }
        else if (cmd === "V") { cy = nb(); out.push(P(m, cx, cy) + " l"); }
        else if (cmd === "C") { const a = [nb(), nb(), nb(), nb(), nb(), nb()]; out.push(`${P(m, a[0], a[1])} ${P(m, a[2], a[3])} ${P(m, a[4], a[5])} c`); cx = a[4]; cy = a[5]; }
        else break;
      }
      out.push("f");
    }
    pg.o.push(out.join(" "));
    return vb[2] * s;
  }
  /* the funding report's shapes: a sheet with its top right corner cut, filled flat or with a named gradient (GR) */
  const cutp = (x, y, w, h, n) => [[x, y], [x + w - n, y], [x + w, y + n], [x + w, y + h], [x, y + h]].map((p, i) => `${n2(p[0])} ${n2(H - p[1])} ${i ? "l" : "m"}`).join(" ") + " h";
  const cut = (x, y, w, h, n, c) => pg.o.push(`${rgb(c)} rg ${cutp(x, y, w, h, n)} f`);
  const grad = (x, y, w, h, g, n = 0) => pg.o.push(`q ${cutp(x, y, w, h, n)} W n ${n2(w)} 0 0 ${n2(h)} ${n2(x)} ${n2(H - y - h)} cm /${g} sh Q`);
  /* artwork (img/plan/*.jpg: the orb of js/landing.js, rendered once) under the type */
  const art = n => pg.o.push(`q ${W} 0 0 ${H} 0 0 cm /${n} Do Q`);
  const poly = (pts, g) => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y;
    pg.o.push(`q ${pts.map((p, i) => `${n2(p[0])} ${n2(H - p[1])} ${i ? "l" : "m"}`).join(" ")} h W n ${n2(w)} 0 0 ${n2(h)} ${n2(x)} ${n2(H - y - h)} cm /${g} sh Q`); };

  /* rich text: runs [text, font, size, colour, tracking] wrapped to a width; runs that meet without a space stay glued */
  function wrap(runs, width) {
    const words = []; let sp = false, prev = false;
    runs.forEach(r => String(r[0]).split(/(\s+)/).forEach(t => {
      if (!t) return; if (/^\s+$/.test(t)) { sp = true; prev = false; return; }
      if (prev) words[words.length - 1].p.push({t, r}); else words.push({p: [{t, r}], sp: sp && words.length > 0});
      sp = false; prev = true; }));
    const lines = []; let cur = [], x = 0, it = 0;
    for (const w of words) {
      const ww = w.p.reduce((a, q) => a + wid(q.r[1], q.t, q.r[2], q.r[4]), 0), s = w.sp ? wid(w.p[0].r[1], " ", w.p[0].r[2]) + it : 0; /* it: room for an italic's overhang */
      it = w.p[w.p.length - 1].r[1] === "F3" ? w.p[w.p.length - 1].r[2] * .1 : 0;
      if (cur.length && x + s + ww > width) { lines.push(cur); cur = []; x = 0; } else if (cur.length) x += s;
      for (const q of w.p) { cur.push([x, q]); x += wid(q.r[1], q.t, q.r[2], q.r[4]); }
    }
    if (cur.length) lines.push(cur);
    return lines;
  }
  /* a paragraph block: its height, and a draw at (x, top) */
  function para(runs, width, lh) {
    const L = wrap(runs, width), z = Math.max(...runs.map(r => r[2]));
    return {L, h: L.length * lh, draw(x, y) { L.forEach((ln, i) => { const b = y + i * lh + (lh + .72 * z) / 2; ln.forEach(([dx, q]) => text(x + dx, b, q.t, q.r[1], q.r[2], q.r[3], q.r[4] || 0)); }); }};
  }
  const lineW = ln => ln.length ? ln[ln.length - 1][0] + wid(ln[ln.length - 1][1].r[1], ln[ln.length - 1][1].t, ln[ln.length - 1][1].r[2], ln[ln.length - 1][1].r[4]) : 0;

  /* ---------- brand ---------- */
  const C = {ink: "#160B05", body: "#40342C", mute: "#7A6A5E", line: "#E9DDD2", warm: "#FBF1E9", o: "#FF6900", o2: "#FF9A4D", deep: "#B34400", night: "#0B0502", cream: "#FFF6EE", dim: "#DDBFA9"};
  const M = 36, CW = W - 2 * M;
  /* gradients on a unit square (bottom to top) or unit circle (centre out): [stop, colour] */
  const GR = {foot: [2, [0, "#5A1D00"], [.35, "#2A0E02"], [1, "#0B0502"]], col: [2, [0, "#0B0502"], [.42, "#3A1200"], [.8, "#C24600"], [1, "#FF6900"]], side: [2, [0, "#8A3200"], [1, "#160903"]]};
  const shade = ([k, ...st]) => { const f = st.slice(1).map((e, i) => `<< /FunctionType 2 /Domain [0 1] /C0 [${rgb(st[i][1])}] /C1 [${rgb(e[1])}] /N 1 >>`);
    return `<< /ShadingType ${k} /ColorSpace /DeviceRGB /Coords [${k === 2 ? "0 0 0 1" : "0 0 0 0 0 1"}] /Function << /FunctionType 3 /Domain [0 1] /Functions [${f.join(" ")}] /Bounds [${st.slice(1, -1).map(e => e[0]).join(" ")}] /Encode [${f.map(() => "0 1").join(" ")}] >> /Extend [false false] >>`; };

  /* ---------- the visitor: blueprint engine plus their answers ---------- */
  function facts() {
    const B = window.GAVS_BLUEPRINT ? window.GAVS_BLUEPRINT() : null, P = B ? B.P : (window.GAVS_PROFILE ? window.GAVS_PROFILE.get() : {});
    const mine = get("gavs-mine") || {}, my = get("pq-myai") || {}, SV = (window.GAVS_SURVEY || {}).polls || {}, MY = window.GAVS_MYAI || {};
    const lab = (poll, v) => { const o = ((SV[poll] || {}).opts || []).find(x => x[0] === v); return o ? o[1] : ""; };
    const told = [];
    const add = (k, v) => { v = String(v || "").trim(); if (v) told.push([k, v]); };
    add("Your business", P.business); add("Revenue a year", P.rev);
    add("In 3 years", {"2x": "Twice as big", "5x": "5 times bigger", "10x": "10 times bigger"}[P.target] || P.target);
    add("AI should help you", (P.goals || []).join(", "));
    add("What you do", my.sector === "other" ? my.sectorText : lab("p-sector", my.sector));
    add("Team", lab("p-team", my.team) && lab("p-team", my.team) + " people");
    add("First job for AI", my.want === "other" ? my.wantText : lab("want", my.want));
    add("Your work lives in", (my.work || []).map(v => lab("p-work", v)).filter(Boolean).join(", "));
    add("AI today", lab("p-stage", my.stage));
    const ai = get("pq-ai") || my.ai; add("Your AI app", MY.AIS && MY.AIS[ai] ? MY.AIS[ai][0] : "");
    const Ls = (((window.GAVS || {}).CHAPTERS) || []).flatMap(c => c.lessons || []).filter(l => l.q && mine["l-" + l.id]);
    if (Ls.length) add("AI school checks", `${Ls.filter(l => mine["l-" + l.id] === l.right).length} of ${Ls.length} right`);
    const heads = (P.heads || []).map(h => String(h.text || "").trim()).filter(Boolean).slice(0, 3);
    const rules = [...document.querySelectorAll("#bp-doc .bp-risk li")].map(li => li.textContent.trim()).filter(Boolean);
    return {B, P, told, heads, rules, first: (P.name || "").trim().split(/\s+/)[0], date: new Date().toLocaleDateString("en-IN", {day: "numeric", month: "long", year: "numeric"})};
  }

  /* ---------- the document: composed page by page, in the funding report's manner ---------- */
  function compose(D) {
    const {B, P} = D, money = !!(B && B.r), inr = B ? B.inr : String, who = (P.name || "").trim(), PAPER = "#F8F4EF";
    pages = [];
    const T = (x, y, s, z, c, f = "F1") => text(x, y, s, f, z, c), right = (x, y, s, z, c, f = "F1") => T(x - wid(f, s, z), y, s, z, c, f);
    const P1 = (s, z, w, lh, c = C.body, f = "F1") => para([[s, f, z, c]], w, lh);
    const fit = (s, f, z, w) => { while (z > 9 && wid(f, s, z) > w) z -= .5; return z; };
    const label = (x, y, s, c = C.deep) => { rect(x, y - 6.2, 5, 5, c); text(x + 10, y, s, "F2", 8.6, c); };
    /* GAVS × PREQUATE: h is the height of the capitals */
    const lock = (x, y, h, c, o) => { const z = h / .72; T(x, y + h, "GAVS", z, c, "F2"); let q = x + wid("F2", "GAVS", z) + h * .55; T(q, y + h, "×", z * .9, o); q += wid("F1", "×", z * .9) + h * .5; return q + logo(q, y - h * .02, h * 1.05, o); };
    const sheet = (dark, pic) => { page(false); if (pic) art(pic); else rect(0, 0, W, H, dark ? C.night : PAPER); pg.dark = dark; lock(M, 30, 8, dark ? C.cream : C.ink, dark ? C.o2 : C.deep); };
    const h1 = (s, y = 92, c) => T(M - 1, y, s.toUpperCase(), fit(s.toUpperCase(), "F1", 31, CW), c || (pg.dark ? C.cream : C.ink));
    const lead = (s, y = 104, w = CW - 60) => { const p = P1(s, 13, w, 18, pg.dark ? C.cream : C.ink); p.draw(M, y); return y + p.h; };

    /* cover */
    page(false); art("ImC"); pg.cover = true;
    lock(M, 34, 11, C.cream, C.o2); T(M, 98, "YOUR", 24, C.cream); T(M, 124, "AI PLAN", 24, C.cream);
    const plus = (x, y) => { hair(x - 5, y, x + 5, y, C.dim, .8); hair(x, y - 5, x, y + 5, C.dim, .8); }; plus(74, 250); plus(120, 420); plus(520, 566);
    for (let i = 0; i < 30; i++) hair(W - M - (i % 5 ? 6 : 11), 500 + i * 5, W - M, 500 + i * 5, C.dim, .7);
    const ws = (who || "Your plan").toUpperCase().split(/\s+/), lines = ws.length <= 3 ? ws : [ws.slice(0, -1).join(" "), ws[ws.length - 1]], off = i => i ? 52 : 0;
    let nz = 78; while (nz > 18 && (lines.some((l, i) => wid("F1", l, nz) + off(i) > CW - 22) || lines.length * nz > 200)) nz -= 1;
    let y = 690 - (lines.length - 1) * nz * .98 - (P.business ? 0 : -14);
    lines.forEach((l, i) => { T(M - 3 + off(i), y, l, nz, C.cream); y += nz * .98; });
    if (P.business) T(M, 716, P.business, fit(P.business, "F1", 17, CW), C.cream);
    hair(M, 742, W - M, 742, C.ink, .8);
    [["Made on", D.date], ["At", "Bangalore Palace"], ...(P.rev ? [["Revenue a year", P.rev]] : []), ["By", "Prequate Advisory"]].forEach(([k, v], i, a) => { const x = M + i * CW / a.length; T(x, 756, k, 7.6, C.ink); T(x, 768, v, 9.4, C.ink, "F2"); });
    T(M, 792, money ? "Every rupee figure in this plan is an estimate from your answers." : "This is a starting plan. Add answers on the site and make it again.", 7.8, C.ink);

    /* at a glance */
    const known = B && B.T.some(t => t.known), told = D.told.slice();
    if (D.heads.length) told.splice(Math.min(told.length, 4), 0, [D.heads.length > 1 ? "Your headaches" : "Your headache", D.heads.map(h => `“${h.length > 90 ? h.slice(0, 88) + "…" : h}”`).join(" ")]);
    sheet(true, "ImG"); h1("At a glance");
    lead(known ? `${D.first ? D.first + ", this" : "This"} comes from your answers. Prove one thing in 30 days, then grow.` : "We know only a little about your business yet, so this is a starting plan. Answer more on the site, then make it again.", 104, 270);
    const nums = [];
    if (money) nums.push([inr(B.yearly), "a year, lost to three problems", "An estimate"]);
    if (B && money) nums.push([B.hrsY.toLocaleString("en-IN"), "hours a year they eat", "An estimate"]);
    if (B && B.tgt) nums.push([inr(B.tgt), "a year is your goal by year 3", "From your revenue band"]);
    if (B) nums.push([String(B.agents.length), "AI helpers to set up", "Page " + (money ? 6 : 5)], ["90", "days, in three steps", "Page " + (money ? 5 : 4)]);
    nums.slice(0, 4).forEach((n, i) => { const x = M + (i % 2) * 225, yy = 262 + Math.floor(i / 2) * 116; T(x - 2, yy, n[0], fit(n[0], "F1", 50, 205), C.cream); T(x, yy + 20, n[1], 11, C.cream); T(x, yy + 34, n[2], 8.6, C.dim); });
    y = nums.length > 2 ? 440 : 330;
    if (told.length > 1) {
      label(M, y, "What you told us", C.o2); y += 14; const cw = (CW - 28) / 3, cells = told.map(([k, v]) => [k, P1(v, 10.5, cw - 4, 13.5, C.cream)]);
      for (let i = 0; i < cells.length; i += 3) { const row = cells.slice(i, i + 3), rh = 28 + Math.max(...row.map(c => c[1].h)); row.forEach((c, j) => { const x = M + j * (cw + 14); hair(x, y, x + cw, y, "#6B4A36", .6); T(x, y + 14, c[0], 8.4, C.dim); c[1].draw(x, y + 18); }); y += rh; }
    }
    if (B && B.own.sure && y < 672) { const o = B.own.o, cw = (CW - 28) / 3; y = Math.max(y + 8, 660); poly([[0, y], [W * .56, y], [W * .56 + 22, y + 22], [W, y + 22], [W, H], [0, H]], "side");
      T(M, y + 24, "Your owner type", 8.6, C.o2, "F2"); T(M - 1, y + 54, o[0].toUpperCase(), 25, C.cream); P1(o[1], 10, 190, 13.5, C.cream).draw(M, y + 62);
      T(M + 215, y + 46, "What AI does for you", 8.6, C.o2, "F2"); P1(o[2], 9.6, 145, 13, C.cream).draw(M + 215, y + 50); T(M + 378, y + 46, "Watch for", 8.6, C.o2, "F2"); P1(o[3], 9.6, 145, 13, C.cream).draw(M + 378, y + 50); }

    if (B) {
      /* what it costs: columns that run off the page, tallest where most is lost */
      if (money) {
        sheet(false); h1("What it costs you"); const top = Math.max(...B.costs.map(c => c.rupees)), big = B.costs.findIndex(c => c.rupees === top);
        lead(`Three problems take about ${inr(B.yearly)} a year. ${B.T[big].p.t} is the largest.`);
        const st = [[B.hrsY.toLocaleString("en-IN"), "hours a year"], ...(B.ppl >= 1 ? [[B.ppl.toFixed(1), "people's time"]] : []), ...(B.tgt ? [[inr(B.tgt), "your year 3 goal"]] : [])], sw = CW / 3;
        st.slice(0, 3).forEach((q, i) => { const x = M + i * sw; cut(x, 158, sw - 10, 74, 16, "#FFFFFF"); T(x + 14, 194, q[0], fit(q[0], "F1", 30, sw - 40), C.deep); T(x + 14, 214, q[1], 10, C.body); });
        P1(`How we got this: for each problem, the hours it eats in a week × 48 weeks × the cost of an hour of team time, plus a small share of revenue it quietly loses. Sized for your ${P.rev} business. Your numbers will differ.`, 8.6, CW, 12.5, C.mute).draw(M, 244);
        label(M, 306, "Lost a year, by problem (estimate)"); const cw = W / 3;
        B.T.forEach((t, i) => { const x = i * cw, c = B.costs[i], ch = 235 + 270 * c.rupees / top, ty = H - ch, v = inr(c.rupees), tt = P1(t.p.t, 14, cw - 34, 17, C.cream); poly([[x, ty], [x + cw, ty], [x + cw, H], [x, H]], "col"); if (i) hair(x, ty, x, H, "#7A3A14", .6);
          T(x + 15, ty + 42, v, fit(v, "F1", 36, cw - 30), C.cream); tt.draw(x + 15, H - 128); T(x + 15, H - 128 + tt.h + 14, `${c.hy.toLocaleString("en-IN")} hours a year`, 9.4, C.dim); });
        pg.bleed = true;
      }

      /* the three moves */
      sheet(false); h1("Fix these three first"); lead("Three small steps each. Tick them off this week, one problem at a time."); y = 146;
      B.T.forEach((t, i) => { const p = t.p, h = 204; cut(M, y, CW, h, 22, "#FFFFFF"); T(M + 18, y + 56, String(i + 1), 52, C.o); T(M + 70, y + 26, B.FN[t.f] || "", 9, C.mute); T(M + 70, y + 48, p.t, 20, C.ink); T(M + 70, y + 67, String(p.dx).replace(/<[^>]+>/g, ""), fit(String(p.dx).replace(/<[^>]+>/g, ""), "F1", 11, CW - 90), C.body);
        if (money) { const v = inr(B.costs[i].rupees); right(W - M - 26, y + 40, v, 22, C.deep); right(W - M - 26, y + 53, "a year, estimate", 8.4, C.mute); }
        const fy = y + 88; poly([[M, fy], [M + CW, fy], [M + CW, y + h], [M, y + h]], "foot"); const cw = (CW - 36) / 3;
        p.moves.forEach((m, j) => { const x = M + 18 + j * cw; pg.o.push(`${rgb(C.o2)} RG 1 w ${n2(x)} ${n2(H - fy - 26)} 9 9 re S`); const a = P1(m[0], 11.5, cw - 16, 14.5, C.cream, "F2"); a.draw(x, fy + 34); P1(m[1], 9.6, cw - 16, 13, C.dim).draw(x, fy + 37 + a.h); });
        y += h + 12; });

      /* ninety days: three columns, each taller */
      sheet(true); h1("Your next 90 days"); lead("Prove it on one problem. Add the second. Then widen."); { const cw = W / 3;
        B.plan.forEach(([d, h, xs], i) => { const x = i * cw, ty = 330 - i * 78; poly([[x, ty], [x + cw, ty], [x + cw, H], [x, H]], "col"); if (i) hair(x, ty, x, H, "#7A3A14", .6);
          T(x + 13, ty + 82, String((i + 1) * 30), 84, C.cream); T(x + 16, ty + 104, d, 10, C.cream, "F2"); const t = P1(h, 17, cw - 30, 21, C.cream); let yy = Math.max(ty + 190, 500 - i * 30); t.draw(x + 16, yy); yy += t.h + 14;
          xs.forEach(q => { const b = P1(q, 11, cw - 32, 15.5, C.cream); hair(x + 16, yy, x + cw - 16, yy, "#7A3A14", .6); b.draw(x + 16, yy + 7); yy += b.h + 16; }); }); pg.bleed = true; }

      /* the AI team, the protocols, the rules */
      if (B.agents.length) { sheet(false); h1("Your AI team"); lead("What each helper does alone, what it drafts for you, and what it may never do."); const cw = (CW - 14) / 2, h = 176;
        B.agents.forEach((a, i) => { const x = M + (i % 2) * (cw + 14), yy = 150 + Math.floor(i / 2) * (h + 12); cut(x, yy, cw, h, 20, "#FFFFFF"); T(x + 16, yy + 30, a[0], 18, C.ink);
          T(x + 16, yy + 52, "On its own", 8.4, C.mute); P1(a[1], 10.6, cw - 32, 14, C.ink).draw(x + 16, yy + 55); T(x + 16, yy + 90, "Drafts for your OK", 8.4, C.mute); P1(a[2], 10.6, cw - 32, 14, C.ink).draw(x + 16, yy + 93);
          poly([[x, yy + 126], [x + cw, yy + 126], [x + cw, yy + h], [x, yy + h]], "foot"); T(x + 16, yy + 144, "Never", 8.4, C.o2, "F2"); P1(a[3], 10.6, cw - 32, 14, C.cream).draw(x + 16, yy + 147); });
        y = 150 + Math.ceil(B.agents.length / 2) * (h + 12) + 14; poly([[0, y], [W * .52, y], [W * .52 + 22, y + 22], [W, y + 22], [W, H], [0, H]], "side"); pg.bleed = true;
        const lib = "ai.builtatprequate.com/library", rules = D.rules; label(M, y + 30, "Install these Prequate Protocols", C.o2); let yy = y + 42;
        (B.protos || []).forEach((p, i) => { T(M, yy + 13, String(i + 1), 11, C.o2, "F2"); const b = para([[p[0] + "  ", "F2", 10.4, C.cream], [p[1], "F1", 10.4, C.cream]], 208, 14.5); b.draw(M + 18, yy); yy += b.h + 8; });
        T(M, yy + 12, "Free, in the Library: ", 9, C.dim); const lx = M + wid("F1", "Free, in the Library: ", 9); T(lx, yy + 12, lib, 9, C.cream, "F2"); link(lx, yy + 1, wid("F2", lib, 9), 15, "https://" + lib + "#protocols");
        if (rules.length) { const x = M + 270; label(x, y + 48, "Stay safe", C.o2); let q = y + 60; rules.slice(0, 5).forEach((t, i) => { T(x, q + 12.5, String(i + 1), 10, C.o2, "F2"); const b = P1(t, 9.8, CW - 288, 13.4, C.cream); b.draw(x + 18, q); q += b.h + 6; }); } }
    }

    /* closing */
    page(false); art("ImE"); pg.cover = true; lock(M, 34, 11, C.cream, C.o2);
    T(M, 494, D.first ? `Thank you, ${D.first}` : "Thank you", 15, C.o2); T(M - 2, 546, "COME BUILD", 52, C.cream); T(M + 50, 596, "BHARAT WITH US", 52 * Math.min(1, (CW - 50) / wid("F1", "BHARAT WITH US", 52)), C.cream);
    P1("You came to learn. The real work starts tomorrow, one problem at a time. When something works, tell us. When it does not, tell us that too. What one of us learns, all of us keep.", 11.5, 400, 17, C.cream).draw(M, 614);
    y = 690; [["Say hello on LinkedIn: ", "https://www.linkedin.com/company/prequate/", "https://www.linkedin.com/company/prequate/"], ["Write to Tanmay: ", "tanmay@prequate.one", "mailto:tanmay@prequate.one"]].forEach(([k, v, u]) => { hair(M, y, W - M, y, C.dim, .6); const kx = wid("F1", k, 11.5); T(M, y + 21, k, 11.5, C.cream); T(M + kx, y + 21, v, 11.5, C.cream, "F2"); link(M + kx, y + 6, wid("F2", v, 11.5), 21, u); y += 34; });
    hair(M, y, W - M, y, C.dim, .6); P1("© 2026 Prequate Advisory, by Tanmay Arora. Prequate and Prequate Protocols are trademarks of Prequate Advisory. Keep this notice when you use or share this.", 7, CW, 10, C.cream).draw(M, y + 18);

    /* running heads and feet */
    const tag = who || P.business; pages.forEach((p, i) => { if (p.cover) return; pg = p; const c = p.dark ? C.dim : C.mute, f = p.dark || p.bleed ? C.dim : C.mute;
      if (tag) right(W - M, 38, `AI plan for ${tag}`, fit(`AI plan for ${tag}`, "F1", 8, 260), c); hair(M, H - 36, W - M, H - 36, p.dark || p.bleed ? "#6B4A36" : C.line, .6);
      T(M, H - 22, "Built from your answers. Check every number against your books.", 7.6, f); right(W - M, H - 22, `Page ${i + 1} of ${pages.length}`, 7.6, f); });
    return pages;
  }

  /* ---------- write the file ---------- */
  const te = new TextEncoder();
  async function deflate(u8) {
    if (!window.CompressionStream) return null;
    try { return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer()); } catch (e) { return null; }
  }
  const u16 = s => "<FEFF" + [...s].map(c => c.charCodeAt(0).toString(16).padStart(4, "0")).join("") + ">";
  async function write(pages, title) {
    const objs = []; const id = () => objs.push(null);
    const stream = async (dict, u8) => { const z = await deflate(u8), b = z || u8; return [`<< ${dict} /Length ${b.length}${z ? " /Filter /FlateDecode" : ""} >>\nstream\n`, b, "\nendstream"]; };
    const cat = id(), root = id(), info = id(), shs = Object.entries(GR).map(([k, g]) => { const i = id(); objs[i - 1] = shade(g); return `/${k} ${i} 0 R`; }).join(" "), fids = {};
    const ims = Object.entries(ART).map(([k, u8]) => { const i = id(); objs[i - 1] = [`<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${u8.length} >>\nstream\n`, u8, "\nendstream"]; return `/${k} ${i} 0 R`; }).join(" ");
    for (const [k, f] of Object.entries(F)) {
      const t0 = id(), cid = id(), fd = id(), ff = id(), tu = id(); fids[k] = t0;
      const g = [...f.used.keys()].sort((a, b) => a - b), bf = [];
      for (let i = 0; i < g.length; i += 100) { const c = g.slice(i, i + 100); bf.push(`${c.length} beginbfchar\n${c.map(x => `<${x.toString(16).padStart(4, "0")}> <${f.used.get(x).toString(16).padStart(4, "0")}>`).join("\n")}\nendbfchar`); }
      objs[t0 - 1] = `<< /Type /Font /Subtype /Type0 /BaseFont /${f.name} /Encoding /Identity-H /DescendantFonts [${cid} 0 R] /ToUnicode ${tu} 0 R >>`;
      objs[cid - 1] = `<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${f.name} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${fd} 0 R /DW 1000 /W [${g.map(x => `${x} [${Math.round(f.adv(x))}]`).join(" ")}] /CIDToGIDMap /Identity >>`;
      objs[fd - 1] = `<< /Type /FontDescriptor /FontName /${f.name} /Flags ${f.italic ? 96 : 32} /FontBBox [${f.bbox.join(" ")}] /ItalicAngle ${f.italic ? -12 : 0} /Ascent ${f.asc} /Descent ${f.desc} /CapHeight ${f.cap} /StemV 80 /FontFile2 ${ff} 0 R >>`;
      objs[ff - 1] = await stream(`/Length1 ${f.buf.byteLength}`, new Uint8Array(f.buf));
      objs[tu - 1] = await stream("", te.encode(`/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n${bf.join("\n")}\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend`));
    }
    const res = `<< /Font << ${Object.entries(fids).map(([k, v]) => `/${k} ${v} 0 R`).join(" ")} >> /Shading << ${shs} >> /XObject << ${ims} >> >>`, kids = [];
    for (const p of pages) {
      const pid = id(), cid = id(); kids.push(pid);
      const an = p.a.map(([x, y, w, h, u]) => { const a = id(); objs[a - 1] = `<< /Type /Annot /Subtype /Link /Rect [${n2(x)} ${n2(H - y - h)} ${n2(x + w)} ${n2(H - y)}] /Border [0 0 0] /A << /S /URI /URI (${u.replace(/[()\\]/g, "\\$&")}) >> >>`; return a; });
      objs[pid - 1] = `<< /Type /Page /Parent ${root} 0 R /MediaBox [0 0 ${W} ${H}] /Resources ${res} /Contents ${cid} 0 R${an.length ? ` /Annots [${an.map(a => a + " 0 R").join(" ")}]` : ""} >>`;
      objs[cid - 1] = await stream("", te.encode(p.o.join("\n")));
    }
    objs[cat - 1] = `<< /Type /Catalog /Pages ${root} 0 R /Lang (en-IN) /ViewerPreferences << /DisplayDocTitle true >> >>`;
    objs[root - 1] = `<< /Type /Pages /Kids [${kids.map(k => k + " 0 R").join(" ")}] /Count ${kids.length} >>`;
    objs[info - 1] = `<< /Title ${u16(title)} /Author (Prequate Advisory) /Creator (Prequate AI masterclass x GAVS 2026) /Producer (Prequate) >>`;
    const out = [new Uint8Array([37, 80, 68, 70, 45, 49, 46, 55, 10, 37, 226, 227, 207, 211, 10])], offs = []; let pos = out[0].length;
    const push = x => { const b = typeof x === "string" ? te.encode(x) : x; out.push(b); pos += b.length; };
    objs.forEach((o, i) => { offs.push(pos); push(`${i + 1} 0 obj\n`); [].concat(o).forEach(push); push("\nendobj\n"); });
    const xref = pos;
    push(`xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offs.map(o => String(o).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<< /Size ${objs.length + 1} /Root ${cat} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(out, {type: "application/pdf"});
  }

  async function make() {
    const A = await load(); F = A.F; MARK = A.mark; ART = A.art; Object.values(F).forEach(f => f.used.clear());
    const D = facts(), P = D.P;
    compose(D);
    const who = P.business || P.name || "";
    const slug = who.normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 48) || "My";
    return {blob: await write(pages, `AI plan${who ? " for " + who : ""} · Prequate`), name: `${slug}-AI-plan-Prequate.pdf`};
  }

  /* a real file: a blob link with a download name (Chrome, Android, iOS Safari 13+) */
  btn.addEventListener("click", async () => {
    if (btn.getAttribute("aria-busy") === "true") return;
    btn.setAttribute("aria-busy", "true"); lab.textContent = "Making your PDF…";
    try {
      const {blob, name} = await make(), url = URL.createObjectURL(blob), a = document.createElement("a");
      a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
      lab.textContent = "Saved. Check your downloads.";
    } catch (e) { lab.textContent = "Could not make it. Tap to try again."; }
    btn.removeAttribute("aria-busy"); setTimeout(() => { lab.textContent = LABEL; }, 5000);
  });
})();
