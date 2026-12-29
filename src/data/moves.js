// ============================================================
// MOVES — every move in Snarlwood, as data
// ============================================================
//
// A creature's four moves are names from this list (src/creatures/*.js), so two creatures that can both do a thing share it.
// To add a move, add an entry here. No other file changes, unless it needs a `kind` the game doesn't have yet.
// `node tools/check-data.mjs` says what is wrong with an entry; the same check runs in the tests.
//
//   name, says    what the player reads (one plain sentence)
//   el            earth | water | fire | air | plain
//   kind          how it reaches: lunge · bolt · burst · cone · zone · wave · leap · guard · mend
//   breath        what it costs, of 100
//   tell          seconds of warning before it lands (yours is quicker: FEEL.yourTell)
//   power         damage before strength, size and element
//   reach         metres: how far a lunge goes, a bolt flies, a burst or cone spreads, how far off a zone can be put
//   width         metres (lunge, wave, zone and leap: its radius) · arc: degrees (cone)
//   knock         how hard it shoves
//   speed         metres a second (lunge, bolt, wave)
//   count,spread  bolts at once, degrees between them
//   ticks, secs   how many times it hits, over how long (a leap: how long it is in the air)
//   after         seconds between a zone being laid and it going off
//   sets          { on: status, secs }        leaves this behind
//   cash          { on: status, times, says } lands this much harder on a creature already in that state
//   heavy         runs into a rock: the runner is dazed · low: goes under guards · pierce: doesn't stop at the first
//   icon          a 24×24 line drawing (SVG path)
// ============================================================

