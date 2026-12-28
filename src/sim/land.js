// ============================================================
// LAND — how high the ground is, what it is made of, and what stands on it
// ============================================================
// Worked out from data/valley.js and a seed, the same every time, by the game and the picture alike. No three.js.
//   height(x, z)  water(x, z) → depth  place(x, z)  kind(x, z)  props: [{ t, x, z, r, s, seed }]   push(x, z, r) → where a body of radius r may stand
// ============================================================
import { VALLEY as V } from '../data/valley.js';
import { rng, noise2 } from './rng.js';

const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const flat = (h, x, z, c, r, y) => { const k = ss(r * 1.9, r * 0.9, Math.hypot(x - c.x, z - c.z)); return h + (y - h) * k; };
export const SIZE = 232, CELL = 1.45;
const N = Math.round(SIZE / CELL) + 1;

function raw(x, z) {
    const d = Math.hypot(x, z * 0.98), n = (f, s) => noise2(x * f + 50, z * f + 50, s) - 0.5;
    let h = n(0.022, 1) * 5.2 + n(0.06, 2) * 1.7 + n(0.16, 3) * 0.35 + 1.1;
    h += ss(30, 78, x) * 5.5 * ss(-60, -10, z);                                         // Kiln Ridge stands above the rest
    h += ss(-20, -75, z) * 1.6;
    const p = V.pond, q = Math.hypot((x - p.x) / p.rx, (z - p.z) / p.rz) + n(0.09, 4) * 0.3;
    h += (-0.1 - h) * ss(1.75, 1.05, q); h -= 2.1 * ss(1.06, 0.45, q);
    h = flat(h, x, z, V.den, 9, 1.0); h = flat(h, x, z, V.ring, V.ring.r, 1.6);
    // the way from the hollow to the ring, trodden smooth
    const way = Math.abs(x - pathX(z)); if (z < 62 && z > -62) h += (h * 0.6 + 0.4 - h) * ss(7, 1.5, way) * 0.7;
    const rim = d + n(0.05, 6) * 16;
    h += ss(V.edge - 3, V.edge + 20, rim) * 19 + ss(V.edge + 14, V.edge + 40, rim) * 16 * (0.6 + n(0.07, 7));
    return h;
}
/** The path's x at each z: from the den north, by the downs, to the ring. */
export const pathX = z => Math.sin(z * 0.045 + 0.6) * 9 * ss(66, 40, z) * ss(-66, -40, z);

const H = new Float32Array(N * N);
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = raw(-SIZE / 2 + i * CELL, -SIZE / 2 + j * CELL);
export const GRID = { n: N, cell: CELL, half: SIZE / 2, h: H };

export function height(x, z) {
    const u = Math.min(N - 1.001, Math.max(0, (x + SIZE / 2) / CELL)), v = Math.min(N - 1.001, Math.max(0, (z + SIZE / 2) / CELL)), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, o = j * N + i;
    // As the triangles lie, so feet meet the ground that is drawn.
    return f + g <= 1 ? H[o] + (H[o + 1] - H[o]) * f + (H[o + N] - H[o]) * g : H[o + N + 1] + (H[o + N] - H[o + N + 1]) * (1 - f) + (H[o + 1] - H[o + N + 1]) * (1 - g);
}
export const water = (x, z) => { const p = V.pond; return Math.hypot((x - p.x) / p.rx, (z - p.z) / p.rz) < 1.5 ? Math.max(0, p.level - height(x, z)) : 0; };
export function place(x, z) { let best = V.places[0], b = 1e9; for (const p of V.places) { const d = Math.hypot(x - p.x, z - p.z) / p.r; if (d < b) { b = d; best = p; } } return best; }

