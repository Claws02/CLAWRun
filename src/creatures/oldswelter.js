// OLD SWELTER — the summer, lying on its side of the world with its sail up. It bows; it doesn't join.
const N = 9, spine = i => [0, 0.98 + Math.sin(i / (N - 1) * Math.PI) * 0.09, 0.42 - i * 0.145], tall = i => 0.34 + 0.72 * Math.sin((i + 0.7) / (N + 0.4) * Math.PI);
export default {
    id: 'oldswelter', name: 'Old Swelter', el: 'fire', temper: 'proud', plan: 'quad', guardian: true, scale: 2.4,
    says: 'The summer, with its feet up. Stones crack where it has been lying.',
    stats: { heart: 590, might: 0.6, hide: 1.2, pace: 4.4 }, r: 1.75,
    strike: 'nip', moves: ['sunlash', 'cinderrain', 'flarering', 'tailsweep'],
    fight: { mood: 'swelter', tune: 'guardian', wakes: 'Mind the heat.', rages: 'Its sail is lit. Keep moving.', acts: [
        [['tailsweep', 6, 'near'], ['sunlash', 7, ''], ['emberspit', 5, 'far']],
        [['tailsweep', 6, 'near'], ['sunlash', 6, ''], ['cinderrain', 6, ''], ['emberspit', 3, 'far']],
        [['flarering', 8, 'near'], ['sunlash', 5, ''], ['cinderrain', 8, '', 2], ['ram', 4, 'far']]] }, helps: 'cinderrain',
    gap: 6, every: 2.3, voice: { pitch: 62, rough: 0.9, long: 1.2 },
    body: {
        coat: { coat: 0xa8502e, belly: 0xf0c98a, dark: 0x4a1f1a, light: 0xe0a060, plate: 0x7a3426, plateEdge: 0xd88a4a, bone: 0x5a2a22, sail: 0xc8401e, sailTip: 0xffc850, claw: 0x2a1614, eye: 0xffd23a, nose: 0x2e1412, lip: 0x6a2a20 },
        pattern: { t: 'bands', f: 9, c: 'dark', k: 0.55 },
        bones: { hips: [null, 0, 0.6, -0.46], chest: ['hips', 0, 0.64, 0.16], neck: ['chest', 0, 0.68, 0.46], head: ['neck', 0, 0.74, 0.74], jaw: ['head', 0, 0.62, 0.78], tail1: ['hips', 0, 0.56, -0.78], tail2: ['tail1', 0, 0.42, -1.16], tail3: ['tail2', 0, 0.3, -1.54],
            'fore*': ['chest', 0.32, 0.52, 0.3], 'shin*': ['fore*', 0.5, 0.36, 0.34], 'hind*': ['hips', 0.3, 0.48, -0.48], 'hock*': ['hind*', 0.5, 0.32, -0.46] },
        flesh: [
            ['hips', 0, 0.6, -0.52, 0.29, 0, 0.62, -0.1, 0.38, 'coat', 0.16], ['chest', 0, 0.6, 0.0, 0.39, 0, 0.64, 0.3, 0.32, 'coat', 0.16], ['neck', 0, 0.66, 0.36, 0.28, 0, 0.72, 0.68, 0.2, 'coat', 0.14], ['neck', 0, 0.52, 0.42, 0.18, 0, 0.56, 0.7, 0.12, 'belly', 0.12],
            ['head', 0, 0.78, 0.7, 0.19, 0, 0.74, 0.9, 0.15, 'coat', 0.08], ['head', 0, 0.71, 0.96, 0.13, 0, 0.66, 1.2, 0.08, 'coat', 0.07], ['head*', 0.13, 0.86, 0.78, 0.07, 0.1, 0.8, 0.96, 0.05, 'plate', 0.05], ['head*', 0.04, 0.73, 1.22, 0.026, 0.05, 0.725, 1.23, 0.022, 'nose', 0.02], ['jaw', 0, 0.59, 0.76, 0.13, 0, 0.55, 1.12, 0.06, 'belly', 0.07], ['head*', 0.14, 0.655, 0.8, 0.02, 0.06, 0.62, 1.16, 0.016, 'lip', 0.02],
            ['fore*', 0.26, 0.6, 0.28, 0.17, 0.5, 0.4, 0.32, 0.11, 'coat', 0.1], ['shin*', 0.5, 0.4, 0.32, 0.105, 0.52, 0.09, 0.4, 0.1, 'dark', 0.07], ['hind*', 0.24, 0.56, -0.48, 0.2, 0.5, 0.38, -0.46, 0.12, 'coat', 0.12], ['hock*', 0.5, 0.36, -0.46, 0.11, 0.52, 0.09, -0.38, 0.1, 'dark', 0.07],
            ['tail1', 0, 0.58, -0.7, 0.24, 0, 0.44, -1.14, 0.16, 'coat', 0.12], ['tail2', 0, 0.44, -1.14, 0.16, 0, 0.3, -1.52, 0.09, 'coat', 0.08], ['tail3', 0, 0.3, -1.52, 0.09, 0.04, 0.24, -1.9, 0.02, 'dark', 0.06],
        ],
        hard: [
            // the sail: bone rods with hot skin between them
            ...Array.from({ length: N }, (_, i) => { const [x, y, z] = spine(i), h = tall(i); return { b: z > -0.15 ? 'chest' : 'hips', t: 'tube', p: [[x, y - 0.12, z, 0.036], [x, y + h * 0.55, z - 0.05, 0.026], [x, y + h, z - 0.16, 0.006]], c: 'bone', c2: 'sailTip', g: 0.9, n: 7 }; }),
            ...Array.from({ length: N - 1 }, (_, i) => { const a = spine(i), b = spine(i + 1), h = tall(i) * 0.94, k = tall(i + 1) * 0.94; return { b: a[2] > -0.15 ? 'chest' : 'hips', t: 'web', p: [[0, (a[1] + b[1]) / 2 - 0.06, (a[2] + b[2]) / 2], [0, a[1] - 0.05, a[2]], [0, a[1] + h * 0.55, a[2] - 0.05], [0, a[1] + h, a[2] - 0.15], [0, (a[1] + h + b[1] + k) / 2 - 0.09, (a[2] + b[2]) / 2 - 0.13], [0, b[1] + k, b[2] - 0.15], [0, b[1] + k * 0.55, b[2] - 0.05], [0, b[1] - 0.05, b[2]]], c: 'sail', c2: 'sailTip', dome: 0.0, g: 0.9 }; }),
            ...Array.from({ length: 9 }, (_, i) => ({ b: i < 4 ? 'tail1' : i < 7 ? 'tail2' : 'tail3', t: 'plate', at: [0, 0.76 - i * 0.052, -0.78 - i * 0.12], rot: [-24, 0, 0], s: [0.2 - i * 0.015, 0.1 - i * 0.006, 0.17], c: 'plate', c2: 'plateEdge' })), ...Array.from({ length: 5 }, (_, i) => ({ b: i < 3 ? 'chest*' : 'hips*', t: 'plate', at: [0.3 - Math.abs(i - 2) * 0.015, 0.84, 0.3 - i * 0.2], rot: [0, 0, -52], s: [0.24, 0.07, 0.2], c: 'plate', c2: 'plateEdge' })),
            ...Array.from({ length: 5 }, (_, i) => ({ b: 'head*', t: 'tube', p: [[0.14 + i * 0.012, 0.84 - i * 0.05, 0.66, 0.036], [0.22 + i * 0.022, 0.92 - i * 0.075, 0.54, 0.022], [0.28 + i * 0.026, 1.0 - i * 0.1, 0.42, 0.003]], c: 'plate', c2: 'plateEdge', n: 6 })),
            ...[-1.5, -0.5, 0.5, 1.5].flatMap(i => [{ b: 'shin*', t: 'tube', p: [[0.52 + i * 0.05, 0.07, 0.46, 0.036], [0.53 + i * 0.075, 0.06, 0.56, 0.024], [0.54 + i * 0.085, 0.0, 0.62, 0.003]], c: 'claw', n: 6 }, { b: 'hock*', t: 'tube', p: [[0.52 + i * 0.05, 0.07, -0.32, 0.034], [0.53 + i * 0.075, 0.05, -0.22, 0.022], [0.54 + i * 0.085, 0.0, -0.17, 0.003]], c: 'claw', n: 6 }]),
        ],
        eyes: { b: 'head', at: [0.142, 0.845, 0.87], r: 0.045, look: [0.75, 0.02, 1] },
    },
};
