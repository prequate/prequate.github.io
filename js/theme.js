// Runs in <head>. First: anyone who signed in before the rooms were cleared (25 Dec 2026, 9:45 PM) starts again from the opening.
try { const at = k => { const v = JSON.parse(localStorage.getItem(k) || "null"); return v ? Date.parse(v.signedAt || "") || +v.t || 0 : 0; }, CLEARED = Date.parse("2026-12-25T21:45:00+05:30");
  if ([at("gavs-pledge"), at("fund-delegate")].some(t => t > 1e12 && t < CLEARED)) Object.keys(localStorage).filter(k => /^(gavs|fund)/.test(k)).forEach(k => localStorage.removeItem(k)); } catch (e) { /* storage blocked: nothing to clear */ }
// Runs in <head> so the page never flashes the wrong theme. Light (the Compass look) is the default; dark is opt-in.
try { if (localStorage.getItem("pq-theme") !== "dark") document.documentElement.classList.add("light"); } catch (e) { document.documentElement.classList.add("light"); }
