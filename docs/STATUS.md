# Status

**2026-12-31.** Ready for the business side, on `claude/business-ready`: one address setting (`src/site.js`), a link preview, Share on the turning year, the ending and your pack, private player counts, a world that can move house, a privacy page and draft terms. Payments, ads and the save hand-off ship off; players are counted since `claude/business-counting` (Dec 31) put the counting server's address in `src/site.js`; the server and its private numbers page live in CLAWGames, `cloudflare/count-worker`. No Host Pass: there are no rooms here. The shared code (`src/biz`, `qa/biz`) is CLAWGames' word for word, so change it there. Going live and traffic: `docs/GO_LIVE.md` and `SPIKE_RUNBOOK.md` in CLAWGames.

**2026-12-29.** Round three, "smoother on a phone", on `claude/smoother-on-a-phone` (PR 3). Rounds one and two are merged.

## What's in it
- A quest from the first morning to the end: 31 steps in five chapters, told by Nan Puddock and the old ones, with a line on screen for what's next, an arrow to it and a map you can travel from.
- Four lands (the valley, the Long Noon, Lastlight Fen, Rimefell), each with its own ground, light, trees, tune, creatures and old one. Thorn gates open as you go.
- Twelve creatures to win over, five old ones, 23 moves, 13 wakestones, 12 hidden heartberries.
- Levels climb with the quest: each step tops you up to where it expects you, and four gifts from the old ones change how you fight.
- Growing is something to see: light and leaves wind up round you, you burst out a size bigger, and a banner says what you got. The same banner marks a new friend, a learned move and an old one's gift.
- The den: Nan tells it in six tales, one more each time something is brought home. Friends who aren't running with you rest there, each old one leaves something on the doorstep, and somebody comes home at the end.
- Teaching: a thumb shows how to walk, strike, dodge and swipe on the way to your first fight; tips are one small slip, one at a time, and never in a fight; the Guide (title, pause, pack, Nan) explains everything and counts what there still is to do.
- Title, choosing, pack, moves, map, guide, settings, pause, the turning of the year, the ending and what comes after. Old saves go on.
- Made to run evenly on a phone: nothing is made or loaded while you play, and every picture shows the world where it is at that moment (`docs/LOG.md` has the measurements).
- Touch, keyboard and mouse. The stick is where you press, and stays there. Phone upright and sideways, iPad, computer.

## Not yet
- Measured on a real phone: smoothness and heat above all (the rows marked "to do" in `GAME_BASELINE.md`).
- iPhone app shell (Capacitor), gamepad, cloud saves, languages.

## Next, in the order I'd do them
1. Caleb plays on the iPhone again: are the walk and the start of a fight smooth now, are the notes small enough, does the phone stay cool?
   If it still slows down: far-off creatures are drawn with as many triangles as near ones, and simpler ones for those would be the next saving.
2. Tune from that.
3. Things to do between fights: nests, tracks to follow, a rare creature that comes out only in one season.
4. A den you can change: pick what stands on the doorstep, give friends jobs.
5. iPhone app shell, the way ELEMENTAL has it.
6. Before selling it: a trademark search on the name and a lawyer's look at the design (`docs/DESIGN.md`, "Ours alone").
