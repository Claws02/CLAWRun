// THE LULL — a great grey sleeper in a coat of dandelion clocks. Everything it passes nods off. It isn't wicked. It's tired.
// A dandelion clock: a stalk, and a ball of down at the end of it.
const S = Math.sin, clock = (b, x, y, z, l, i, c, w = 1) => { const lean = S(i * 2.1) * 0.12, dx = x * 0.7 + lean * 0.6, dy = 1 - Math.abs(x), dz = -0.35 + S(i * 1.3) * 0.25, n = Math.hypot(dx, dy, dz), P = [x + dx / n * l, y + dy / n * l, z + dz / n * l], r = (0.1 + 0.035 * ((i * 7) % 5) / 4) * w;
    return [{ b, t: 'tube', p: [[x, y - 0.04, z, 0.014], [...P, 0.008]], c: 'stalk', n: 4, fine: 1 }, { b, t: 'plate', at: [P[0], P[1] - r * 0.12, P[2]], rot: [0, 0, 0], s: [r * 2, r, r * 2], c, c2: 'down', fur: 1 }, { b, t: 'plate', at: [P[0], P[1] + r * 0.12, P[2]], rot: [180, 0, 0], s: [r * 2, r, r * 2], c: 'stalk', c2: 'down', fur: 1 }]; };
