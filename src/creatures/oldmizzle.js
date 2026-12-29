// OLD MIZZLE — the autumn, asleep under its own rain. Long as a river bend. It bows; it doesn't join.
export default {
    id: 'oldmizzle', name: 'Old Mizzle', el: 'water', temper: 'shy', plan: 'quad', guardian: true, scale: 2.5,
    says: 'The autumn, as long as a bend in a river. It rains a little wherever it is.',
    stats: { heart: 620, might: 1.06, hide: 1.25, pace: 5.0 }, r: 1.7, swims: true,
    strike: 'nip', moves: ['bogwave', 'gush', 'mudslick', 'tailsweep'],
    fight: { mood: 'mizzle', tune: 'guardian', wakes: 'Go through the gaps.', rages: 'The water is coming up.', acts: [
        [['tailsweep', 6, 'near'], ['gush', 5, 'near'], ['bogwave', 7, '']],
        [['tailsweep', 5, 'near'], ['gush', 5, 'near'], ['bogwave', 6, ''], ['mudslick', 6, '']],
        [['tailsweep', 5, 'near'], ['bogwave', 8, '', 2], ['mudslick', 5, ''], ['icebreaker', 6, 'far']]] }, helps: 'bogwave',
    gap: 6, every: 2.3, voice: { pitch: 70, rough: 0.5, long: 1.4 },
    body: {
        coat: { coat: 0x2f5a5e, belly: 0xe2c48a, dark: 0x17343c, light: 0x9cc0a8, frill: 0xd9742c, frillTip: 0xffc25a, reed: 0x8a7a3a, reedTip: 0xd8b85a, eye: 0xffc862, nose: 0x122a30, glow: 0xffb84a, web: 0x3f7a78, webEdge: 0xe08a3a },
        pattern: { t: 'spots', f: 4.2, c: 'light', k: 0.7 },
        bones: { hips: [null, 0, 0.48, -0.62], chest: ['hips', 0, 0.54, 0.16], neck: ['chest', 0, 0.7, 0.5], head: ['neck', 0, 0.98, 0.78], jaw: ['head', 0, 0.88, 0.86], 'ear*': ['head', 0.2, 1.02, 0.66], tail1: ['hips', 0, 0.46, -1.0], tail2: ['tail1', 0, 0.42, -1.44], tail3: ['tail2', 0, 0.5, -1.86],
            'fore*': ['chest', 0.24, 0.42, 0.3], 'shin*': ['fore*', 0.34, 0.22, 0.34], 'hind*': ['hips', 0.24, 0.38, -0.62], 'hock*': ['hind*', 0.34, 0.2, -0.64] },
        flesh: [
            ['hips', 0, 0.48, -0.72, 0.25, 0, 0.56, -0.24, 0.27, 'coat', 0.14], ['chest', 0, 0.56, -0.24, 0.27, 0, 0.54, 0.26, 0.29, 'coat', 0.14], ['neck', 0, 0.58, 0.36, 0.25, 0, 0.92, 0.68, 0.18, 'coat', 0.14],
            ['head', 0, 1.0, 0.74, 0.2, 0, 0.97, 0.94, 0.17, 'coat', 0.09], ['head', 0, 0.94, 1.0, 0.15, 0, 0.92, 1.12, 0.12, 'coat', 0.08], ['head*', 0.09, 0.92, 0.98, 0.11, 0.06, 0.9, 1.12, 0.08, 'belly', 0.06], ['head*', 0.045, 0.965, 1.225, 0.02, 0.05, 0.96, 1.23, 0.018, 'nose', 0.015], ['jaw', 0, 0.84, 0.84, 0.13, 0, 0.82, 1.08, 0.08, 'belly', 0.07],
            ['fore*', 0.18, 0.46, 0.28, 0.14, 0.34, 0.26, 0.33, 0.085, 'coat', 0.09], ['shin*', 0.34, 0.26, 0.33, 0.08, 0.38, 0.06, 0.42, 0.06, 'dark', 0.06], ['hind*', 0.18, 0.44, -0.62, 0.17, 0.34, 0.24, -0.62, 0.09, 'coat', 0.1], ['hock*', 0.34, 0.24, -0.62, 0.085, 0.38, 0.06, -0.52, 0.06, 'dark', 0.06],
            ['tail1', 0, 0.47, -0.9, 0.22, 0, 0.42, -1.42, 0.15, 'coat', 0.12], ['tail2', 0, 0.42, -1.42, 0.15, 0, 0.5, -1.84, 0.08, 'coat', 0.08], ['tail3', 0, 0.5, -1.84, 0.08, 0, 0.66, -2.2, 0.02, 'dark', 0.06],
        ],
        hard: [
            // gills like autumn fern, three a side
            ...[0, 1, 2].flatMap(j => Array.from({ length: 7 }, (_, i) => ({ b: 'ear*', t: 'leaf', at: [0.17 + i * 0.042, 1.1 - j * 0.12 + i * (0.035 - j * 0.03), 0.66 - j * 0.03 - i * 0.03], rot: [-20 + (i % 2 ? 74 : -40), 60, i % 2 ? 20 : -20], s: [0.07, 0.24 - i * 0.014], bend: 16, c: 'frill', c2: 'frillTip', g: 0.35 })).concat([{ b: 'ear*', t: 'tube', p: [[0.15, 1.1 - j * 0.12, 0.68, 0.032], [0.3, 1.16 - j * 0.16, 0.58, 0.02], [0.47, 1.3 - j * 0.3, 0.46, 0.004]], c: 'frill', c2: 'frillTip', n: 6 }])),
            // a fin all the way down the back
            ...Array.from({ length: 13 }, (_, i) => { const z = 0.36 - i * 0.18, y = i < 4 ? 0.83 : i < 8 ? 0.74 - (i - 4) * 0.02 : 0.6 - (i - 8) * 0.03; return { b: i < 4 ? 'chest' : i < 7 ? 'hips' : i < 10 ? 'tail1' : 'tail2', t: 'web', p: [[0, y - 0.05, z], [0, y - 0.02, z + 0.12], [0, y + 0.16, z + 0.04], [0, y + 0.24 + 0.05 * Math.sin(i), z - 0.1], [0, y + 0.08, z - 0.16], [0, y - 0.05, z - 0.13]], c: 'web', c2: 'webEdge', dome: 0.0 }; }),
            { b: 'tail3', t: 'web', p: [[0, 0.5, -1.8], [0, 0.6, -1.76], [0, 0.98, -2.02], [0, 1.06, -2.4], [0, 0.7, -2.36], [0, 0.4, -2.42], [0, 0.26, -2.16], [0, 0.4, -1.84]], c: 'web', c2: 'webEdge', dome: 0.0 },
            // whiskers, and a lantern on a stalk to see by
            ...[0, 1].map(j => ({ b: 'head*', t: 'tube', p: [[0.1, 0.92 - j * 0.03, 1.16, 0.022], [0.28, 0.86 - j * 0.08, 1.26, 0.015], [0.44, 0.66 - j * 0.1, 1.2, 0.008], [0.52, 0.5 - j * 0.1, 1.28, 0.001]], c: 'dark', c2: 'frill', n: 6 })), { b: 'head', t: 'tube', p: [[0, 1.17, 0.8, 0.03], [0, 1.4, 0.86, 0.02], [0, 1.5, 1.06, 0.014], [0, 1.42, 1.2, 0.012]], c: 'dark', n: 7 }, { b: 'head', t: 'tube', p: [[0, 1.44, 1.2, 0.012], [0, 1.38, 1.21, 0.055], [0, 1.31, 1.21, 0.05], [0, 1.25, 1.21, 0.003]], c: 'glow', g: 2, n: 9 },
            ...Array.from({ length: 9 }, (_, i) => ({ b: i < 5 ? 'chest' : 'hips', t: 'leaf', at: [Math.sin(i * 2.2) * 0.16, 0.8 - Math.abs(Math.sin(i * 2.2)) * 0.05 - (i > 4 ? 0.05 : 0), 0.2 - i * 0.1], rot: [-50, i * 137, 0], s: [0.05, 0.36], bend: 40, c: 'reed', c2: 'reedTip' })),
            ...[-1.5, -0.5, 0.5, 1.5].flatMap(i => [{ b: 'shin*', t: 'tube', p: [[0.38 + i * 0.03, 0.05, 0.44, 0.024], [0.39 + i * 0.075, 0.02, 0.58, 0.014], [0.39 + i * 0.085, 0.01, 0.63, 0.018]], c: 'coat', c2: 'frill', n: 6 }, { b: 'hock*', t: 'tube', p: [[0.38 + i * 0.03, 0.05, -0.5, 0.024], [0.39 + i * 0.075, 0.02, -0.36, 0.014], [0.39 + i * 0.085, 0.01, -0.31, 0.018]], c: 'coat', c2: 'frill', n: 6 }]),
        ],
        eyes: { b: 'head', at: [0.158, 1.06, 0.93], r: 0.05, look: [0.75, 0.05, 1] },
    },
};
