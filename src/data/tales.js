// ============================================================
// TALES — what Nan Puddock will tell you at the den, a bit more each time you bring something home
// ============================================================
// One tale at the start, one for each old one woken, one when it's over. Lines under 120 letters, said one at a time (ui/Screens.js talk).
// ============================================================
export const TALES = [
    { name: 'The first hole', lines: ['I was here before the oak. I sat on the acorn. That\'s why it leans.', 'It was a cold wood then, and nobody stayed the night in it. Your great-grandmother did, because her foot hurt.', 'She dug one hole to get out of the wind. I said it was a bad spot. She said it had me in it, so it couldn\'t be.', 'That\'s the den. One hole, one sore foot, and nobody ever told to leave.', 'Your mother\'s gone to see what\'s keeping the spring. She\'ll want you to have eaten something.'] },
    { name: 'The first spring', lines: ['Smell that? She waited four months for one of those, your great-grandmother, with only bark to eat.', 'And when it came, Old Snarl came with it, right up to the hole, and roared the roof in.', 'She roared back. She was about as big as you. It was so surprised that it sat down. That\'s Fern Hollow, that is.', 'They did it every spring after. It was never a fight. It was how they said hello.'] },
    { name: 'The summer everybody came', lines: ['One summer the Mere dried to a puddle and the Ridge caught fire, and they all came here for the shade.', 'Burrls next to Kilnhorns. A Skirl asleep on a Brackjaw. Nobody had ever seen such a thing.', 'There was one rule, and they scratched it over the door: whoever you beat, you look after.', 'You\'ve been keeping that rule and nobody told you it was one. That\'s how I knew it would be you.'] },
    { name: 'The autumn it went quiet', lines: ['Dens empty out. It isn\'t anybody\'s fault. Somebody finds a drier hole. Somebody gets old.', 'By last autumn it was your mother, and you, and me. Then the leaves didn\'t fall, and she went to see why.', 'She said to let you sleep till she was back. So I did. I should have told you sooner. I\'m sorry, runt.', 'Those lights out on the pools, in a row. That\'s how you leave a trail for somebody small.'] },
    { name: 'Somebody in the snow', lines: ['Rime told me something, going by. There\'s one of your kind in Stillwood, curled up, with the snow on her.', 'She got all the way to the Lull, your mother did, by herself. She very nearly had it awake.', 'You can\'t carry a sleeper home. The only thing that wakes them is the year going round.', 'So. One more to wake.'] },
    { name: 'Somebody at the door', lines: ['She came in over the hill with half the Fen in her coat. Look round. She\'s by the oak.', 'I told her all of it. She said, the runt did? I said, mind who you\'re calling a runt.', 'There\'s a hole here for anybody who wants one now. It\'s getting loud. I\'ve missed loud.', 'Somebody will have to sit on the next acorn. My legs are tired. You think about it.'] },
];
/** How many of them there are to hear, for a save. */
export const tales = save => 1 + (save.old?.length || 0) + (save.lull ? 1 : 0);
// Your mother: asleep in Stillwood until the Lull is woken, and then home.
export const MOTHER = {
    asleep: { x: 11, z: -243, face: -0.7 }, home: { x: 5.4, z: 62.4, face: -2.4 },
    found: ['She\'s one of us. She\'s as big as I\'d ever get.', 'There\'s snow on her, and she\'s warm. She\'s only asleep.', 'She smells like the den.'],
    says: ['There you are. Look at the size of you.', 'I heard you from the other side of the hill. You still run like a dropped bag of acorns.', 'Go on. Go and play. I\'ll keep your place warm.'],
};
