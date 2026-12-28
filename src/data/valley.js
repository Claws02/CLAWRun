// ============================================================
// VALLEY — the place: its corners, who lives where, what stands in it
// ============================================================
// Metres; north is -z. The land itself (height, paint, where trees fall) is worked out from this in sim/land.js.
export const VALLEY = {
    seed: 7, edge: 92,                      // the hills close in beyond this
    start: { x: 0, z: 60 },
    den: { x: 0, z: 66, r: 7 },             // home: you wake here, and friends who aren't with you rest here
    ring: { x: 0, z: -66, r: 15 },          // where Old Snarl stands
    pond: { x: -46, z: 6, rx: 21, rz: 16, level: -0.55 },
    places: [                               // the nearest one names where you are
        { id: 'hollow', name: 'Fern Hollow',  x: 0,   z: 56,  r: 30, ground: 'grass', trees: ['oak', 'oak', 'birch'], fern: 1 },
        { id: 'mere',   name: 'Mirror Mere',  x: -46, z: 8,   r: 30, ground: 'grass', trees: ['willow', 'birch'], reeds: 1 },
        { id: 'downs',  name: 'Skirl Downs',  x: 8,   z: 14,  r: 24, ground: 'meadow', trees: ['birch'], open: 1 },
        { id: 'ridge',  name: 'Kiln Ridge',   x: 54,  z: 4,   r: 30, ground: 'ash',   trees: ['snag', 'snag', 'ember'], rocks: 1 },
        { id: 'snarl',  name: 'The Snarlwood', x: 0,  z: -44, r: 34, ground: 'moss',  trees: ['snarl', 'snarl', 'oak'], roots: 1 },
    ],
    // Who lives where: kind, home, levels, how many. They come back a while after you leave.
    homes: [
        { kind: 'skirl',    x: -12, z: 42, level: [1, 2], n: 1 },
        { kind: 'burrl',    x: 17,  z: 46, level: [1, 2], n: 1 },
        { kind: 'dewsnout', x: -27, z: 30, level: [2, 3], n: 1 },
        { kind: 'skirl',    x: 14,  z: 20, level: [3, 4], n: 2 },
        { kind: 'dewsnout', x: -36, z: -10, level: [3, 5], n: 2 },
        { kind: 'wickwing', x: -62, z: 20, level: [4, 5], n: 1 },
        { kind: 'brackjaw', x: 20,  z: -4, level: [4, 6], n: 1 },
        { kind: 'kilnhorn', x: 42,  z: 18, level: [4, 6], n: 1 },
        { kind: 'kilnhorn', x: 58,  z: -8, level: [6, 8], n: 2 },
        { kind: 'wickwing', x: 40,  z: -20, level: [6, 8], n: 1 },
        { kind: 'burrl',    x: -26, z: -30, level: [6, 8], n: 1 },
        { kind: 'brackjaw', x: 12,  z: -34, level: [7, 9], n: 2 },
        { kind: 'wickwing', x: -14, z: -44, level: [8, 9], n: 1 },
    ],
    guardian: { kind: 'oldsnarl', level: 10 },
    // Each time Old Snarl bows, the year turns: the wood changes colour and everyone in it is stronger.
    seasons: [
        { name: 'Spring', mood: 'spring', leaf: 1, more: 0 },
        { name: 'High summer', mood: 'summer', leaf: 2, more: 6 },
        { name: 'Autumn', mood: 'autumn', leaf: 3, more: 12 },
        { name: 'First frost', mood: 'frost', leaf: 4, more: 18 },
    ],
};
export const season = n => ({ ...VALLEY.seasons[n % 4], more: n * 6, year: Math.floor(n / 4) + 1 });
