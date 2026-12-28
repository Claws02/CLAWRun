// ============================================================
// UNIT — the rules, played without a picture (node qa/unit.mjs, a few seconds)
// ============================================================
import { ELEMENTS } from '../src/data/elements.js';
import { World, newSave, mendSave, lessons, learn, setMove } from '../src/sim/world.js';
import { Bot, ring, DT } from './bot.mjs';
import { check } from '../src/data/check.js';
import { MOVES } from '../src/data/moves.js';
import { against } from '../src/data/elements.js';
import { LIST, CREATURES } from '../src/creatures/index.js';
import * as Land from '../src/sim/land.js';
import { VALLEY } from '../src/data/valley.js';
import { FEEL } from '../src/data/feel.js';
import { rng } from '../src/sim/rng.js';
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('  ✗ ' + m); } };
const run = (w, secs, f = () => {}) => { const ev = []; for (let t = 0; t < secs; t += DT) { if (f(t) === false) break; w.step(DT); ev.push(...w.events); w.events.length = 0; } return ev; };

// ---- the data, and that the check catches what it should
ok(check().length === 0, 'data: ' + check().join('; '));
{ const c = LIST[0], broken = [[{ ...c, moves: ['ram', 'nope', 'bristle', 'pounce'] }, 'nope'], [{ ...c, temper: 'grumpy' }, 'grumpy'], [{ ...c, body: { ...c.body, flesh: [...c.body.flesh, ['wingtip', 0, 0, 0, .1, 0, 0, 0, .1, 'coat', .1]] } }, 'wingtip'], [{ ...c, stats: { ...c.stats, pace: undefined } }, 'pace'], [{ ...c, body: { ...c.body, hard: [{ b: 'head', t: 'tube', p: [[0, 0, 0, .1]], c: 'purple' }] } }, 'purple']];
  for (const [b, word] of broken) ok(check({ creatures: [b] }).some(x => x.includes(word)), `the check misses a creature with a bad "${word}"`);
  ok(check({ moves: { ...MOVES, zap: { name: 'Zap', says: 'Zap.', el: 'fire', kind: 'bolt', breath: 20, tell: 0.1, power: 90, reach: 9, width: 1, speed: 9, count: 1, icon: 'M0 0' } } }).length === 2, 'the check misses a move with no warning and too much power'); }
ok(['water', 'fire', 'air', 'earth'].every((e, i, a) => against(e, a[(i + 1) % 4]) > 1 && against(a[(i + 1) % 4], e) < 1), 'the four elements go round');
ok(Object.keys(MOVES).every(m => LIST.some(c => c.moves.includes(m))), 'a move nobody knows'); ok(Object.keys(MOVES).filter(m => LIST.filter(c => c.moves.includes(m)).length > 1).length >= 8, 'fewer than eight moves are shared');

// ---- the land: every home, the den and the ring can be walked to
{ const S = 1.5, seen = new Set(), key = (i, j) => i + ',' + j, q = [[0, Math.round(VALLEY.start.z / S)]]; seen.add(key(...q[0])); while (q.length) { const [i, j] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(i + a, j + b); if (seen.has(k)) continue; const x = (i + a) * S, z = (j + b) * S, p = Land.push(x, z, 0.75); if (Math.hypot(p.x - x, p.z - z) < 0.4) { seen.add(k); q.push([i + a, j + b]); } } }
  const reach = (x, z) => { for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) if (seen.has(key(Math.round(x / S) + a, Math.round(z / S) + b))) return true; return false; };
  for (const h of [...VALLEY.homes, VALLEY.den, VALLEY.ring]) ok(reach(h.x, h.z), `nobody can walk to ${h.kind || 'the den or the ring'} at ${h.x}, ${h.z}`); }

// ---- winning over: each temper can be won by doing it right, and lost by doing it wrong
for (const c of LIST.filter(c => !c.guardian)) { let won = 0, lost = 0; const N = 10;
  for (let s = 1; s <= N; s++) for (const good of [true, false]) { const { w, foes: [f] } = ring({ kind: LIST.filter(c => c.you)[s % 4].id, level: 3, seed: s, foes: [{ kind: c.id, level: 3 }] }), b = new Bot(w, { seed: s }); w.beaten(f, w.you); w.you.x = f.x; w.you.z = f.z + 2.4; ok(w.near === f, `${c.id}: beaten and beside you, but it can't be approached`); w.approach(); const ev = run(w, 25, () => { if (!w.trial) return false; b.trial(good); }); const e = ev.find(e => e.type === 'trialend'); ok(e, `${c.id}: the trial never ended`); if (good && e?.won) won++; if (!good && e && !e.won) lost++; if (good && e?.won) { ok(w.save.pack.length === 1 && w.pack.length === 1 && w.pack[0].kind === c, `${c.id}: won over, but not in your pack`); } }
  ok(won >= N * 0.8, `${c.id} (${c.temper}): done right, only ${won} of ${N} joined`); ok(lost >= N * 0.9, `${c.id} (${c.temper}): done wrong, ${N - lost} of ${N} joined anyway`); }

