/* Bharat's chip: an AI chip that is always whole. Every pledge splits one block of the die into two smaller
   transistors, so the chip only ever gets denser. Deterministic (seeded): the same count always draws the same chip.
   window.GAVS_CHIP(el, {count, mineIndex, initials, note}) -> {update(n, o), feed(wall, lead), celebrate(), wall}
   feed() takes the gavs_live_pledge_wall answer ({n, list}) or null when offline, and never invents a count.
   Names stay off the chip until asked for: hover a transistor (mouse) for its signer, or tap/click the chip for the list. */
(() => {
  const NS = "http://www.w3.org/2000/svg", calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CAP = 480; // shortcut: past 480 pledges the die stops splitting (keeps the SVG under 600 nodes); the count text keeps counting. Upgrade: draw cells to a canvas.
  const D0 = 82, D1 = 318, C0 = 164, C1 = 236, G = 1.5, all = [];
  let uid = 0;

  const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // a fine 9x9 grid of blocks round the fixed core (72 cells): the chip at zero pledges is already a whole, dense chip,
  // so the first pledge adds a small transistor, not a slab
  const fresh = () => { const b = [D0, C0, C1, D1], xs = [], r = rng(2026), cells = [];
    for (let i = 0; i < 3; i++) for (let s = 0; s < 3; s++) xs.push(b[i] + (b[i + 1] - b[i]) * s / 3); xs.push(D1);
    for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) if (i < 3 || i > 5 || j < 3 || j > 5) cells.push({x: xs[i], y: xs[j], w: xs[i + 1] - xs[i], h: xs[j + 1] - xs[j], o: -1, k: Math.floor(r() * 4)});
    return {cells, r, n: 0}; };
  // each pledge splits the (roughly) largest block along its long side; the new half belongs to that pledge
  function grow(st, n) {
    for (const m = Math.min(n, CAP); st.n < m; st.n++) {
      let best = null, bs = -1; for (const c of st.cells) { const s = c.w * c.h * (.72 + .56 * st.r()); if (s > bs) { bs = s; best = c; } }
      const t = .38 + .24 * st.r(), k = Math.floor(st.r() * 4), c = best;
      if (c.w >= c.h) { const a = c.w * t; st.cells.push({x: c.x + a, y: c.y, w: c.w - a, h: c.h, o: st.n, k}); c.w = a; }
      else { const a = c.h * t; st.cells.push({x: c.x, y: c.y + a, w: c.w, h: c.h - a, o: st.n, k}); c.h = a; }
    }
  }
  const f1 = v => Math.round(v * 10) / 10;
  const box = c => `M${f1(c.x + G / 2)} ${f1(c.y + G / 2)}h${f1(c.w - G)}v${f1(c.h - G)}h${f1(G - c.w)}z`;
  const ctr = c => [c.x + c.w / 2, c.y + c.h / 2];
  const rot = ([x, y], q) => { for (let i = 0; i < q; i++) [x, y] = [400 - y, x]; return [x, y]; };
  const PIN = i => 52 + i * 22.08 + 4.5; // centre of pin i (14 per side)
  const pins = (() => { let d = ""; for (let q = 0; q < 4; q++) for (let i = 0; i < 14; i++) { const x = PIN(i) - 4.5;
    const p = [[x, 20], [x + 9, 20], [x + 9, 44], [x, 44]].map(v => rot(v, q)); d += "M" + p.map(v => v.join(" ")).join("L") + "z"; } return d; })();
  // 16 buses: core edge -> die edge -> a pin, the same on all four sides
  const BUS = []; for (let q = 0; q < 4; q++) [175, 192, 208, 225].forEach((x, i) => { const px = PIN(5 + i);
    BUS.push("M" + [[x, C0], [x, 74], [px, 56], [px, 22]].map(v => rot(v, q).map(f1).join(" ")).join("L")); });
  // where a spark enters the die for a cell: the pin on its nearest side
  function route([cx, cy]) {
    const d = [cy - D0, D1 - cx, D1 - cy, cx - D0], q = d.indexOf(Math.min(...d)), [lx] = rot([cx, cy], (4 - q) % 4);
    const i = Math.max(0, Math.min(13, Math.round((lx - 56.5) / 22.08))), px = PIN(i);
    return [rot([px, 22], q), rot([px, 60], q), rot([Math.max(D0 + 4, Math.min(D1 - 4, lx)), 78], q), [cx, cy]];
  }
  const initials = name => String(name || "").trim().split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase().replace(/[^A-Z0-9ऀ-෿]/g, "").slice(0, 2);
  const word = n => n === 1 ? "pledge" : "pledges";
  const fnName = id => (((window.GAVS || {}).FUNCS || []).find(f => f.id === id) || {}).t || "";
  const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  function GAVS_CHIP(el, o = {}) {
    const id = "ch" + (++uid), wrap = document.createElement("div");
    wrap.className = "chipw";
    wrap.innerHTML = `<svg class="chip" viewBox="0 0 400 400" role="button" tabindex="0" aria-haspopup="dialog" aria-expanded="false"></svg><p class="chiptip" role="tooltip" hidden></p><p class="chipl">Every pledge adds a transistor to <em>Bharat's chip.</em> <span class="chiph">Tap it to see who.</span></p><p class="chipc" aria-live="polite"></p>`;
    el.appendChild(wrap);
    const svg = wrap.querySelector("svg"), note = wrap.querySelector(".chipc"), tip = wrap.querySelector(".chiptip");
    let st = fresh(), count = 0, mine = -1, ini = "", txt = "", drawn = false, who = new Map(), dlg = null, hv = null; // who: pledge index -> {id, name, fn, line}

    function render(before) {
      const cells = st.cells, last = st.n, hotFrom = Math.max(0, last - 6), isNew = c => drawn && !calm && c.o >= before && c.o >= last - 12;
      const mineCell = mine < 0 ? null : cells.find(c => c.o === Math.min(mine, CAP - 1)) || null; // shortcut: a pledge past CAP lights the newest block
      const tone = ["", "", "", "", ""], news = [];
      cells.forEach(c => { if (c === mineCell) return; if (isNew(c)) news.push(c); else tone[c.o >= hotFrom && c.o >= 0 ? 4 : c.k] += box(c); });
      let g = `<defs>
        <linearGradient id="${id}pk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2C2C2C"/><stop offset="1" stop-color="#121212"/></linearGradient>
        <linearGradient id="${id}pn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFC48A"/><stop offset=".5" stop-color="#FF9633"/><stop offset="1" stop-color="#D35F00"/></linearGradient>
        <radialGradient id="${id}co" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#FFB066"/><stop offset=".55" stop-color="#F96900"/><stop offset="1" stop-color="#B84F00"/></radialGradient>
        <radialGradient id="${id}gl"><stop offset="0" stop-color="#FF9633" stop-opacity=".5"/><stop offset="1" stop-color="#F96900" stop-opacity="0"/></radialGradient>
        <radialGradient id="${id}sh"><stop offset="0" stop-color="#000" stop-opacity=".3"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
        <pattern id="${id}m" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#232323"/><path d="M0 2h4" stroke="#FF9633" stroke-opacity=".28" stroke-width=".9"/></pattern>
        <pattern id="${id}l" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#262626"/><circle cx="2.5" cy="2.5" r=".85" fill="#FF9633" fill-opacity=".38"/></pattern></defs>
        <ellipse cx="200" cy="386" rx="168" ry="12" fill="url(#${id}sh)"/>
        <path class="ch-pin" d="${pins}" fill="url(#${id}pn)"/>
        <rect class="ch-pk" x="36" y="36" width="328" height="328" rx="22" fill="url(#${id}pk)"/>
        <circle class="ch-one" cx="56" cy="56" r="5"/>
        <text class="ch-silk" x="60" y="348">BHARAT · AI</text>
        <rect class="ch-die" x="76" y="76" width="248" height="248" rx="9"/>
        <path class="ch-c0" d="${tone[0]}"/><path class="ch-c1" d="${tone[1]}"/><path class="ch-c" d="${tone[2]}" fill="url(#${id}m)"/><path class="ch-c" d="${tone[3]}" fill="url(#${id}l)"/><path class="ch-hot" d="${tone[4]}"/>
        <path class="ch-tr" d="${BUS.join("")}"/>
        ${calm ? "" : BUS.map((d, i) => `<path class="ch-pl" d="${d}" pathLength="1" style="animation-delay:${(-i * .37 % 3).toFixed(2)}s"/>`).join("")}`;
      news.forEach((c, i) => { g += `<path class="ch-nw" d="${box(c)}" style="animation-delay:${(.55 + i * .12).toFixed(2)}s"/>`; });
      if (mineCell) { const [x, y] = ctr(mineCell);
        g += `<path class="ch-tr ch-mt" d="M${f1(x)} ${f1(y)}L${f1(Math.max(C0 + 6, Math.min(C1 - 6, x)))} 200"/>${calm ? "" : `<path class="ch-pl ch-mp" d="M${f1(x)} ${f1(y)}L${f1(Math.max(C0 + 6, Math.min(C1 - 6, x)))} 200" pathLength="1"/>`}
          <path class="ch-me${isNew(mineCell) ? " ch-nw" : ""}" d="${box(mineCell)}"/>${calm ? "" : `<circle class="ch-ring" cx="${f1(x)}" cy="${f1(y)}" r="${f1(Math.max(6, Math.min(mineCell.w, mineCell.h) * .7))}"/>`}`; }
      g += `<circle cx="200" cy="200" r="74" fill="url(#${id}gl)"/>
        <rect class="ch-core" x="${C0 + 5}" y="${C0 + 5}" width="${C1 - C0 - 10}" height="${C1 - C0 - 10}" rx="8" fill="url(#${id}co)"/>
        <path class="ch-cg" d="M${C0 + 5} 188H${C1 - 5}M${C0 + 5} 212H${C1 - 5}M188 ${C0 + 5}V${C1 - 5}M212 ${C0 + 5}V${C1 - 5}"/>
        <text class="ch-ai" x="200" y="208">AI</text>`;
      if (mineCell && ini) { const [x, y] = ctr(mineCell), tw = 14 + 9 * ini.length, above = mineCell.y - 26 > D0;
        const tx = f1(Math.max(D0 + 2, Math.min(D1 - 2 - tw, x - tw / 2))), ty = f1(above ? mineCell.y - 24 : mineCell.y + mineCell.h + 4);
        g += `<g class="ch-tag"><rect x="${tx}" y="${ty}" width="${tw}" height="20" rx="6"/><text x="${f1(+tx + tw / 2)}" y="${f1(+ty + 14.2)}"></text></g>`; }
      svg.innerHTML = g;
      const t = svg.querySelector(".ch-tag text"); if (t) t.textContent = ini;
      svg.setAttribute("aria-label", `Bharat's chip: ${txt}. Each pledge is one transistor. Open the names on the chip.`);
      news.concat(mineCell && isNew(mineCell) ? [mineCell] : []).forEach((c, i) => spark(c, i * 120));
      drawn = true;
    }
    function spark(c, delay) {
      const p = route(ctr(c)), s = document.createElementNS(NS, "circle"); s.setAttribute("class", "ch-sp"); s.setAttribute("r", "3.2"); svg.appendChild(s);
      const a = s.animate(p.map(([x, y], i) => ({transform: `translate(${f1(x)}px,${f1(y)}px)`, opacity: i === 0 ? 0 : 1})), {duration: 620, delay, easing: "cubic-bezier(.5,0,.3,1)", fill: "both"});
      a.onfinish = () => s.remove();
    }
    function update(n, opt = {}) {
      n = Math.max(0, n | 0);
      if ("mineIndex" in opt) mine = opt.mineIndex == null ? -1 : opt.mineIndex;
      if ("initials" in opt) ini = initials(opt.initials);
      if (n < st.n) st = fresh(); // st.n never exceeds CAP
      const before = st.n; grow(st, n); count = n; api.n = n;
      txt = opt.note || `${n.toLocaleString("en-IN")} ${word(n)} so far`; note.innerHTML = ""; note.textContent = txt;
      const b = /^[\d,]+/.exec(txt); if (b) { note.textContent = txt.slice(b[0].length); const e = document.createElement("b"); e.textContent = b[0]; note.prepend(e); }
      render(before);
      if (dlg && dlg.open) fill();
      return api;
    }
    // honest numbers: online = the room's count (plus this phone's pledge if it has not synced yet); offline = only this phone
    function feed(wall, lead) {
      // the funding masterclass signs into the same wall with fn "funding": not this chip's transistors
      if (wall && Array.isArray(wall.list)) { const own = wall.list.filter(p => p.fn !== "funding"); wall = Object.assign({}, wall, {list: own, n: Math.max(0, (wall.n || 0) - (wall.list.length - own.length))}); }
      api.wall = wall; lead = lead || (() => { try { return JSON.parse(localStorage.getItem("gavs-pledge")); } catch (e) { return null; } })();
      const signed = !!(lead && lead.name), nm = signed ? lead.name : "";
      who = new Map(); // only what the wall RPC returns (it already leaves out hidden pledges), plus this phone's own pledge
      if (!wall) { if (signed) who.set(0, lead); return update(signed ? 1 : 0, {mineIndex: signed ? 0 : -1, initials: nm, note: signed ? "1 pledge on this phone" : "Yours can be the first transistor"}); }
      const list = wall.list || [], n = Math.max(wall.n || 0, list.length), k = signed && lead.id != null ? list.findIndex(x => x.id === lead.id) : -1;
      list.forEach((x, i) => who.set(n - list.length + i, x));
      if (k >= 0) return update(n, {mineIndex: n - list.length + k, initials: nm});
      // signed here but not in this list yet (not synced, or newer than the last pull): it is still a real pledge
      if (signed && (lead.id == null || list.every(x => x.id < lead.id))) { who.set(n, lead); return update(n + 1, {mineIndex: n, initials: nm}); }
      return update(n, {mineIndex: -1, initials: nm});
    }
    function celebrate() {
      wrap.classList.remove("ch-cel"); void wrap.offsetWidth; wrap.classList.add("ch-cel"); setTimeout(() => wrap.classList.remove("ch-cel"), 1600);
      const m = svg.querySelector(".ch-me"); if (calm || !m) return;
      const b = m.getBBox(), r = document.createElementNS(NS, "circle"); r.setAttribute("class", "ch-rip"); r.setAttribute("cx", f1(b.x + b.width / 2)); r.setAttribute("cy", f1(b.y + b.height / 2)); r.setAttribute("r", "8");
      svg.appendChild(r); setTimeout(() => r.remove(), 1500);
      const keep = txt; note.textContent = "Your transistor is live."; setTimeout(() => { if (note.textContent === "Your transistor is live.") update(count, {note: keep}); }, 3600);
    }
    // hover (mouse only): the transistor under the pointer names its signer; cells with no known name say nothing
    const at = e => { const m = svg.getScreenCTM(); if (!m) return null; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      return st.cells.find(c => c.o >= 0 && p.x >= c.x && p.x < c.x + c.w && p.y >= c.y && p.y < c.y + c.h) || null; };
    const unhover = () => { tip.hidden = true; if (hv) hv.remove(); };
    svg.addEventListener("pointermove", e => {
      const c = e.pointerType === "mouse" ? at(e) : null, r = c && who.get(c.o);
      if (!r || !r.name) return unhover();
      const f = fnName(r.fn), wr = wrap.getBoundingClientRect();
      tip.textContent = f ? `${r.name} · ${f}` : r.name; tip.hidden = false;
      tip.style.left = f1(e.clientX - wr.left) + "px"; tip.style.top = f1(e.clientY - wr.top) + "px";
      if (!hv || !hv.isConnected) { hv = document.createElementNS(NS, "path"); hv.setAttribute("class", "ch-hv"); svg.appendChild(hv); }
      hv.setAttribute("d", box(c));
    });
    svg.addEventListener("pointerleave", unhover);
    // click or tap (or Enter/Space): the names on the chip, newest first, in a native modal dialog (Escape closes it)
    function fill() {
      const ol = dlg.querySelector("ol"), rows = [...who].sort((a, b) => b[0] - a[0]), host = window.GAVS_RT && window.GAVS_RT.HOST;
      dlg.querySelector(".chipd-n").textContent = rows.length ? txt : "";
      ol.replaceChildren(...rows.map(([o, r]) => { const li = mk("li", o === mine ? "mine" : "");
        li.append(mk("b", "", r.name || "")); const f = fnName(r.fn); if (f) li.append(mk("small", "", f)); if (r.line) li.append(mk("p", "", r.line));
        if (host && r.id != null) { const h = mk("button", "hide", "Hide"); h.type = "button"; h.dataset.hide = r.id; h.setAttribute("aria-label", "Hide " + (r.name || "this pledge")); li.append(h); }
        return li; }));
      if (!rows.length) ol.append(mk("li", "chipd-0", "No pledges yet"));
    }
    function open() {
      unhover();
      if (!dlg) {
        dlg = mk("dialog", "chipd"); dlg.setAttribute("aria-labelledby", id + "h");
        dlg.innerHTML = `<div class="chipd-in"><div class="chipd-h"><h3 id="${id}h">On Bharat's chip</h3><button type="button" class="chipd-x" aria-label="Close">×</button></div><p class="chipd-n"></p><ol></ol></div>`;
        dlg.querySelector(".chipd-x").onclick = () => dlg.close();
        dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); }); // a tap on the backdrop closes it
        dlg.addEventListener("close", () => svg.setAttribute("aria-expanded", "false"));
        document.body.appendChild(dlg);
      }
      fill(); dlg.showModal(); svg.setAttribute("aria-expanded", "true");
    }
    svg.addEventListener("click", open);
    svg.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    const api = {update, feed, celebrate, el: wrap, wall: null};
    // pulses run only while the chip is on screen
    new IntersectionObserver(es => wrap.classList.toggle("on", es[0].isIntersecting)).observe(wrap);
    addEventListener("gavs:lead", e => { const l = e.detail; if (!l || !l.name) return; feed(api.wall, l); celebrate(); });
    update(o.count || 0, {mineIndex: o.mineIndex, initials: o.initials, note: o.note});
    all.push(api);
    return api;
  }
  GAVS_CHIP.all = all;
  // test hook: GAVS_CHIP.set(80, 3, "Ravi Kumar") redraws every chip on the page at 80 pledges with pledge #3 as "mine"
  GAVS_CHIP.set = (n, mineIndex = -1, name = "") => all.forEach(c => c.update(n, {mineIndex, initials: name}));
  window.GAVS_CHIP = GAVS_CHIP;
})();
