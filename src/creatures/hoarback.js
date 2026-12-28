// HOARBACK — a shaggy hill of a thing that has let the frost settle. Proud, and in no hurry at all.
const skirt = Array.from({ length: 40 }, (_, i) => { const u = (i % 20) / 19, o = i > 19; return { b: u < 0.5 ? 'hips*' : 'chest*', t: 'leaf', at: [0.27 + 0.05 * Math.sin(u * 3.14) - (o ? 0.02 : 0), 0.72 - (o ? 0.1 : 0) + 0.05 * Math.sin(u * 9), -0.62 + u * 1.04], rot: [168, 78, 0], s: [0.15, 0.42 + (i * 7 % 5) * 0.03 - (o ? 0.06 : 0)], bend: 12, c: i % 3 ? 'coat' : 'dark', c2: i % 2 ? 'light' : 'coat' }; });
export default {
    id: 'hoarback', name: 'Hoarback', el: 'water', temper: 'proud', plan: 'quad',
    says: 'A shaggy hill of a thing that has let the frost settle. In no hurry at all.',
    stats: { heart: 100, might: 1.16, hide: 1.24, pace: 5.8 }, r: 0.64,
    strike: 'butt', moves: ['icebreaker', 'rimebreath', 'quakestomp', 'bristle'],
    gap: 4.6, every: 2.8, voice: { pitch: 78, rough: 0.7, long: 0.75 },
    body: {
        coat: { coat: 0x5b5560, belly: 0x3c3640, dark: 0x3a343e, light: 0x9c97a4, face: 0x2a262e, muzzle: 0xc9c2c4, horn: 0xcdbf9e, hornTip: 0x4a3e38, ice: 0xbfe6f5, iceTip: 0xf4fcff, hoof: 0x1a171c, eye: 0x8fd0ea, inner: 0x7a5a5c, nose: 0x1e1a20 },
        bones: { hips: [null, 0, 0.68, -0.42], chest: ['hips', 0, 0.8, 0.12], neck: ['chest', 0, 0.78, 0.4], head: ['neck', 0, 0.72, 0.62], jaw: ['head', 0, 0.6, 0.72], 'ear*': ['head', 0.2, 0.76, 0.52], tail1: ['hips', 0, 0.66, -0.7],
            'fore*': ['chest', 0.2, 0.56, 0.22], 'shin*': ['fore*', 0.21, 0.3, 0.23], 'hind*': ['hips', 0.2, 0.54, -0.44], 'hock*': ['hind*', 0.21, 0.28, -0.48] },
        flesh: [
            ['hips', 0, 0.68, -0.48, 0.31, 0, 0.76, -0.1, 0.36, 'coat', 0.16], ['chest', 0, 0.8, 0, 0.37, 0, 0.82, 0.24, 0.35, 'coat', 0.16], ['chest', 0, 1.08, 0.06, 0.2, 0, 1.04, 0.24, 0.2, 'coat', 0.14],
            ...Array.from({ length: 16 }, (_, i) => ['chest*', Math.abs(Math.sin(i * 2.4)) * 0.3, 0.96 + Math.cos(i * 1.7) * 0.12, 0.3 - i * 0.045, 0.1, Math.abs(Math.sin(i * 2.4)) * 0.32, 0.9 + Math.cos(i * 1.7) * 0.12, 0.28 - i * 0.045, 0.09, i % 3 ? 'coat' : 'light', 0.05]),
            ['neck', 0, 0.8, 0.34, 0.28, 0, 0.74, 0.52, 0.22, 'dark', 0.12], ['head', 0, 0.76, 0.58, 0.19, 0, 0.68, 0.76, 0.14, 'face', 0.08], ['head', 0, 0.63, 0.82, 0.12, 0, 0.59, 0.9, 0.1, 'muzzle', 0.06], ['head*', 0.045, 0.64, 0.985, 0.028, 0.05, 0.635, 0.99, 0.024, 'nose', 0.015], ['jaw', 0, 0.56, 0.72, 0.09, 0, 0.5, 0.86, 0.06, 'dark', 0.05],
            ['ear*', 0.19, 0.74, 0.5, 0.045, 0.33, 0.68, 0.46, 0.035, 'coat', 0.03],
            ['fore*', 0.19, 0.6, 0.2, 0.15, 0.21, 0.32, 0.23, 0.095, 'dark', 0.08], ['shin*', 0.21, 0.32, 0.23, 0.09, 0.215, 0.1, 0.25, 0.085, 'muzzle', 0.05], ['hind*', 0.18, 0.58, -0.44, 0.17, 0.21, 0.32, -0.46, 0.095, 'dark', 0.09], ['hock*', 0.21, 0.3, -0.47, 0.088, 0.215, 0.1, -0.44, 0.082, 'muzzle', 0.05], ['tail1', 0, 0.7, -0.72, 0.09, 0, 0.5, -0.8, 0.05, 'dark', 0.07],
        ],
        hard: [
            ...skirt, ...Array.from({ length: 12 }, (_, i) => ({ b: 'neck', t: 'leaf', at: [(i - 5.5) * 0.045, 0.58 - Math.abs(i - 5.5) * -0.012, 0.52 + (i % 2) * 0.06], rot: [160, (i - 5.5) * 10, 0], s: [0.12, 0.34 + (i % 3) * 0.05], bend: -10, c: 'coat', c2: 'light' })), ...Array.from({ length: 9 }, (_, i) => ({ b: 'head', t: 'leaf', at: [(i - 4) * 0.032, 0.94, 0.56 + (i % 2) * 0.03], rot: [112, (i - 4) * 16, 0], s: [0.09, 0.22], bend: 34, c: 'dark', c2: 'light' })),
            { b: 'head*', t: 'tube', p: [[0.04, 0.95, 0.56, 0.085], [0.17, 0.96, 0.55, 0.08], [0.32, 0.82, 0.54, 0.064], [0.38, 0.64, 0.6, 0.046], [0.44, 0.6, 0.74, 0.026], [0.5, 0.7, 0.84, 0.004]], c: 'horn', c2: 'hornTip', n: 9, fine: 7, ridged: true, wave: 0.8 },
            // the frost: a crust on the hump, with spikes standing out of it
            { b: 'chest', t: 'plate', at: [0, 1.2, 0.14], rot: [6, 0, 0], s: [0.46, 0.09, 0.5], c: 'iceTip', c2: 'ice' }, { b: 'chest', t: 'plate', at: [0.03, 1.09, -0.2], rot: [-20, 0, 0], s: [0.48, 0.08, 0.42], c: 'iceTip', c2: 'ice' }, { b: 'hips', t: 'plate', at: [-0.02, 0.96, -0.5], rot: [-24, 0, 0], s: [0.4, 0.07, 0.36], c: 'iceTip', c2: 'ice' },
            ...[[0, 1.27, 0.18, 0.3, 0], [0.1, 1.24, 0.06, 0.24, 0.12], [-0.11, 1.24, 0.1, 0.22, -0.14], [0.02, 1.18, -0.14, 0.26, 0.02], [0.13, 1.13, -0.24, 0.16, 0.12], [-0.12, 1.13, -0.2, 0.19, -0.12], [0.02, 1.02, -0.46, 0.18, 0]].map(([x, y, z, l, k]) => ({ b: z < -0.3 ? 'hips' : 'chest', t: 'tube', p: [[x, y - 0.03, z, 0.05], [x + k * 0.4, y + l * 0.6, z - l * 0.3, 0.032], [x + k * 0.8, y + l, z - l * 0.6, 0.002]], c: 'ice', c2: 'iceTip', g: 0.35, n: 5, fine: 2 })),
            { b: 'shin*', t: 'tube', p: [[0.215, 0.1, 0.25, 0.088], [0.215, 0.0, 0.28, 0.11]], c: 'hoof', n: 8, fine: 1 }, { b: 'hock*', t: 'tube', p: [[0.215, 0.1, -0.44, 0.086], [0.215, 0.0, -0.41, 0.106]], c: 'hoof', n: 8, fine: 1 },
        ],
        eyes: { b: 'head', at: [0.142, 0.78, 0.7], r: 0.04, look: [0.7, 0, 1] },
    },
};