// ---- blows
{ const { w, foes: [f] } = ring({ foes: [{ kind: 'kilnhorn', level: 1 }] }), Y = w.you; Y.x = f.x; Y.z = f.z + 2; Y.act = null; Y.dodge(1, 0); w.hit(f, Y, { power: 50 }); ok(Y.hp === Y.max && Y.edge > 0, 'dodging at the last moment should cost nothing and give an edge'); }
{ const { w, foes: [f] } = ring({ foes: [{ kind: 'kilnhorn', level: 1 }] }), Y = w.you; f.x = 0; f.z = 24; Y.face = Math.PI; Y.use(3, f); run(w, 0.1); f.x = Y.x; f.z = Y.z - 1.2; const h = Y.hp; w.hit(f, Y, { power: 30 }); ok(h - Y.hp < 6 && f.status.dazed > 0, 'Bristle in time should turn a blow and daze'); }
{ const { w, foes: [f] } = ring({ kind: 'dewsnout', foes: [{ kind: 'burrl', level: 9 }] }); w.mark(f, 'soaked', 5, w.you); const h = f.hp; w.hit(w.you, f, { power: 10, el: 'air', cash: MOVES.whirl.cash }); const wet = h - f.hp; f.hp = h; w.hit(w.you, f, { power: 10, el: 'air', cash: MOVES.whirl.cash }); ok(wet > (h - f.hp) * 1.4, 'a wind on a wet creature should bite'); }
{ const { w } = ring({}), Y = w.you; let hits = 0; for (let i = 0; i < 60; i++) { if (Y.strike()) hits++; w.step(DT); } ok(hits <= 4, `mashing the tap struck ${hits} times in a second`); }
{ const { w, foes } = ring({ level: 5, foes: [1, 2, 3, 4, 5].map(() => ({ kind: 'brackjaw', level: 1 })) }); w.you.max = w.you.hp = 1e5; let most = 0; run(w, 20, () => { most = Math.max(most, foes.filter(f => f.act && f.act.phase === 'tell').length); }); ok(most <= FEEL.attackers + 1, `${most} creatures warned at once`); }

// ---- growing, teaching, falling, the year
{ const { w, foes: [f] } = ring({ level: 1, foes: [{ kind: 'skirl', level: 3 }], friends: [{ kind: 'dewsnout', level: 2 }] }); const s = w.save, fr = s.pack[0]; fr.moves = CREATURES.dewsnout.moves.slice(); fr.wins = 1; w.beaten(f, w.you); ok(s.you.xp > 0 || s.you.level > 1, 'no growth for a win'); ok(fr.wins === 2 && lessons(s, fr).length === 3, `a friend with two wins should teach one of the three moves you lack (offers ${lessons(s, fr)})`); learn(s, fr, 'gush', 0); ok(s.you.moves[0] === 'gush' && s.you.known.includes('ram') && lessons(s, fr).length === 0, 'learning a move'); setMove(s, 'ram', 0); ok(s.you.moves[0] === 'ram' && s.you.known.includes('gush'), 'swapping a move back'); }
{ const w = new World({ save: newSave('burrl'), seed: 2 }); w.you.x = 20; w.you.z = 0; w.hurt(w.you, 1e4, {}); ok(w.you.state === 'winded', 'you should fall'); run(w, 4); ok(w.you.up && w.you.hp === w.you.max && Math.hypot(w.you.x - VALLEY.den.x, w.you.z - VALLEY.den.z) < 6, 'you should wake in the den'); }
{ const w = new World({ save: newSave('burrl'), seed: 2 }); const g = w.guardian; g.asleep = false; g.hp = 1; w.hurt(g, 5, { from: w.you }); const ev = run(w, 8); ok(ev.some(e => e.type === 'season') && w.save.season === 1 && w.guardian.level === VALLEY.guardian.level + 6, 'Old Snarl bowing should turn the year'); }

// ---- what the picture is told: every event that is about somebody says who
{ const { w, foes: [f] } = ring({ level: 9, foes: [{ kind: 'skirl', level: 1 }], friends: [{ kind: 'dewsnout', level: 2 }] }); w.save.pack[0].wins = 1; w.beaten(f, w.you); const t = w.events.find(e => e.type === 'teaches'); ok(t?.who?.kind.id === 'dewsnout', 'a friend ready to teach should say who it is'); }

