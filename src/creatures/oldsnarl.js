// OLD SNARL — what the wood is named for: roots that got up. The valley's guardian. It bows; it doesn't join.
const root = (b, pts, r0, r1, c = 'root', c2 = 'rootTip') => ({ b, t: 'tube', p: pts.map((p, i) => [...p, r0 + (r1 - r0) * i / (pts.length - 1)]), c, c2, n: 7, ridged: true, fine: 5 });
// Strands of root over the flesh: along each limb and the length of the back, no two alike.
const rnd = n => { const s = Math.sin(n * 91.7) * 4375.5; return s - Math.floor(s); };
const strands = (b, from, to, ra, rb, n, th, s0) => Array.from({ length: n }, (_, i) => {
    const pts = [0, 0.34, 0.67, 1].map(t => { const a = i / n * 6.283 + (t - 0.5) * (rnd(i + s0) - 0.4) * 2.6, r = (ra + (rb - ra) * t) * (1.0 + 0.1 * rnd(i * 3 + t * 9 + s0)), d = [0, 1, 2].map(k => from[k] + (to[k] - from[k]) * t), up = Math.abs(to[1] - from[1]) > Math.abs(to[2] - from[2]); return up ? [d[0] + Math.cos(a) * r, d[1], d[2] + Math.sin(a) * r] : [d[0] + Math.cos(a) * r, d[1] + Math.sin(a) * r, d[2]]; });
    return [0, 1, 2].map(k => [b, ...pts[k], th * (1 - k * 0.14), ...pts[k + 1], th * (0.86 - k * 0.14), i % 3 ? 'root' : 'rootTip', 0.03]);
}).flat();
export default {
    id: 'oldsnarl', name: 'Old Snarl', el: 'earth', temper: 'proud', plan: 'quad', guardian: true, scale: 2.5,
    says: 'Roots that got up and walked. The wood is named for it.',
    stats: { heart: 620, might: 0.8, hide: 1.35, pace: 4.6 }, r: 1.7,
    strike: 'swipe', moves: ['quakestomp', 'rootsnare', 'ram', 'tailsweep'],
    fight: { mood: 'snarl', tune: 'guardian', wakes: 'Watch the roots.', rages: 'Lead it into the standing stones.', acts: [
        [['tailsweep', 7, 'near'], ['quakestomp', 6, ''], ['ram', 4, 'far']],
        [['tailsweep', 7, 'near'], ['quakestomp', 5, ''], ['rootsnare', 6, ''], ['ram', 4, 'far']],
        [['tailsweep', 6, 'near'], ['quakestomp', 4, ''], ['rootsnare', 5, ''], ['ram', 9, 'far']]] }, helps: 'quakestomp',
    gap: 7, every: 2.4, voice: { pitch: 55, rough: 1, long: 1.1 },
    body: {
        coat: { coat: 0x4a3a2c, belly: 0x2e251e, root: 0x5e4a36, rootTip: 0x8a7350, dark: 0x231c17, skull: 0xb9aa8a, moss: 0x6d9440, mossTip: 0xa9c858, heart: 0xffb04a, eye: 0xffc04a, lid: 0x3a2e24 },
        bones: { hips: [null, 0, 0.78, -0.42], chest: ['hips', 0, 0.9, 0.16], neck: ['chest', 0, 0.98, 0.48], head: ['neck', 0, 1.0, 0.72], jaw: ['head', 0, 0.88, 0.78], 'ear*': ['head', 0.14, 1.12, 0.66], tail1: ['hips', 0, 0.76, -0.68], tail2: ['tail1', 0, 0.62, -0.98],
            'fore*': ['chest', 0.3, 0.78, 0.26], 'shin*': ['fore*', 0.36, 0.4, 0.3], 'hind*': ['hips', 0.24, 0.68, -0.44], 'hock*': ['hind*', 0.28, 0.34, -0.5] },
        flesh: [
            ['hips', 0, 0.8, -0.48, 0.24, 0, 0.84, -0.1, 0.27, 'coat', 0.12], ['chest', 0, 0.86, 0, 0.31, 0, 0.94, 0.3, 0.33, 'coat', 0.14], ['chest*', 0.2, 1.06, 0.18, 0.2, 0.24, 0.96, 0.34, 0.18, 'coat', 0.12],
            ['neck', 0, 0.98, 0.4, 0.24, 0, 1.0, 0.62, 0.18, 'coat', 0.1],
            ['head', 0, 1.05, 0.68, 0.16, 0, 1.0, 0.84, 0.13, 'skull', 0.05], ['head', 0, 0.96, 0.9, 0.095, 0, 0.9, 1.1, 0.07, 'skull', 0.06], ['head*', 0.1, 1.08, 0.74, 0.06, 0.14, 1.02, 0.84, 0.045, 'skull', 0.04], ['jaw', 0, 0.86, 0.78, 0.08, 0, 0.8, 1.04, 0.045, 'dark', 0.05],
            ['fore*', 0.28, 0.84, 0.24, 0.2, 0.36, 0.44, 0.3, 0.13, 'coat', 0.1], ['shin*', 0.36, 0.44, 0.3, 0.13, 0.38, 0.1, 0.36, 0.15, 'root', 0.08],
            ['hind*', 0.2, 0.76, -0.42, 0.2, 0.27, 0.4, -0.46, 0.11, 'coat', 0.1], ['hock*', 0.27, 0.4, -0.46, 0.11, 0.29, 0.09, -0.42, 0.12, 'root', 0.07],
            ['tail1', 0, 0.8, -0.64, 0.14, 0, 0.64, -0.98, 0.08, 'root', 0.08],
            ...strands('chest', [0, 0.94, 0.44], [0, 0.86, -0.06], 0.37, 0.35, 11, 0.05, 1), ...strands('hips', [0, 0.86, 0.02], [0, 0.8, -0.62], 0.33, 0.25, 11, 0.046, 7),
            ...strands('fore*', [0.29, 0.88, 0.25], [0.36, 0.44, 0.3], 0.19, 0.125, 6, 0.042, 3), ...strands('shin*', [0.36, 0.46, 0.3], [0.38, 0.06, 0.36], 0.125, 0.15, 6, 0.036, 5), ...strands('hind*', [0.21, 0.76, -0.42], [0.27, 0.4, -0.46], 0.18, 0.11, 5, 0.04, 9), ...strands('hock*', [0.27, 0.42, -0.46], [0.29, 0.06, -0.42], 0.11, 0.12, 5, 0.032, 11),
        ],
        hard: [
            // antlers of root, with leaves still on them
            root('head*', [[0.1, 1.14, 0.68], [0.24, 1.4, 0.58], [0.5, 1.56, 0.5], [0.72, 1.84, 0.56]], 0.055, 0.012), root('head*', [[0.36, 1.48, 0.54], [0.46, 1.7, 0.7], [0.44, 1.92, 0.84]], 0.036, 0.008), root('head*', [[0.22, 1.36, 0.6], [0.2, 1.6, 0.46], [0.3, 1.86, 0.36]], 0.034, 0.008), root('head*', [[0.56, 1.62, 0.5], [0.78, 1.64, 0.38], [0.94, 1.8, 0.3]], 0.03, 0.007),
            ...[[0.72, 1.82, 0.56], [0.46, 1.9, 0.84], [0.3, 1.82, 0.36], [0.92, 1.78, 0.3], [0.5, 1.6, 0.5]].flatMap(([x, y, z], i) => [0, 1, 2].map(q => ({ b: 'head*', t: 'leaf', at: [x, y - 0.03, z], rot: [40, i * 50 + q * 120, 0], s: [0.09, 0.2], bend: 50, c: 'moss', c2: 'mossTip' }))),
            ...[-1, 0, 1].map(i => root('shin*', [[0.38 + i * 0.07, 0.1, 0.42], [0.4 + i * 0.12, 0.05, 0.56], [0.42 + i * 0.16, 0.0, 0.7]], 0.05, 0.008)), ...[-1, 0, 1].map(i => root('hock*', [[0.29 + i * 0.05, 0.08, -0.34], [0.3 + i * 0.1, 0.0, -0.16]], 0.04, 0.008)),
            root('tail2', [[0, 0.68, -0.94], [0.08, 0.5, -1.24], [-0.02, 0.44, -1.56]], 0.07, 0.01), root('tail2', [[0, 0.64, -0.9], [-0.12, 0.44, -1.14], [-0.2, 0.42, -1.4]], 0.05, 0.008),
            ...Array.from({ length: 22 }, (_, i) => ({ b: i % 2 ? 'chest' : 'hips', t: 'leaf', at: [Math.sin(i * 2.4) * 0.2, 1.17 - Math.abs(Math.sin(i * 2.4)) * 0.08 - (i % 2 ? 0 : 0.09), (i % 2 ? 0.34 : -0.1) - (i % 7) * 0.06], rot: [-18, i * 137, 0], s: [0.12, 0.28 + (i % 4) * 0.03], bend: 40, c: 'moss', c2: 'mossTip' })),
            // the heart, showing through the ribs of root
            { b: 'chest', t: 'plate', at: [0, 0.92, 0.6], rot: [90, 0, 0], s: [0.2, 0.08, 0.24], c: 'heart', c2: 'heart' }, { b: 'chest', t: 'tube', p: [[0, 1.02, 0.6, 0.02], [0, 0.92, 0.7, 0.07], [0, 0.8, 0.62, 0.02]], c: 'heart', g: 1.6 },
        ],
        eyes: { b: 'head', at: [0.098, 1.06, 0.86], r: 0.044, look: [0.5, 0, 1] },
    },
};
