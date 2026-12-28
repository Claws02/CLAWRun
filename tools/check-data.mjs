// node tools/check-data.mjs     every creature, move and home: whole, and able to be built
import { check } from '../src/data/check.js';
import { LIST } from '../src/creatures/index.js';
import { MOVES } from '../src/data/moves.js';
import { sculpt } from '../src/view/sculpt.js';
const bad = check();
for (const c of LIST) { try { const b = sculpt(c.body, { cells: 36 }), p = b.geometry.attributes.position.array; if (p.some(x => !isFinite(x))) bad.push(`creature "${c.id}": its body has a corner nowhere`); if (b.tris > 40000) bad.push(`creature "${c.id}": ${b.tris} triangles; 40,000 at most`); } catch (e) { bad.push(`creature "${c.id}": its body can't be built (${e.message})`); } }
if (bad.length) { console.log(bad.map(b => '  ✗ ' + b).join('\n')); console.log(`${bad.length} to fix`); process.exit(1); }
const users = {}; for (const c of LIST) for (const m of c.moves) (users[m] = users[m] || []).push(c.name);
console.log(`${LIST.length} creatures, ${Object.keys(MOVES).length} moves, all whole.`); for (const m in MOVES) console.log(`  ${MOVES[m].name.padEnd(12)} ${MOVES[m].el.padEnd(6)} ${(users[m] || ['nobody yet']).join(', ')}`);