// ---- what stands on it ------------------------------------------------------------------------------------------
const R = { oak: 0.62, birch: 0.3, willow: 0.55, snag: 0.34, ember: 0.4, snarl: 0.95, rock: 1, stump: 0.6, arch: 0 };
function scatter() {
    const r = rng(V.seed), out = [], grid = new Map(), key = (x, z) => Math.floor(x / 6) + ',' + Math.floor(z / 6);
    const near = (x, z, d) => { const i = Math.floor(x / 6), j = Math.floor(z / 6); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const q of grid.get((i + a) + ',' + (j + b)) || []) if (Math.hypot(q.x - x, q.z - z) < d + q.r) return true; return false; };
    const add = o => { out.push(o); const k = key(o.x, o.z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(o); };
    const free = (x, z, d) => Math.hypot(x - V.den.x, z - V.den.z) > V.den.r + 3 + d && Math.hypot(x - V.ring.x, z - V.ring.z) > V.ring.r + 1 + d && !(z < 62 && z > -62 && Math.abs(x - pathX(z)) < 3.2 + d) && water(x, z) < 0.02 && height(x, z) > V.pond.level + 0.25 && !V.homes.some(h => Math.hypot(h.x - x, h.z - z) < 6 + d) && !near(x, z, d);
    for (let i = 0; i < 1500 && out.length < 330; i++) {
        const a = r() * 6.283, d = Math.sqrt(r()) * (V.edge + 14), x = Math.cos(a) * d, z = Math.sin(a) * d, p = place(x, z), rim = d > V.edge - 6;
        const thick = noise2(x * 0.05, z * 0.05, 9) + (rim ? 0.35 : 0); if (thick < (p.open ? 0.74 : p.roots ? 0.4 : 0.47)) continue;
        const t = p.rocks && r() < 0.4 ? 'rock' : r() < 0.1 ? 'rock' : r.pick(p.trees), s = t === 'rock' ? r.in(0.6, 1.5) : r.in(0.8, 1.25) * (rim ? 1.2 : 1), rr = R[t] * s;
        if (free(x, z, t === 'rock' ? 1.4 : rim ? 1.1 : 2.4)) add({ t, x, z, r: rr, s, seed: Math.floor(r() * 1e4), v: Math.floor(r() * 3), turn: r() * 6.283 });
    }
    // Standing stones round the ring, roots arching over the way in.
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + 0.35, g = V.ring; if (Math.abs(Math.atan2(Math.sin(a - 1.571), Math.cos(a - 1.571))) < 0.36) continue; add({ t: 'stone', x: g.x + Math.cos(a) * (g.r + 1.2), z: g.z + Math.sin(a) * (g.r + 1.2), r: 0.9, s: 1 + r() * 0.4, seed: i, v: i % 3, turn: -a }); }
    for (const [z, s] of [[-26, 1], [-37, 1.15], [-47, 1.35]]) { const x = pathX(z); for (const m of [-1, 1]) add({ t: 'pier', x: x + m * 3.4 * s, z, r: 0.75 * s, s, seed: 1, v: 0, turn: 0 }); out.push({ t: 'arch', x, z, r: 0, s, seed: Math.abs(z), v: 0, turn: 0 }); }
    return { props: out, grid };
}
const S = scatter();
export const props = S.props;

/** The nearest place a body of radius r may stand: out of trees and stones, inside the hills, not over its head in the pond. → { x, z, hit } */
export function push(x, z, r, swims = false) {
    let hit = null;
    for (let q = 0; q < 2; q++) {
        const i = Math.floor(x / 6), j = Math.floor(z / 6);
        for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const p of S.grid.get((i + a) + ',' + (j + b)) || []) {
            if (!p.r) continue; const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), m = p.r + r; if (d < m) { hit = p; const k = d > 1e-4 ? m / d : 1; x = p.x + (d > 1e-4 ? dx * k : m); z = p.z + dz * k; }
        }
    }
    const e = Math.hypot(x, z * 0.98), lim = V.edge - 1; if (e > lim) { x *= lim / e; z *= lim / e; hit = hit || { t: 'hill', r: 9 }; }
    if (!swims) { const w = water(x, z); if (w > 1.0) { const p = V.pond, dx = (x - p.x) / p.rx, dz = (z - p.z) / p.rz, l = Math.hypot(dx, dz) || 1; x += dx / l * 0.12; z += dz / l * 0.12; } }
    return { x, z, hit };
}
