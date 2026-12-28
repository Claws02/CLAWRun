// WICKWING — a dusk moth that never quite goes out. Shy, and drawn to anybody gentle.
export default {
    id: 'wickwing', name: 'Wickwing', el: 'fire', temper: 'shy', plan: 'wing',
    says: 'A dusk moth that never quite goes out. It would rather drift than fight.',
    stats: { heart: 56, might: 1.05, hide: 0.82, pace: 7.1 }, r: 0.42, flies: 0.75,
    strike: 'nip', moves: ['emberspit', 'galedart', 'flarering', 'whirl'],
    gap: 7, every: 2.2, voice: { pitch: 640, rough: 0.1, long: 0.3 },
    body: {
        coat: { coat: 0xe8d2b0, belly: 0xfff4de, dark: 0x5a3a34, light: 0xfff1d0, wing: 0xb0603a, wingIn: 0xf0b878, rim: 0x3c2430, flame: 0xffb23a, eye: 0x2a1a30, leg: 0x4a3030 },
        pattern: { t: 'bands', f: 24, c: 'wing', k: 0.75, to: -0.08 },
        bones: { hips: [null, 0, 0.5, -0.06], chest: ['hips', 0, 0.56, 0.08], neck: ['chest', 0, 0.62, 0.2], head: ['neck', 0, 0.68, 0.3], 'ear*': ['head', 0.05, 0.82, 0.34], tail1: ['hips', 0, 0.46, -0.24], tail2: ['tail1', 0, 0.4, -0.42], 'wing*': ['chest', 0.1, 0.66, 0.08], 'hindwing*': ['chest', 0.1, 0.6, -0.04], 'fore*': ['chest', 0.07, 0.46, 0.16], 'hind*': ['hips', 0.07, 0.42, 0.0] },
        flesh: [
            ['chest', 0, 0.56, 0.02, 0.17, 0, 0.6, 0.16, 0.17, 'light', 0.07], ...[[0.1, 0.66, 0.16], [0.13, 0.56, 0.2], [0.08, 0.5, 0.22], [0, 0.7, 0.16], [0, 0.48, 0.24]].map(([x, y, z]) => ['chest*', x, y, z, 0.085, x * 1.1, y, z + 0.02, 0.08, 'light', 0.04]),
            ['hips', 0, 0.52, -0.08, 0.15, 0, 0.47, -0.24, 0.13, 'coat', 0.08], ['tail1', 0, 0.46, -0.26, 0.125, 0, 0.41, -0.42, 0.09, 'coat', 0.06], ['tail2', 0, 0.41, -0.42, 0.09, 0, 0.38, -0.54, 0.035, 'coat', 0.05],
            ['head', 0, 0.7, 0.3, 0.135, 0, 0.68, 0.36, 0.11, 'coat', 0.06], ['head', 0, 0.63, 0.4, 0.05, 0, 0.61, 0.43, 0.04, 'light', 0.04],
        ],
        hard: [
            { b: 'wing*', t: 'web', p: [[0.08, 0.66, 0.1], [0.3, 0.86, 0.34], [0.82, 1.04, 0.36], [1.16, 0.98, 0.14], [1.02, 0.86, -0.14], [0.62, 0.74, -0.2], [0.22, 0.66, -0.06]], c: 'wingIn', c2: 'wing', dome: 0.06, spots: { u: 0.4, t: 0.66, r: 0.24, c: 'rim', c2: 'flame', g: 1 } },
            { b: 'hindwing*', t: 'web', p: [[0.08, 0.6, 0], [0.5, 0.68, -0.08], [0.78, 0.66, -0.3], [0.66, 0.56, -0.62], [0.42, 0.52, -0.5], [0.16, 0.54, -0.2]], c: 'wingIn', c2: 'rim', dome: 0.04, spots: { u: 0.5, t: 0.62, r: 0.22, c: 'wing', c2: 'flame', g: 1 } },
            { b: 'ear*', t: 'tube', p: [[0.05, 0.8, 0.36, 0.014], [0.1, 0.98, 0.44, 0.011], [0.2, 1.1, 0.5, 0.009]], c: 'dark', n: 6 }, { b: 'ear*', t: 'tube', p: [[0.19, 1.08, 0.5, 0.018], [0.215, 1.13, 0.51, 0.036], [0.225, 1.19, 0.515, 0.024], [0.23, 1.26, 0.52, 0.002]], c: 'flame', c2: 'light', g: 2, n: 8 },
            ...[0.05, 0.12, 0.19].map((z, i) => ({ b: i ? 'fore*' : 'hind*', t: 'tube', p: [[0.06, 0.46, z, 0.02], [0.13, 0.36, z + 0.04, 0.014], [0.09, 0.27, z + 0.06, 0.006]], c: 'leg', n: 5 })),
        ],
        eyes: { b: 'head', at: [0.092, 0.72, 0.375], r: 0.066, look: [0.8, 0.08, 1] },
    },
};
