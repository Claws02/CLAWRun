// THORNLOPE — a sand-coloured runner with a briar for a crown. Shy: it has heard you already.
const hook = (y, z, a) => ({ b: 'head*', t: 'tube', p: [[0.07 + a * 0.05, y, z, 0.018], [0.13 + a * 0.05, y + 0.05, z + 0.035, 0.002]], c: 'horn', c2: 'hornTip', n: 5, fine: 2 });
export default {
    id: 'thornlope', name: 'Thornlope', el: 'earth', temper: 'shy', plan: 'quad',
    says: 'A sand-coloured runner with a briar for a crown. It has heard you already.',
    stats: { heart: 68, might: 1.12, hide: 0.96, pace: 8.2 }, r: 0.5,
    strike: 'butt', moves: ['thistleshot', 'longleap', 'pounce', 'rootsnare'],
    gap: 6.2, every: 2.0, voice: { pitch: 310, rough: 0.3, long: 0.28 },
    body: {
        coat: { coat: 0xcf9a5e, belly: 0xfbeccb, dark: 0x4a2f22, light: 0xf7e2bd, horn: 0x6a4a36, hornTip: 0xc9a27a, thistle: 0x9a5fb0, thistleTip: 0xd9a0e0, sepal: 0x7d8a4a, hoof: 0x2a1d18, nose: 0x35211c, eye: 0x3a2416, inner: 0xe0a48c },
        pattern: { t: 'saddle', y: 0.93, c: 'dark', k: 0.75 },
        bones: { hips: [null, 0, 0.84, -0.32], chest: ['hips', 0, 0.86, 0.12], neck: ['chest', 0, 0.96, 0.34], head: ['neck', 0, 1.3, 0.5], jaw: ['head', 0, 1.2, 0.58], 'ear*': ['head', 0.1, 1.38, 0.42], tail1: ['hips', 0, 0.9, -0.5], tail2: ['tail1', 0, 0.92, -0.64],
            'fore*': ['chest', 0.12, 0.76, 0.22], 'shin*': ['fore*', 0.13, 0.4, 0.22], 'hind*': ['hips', 0.13, 0.78, -0.34], 'hock*': ['hind*', 0.14, 0.44, -0.44] },
        flesh: [
            ['hips', 0, 0.85, -0.36, 0.17, 0, 0.83, -0.08, 0.16, 'coat', 0.1], ['chest', 0, 0.83, -0.06, 0.165, 0, 0.85, 0.2, 0.18, 'coat', 0.1],
            ['neck', 0, 0.9, 0.24, 0.13, 0, 1.12, 0.4, 0.085, 'coat', 0.09], ['neck', 0, 1.12, 0.4, 0.085, 0, 1.3, 0.48, 0.08, 'coat', 0.06], ['neck', 0, 0.86, 0.34, 0.07, 0, 1.12, 0.46, 0.05, 'light', 0.05],
            ['head', 0, 1.34, 0.48, 0.1, 0, 1.31, 0.58, 0.085, 'coat', 0.05], ['head', 0, 1.29, 0.6, 0.066, 0, 1.23, 0.76, 0.046, 'light', 0.05], ['head', 0, 1.33, 0.62, 0.04, 0, 1.27, 0.74, 0.036, 'dark', 0.035], ['head', 0, 1.24, 0.795, 0.026, 0, 1.235, 0.8, 0.024, 'nose', 0.015], ['jaw', 0, 1.23, 0.58, 0.045, 0, 1.18, 0.71, 0.03, 'light', 0.03],
            ['ear*', 0.09, 1.38, 0.43, 0.035, 0.24, 1.45, 0.36, 0.04, 'coat', 0.03], ['ear*', 0.24, 1.45, 0.36, 0.04, 0.34, 1.46, 0.32, 0.014, 'dark', 0.03], ['ear*', 0.14, 1.41, 0.435, 0.018, 0.25, 1.455, 0.39, 0.016, 'inner', 0.012],
            ['fore*', 0.11, 0.8, 0.2, 0.09, 0.13, 0.44, 0.22, 0.045, 'coat', 0.06], ['shin*', 0.13, 0.43, 0.22, 0.042, 0.13, 0.08, 0.24, 0.032, 'light', 0.03],
            ['hind*', 0.11, 0.82, -0.32, 0.13, 0.14, 0.5, -0.34, 0.06, 'coat', 0.08], ['hock*', 0.14, 0.49, -0.35, 0.05, 0.14, 0.38, -0.46, 0.036, 'coat', 0.03], ['hock*', 0.14, 0.38, -0.46, 0.035, 0.14, 0.08, -0.38, 0.03, 'light', 0.025],
            ['tail1', 0, 0.92, -0.48, 0.05, 0, 0.95, -0.62, 0.035, 'coat', 0.04],
        ],
        hard: [
            { b: 'head*', t: 'tube', p: [[0.05, 1.4, 0.46, 0.036], [0.1, 1.56, 0.36, 0.032], [0.06, 1.74, 0.24, 0.026], [0.17, 1.9, 0.16, 0.019], [0.13, 2.08, 0.12, 0.003]], c: 'horn', c2: 'hornTip', ridged: true, wave: 1.5, n: 8, fine: 6 },
            hook(1.5, 0.4, 0.4), hook(1.64, 0.31, 0), hook(1.8, 0.21, 0.8), { b: 'head*', t: 'tube', p: [[0.12, 1.66, 0.28, 0.018], [0.26, 1.74, 0.2, 0.012], [0.33, 1.87, 0.18, 0.002]], c: 'horn', c2: 'hornTip', n: 6 },
            // a line of sepals down the back, and a thistle for a tail
            ...Array.from({ length: 8 }, (_, i) => ({ b: i < 3 ? 'neck' : i < 6 ? 'chest' : 'hips', t: 'leaf', at: [0, [1.2, 1.1, 1.02, 0.99, 0.97, 0.965, 0.98, 1.0][i], [0.38, 0.3, 0.22, 0.12, 0.02, -0.08, -0.2, -0.32][i]], rot: [-52, i % 2 ? 24 : -24, 0], s: [0.06, 0.17], bend: -30, c: 'sepal', c2: 'thistleTip' })),
            { b: 'tail2', t: 'plate', at: [0, 0.95, -0.66], rot: [-80, 0, 0], s: [0.11, 0.08, 0.11], c: 'sepal' }, ...Array.from({ length: 16 }, (_, i) => ({ b: 'tail2', t: 'leaf', at: [0, 0.96, -0.68], rot: [-80 + (i % 3) * 12, i * 22.5, 0], s: [0.035, 0.24], bend: -30 - (i % 3) * 14, c: 'thistle', c2: 'thistleTip' })),
            { b: 'shin*', t: 'tube', p: [[0.13, 0.09, 0.24, 0.036], [0.13, 0.0, 0.26, 0.048]], c: 'hoof', n: 7, fine: 1 }, { b: 'hock*', t: 'tube', p: [[0.14, 0.09, -0.38, 0.034], [0.14, 0.0, -0.36, 0.046]], c: 'hoof', n: 7, fine: 1 },
        ],
        eyes: { b: 'head', at: [0.078, 1.35, 0.55], r: 0.042, look: [0.85, 0.05, 1] },
    },
};
