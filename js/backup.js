// Registers the backup route (sw.js) on the main site only.
if ("serviceWorker" in navigator && location.hostname === "gavs-ai-masterclass.vercel.app") navigator.serviceWorker.register("/sw.js").catch(() => {});
