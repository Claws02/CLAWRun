# Log (newest first)

## 2026-12-31 · Player counts switched on (`claude/business-counting`)

- **Asked:** Caleb said yes to the counting server.
- **Did:** `counts:` in `src/site.js` holds its address, and the privacy page and the page's security policy follows (`qa/biz/stamp.mjs`). What's sent is in `src/biz/count.js`: at most two short messages a visit, no names, ids or cookies. A count that fails never reaches the game.
- **Verified:** `qa/biz.mjs`, `qa/biz/shared.mjs`; a real test count from this game's own code to the real server (`qa/livecount.js` in CLAWGames).
- **Left:** nothing. To stop counting: `on.counts: false` in `src/site.js`.

## 2026-12-31 · Ready for the business side (`claude/business-ready`)

- **Asked:** ready for a traffic spike, easy to share, measurable. No new gameplay.
- **Did:** `src/site.js` (the address and the switches), `src/ui/Biz.js`. Share on the year, the ending and the pack: a picture made on the device from what you were looking at. Link preview from the real game (`scripts/share-picture.mjs`). `privacy.html`, linked under Settings, and `terms.html` (DRAFT, not linked). The page's security policy still lets it call nobody but itself; `qa/biz/stamp.mjs` opens it for the counting server only when there is one.
- **Verified:** `qa/biz.mjs` (new: the real game in Node with a graphics card that draws nothing), unit, frames, balance, journey as before; first download 420.8 KB before, 424.8 KB after.
- **Not verified:** a real phone, a real link preview in Messages.
- **Left:** a name check on Snarlwood before publicity (`docs/DESIGN.md`).

## 2026-12-29: smoother on a phone
**Asked** (after playing on an iPhone): the notes take up far too much of the screen and shouldn't come up in a fight; the joystick must not move while you walk, it should be wherever you press and stay there; it glitches sometimes when walking or when a fight starts, so make it run its best on an iPhone.
**Measured, before changing anything:** the real game code on a graphics card that only counts (`qa/fakegl.mjs`, iPhone 15 size), and models of a phone's clock. No real phone was used.

| Cause | Before | Now |
|---|---|---|
| Uneven steps: the world moves 60 times a second in its own time, and each picture showed whole steps of it | with a clock in whole milliseconds, a third of the pictures of a walk showed no movement and a third showed double (120 Hz: half showed none; slowed down after a blow: 7 of 10) | every picture shows the right part of a step; under 1% uneven (`engine/Beat.js`, `World.between`) |
| The canvas, ten textures and sometimes the shadows made anew each time the picture's sharpness changed | modelled on three phones: 37 to 82 times in five minutes, most of them in fights | never: one fixed target, more or less of it drawn on (`engine/Post.js`) |
| Shaders finished and shapes taken in the first time they were drawn | 5 to 6 shaders in the first seconds of a fight; one shape of 1 MB, 3.8 MB in all, on a short walk | none after loading (`Renderer.prime`) |
| Grass worked out and sent again as you ran | 288 KB on about a fifth of the frames of a walk; all of it drawn, seen or not | at most about 40 KB, one square a frame, and only what's in view: 515k triangles a frame became about 370k (`view/Grass.js`) |
| The camera leapt in front of every trunk you ran past | from 8.6 m to 2.6 m in a tenth of a second (75 m a second) | it waits to see if the trunk stays in the way, then comes in gently: 7 m a second at most (`view/Camera.js`) |
| The music's instruments made on the game's own thread, where a page isn't allowed another | up to 65 ms in one frame on the build machine, 51 times, as you walked into a new place | in slices of 1 to 2.5 ms (`Score._bake`) |

**Done as well:** leaves between the camera and you thin out, so no branch fills the picture as you run under it; shadows move by whole dots, so their edges don't crawl as you walk; they are never drawn less than every other frame; no better picture is tried in the middle of a fight; the save isn't written on the clock in a fight; things on the screen that move every frame have a layer of their own; an ordinary tap that lands no longer stops the world for two pictures (moves still do, a little).
**Joystick:** its middle is where you press until you let go, and it isn't on the screen otherwise. **Notes:** one small slip in the place of the quest line, a heading and two short lines at most, one at a time, from one queue (`ui/Notices.js`) that says nothing while anybody is after you or for a second afterwards. Fighting is taught on the way to the first fight, not in it. In a fight the quest line steps back too. The banner is about half the size.
**Checked:** new: `qa/frames.mjs` (fails if any frame of play makes something), and in `qa/unit.mjs` the evenness of a walk on four kinds of screen, the queue, the length of every tip, and the stick. In a browser: the stick with real touches, nothing coming up in a fight, how much of the screen a note and a banner take. CI also plays the phone's first part in WebKit, the engine iPhones have.
**For whoever builds next:** add a new kind of mesh or material to the scene when the Stage is built, not when it's first needed, or `qa/frames.mjs` fails. Anything to be said goes through `hud.tell`, `hud.hint` or `hud.banner`, never straight on the screen.
**Left:** only a real iPhone can say whether it holds 60 pictures a second and stays cool.

## 2026-12-29: the year that stopped
**Asked:** keep going, a smooth climb, a world with you on a quest; then "make sure there is an animation for leveling up and such", a story for the den, and that players know how to do things and what is offered.
**Done:** three new lands, six creatures, four old ones and the Lull; the quest and its talks; wakestones, gates, berries, the map; growing with a burst and a banner; Nan's six tales, a den that fills up; the thumb coach, first-time tips and the Guide.
**Checked:** `qa/unit.mjs`, `qa/balance.mjs`, thirteen whole quests by the test player in `qa/journey.mjs` (all finished, 22 to 50 of its minutes), `qa/play.mjs` at four sizes with the pictures looked at. That turned up a guard who could stop short of its stone and block the quest, talks lost when two came together, and an old one's health bar lying over yours on a sideways phone; all fixed.
**For whoever builds next:** a step of the quest must never depend on somebody who can wander off; run several journeys, not one, after changing levels or homes.
**Left:** the list in `docs/STATUS.md`.

## 2026-12-28: first playable version
**Asked:** ELEMENTAL mixed with a creature game, where you are the creature, can win others over to your side, share moves, and the game is easy to grow. Name picked: Snarlwood.
**Done:** the whole first valley (see `docs/STATUS.md`). The renderer, lights, particles and instruments came over from ELEMENTAL; everything else is new.
**Checked:** `qa/unit.mjs`, `qa/balance.mjs`, and `qa/play.mjs` in a real browser at four sizes in CI, pictures looked at by eye. That turned up friends who couldn't be seen after being called back, scorch marks cut off by the land, and notes lying over the guardian's health; all fixed, each with a check where one was possible. Building the creatures' bodies went from 5.6 s to 1.2 s on the build machine.
**For whoever builds next:** if you can read a CI run's log but not download its files, set `SHOTS_IN_LOG=1` for `qa/play.mjs` and the pictures are printed there as text.
**Left:** a real phone; the list in `docs/STATUS.md`.
