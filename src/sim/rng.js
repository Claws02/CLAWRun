// A stream of numbers from a seed: the same seed, the same game (tests replay a fight exactly).
export function rng(seed = 1) {
    let s = (seed * 2654435761) >>> 0 || 1;
    const next = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    next.in = (a, b) => a + (b - a) * next(); next.int = (a, b) => Math.floor(next.in(a, b + 1)); next.pick = a => a[Math.floor(next() * a.length)]; next.chance = p => next() < p;
    return next;
}
export const hash2 = (x, y, s = 0) => { const h = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };
export function noise2(x, y, s = 0) {
    const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
    return (hash2(i, j, s) * (1 - u) + hash2(i + 1, j, s) * u) * (1 - v) + (hash2(i, j + 1, s) * (1 - u) + hash2(i + 1, j + 1, s) * u) * v;
}
