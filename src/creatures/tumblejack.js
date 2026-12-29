// TUMBLEJACK — long, low and never where you looked. Wears the autumn like a collar.
export default {
    id: 'tumblejack', name: 'Tumblejack', el: 'air', temper: 'playful', plan: 'quad',
    says: 'Long, low and never where you looked. It wears the autumn like a collar.',
    stats: { heart: 64, might: 1.16, hide: 0.94, pace: 8.0 }, r: 0.46,
    strike: 'nip', moves: ['leafstorm', 'galedart', 'longleap', 'tailsweep'],
    gap: 5, every: 1.8, voice: { pitch: 480, rough: 0.35, long: 0.2 },
    body: {
        coat: { coat: 0xa8562a, belly: 0xffe6b8, dark: 0x3c2018, light: 0xffeccb, leafA: 0xd9782a, leafB: 0xf0b83a, leafC: 0xa83a24, nose: 0x2a1614, eye: 0x4a2a14, claw: 0xf0dcb8, inner: 0xe89a78 },
        pattern: { t: 'saddle', y: 0.5, c: 'dark', k: 0.35 },
        bones: { hips: [null, 0, 0.4, -0.42], chest: ['hips', 0, 0.42, 0.14], neck: ['chest', 0, 0.5, 0.38], head: ['neck', 0, 0.68, 0.52], jaw: ['head', 0, 0.61, 0.6], 'ear*': ['head', 0.11, 0.8, 0.46], tail1: ['hips', 0, 0.42, -0.62], tail2: ['tail1', 0, 0.46, -0.88], tail3: ['tail2', 0, 0.58, -1.12],
            'fore*': ['chest', 0.14, 0.34, 0.24], 'shin*': ['fore*', 0.16, 0.18, 0.25], 'hind*': ['hips', 0.15, 0.36, -0.44], 'hock*': ['hind*', 0.17, 0.18, -0.5] },
        flesh: [
            ['hips', 0, 0.42, -0.5, 0.17, 0, 0.47, -0.2, 0.155, 'coat', 0.1], ['chest', 0, 0.47, -0.2, 0.155, 0, 0.42, 0.22, 0.175, 'coat', 0.1], ['neck', 0, 0.46, 0.28, 0.15, 0, 0.62, 0.46, 0.12, 'light', 0.08],
            ['head', 0, 0.72, 0.48, 0.145, 0, 0.69, 0.58, 0.115, 'coat', 0.06], ['head', 0, 0.66, 0.62, 0.075, 0, 0.64, 0.72, 0.05, 'light', 0.05], ['head*', 0.06, 0.65, 0.58, 0.07, 0.045, 0.63, 0.66, 0.05, 'light', 0.04], ['head*', 0.075, 0.735, 0.57, 0.052, 0.05, 0.7, 0.66, 0.035, 'dark', 0.03], ['head', 0, 0.665, 0.765, 0.026, 0, 0.66, 0.77, 0.024, 'nose', 0.015], ['jaw', 0, 0.61, 0.6, 0.05, 0, 0.59, 0.69, 0.034, 'light', 0.03],
            ['ear*', 0.1, 0.8, 0.47, 0.055, 0.14, 0.87, 0.45, 0.05, 'coat', 0.04], ['ear*', 0.11, 0.82, 0.51, 0.024, 0.14, 0.865, 0.49, 0.026, 'inner', 0.015],
            ['fore*', 0.13, 0.38, 0.22, 0.09, 0.16, 0.2, 0.25, 0.058, 'coat', 0.06], ['shin*', 0.16, 0.2, 0.25, 0.056, 0.165, 0.055, 0.3, 0.058, 'dark', 0.04], ['hind*', 0.13, 0.38, -0.44, 0.13, 0.17, 0.2, -0.46, 0.066, 'coat', 0.07], ['hock*', 0.17, 0.2, -0.48, 0.056, 0.175, 0.055, -0.4, 0.058, 'dark', 0.04],
            ['tail1', 0, 0.43, -0.62, 0.095, 0, 0.45, -0.88, 0.12, 'coat', 0.08], ['tail2', 0, 0.45, -0.88, 0.12, 0, 0.55, -1.1, 0.125, 'dark', 0.07], ['tail3', 0, 0.56, -1.12, 0.12, 0, 0.72, -1.28, 0.045, 'light', 0.07],
        ],
        hard: [
            // the collar: two rounds of fallen leaves
            ...Array.from({ length: 22 }, (_, i) => { const a = i / 11 * 6.283 + (i > 10 ? 0.28 : 0), o = i > 10; return { b: 'neck', t: 'leaf', at: [Math.sin(a) * 0.1, 0.55 + Math.cos(a) * 0.09, 0.4 - (o ? 0.05 : 0)], rot: [58 - Math.cos(a) * 88, Math.sin(a) * 74, Math.sin(a) * -34], s: [0.13, 0.23 + (i % 3) * 0.03], bend: -24, c: ['leafA', 'leafC', 'leafB'][i % 3], c2: ['leafB', 'leafA', 'leafA'][i % 3] }; }),
            ...[-1, 0, 1].map(i => ({ b: 'shin*', t: 'tube', p: [[0.165 + i * 0.03, 0.045, 0.345, 0.014], [0.165 + i * 0.036, 0.008, 0.39, 0.002]], c: 'claw', n: 5 })), ...[-1, 0, 1].map(i => ({ b: 'hock*', t: 'tube', p: [[0.175 + i * 0.03, 0.045, -0.35, 0.014], [0.175 + i * 0.036, 0.008, -0.31, 0.002]], c: 'claw', n: 5 })),
            ...[-1, 0, 1].map(i => ({ b: 'head*', t: 'tube', p: [[0.04, 0.645, 0.71, 0.004], [0.13, 0.655 + i * 0.025, 0.72, 0.003], [0.22, 0.65 + i * 0.05, 0.68, 0.001]], c: 'light', n: 4 })),
        ],
        eyes: { b: 'head', at: [0.092, 0.745, 0.605], r: 0.046, look: [0.65, 0.06, 1] },
    },
};
