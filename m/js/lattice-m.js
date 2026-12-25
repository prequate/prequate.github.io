// owner: C1
// Copied from ~/Desktop/PREQUATE/COMPASS/site/js/lattice-m.js (same API: window.Lattice; module.exports under node). Tests: qa/lattice/.
// lattice-m.js: sikku lattice generator (classic script, window.Lattice; module.exports under node for tests).
(function () {
// lattice-m.js: sikku lattice generator. One closed line that loops around every dot. No dependencies.
// Half-unit coordinates: dot (i,j) sits at (2i+1, 2j+1). A "gate" is an edge midpoint between two dot cells (X+Y odd).
// Each gate is CROSS (line passes straight through: an X), ALONG (mirror along the edge: line wraps back round
// its own dot) or ACROSS (mirror across the edge: line slips between the two dots). Gates on the outer edge are ALONG.
const CROSS = 0, ALONG = 1, ACROSS = 2, DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

function rng(seed) { // mulberry32: same seed, same lattice, on every device
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// mask: Set of "i,j"; size: side of the square the mask fits in (fixes the rotation centre).
// opts.sym: 4-fold rotational symmetry (needs odd size). opts.crossing: 0..1, share of gates turned into crossings.
function makeLattice(mask, size, { seed = 1, crossing = 0.6, sym = true } = {}) {
  const rand = rng(seed), S = 2 * size, has = (i, j) => mask.has(i + ',' + j), state = new Map();
  // numeric gate keys (same Map order as string keys, faster)
  const K = (X, Y) => X * 4096 + Y, gate = (i, j, [di, dj]) => [2 * i + 1 + di, 2 * j + 1 + dj];
  const addCell = (i, j) => { for (const d of DIRS) { const k = K(...gate(i, j, d)); if (!state.has(k)) state.set(k, ALONG); } };
  for (const c of mask) addCell(...c.split(',').map(Number));

  const turn = (X, Y, dx, dy) => { // direction after arriving at a gate
    const s = state.get(K(X, Y));
    if (s === CROSS) return [dx, dy];
    return (s === ALONG) === (X % 2 === 0) ? [-dx, dy] : [dx, -dy];
  };
  const trace = (countOnly) => { // every loop, as a list of gates [X,Y] (or just how many)
    const used = new Set(), loops = [];
    for (const k of state.keys()) {
      const X0 = k >> 12, Y0 = k & 4095;
      for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const seg = (2 * X0 + dx + 1) * 16384 + 2 * Y0 + dy + 1; // same key from either end
        if (used.has(seg) || !has(Math.min(X0, X0 + dx) >> 1, Math.min(Y0, Y0 + dy) >> 1)) continue;
        const loop = []; let X = X0, Y = Y0, d = [dx, dy];
        do { used.add((2 * X + d[0] + 1) * 16384 + 2 * Y + d[1] + 1); X += d[0]; Y += d[1]; countOnly || loop.push([X, Y]); d = turn(X, Y, ...d); }
        while (X !== X0 || Y !== Y0 || d[0] !== dx || d[1] !== dy);
        loops.push(loop);
      }
    }
    return loops;
  };

  // inner gates (dots on both sides), grouped into orbits of the rotation (X,Y) -> (S-Y, X)
  const seen = new Set(), orbits = [];
  for (const c of mask) {
    const [i, j] = c.split(',').map(Number);
    for (const d of [[1, 0], [0, 1]]) {
      if (!has(i + d[0], j + d[1])) continue;
      let [x, y] = gate(i, j, d); const orb = [];
      for (let r = 0; r < (sym ? 4 : 1); r++) { if (!seen.has(K(x, y))) { seen.add(K(x, y)); orb.push(K(x, y)); } [x, y] = [S - y, x]; }
      if (orb.length) orbits.push(orb);
    }
  }
  const set = (orb, s) => orb.forEach(k => state.set(k, s));
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rand() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // 1. each dot starts as its own loop. Flip orbits only when that merges loops, until one line remains.
  let count = trace(true).length;
  for (let pass = 0; pass < 6 && count > 1; pass++) for (const orb of shuffle(orbits.slice())) {
    const before = state.get(orb[0]);
    for (const s of rand() < 0.5 ? [ACROSS, CROSS] : [CROSS, ACROSS]) {
      set(orb, s); const c = trace(true).length;
      if (c < count) { count = c; break; }
      set(orb, before);
    }
  }
  // 2. decorate: add crossings where the line stays one line
  if (count === 1) for (const orb of shuffle(orbits.slice())) {
    if (rand() > crossing || state.get(orb[0]) === CROSS) continue;
    const before = state.get(orb[0]); set(orb, CROSS);
    if (trace(true).length !== 1) set(orb, before);
  }

  return {
    trace, ok: count === 1,
    // Add one dot next to the drawing. Opening the one gate it shares with a neighbour merges its loop into the
    // line, so it stays one line with no search, and nothing else in the drawing moves.
    add(i, j) {
      if (has(i, j)) return false;
      const nb = shuffle(DIRS.slice()).find(([di, dj]) => has(i + di, j + dj));
      if (!nb) return false; // must touch the drawing
      mask.add(i + ',' + j); addCell(i, j); state.set(K(...gate(i, j, nb)), ACROSS);
      return true;
    },
  };
}

// SVG path for a loop. Gate corners are rounded by quadratic curves through segment midpoints, so a crossing
// comes out as a straight diagonal, a mirror as a round turn, and each dot gets a near-circular loop.
// cell = [i,j] returns only the part of the line that loops that dot (for the "your dot joins" moment).
function toPath(loop, unit, cell) {
  const n = loop.length, p = i => loop[(i + n) % n].map(v => v * unit / 2);
  const mid = i => { const a = p(i), b = p(i + 1); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  const inCell = i => { const a = loop[(i + n) % n], b = loop[(i + 1) % n]; return Math.min(a[0], b[0]) >> 1 === cell[0] && Math.min(a[1], b[1]) >> 1 === cell[1]; };
  const f = ([x, y]) => +x.toFixed(2) + ' ' + +y.toFixed(2);
  if (!cell || n <= 4) { let d = 'M' + f(mid(0)); for (let i = 1; i <= n; i++) d += 'Q' + f(p(i)) + ' ' + f(mid(i)); return d + 'Z'; }
  let d = ''; // every run of the line through the cell (a dot with crossings has several), on the same curve pieces
  for (let s = 0; s < n; s++) {
    if (!inCell(s) || inCell(s - 1)) continue;
    let i = s; d += 'M' + f(mid(s - 1));
    for (; inCell(i); i++) d += 'Q' + f(p(i)) + ' ' + f(mid(i));
    d += 'Q' + f(p(i)) + ' ' + f(mid(i));
  }
  return d;
}

// Dot layouts
const diamond = r => { const m = new Set(); for (let i = 0; i <= 2 * r; i++) for (let j = 0; j <= 2 * r; j++) if (Math.abs(i - r) + Math.abs(j - r) <= r) m.add(i + ',' + j); return { mask: m, size: 2 * r + 1 }; };
const rect = (w, h) => { const m = new Set(); for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) m.add(i + ',' + j); return { mask: m, size: Math.max(w, h) }; };
// Communal order: ring by ring out from the centre, clockwise from north. Any prefix stays one connected piece.
const spiral = (r) => { const c = []; for (let i = 0; i <= 2 * r; i++) for (let j = 0; j <= 2 * r; j++) { const d = Math.abs(i - r) + Math.abs(j - r); if (d <= r) c.push([d, (Math.atan2(i - r, r - j) + 2 * Math.PI) % (2 * Math.PI), i, j]); } return c.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([, , i, j]) => [i, j]); };
function communal(N, seed = 1) { // N dots, built by adding one dot at a time, exactly as a live signup does
  const r = Math.ceil(Math.sqrt(N / 2)) + 1, order = spiral(r), size = 2 * r + 1;
  const k = makeLattice(new Set([order[0].join(',')]), size, { seed, sym: false });
  for (let t = 1; t < N; t++) k.add(...order[t]);
  return { lattice: k, order, size };
}


// Browser only: draw a path in, start to end. With vector-effect:non-scaling-stroke, browsers measure dashes in screen
// space, so a pathLength="1" dash comes out short when the SVG is drawn larger than its viewBox (checked in Chromium
// and WebKit). For the draw, use a plain user-unit stroke and a measured dash; hand back to the CSS when it ends.
function drawIn(path, timing) {
  const ctm = path.getScreenCTM(), sc = (ctm && Math.hypot(ctm.a, ctm.b)) || 1, st = path.style;
  const w = parseFloat(getComputedStyle(path).strokeWidth) || 1.5, L = path.getTotalLength();
  if (!L || !path.animate) return null;
  st.vectorEffect = 'none'; st.strokeWidth = w / sc + 'px'; st.strokeDasharray = L + ' ' + L;
  const a = path.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], Object.assign({ easing: 'linear', fill: 'backwards' }, timing));
  a.onfinish = a.oncancel = () => { st.vectorEffect = st.strokeWidth = st.strokeDasharray = ''; };
  return a;
}

const api = { makeLattice, toPath, diamond, rect, spiral, communal, drawIn };
if (typeof module !== 'undefined') module.exports = api; else window.Lattice = api;
})();
