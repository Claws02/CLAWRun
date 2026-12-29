// NAN PUDDOCK — the oldest toad in the wood. She doesn't fight. She sits at the den and knows things.
export default {
    id: 'nan', name: 'Nan Puddock', el: 'earth', temper: 'proud', plan: 'quad', folk: true, scale: 1.15,
    says: 'The oldest toad in the wood. She was here before the oak, and says so.',
    stats: { heart: 100, might: 1, hide: 1, pace: 1 }, r: 0.62, strike: 'nip', moves: ['bristle', 'mudslick', 'gush', 'dewveil'], gap: 5, every: 3, voice: { pitch: 88, rough: 0.8, long: 0.6 },
    body: {
        coat: { coat: 0x6c7040, belly: 0xe6d6a4, dark: 0x4a3f28, light: 0xc2ae72, wart: 0x968250, lip: 0x2e2416, brow: 0xd8dccb, browTip: 0xffffff, eye: 0xe8a02e, nail: 0x3a3022, throat: 0xf0e2b4 },
        pattern: { t: 'spots', f: 5, c: 'dark', k: 0.6 },
        bones: { hips: [null, 0, 0.34, -0.22], chest: ['hips', 0, 0.46, 0.08], neck: ['chest', 0, 0.58, 0.2], head: ['neck', 0, 0.68, 0.3], jaw: ['head', 0, 0.56, 0.36], tail1: ['hips', 0, 0.3, -0.46], 'fore*': ['chest', 0.3, 0.38, 0.24], 'shin*': ['fore*', 0.36, 0.2, 0.3], 'hind*': ['hips', 0.3, 0.3, -0.2], 'hock*': ['hind*', 0.42, 0.16, -0.1] },
        flesh: [
            ['hips', 0, 0.34, -0.3, 0.3, 0, 0.44, -0.02, 0.36, 'coat', 0.16], ['chest', 0, 0.44, 0.02, 0.36, 0, 0.5, 0.18, 0.32, 'coat', 0.16], ['neck', 0, 0.46, 0.26, 0.28, 0, 0.4, 0.34, 0.24, 'throat', 0.12],
            ['head*', 0.1, 0.7, 0.2, 0.2, 0.1, 0.68, 0.36, 0.19, 'coat', 0.1], ['head*', 0.13, 0.62, 0.42, 0.13, 0.08, 0.6, 0.5, 0.12, 'light', 0.08], ['head*', 0.18, 0.84, 0.28, 0.1, 0.18, 0.83, 0.34, 0.09, 'coat', 0.05],
            ['jaw*', 0.12, 0.52, 0.38, 0.13, 0.07, 0.5, 0.48, 0.11, 'throat', 0.07],
            ...Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, z = 0.1 - i * 0.045, x = Math.abs(Math.sin(a)) * 0.24, y = 0.74 - i * 0.018 - x * 0.35; return [z > -0.1 ? 'chest*' : 'hips*', x, y, z, 0.045, x, y + 0.015, z, 0.035, 'wart', 0.03]; }),
            ['fore*', 0.28, 0.4, 0.2, 0.13, 0.38, 0.2, 0.26, 0.085, 'coat', 0.08], ['shin*', 0.38, 0.2, 0.26, 0.08, 0.34, 0.06, 0.38, 0.06, 'light', 0.05],
            ['hind*', 0.24, 0.34, -0.28, 0.2, 0.46, 0.3, 0.0, 0.13, 'coat', 0.1], ['hock*', 0.46, 0.28, 0.0, 0.11, 0.42, 0.08, -0.2, 0.075, 'coat', 0.06], ['hock*', 0.42, 0.06, -0.2, 0.06, 0.5, 0.04, 0.1, 0.05, 'light', 0.05],
        ],
        hard: [
            { b: 'head', t: 'tube', p: [[-0.33, 0.66, 0.3, 0.004], [-0.27, 0.6, 0.45, 0.014], [-0.13, 0.565, 0.6, 0.016], [0, 0.56, 0.628, 0.016], [0.13, 0.565, 0.6, 0.016], [0.27, 0.6, 0.45, 0.014], [0.33, 0.66, 0.3, 0.004]], c: 'lip', n: 6 },
            ...[-1.5, -0.5, 0.5, 1.5].map(i => ({ b: 'shin*', t: 'tube', p: [[0.34 + i * 0.03, 0.05, 0.4, 0.028], [0.34 + i * 0.07, 0.02, 0.5, 0.016]], c: 'light', c2: 'nail', n: 6 })), ...[-1, 0, 1].map(i => ({ b: 'hock*', t: 'tube', p: [[0.5 + i * 0.03, 0.04, 0.1, 0.03], [0.51 + i * 0.07, 0.015, 0.24, 0.014]], c: 'light', c2: 'nail', n: 6 })),
            // brows like old lichen, and a chin to match
            ...Array.from({ length: 9 }, (_, i) => ({ b: 'head*', t: 'leaf', at: [0.1 + i * 0.02, 0.92 - Math.abs(i - 4) * 0.006, 0.36 - i * 0.012], rot: [62, 10 + i * 9, -10], s: [0.045, 0.16 + (i % 3) * 0.03], bend: 50, c: 'brow', c2: 'browTip' })),
            ...Array.from({ length: 11 }, (_, i) => ({ b: 'jaw', t: 'leaf', at: [(i - 5) * 0.034, 0.42, 0.52 - Math.abs(i - 5) * 0.016], rot: [168, (i - 5) * 9, 0], s: [0.05, 0.2 + (5 - Math.abs(i - 5)) * 0.02], bend: -12, c: 'brow', c2: 'browTip' })),
        ],
        eyes: { b: 'head', at: [0.2, 0.84, 0.36], r: 0.078, look: [0.45, 0.02, 1] },
    },
};
