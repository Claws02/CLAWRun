// ============================================================
// LAND — how high the ground is, what it is made of, and what stands on it
// ============================================================
// Worked out from data/lands.js and a seed, the same every time, by the game and the picture alike. No three.js.
//   height(x, z)  water(x, z) → depth  place(x, z)  landAt(x, z)  rim(x, z) → metres past the edge of where you can go (under 0: inside)
//   path(x, z) → metres to the nearest trodden way (9 at most)   props: [{ t, x, z, r, s, seed }]   around(x, z) → the props near a point
//   push(x, z, r) → where a body of radius r may stand   openWays(set) → which gates are open (the only thing here that changes)
// ============================================================
import { WORLD as W, PLACES, HOMES, STONES, BERRIES, PONDS } from '../data/lands.js';
import { rng, noise2 } from './rng.js';

const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hyp = (x, z) => Math.sqrt(x * x + z * z), flat = (h, x, z, c, r, y) => { const d = hyp(x - c.x, z - c.z); if (d > r * 1.9) return h; return h + (y - h) * ss(r * 1.9, r * 0.9, d); };
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const [VALLEY, NOON, FEN, RIME] = W.lands, inLand = (l, x, z) => hyp(x - l.x, (z - l.z) * 0.98) - l.edge;
const along = (w, x, z) => { const dx = w.to.x - w.from.x, dz = w.to.z - w.from.z, k = Math.min(1, Math.max(0, ((x - w.from.x) * dx + (z - w.from.z) * dz) / (dx * dx + dz * dz))); return hyp(x - w.from.x - dx * k, z - w.from.z - dz * k); };
/** Metres past the edge of the world at a point; less than nothing inside it. */
export function rim(x, z) { let d = 1e9; for (const l of W.lands) d = Math.min(d, inLand(l, x, z)); for (const w of W.ways) d = smin(d, along(w, x, z) - w.w, 9); return d; }
export function landAt(x, z) { let b = VALLEY, m = 1e9; for (const l of W.lands) { const d = inLand(l, x, z); if (d < m) { m = d; b = l; } } return b; }
export function place(x, z) { let best = PLACES[0], b = 1e9; for (const p of PLACES) { const d = hyp(x - p.x, z - p.z) / p.r; if (d < b) { b = d; best = p; } } return best; }

// ---- trodden ways -----------------------------------------------------------------------------------------------
/** The first path's x at each z: from the den north, by the downs, to the ring. */
export const pathX = z => Math.sin(z * 0.045 + 0.6) * 9 * ss(66, 40, z) * ss(-66, -40, z);
const TROD = [Array.from({ length: 128 }, (_, i) => [pathX(66 - i), 66 - i])];
for (const l of W.lands) for (const p of l.paths) {
    const out = [], at = i => p[Math.min(p.length - 1, Math.max(0, i))];
    for (let i = 0; i < p.length - 1; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], n = Math.ceil(hyp(c[0] - b[0], c[1] - b[1])); for (let q = 0; q < n; q++) { const t = q / n, f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); out.push([f(0), f(1)]); } }
    TROD.push(out);
}

// ---- the grid ---------------------------------------------------------------------------------------------------
export const CELL = 1.45; const X0 = -320, Z0 = -324, NX = Math.ceil((320 - X0) / CELL) + 1, NZ = Math.ceil((120 - Z0) / CELL) + 1;
const H = new Float32Array(NX * NZ), P = new Float32Array(NX * NZ).fill(9), E = new Float32Array(NX * NZ);
for (const way of TROD) for (const [x, z] of way) { const i0 = Math.round((x - X0) / CELL), j0 = Math.round((z - Z0) / CELL); for (let j = Math.max(0, j0 - 7); j <= Math.min(NZ - 1, j0 + 7); j++) for (let i = Math.max(0, i0 - 7); i <= Math.min(NX - 1, i0 + 7); i++) { const d = hyp(X0 + i * CELL - x, Z0 + j * CELL - z), k = j * NX + i; if (d < P[k]) P[k] = d; } }
const near = (g, x, z) => { const u = Math.min(NX - 1.001, Math.max(0, (x - X0) / CELL)), v = Math.min(NZ - 1.001, Math.max(0, (z - Z0) / CELL)), i = Math.floor(u), j = Math.floor(v), f = u - i, q = v - j, o = j * NX + i; return (g[o] * (1 - f) + g[o + 1] * f) * (1 - q) + (g[o + NX] * (1 - f) + g[o + NX + 1] * f) * q; };
export const path = (x, z) => near(P, x, z);