const back = Array.from({ length: 52 }, (_, i) => { const u = i / 51, z = 0.44 - u * 1.12, a = i * 2.4, k = S(a) * 0.36, y = 0.96 + 0.2 * S(u * 2.6 + 0.4) - Math.abs(k) * 0.42; return clock(z > -0.12 ? 'chest' : 'hips', k, y, z, 0.13 + 0.16 * ((i * 5) % 7) / 6, i, i % 9 === 4 ? ['spring', 'summer', 'autumn', 'winter'][i % 4] : i % 3 ? 'down' : 'downTip'); }).flat();
export default {
    id: 'lull', name: 'The Lull', el: 'earth', temper: 'shy', plan: 'quad', guardian: true, scale: 2.7,
    says: 'A great grey sleeper in a coat of dandelion clocks. Everything it passes nods off.',
    stats: { heart: 720, might: 0.86, hide: 1.25, pace: 4.2 }, r: 1.8,
    strike: 'swipe', moves: ['rootsnare', 'cinderrain', 'bogwave', 'leafstorm'],
    fight: { mood: 'lull', tune: 'lull', wakes: 'Don\'t stand still.', rages: 'It breathes in another season.', els: ['earth', 'fire', 'water', 'air'], acts: [
        [['tailsweep', 6, 'near'], ['quakestomp', 6, ''], ['rootsnare', 6, ''], ['thistleshot', 4, 'far']],
        [['flarering', 6, 'near'], ['sunlash', 6, ''], ['cinderrain', 7, '']],
        [['gush', 6, 'near'], ['bogwave', 7, '', 2], ['mudslick', 4, '']],
        [['whirl', 5, 'near'], ['longleap', 7, '', 2], ['rimebreath', 6, ''], ['leafstorm', 5, '']]] }, helps: 'rootsnare',
    gap: 6, every: 2.2, voice: { pitch: 46, rough: 0.25, long: 1.8 },
    body: {
        coat: { coat: 0x6f7473, belly: 0x9a9c96, dark: 0x4e5052, light: 0xb4b5ac, face: 0x3e4042, stalk: 0x7e807c, down: 0xd8d8d0, downTip: 0xf6f5ee, spring: 0xa8d060, summer: 0xffb040, autumn: 0xe0702c, winter: 0x8fd4f4, claw: 0x2c2e30, eye: 0xf0ead0, nose: 0x232526, lid: 0x6a6c6c },
        bones: { hips: [null, 0, 0.62, -0.46], chest: ['hips', 0, 0.76, 0.12], neck: ['chest', 0, 0.78, 0.46], head: ['neck', 0, 0.72, 0.72], jaw: ['head', 0, 0.62, 0.8], 'ear*': ['head', 0.17, 0.9, 0.62], tail1: ['hips', 0, 0.56, -0.8],
            'fore*': ['chest', 0.3, 0.62, 0.3], 'shin*': ['fore*', 0.36, 0.32, 0.38], 'hind*': ['hips', 0.27, 0.5, -0.48], 'hock*': ['hind*', 0.31, 0.26, -0.5] },
        flesh: [
            ['hips', 0, 0.62, -0.54, 0.32, 0, 0.72, -0.12, 0.38, 'coat', 0.18], ['chest', 0, 0.76, -0.02, 0.39, 0, 0.78, 0.28, 0.35, 'coat', 0.18], ['neck', 0, 0.78, 0.38, 0.27, 0, 0.74, 0.64, 0.21, 'coat', 0.14],
            ['head', 0, 0.76, 0.68, 0.22, 0, 0.7, 0.88, 0.16, 'light', 0.1], ['head', 0, 0.67, 0.94, 0.13, 0, 0.61, 1.12, 0.09, 'light', 0.08], ['head', 0, 0.66, 1.18, 0.05, 0, 0.655, 1.19, 0.046, 'nose', 0.02], ['head*', 0.1, 0.8, 0.84, 0.085, 0.2, 0.64, 0.76, 0.07, 'face', 0.05], ['jaw', 0, 0.6, 0.78, 0.12, 0, 0.55, 1.02, 0.06, 'light', 0.07], ['ear*', 0.16, 0.9, 0.62, 0.075, 0.22, 0.95, 0.58, 0.07, 'dark', 0.05],
            ['fore*', 0.27, 0.68, 0.28, 0.2, 0.36, 0.36, 0.38, 0.14, 'coat', 0.12], ['shin*', 0.36, 0.36, 0.38, 0.135, 0.38, 0.1, 0.48, 0.13, 'dark', 0.09], ['hind*', 0.24, 0.56, -0.48, 0.23, 0.31, 0.28, -0.5, 0.14, 'coat', 0.12], ['hock*', 0.31, 0.28, -0.5, 0.13, 0.33, 0.1, -0.42, 0.13, 'dark', 0.08], ['tail1', 0, 0.58, -0.82, 0.12, 0, 0.5, -0.92, 0.07, 'coat', 0.08],
        ],
        hard: [
            ...back, ...Array.from({ length: 10 }, (_, i) => clock('neck*', 0.06 + (i % 5) * 0.04, 0.98 - (i % 5) * 0.05, 0.58 - Math.floor(i / 5) * 0.12, 0.12, i + 40, i % 2 ? 'down' : 'downTip', 0.8)).flat(), ...Array.from({ length: 6 }, (_, i) => clock('fore*', 0.42 - (i % 2) * 0.02, 0.66 - i * 0.05, 0.24 + (i % 3) * 0.07, 0.05, i + 70, 'down', 0.7)).flat(), ...Array.from({ length: 5 }, (_, i) => clock('hind*', 0.42, 0.56 - i * 0.05, -0.56 + (i % 3) * 0.08, 0.05, i + 90, 'down', 0.7)).flat(),
            ...[-1.2, 0, 1.2].flatMap(i => [{ b: 'shin*', t: 'tube', p: [[0.38 + i * 0.065, 0.1, 0.58, 0.036], [0.385 + i * 0.075, 0.08, 0.74, 0.026], [0.39 + i * 0.07, 0.0, 0.88, 0.003]], c: 'claw', n: 6 }, { b: 'hock*', t: 'tube', p: [[0.33 + i * 0.06, 0.08, -0.32, 0.032], [0.335 + i * 0.07, 0.0, -0.18, 0.003]], c: 'claw', n: 6 }]),
        ],
        eyes: { b: 'head', at: [0.13, 0.8, 0.85], r: 0.042, look: [0.65, -0.02, 1] },
    },
};
