// ============================================================
// TEMPERS — how a creature is, and how it is won over
// ============================================================
// A beaten creature is winded, not gone. Leave it, or stay and try to win it over: the way depends on its temper, never on luck.
export const TEMPERS = {
    proud: {
        name: 'Proud', how: 'Hold its stare', icon: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
        teach: 'Hold the button and don\'t let go when it bluffs. When it bows its head, let go to bow back.',
        done: 'It bowed back.', lost: 'You looked away.', early: 'You bowed too soon.',
        bluffs: [2, 3], every: [0.9, 1.7], bow: 0.95,           // how many times it tries you · seconds between · how long the bow lasts
    },
    shy: {
        name: 'Shy', how: 'Back away slowly', icon: 'M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11M9 12h6',
        teach: 'Walk away with a light touch. Too fast scares it. Stop when it stops.',
        done: 'It came after you.', lost: 'You scared it off.',
        far: 7.5, secs: 16, fast: 0.52, scare: 0.75, settle: 0.4,   // metres to lead it · the longest it waits · share of your speed that is too fast · fear a second at full run · calm a second
        halts: [1, 2],
    },
    playful: {
        name: 'Playful', how: 'Play chase', icon: 'M4 15a4 4 0 1 0 8 0 4 4 0 0 0-8 0M12 15c2-6 5-9 9-9M17 3l4 3-3 4',
        teach: 'It wants to be chased. Tag it three times before it gets bored.',
        done: 'It rolled over laughing.', lost: 'It got bored and left.',
        tags: 3, secs: 15, burst: 1.12, rest: 0.7,              // times to tag it · seconds · its speed against yours · how long it stops to look back
    },
};
