// The business side in a real browser, at a phone's, a tablet's and a computer's size (qa/biz/looks.cjs says what is checked).
// usage: (static server on :8140)   node qa/bizlooks.cjs [name,name]      QA_LOG_PICS=1 prints the pictures into the log
const { looks } = require('./biz/looks.cjs'), later = "const g = window.__game, s = g.newSave('skirl'); s.you.level = 12; s.pack = [{ uid: 1, kind: 'burrl', level: 11, xp: 0, moves: [], wins: 3 }]; g.play(s); await new Promise(r => setTimeout(r, 1500)); g.quiet(); g.resume();", wait = "await new Promise(r => setTimeout(r, 4000)); for (let i = 0; i < 12; i++) await new Promise(r => requestAnimationFrame(r));";
// The way the game itself comes to these screens: the world says so, and it speaks when it's quiet.
const said = e => `g.said.push(${e}); for (let i = 0; i < 600 && !document.querySelector('.share-btn'); i++) await new Promise(r => setTimeout(r, 200)); ${wait}`;
looks({
    title: { open: '?qa&mute', see: '.title' }, ending: { open: '?qa&mute', run: `${later} ${said("{ type: 'ending' }")}`, see: '.share-btn' },
    year: { open: '?qa&mute', run: `${later} ${said("{ type: 'season', season: { name: 'Summer' }, kind: 'burrl' }")}`, see: '.share-btn' }, pack: { open: '?qa&mute', run: `${later} g.pack(); ${wait}`, see: '.share-btn' },
    settings: { open: '?qa&mute', run: "[...document.querySelectorAll('button')].find(b => b.textContent === 'Settings').click(); document.querySelector('.links').scrollIntoView({ block: 'center' });", see: '.links a' }, privacy: { open: 'privacy.html', see: 'h1' }, terms: { open: 'terms.html', see: '.draft' },
}, "window.__game?.state === 'title'", { args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'], atOnce: 2 });
