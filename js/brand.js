/* The cover's chip: Bharat's chip (js/chip.js), one transistor per pledge. Reads the room's count while the cover is
   on screen; offline it shows only this phone's pledge. */
(() => {
  const cover = document.querySelector(".cover"), host = cover && cover.querySelector(".ctext"), R = window.GAVS_RT;
  if (!host || !window.GAVS_CHIP) return;
  const chip = window.GAVS_CHIP(host);
  chip.feed(null);
  let vis = false;
  const pull = () => R && R.rpc && (R.read ? R.read("wall") : R.rpc("gavs_live_pledge_wall")).then(d => { if (JSON.stringify(d) !== JSON.stringify(chip.wall)) chip.feed(d); }).catch(() => {});
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) pull(); }).observe(cover);
  setInterval(() => { if (vis && !document.hidden) pull(); }, 15000);
})();
