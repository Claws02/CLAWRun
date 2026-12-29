// ============================================================
// MUSIC — what is played, and where (audio/Score.js plays it, audio/Compose.js writes the parts out)
// ============================================================
// In steps of a scale, not notes: 1 is home, 5 the fifth above it, `'` an octave up, `,` one down, `r` a rest, `:n` beats (1 if not said).
// A chord is the step it stands on. One call runs through all of it: 5 1' 7 5, a howl that goes up and comes down again. The valley has it as a
// skip, the ridge as a march, the Snarlwood as something heard a long way off, and Old Snarl has it upside down.
//   from, to: the levels a part is in (0 walking · 1 something is after you · 2 fighting · 3 the worst of it) · pass: only when it comes round that time
//   rest: seconds of quiet after it, walking about
// ============================================================
const DORIAN = [0, 2, 3, 5, 7, 9, 10], MIXO = [0, 2, 4, 5, 7, 9, 10], MINOR = [0, 2, 3, 5, 7, 8, 10], HARMONIC = [0, 2, 3, 5, 7, 8, 11], LYDIAN = [0, 2, 4, 6, 7, 9, 11];
// Paws, not armies: hand drums, a shaker, sticks.
const PAWS = { frame: ['x--x--x-x--x--o-', 1], tom: ['x-----x---x-----', 1], shaker: ['--x---x---x---xo', 1], drum: ['x-------x--x----', 2], rim: ['---x---x--x---x-', 2] };
const PAWS6 = { frame: ['x--x-xx--x-o', 1], tom: ['x-----x---x-', 1], shaker: ['--x--x--x--x', 1], drum: ['x-----x--x--', 2], rim: ['----x-----x-', 2] };
const chase = (drums, o = {}) => ({
    run: { of: 'arp', by: 'low', arp: o.run || '0 3 0 2 0 3 4 2', every: o.every || 0.5, oct: -1, short: 0.7, vol: 0.5, from: 1 }, pluck: { of: 'arp', by: 'lute', arp: o.pluck || '3 5 4 3 5 4 3 4', every: o.every || 0.5, short: 0.8, vol: 0.42, from: 1, pan: 0.3 },
    call: { of: 'tune', by: 'horn', oct: o.call ?? 0, vol: 0.44, from: 2, pan: -0.25 }, answer: { of: 'thirds', by: 'strings', oct: o.call ?? 0, vol: 0.3, from: 2, pan: 0.25 }, all: { of: 'pad', by: 'choir', vol: 0.26, from: 3 }, paws: { of: 'drums', drums, vol: 0.75, from: 1 },
});
export const PIECES = {
    title: { name: 'Something Looks Back', key: 57, scale: DORIAN, bpm: 63, beats: 4, form: 'ABA', rest: 4,
        sections: { A: { chords: [1, 4, 1, 7, 3, 4, 7, 1], tune: "5:1.5 1':.5 7 5 | 6:3 4 | 5:2 3 5 | 2:3 r | 5 7:.5 1':.5 7:2 | 6:1.5 5:.5 4 6 | 5 4 2:2 | 1:3 r" }, B: { chords: [6, 4, 1, 1, 6, 4, 5, 5], tune: "1':2 6:2 | 2':1.5 1':.5 6:2 | 5:3 3 | 5:3 r | 1':2 3':2 | 2':1.5 1':.5 6:2 | 7 5 2:2 | 5:3 r" } },
        parts: { harp: { of: 'arp', by: 'harp', arp: '0 2 3 5 4 3 2 3', every: 0.5, vol: 0.4, pan: -0.25 }, voice: { of: 'tune', by: 'flute', oct: 0, vol: 0.42, pan: 0.15 }, bed: { of: 'pad', by: 'strings', vol: 0.24 }, under: { of: 'bass', by: 'low', oct: -1, vol: 0.4 }, far: { of: 'tune', by: 'choir', vol: 0.16, pass: [2, 3] } } },
    valley: { name: 'Fern Hollow', key: 55, scale: MIXO, bpm: 164, beats: 6, form: 'AABA', rest: 22,
        sections: { A: { chords: [1, 1, 4, 1, 7, 4, 5, 1], tune: "5:2 1' 7:2 5 | 3:2 5 3:3 | 6:2 1' 6:2 4 | 5:5 r | 7:2 5 4:2 2 | 4:2 6 4:3 | 2:2 5 7:2 5 | 1':4 r:2" }, B: { chords: [4, 1, 6, 5, 4, 1, 7, 5], tune: "1':3 6:2 4 | 5:2 3 1:3 | 1:2 3 6:2 3 | 5:4 r:2 | 6:2 1' 2':2 1' | 5:2 1' 3:3 | 4:2 2 7,:2 2 | 5:4 r:2" } },
        parts: { lute: { of: 'arp', by: 'lute', arp: '0 2 3 4 3 2', every: 1, vol: 0.44, pan: -0.25, to: 0 }, pipe: { of: 'tune', by: 'flute', oct: 1, vol: 0.34, pan: 0.2, to: 0, pass: [2, 4] }, harp: { of: 'tune', by: 'harp', oct: 1, vol: 0.4, to: 0, pass: [1, 3] }, bed: { of: 'pad', by: 'strings', vol: 0.18, to: 1, pass: [3, 4] }, under: { of: 'bass', by: 'low', oct: 0, vol: 0.26, to: 0, pass: [2, 3, 4] }, hand: { of: 'drums', drums: { frame: ['x-----o--o--', 0], shaker: ['--o--o--o--o', 0] }, vol: 0.28, to: 0, pass: [2, 3, 4] },
            ...chase(PAWS6, { every: 1, run: '0 3 0 2 0 3', pluck: '3 5 4 3 4 5' }) } },
    mere: { name: 'Mirror Mere', key: 53, scale: LYDIAN, bpm: 76, beats: 3, form: 'AAB', rest: 20,
        sections: { A: { chords: [1, 2, 1, 5, 6, 2, 5, 1], tune: "5 1':1.5 7:.5 | 6:3 | 5 3:2 | 2:3 | 3 6:1.5 5:.5 | 4:2 6 | 7 5 2 | 3:3" }, B: { chords: [6, 6, 2, 2, 1, 5, 2, 1], tune: "1':2 3' | 6:3 | 2':2 1' | 6:2 4 | 5:2 3 | 7:2 5 | 6 4 2 | 1:2 r" } },
        parts: { harp: { of: 'arp', by: 'harp', arp: '0 2 4 5 4 2', every: 0.5, vol: 0.42, pan: -0.25, to: 1 }, glass: { of: 'tune', by: 'glass', oct: 1, vol: 0.28, pan: 0.2, to: 1 }, bed: { of: 'pad', by: 'strings', vol: 0.2, to: 1 }, under: { of: 'bass', by: 'low', oct: -1, vol: 0.3, to: 0 }, ...chase(PAWS6, { run: '0 0 3 0 2 3', pluck: '3 4 5 3 4 5' }) } },
    ridge: { name: 'Kiln Ridge', key: 50, scale: DORIAN, bpm: 104, beats: 4, form: 'AAB', rest: 18,
        sections: { A: { chords: [1, 1, 7, 4, 1, 3, 7, 1], tune: "5:1.5 1':.5 7 5 | 3:3 r | 4:1.5 5:.5 4 2 | 4:2 6:2 | 5:1.5 1':.5 7 5 | 7:2 5:2 | 4 2 7,:2 | 1:3 r" }, B: { chords: [3, 7, 4, 1, 3, 7, 5, 5], tune: "7:2 5 3 | 2':2 7:2 | 1':1.5 6:.5 4:2 | 5:3 r | 7:2 2' 7 | 4:2 7:2 | 2:1.5 4:.5 5:2 | 2:3 r" } },
        parts: { lute: { of: 'arp', by: 'lute', arp: '0 - 3 2 0 - 4 3', every: 0.5, vol: 0.44, pan: -0.25, to: 0 }, reed: { of: 'tune', by: 'horn', oct: 0, vol: 0.26, pan: 0.2, to: 0, pass: [1, 3] }, pipe: { of: 'tune', by: 'flute', oct: 1, vol: 0.3, pan: 0.2, to: 0, pass: [2] }, under: { of: 'bass', by: 'low', oct: 0, vol: 0.34, to: 0 }, hand: { of: 'drums', drums: { frame: ['x-----x---o---o-', 0], tom: ['x---------x-----', 0] }, vol: 0.3, to: 0 }, ...chase(PAWS) } },
    snarl: { name: 'The Snarlwood', key: 52, scale: MINOR, bpm: 58, beats: 4, form: 'AB', rest: 16,
        sections: { A: { chords: [1, 6, 1, 7, 4, 6, 5, 1], tune: "5:2 1':2 | 6:3 r | 5:2 3:2 | 2:3 r | 4 6 1':2 | 6:3 3 | 5:2 7:2 | 5:3 r" }, B: { chords: [6, 7, 1, 1, 4, 4, 5, 5], tune: "3':2 1':2 | 2':3 7 | 1':2 5:2 | 5:3 r | 1':2 6:2 | 4:3 r | 2:2 5:2 | 7,:3 r" } },
        parts: { harp: { of: 'arp', by: 'harp', arp: '0 - 2 - 5 - 4 -', every: 0.5, vol: 0.4, pan: -0.3, to: 1 }, glass: { of: 'tune', by: 'glass', oct: 0, vol: 0.28, pan: 0.2, to: 1 }, bed: { of: 'pad', by: 'choir', vol: 0.15, to: 1 }, floor: { of: 'bass', by: 'low', oct: -1, vol: 0.4 }, ...chase(PAWS, { every: 0.25 }) } },
    guardian: { name: 'Old Snarl', key: 50, scale: HARMONIC, bpm: 126, beats: 4, form: 'AAB', rest: 0, least: 2,
        sections: { A: { chords: [1, 1, 6, 5, 1, 4, 5, 1], tune: "1' 5:.5 7,:.5 1:2 | 3:1.5 2:.5 1:2 | 1' 6 3:2 | 5:1.5 7:.5 2:2 | 1' 5:.5 7,:.5 1:2 | 4 6 1':2 | 7:1.5 5:.5 2:2 | 1:3 r" }, B: { chords: [4, 4, 1, 1, 6, 6, 5, 5], tune: "1':2 6:2 | 4:3 6 | 5:2 3:2 | 1:3 r | 3':2 1':2 | 6:3 3 | 5:2 7:2 | 2':3 r" } },
        parts: { ...chase(PAWS), floor: { of: 'bass', by: 'low', oct: -1, vol: 0.5 }, roar: { of: 'tune', by: 'low', oct: -1, vol: 0.34 }, bell: { of: 'first', by: 'bell', oct: 0, vol: 0.16 } } },
    // The Long Noon: a slow camel-footed walk with the fifth leaned on; the call comes round as if it had forgotten why.
    noon: { name: 'The Long Noon', key: 52, scale: HARMONIC, bpm: 92, beats: 4, form: 'AAB', rest: 18,
        sections: { A: { chords: [1, 1, 4, 1, 6, 4, 5, 1], tune: "5:1.5 6:.5 5 3 | 1':1.5 7:.5 5:2 | 6:1.5 5:.5 4 6 | 5:3 r | 6:1.5 1':.5 6 3 | 4:2 6:2 | 5:1.5 4:.5 2 7, | 1:3 r" }, B: { chords: [4, 4, 1, 1, 6, 4, 5, 5], tune: "1':2 6:2 | 4:1.5 5:.5 6:2 | 5:1.5 3:.5 5:2 | 1:3 r | 1':2 3':2 | 2':1.5 1':.5 6:2 | 7:1.5 5:.5 4 2 | 5:3 r" } },
        parts: { lute: { of: 'arp', by: 'lute', arp: '0 - 3 - 2 3 0 -', every: 0.5, vol: 0.44, pan: -0.25, to: 0 }, pipe: { of: 'tune', by: 'flute', oct: 0, vol: 0.34, pan: 0.2, to: 0 }, low: { of: 'bass', by: 'low', oct: -1, vol: 0.34, to: 0 }, hand: { of: 'drums', drums: { frame: ['x--o--x---o-x---', 0], shaker: ['--x---x---x---x-', 0] }, vol: 0.32, to: 0 }, heat: { of: 'pad', by: 'strings', vol: 0.12, to: 1, pass: [2, 3] }, ...chase(PAWS) } },
    // Lastlight Fen: an evening waltz that keeps nearly ending.
    fen: { name: 'Lastlight Fen', key: 50, scale: DORIAN, bpm: 72, beats: 3, form: 'AAB', rest: 18,
        sections: { A: { chords: [1, 4, 1, 7, 3, 4, 7, 1], tune: "5:2 1' | 6:1.5 5:.5 4 | 5 3 1 | 2:3 | 7:2 5 | 6 1':1.5 6:.5 | 4 2 7, | 1:3" }, B: { chords: [6, 4, 3, 1, 6, 4, 7, 7], tune: "1':2 3' | 2':1.5 1':.5 6 | 7 5 3 | 5:3 | 6:2 1' | 6 4 1 | 2:2 4 | 2:2 r" } },
        parts: { harp: { of: 'arp', by: 'harp', arp: '0 2 3 4 3 2', every: 0.5, vol: 0.42, pan: -0.25, to: 1 }, pipe: { of: 'tune', by: 'flute', oct: 0, vol: 0.32, pan: 0.2, to: 0, pass: [1, 3] }, reed: { of: 'tune', by: 'horn', oct: 0, vol: 0.2, pan: 0.1, to: 0, pass: [2] }, bed: { of: 'pad', by: 'strings', vol: 0.22, to: 1 }, low: { of: 'bass', by: 'low', oct: 0, vol: 0.28, to: 0 }, ...chase(PAWS6, { run: '0 3 0 2 0 3', pluck: '3 5 4 3 4 5' }) } },
    // Rimefell: a few notes a long way apart, and a choir somewhere behind the hill.
    rime: { name: 'Rimefell', key: 57, scale: LYDIAN, bpm: 56, beats: 4, form: 'AB', rest: 15,
        sections: { A: { chords: [1, 2, 1, 6, 1, 2, 5, 1], tune: "5:3 1' | 6:4 | 5 3':3 | 1':4 | 5:2 7:2 | 2':3 6 | 5:2 2:2 | 3:3 r" }, B: { chords: [6, 6, 2, 2, 3, 6, 5, 5], tune: "3':3 1' | 6:4 | 2':2 6:2 | 4:4 | 7:3 5 | 1':2 6:2 | 5:2 7:2 | 2':3 r" } },
        parts: { glass: { of: 'tune', by: 'glass', oct: 1, vol: 0.3, pan: 0.2, to: 1 }, harp: { of: 'arp', by: 'harp', arp: '0 - - 4 - - 5 -', every: 0.5, vol: 0.36, pan: -0.3, to: 1 }, far: { of: 'pad', by: 'choir', vol: 0.17, to: 1 }, low: { of: 'bass', by: 'low', oct: -1, vol: 0.3, to: 0 }, ...chase(PAWS, { every: 0.25 }) } },
    // The Lull: the title's tune, but it can't stay awake to finish it, with the whole wood underneath holding it up.
    lull: { name: 'The Lull', key: 57, scale: MINOR, bpm: 108, beats: 4, form: 'AAB', rest: 0, least: 2,
        sections: { A: { chords: [1, 4, 1, 7, 6, 4, 5, 1], tune: "5:1.5 1':.5 7 5 | 6:3 4 | 5:2 3 1 | 2:3 r | 1':1.5 7:.5 6 5 | 6:2 4:2 | 5:1.5 4:.5 2:2 | 1:3 r" }, B: { chords: [6, 7, 1, 1, 6, 7, 5, 5], tune: "3':2 1':2 | 2':2 7:2 | 1':1.5 2':.5 3' 1' | 5:3 r | 3':2 1' 6 | 2':2 4' 2' | 7:2 5:2 | 2':3 r" } },
        parts: { ...chase(PAWS, { run: '0 0 3 0 2 0 3 4' }), floor: { of: 'bass', by: 'low', oct: -1, vol: 0.5 }, sky: { of: 'pad', by: 'choir', vol: 0.24 }, bell: { of: 'first', by: 'bell', oct: 0, vol: 0.16 } } },
};
export const TUNE_OF = { hollow: 'valley', downs: 'valley', mere: 'mere', ridge: 'ridge', snarl: 'snarl', stair: 'noon', pans: 'noon', springs: 'noon', stacks: 'noon', brow: 'noon', sill: 'fen', pools: 'fen', caps: 'fen', drowned: 'fen', deep: 'fen', hem: 'rime', glass: 'rime', teeth: 'rime', still: 'rime', crown: 'rime' };
export const STINGS = {
    stone: { by: 'bell', notes: "1:.35 5:.35 1':.35 3':.35 5':2", oct: 0, vol: 0.3, chord: 1 }, chapter: { by: 'horn', notes: "5:.9 1':.9 7:.6 5:2.4", oct: 0, vol: 0.45, chord: 1 },
    won: { by: 'harp', notes: "5:.5 1':.5 3':.5 5':2", oct: 0, vol: 0.55, chord: 1 }, friend: { by: 'flute', notes: "5:.5 1':.5 7:.25 1':.25 3':2.5", oct: 0, vol: 0.5, chord: 1 }, lost: { by: 'low', notes: '5:1 3:1 1:3', oct: 0, vol: 0.6 },
    danger: { by: 'horn', notes: '5:.4 1:1.4', oct: 0, vol: 0.34, drums: [0, 0.4] }, grew: { by: 'bell', notes: "1:.4 3:.4 5:.4 1':1.6", oct: 1, vol: 0.2 }, season: { by: 'horn', notes: "5:.7 1':.7 7:.7 5:.7 1':3", oct: 0, vol: 0.55, chord: 1, drums: [0, 2.8] },
};
export const MUSIC = { vol: 0.55, ahead: 0.45, talk: 0.5, calm: 3, voices: 56, hall: 0.34 };
