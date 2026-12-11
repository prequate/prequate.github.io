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
    fetch("/img/pq.svg").then(r => r.text())]).then(([a, b, c, svg]) => ({F: {F1: ttf(a, "ProductSans-Regular"), F2: ttf(b, "ProductSans-Bold"), F3: ttf(c, "AwesomeSerif-Italic", true)}, mark: wordmark(svg)}))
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
  let F, MARK, pages, pg;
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
  /* the Prequate spiral of the finale (js/finale.js): Archimedean, outside in, dots along it and a glowing core */
  function spiral(cx, cy, R0, line, dotC) {
    const N = 520, T = 4.6, pts = [];
    for (let i = 0; i <= N; i++) { const u = i / N, a = -Math.PI / 2 + u * T * 2 * Math.PI, r = R0 + (6 - R0) * u; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    pg.o.push(`${rgb(line)} RG .7 w ${pts.map((p, i) => `${n2(p[0])} ${n2(H - p[1])} ${i ? "l" : "m"}`).join(" ")} S`);
    for (let i = 1; i <= 30; i++) { const p = pts[Math.round(i / 31 * N)]; dot(p[0], p[1], 1.4 + (i % 3) * .7, dotC); }
    pg.o.push(`q 1 0 0 1 ${n2(cx)} ${n2(H - cy)} cm /Sh1 sh Q`);
    dot(cx, cy, 3.2, "#FFFFFF");
  }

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
  const C = {ink: "#161616", body: "#3B3733", mute: "#8A8279", line: "#E6E0D7", warm: "#F7F3ED", o: "#F96900", o2: "#FF9633", deep: "#C45200", night: "#151413", cream: "#F2F0EA", dim: "#ADA59A"};
  const ML = 62, CW = W - 2 * ML, TOP = 104, BOT = H - 78;
  const kick = (s, c = C.o) => [s.toUpperCase(), "F2", 7.4, c, 1.5];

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

  /* ---------- the document ---------- */
  function compose(D) {
    const {B, P} = D, money = !!(B && B.r), inr = B ? B.inr : String;
    pages = [];

    /* cover */
    page(true);
    spiral(W - 70, H - 190, 330, mix(C.o, C.night, .26), mix(C.o2, C.night, .55));
    logo(ML, 58, 17, C.o2);
    const co = "AI masterclass  ×  GAVS 2026", cw = wid("F2", co, 8.5, .3);
    text(W - ML - cw, 66, co, "F2", 8.5, C.cream, .3);
    text(W - ML - wid("F1", "Bangalore Palace", 8.5, .3), 79, "Bangalore Palace", "F1", 8.5, C.dim, .3);
    let y = 300;
    para([kick("A private AI plan, prepared for")], CW, 12).draw(ML, y); y += 26;
    const nm = (P.name || "").trim() || "You";
    let nz = 46, np; while ((np = para([[nm, "F2", nz, C.cream]], CW - 40, nz * 1.08)).L.length > 2 && nz > 26) nz -= 2;
    np.draw(ML, y); y += np.h + 10;
    if (P.business) { const bp = para([[P.business, "F1", 21, C.dim]], CW - 60, 26); bp.draw(ML, y); y += bp.h; }
    y += 26; rect(ML, y, 38, 2, C.o); y += 20;
    text(ML, y + 9, D.date, "F2", 11, C.cream); y += 20;
    para([["Made at the Prequate AI masterclass, from your own answers.", "F1", 10, C.dim]], CW - 120, 15).draw(ML, y);
    para([["What one of us learns, all of us keep.", "F3", 17, C.o2]], CW, 22).draw(ML, H - 132);
    if (money) text(ML, H - 92, "Every rupee figure in this plan is an estimate from your answers.", "F1", 8, C.dim);
    text(ML, H - 64, "Prequate Advisory", "F2", 8, C.cream);
    const site = "prequateadvisory.com", sw = wid("F1", site, 8); text(W - ML - sw, H - 64, site, "F1", 8, C.dim); link(W - ML - sw, H - 74, sw, 14, "https://www.prequateadvisory.com/");

    /* content pages: blocks that flow, a heading never left alone at a page foot */
    const blocks = [];
    const blk = (h, draw, o = {}) => blocks.push(Object.assign({h, draw}, o));
    const heading = (num, kicker, runs, lead) => {
      const k = para([kick(`${num} · ${kicker}`)], CW, 12), t = para(runs, CW, 34), l = lead ? para([[lead, "F1", 11, C.body]], CW - 40, 16.5) : null;
      blk(12 + 10 + t.h + (l ? 10 + l.h : 0) + 22, y => { k.draw(ML, y); t.draw(ML, y + 22); if (l) l.draw(ML, y + 22 + t.h + 10); }, {keep: true, fresh: 200});
    };
    const H1 = (a, b, c = "") => [[a, "F2", 28, C.ink], [b, "F3", 31, C.o], ...(c ? [[c, "F2", 28, C.ink]] : [])];

    /* 01 · where you stand */
    const known = B && B.T.some(t => t.known);
    heading("01", "Where you stand", H1(D.first ? `${D.first}, here is your ` : "Here is your ", "plan."),
      known ? "It comes from your answers tonight. Start small. Prove one thing in 30 days. Then grow." : "We know only a little about your business yet, so this is a starting plan. Answer a few more questions on the site, then download it again.");
    const told = D.told.slice();
    if (D.heads.length) told.splice(Math.min(told.length, 4), 0, [D.heads.length > 1 ? "Your headaches" : "Your headache", D.heads.map(h => `“${h}”`).join(" · ")]);
    if (told.length > 1) {
      const pad = 22, gap = 18, cw2 = (CW - 2 * pad - 2 * gap) / 3, cells = told.map(([k, v]) => ({k: para([kick(k, C.mute)], cw2, 11), v: para([[v, "F1", 10.5, C.ink]], cw2, 14.5)}));
      const rows = []; for (let i = 0; i < cells.length; i += 3) rows.push(cells.slice(i, i + 3));
      const rh = r => Math.max(...r.map(c => c.k.h + 4 + c.v.h)), title = 16, h = pad + title + 14 + rows.reduce((a, r) => a + rh(r), 0) + (rows.length - 1) * 14 + pad;
      blk(h + 20, y => { rrect(ML, y, CW, h, 10, C.warm); text(ML + pad, y + pad + 11, "What you told us tonight", "F2", 11.5, C.ink);
        let yy = y + pad + title + 14;
        rows.forEach(r => { r.forEach((c, j) => { const x = ML + pad + j * (cw2 + gap); c.k.draw(x, yy); c.v.draw(x, yy + c.k.h + 4); }); yy += rh(r) + 14; }); });
    }
    if (B && B.own.sure) {
      const o = B.own.o, pad = 24, lw = 190, rw = CW - 2 * pad - lw - 24, d = para([[o[1], "F1", 10.5, C.cream]], lw, 15),
        a = para([kick("What AI does for you", C.o2)], rw, 11), av = para([[o[2], "F1", 10, C.dim]], rw, 14.5), t = para([kick("Watch for", C.o2)], rw, 11), tv = para([[o[3], "F1", 10, C.dim]], rw, 14.5);
      const lh = 12 + 10 + 32 + 6 + d.h, rh = 13 + av.h + 12 + 13 + tv.h, h = pad + Math.max(lh, rh) + pad;
      blk(h + 20, y => { rrect(ML, y, CW, h, 10, C.night); para([kick("Your owner type")], lw, 12).draw(ML + pad, y + pad);
        text(ML + pad, y + pad + 12 + 10 + 25, o[0], "F3", 30, C.o2); d.draw(ML + pad, y + pad + 12 + 10 + 32 + 6);
        const rx = ML + pad + lw + 24; let yy = y + pad; a.draw(rx, yy); av.draw(rx, yy + 13); yy += 13 + av.h + 12; t.draw(rx, yy); tv.draw(rx, yy + 13); });
    }
    /* 02 · the top three moves */
    if (B) {
      heading("02", "Your top 3 moves", H1("Fix these three ", "first."), "Each one has three small steps. Tick them off this week, one at a time.");
      if (money) {
        const stats = [[inr(B.yearly), "a year, lost to these 3 problems (estimate)"], [B.hrsY.toLocaleString("en-IN"), "hours a year they eat (estimate)"]];
        if (B.ppl >= 1) stats.push([B.ppl.toFixed(1), "people's time, won back without hiring"]);
        const sw2 = (CW - 20 * (stats.length - 1)) / stats.length, labs = stats.map(s => para([[s[1], "F1", 9, C.mute]], sw2, 12.5));
        const goal = B.tgt ? para([["Your goal: ", "F2", 10, C.ink], [`about ${inr(B.tgt)} a year by year 3 (estimate). Win these hours back and your team has more time to chase it.`, "F1", 10, C.body]], CW, 14.5) : null;
        const how = para([[`How we got this: for each problem, the hours it eats in a week × 48 weeks × the cost of an hour of team time, plus a small share of revenue it quietly loses. Sized for your ${P.rev} business. Your numbers will differ.`, "F1", 8, C.mute]], CW, 11.5);
        const h = 14 + 36 + 6 + Math.max(...labs.map(l => l.h)) + (goal ? 14 + goal.h : 0) + 10 + how.h;
        blk(h + 8, y => { hair(ML, y, ML + CW, y, C.line); stats.forEach((s, i) => { const x = ML + i * (sw2 + 20); text(x, y + 14 + 30, s[0], "F2", 30, i ? C.ink : C.o); labs[i].draw(x, y + 14 + 36 + 6); });
          let yy = y + 14 + 36 + 6 + Math.max(...labs.map(l => l.h)); if (goal) { goal.draw(ML, yy + 14); yy += 14 + goal.h; } how.draw(ML, yy + 10); });
      }
      B.T.forEach((t, i) => {
        const p = t.p, x2 = ML + 58, iw = CW - 58, ti = para([[p.t, "F2", 16, C.ink]], iw, 20), dx = para([[String(p.dx).replace(/<[^>]+>/g, ""), "F1", 10.5, C.body]], iw, 15);
        const cost = money ? `About ${inr(B.costs[i].rupees)} a year · estimate` : "";
        const mv = p.moves.map(m => para([[m[0] + "  ", "F2", 10, C.ink], [m[1], "F1", 10, C.body]], iw - 20, 14));
        const h = 16 + 12 + 6 + ti.h + (cost ? 16 : 0) + 6 + dx.h + 12 + mv.reduce((a, m) => a + m.h + 6, 0) + 12;
        blk(h, y => { hair(ML, y, ML + CW, y, C.line); text(ML, y + 16 + 26, String(i + 1).padStart(2, "0"), "F2", 30, C.o);
          let yy = y + 16; para([kick(B.FN[t.f] || "", C.mute)], iw, 12).draw(x2, yy); yy += 18; ti.draw(x2, yy); yy += ti.h;
          if (cost) { text(x2, yy + 12, cost, "F2", 9.5, C.deep); yy += 16; }
          yy += 6; dx.draw(x2, yy); yy += dx.h + 12;
          mv.forEach(m => { rrect(x2, yy + 3, 9, 9, 2, C.o, .9); m.draw(x2 + 20, yy); yy += m.h + 6; }); });
      });
    }

    /* 03 · 90 days */
    if (B) {
      heading("03", "Your 90 days", H1("Your next 90 ", "days."));
      const gap = 18, cw3 = (CW - 2 * gap) / 3;
      const cols = B.plan.map(([d, h, xs]) => ({d, h: para([[h, "F2", 12, C.ink]], cw3, 16), xs: xs.map(x => para([[x, "F1", 9.5, C.body]], cw3 - 12, 13.5))}));
      const ch = c => 3 + 12 + 12 + c.h.h + 10 + c.xs.reduce((a, x) => a + x.h + 7, 0), h = Math.max(...cols.map(ch));
      blk(h + 24, y => cols.forEach((c, i) => { const x = ML + i * (cw3 + gap); rect(x, y, cw3, 2.5, i ? mix(C.o, "#FFFFFF", .45 - i * .1) : C.o);
        para([kick(c.d, C.mute)], cw3, 12).draw(x, y + 14); c.h.draw(x, y + 14 + 18); let yy = y + 14 + 18 + c.h.h + 10;
        c.xs.forEach(t => { dot(x + 2.5, yy + 7, 2, C.o); t.draw(x + 12, yy); yy += t.h + 7; }); }));
    }

    /* 04 · install from tonight: the AI team and the protocols */
    if (B && B.agents.length) {
      heading("04", "Install from tonight", H1("Your AI ", "team."));
      const gap = 14, cw2 = (CW - gap) / 2, pad = 16, iw = cw2 - 2 * pad;
      const cards = B.agents.map(a => ({n: para([[a[0], "F2", 12, C.ink]], iw, 16), r: [["On its own", a[1], C.mute], ["Drafts for your OK", a[2], C.mute], ["Never", a[3], C.deep]].map(([k, v, c]) => ({k: para([kick(k, c)], iw, 11), v: para([[v, "F1", 9.5, C.body]], iw, 13.5)}))}));
      const chh = c => pad + c.n.h + 8 + c.r.reduce((a, r) => a + 11 + 2 + r.v.h + 8, 0) + pad - 8;
      for (let i = 0; i < cards.length; i += 2) {
        const row = cards.slice(i, i + 2), h = Math.max(...row.map(chh));
        blk(h + gap, y => row.forEach((c, j) => { const x = ML + j * (cw2 + gap); rrect(x, y, cw2, h, 9, C.warm); c.n.draw(x + pad, y + pad); let yy = y + pad + c.n.h + 8;
          c.r.forEach(r => { r.k.draw(x + pad, yy); r.v.draw(x + pad, yy + 13); yy += 11 + 2 + r.v.h + 8; }); }));
      }
      /* the protocols to install and the safety rules (as the site shows them), side by side */
      {
      const two = D.rules.length > 0, cw2 = two ? (CW - 28) / 2 : CW, lib = "ai.builtatprequate.com/library";
      const col = (title, rows, numFill) => ({t: para([[title, "F2", 13, C.ink]], cw2, 18), rows: rows.map(r => para(r, cw2 - 24, 14.5)), numFill});
      const cols = [col("Install these Prequate Protocols", (B.protos || []).map(p => [[p[0] + "  ", "F2", 10, C.ink], [p[1], "F1", 10, C.body]]))];
      if (two) cols.push(col("Stay safe", D.rules.map(r => [[r, "F1", 10, C.body]]), true));
      const lt = para([["Free, in the Library: ", "F1", 9, C.mute], [lib, "F2", 9, C.deep]], cw2, 13);
      const chh = (c, i) => 10 + c.t.h + 8 + c.rows.reduce((a, x) => a + x.h + 7, 0) + (i ? 0 : 4 + lt.h);
      blk(Math.max(...cols.map(chh)) + 22, y => cols.forEach((c, i) => { const x = ML + i * (cw2 + 28); c.t.draw(x, y + 10); let yy = y + 10 + c.t.h + 8;
        c.rows.forEach((r, j) => { const s = String(j + 1); if (c.numFill) { dot(x + 8, yy + 7.3, 8, C.warm); text(x + 8 - wid("F2", s, 8.5) / 2, yy + 10.4, s, "F2", 8.5, C.o); }
          else text(x, yy + 10.6, s, "F2", 10, C.o); r.draw(x + 24, yy); yy += r.h + 7; });
        if (!i) { lt.draw(x, yy + 4); link(x + wid("F1", "Free, in the Library: ", 9), yy + 4, wid("F2", lib, 9), 13, "https://ai.builtatprequate.com/library#protocols"); } }), {});
      }
    }


    /* flow the blocks */
    const first = pages.length; page(false); y = TOP;
    blocks.forEach((b, i) => {
      const need = b.h + (b.keep && blocks[i + 1] ? blocks[i + 1].h : 0);
      if (y > TOP && ((b.fresh && BOT - y < b.fresh) || y + need > BOT)) { page(false); y = TOP; }
      b.draw(y); y += b.h;
    });
    const content = pages.slice(first), who = [P.business, P.name].filter(Boolean)[0] || "";
    content.forEach((p, i) => { pg = p; logo(ML, 44, 10.5, C.o);
      const r = `Your AI plan${who ? " · " + who : ""}`; text(W - ML - wid("F1", r, 7.5, .3), 52, r, "F1", 7.5, C.mute, .3);
      hair(ML, H - 54, W - ML, H - 54, C.line); text(ML, H - 38, "Prequate  ×  GAVS 2026  ·  Bangalore Palace", "F1", 7.5, C.mute, .3);
      const n = `${i + 2} / ${content.length + 2}`; text(W - ML - wid("F2", n, 7.5, .3), H - 38, n, "F2", 7.5, C.mute, .3); });

    /* closing */
    page(true);
    spiral(W / 2, 236, 190, mix(C.o, C.night, .3), mix(C.o2, C.night, .6));
    y = 482;
    para([kick(D.first ? `Thank you, ${D.first}` : "Thank you")], CW, 12).draw(ML, y); y += 24;
    const hd = para([["Come build ", "F2", 34, C.cream], ["Bharat", "F3", 38, C.o2], [" with us.", "F2", 34, C.cream]], CW, 40); hd.draw(ML, y); y += hd.h + 16;
    const note = para([["You came tonight to learn. The real work starts tomorrow, one problem at a time. When something works, tell us. When it does not, tell us that too. What one of us learns, all of us keep.", "F1", 11.5, C.dim]], CW - 70, 17.5);
    note.draw(ML, y); y += note.h + 30;
    [["Say hello on LinkedIn: ", "https://www.linkedin.com/company/prequate/", "https://www.linkedin.com/company/prequate/"], ["Write to Tanmay: ", "tanmay@prequate.one", "mailto:tanmay@prequate.one"]].forEach(([k, v, u]) => {
      hair(ML, y, ML + CW, y, mix(C.cream, C.night, .14)); const kx = wid("F1", k, 11);
      text(ML, y + 25, k, "F1", 11, C.dim); text(ML + kx, y + 25, v, "F2", 11, C.cream); link(ML + kx, y + 10, wid("F2", v, 11), 20, u); y += 38; });
    logo(ML, H - 84, 12, C.o2);
    text(W - ML - wid("F1", "AI masterclass  ×  GAVS 2026  ·  Bangalore Palace", 7.5, .3), H - 76, "AI masterclass  ×  GAVS 2026  ·  Bangalore Palace", "F1", 7.5, C.dim, .3);
    para([["© 2026 Prequate Advisory, by Tanmay Arora. Prequate and Prequate Protocols are trademarks of Prequate Advisory. Keep this notice when you use or share this.", "F1", 6.4, mix(C.dim, C.night, .7)]], CW, 10).draw(ML, H - 56);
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
    const cat = id(), root = id(), info = id(), sh = id(), fids = {};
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
    objs[sh - 1] = "<< /ShadingType 3 /ColorSpace /DeviceRGB /Coords [0 0 0 0 0 130] /Function << /FunctionType 2 /Domain [0 1] /C0 [1 .62 .28] /C1 [.082 .078 .075] /N .42 >> /Extend [false false] >>";
    const res = `<< /Font << ${Object.entries(fids).map(([k, v]) => `/${k} ${v} 0 R`).join(" ")} >> /Shading << /Sh1 ${sh} 0 R >> >>`, kids = [];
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
    const A = await load(); F = A.F; MARK = A.mark; Object.values(F).forEach(f => f.used.clear());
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
