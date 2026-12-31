// The business side in a real browser, at a phone's, a tablet's and a computer's size (qa/biz/looks.cjs says what is checked).
// usage: (static server on :8140)   node qa/bizlooks.cjs [name,name]      QA_LOG_PICS=1 prints the pictures into the log
const { looks, imp } = require('./biz/looks.cjs'), later = "const g = window.__game, s = g.newSave('skirl'); s.you.level = 12; s.pack = [{ uid: 1, kind: 'burrl', level: 11, xp: 0, moves: ['mudball'], wins: 3 }]; g.play(s); await new Promise(r => setTimeout(r, 1500)); g.quiet();", wait = "await new Promise(r => setTimeout(r, 1500));";
looks({
    title: { open: '?qa&mute', see: '.title' }, ending: { open: '?qa&mute', run: `${later} g.pause(); const S = (${imp('ui/Screens.js')}).screens; S.ending({ save: g.world.save, go() {} }); ${wait}`, see: '.share-btn' },
    year: { open: '?qa&mute', run: `${later} g.pause(); const S = (${imp('ui/Screens.js')}).screens; S.year({ s: { name: 'Summer' }, who: 'Old Snarl', go() {} }); ${wait}`, see: '.share-btn' }, pack: { open: '?qa&mute', run: `${later} g.pack(); ${wait}`, see: '.share-btn' },
    settings: { open: '?qa&mute', run: "[...document.querySelectorAll('button')].find(b => b.textContent === 'Settings').click(); document.querySelector('.links').scrollIntoView({ block: 'center' });", see: '.links a' }, privacy: { open: 'privacy.html', see: 'h1' }, terms: { open: 'terms.html', see: '.draft' },
}, "window.__game?.state === 'title'", { args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'], atOnce: 2 });
