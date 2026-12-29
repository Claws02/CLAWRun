// ============================================================
// FEEL — the numbers behind how it plays
// ============================================================
export const FEEL = {
    step: 1 / 60,
    // you
    yourTell: 0.4,            // your moves wind up this much of what a wild creature's do
    friendTell: 0.8,
    breath: { max: 100, back: 17, rest: 0.45, strike: 5 },    // regained a second · seconds after a move before it starts · each tap that lands
    chain: { gap: 0.3, window: 0.62, times: [1, 1.1, 1.7] },  // a tap sooner than `gap` does nothing: rhythm, not mashing
    dodge: { secs: 0.3, speed: 14, safe: 0.26, breath: 14, rest: 0.18 },
    slip: { breath: 24, edge: 2.2, times: 1.5 },              // got out of the way at the last moment: breath back, and the next move lands harder
    cry: { full: 100, hurt: 0.5, slip: 16, combo: 14, times: 1.5 },   // the pack call fills as you fight
    // bodies
    turn: 11, accel: 34, brake: 26, wade: 0.62,
    hurt: 0.24, heavyHurt: 0.45, flinchAt: 0.09,              // a blow under this share of its health doesn't stop a wild creature
    // the wild
    wildHeart: 1.75, wildMight: 0.68,                          // against yours at the same level: they last longer and hit softer
    namedHeart: 1.5,                                          // the ones with names last longer still
    attackers: 2,                                             // how many may go for one creature at once; the rest circle
    winded: 14,                                               // seconds a beaten creature lies there
    leash: 26,
    respawn: 70,
    calm: 4,                                                  // seconds with nobody after you before you mend by yourself
    mend: 0.05,                                               // share of health a second, once calm
};
// What each old one leaves you with, once it has bowed.
export const GIFTS = {
    oldsnarl:   { name: 'Second wind', icon: 'heart', says: 'Once in a fight, when you fall, you get back up.', hp: 0.35 },
    oldswelter: { name: 'Quick breath', icon: 'fire', says: 'Your breath comes back faster.', back: 1.35 },
    oldmizzle:  { name: 'Long slip', icon: 'dodge', says: 'Dodging is safe for longer, and pays you more.', safe: 1.35, times: 1.75 },
    oldrime:    { name: 'Loud call', icon: 'cry', says: 'The pack call hits harder and fills sooner.', times: 2, fill: 1.25 },
};
export const GROWTH = {
    cap: 50,
    heart: 0.17, might: 0.115, hide: 0.075,                   // more of each a level
    next: l => Math.round(26 + 15 * (l - 1) + 3 * (l - 1) ** 1.6),
    worth: l => Math.round(13 + 6.5 * l),
    gap: { a: 0.12, least: 0.2, most: 1.6 },                  // what a win is worth against somebody above or below you, each level: weaker ones soon teach you nothing
    friend: 0.8, behind: 0.22, rest: 0.5,                     // a friend's share · more for each level it is behind you · what one resting at the den still gets
    step: 0.3,                                                // what a step of the quest is worth, as a share of your next level
    berry: 0.03,                                              // a heartberry: more health, for good
    size: l => 0.8 + 0.42 * (1 - Math.exp(-(l - 1) / 9)),     // the runt grows
    hearts: [2, 6, 12],                                       // wins together before a friend teaches its next move
};