function raw(x, z, trod, out) {
    if (out > 44) return 30; const n = (f, s) => noise2(x * f + 50, z * f + 50, s) - 0.5, wv = ss(14, -16, inLand(VALLEY, x, z)), wn = ss(14, -16, inLand(NOON, x, z)), wf = ss(14, -16, inLand(FEN, x, z)), wr = ss(14, -16, inLand(RIME, x, z));
    const base = n(0.022, 1) * 5.2 + n(0.06, 2) * 1.7 + n(0.16, 3) * 0.35; let h = base * (1 - 0.35 * wn - 0.74 * wf - 0.25 * wr) + 1.1;
    if (wv > 0) h += wv * (ss(30, 78, x) * 5.5 * ss(-60, -10, z) + ss(-20, -75, z) * 1.6);      // Kiln Ridge stands above the rest
    if (wn > 0) { const t = (noise2(x * 0.026, z * 0.026, 11) * 3.6 + (x - 130) / 70), k = Math.floor(t); h += wn * (k + ss(0.3, 0.62, t - k)) * 1.9; }      // steps of old mud, higher to the east
    if (wf > 0) h += wf * (n(0.12, 12) * 1.1 - 0.3);
    if (wr > 0) { const t = (-z - 138) / 26 + n(0.03, 13) * 1.6, k = Math.floor(t); h += wr * Math.max(0, k + ss(0.25, 0.8, t - k)) * 1.7; }                  // shelves, climbing north
    for (const p of PONDS) {
        const q = hyp((x - p.x) / p.rx, (z - p.z) / p.rz) + n(0.09, 4) * 0.3; if (q > 1.75) continue;
        h += (p.level + (p.ice ? 0 : 0.45) - h) * ss(1.75, 1.05, q); if (!p.ice) h -= (p.land === VALLEY ? 2.1 : p.hot ? 1.0 : 1.15) * ss(1.06, 0.45, q);
    }
    h = flat(h, x, z, W.den, 9, 1.0); for (const l of W.lands) h = flat(h, x, z, l.ring, l.ring.r, l.ring.y); for (const s of STONES) h = flat(h, x, z, s, 3.4, s.y);
    if (trod < 8) h += (smooth(x, z, h) - h) * ss(7, 1.5, trod) * 0.7;
    const wild = out + n(0.05, 6) * 16 * ss(-9, 6, out - passes(x, z) * 9);
    return h + ss(-3, 20, wild) * 19 + ss(14, 40, wild) * 16 * (0.6 + n(0.07, 7));
}
const passes = (x, z) => { let k = 0; for (const w of W.ways) k = Math.max(k, ss(16, 6, along(w, x, z))); return k; };
// A way is worn a little lower and evener than the ground beside it.
const smooth = (x, z, h) => landAt(x, z) === VALLEY ? h * 0.6 + 0.4 : h - 0.12 - (noise2(x * 0.16 + 50, z * 0.16 + 50, 3) - 0.5) * 0.3;
// How high each ring and stone stands: the ground there, before anything is levelled.
{ const spots = [...W.lands.map(l => l.ring), ...STONES], xs = spots.map(o => o.x), ys = spots.map((o, i) => { spots.forEach(q => { q.x = 1e6; }); const y = raw(xs[i], o.z, 9, rim(xs[i], o.z)); spots.forEach((q, k) => { q.x = xs[k]; }); return y; }); spots.forEach((o, i) => { o.y = ys[i]; }); VALLEY.ring.y = 1.6; }
for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = X0 + i * CELL, z = Z0 + j * CELL, k = j * NX + i; E[k] = rim(x, z); H[k] = raw(x, z, P[k], E[k]); }
export const GRID = { nx: NX, nz: NZ, cell: CELL, x0: X0, z0: Z0, h: H, path: P, rim: E };

