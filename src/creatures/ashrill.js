// ASHRILL — a tall grey strider with a banked fire in its tail. Proud, and it tells everybody.
export default {
    id: 'ashrill', name: 'Ashrill', el: 'fire', temper: 'proud', plan: 'hop',
    says: 'A tall grey strider with a banked fire in its tail. It never lowers its voice.',
    stats: { heart: 66, might: 1.18, hide: 0.94, pace: 7.4 }, r: 0.48,
    strike: 'kick', moves: ['sunlash', 'cinderrain', 'screech', 'pounce'],
    gap: 6.5, every: 2.1, voice: { pitch: 430, rough: 0.6, long: 0.42 },
    body: {
        coat: { coat: 0x8b8580, belly: 0xe6dccb, dark: 0x2c2628, light: 0xd8cbb8, beak: 0x2a2224, beakTip: 0xe08a3a, leg: 0xb8693a, ash: 0x6a6462, ember: 0xff7a2a, hot: 0xffc05a, crest: 0x3a3032, eye: 0xffb03a, claw: 0x241c1c, skin: 0xd9643a },
        pattern: { t: 'spots', f: 8, c: 'ash', k: 0.8 },
        bones: { hips: [null, 0, 0.82, -0.12], chest: ['hips', 0, 0.9, 0.14], neck: ['chest', 0, 1.02, 0.28], head: ['neck', 0, 1.42, 0.4], jaw: ['head', 0, 1.37, 0.48], 'ear*': ['head', 0.04, 1.54, 0.34], tail1: ['hips', 0, 0.86, -0.34], tail2: ['tail1', 0, 0.92, -0.56], tail3: ['tail2', 0, 1.0, -0.76],
            'fore*': ['chest', 0.19, 0.94, 0.12], 'shin*': ['fore*', 0.24, 0.84, -0.06], 'hind*': ['hips', 0.13, 0.74, -0.06], 'hock*': ['hind*', 0.15, 0.48, 0.04], 'foot*': ['hock*', 0.15, 0.09, -0.06] },
        flesh: [
            ['hips', 0, 0.84, -0.18, 0.19, 0, 0.88, 0.04, 0.19, 'coat', 0.1], ['chest', 0, 0.88, 0.04, 0.19, 0, 0.94, 0.18, 0.18, 'coat', 0.1], ['chest', 0, 0.84, 0.18, 0.14, 0, 0.94, 0.26, 0.13, 'light', 0.08],
            ['neck', 0, 0.98, 0.22, 0.14, 0, 1.14, 0.33, 0.085, 'coat', 0.08], ['neck', 0, 1.14, 0.33, 0.082, 0, 1.38, 0.36, 0.072, 'light', 0.05],
            ['head', 0, 1.45, 0.37, 0.1, 0, 1.44, 0.45, 0.08, 'coat', 0.05], ['head*', 0.05, 1.41, 0.43, 0.045, 0.045, 1.4, 0.48, 0.035, 'skin', 0.03],
            ['tail1', 0, 0.87, -0.32, 0.13, 0, 0.93, -0.52, 0.08, 'coat', 0.08],
            ['fore*', 0.17, 0.95, 0.12, 0.08, 0.23, 0.86, -0.06, 0.07, 'coat', 0.05], ['shin*', 0.23, 0.86, -0.06, 0.066, 0.21, 0.82, -0.26, 0.03, 'ash', 0.05],
            ['hind*', 0.11, 0.78, -0.08, 0.13, 0.15, 0.52, 0.03, 0.055, 'coat', 0.07], ['hock*', 0.15, 0.51, 0.04, 0.036, 0.15, 0.1, -0.06, 0.026, 'leg', 0.025],
            ['foot*', 0.15, 0.06, -0.08, 0.032, 0.15, 0.035, 0.12, 0.022, 'leg', 0.02], ['foot*', 0.15, 0.045, -0.02, 0.026, 0.23, 0.03, 0.09, 0.018, 'leg', 0.02], ['foot*', 0.15, 0.045, -0.02, 0.026, 0.08, 0.03, 0.09, 0.018, 'leg', 0.02],
        ],
        hard: [
            { b: 'head', t: 'tube', p: [[0, 1.45, 0.48, 0.062], [0, 1.45, 0.62, 0.045], [0, 1.41, 0.74, 0.022], [0, 1.35, 0.78, 0.003]], c: 'beak', c2: 'beakTip', n: 8 }, { b: 'jaw', t: 'tube', p: [[0, 1.38, 0.47, 0.042], [0, 1.37, 0.6, 0.026], [0, 1.36, 0.69, 0.004]], c: 'beak', n: 7 },
            // the crest, swept back
            ...Array.from({ length: 7 }, (_, i) => ({ b: 'head', t: 'leaf', at: [(i - 3) * 0.012, 1.53 - Math.abs(i - 3) * 0.008, 0.38 - i * 0.012], rot: [-50 - i * 5, (i - 3) * 9, 0], s: [0.07, 0.46 - Math.abs(i - 2) * 0.05], bend: -26, c: 'crest', c2: i % 2 ? 'ember' : 'dark', g: 0.5 })),
            // wings: three rows of quills
            ...Array.from({ length: 9 }, (_, i) => ({ b: i < 4 ? 'fore*' : 'shin*', t: 'leaf', at: [0.24, 0.92 - i * 0.012, 0.1 - i * 0.045], rot: [-118 - i * 3, 14, -8], s: [0.085, 0.3 + i * 0.016], bend: 10, c: i % 2 ? 'coat' : 'ash', c2: 'dark' })),
            // the tail: long feathers, grey to the last hand's breadth, where they burn
            ...Array.from({ length: 11 }, (_, i) => { const k = i - 5; return { b: 'tail2', t: 'leaf', at: [k * 0.014, 0.95, -0.56], rot: [-62 - Math.abs(k) * 5, k * 13, 0], s: [0.13, 0.86 - Math.abs(k) * 0.05], bend: 34, c: 'ash', c2: 'ember', g: 1.1 }; }), ...Array.from({ length: 6 }, (_, i) => { const k = i - 2.5; return { b: 'tail1', t: 'leaf', at: [k * 0.02, 0.98, -0.44], rot: [-74, k * 16, 0], s: [0.11, 0.42], bend: 20, c: 'coat', c2: 'dark' }; }),
            ...[[0.15, 0.03, 0.13], [0.24, 0.028, 0.1], [0.075, 0.028, 0.1]].map(([x, y, z]) => ({ b: 'foot*', t: 'tube', p: [[x, y, z, 0.018], [x * 1.02, 0.004, z + 0.06, 0.002]], c: 'claw', n: 5 })),
        ],
        eyes: { b: 'head', at: [0.078, 1.475, 0.44], r: 0.04, look: [0.8, 0, 1] },
    },
};
