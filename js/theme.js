// Runs in <head> so the page never flashes the wrong theme. Light (the Compass look) is the default; dark is opt-in.
try { if (localStorage.getItem("pq-theme") !== "dark") document.documentElement.classList.add("light"); } catch (e) { document.documentElement.classList.add("light"); }
