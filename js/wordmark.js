/* The header wordmark in round dots: "GAVS × PREQUATE" in the 5x7 dot font from the Prequate AI build (owner, 11 Dec:
   "Top left corner must say GAVS x PREQUATE in that dotted format"). One row on wide screens; on phones it stacks,
   "GAVS ×" over "PREQUATE", so it fits beside the tool buttons. Drawn once as SVG, crisp, follows the theme (currentColor).
   Shared with the AI masterclass: keep the glyphs and lockup the same on both sites. */
(() => {
  const F = {P: "11110100011000111110100001000010000", R: "11110100011000111110101001001010001", E: "11111100001000011110100001000011111",
    Q: "01110100011000110001101011001001101", U: "10001100011000110001100011000101110", A: "01110100011000111111100011000110001",
    T: "11111001000010000100001000010000100", I: "01110001000010000100001000010001110", G: "01110100011000010111100011000101111",
    V: "10001100011000110001100010101000100", S: "01111100001000001110000010000111110", X: "00000000000101000100010100000000000",
    " ": "00000000000000000000000000000000000"};
  // "X" is the small centred cross (×) between the two names; it is drawn a step lighter (.brand-x)
  const dots = (t, x0, y0) => { let out = "", x = x0; for (const ch of t) { const g = F[ch]; for (let i = 0; i < 35; i++) if (g[i] === "1") out += `<circle${ch === "X" ? ' class="brand-x"' : ""} cx="${(x + i % 5 + .5).toFixed(1)}" cy="${(y0 + Math.floor(i / 5) + .5).toFixed(1)}" r=".47"/>`; x += 6; } return [out, x]; };
  const [row, rowEnd] = dots("GAVSXPREQUATE", 0, 0), [top] = dots("GAVSX", 0, 0), [bottom, stackEnd] = dots("PREQUATE", 0, 8);
  const svg = (cls, body, w, h) => `<svg class="brand-dots ${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false"><g fill="currentColor">${body}</g></svg>`;
  const html = svg("brand-row", row, rowEnd - 1, 7) + svg("brand-stack", top + bottom, stackEnd - 1, 15);
  const go = () => document.querySelectorAll(".brand-word").forEach(el => { if (el.dataset.dots) return; el.dataset.dots = 1; el.insertAdjacentHTML("afterend", html); el.classList.add("vh"); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
