// ============================================================
// BALANCE — is anybody too strong? The bot plays each creature you can be against each it can meet.
// ============================================================
//   node qa/balance.mjs [rounds]     prints win rates and lengths; exit 1 if a match-up at even level is hopeless or a walkover
import { Bot, ring, DT } from './bot.mjs';
import { LIST } from '../src/creatures/index.js';
const N = +(process.argv[2] || 24), you = LIST.filter(c => c.you), them = LIST.filter(c => !c.guardian); let bad = 0;
export function duel(kind, foe, { level = 4, other = level, seed = 1, skill = 0.55, friends = [], max = 180 } = {}) {
    const { w, foes } = ring({ kind, level, seed, foes: [{ kind: foe, level: other }], friends }), b = new Bot(w, { skill, seed: seed * 7 }), f = foes[0]; if (f.kind.guardian) { f.asleep = false; f.brain.mode = 'fight'; f.brain.wait = 1; }
    let t = 0; for (; t < max && f.up && w.you.up; t += DT) { b.fight(f); w.step(DT); w.events.length = 0; }
    return { won: !f.up, t, hp: w.you.hp / w.you.max };
}
if (process.argv[1].endsWith('balance.mjs')) {
    console.log('even level (4 v 4), you alone, a middling player: share won · seconds'); console.log(''.padEnd(10), them.map(f => f.id.padEnd(11)).join(''));
    for (const c of you) { const row = them.map(f => { const R = Array.from({ length: N }, (_, i) => duel(c.id, f.id, { seed: i + 1 })), p = R.filter(r => r.won).length / N, t = R.reduce((a, r) => a + r.t, 0) / N; if (p < 0.3 || t > 75) { bad++; return `${Math.round(p * 100)}% ${t.toFixed(0)}s !`.padEnd(11); } return `${Math.round(p * 100)}% ${t.toFixed(0)}s`.padEnd(11); }); console.log(c.id.padEnd(10), row.join('')); }
    console.log('\nOld Snarl (level 10) with two friends, by your level');
    for (const L of [6, 8, 10, 12]) console.log(' level', L, you.map(c => { const R = Array.from({ length: Math.ceil(N / 3) }, (_, i) => duel(c.id, 'oldsnarl', { level: L, other: 10, seed: i + 1, max: 300, friends: [{ kind: 'dewsnout', level: L - 1 }, { kind: 'brackjaw', level: L - 1 }] })); return `${c.id} ${Math.round(R.filter(r => r.won).length / R.length * 100)}% ${(R.reduce((a, r) => a + r.t, 0) / R.length).toFixed(0)}s`; }).join('  '));
    process.exit(bad ? 1 : 0);
}
