# Snarlwood: working notes for whoever builds next

You are the creature. A real-time creature action game: roam one lasting world of four lands, beat others, win them over by how they are (never by luck), learn each other's moves, and follow a quest to wake the four old ones and start the year again. Phone first (iPhone 15 and up), also iPad and computer.

## Read first
| For | Read |
|---|---|
| Where things stand, what's next | `docs/STATUS.md` |
| What was done and how it was checked | `docs/LOG.md` (newest first) |
| Why the game is the way it is, and what it must never copy | `docs/DESIGN.md` |
| Adding a creature or a move | `docs/ADDING_CREATURES.md` |
| Adding a place, a land or a step of the quest | the heads of `src/data/lands.js` and `src/data/quest.js`, and `docs/DESIGN.md` |
| Quality floor, checks by hand | `GAME_BASELINE.md` |

## Map
- `src/data/`: every number and name (moves, elements, tempers, feel, the lands, the quest, Nan's tales, the guide, light and season colours, music). `check.js` says in plain sentences what is wrong with an entry.
- `src/creatures/`: one file per creature: numbers, moves, voice and body, all data.
- `src/sim/`: the whole game with no picture or sound. Fixed 1/60 s steps (`world.between` draws the moment between two); runs in Node. `world.js` is the way in; `events` is the only way out. `land.js` is the shape of the ground; `quest.js` keeps your place in the story and only listens to events.
- `src/view/`: the picture. `Stage.js` answers events. `sculpt.js` turns body data into one skinned mesh, `Critter.js` moves it, `Ground/Wood/Grass` dress the lands (Wood also has the wakestones, thorn gates and the oak at home), `Marks.js` draws what the quest leaves for you to find, `Fx.js` draws moves and warnings, `Camera.js` frames.
- `src/ui/`: `Input.js` (thumbs, keys), `Hud.js`, `Notices.js` (what is said, and when), `Screens.js`, `wordmark.js` (the hand-drawn lettering), `store.js` (the save), `settings.js`.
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
node qa/frames.mjs               # nothing is made, compiled or sent in bulk while you play
node qa/balance.mjs 10           # the fights are fair, the old ones too
node qa/journey.mjs burrl 5      # a test player plays the whole quest; a line for each step (unit runs two of these)
node qa/biz.mjs                  # sharing, switches, pages (needs jsdom: npm i --no-save jsdom)
node qa/play.mjs phone           # the real game (needs Playwright; CI runs phone, wide, tablet, computer, each in parts a b c, and phone a in WebKit)
```
Look at the pictures CI keeps (`shots-*`) before calling a visual change done. Try the game: `node qa/serve.mjs`, then http://localhost:8150.

## Rules
- The sim never imports from `view`, `ui`, `audio` or `engine`, and never reads the clock or `Math.random` (use `world.r`).
- A creature or a move is data. If adding one needs a code change, that is a new *kind* of move, and it goes in `sim/world.js` with a test.
- Nothing from other creature games: see DESIGN.md, "Ours alone".
- Helpers never appear from anywhere or go into anything: friends are always in the world, running beside you.
- Nothing is made in play: every mesh, material and target exists when the Stage is built, and `Renderer.prime` draws it once. No setting changes the size of the canvas or a texture while you play.
- Nothing is said in a fight: everything goes through `ui/Notices.js`.
- The quest can always be finished: nobody and nothing a step needs may be lost for good. A change to levels, homes or steps is checked with several `qa/journey.mjs` runs, not one.
- An old save always goes on: `mendSave` in `sim/world.js` takes any shape of the past, and `qa/unit.mjs` has one of each.
- Never reward fast tapping. Timing, reading a warning, and combining moves are what win.
- Player text in plain words, sentence case. Colour never says something alone.
- No secrets, no tracking. The game calls nobody: the only thing that may is the private player count (`src/biz/count.js`, off until it has a server). Storage only through `ui/store.js`, `ui/settings.js` and `src/biz`.
- `src/biz/` and `qa/biz/` are the same files in every CLAW game: change them in CLAWGames and copy. The address and the switches are in `src/site.js`; after changing it, `node qa/biz/stamp.mjs`.

## Every session
Work on one branch with one open pull request; Caleb merges. Before finishing: add an entry to the top of `docs/LOG.md`, refresh `docs/STATUS.md` (a hook checks).
