# Log (newest first)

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
