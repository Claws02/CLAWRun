// The business side of the game, on the real page and the real code, in jsdom with a graphics card that draws nothing (qa/fakegl.mjs):
// Share on the turning year, the ending and your pack, private counts, a world moving house, every switch in its off position, the pages.
// node qa/biz.mjs      Needs jsdom (not a repo dependency): npm i --no-save jsdom
import fs from 'node:fs'; import { fileURLToPath } from 'node:url'; import { caseIn, one, run, tally } from './biz/page.mjs'; import { fakeGL } from './fakegl.mjs';
const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, ''), me = import.meta.url;
await caseIn(me, { wait: 0, extra: w => { const flat = w.HTMLCanvasElement.prototype.getContext, C = fakeGL(); w.HTMLCanvasElement.prototype.getContext = function (k) { return /webgl/.test(k) ? C.gl : flat.call(this, k); }; } });
if (process.argv.includes('--try')) { console.log(await one(me, JSON.parse(process.argv[process.argv.indexOf('--try') + 1]))); process.exit(0); }
const { ok, done } = tally('biz'), up = "for (let i = 0; i < 300 && w.__game?.state !== 'title'; i++) await sleep(50); const g = w.__game; await sleep(80);", press = "await sleep(120); const B = [...w.document.querySelectorAll('.share-btn')], b = B.at(-1); if (!b) return { n: 0 }; b.click(); await sleep(1700); return { n: B.length, said: said.at(-1), toast: w.document.querySelector('.biz-said')?.textContent };", end = "g.play(g.newSave('skirl')); g.world.save.pack = [{ uid: 1, kind: 'burrl', level: 4, xp: 0, moves: [], wins: 0 }]; g.world.save.you.level = 12;";
const r = await run(me, [
    { search: '?from=share', act: `${up} return { state: g.state, screen: w.document.querySelector('.screen')?.dataset.screen, share: w.document.querySelectorAll('.share-btn').length };` },
    { act: `${up} ${end} const S = (await load('ui/Screens.js')).screens; S.ending({ save: g.world.save, go() {} }); ${press}` },
    { act: `${up} ${end} const S = (await load('ui/Screens.js')).screens; S.year({ s: { name: 'Summer' }, who: 'Old Snarl', go() {} }); ${press}` },
    { act: `${up} ${end} g.pack(); ${press}` },
    { on: { share: false }, act: `${up} ${end} const S = (await load('ui/Screens.js')).screens; S.ending({ save: g.world.save, go() {} }); await sleep(150); return w.document.querySelectorAll('.share-btn').length;` },
    { act: `${up} g.settings; [...w.document.querySelectorAll('button')].find(b => b.textContent === 'Settings').click(); return [...w.document.querySelectorAll('.links a')].map(a => a.getAttribute('href')).join();` },
    { site: { counts: 'https://count.example' }, act: `${up} ${end} await sleep(200); Object.defineProperty(w.document, 'hidden', { value: true, configurable: true }); w.dispatchEvent(new w.Event('pagehide')); return sent.filter(u => /count/.test(u)).length;` },
    { hash: '#save=jnonsense', act: `${up} return w.location.hash;` },
], 4), A = r.map(x => x.act), err = i => r[i].errors[0] || '';
ok(A[0]?.state === 'title' && A[0].share === 0 && r[0].sent.length === 0, `the title comes up, and as shipped nothing is sent anywhere ${JSON.stringify(A[0])} ${err(0)}`);
ok(A[1]?.n === 1 && A[1].said === 'Snarlwood: I woke all four old ones at level 12\nCan you wake them?\nhttps://claws02.github.io/CLAWRun/?from=share' && /Copied/.test(A[1].toast), `the ending can be shared, words and link ${JSON.stringify(A[1])} ${err(1)}`);
ok(A[2]?.n === 1 && /Old Snarl bowed, and summer came/.test(A[2].said), `so can the turning of the year ${JSON.stringify(A[2])} ${err(2)}`); ok(A[3]?.n === 1 && /I'm a level 12 Skirl with 1 friend/.test(A[3].said), `and who you are ${JSON.stringify(A[3])} ${err(3)}`);
ok(A[4] === 0, 'sharing switched off: no button'); ok(A[5] === 'privacy.html,terms.html', `the policies are under Settings (${A[5]}) ${err(5)}`); ok(A[6] === 1, `with a counting server set: one message, on the way out (${A[6]}) ${err(6)}`); ok(A[7] === '', `a link with somebody's save in it does nothing while the switch is off, and is wiped from the address ${err(7)}`);
ok(r.every(x => !x.errors.length), `no errors on any of them ${r.flatMap(x => x.errors)[0] || ''}`);
const html = fs.readFileSync(`${ROOT}/index.html`, 'utf8'), src = f => fs.readFileSync(`${ROOT}/src/${f}`, 'utf8'); ok(/Content-Security-Policy" content="default-src 'self';/.test(html) && !/connect-src/.test(html), 'the page may still call nobody but itself'); ok(!/<script(?![^>]*src=)/.test(html), 'and has no script of its own for the policy to stop'); ok(!/biz\//.test(fs.readdirSync(`${ROOT}/src/sim`).map(f => src(`sim/${f}`)).join('')), 'the rules of the game know nothing of any of this');
done();
