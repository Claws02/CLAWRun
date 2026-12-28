// SHIVEREL — a scrap of snow with ears. Shy: it only comes close if you hold your breath.
export default {
    id: 'shiverel', name: 'Shiverel', el: 'air', temper: 'shy', plan: 'wing',
    says: 'A scrap of snow with ears. It only comes close if you hold your breath.',
    stats: { heart: 58, might: 1.14, hide: 0.86, pace: 7.8 }, r: 0.42, flies: 0.8,
    strike: 'nip', moves: ['rimebreath', 'leafstorm', 'screech', 'galedart'],
    gap: 6, every: 2.0, voice: { pitch: 760, rough: 0.15, long: 0.24 },
    body: {
        coat: { coat: 0xf2f4f8, belly: 0xffffff, dark: 0x4a5a7a, light: 0xffffff, wing: 0x8fb4dc, wingIn: 0xdceefb, edge: 0x3f5a8a, ear: 0xc8d8ee, inner: 0xe8b8c8, nose: 0x3a3a50, eye: 0x2f4a80, foot: 0x5a6a88, ice: 0xbfe8ff },
        pattern: { t: 'bands', f: 20, c: 'ear', k: 0.5, to: -0.06 },
        bones: { hips: [null, 0, 0.5, -0.04], chest: ['hips', 0, 0.56, 0.08], neck: ['chest', 0, 0.64, 0.16], head: ['neck', 0, 0.74, 0.24], jaw: ['head', 0, 0.67, 0.32], 'ear*': ['head', 0.08, 0.86, 0.2], tail1: ['hips', 0, 0.44, -0.18], tail2: ['tail1', 0, 0.36, -0.32], 'wing*': ['chest', 0.11, 0.64, 0.06], 'hindwing*': ['chest', 0.1, 0.54, -0.04], 'fore*': ['chest', 0.07, 0.46, 0.14], 'hind*': ['hips', 0.07, 0.38, -0.02] },
        flesh: [
            ['chest', 0, 0.56, 0.04, 0.17, 0, 0.6, 0.13, 0.16, 'coat', 0.08], ['hips', 0, 0.5, -0.06, 0.15, 0, 0.42, -0.18, 0.1, 'coat', 0.08],
            ...Array.from({ length: 11 }, (_, i) => { const a = i / 10 * Math.PI; return ['chest*', Math.sin(a) * 0.15, 0.63 + Math.cos(a) * 0.12, 0.17, 0.068, Math.sin(a) * 0.19, 0.61 + Math.cos(a) * 0.15, 0.15, 0.05, 'light', 0.04]; }),
            ['head', 0, 0.77, 0.22, 0.15, 0, 0.75, 0.3, 0.12, 'coat', 0.06], ['head', 0, 0.71, 0.37, 0.048, 0, 0.7, 0.41, 0.036, 'light', 0.04], ['head', 0, 0.72, 0.445, 0.022, 0, 0.72, 0.45, 0.02, 'nose', 0.012], ['jaw', 0, 0.67, 0.33, 0.04, 0, 0.66, 0.38, 0.026, 'light', 0.03],
            ['ear*', 0.08, 0.88, 0.2, 0.05, 0.14, 1.0, 0.17, 0.03, 'coat', 0.04],
            ['tail1', 0, 0.42, -0.18, 0.07, 0, 0.36, -0.34, 0.03, 'ear', 0.05],
        ],
        hard: [
            { b: 'ear*', t: 'web', p: [[0.08, 0.88, 0.2], [0.05, 1.02, 0.2], [0.12, 1.24, 0.14], [0.26, 1.3, 0.06], [0.3, 1.1, 0.08], [0.2, 0.92, 0.16]], c: 'inner', c2: 'ear', dome: 0.06 },
            { b: 'wing*', t: 'web', p: [[0.1, 0.64, 0.08], [0.4, 0.92, 0.26], [0.86, 1.06, 0.24], [1.22, 0.9, 0.0], [0.98, 0.76, -0.12], [0.84, 0.66, -0.34], [0.58, 0.64, -0.24], [0.36, 0.56, -0.34], [0.14, 0.56, -0.1]], c: 'wingIn', c2: 'wing', dome: 0.07, spots: { u: 0.45, t: 0.72, r: 0.16, c: 'edge', c2: 'ice', g: 0.6 } },
            ...[[[0.1, 0.64, 0.08, 0.026], [0.4, 0.92, 0.26, 0.02], [0.86, 1.06, 0.24, 0.013], [1.24, 0.9, 0.0, 0.003]], [[0.4, 0.92, 0.26, 0.016], [0.72, 0.84, -0.02, 0.01], [0.84, 0.66, -0.34, 0.003]], [[0.4, 0.92, 0.26, 0.016], [0.44, 0.74, -0.04, 0.01], [0.36, 0.56, -0.34, 0.003]]].map(p => ({ b: 'wing*', t: 'tube', p, c: 'edge', c2: 'wing', n: 6 })),
            ...Array.from({ length: 5 }, (_, i) => ({ b: 'tail2', t: 'leaf', at: [0, 0.36, -0.32], rot: [-104, (i - 2) * 22, 0], s: [0.07, 0.3 - Math.abs(i - 2) * 0.03], bend: 16, c: 'ear', c2: 'wing' })), ...[-1, 0, 1].map(i => ({ b: 'hind*', t: 'tube', p: [[0.07 + i * 0.012, 0.38, 0.0, 0.014], [0.07 + i * 0.03, 0.28, 0.05, 0.002]], c: 'foot', n: 5 })),
        ],
        eyes: { b: 'head', at: [0.098, 0.79, 0.31], r: 0.058, look: [0.7, 0.06, 1] },
    },
};
