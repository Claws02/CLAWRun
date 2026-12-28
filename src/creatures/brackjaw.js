// BRACKJAW — a long-legged hunter with a mane of fern. Looks fierce; mostly wants somebody to run with.
export default {
    id: 'brackjaw', name: 'Brackjaw', el: 'earth', temper: 'playful', plan: 'quad',
    says: 'A long-legged hunter with a mane of fern. Looks fierce, but mostly wants somebody to run with.',
    stats: { heart: 74, might: 1.24, hide: 0.98, pace: 7.4 }, r: 0.56,
    strike: 'nip', moves: ['pounce', 'rootsnare', 'screech', 'tailsweep'],
    gap: 4.6, every: 1.9, voice: { pitch: 120, rough: 0.8, long: 0.5 },
    body: {
        coat: { coat: 0x5c5a3c, belly: 0xc9b98c, dark: 0x2c2b22, light: 0xb9a878, fern: 0x4f7a34, fernTip: 0xb7c84e, rust: 0xb0622c, nose: 0x15120f, tooth: 0xf2ead2, eye: 0xe6d24a, thorn: 0x3a2c1e },
        pattern: { t: 'bands', f: 13, c: 'dark', k: 0.55, to: 0.2 },
        bones: { hips: [null, 0, 0.74, -0.42], chest: ['hips', 0, 0.78, 0.12], neck: ['chest', 0, 0.86, 0.38], head: ['neck', 0, 1.02, 0.58], jaw: ['head', 0, 0.95, 0.64], 'ear*': ['head', 0.1, 1.16, 0.54], tail1: ['hips', 0, 0.76, -0.6], tail2: ['tail1', 0, 0.68, -0.84], tail3: ['tail2', 0, 0.66, -1.08],
            'fore*': ['chest', 0.16, 0.68, 0.24], 'shin*': ['fore*', 0.17, 0.38, 0.22], 'hind*': ['hips', 0.16, 0.68, -0.44], 'hock*': ['hind*', 0.18, 0.38, -0.52] },
        flesh: [
            ['hips', 0, 0.76, -0.46, 0.17, 0, 0.74, -0.14, 0.17, 'coat', 0.1], ['chest', 0, 0.74, -0.1, 0.19, 0, 0.76, 0.2, 0.23, 'coat', 0.12], ['chest', 0, 0.86, 0.1, 0.13, 0, 0.92, 0.26, 0.15, 'coat', 0.1],
            ['neck', 0, 0.84, 0.28, 0.18, 0, 1.0, 0.5, 0.14, 'coat', 0.1],
            ['head', 0, 1.05, 0.54, 0.145, 0, 1.03, 0.64, 0.12, 'coat', 0.07], ['head', 0, 1.0, 0.7, 0.088, 0, 0.97, 0.94, 0.06, 'light', 0.06], ['head', 0, 1.06, 0.72, 0.05, 0, 1.02, 0.94, 0.042, 'coat', 0.05], ['head*', 0.08, 1.0, 0.62, 0.075, 0.05, 0.97, 0.74, 0.05, 'light', 0.05],
            ['head', 0, 1.015, 0.99, 0.036, 0, 1.01, 1.0, 0.032, 'nose', 0.02], ['jaw', 0, 0.94, 0.62, 0.065, 0, 0.905, 0.9, 0.04, 'light', 0.04],
            ['ear*', 0.09, 1.15, 0.54, 0.05, 0.14, 1.33, 0.48, 0.018, 'coat', 0.04], ['ear*', 0.1, 1.18, 0.57, 0.022, 0.135, 1.28, 0.52, 0.01, 'rust', 0.015],
            ['fore*', 0.14, 0.72, 0.22, 0.11, 0.17, 0.4, 0.21, 0.06, 'coat', 0.07], ['shin*', 0.17, 0.4, 0.21, 0.056, 0.175, 0.1, 0.23, 0.044, 'dark', 0.04], ['shin*', 0.175, 0.06, 0.24, 0.055, 0.18, 0.045, 0.3, 0.05, 'dark', 0.03],
            ['hind*', 0.13, 0.72, -0.42, 0.14, 0.18, 0.46, -0.4, 0.075, 'coat', 0.08], ['hock*', 0.18, 0.45, -0.41, 0.06, 0.185, 0.32, -0.56, 0.045, 'dark', 0.04], ['hock*', 0.185, 0.32, -0.56, 0.044, 0.185, 0.08, -0.48, 0.042, 'dark', 0.03], ['hock*', 0.185, 0.05, -0.47, 0.05, 0.19, 0.04, -0.4, 0.046, 'dark', 0.03],
            ['tail1', 0, 0.77, -0.58, 0.075, 0, 0.68, -0.84, 0.055, 'coat', 0.06], ['tail2', 0, 0.68, -0.84, 0.055, 0, 0.67, -1.06, 0.03, 'dark', 0.04],
        ],
        hard: [
            // the mane: fronds in rows, from the brow to between the shoulders
            ...Array.from({ length: 24 }, (_, i) => { const row = Math.floor(i / 5), k = i % 5 - 2, t = row / 4; return { b: row < 1 ? 'head' : row < 3 ? 'neck' : 'chest', t: 'leaf', at: [k * 0.052, 1.17 - t * 0.17 - Math.abs(k) * 0.034, 0.5 - t * 0.44], rot: [-46 - row * 5, k * 24, k * -13], s: [0.1, 0.32 + (i * 7 % 5) * 0.025], bend: -46, c: 'fern', c2: i % 4 === 1 ? 'rust' : 'fernTip' }; }),
            ...Array.from({ length: 11 }, (_, i) => ({ b: i < 4 ? 'tail2' : 'tail3', t: 'leaf', at: [0, 0.69, -0.9 - i * 0.022], rot: [-96, i * 33, 0], s: [0.09, 0.3 + (i % 3) * 0.04], bend: -24, c: 'fern', c2: i % 3 ? 'fernTip' : 'rust' })),
            ...[0, 1, 2].map(i => ({ b: 'head*', t: 'tube', p: [[0.034 + i * 0.004, 0.955, 0.93 - i * 0.075, 0.012], [0.036, 0.915 + i * 0.012, 0.935 - i * 0.075, 0.002]], c: 'tooth', n: 5, fine: 1 })),
            ...[0, 1, 2].map(i => ({ b: 'hips', t: 'tube', p: [[0, 0.88, -0.22 - i * 0.13, 0.034], [0, 1.0 - i * 0.02, -0.29 - i * 0.13, 0.004]], c: 'thorn', n: 6 })),
        ],
        eyes: { b: 'head', at: [0.092, 1.075, 0.67], r: 0.042, look: [0.6, 0.02, 1] },
    },
};
