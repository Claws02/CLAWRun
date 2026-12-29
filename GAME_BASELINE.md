# GAME_BASELINE: Snarlwood

Profile: full
Engine/kit: own (from ELEMENTAL), three.js r186 vendored
Audience: general. No data collected, nothing sent anywhere.
Last audit: 2026-12-28, `game_audit.py`: 0 FAIL / 0 WARN / 3 ACCEPTED

## Budgets
- Target: 60 fps on iPhone 15 with Old Snarl awake and two friends
- Pixel ratio cap: 2; phones start at 1.5 and drop toward 0.85 when frames run long (`src/engine/Pace.js`), without the canvas changing size
- In play: no shader, buffer or texture made, and less than 110 KB sent in a frame (`qa/frames.mjs`)
- A note takes under 7.5% of a phone's screen, a banner under 13%, and neither shows in a fight (`qa/play.mjs`)
- Draw calls < 240, triangles < 1.3 million, in the fights with the old ones (checked in `qa/play.mjs`)
- Payload: about 1.5 MB before compression, no picture or sound files
- Particles: 2,200 at most, pooled

## Theme
- Colours are the custom properties at the head of `css/game.css`; element colours in `src/data/elements.js`
- Contrast of every text pair: checked in `qa/unit.mjs`

## Manual checks
| ID | Result | Evidence / notes |
|---|---|---|
| S4 safe areas | to do on iPhone | insets used for every corner |
| S8 orientation | pass | CI pictures: phone, wide |
| S9 <= 2 taps to play | pass | Wake up, Be a ... (`qa/play.mjs`) |
| C2 pause menu order | pass | Go on, Map, Your pack, Guide, Settings, Back to the den, Leave |
| C5 settings persist | pass | `src/ui/settings.js` |
| C6 win/fail/restart | pass | falling wakes you in the den; Start over on the title |
| C9 state x input table | pass | input is live only in `play`; every other state is a screen with its own way back |
| I1 touch + keyboard | pass | `qa/play.mjs` plays both |
| I2 target sizes | pass | every button 44 px or more (`qa/play.mjs`) |
| V3 flashing <= 3/s | to do on iPhone | no full-screen flash in the code; low-health edge breathes under 1/s |
| V5 not color-only | pass | elements carry an icon, states a word, warnings a shape |
| V6 text size | pass | 16 px or more, checked in `qa/play.mjs` |
| A1 audio on iPhone | to do on iPhone | unlocks on pointerup, touchend, click, key |
| A3 visual cues for sounds | pass | every warning is drawn on the ground |
| P5 60 fps on device | to do on iPhone | causes of stutter measured and removed on a counting graphics card (`docs/LOG.md`, 2026-12-29); the phone itself is still to be tried |
| P7 heap flat after 10 min | to do | |
| X8 leaderboard | n/a | |
| L1 credits complete | pass | `CREDITS.md` |

## Accepted exceptions
- accept: V2 - scene, creature and season colours are art data kept in src/data and src/creatures; screens use the custom properties in css/game.css
- accept: X3 - only names, icons and numbers from the game's own data files reach innerHTML; there is no player-typed or remote text anywhere
- accept: X6 - the only http address is the SVG namespace name, which is never fetched

## Accessibility features
- Reduce movement and shaking (follows the device to begin with), separate music and sound, swap thumbs, full keyboard play, vibration switch, elements and states never by colour alone, spoken status for screen readers on hints and events
