# Adding a creature

No engine code. Three steps, about 40 lines of data.

1. **Copy the nearest one** in `src/creatures/` to `yourname.js`. Search the web for the name first: it must not be a known character.
2. **Fill it in.** The top is the game (element, temper, `plan`, numbers, four moves from `src/data/moves.js`, voice). `body` is how it looks:
   - `coat`: named colours. `pattern`: how the dark colour lies on it.
   - `bones`: `name: [parent, x, y, z]` in metres, facing +z. A `*` at the end makes a left and a right.
   - `flesh`: `[bone, x, y, z, radius, x, y, z, radius, colour, blend]`: rounded lumps that melt into each other.
   - `hard`: horns, plates, leaves, claws. `eyes`: where, how big, which way.
   - Bones the way of moving uses: `quad` hips chest neck head jaw ear* tail1 tail2 fore* shin* hind* hock* · `hop` the same, on two legs · `wing` adds wing* hindwing*. A missing one simply doesn't move.
3. **Give it a line** in `src/creatures/index.js` and a home in `src/data/lands.js` (where, what levels, how many). `you: true` lets a player start as it.

Then:
```
node tools/check-data.mjs                               # says in plain words what's wrong
node tools/portrait.mjs /tmp/look.png yourname --turn   # what it looks like, with no browser
node qa/unit.mjs && node qa/balance.mjs 10              # it can be won over, and its fights are fair
```
Its face for the screens, its voice, its place in "who have I met" and its trial all come from the file.

# Adding a move

One entry in `src/data/moves.js`; the head of that file explains every field. `kind` is how it reaches (lunge, bolt, burst, cone, zone, wave, leap, guard, mend). Prefer a move that two creatures can share, and one that either leaves a state (`sets`) or makes the most of one (`cash`).

# Adding an old one

A creature file with `guardian: true` and a `fight`: `acts` is a list for each phase of `[move, how often, 'near' | 'far' | '', times in a row]`, `mood` the light while it's up, `tune` its music, `wakes` and `rages` what the screen says, `els` its element in each phase if that changes. Look at `src/creatures/oldrime.js`. Then `node qa/balance.mjs 10`: at its own level somebody with two friends should win more often than not, and two levels under it should be hard.
