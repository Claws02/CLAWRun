# Design

## In one line
You are the creature. Not its trainer.

## The loop
Roam, meet someone, read them, fight, and when they're winded choose: leave them, or win them over. Friends run beside you, fight beside you, and after enough wins together teach you one of their moves. You grow, you change what you can do, and one day you wake Old Snarl. When it bows the year turns: new light, stronger creatures, the same friends.

## Fighting
- Real time. Tap to strike (three in rhythm; faster than the rhythm does nothing). Four moves on four swipes, paid for in breath, which comes back.
- Every wild creature warns first: a crouch, a glow, and the shape of the blow on the ground, filling. Getting out at the last moment is a **slip**: breath back, and your next move lands half as hard again.
- Moves set each other up. Soaked, then Whirl. Burning, then Gale Dart. Rooted, then Pounce. Dazed, then Ram. Friends look for these too.
- Elements are a ring a ten-year-old can work out: water puts out fire, fire eats air, air wears down earth, earth drinks water.
- The wood is part of it: charge past, and a heavy runner stuns itself on a rock. That is the way through Old Snarl.
- At most two go for anyone at once. Losing costs nothing but the walk.

## Winning someone over
By temper, always something you do, never a dice roll.
- **Proud**: hold its stare through the bluffs; when it bows, let go and bow back.
- **Shy**: back away softly, and stand still when it does.
- **Playful**: tag it three times.

## Ours alone
The spark was another kind of creature game; nothing in this one may come from it. No balls, capsules, cards or anything a creature goes into. No calling a creature out to fight. No trainers, gyms, badges, numbered index or evolving. No names, shapes, sounds, wording or lettering that recall a known creature or brand. New creatures get a web search on their name first.

Friends are always in the world beside you, which keeps the design well away from the patents on throwing or summoning a creature into battle. That is a design choice, not legal advice: before a paid release, have a lawyer look.

## Looks
Low sun, long shadows, a wood with depth and quiet ground to fight on. Creatures sculpted from data as one smooth body, coloured by hand-picked palettes. Screens are cut paper and ink. The lettering of the name is drawn for this game (`src/ui/wordmark.js`): letters grown out of root, and the two Os are eyes. No stock fonts for the name, ever.

## Growing it
| To add | Touch |
|---|---|
| A move of a known kind | one entry in `src/data/moves.js` |
| A creature | one file in `src/creatures/`, one line in its `index.js`, a home in `src/data/valley.js` |
| A place | `places`, `homes` in `src/data/valley.js`; a tree in `src/view/Wood.js` if it needs a new one |
| A temper | `src/data/tempers.js` and one method in `src/sim/trial.js` |
