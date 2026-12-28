// KILNHORN — a small ram whose horns are always a little too hot. Proud, and first to say so.
export default {
    id: 'kilnhorn', name: 'Kilnhorn', el: 'fire', temper: 'proud', plan: 'quad', you: true,
    says: 'A small ram whose horns are always a little too hot. Runs first, thinks after.',
    stats: { heart: 66, might: 1.1, hide: 1.0, pace: 6.7 }, r: 0.5,
    strike: 'butt', moves: ['ram', 'emberspit', 'flarering', 'quakestomp'],
    gap: 5, every: 2.3, voice: { pitch: 230, rough: 0.55, long: 0.4 },
    body: {
        coat: { coat: 0x3a3234, belly: 0x6d5a52, wool: 0x4c4245, face: 0xd9c3a4, dark: 0x1f1a1c, horn: 0x4a3a34, hot: 0xff7a22, hoof: 0x17130f, eye: 0xffb02e, inner: 0xc07a5e, lid: 0xc9b291 },
        bones: { hips: [null, 0, 0.58, -0.3], chest: ['hips', 0, 0.62, 0.12], neck: ['chest', 0, 0.72, 0.36], head: ['neck', 0, 0.86, 0.5], jaw: ['head', 0, 0.76, 0.58], 'ear*': ['head', 0.17, 0.86, 0.44], tail1: ['hips', 0, 0.68, -0.52],
            'fore*': ['chest', 0.17, 0.5, 0.2], 'shin*': ['fore*', 0.18, 0.27, 0.21], 'hind*': ['hips', 0.17, 0.5, -0.32], 'hock*': ['hind*', 0.18, 0.27, -0.38] },
        flesh: [
            ['hips', 0, 0.6, -0.32, 0.24, 0, 0.62, -0.04, 0.27, 'wool', 0.1], ['chest', 0, 0.64, 0, 0.28, 0, 0.66, 0.24, 0.25, 'wool', 0.1],
            // the fleece: curls of it, packed close
            ...Array.from({ length: 46 }, (_, i) => { const u = (i + 0.5) / 46, a = i * 2.4, z = 0.36 - u * 0.9, r = 0.27 - 0.05 * Math.abs(u - 0.4) * 2, x = Math.abs(Math.sin(a)) * r, y = 0.63 + Math.cos(a) * r * (Math.cos(a) < 0 ? 0.75 : 0.95); return [z > -0.08 ? 'chest*' : 'hips*', x, y, z, 0.062, x * 1.04, y, z + 0.02, 0.06, i % 3 ? 'wool' : 'coat', 0.02]; }),
            ['neck', 0, 0.7, 0.28, 0.2, 0, 0.82, 0.42, 0.17, 'wool', 0.09], ['neck', 0, 0.6, 0.36, 0.14, 0, 0.7, 0.44, 0.13, 'wool', 0.07],
            ['head', 0, 0.9, 0.46, 0.16, 0, 0.84, 0.6, 0.12, 'face', 0.06], ['head', 0, 0.8, 0.66, 0.1, 0, 0.75, 0.76, 0.08, 'face', 0.07], ['head', 0, 1.0, 0.42, 0.1, 0, 0.98, 0.47, 0.08, 'wool', 0.05],
            ['head', 0, 0.775, 0.83, 0.036, 0, 0.77, 0.835, 0.03, 'dark', 0.02], ['jaw', 0, 0.74, 0.58, 0.07, 0, 0.69, 0.73, 0.05, 'face', 0.05],
            ['ear*', 0.15, 0.87, 0.44, 0.04, 0.3, 0.83, 0.42, 0.028, 'face', 0.03],
            ['fore*', 0.16, 0.54, 0.18, 0.11, 0.18, 0.3, 0.2, 0.062, 'dark', 0.06], ['shin*', 0.18, 0.3, 0.2, 0.06, 0.185, 0.1, 0.22, 0.055, 'dark', 0.04],
            ['hind*', 0.15, 0.54, -0.3, 0.14, 0.18, 0.3, -0.36, 0.07, 'dark', 0.07], ['hock*', 0.18, 0.3, -0.37, 0.062, 0.185, 0.1, -0.32, 0.055, 'dark', 0.04],
            ['tail1', 0, 0.7, -0.5, 0.09, 0, 0.64, -0.62, 0.08, 'wool', 0.06],
        ],
        hard: [
            { b: 'head*', t: 'tube', p: [[0.08, 1.0, 0.46, 0.075], [0.17, 1.13, 0.36, 0.07], [0.29, 1.12, 0.22, 0.062], [0.35, 0.97, 0.18, 0.054], [0.35, 0.83, 0.3, 0.044], [0.37, 0.81, 0.46, 0.032], [0.42, 0.88, 0.55, 0.008]], c: 'horn', c2: 'hot', g: 1.1, ridged: true, wave: 1.05, n: 10, fine: 14 },
            { b: 'shin*', t: 'tube', p: [[0.185, 0.11, 0.22, 0.062], [0.185, 0.05, 0.235, 0.075], [0.185, 0.0, 0.24, 0.07]], c: 'hoof', n: 8, fine: 1 },
            { b: 'hock*', t: 'tube', p: [[0.185, 0.11, -0.32, 0.062], [0.185, 0.05, -0.305, 0.075], [0.185, 0.0, -0.3, 0.07]], c: 'hoof', n: 8, fine: 1 },
        ],
        eyes: { b: 'head', at: [0.105, 0.9, 0.58], r: 0.052, look: [0.62, 0.08, 1] },
    },
};
