// Registers the backup route (sw.js) on the main site only.
if ("serviceWorker" in navigator && ["ai.builtatprequate.com", "gavs-ai-masterclass.vercel.app"].includes(location.hostname)) navigator.serviceWorker.register("/sw.js").catch(() => {});
