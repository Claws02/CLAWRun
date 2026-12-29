// ============================================================
// QUEST — what you're after, and who asks: the whole story, as data
// ============================================================
// The year has stopped. Something called the Lull came in under the snow and breathed on the four old ones who turn it, and now each sleeps on
// a season in a land of its own. You are the runt of the den. Wake them, bring the seasons home to the oak, and then face the Lull.
//
// sim/quest.js plays this. A chapter opens with a talk and goes through its steps; one is always the thing to do now.
//   say    the line at the top of the screen, an order in plain words · level: where you should be when it's done (you are never left behind it)
//   kind   beat  { n, who?, at }           beat that many (of `who`)
//          join  { n, land?, at }          win over that many (who live in `land`)
//          learn {}                        be taught a move by a friend
//          reach { at, r }                 get there
//          stone { id }                    wake a wakestone (beating whoever the Lull has standing by it first)
//          track { points, guard }         follow a trail, a mark at a time, to who made it
//          gather { points }               go to every one of these, in any order
//          talk  { with }                  go and speak to them
//          hold  { at, waves }             stand your ground through these: [[kind, level], …]
//          old   { kind }                  the land's old one, or the Lull
//   note   one more line, for a moment, when the step begins · talk: { who, name?, lines } said when it is done
// Lines are said by a creature: `who` is its kind (src/creatures/), and its face is shown. Keep each under 120 letters.
// ============================================================
export const QUEST = [
    { id: 'wake', name: 'The year that stopped', land: 'valley',
        talk: { who: 'nan', lines: ['There you are, runt. You slept through the thaw. So did everyone.', 'It should be summer by now. But the year has stopped, and the old oak over your head has no leaves.', 'Something came in under the snow. We call it the Lull. Whatever it breathes on goes quiet.', 'Four old ones turn the year, and it has put all four to sleep. Somebody has to go and wake them.', 'It will be watching for somebody big. It won\'t be watching for you. Start small: beat somebody here in the Hollow.'] },
        steps: [
            { id: 'first', kind: 'beat', n: 1, at: { x: -12, z: 42 }, say: 'Beat a creature in Fern Hollow', level: 2 },
            { id: 'friend', kind: 'join', n: 1, at: { x: 17, z: 46 }, say: 'Win a creature over', note: 'Beat one, then walk up to it while it\'s winded.', level: 3,
                talk: { who: 'nan', lines: ['A friend already. Good. Nobody turns a year alone.', 'There\'s a wakestone on Skirl Downs. Wake it, and you\'ll always have somewhere to get back to.', 'The Lull will have left somebody standing by it. Be kind. They\'re only asleep.'] } },
            { id: 'downs', kind: 'stone', stone: 'downs', say: 'Wake the stone on Skirl Downs', level: 4 },
            { id: 'mere', kind: 'stone', stone: 'mere', say: 'Wake the stone at Mirror Mere', level: 5 },
            { id: 'learn', kind: 'learn', say: 'Learn a move from a friend', note: 'Win fights side by side. When a friend can teach you, open your pack.', at: { x: -36, z: -14 }, level: 6 },
            { id: 'ridge', kind: 'stone', stone: 'ridge', say: 'Wake the stone on Kiln Ridge', level: 7 },
            { id: 'snarl', kind: 'stone', stone: 'snarl', say: 'Find the stone in the Snarlwood', note: 'Brackjaws hunt here in pairs.', level: 9 },
            { id: 'old', kind: 'old', old: 'oldsnarl', say: 'Wake Old Snarl', note: 'Its charge can\'t turn. Stand by a stone and step aside.', level: 10,
                talk: { who: 'oldsnarl', lines: ['Hm. A runt. I was having such a long grey dream.', 'Spring goes home with you. Look up at the oak when you pass it.', 'Take a second wind from me. Once in a fight, when you fall, you\'ll get back up.', 'My sister Swelter has the summer, past Kiln Ridge. The thorns there will let you by now.'] } },
        ] },
    { id: 'noon', name: 'The long noon', land: 'noon',
        steps: [
            { id: 'gate', kind: 'reach', at: { x: 138, z: 0 }, r: 12, say: 'Go through the thorn gate past Kiln Ridge', level: 10 },
            { id: 'stair', kind: 'stone', stone: 'stair', say: 'Wake the stone on the Dry Stair', level: 11 },
            { id: 'pip', kind: 'track', say: 'Follow the small tracks', note: 'Something little went this way, and didn\'t come back.', points: [{ x: 176, z: 20 }, { x: 192, z: 34 }, { x: 206, z: 48 }, { x: 222, z: 36 }], guard: { kind: 'thornlope', name: 'Pip', level: 11, size: 0.62 }, level: 12,
                talk: { who: 'thornlope', name: 'Pip', lines: ['I was putting my feet in my mother\'s feet. Then I was so tired.', 'It\'s always noon now. Nobody can sleep, and nobody can wake up either.', 'The steam springs have a stone. The bird by it used to be nice.'] } },
            { id: 'springs', kind: 'stone', stone: 'springs', say: 'Wake the stone at Blister Springs', level: 13 },
            { id: 'local', kind: 'join', n: 1, land: 'noon', at: { x: 208, z: -38 }, say: 'Win over somebody who lives in the heat', note: 'Thornlopes and Ashrills know moves nobody in the valley does.', level: 14 },
            { id: 'stacks', kind: 'stone', stone: 'stacks', say: 'Wake the stone in the Stacks', level: 15 },
            { id: 'old', kind: 'old', old: 'oldswelter', say: 'Wake Old Swelter', note: 'Fire. Water moves bite, and wet ground is safe ground.', level: 16,
                talk: { who: 'oldswelter', lines: ['Ohh. My back. How long have I had the sun on?', 'Take the summer home before I roll over on it again.', 'And take a quick breath from me. You\'ll need it where you\'re going.', 'Mizzle has the autumn, out west past the Mere. Mind your feet. Then mind them again.'] } },
        ] },
    { id: 'fen', name: 'The last light', land: 'fen',
        steps: [
            { id: 'gate', kind: 'reach', at: { x: -138, z: 14 }, r: 12, say: 'Go through the thorn gate past Mirror Mere', level: 16 },
            { id: 'sill', kind: 'stone', stone: 'sill', say: 'Wake the stone on Amber Sill', level: 17 },
            { id: 'lights', kind: 'gather', say: 'Gather the last lights from the pools', note: 'The sun left them here. They\'ll come to you.', points: [{ x: -182, z: 26 }, { x: -174, z: 50 }, { x: -200, z: 40 }, { x: -222, z: 50 }, { x: -226, z: 28 }], level: 18,
                talk: { who: 'mirrack', name: 'A Mirrack', lines: ['You\'ve got the last of the light all over you.', 'Take it to the Lantern Caps. They\'ve been dark since the evening got stuck.'] } },
            { id: 'caps', kind: 'stone', stone: 'caps', say: 'Wake the stone at Lantern Caps', level: 19 },
            { id: 'wade', kind: 'beat', n: 2, who: 'mirrack', at: { x: -240, z: -40 }, say: 'Beat two Mirracks in the Drowned Wood', level: 20 },
            { id: 'drowned', kind: 'stone', stone: 'drowned', say: 'Wake the stone in the Drowned Wood', level: 21 },
            { id: 'old', kind: 'old', old: 'oldmizzle', say: 'Wake Old Mizzle', note: 'Its waves are slow and wide. Go through the gaps, not away.', level: 22,
                talk: { who: 'oldmizzle', lines: ['Mm? Is it raining? It ought to be raining.', 'There. Autumn. It\'s heavier than it looks. Carry it in both cheeks.', 'I\'ll teach you a long slip. Dodge late, and you\'ll be gone before they know it.', 'Rime has the winter, north behind Old Snarl. Rime won\'t be glad to see you. Rime is never glad.'] } },
        ] },
    { id: 'rime', name: 'The white morning', land: 'rime',
        steps: [
            { id: 'gate', kind: 'reach', at: { x: 0, z: -140 }, r: 12, say: 'Go through the thorn gate behind Old Snarl\'s ring', level: 22 },
            { id: 'hem', kind: 'stone', stone: 'hem', say: 'Wake the stone on the White Hem', level: 23 },
            { id: 'teeth', kind: 'hold', stone: 'teeth', at: { x: 40, z: -194 }, say: 'Stand by the stone in the Teeth while it wakes', note: 'It\'s slow with the cold, and they\'ll come for you.', waves: [[['shiverel', 21], ['shiverel', 21]], [['brackjaw', 22], ['skirl', 22]], [['hoarback', 23], ['shiverel', 22]]], level: 25 },
            { id: 'prints', kind: 'track', say: 'Follow the big tracks', note: 'Each one is as long as you are.', points: [{ x: 14, z: -206 }, { x: -12, z: -202 }, { x: -34, z: -198 }, { x: -46, z: -222 }, { x: -22, z: -234 }], level: 26,
                talk: { who: 'nan', name: 'You', self: 1, lines: ['The tracks stop here, in the middle of the snow.', 'Whatever made them jumped. North, by the look of it, and a very long way.'] } },
            { id: 'still', kind: 'stone', stone: 'still', say: 'Wake the stone in Stillwood', level: 27 },
            { id: 'old', kind: 'old', old: 'oldrime', say: 'Wake Old Rime', note: 'It comes down where you were. Don\'t be there.', level: 28,
                talk: { who: 'oldrime', lines: ['You woke me. Nobody has ever caught me to wake me.', 'Fine. Winter, then. All four are out of my kind\'s hands and in your small mouth.', 'Call louder. I\'ve put some weather in your voice.', 'It will have noticed you now. It\'s going to the oak. You had better be there first.'] } },
        ] },
    { id: 'lull', name: 'The Lull', land: 'valley', mood: 'lull',
        steps: [
            { id: 'home', kind: 'talk', with: 'nan', say: 'Get home to the oak', note: 'Open the map and travel to the den.', level: 28,
                talk: { who: 'nan', lines: ['You did it. All four. Look at it up there, runt. I\'d given up on seeing that.', 'And there\'s the quiet, coming over the hill. It wants them back.', 'It isn\'t wicked. It\'s only tired, and it wants everybody tired with it. That\'s worse.', 'They\'ll come at the den first. Stand with me.'] } },
            { id: 'den', kind: 'hold', at: { x: 0, z: 56 }, say: 'Keep them from the oak', waves: [[['brackjaw', 26], ['wickwing', 26]], [['ashrill', 27], ['thornlope', 27]], [['mirrack', 28], ['hoarback', 28]]], level: 30 },
            { id: 'last', kind: 'old', old: 'lull', say: 'Face the Lull on Skirl Downs', note: 'It has borrowed every season. Watch what colour it glows.', level: 31,
                talk: { who: 'lull', lines: ['Oh.', 'I only wanted it to stay still for a while. Everything goes by so fast.', 'You could wake me too, sometimes. If you wouldn\'t mind.'] } },
        ],
        after: { who: 'nan', lines: ['Listen. That\'s the wind. I\'d forgotten it did that.', 'The year\'s going round again, and you did that, with your ridiculous small feet.', 'There\'s somebody by the oak who\'d like a word. Then go and run about in it. The old ones will always want a rematch.'] } },
];
export const FREE = { say: 'Run where you like', note: 'The old ones are up for a rematch, and the year turns each time one bows.' };
