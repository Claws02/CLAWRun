# Log (newest first)

## 2026-12-28: first playable version
**Asked:** ELEMENTAL mixed with a creature game, where you are the creature, can win others over to your side, share moves, and the game is easy to grow. Name picked: Snarlwood.
**Done:** the whole first valley (see `docs/STATUS.md`). The renderer, lights, particles and instruments came over from ELEMENTAL; everything else is new.
**Checked:** `qa/unit.mjs`, `qa/balance.mjs`, and `qa/play.mjs` in a real browser at four sizes in CI, pictures looked at by eye. That turned up friends who couldn't be seen after being called back, scorch marks cut off by the land, and notes lying over the guardian's health; all fixed, each with a check where one was possible. Building the creatures' bodies went from 5.6 s to 1.2 s on the build machine.
**For whoever builds next:** if you can read a CI run's log but not download its files, set `SHOTS_IN_LOG=1` for `qa/play.mjs` and the pictures are printed there as text.
**Left:** a real phone; the list in `docs/STATUS.md`.
