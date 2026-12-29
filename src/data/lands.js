// ============================================================
// LANDS — the world: four lands and the ways between them, who lives where, what stands in them
// ============================================================
// Metres; north is -z. One piece of ground, no loading: the valley in the middle, and a land for each season it lost, east, west and north.
// The shape of the ground, its paint and where trees fall are worked out from this in sim/land.js.
//
//   land    centre and edge (the hills close in beyond it) · mood: its light and leaves (data/moods.js) · level: what lives there
//   places  the nearest one names where you are: ground, trees, and what kind of spot it is
//   homes   kind, where, levels, how many. They come back a while after you leave.
//   stones  a wakestone: mends you, is where you wake if you fall, and can be travelled to. `guard`: who the Lull has standing there, and who is `with` them
//   berries heartberries: found once, each makes you a little tougher for good
//   paths   trodden ground, through these points · ponds: open water, or ice you can walk on (`ice`)
//   ring    where its old one sleeps
//   ways    the passes. Each has a thorn gate, which opens when `opens` has bowed.
// ============================================================
export const WORLD = {
    seed: 7,
    start: { x: 0, z: 60 },
    den: { x: 0, z: 66, r: 7 },             // home: you wake here, and friends who aren't with you rest here
    nan: { x: -4.6, z: 63.5, face: 2.2 },   // where Nan Puddock sits
    lands: [
        { id: 'valley', name: 'The valley', x: 0, z: 0, edge: 92, mood: 'spring', trees: 330, level: [1, 10],
            ring: { x: 0, z: -66, r: 15 }, old: { kind: 'oldsnarl', level: 10 },
            ponds: [{ x: -46, z: 6, rx: 21, rz: 16, level: -0.55 }],
            places: [
                { id: 'hollow', name: 'Fern Hollow',  x: 0,   z: 56,  r: 30, ground: 'grass', trees: ['oak', 'oak', 'birch'], fern: 1 },
                { id: 'mere',   name: 'Mirror Mere',  x: -46, z: 8,   r: 30, ground: 'grass', trees: ['willow', 'birch'], reeds: 1 },
                { id: 'downs',  name: 'Skirl Downs',  x: 8,   z: 14,  r: 24, ground: 'meadow', trees: ['birch'], open: 1 },
                { id: 'ridge',  name: 'Kiln Ridge',   x: 54,  z: 4,   r: 30, ground: 'ash',   trees: ['snag', 'snag', 'ember'], rocks: 1 },
                { id: 'snarl',  name: 'The Snarlwood', x: 0,  z: -44, r: 34, ground: 'moss',  trees: ['snarl', 'snarl', 'oak'], roots: 1 },
            ],
            homes: [
                { kind: 'skirl',    x: -12, z: 42, level: [1, 2], n: 1 },
                { kind: 'burrl',    x: 17,  z: 46, level: [1, 2], n: 1 },
                { kind: 'dewsnout', x: -27, z: 34, level: [2, 3], n: 1 },
                { kind: 'skirl',    x: -4,  z: 22, level: [2, 3], n: 1 },
                { kind: 'skirl',    x: 26,  z: 24, level: [3, 4], n: 1 },
                { kind: 'dewsnout', x: -36, z: -14, level: [4, 5], n: 2 },
                { kind: 'wickwing', x: -62, z: 26, level: [4, 5], n: 1 },
                { kind: 'brackjaw', x: 20,  z: -6, level: [4, 6], n: 1 },
                { kind: 'kilnhorn', x: 40,  z: 20, level: [5, 6], n: 1 },
                { kind: 'kilnhorn', x: 58,  z: -16, level: [6, 7], n: 2 },
                { kind: 'wickwing', x: 38,  z: -24, level: [6, 8], n: 1 },
                { kind: 'burrl',    x: -26, z: -32, level: [6, 8], n: 1 },
                { kind: 'brackjaw', x: 13,  z: -32, level: [7, 8], n: 2 },
                { kind: 'wickwing', x: -14, z: -45, level: [8, 9], n: 1 },
            ],
            stones: [
                { id: 'downs', name: 'Skirl Downs',   x: 20,  z: 9,   guard: { kind: 'skirl', name: 'Jink', level: 2 } },
                { id: 'mere',  name: 'Mirror Mere',   x: -34, z: 29,  guard: { kind: 'dewsnout', name: 'Slub', level: 5 } },
                { id: 'ridge', name: 'Kiln Ridge',    x: 62,  z: 6,   guard: { kind: 'kilnhorn', name: 'Clinker', level: 7, with: [['kilnhorn', 5]] } },
                { id: 'snarl', name: 'The Snarlwood', x: -7,  z: -36 },
            ],
            berries: [{ x: -70, z: 44 }, { x: 74, z: -26 }, { x: -44, z: -44 }],
            paths: [[[8, 30], [16, 12], [40, 10], [62, 2], [84, 0]], [[3, 38], [-18, 32], [-36, 26], [-60, 27], [-84, 20]], [[0, -52], [0, -84]]],
        },
        { id: 'noon', name: 'The Long Noon', x: 206, z: 4, edge: 84, mood: 'noon', trees: 230, level: [9, 16],
            ring: { x: 264, z: 14, r: 15 }, old: { kind: 'oldswelter', level: 16 },
            ponds: [{ x: 178, z: -46, rx: 9, rz: 7, level: 0.7, hot: 1 }, { x: 196, z: -56, rx: 6, rz: 5, level: 0.8, hot: 1 }, { x: 164, z: -30, rx: 5, rz: 4, level: 0.8, hot: 1 }],
            places: [
                { id: 'stair',   name: 'The Dry Stair',    x: 142, z: 0,   r: 24, ground: 'dust', trees: ['thorn', 'thorn', 'snag'], open: 1, rocks: 1 },
                { id: 'pans',    name: 'Cracked Pans',     x: 194, z: 38,  r: 32, ground: 'clay', trees: ['thorn'], open: 1 },
                { id: 'springs', name: 'Blister Springs',  x: 178, z: -44, r: 26, ground: 'clay', trees: ['ember', 'thorn'], rocks: 1 },
                { id: 'stacks',  name: 'The Stacks',       x: 232, z: -30, r: 30, ground: 'dust', trees: ['mesa', 'mesa', 'thorn'], rocks: 1 },
                { id: 'brow',    name: 'Noon\'s Brow',     x: 262, z: 14,  r: 26, ground: 'dust', trees: ['mesa', 'thorn'], open: 1 },
            ],
            homes: [
                { kind: 'thornlope', x: 150, z: 18,  level: [9, 10],  n: 1 },
                { kind: 'kilnhorn',  x: 152, z: -20, level: [9, 10],  n: 1 },
                { kind: 'thornlope', x: 186, z: 26,  level: [10, 11], n: 2 },
                { kind: 'ashrill',   x: 176, z: 50,  level: [11, 12], n: 1 },
                { kind: 'dewsnout',  x: 188, z: -44, level: [11, 12], n: 1 },
                { kind: 'ashrill',   x: 208, z: -38, level: [12, 13], n: 2 },
                { kind: 'thornlope', x: 216, z: 52,  level: [12, 14], n: 2 },
                { kind: 'burrl',     x: 212, z: 6,   level: [12, 13], n: 1 },
                { kind: 'kilnhorn',  x: 240, z: -50, level: [13, 15], n: 1 },
                { kind: 'ashrill',   x: 242, z: 40,  level: [14, 15], n: 1 },
            ],
            stones: [
                { id: 'stair',   name: 'The Dry Stair',   x: 164, z: 6,   guard: { kind: 'thornlope', name: 'Bramble', level: 11, with: [['thornlope', 9]] } },
                { id: 'springs', name: 'Blister Springs', x: 188, z: -34, guard: { kind: 'ashrill', name: 'Kettle', level: 13, with: [['ashrill', 11]] } },
                { id: 'stacks',  name: 'The Stacks',      x: 236, z: -14, guard: { kind: 'burrl', name: 'Boulder', level: 14, with: [['thornlope', 12], ['kilnhorn', 12]] } },
            ],
            berries: [{ x: 160, z: 52 }, { x: 212, z: -68 }, { x: 236, z: 66 }],
            paths: [[[84, 0], [108, -2], [132, -2], [150, 2], [164, 9], [190, 20], [212, 14], [228, -6], [240, -8], [252, 8], [264, 14]], [[164, 9], [174, -14], [186, -30], [206, -32], [228, -6]]],
        },
        { id: 'fen', name: 'Lastlight Fen', x: -206, z: 6, edge: 84, mood: 'fen', trees: 300, level: [15, 22],
            ring: { x: -264, z: 10, r: 15 }, old: { kind: 'oldmizzle', level: 22 },
            ponds: [{ x: -186, z: 44, rx: 12, rz: 9, level: -0.35 }, { x: -210, z: 54, rx: 9, rz: 7, level: -0.35 }, { x: -212, z: 30, rx: 10, rz: 7, level: -0.35 }, { x: -168, z: 40, rx: 6, rz: 5, level: -0.35 }, { x: -236, z: -26, rx: 13, rz: 10, level: -0.35 }, { x: -252, z: -40, rx: 8, rz: 7, level: -0.35 }, { x: -216, z: -10, rx: 7, rz: 6, level: -0.35 }],
            places: [
                { id: 'sill',    name: 'Amber Sill',        x: -144, z: 14,  r: 24, ground: 'amber', trees: ['oak', 'birch', 'birch'], fern: 1 },
                { id: 'pools',   name: 'The Hundred Pools', x: -198, z: 42,  r: 32, ground: 'peat',  trees: ['willow', 'birch'], reeds: 1, open: 1 },
                { id: 'caps',    name: 'Lantern Caps',      x: -184, z: -34, r: 28, ground: 'amber', trees: ['cap', 'cap', 'oak'], roots: 1 },
                { id: 'drowned', name: 'The Drowned Wood',  x: -236, z: -24, r: 30, ground: 'peat',  trees: ['snag', 'willow', 'willow'], reeds: 1 },
                { id: 'deep',    name: 'Mizzle\'s Rest',    x: -262, z: 12,  r: 24, ground: 'amber', trees: ['willow', 'oak'] },
            ],
            homes: [
                { kind: 'tumblejack', x: -150, z: -4,  level: [15, 16], n: 1 },
                { kind: 'wickwing',   x: -146, z: 32,  level: [15, 16], n: 1 },
                { kind: 'dewsnout',   x: -178, z: 28,  level: [16, 17], n: 1 },
                { kind: 'tumblejack', x: -172, z: -22, level: [16, 18], n: 2 },
                { kind: 'mirrack',    x: -198, z: 48,  level: [17, 18], n: 1 },
                { kind: 'brackjaw',   x: -200, z: -46, level: [18, 19], n: 2 },
                { kind: 'mirrack',    x: -226, z: 34,  level: [18, 20], n: 1 },
                { kind: 'tumblejack', x: -214, z: -34, level: [19, 20], n: 1 },
                { kind: 'mirrack',    x: -240, z: -40, level: [19, 21], n: 2 },
                { kind: 'wickwing',   x: -238, z: 48,  level: [19, 21], n: 1 },
            ],
            stones: [
                { id: 'sill',    name: 'Amber Sill',       x: -164, z: 12,  guard: { kind: 'tumblejack', name: 'Scamp', level: 17, with: [['tumblejack', 15]] } },
                { id: 'caps',    name: 'Lantern Caps',     x: -190, z: -26, guard: { kind: 'wickwing', name: 'Gutter', level: 19, with: [['wickwing', 17], ['wickwing', 17]] } },
                { id: 'drowned', name: 'The Drowned Wood', x: -238, z: -8,  guard: { kind: 'mirrack', name: 'Gulp', level: 20, with: [['mirrack', 18]] } },
            ],
            berries: [{ x: -152, z: 56 }, { x: -206, z: -66 }, { x: -270, z: 48 }],
            paths: [[[-84, 20], [-108, 17], [-132, 14], [-150, 12], [-166, 16], [-190, 14], [-200, 0], [-222, 4], [-240, 0], [-252, 8], [-264, 10]], [[-166, 16], [-176, -8], [-188, -22], [-200, 0]], [[-190, 14], [-198, 26], [-200, 42]]],
        },
        { id: 'rime', name: 'Rimefell', x: 0, z: -208, edge: 86, mood: 'rime', trees: 350, level: [21, 28],
            ring: { x: 0, z: -270, r: 15 }, old: { kind: 'oldrime', level: 28 },
            ponds: [{ x: -34, z: -196, rx: 22, rz: 17, level: 3.2, ice: 1 }],
            places: [
                { id: 'hem',    name: 'The White Hem', x: 0,   z: -146, r: 24, ground: 'snow', trees: ['pine', 'pine', 'birch'] },
                { id: 'glass',  name: 'Glass Water',   x: -36, z: -196, r: 32, ground: 'snow', trees: ['pine'], open: 1 },
                { id: 'teeth',  name: 'The Teeth',     x: 42,  z: -204, r: 30, ground: 'scree', trees: ['shard', 'shard', 'pine'], rocks: 1 },
                { id: 'still',  name: 'Stillwood',     x: 2,   z: -236, r: 26, ground: 'snow', trees: ['pine', 'pine', 'snag'], thick: 1 },
                { id: 'crown',  name: 'Rime\'s Crown', x: 0,   z: -268, r: 24, ground: 'snow', trees: ['shard', 'pine'], open: 1 },
            ],
            homes: [
                { kind: 'hoarback',  x: -16, z: -148, level: [21, 22], n: 1 },
                { kind: 'shiverel',  x: 18,  z: -152, level: [21, 22], n: 1 },
                { kind: 'skirl',     x: 34,  z: -172, level: [22, 23], n: 2 },
                { kind: 'shiverel',  x: -28, z: -168, level: [22, 24], n: 2 },
                { kind: 'hoarback',  x: 58,  z: -212, level: [23, 25], n: 1 },
                { kind: 'hoarback',  x: -58, z: -218, level: [24, 25], n: 1 },
                { kind: 'brackjaw',  x: 24,  z: -240, level: [25, 26], n: 2 },
                { kind: 'shiverel',  x: -24, z: -240, level: [25, 27], n: 1 },
                { kind: 'hoarback',  x: 34,  z: -262, level: [26, 27], n: 1 },
            ],
            stones: [
                { id: 'hem',   name: 'The White Hem', x: 3,   z: -164, guard: { kind: 'shiverel', name: 'Whit', level: 23, with: [['shiverel', 21], ['skirl', 21]] } },
                { id: 'teeth', name: 'The Teeth',     x: 40,  z: -194, hold: 1 },
                { id: 'still', name: 'Stillwood',     x: -4,  z: -238, guard: { kind: 'hoarback', name: 'Grandfather', level: 26, with: [['hoarback', 24]] } },
            ],
            berries: [{ x: -62, z: -176 }, { x: 70, z: -224 }, { x: -42, z: -262 }],
            paths: [[[0, -84], [0, -108], [0, -132], [4, -150], [0, -168], [6, -190], [2, -212], [0, -236], [0, -256], [0, -270]], [[6, -190], [24, -188], [38, -198]]],
        },
    ],
    ways: [
        { id: 'east',  from: { x: 78, z: 0 },   to: { x: 136, z: -2 },  w: 9, gate: { x: 100, z: -1 },   opens: 'oldsnarl',   to_: 'noon' },
        { id: 'west',  from: { x: -78, z: 21 }, to: { x: -136, z: 14 }, w: 9, gate: { x: -101, z: 18 },  opens: 'oldswelter', to_: 'fen' },
        { id: 'north', from: { x: 0, z: -78 },  to: { x: 0, z: -138 },  w: 9, gate: { x: 0, z: -98 },    opens: 'oldmizzle',  to_: 'rime' },
    ],
    // Where the Lull stands at the end: the open grass in the middle of the valley.
    last: { x: 6, z: 12, r: 18, kind: 'lull', level: 30 },
    // Once the year goes round again, the valley has all four, turn about.
    seasons: [
        { name: 'Spring', mood: 'spring' },
        { name: 'High summer', mood: 'summer' },
        { name: 'Autumn', mood: 'autumn' },
        { name: 'First frost', mood: 'frost' },
    ],
};
export const season = n => ({ ...WORLD.seasons[n % 4], year: Math.floor(n / 4) + 1 });
const all = k => WORLD.lands.flatMap(l => l[k].map(o => (Object.defineProperty(o, 'land', { value: l, enumerable: false }), o)));
export const PLACES = all('places'), HOMES = all('homes'), STONES = all('stones'), BERRIES = all('berries'), PONDS = all('ponds'), LAND = Object.fromEntries(WORLD.lands.map(l => [l.id, l])), STONE = Object.fromEntries(STONES.map(s => [s.id, s]));
BERRIES.forEach((b, i) => { b.id = i; });
/** The land an old one belongs to. */
export const landOfOld = kind => WORLD.lands.find(l => l.old.kind === kind);
