// ============================================================
// ELEMENTS — what a move or a creature is made of
// ============================================================
// Four, and a rule a ten-year-old can work out: water puts out fire, fire eats air, air wears down earth, earth drinks water.
// `plain` moves (a ram, a sweep of the tail) are neither strong nor weak against anything.
export const ELEMENTS = {
    earth: { name: 'Earth', beats: 'water', col: 0xe0a045, css: '#e9ab52', why: 'Earth drinks water' },
    water: { name: 'Water', beats: 'fire',  col: 0x4ab8e8, css: '#5cc3ef', why: 'Water puts out fire' },
    fire:  { name: 'Fire',  beats: 'air',   col: 0xff6a2a, css: '#ff7d43', why: 'Fire eats air' },
    air:   { name: 'Air',   beats: 'earth', col: 0xb8f0d8, css: '#bdf3dc', why: 'Air wears down earth' },
    plain: { name: 'Body',  beats: null,    col: 0xf4e6c8, css: '#f1e2c2', why: '' },
};
export const STRONG = 1.4, WEAK = 0.72;
/** How well element `a` lands on a creature of element `b`. */
export const against = (a, b) => ELEMENTS[a]?.beats === b ? STRONG : ELEMENTS[b]?.beats === a ? WEAK : 1;

// What a move can leave on a creature. One move leaves it, another makes the most of it (`cash` in data/moves.js).
export const STATUS = {
    soaked:  { name: 'Soaked',  css: '#5cc3ef', slow: 0.85 },
    burning: { name: 'Burning', css: '#ff7d43', hurt: 2.2 },       // damage a second, before strength
    rooted:  { name: 'Rooted',  css: '#c89a5a', slow: 0 },
    chilled: { name: 'Chilled', css: '#cfe9ff', slow: 0.55 },
    dazed:   { name: 'Dazed',   css: '#ffe27a', slow: 0, helpless: true },
};