export function height(x, z) {
    const u = Math.min(NX - 1.001, Math.max(0, (x - X0) / CELL)), v = Math.min(NZ - 1.001, Math.max(0, (z - Z0) / CELL)), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, o = j * NX + i;
    // As the triangles lie, so feet meet the ground that is drawn.
    return f + g <= 1 ? H[o] + (H[o + 1] - H[o]) * f + (H[o + NX] - H[o]) * g : H[o + NX + 1] + (H[o + NX] - H[o + NX + 1]) * (1 - f) + (H[o + 1] - H[o + NX + 1]) * (1 - g);
}
/** The pond a point is in or beside, or null. */
export function pondAt(x, z, reach = 1.5) { for (const p of PONDS) { const a = (x - p.x) / p.rx, b = (z - p.z) / p.rz; if (a * a + b * b < reach * reach) return p; } return null; }
export const water = (x, z) => { const p = pondAt(x, z); return p && !p.ice ? Math.max(0, p.level - height(x, z)) : 0; };

// ---- what stands on it ------------------------------------------------------------------------------------------
const R = { oak: 0.62, birch: 0.3, willow: 0.55, snag: 0.34, ember: 0.4, snarl: 0.95, rock: 1, stump: 0.6, arch: 0, thorn: 0.36, mesa: 1.9, cap: 0.5, pine: 0.42, shard: 0.85 };
function scatter() {
    const out = [], grid = new Map(), key = (x, z) => Math.floor(x / 6) * 4096 + Math.floor(z / 6);
    const close = (x, z, d) => { const i = Math.floor(x / 6), j = Math.floor(z / 6); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const q of grid.get((i + a) * 4096 + j + b) || []) if (hyp(q.x - x, q.z - z) < d + q.r) return true; return false; };
    const add = o => { out.push(o); const k = key(o.x, o.z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(o); };
    const free = (x, z, d) => hyp(x - W.den.x, z - W.den.z) > W.den.r + 3 + d && !W.lands.some(l => hyp(x - l.ring.x, z - l.ring.z) < l.ring.r + 1 + d) && path(x, z) > 3.2 + d && water(x, z) < 0.02 && !((q) => q && height(x, z) < q.level + 0.25)(pondAt(x, z, 1.7)) && !HOMES.some(h => hyp(h.x - x, h.z - z) < 6 + d) && ![...STONES, ...BERRIES].some(h => hyp(h.x - x, h.z - z) < 4 + d) && hyp(x - W.last.x, z - W.last.z) > 9 && !close(x, z, d);
    W.lands.forEach((L, li) => {
        const r = rng(W.seed + li * 31); let n = 0;
        for (let i = 0; i < (L === VALLEY ? 1500 : 2600) && n < L.trees; i++) {
            const a = r() * 6.283, d = Math.sqrt(r()) * (L.edge + 14), x = L.x + Math.cos(a) * d, z = L.z + Math.sin(a) * d, p = place(x, z), edge = d > L.edge - 6;
            const thick = noise2(x * 0.05, z * 0.05, 9) + (edge ? 0.35 : 0); if (thick < (p.open ? (L === VALLEY ? 0.74 : 0.6) : p.thick ? 0.3 : p.roots ? 0.4 : L === VALLEY ? 0.47 : 0.38)) continue; if (p.land !== L) continue;
            const t = p.rocks && r() < 0.4 ? 'rock' : r() < 0.1 ? 'rock' : r.pick(p.trees), s = t === 'rock' ? r.in(0.6, 1.5) : r.in(0.8, 1.25) * (edge ? 1.2 : 1), rr = R[t] * s;
            if (free(x, z, t === 'rock' ? 1.4 : t === 'mesa' ? 4 : edge ? 1.1 : 2.4)) { n++; add({ t, x, z, r: rr, s, seed: Math.floor(r() * 1e4), v: Math.floor(r() * 3), turn: r() * 6.283 }); }
        }
        // Standing stones round the ring, with the ways in left open.
        const g = L.ring; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + 0.35, x = g.x + Math.cos(a) * (g.r + 1.2), z = g.z + Math.sin(a) * (g.r + 1.2); if (path(x, z) < 3.4) continue; add(L === RIME ? { t: 'shard', x, z, r: 1, s: 1.25 + r() * 0.3, seed: i, v: i % 3, turn: -a, ring: 1 } : { t: 'stone', x, z, r: 0.9, s: 1 + r() * 0.4, seed: i, v: i % 3, turn: -a, ring: 1 }); }
    });
    // Roots arching over the way into the Snarlwood.
    for (const [z, s] of [[-26, 1], [-37, 1.15], [-47, 1.35]]) { const x = pathX(z); for (const m of [-1, 1]) add({ t: 'pier', x: x + m * 3.4 * s, z, r: 0.75 * s, s, seed: 1, v: 0, turn: 0 }); out.push({ t: 'arch', x, z, r: 0, s, seed: Math.abs(z), v: 0, turn: 0 }); }
    for (const s of STONES) add({ t: 'wake', x: s.x, z: s.z, r: 0.7, s: 1, seed: 1, v: 0, turn: 0, id: s.id });
    return { props: out, grid };
}
const S = scatter();
export const props = S.props;
/** Everything standing within a dozen metres or so. */
export function* around(x, z, cells = 1) { const i = Math.floor(x / 6), j = Math.floor(z / 6); for (let a = -cells; a <= cells; a++) for (let b = -cells; b <= cells; b++) { const l = S.grid.get((i + a) * 4096 + j + b); if (l) yield* l; } }

