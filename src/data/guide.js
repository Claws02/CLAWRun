// ============================================================
// GUIDE — how everything works, in the fewest plain words (the Guide in the game, and what Nan can explain)
// ============================================================
//   icon · name · says, or touch and keys where thumbs and a keyboard differ · show: a picture made from the data ('ring' | 'pairs' | 'tempers' | 'gifts')
// ============================================================
export const GUIDE = [
    { id: 'move', icon: 'thumb', name: 'Getting about', touch: 'Left thumb: put it down anywhere and push. A slow drag with the right thumb looks round.', keys: 'W A S D to run, Shift to go softly. Hold the right mouse button to look round.' },
    { id: 'goal', icon: 'way', name: 'Where to go', says: 'The line at the top is what to do next, and the arrow points to it. Press the line for the map.' },
    { id: 'strike', icon: 'claw', name: 'Striking', touch: 'Tap with the right thumb, in rhythm. The third in a row hits hardest, and each one gives back a little breath.', keys: 'Click or J, in rhythm. The third in a row hits hardest, and each one gives back a little breath.' },
    { id: 'moves', icon: 'swipe', name: 'Your four moves', touch: 'Swipe the right thumb up, right, down or left. Moves cost breath (the green bar), and breath comes back by itself.', keys: 'The arrow keys. Moves cost breath (the green bar), and breath comes back by itself.' },
    { id: 'dodge', icon: 'dodge', name: 'Getting out of the way', touch: 'Everyone warns first: the ground fills in the shape of the blow. Flick the left thumb out of it. Late is best: you get breath back, and your next move hits half as hard again.', keys: 'Everyone warns first: the ground fills in the shape of the blow. Press Space to get out of it. Late is best: you get breath back, and your next move hits half as hard again.' },
    { id: 'elements', icon: 'fire', name: 'What beats what', says: 'Water puts out fire, fire eats air, air wears down earth, and earth drinks water.', show: 'ring' },
    { id: 'pairs', icon: 'star', name: 'Moves that go together', says: 'Some moves leave a creature soaked, burning, rooted, chilled or dazed. Others hit much harder on one that already is.', show: 'pairs' },
    { id: 'win', icon: 'heart', name: 'Winning somebody over', says: 'Beat a creature, go up to it while it\'s winded, and press the button. What it wants depends on how it is.', show: 'tempers' },
    { id: 'pack', icon: 'cry', name: 'Your pack', touch: 'Two friends run with you. Fighting beside them fills the call, and then everybody goes at once. The rest wait at the den: swap them in your pack.', keys: 'Two friends run with you. Fighting beside them fills the call, and then Q sends everybody at once. The rest wait at the den: swap them in your pack.' },
    { id: 'learn', icon: 'earth', name: 'Learning moves', says: 'Win 2, 6 and 12 fights beside a friend and it will teach you one of its moves each time. A ! on its face means it\'s ready.' },
    { id: 'grow', icon: 'oak', name: 'Growing', says: 'Every win and every step of the quest helps you grow (the amber bar). A new level makes you healthier, stronger, tougher and a little bigger.' },
    { id: 'stones', icon: 'stone', name: 'Wakestones', says: 'Beat whoever stands by one and it wakes. It mends you, you wake there if you fall, and you can travel to it from the map.' },
    { id: 'berries', icon: 'heart', name: 'Heartberries', says: 'Three are hidden in every land, away from the paths. Each one makes you tougher for good.' },
    { id: 'old', icon: 'air', name: 'The old ones', says: 'One sleeps in a ring of stones in each land. Wake it by beating it: its season goes home to the oak, the next land opens, and it leaves you something.', show: 'gifts' },
    { id: 'den', icon: 'oak', name: 'The den', says: 'Home. Friends who aren\'t running with you rest here, the oak shows which seasons are back, and Nan has a new tale each time you bring one home.' },
    { id: 'fall', icon: 'left', name: 'If you fall', says: 'You wake at your last stone, or in the den, and lose nothing. An old one is a little gentler each time it beats you.' },
    { id: 'after', icon: 'way', name: 'After the quest', says: 'The old ones will want a rematch, everybody in the world keeps up with your level, and every rematch turns the valley to its next season.' },
];
