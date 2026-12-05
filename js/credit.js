/* Every prompt that leaves this site carries Prequate and Tanmay Arora (owner rule, 4 Dec 2026).
   One place for all copy and open-in-AI paths: clipboard copies of prompt-sized text, and links or windows
   opening Claude or ChatGPT with ?q=, get the credit line if they don't already have it. */
(() => {
  const CREDIT = "\n\n---\nPrompt by Prequate Advisory (https://www.prequateadvisory.com/) · built by Tanmay Arora (https://www.linkedin.com/in/tanmayaroraaa/)";
  const credit = t => (typeof t === "string" && t.length > 280 && !/tanmayaroraaa/.test(t) ? t + CREDIT : t);
  const AI = /^https:\/\/(claude\.ai\/new|chatgpt\.com\/)\?/;
  const fixUrl = u => {
    try { const url = new URL(u, location.href); if (!AI.test(url.href)) return u;
      const q = url.searchParams.get("q"), c = credit(q || ""); if (!q || c === q) return u; // untouched: keep the caller's exact encoding
      url.searchParams.delete("q"); const rest = url.search.slice(1);
      return url.origin + url.pathname + "?q=" + encodeURIComponent(c) + (rest ? "&" + rest : "") + url.hash; }
    catch { return u; }
  };
  const cb = navigator.clipboard;
  if (cb && cb.writeText) { const w = cb.writeText.bind(cb); cb.writeText = t => w(credit(t)); }
  const open = window.open; window.open = (u, ...r) => open.call(window, typeof u === "string" ? fixUrl(u) : u, ...r);
  // links: rewrite just before the browser follows them
  const touch = e => { const a = e.target.closest && e.target.closest("a[href]"); if (a && AI.test(a.href)) a.href = fixUrl(a.href); };
  addEventListener("click", touch, true); addEventListener("auxclick", touch, true); addEventListener("contextmenu", touch, true);
})();
