// ============================================================
// BALANCE — is anybody too strong? The bot plays each creature you can be against each it can meet.
// ============================================================
//   node qa/balance.mjs [rounds]     prints win rates and lengths; exit 1 if a match-up at even level is hopeless or a walkover
import { Bot, ring, DT } from './bot.mjs';
import { LIST, WILD } from '../src/creatures/index.js';
import { WORLD } from '../src/data/lands.js';
const N = +(process.argv[2] || 24), you = LIST.filter(c => c.you), them = WILD; let bad = 0;
export function duel(kind, foe, { level = 4, other = level, seed = 1, skill = 0.55, friends = [], max = 180, old = [] } = {}) {
    const { w, foes } = ring({ kind, level, seed, foes: [{ kind: foe, level: other }], friends }); w.save.old = old; const b = new Bot(w, { skill, seed: seed * 7 }), f = foes[0]; if (f.kind.guardian) { f.asleep = false; f.brain.mode = 'fight'; f.brain.wait = 1; }
    let t = 0; for (; t < max && f.up && w.you.up; t += DT) { b.fight(f); if (f.kind.guardian) f.brain.gone = 0; w.step(DT); w.events.length = 0; }
    return { won: !f.up, t, hp: w.you.hp / w.you.max };
}
if (process.argv[1].endsWith('balance.mjs')) {
    console.log('even level (4 v 4), you alone, a middling player: share won · seconds'); console.log(''.padEnd(10), them.map(f => f.id.padEnd(11)).join(''));
    for (const c of you) { const row = them.map(f => { const R = Array.from({ length: N }, (_, i) => duel(c.id, f.id, { seed: i + 1 })), p = R.filter(r => r.won).length / N, t = R.reduce((a, r) => a + r.t, 0) / N; if (p < 0.3 || t > 75) { bad++; return `${Math.round(p * 100)}% ${t.toFixed(0)}s !`.padEnd(11); } return `${Math.round(p * 100)}% ${t.toFixed(0)}s`.padEnd(11); }); console.log(c.id.padEnd(10), row.join('')); }
    // The old ones, each at the level you would come to it at, with the friends you'd have by then, and the gifts of those before it.
    console.log('\nthe old ones, two friends beside you: at their level less two, and at their level'); const olds = [...WORLD.lands.map(l => l.old), WORLD.last], pals = [['dewsnout', 'brackjaw'], ['dewsnout', 'thornlope'], ['ashrill', 'thornlope'], ['ashrill', 'mirrack'], ['hoarback', 'ashrill']];
    olds.forEach((o, i) => { for (const L of [o.level - 2, o.level]) { let all = 0; const row = you.map(c => { const n = Math.ceil(N / 2), R = Array.from({ length: n }, (_, k) => duel(c.id, o.kind, { level: L, other: o.level, seed: k + 1, max: 300, old: olds.slice(0, i).map(q => q.kind), friends: pals[i].map(kind => ({ kind, level: L - 1 })) })), p = R.filter(r => r.won).length / n; all += p / you.length; return `${c.id} ${Math.round(p * 100)}% ${(R.reduce((a, r) => a + r.t, 0) / n).toFixed(0)}s`.padEnd(20); }); const sad = L === o.level ? all < 0.55 : all > 0.99; if (sad) bad++; console.log(` ${o.kind.padEnd(11)} ${String(L).padStart(2)}  ${row.join('')}${sad ? ' !' : ''}`); } });
    process.exit(bad ? 1 : 0);
}
