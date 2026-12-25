/* Backup route (free). If Vercel can't serve a page (the site paused at the free plan's monthly limit, overloaded, or
   blocking a venue Wi-Fi as an attack), the browser opens the same page on the backup copy at prequate.github.io.
   Works for anyone who has opened the site once (the phone keeps this file). It only touches page loads, never the
   database calls, and does nothing on the backup copy itself. Kept in step by v3/backup/publish.sh. */
const PRIMARY = "ai.builtatprequate.com", OLD = "gavs-ai-masterclass.vercel.app", BACKUP = "https://prequate.github.io";
const down = s => s === 402 || s === 403 || s === 429 || s >= 500;
function away(url) { const u = new URL(url); u.searchParams.delete("host"); return Response.redirect(BACKUP + u.pathname + u.search + u.hash, 302); } // the host key never travels
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.mode !== "navigate" || ![PRIMARY, OLD].includes(self.location.host) || new URL(r.url).host !== self.location.host) return;
  e.respondWith(fetch(r).then(res => (down(res.status) ? away(r.url) : res), () => away(r.url)));
});
if (typeof module === "object") module.exports = {down, away, PRIMARY, BACKUP};