// ---- saves: whatever is in storage, a game starts
for (const s of [null, {}, 'x', { v: 1 }, { v: 1, you: { kind: 'dragon' } }]) ok(mendSave(s) === null, 'a hopeless save was kept');
{ const s = mendSave({ v: 1, you: { kind: 'skirl', level: 'NaN', xp: -4, moves: ['zzz', 'whirl', 'whirl'], known: ['nope'] }, pack: [{ uid: 1, kind: 'burrl', level: 900, moves: null }, { kind: 'ghost' }, null], with: [1, 7], at: { x: 1e9, z: 'q' }, season: -3 }); ok(s.you.level === 1 && s.you.moves.length === 4 && new Set(s.you.moves).size === 4 && s.pack.length === 1 && s.pack[0].level === 40 && s.with.length === 1 && s.season === 0, 'a broken save was not mended'); new World({ save: s }).step(DT); }

// ---- music: every bar adds up, every part has an instrument
{ const { PIECES, STINGS, TUNE_OF } = await import('../src/data/music.js'), { read, barsOf, write } = await import('../src/audio/Compose.js'), { INSTRUMENTS } = await import('../src/audio/Instruments.js'); for (const [k, p] of Object.entries(PIECES)) { for (const S of Object.values(p.sections)) S.tune.split('|').forEach((b, i) => ok(Math.abs(read(b).length_ - p.beats) < 1e-6, `${k}: bar ${i + 1} is not ${p.beats} beats: ${b}`)); for (const q of Object.values(p.parts)) { ok(q.of === 'drums' ? Object.keys(q.drums).every(d => INSTRUMENTS[d]) : INSTRUMENTS[q.by], `${k}: a part nobody can play`); if (q.of !== 'drums') for (const b of barsOf(p)) ok(write(p, q, b).every(e => isFinite(e.semi)), `${k}: a note that isn't one`); } } for (const S of Object.values(STINGS)) read(S.notes); for (const p of VALLEY.places) ok(PIECES[TUNE_OF[p.id]], `${p.name} has no music`); }

// ---- colours: what is read can be read (WCAG 2.2: 4.5 to 1)
{ const { readFileSync } = await import('node:fs'), css = readFileSync(new URL('../css/game.css', import.meta.url), 'utf8'), C = Object.fromEntries([...css.matchAll(/--(\w+): (#[0-9a-f]{6})/g)].map(m => [m[1], m[2]])), L = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0), ratio = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  for (const [a, b] of [[C.ink, C.bark], [C.ink2, C.bark], [C.bark, C.night], [C.ink, C.amber], ['#a5300f', C.bark], ['#41602a', C.bark], ...Object.values(ELEMENTS).map(e => [C.ink, e.css])]) ok(ratio(a, b) >= 4.5, `${a} on ${b} is only ${ratio(a, b).toFixed(1)} to 1`); }

// ---- anything a thumb can do, for a while: nothing breaks
for (let seed = 1; seed <= 6; seed++) { const save = newSave(LIST.filter(c => c.you)[seed % 4].id); save.you.level = seed * 2; const w = new World({ save, seed }), r = rng(seed * 31), Y = w.you; let sane = true;
  for (let i = 0; i < 60 * 60 * 3 && sane; i++) { if (i % 20 === 0) { const t = w.bodies.filter(b => !b.tame && (b.up || b.state === 'winded')).sort((a, b) => a.dist(Y) - b.dist(Y))[0], a = t && r() < 0.8 ? Math.atan2(t.x - Y.x, t.z - Y.z) : r() * 6.283; w.input = { x: Math.sin(a), z: Math.cos(a), hold: r() < 0.7 }; const d = r(); if (d < 0.25) Y.strike(); else if (d < 0.5) Y.use(Math.floor(r() * 4)); else if (d < 0.6) Y.dodge(r() - 0.5, r() - 0.5); else if (d < 0.65) w.approach(); else if (d < 0.655) w.leave(); w.callOut(); } if (i === 7000) { Y.x = 0; Y.z = -60; } w.step(DT); w.events.length = 0; if (i % 10 === 0) for (const b of w.bodies) if (![b.x, b.z, b.y, b.vx, b.vz, b.face, b.hp, b.breath].every(isFinite) || Math.hypot(b.x, b.z) > 130 || b.hp > b.max + 0.01) { sane = false; ok(false, `seed ${seed}, ${(i / 60).toFixed(1)} s: ${b.kind.id} is ${JSON.stringify({ x: b.x, z: b.z, face: b.face, hp: b.hp })}`); } } ok(sane, 'soak ' + seed); }
console.log(bad ? `${bad} of ${n} failed` : `unit: ${n} checks pass`); process.exit(bad ? 1 : 0);
