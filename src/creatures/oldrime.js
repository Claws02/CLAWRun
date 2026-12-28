// OLD RIME — the hare the winter runs after. It bows; it doesn't join.
const antler = (p, r, r2) => ({ b: 'head*', t: 'tube', p: p.map((q, i) => [...q, r + (r2 - r) * i / (p.length - 1)]), c: 'ice', c2: 'iceTip', g: 0.5, n: 6, fine: 4 });
export default {
    id: 'oldrime', name: 'Old Rime', el: 'air', temper: 'shy', plan: 'hop', guardian: true, scale: 2.5,
    says: 'The hare the winter runs after. You hear it land, and then it\'s somewhere else.',
    stats: { heart: 540, might: 0.76, hide: 1.2, pace: 6.2 }, r: 1.5,
    strike: 'kick', moves: ['longleap', 'rimebreath', 'leafstorm', 'tailsweep'],
    fight: { mood: 'blizzard', tune: 'guardian', wakes: 'It\'s behind you.', rages: 'It isn\'t landing once any more.', acts: [
        [['longleap', 7, 'far'], ['longleap', 3, ''], ['rimebreath', 6, 'near'], ['tailsweep', 4, 'near']],
        [['longleap', 8, '', 2], ['rimebreath', 6, ''], ['tailsweep', 4, 'near'], ['screech', 4, '']],
        [['longleap', 9, '', 3], ['rimebreath', 5, ''], ['whirl', 5, 'near'], ['leafstorm', 4, '']]] }, helps: 'leafstorm',
    gap: 7, every: 2.2, voice: { pitch: 140, rough: 0.4, long: 0.9 },
    body: {
        coat: { coat: 0xccd8ea, belly: 0xffffff, dark: 0x5a6a86, light: 0xffffff, fur: 0xf6f9fd, furTip: 0x9fb8dc, ice: 0x9fd8f4, iceTip: 0xf2fcff, inner: 0x8a9ac0, nose: 0x3a4460, eye: 0x4fc3f0, claw: 0x4a5670, lid: 0xc8d2e0 },
        pattern: { t: 'bands', f: 7, c: 'furTip', k: 0.75, to: 0.2 },
        bones: { hips: [null, 0, 0.6, -0.3], chest: ['hips', 0, 0.78, 0.1], neck: ['chest', 0, 0.96, 0.26], head: ['neck', 0, 1.16, 0.4], jaw: ['head', 0, 1.06, 0.5], 'ear*': ['head', 0.09, 1.34, 0.3], tail1: ['hips', 0, 0.62, -0.62], tail2: ['tail1', 0, 0.68, -0.72],
            'fore*': ['chest', 0.17, 0.72, 0.26], 'shin*': ['fore*', 0.18, 0.42, 0.34], 'hind*': ['hips', 0.24, 0.56, -0.24], 'hock*': ['hind*', 0.3, 0.32, 0.06], 'foot*': ['hock*', 0.3, 0.12, -0.32] },
        flesh: [
            ['hips', 0, 0.6, -0.36, 0.32, 0, 0.72, -0.06, 0.29, 'coat', 0.14], ['chest', 0, 0.74, -0.02, 0.28, 0, 0.84, 0.18, 0.25, 'coat', 0.13], ['chest', 0, 0.82, 0.28, 0.17, 0, 0.94, 0.32, 0.16, 'light', 0.1], ['neck', 0, 0.92, 0.22, 0.2, 0, 1.12, 0.34, 0.16, 'coat', 0.12],
            ['head', 0, 1.2, 0.36, 0.185, 0, 1.16, 0.5, 0.14, 'coat', 0.08], ['head', 0, 1.11, 0.56, 0.1, 0, 1.08, 0.66, 0.07, 'light', 0.07], ['head*', 0.055, 1.08, 0.58, 0.075, 0.045, 1.06, 0.65, 0.06, 'light', 0.05], ['head', 0, 1.125, 0.715, 0.028, 0, 1.12, 0.72, 0.026, 'nose', 0.015], ['jaw', 0, 1.04, 0.5, 0.075, 0, 1.01, 0.6, 0.05, 'light', 0.05],
            ['ear*', 0.08, 1.34, 0.32, 0.06, 0.14, 1.62, 0.16, 0.075, 'coat', 0.05], ['ear*', 0.14, 1.62, 0.16, 0.075, 0.2, 1.94, -0.06, 0.022, 'dark', 0.05], ['ear*', 0.11, 1.46, 0.285, 0.028, 0.165, 1.74, 0.13, 0.03, 'inner', 0.02],
            ['fore*', 0.15, 0.76, 0.24, 0.12, 0.18, 0.46, 0.33, 0.068, 'coat', 0.08], ['shin*', 0.18, 0.45, 0.33, 0.064, 0.18, 0.09, 0.36, 0.06, 'coat', 0.05], ['shin*', 0.18, 0.06, 0.36, 0.06, 0.185, 0.05, 0.46, 0.055, 'light', 0.04],
            ['hind*', 0.18, 0.58, -0.28, 0.26, 0.3, 0.36, 0.04, 0.12, 'coat', 0.12], ['hock*', 0.3, 0.34, 0.05, 0.1, 0.3, 0.14, -0.32, 0.066, 'coat', 0.06], ['foot*', 0.3, 0.09, -0.34, 0.07, 0.32, 0.06, 0.16, 0.085, 'light', 0.06], ['tail1', 0, 0.64, -0.62, 0.13, 0, 0.72, -0.72, 0.11, 'light', 0.08],
        ],
        hard: [
            // antlers of ice
            antler([[0.05, 1.36, 0.42], [0.14, 1.52, 0.46], [0.3, 1.66, 0.46], [0.42, 1.9, 0.5], [0.4, 2.12, 0.58]], 0.04, 0.004), antler([[0.2, 1.58, 0.46], [0.26, 1.72, 0.62], [0.24, 1.9, 0.72]], 0.026, 0.003), antler([[0.34, 1.72, 0.47], [0.52, 1.78, 0.42], [0.64, 1.96, 0.4]], 0.024, 0.003), antler([[0.41, 1.88, 0.5], [0.54, 2.0, 0.56], [0.6, 2.16, 0.62]], 0.018, 0.002),
            // the ruff, blowing back
            ...Array.from({ length: 20 }, (_, i) => { const a = i / 20 * 6.283; return { b: 'neck', t: 'leaf', at: [Math.sin(a) * 0.15, 0.98 + Math.cos(a) * 0.12, 0.26], rot: [40 - Math.cos(a) * 96, Math.sin(a) * 70, Math.sin(a) * -30], s: [0.16, 0.34 + (i % 3) * 0.05], bend: -28, c: 'fur', c2: 'furTip' }; }),
            ...Array.from({ length: 10 }, (_, i) => ({ b: i < 5 ? 'chest' : 'hips', t: 'leaf', at: [(i % 3 - 1) * 0.09, 1.02 - i * 0.018, 0.04 - i * 0.06], rot: [-112, (i % 3 - 1) * 26, 0], s: [0.16, 0.36], bend: 14, c: 'fur', c2: 'furTip' })), ...Array.from({ length: 12 }, (_, i) => ({ b: 'tail2', t: 'leaf', at: [0, 0.72, -0.7], rot: [-70 + (i % 3) * 30, i * 30, 0], s: [0.12, 0.3], bend: 10, c: 'fur', c2: 'furTip' })),
            ...[[0.12, 0.98, -0.16, 0.22], [-0.1, 0.96, -0.24, 0.26], [0.03, 0.92, -0.38, 0.2]].map(([x, y, z, l]) => ({ b: 'hips', t: 'tube', p: [[x, y - 0.05, z, 0.036], [x * 1.3, y + l * 0.6, z - l * 0.4, 0.022], [x * 1.5, y + l, z - l * 0.8, 0.002]], c: 'ice', c2: 'iceTip', g: 0.5, n: 5, fine: 2 })),
            ...[-1, 0, 1].flatMap(i => [{ b: 'foot*', t: 'tube', p: [[0.32 + i * 0.045, 0.05, 0.22, 0.022], [0.325 + i * 0.055, 0.005, 0.31, 0.002]], c: 'claw', n: 5 }, { b: 'shin*', t: 'tube', p: [[0.185 + i * 0.03, 0.04, 0.5, 0.015], [0.185 + i * 0.036, 0.005, 0.56, 0.002]], c: 'claw', n: 5 }]),
        ],
        eyes: { b: 'head', at: [0.135, 1.215, 0.48], r: 0.052, look: [0.9, 0.05, 0.9] },
    },
};
