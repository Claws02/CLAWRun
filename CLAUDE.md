# Snarlwood: working notes for whoever builds next

You are the creature. A real-time creature action game: roam one lasting valley, beat others, win them over by how they are (never by luck), learn each other's moves, wake the guardian. Phone first (iPhone 15 and up), also iPad and computer.

## Read first
| For | Read |
|---|---|
| Where things stand, what's next | `docs/STATUS.md` |
| What was done and how it was checked | `docs/LOG.md` (newest first) |
| Why the game is the way it is, and what it must never copy | `docs/DESIGN.md` |
| Adding a creature or a move | `docs/ADDING_CREATURES.md` |
| Quality floor, checks by hand | `GAME_BASELINE.md` |

## Map
- `src/data/`: every number and name (moves, elements, tempers, feel, the valley, light and season colours, music). `check.js` says in plain sentences what is wrong with an entry.
- `src/creatures/`: one file per creature: numbers, moves, voice and body, all data.
- `src/sim/`: the whole game with no picture or sound. Fixed 1/60 s steps; runs in Node. `world.js` is the way in; `events` is the only way out.
- `src/view/`: the picture. `Stage.js` answers events. `sculpt.js` turns body data into one skinned mesh, `Critter.js` moves it, `Ground/Wood/Grass` dress the land, `Fx.js` draws moves and warnings, `Camera.js` frames.
- `src/ui/`: `Input.js` (thumbs, keys), `Hud.js`, `Screens.js`, `wordmark.js` (the hand-drawn lettering), `store.js` (the save), `settings.js`.
- `src/audio/`: every sound made on the spot, and the band that plays `data/music.js`.
- `src/engine/`: renderer, finishing passes, lights, frame-rate keeper, mesh kit. Came from ELEMENTAL; keep it free of game rules.
- `src/main.js`: states, the loop, saving, what happens when something breaks.
- `gallery.html`: creatures on a plinth, for building. `tools/portrait.mjs` draws them with no graphics chip at all.
- `vendor/`: three.js r186. No build step, no packages.

## Verify (all must pass before a push)
```
bash qa/parsecheck.sh src        # every file parses as a module
node tools/check-data.mjs        # every creature and move is whole
node qa/unit.mjs                 # the rules
node qa/balance.mjs 10           # the fights are fair
node qa/play.mjs phone           # the real game (needs Playwright; CI runs phone, wide, tablet, computer)
```
Look at the pictures CI keeps (`shots-*`) before calling a visual change done. Try the game: `node qa/serve.mjs`, then http://localhost:8150.

## Rules
- The sim never imports from `view`, `ui`, `audio` or `engine`, and never reads the clock or `Math.random` (use `world.r`).
- A creature or a move is data. If adding one needs a code change, that is a new *kind* of move, and it goes in `sim/world.js` with a test.
- Nothing from other creature games: see DESIGN.md, "Ours alone".
- Helpers never appear from anywhere or go into anything: friends are always in the world, running beside you.
- Never reward fast tapping. Timing, reading a warning, and combining moves are what win.
- Player text in plain words, sentence case. Colour never says something alone.
- No secrets, no tracking, no network. Storage only through `ui/store.js` and `ui/settings.js`.

## Every session
Work on one branch with one open pull request; Caleb merges. Before finishing: add an entry to the top of `docs/LOG.md`, refresh `docs/STATUS.md` (a hook checks).
