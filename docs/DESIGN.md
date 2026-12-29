# Design

## In one line
You are the creature. Not its trainer.

## The loop
Roam, meet someone, read them, fight, and when they're winded choose: leave them, or win them over. Friends run beside you, fight beside you, and after enough wins together teach you one of their moves. You grow, you change what you can do, and the line at the top of the screen always says what to do next.

## The story
The year has stopped. The Lull, a great grey sleeper in a coat of dandelion clocks, came in under the snow and put the four old ones who turn it to sleep, each on a season in a land of its own. You are the runt of the den; it was watching for somebody big. Nan Puddock, the oldest toad in the wood, sends you. Wake them, bring the seasons home, and the bare oak over the den comes into leaf a quarter at a time. Then the Lull comes for the oak. It isn't wicked. It's tired.

| Chapter | Land | Levels | Old one | What it leaves you |
|---|---|---|---|---|
| 1. The year that stopped | The valley | 1 to 10 | Old Snarl, the spring | Second wind: once a fight, you get back up |
| 2. The long noon | The Long Noon, east | 9 to 16 | Old Swelter, the summer | Quick breath |
| 3. The last light | Lastlight Fen, west | 15 to 22 | Old Mizzle, the autumn | Long slip |
| 4. The white morning | Rimefell, north | 21 to 28 | Old Rime, the winter | Loud call |
| 5. The Lull | home | 28 to 31 | the Lull, which borrows every season | the year goes round |

After that the old ones are up for rematches, everybody in the world keeps up with your level, and each rematch turns the valley's season.

**The den's own story** is Nan's to tell, a tale at a time: one to begin with, one for each old one woken, one at the end (`src/data/tales.js`). It explains why the den takes in whoever you beat, and who went to look for the spring before you did. The den shows it too: friends resting, something on the doorstep from each season, somebody by the oak.

## Knowing what to do
- Show, then say: a thumb on the screen does the thing until you do it. Every other tip waits for the first time it matters, says one thing, and never comes twice.
- The Guide (`src/data/guide.js`, `src/ui/Guide.js`) is always one press away, draws its tables from the game's own data so it can't go out of date, and counts everything there is to find.
- Anything worth having is worth a moment: a level, a friend, a move and a gift each get the banner. Still when movement is turned down.
- Nothing is said in a fight. It waits until it's over, and what's no longer worth saying by then isn't said. Over somebody's head a number or a word may float; that is part of the fight.
- What is said takes no room of its own: a slip where the quest line stands, a heading and two short lines at most. One thing at a time.
- Your thumb decides where the stick is. It never moves by itself.

## The climb
- Each step of the quest says the level you should be when it's done, and tops you up to it: nobody is ever sent back to grind, and nobody can run far ahead (creatures below you soon teach you nothing).
- A new thing to learn arrives about every step: a friend, a stone, a taught move, creatures in pairs, tracks, standing your ground, colder and hotter elements.
- Friends catch up fast when they are behind, and those resting still grow.
- Wakestones mend you, are where you wake if you fall, and can be travelled to. Each time an old one beats you, the next try is a little gentler. Losing costs nothing but the walk.
- Heartberries, three to a land, are hidden and make you tougher for good.

## Fighting
- Real time. Tap to strike (three in rhythm; faster than the rhythm does nothing). Four moves on four swipes, paid for in breath, which comes back.
- Every wild creature warns first: a crouch, a glow, and the shape of the blow on the ground, filling. Getting out at the last moment is a **slip**: breath back, and your next move lands half as hard again.
- Moves set each other up. Soaked, then Whirl. Burning, then Gale Dart. Rooted, then Pounce or Sun Lash. Dazed, then Ram. Chilled, then Icebreaker. Friends look for these too.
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
Low sun, long shadows, a wood with depth and quiet ground to fight on. Each land has its own light, ground, trees and tune, and never changes; only the valley turns with the year. Creatures sculpted from data as one smooth body, coloured by hand-picked palettes. Screens are cut paper and ink. The lettering of the name is drawn for this game (`src/ui/wordmark.js`): letters grown out of root, and the two Os are eyes. No stock fonts for the name, ever.

## Growing it
| To add | Touch |
|---|---|
| A move of a known kind | one entry in `src/data/moves.js` |
| A creature | one file in `src/creatures/`, one line in its `index.js`, a home in `src/data/lands.js` |
| A place | `places`, `homes`, `stones` in `src/data/lands.js`; a tree in `src/view/Wood.js` and a ground colour in `Ground.js` if it needs a new one |
| A step of the quest | one line in `src/data/quest.js` (ten kinds of step to choose from) |
| A land | a block in `src/data/lands.js` with a way to it, a light in `src/data/moods.js`, its old one, a tune, a chapter |
| How an old one fights | `fight` in its creature file: what it does in each phase, how often, near or far |
| A temper | `src/data/tempers.js` and one method in `src/sim/trial.js` |
