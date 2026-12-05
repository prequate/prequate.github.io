/* The header wordmark in round dots: PREQUATE with a small AI above its end, in the 5x7 dot font from the earlier
   Prequate AI build (site/js/wordmark.js). Drawn once as SVG so it is crisp and follows the theme (currentColor). */
(() => {
  const F = {P: "11110100011000111110100001000010000", R: "11110100011000111110101001001010001", E: "11111100001000011110100001000011111",
    Q: "01110100011000110001101011001001101", U: "10001100011000110001100011000101110", A: "01110100011000111111100011000110001",
    T: "11111001000010000100001000010000100", I: "01110001000010000100001000010001110"};
  const dots = (t, x0, y0, s) => { let out = "", x = x0; for (const ch of t) { const g = F[ch]; for (let i = 0; i < 35; i++) if (g[i] === "1") out += `<circle cx="${(x + i % 5 * s + s / 2).toFixed(2)}" cy="${(y0 + Math.floor(i / 5) * s + s / 2).toFixed(2)}" r="${(s * .47).toFixed(2)}"/>`; x += 6 * s; } return [out, x]; };
  const [word, end] = dots("PREQUATE", 0, 0, 1), [sup, w] = dots("AI", end + 2.4, 0, 1); // one baseline, so it centres with MASTERCLASS
  const svg = `<svg class="brand-dots" viewBox="0 0 ${w.toFixed(1)} 7" aria-hidden="true" focusable="false"><g fill="currentColor">${word}</g><g class="brand-ai">${sup}</g></svg>`;
  const go = () => document.querySelectorAll(".brand-word").forEach(el => { if (el.dataset.dots) return; el.dataset.dots = 1; el.insertAdjacentHTML("afterend", svg); el.classList.add("vh"); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