export const MOVES = {
    // ---- body: anyone with the build for it ------------------------------------------------------------
    pounce: { name: 'Pounce', el: 'plain', kind: 'lunge', breath: 22, tell: 0.55, power: 17, reach: 6, width: 0.9, speed: 15, knock: 4,
        cash: { on: 'rooted', times: 1.6, says: 'Pinned!' },
        says: 'Leap at a creature. It hits harder if roots are holding it.', icon: 'M4 17c2-7 6-10 11-10M15 7l-1-4m1 4 4-1M5 20h6M15 13l3 3 3-3' },
    ram: { name: 'Ram', el: 'plain', kind: 'lunge', breath: 30, tell: 0.8, power: 25, reach: 8.5, width: 1.1, speed: 14, knock: 10, heavy: true,
        cash: { on: 'dazed', times: 1.5, says: 'Bowled over!' },
        says: 'Put your head down and run. Miss into a rock and you see stars.', icon: 'M4 12h9M9 8l5 4-5 4M17 5c3 3 3 11 0 14' },
    tailsweep: { name: 'Tail Sweep', el: 'plain', kind: 'burst', breath: 24, tell: 0.5, power: 15, reach: 3, knock: 9,
        says: 'Spin and knock back everyone close to you.', icon: 'M12 12a4 4 0 1 0-4-4M12 12c5 0 8 3 8 7-4 2-9 1-11-2' },
    bristle: { name: 'Bristle', el: 'plain', kind: 'guard', breath: 18, tell: 0.05, power: 9, reach: 2, secs: 1.1, knock: 5,
        sets: { on: 'dazed', secs: 1.2 },
        says: 'Brace and prickle. Time it right and the attacker is dazed.', icon: 'M12 21c-5-2-7-5-7-10l7-3 7 3c0 5-2 8-7 10M8 5l1 2M12 3v3M16 5l-1 2' },
    longleap: { name: 'Long Leap', el: 'plain', kind: 'leap', breath: 30, tell: 0.5, power: 24, reach: 9, width: 2.3, secs: 0.55, knock: 8,
        cash: { on: 'rooted', times: 1.5, says: 'Flattened!' },
        says: 'Jump over everything and come down on whoever is there.', icon: 'M3 19c1-12 13-16 17-4M20 15l-5-1M20 15l1-5M4 21h16' },
    icebreaker: { name: 'Icebreaker', el: 'water', kind: 'lunge', breath: 32, tell: 0.75, power: 23, reach: 8, width: 1.2, speed: 14, knock: 9, heavy: true,
        cash: { on: 'chilled', times: 1.7, says: 'Shattered!' },
        says: 'A charge with a wall of ice in front. Cold creatures shatter.', icon: 'M3 12h8M12 5l6 3 2 6-5 6-5-3zM12 5l3 8 5 1M15 13l-5 4' },

    // ---- earth ---------------------------------------------------------------------------------------
    stonespit: { name: 'Stone Spit', el: 'earth', kind: 'bolt', breath: 20, tell: 0.55, power: 18, reach: 15, width: 0.45, speed: 17, count: 1, knock: 5,
        says: 'Spit a stone, straight and hard.', icon: 'M14 8l5 1 1 5-4 4-5-1-1-5zM3 13h4M4 17h3M4 9h3' },
    rootsnare: { name: 'Root Snare', el: 'earth', kind: 'zone', breath: 28, tell: 0.45, power: 10, reach: 11, width: 2.3, after: 0.5, ticks: 1, knock: 0,
        sets: { on: 'rooted', secs: 1.8 },
        says: 'Call up roots to hold whoever stands there.', icon: 'M4 20c3-1 3-8 6-8s2 6 5 6 2-9 5-10M10 12c0-4-2-5-4-6M15 18c0-6 1-9-1-13' },
    thistleshot: { name: 'Thistle Shot', el: 'earth', kind: 'bolt', breath: 24, tell: 0.5, power: 6.5, reach: 11, width: 0.35, speed: 18, count: 5, spread: 9, knock: 1,
        cash: { on: 'burning', times: 1.6, says: 'Up it goes!' },
        says: 'Fling five thistle heads in a fan. Dry ones love a fire.', icon: 'M5 19l5-5M12 12l3-6M12 12l6-3M12 12l6 2M12 12l2 6M12 12l-3-6' },
    quakestomp: { name: 'Quake Stomp', el: 'earth', kind: 'wave', breath: 34, tell: 0.75, power: 24, reach: 13, width: 1.6, speed: 13, knock: 7, pierce: true,
        sets: { on: 'dazed', secs: 0.5 },
        says: 'Stamp, and the ground splits in a line ahead.', icon: 'M8 3v7h6V3M4 14h14M6 18l3-3 2 4 3-5 2 4 3-3' },

    // ---- water ---------------------------------------------------------------------------------------
    gush: { name: 'Gush', el: 'water', kind: 'cone', breath: 26, tell: 0.4, power: 19, reach: 6.5, arc: 44, ticks: 4, secs: 0.55, knock: 5,
        sets: { on: 'soaked', secs: 6 },
        says: 'Blast a stream of water that soaks and shoves.', icon: 'M3 12c5-6 10-6 18-5M3 12c5 6 10 6 18 5M8 12h12' },
    mudslick: { name: 'Mudslick', el: 'water', kind: 'zone', breath: 24, tell: 0.4, power: 12, reach: 10, width: 2.8, after: 0.35, ticks: 4, secs: 3, knock: 0,
        sets: { on: 'soaked', secs: 3 },
        says: 'Leave a patch of mud that soaks whoever wades in.', icon: 'M3 16c0-3 4-4 9-4s9 1 9 4-4 4-9 4-9-1-9-4M8 8c0-2 2-4 2-4s2 2 2 4a2 2 0 0 1-4 0' },
    dewveil: { name: 'Dew Veil', el: 'water', kind: 'mend', breath: 38, tell: 0.5, power: 26, reach: 6, secs: 2.5, ticks: 5,
        says: 'A cool mist that mends you and the friends near you.', icon: 'M12 3s6 6 6 11a6 6 0 0 1-12 0c0-5 6-11 6-11M12 11v6M9 14h6' },
    bogwave: { name: 'Bog Wave', el: 'water', kind: 'wave', breath: 32, tell: 0.65, power: 19, reach: 12, width: 2.1, speed: 10, knock: 8, pierce: true,
        sets: { on: 'soaked', secs: 5 },
        says: 'Heave up a slow brown wave that carries them off.', icon: 'M2 17c4 0 4-9 9-9 4 0 6 3 6 5-2-1-4 0-4 2s2 3 9 3M3 21h18' },

    // ---- fire ----------------------------------------------------------------------------------------
    emberspit: { name: 'Ember Spit', el: 'fire', kind: 'bolt', breath: 22, tell: 0.45, power: 8, reach: 12, width: 0.4, speed: 15, count: 3, spread: 11, knock: 2,
        sets: { on: 'burning', secs: 3.5 },
        says: 'Three hot sparks in a fan. They set things alight.', icon: 'M5 12c3-1 4-4 4-4s3 3 1 6-5 1-5-2M14 6c2-1 3-3 3-3s2 3 0 5-3 0-3-2M15 17c2-1 3-3 3-3s2 3 0 5-3 0-3-2' },
    flarering: { name: 'Flare Ring', el: 'fire', kind: 'burst', breath: 32, tell: 0.7, power: 21, reach: 4.4, knock: 6,
        sets: { on: 'burning', secs: 3 },
        says: 'Burst into a ring of flame all round you.', icon: 'M12 8c1 2 3 3 3 5a3 3 0 0 1-6 0c0-2 2-3 3-5M12 2v2M3 12h2M19 12h2M5 5l2 2M19 5l-2 2M12 20v2' },
    sunlash: { name: 'Sun Lash', el: 'fire', kind: 'cone', breath: 26, tell: 0.45, power: 20, reach: 8.5, arc: 24, ticks: 3, secs: 0.4, knock: 3,
        cash: { on: 'rooted', times: 1.6, says: 'Caught in the glare!' },
        says: 'A long thin tongue of heat. Nobody held by roots can duck it.', icon: 'M3 12c6-4 12 4 18-1M3 12c6 4 12-2 16 3M6 5l1 2M12 4v2M18 5l-1 2' },
    cinderrain: { name: 'Cinder Rain', el: 'fire', kind: 'zone', breath: 32, tell: 0.5, power: 22, reach: 12, width: 2.9, after: 0.6, ticks: 4, secs: 1.6, knock: 0,
        sets: { on: 'burning', secs: 2.5 },
        says: 'Hot ash falls where you point, and goes on falling.', icon: 'M5 4l1 5M11 3l1 6M17 4l1 5M8 12l1 4M14 12l1 4M4 20c4-2 12-2 16 0' },

    // ---- air -----------------------------------------------------------------------------------------
    galedart: { name: 'Gale Dart', el: 'air', kind: 'lunge', breath: 24, tell: 0.4, power: 15, reach: 8, width: 1, speed: 24, knock: 3, pierce: true, safe: true,
        cash: { on: 'burning', times: 1.6, says: 'Fanned the flames!' },
        says: 'Dash straight through. Wind makes a fire on them roar.', icon: 'M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7' },
    whirl: { name: 'Whirl', el: 'air', kind: 'burst', breath: 28, tell: 0.55, power: 14, reach: 4, knock: -7, lift: 1,
        cash: { on: 'soaked', times: 1.7, says: 'Chilled to the bone!' },
        says: 'Spin up a wind that drags them in. It bites if they are wet.', icon: 'M5 5h14M7 9h10M9 13h7M11 17h4M12 21h1' },
    screech: { name: 'Screech', el: 'air', kind: 'cone', breath: 20, tell: 0.35, power: 8, reach: 7.5, arc: 60, ticks: 1, secs: 0.1, knock: 4, breaks: true,
        sets: { on: 'dazed', secs: 0.7 },
        says: 'A cry so sharp it stops an attack before it starts.', icon: 'M4 12h3l4-4v8l-4-4M14 9c1 2 1 4 0 6M17 6c3 4 3 8 0 12' },
    leafstorm: { name: 'Leafstorm', el: 'air', kind: 'zone', breath: 28, tell: 0.45, power: 20, reach: 10, width: 2.7, after: 0.4, ticks: 5, secs: 1.5, knock: -2,
        cash: { on: 'soaked', times: 1.5, says: 'Stuck all over!' },
        says: 'A ring of blown leaves that pulls in whoever it catches.', icon: 'M12 12a3 3 0 1 1 3 3c-5 2-9-1-9-5 0-4 4-7 8-6M18 6c2 1 3 3 3 5M7 19c2 1 5 2 8 1' },
    rimebreath: { name: 'Rime Breath', el: 'air', kind: 'cone', breath: 26, tell: 0.4, power: 16, reach: 6.5, arc: 46, ticks: 4, secs: 0.55, knock: 1,
        sets: { on: 'chilled', secs: 5 },
        says: 'Breathe out winter. Whoever it touches can hardly run.', icon: 'M4 12h4M12 4v16M5 8l14 8M19 8L5 16M12 7l-2-2M12 7l2-2M12 17l-2 2M12 17l2 2' },
};

/** The tap: every creature has one (its `strike`), free, three to a chain. */
export const STRIKES = {
    nip:   { name: 'Nip',   power: 6, reach: 1.5, arc: 100, step: 0.9 },
    butt:  { name: 'Butt',  power: 7, reach: 1.5, arc: 80,  step: 0.8 },
    swipe: { name: 'Swipe', power: 7, reach: 1.7, arc: 130, step: 0.7 },
    kick:  { name: 'Kick',  power: 6, reach: 1.7, arc: 90,  step: 1.1 },
};
export const KINDS = ['lunge', 'bolt', 'burst', 'cone', 'zone', 'wave', 'leap', 'guard', 'mend'];
