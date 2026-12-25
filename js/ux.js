/* Feel layer: light/dark switch, a buzz on every tap, a soft rising note as each new screen arrives,
   and the pledge at the bottom signed in the font they chose at the gate. */
(() => {
  const $ = s => document.querySelector(s), root = document.documentElement;
  const muted = () => { try { return /^(off|false|0)$/.test(localStorage.getItem("pq-sound") || ""); } catch (e) { return false; } };

  // light / dark
  const snd = $("#sndb");
  if (snd) {
    const b = document.createElement("button"); b.type = "button"; b.className = "chipb themeb"; b.id = "themeb";
    b.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><g class="tsun"><circle cx="12" cy="12" r="4.2" fill="currentColor"/><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></g></g><path class="tmoon" d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="currentColor"/></svg>';
    const sync = () => { const l = root.classList.contains("light"); b.setAttribute("aria-label", l ? "Switch to dark mode" : "Switch to light mode"); b.setAttribute("aria-pressed", String(l)); };
    b.onclick = () => { root.classList.add("theming"); root.classList.toggle("light"); try { localStorage.setItem("pq-theme", root.classList.contains("light") ? "light" : "dark"); } catch (e) {} sync(); setTimeout(() => root.classList.remove("theming"), 700); };
    sync(); snd.parentNode.insertBefore(b, snd);
  }

  // phones: Library, QR, theme and sound fold into one menu button; Escape or a tap elsewhere closes it
  const mb = $("#menub"), hdr = $(".bar");
  if (mb && hdr) {
    const open = on => { hdr.classList.toggle("menu-open", on); mb.setAttribute("aria-expanded", String(on)); };
    mb.onclick = e => { e.stopPropagation(); open(!hdr.classList.contains("menu-open")); };
    document.addEventListener("click", e => { if (!e.target.closest("#barm") || e.target.closest("a,#qrb")) open(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && hdr.classList.contains("menu-open")) { open(false); mb.focus(); } });
  }

  // a light buzz on every tap (phones that support it)
  document.addEventListener("pointerdown", e => { if (e.target.closest("button,a.pbtn,a.chipb,[role=button],label")) navigator.vibrate?.(8); }, {passive: true});

  // a soft note as each new screen arrives, a little higher every time (only after the first tap, only with sound on)
  let ac = null, armed = false, step = 0; const seen = new Set();
  addEventListener("pointerdown", () => { armed = true; }, {once: true, passive: true});
  const note = () => { if (!armed || muted() || matchMedia("(prefers-reduced-motion: reduce)").matches) return; try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine"; o.frequency.value = [392, 440, 494, 523, 587, 659, 698, 784][step++ % 8];
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.035, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .7);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .75); } catch (e) {} };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !seen.has(e.target)) { seen.add(e.target); note(); } }), {threshold: .55});
  addEventListener("load", () => document.querySelectorAll("#deck > .sc").forEach(s => io.observe(s)));

  // the pledge at the bottom: signed with their name, in their chosen signature font
  const FONTS = ['"Mrs Saint Delafield"', '"Homemade Apple"', '"Allura"'];
  const sign = d => { if (!d || !d.name) return; root.style.setProperty("--sigf", (FONTS[d.sig | 0] || FONTS[0]) + ",Kalam,cursive");
    const f = $("#pgform"); if (f && !f.classList.contains("sent")) { f.classList.add("sent"); const s = $("#pgsig2"); if (s) s.textContent = d.name;
      const w = $("#pgwhere"); if (w) w.textContent = "Signed at the door. Your toolkit, desk and Library are open."; }
    // owner, 8 Dec: "Built for {name}" bottom-left, in the credit row that is already there (no new row), as on the funding site
    const e = $(".eng"); if (e) { let c = e.querySelector(".eng-for"); if (!c) { c = document.createElement("span"); c.className = "eng-for"; c.innerHTML = "Built for <b></b>"; const by = document.createElement("span"); by.className = "eng-by"; by.append(...e.childNodes); e.append(c, by); }
      c.querySelector("b").textContent = d.name; e.classList.add("has-for"); } };
  try { sign(JSON.parse(localStorage.getItem("gavs-pledge") || "null")); } catch (e) {}
  addEventListener("gavs:lead", e => sign(e.detail));
})();