// ---- the gates ----------------------------------------------------------------------------------------------------
let open = new Set();
export const openWays = set => { open = new Set(set); };
export const isOpen = w => open.has(w.id);
for (const w of W.ways) { const l = hyp(w.to.x - w.from.x, w.to.z - w.from.z); w.dir = { x: (w.to.x - w.from.x) / l, z: (w.to.z - w.from.z) / l }; }

/** The nearest place a body of radius r may stand: out of trees and stones, inside the hills, not over its head in a pond. → { x, z, hit } */
export function push(x, z, r, swims = false) {
    let hit = null;
    for (let q = 0; q < 2; q++) {
        const i = Math.floor(x / 6), j = Math.floor(z / 6);
        for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const l = S.grid.get((i + a) * 4096 + j + b); if (l) for (const p of l) {
            if (!p.r) continue; const dx = x - p.x, dz = z - p.z, d = hyp(dx, dz), m = p.r + r; if (d < m) { hit = p; const k = d > 1e-4 ? m / d : 1; x = p.x + (d > 1e-4 ? dx * k : m); z = p.z + dz * k; }
        } }
    }
    for (const w of W.ways) if (!open.has(w.id)) { const dx = x - w.gate.x, dz = z - w.gate.z; if (dx * dx + dz * dz > 400) continue; const t = dx * w.dir.x + dz * w.dir.z, m = 1.7 + r; if (Math.abs(t) < m) { const k = (t < 0 ? -m : m) - t; x += w.dir.x * k; z += w.dir.z * k; hit = hit || { t: 'gate', r: 0, id: w.id }; } }
    for (let q = 0; q < 3; q++) { const e = rim(x, z); if (e <= -1) break; const c = 0.5, gx = rim(x + c, z) - rim(x - c, z), gz = rim(x, z + c) - rim(x, z - c), l = hyp(gx, gz) || 1, k = Math.min(e + 1, 60); x -= gx / l * k; z -= gz / l * k; hit = hit || { t: 'hill', r: 9 }; }
    if (!swims) { const p = pondAt(x, z); if (p && !p.ice && p.level - height(x, z) > 1.0) { const dx = (x - p.x) / p.rx, dz = (z - p.z) / p.rz, l = hyp(dx, dz) || 1; x += dx / l * 0.12; z += dz / l * 0.12; } }
    return { x, z, hit };
}
