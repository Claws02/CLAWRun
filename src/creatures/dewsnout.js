// DEWSNOUT — a round wader that carries its own pond. Shy, and grateful when you're quiet.
export default {
    id: 'dewsnout', name: 'Dewsnout', el: 'water', temper: 'shy', plan: 'quad', you: true,
    says: 'A round wader that carries its own pond. Keeps its friends on their feet.',
    stats: { heart: 84, might: 1.06, hide: 1.14, pace: 6.0 }, r: 0.54, swims: true,
    strike: 'butt', moves: ['gush', 'mudslick', 'tailsweep', 'dewveil'],
    gap: 5.5, every: 2.7, voice: { pitch: 190, rough: 0.2, long: 0.5 },
    body: {
        coat: { coat: 0x3f7f95, belly: 0xe4efe2, dark: 0x24505f, light: 0xbfe3dd, nose: 0xe39a9a, lily: 0x74b04a, lilyEdge: 0x9ed062, bud: 0xffd2dc, budTip: 0xff7fa6, nail: 0xf1ead2, eye: 0x2f2a4a, inner: 0xe7a7a0 },
        pattern: { t: 'spots', f: 6, c: 'light', k: 0.8 },
        bones: { hips: [null, 0, 0.46, -0.28], chest: ['hips', 0, 0.48, 0.12], neck: ['chest', 0, 0.56, 0.36], head: ['neck', 0, 0.62, 0.48], jaw: ['head', 0, 0.5, 0.56], nose1: ['head', 0, 0.58, 0.72], nose2: ['nose1', 0, 0.5, 0.86], 'ear*': ['head', 0.16, 0.76, 0.42], tail1: ['hips', 0, 0.42, -0.6],
            'fore*': ['chest', 0.22, 0.38, 0.2], 'shin*': ['fore*', 0.24, 0.2, 0.21], 'hind*': ['hips', 0.22, 0.38, -0.34], 'hock*': ['hind*', 0.24, 0.2, -0.36] },
        flesh: [
            ['hips', 0, 0.48, -0.3, 0.33, 0, 0.5, 0, 0.36, 'coat', 0.14], ['chest', 0, 0.5, 0.02, 0.36, 0, 0.52, 0.22, 0.3, 'coat', 0.14],
            ['neck', 0, 0.54, 0.24, 0.27, 0, 0.6, 0.4, 0.23, 'coat', 0.12],
            ['head', 0, 0.63, 0.44, 0.23, 0, 0.6, 0.6, 0.17, 'coat', 0.1], ['head*', 0.1, 0.53, 0.55, 0.11, 0.08, 0.5, 0.63, 0.09, 'belly', 0.07],
            ['nose1', 0, 0.61, 0.62, 0.135, 0, 0.56, 0.78, 0.1, 'coat', 0.08], ['nose2', 0, 0.56, 0.78, 0.098, 0, 0.44, 0.92, 0.078, 'coat', 0.06], ['nose2', 0, 0.42, 0.94, 0.082, 0, 0.405, 0.965, 0.07, 'nose', 0.03],
            ['jaw', 0, 0.48, 0.5, 0.09, 0, 0.44, 0.64, 0.055, 'belly', 0.06],
            ['ear*', 0.15, 0.78, 0.4, 0.06, 0.25, 0.88, 0.37, 0.062, 'dark', 0.05], ['ear*', 0.18, 0.8, 0.445, 0.03, 0.245, 0.865, 0.42, 0.034, 'inner', 0.02],
            ['fore*', 0.2, 0.42, 0.18, 0.15, 0.24, 0.22, 0.21, 0.11, 'coat', 0.09], ['shin*', 0.24, 0.22, 0.21, 0.11, 0.245, 0.08, 0.25, 0.12, 'dark', 0.07],
            ['hind*', 0.2, 0.42, -0.32, 0.17, 0.24, 0.22, -0.36, 0.11, 'coat', 0.1], ['hock*', 0.24, 0.22, -0.36, 0.11, 0.245, 0.08, -0.32, 0.12, 'dark', 0.07],
            ['tail1', 0, 0.44, -0.58, 0.09, 0, 0.36, -0.72, 0.045, 'dark', 0.07],
        ],
        hard: [
            { b: 'chest', t: 'plate', at: [0.05, 0.81, 0.04], rot: [2, 25, -3], s: [0.56, 0.05, 0.5], c: 'lily', c2: 'lilyEdge' }, { b: 'hips', t: 'plate', at: [-0.12, 0.78, -0.3], rot: [-16, -30, 9], s: [0.38, 0.045, 0.34], c: 'lily', c2: 'lilyEdge' },
            ...[0, 1, 2, 3, 4].map(i => ({ b: 'chest', t: 'leaf', at: [0.08, 0.84, 0.05], rot: [20, i * 72, 0], s: [0.09, 0.2], bend: -28, c: 'bud', c2: 'budTip' })), { b: 'chest', t: 'plate', at: [0.08, 0.85, 0.05], s: [0.07, 0.07, 0.07], c: 0xffe27a },
            { b: 'hips', t: 'leaf', at: [-0.2, 0.76, -0.2], rot: [-6, 20, 6], s: [0.045, 0.34], bend: 26, c: 'lily', c2: 'lilyEdge' }, { b: 'hips', t: 'leaf', at: [-0.17, 0.76, -0.24], rot: [-14, 80, 6], s: [0.045, 0.28], bend: 30, c: 'lily', c2: 'lilyEdge' }, { b: 'hips', t: 'leaf', at: [-0.23, 0.75, -0.25], rot: [4, -60, 16], s: [0.04, 0.3], bend: 30, c: 'lily', c2: 'lilyEdge' },
            ...[-1, 0, 1].map(i => ({ b: 'shin*', t: 'plate', at: [0.245 + i * 0.065, 0.045, 0.35 - Math.abs(i) * 0.03], rot: [70, i * 24, 0], s: [0.06, 0.03, 0.06], c: 'nail' })), ...[-1, 0, 1].map(i => ({ b: 'hock*', t: 'plate', at: [0.245 + i * 0.065, 0.045, -0.22 - Math.abs(i) * 0.03], rot: [70, i * 24, 0], s: [0.06, 0.03, 0.06], c: 'nail' })),
        ],
        eyes: { b: 'head', at: [0.17, 0.67, 0.57], r: 0.058, look: [0.75, 0.1, 1] },
    },
};
