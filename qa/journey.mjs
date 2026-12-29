// ============================================================
// JOURNEY — the whole quest, played start to finish by the bot: is the climb smooth?
// ============================================================
//   node qa/journey.mjs [kind] [seed] [skill]     prints a line for each step; exit 1 if it gets stuck, or a step is a wall or a stroll
// It walks where the screen would tell you to, fights what stops it, makes friends when asked and now and then when it likes somebody, and falls
// over like anybody else. What is measured is what a player would feel: how long a step takes, how often you fall, how your level sits beside
// theirs. `journeys()` is used by qa/unit.mjs too.
import { World, newSave, lessons, learn } from '../src/sim/world.js';
import * as Land from '../src/sim/land.js';
import { WORLD } from '../src/data/lands.js';
import { QUEST } from '../src/data/quest.js';
import { Bot, DT } from './bot.mjs';

// ---- finding a way: a coarse grid of where a body fits, and the shortest way over it
const S = 2, X0 = -320, Z0 = -324, NX = 320, NZ = 222, fits = new Int8Array(NX * NZ), cell = (x, z) => Math.round((x - X0) / S) + NX * Math.round((z - Z0) / S);
{ Land.openWays(WORLD.ways.map(w => w.id)); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = X0 + i * S, z = Z0 + j * S; if (Land.rim(x, z) > -1.5) continue; const p = Land.push(x, z, 0.8); fits[j * NX + i] = Math.hypot(p.x - x, p.z - z) < 0.3 ? 1 : 0; } Land.openWays([]); }
export function route(a, b) {
    const free = c => { if (fits[c]) return c; for (let r = 1; r < 6; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (fits[c + i + j * NX]) return c + i + j * NX; return c; }, from = free(cell(a.x, a.z)), to = free(cell(b.x, b.z)), prev = new Int32Array(NX * NZ).fill(-1), q = [to]; prev[to] = to;
    for (let h = 0; h < q.length; h++) { const c = q[h]; if (c === from) break; for (const d of [1, -1, NX, -NX, NX + 1, NX - 1, 1 - NX, -1 - NX]) { const n = c + d; if (n < 0 || n >= fits.length || !fits[n] || prev[n] >= 0) continue; if (Math.abs(d) > 1 && Math.abs(d) !== NX && !(fits[c + (d > 0 ? NX : -NX)] && fits[c + d - (d > 0 ? NX : -NX)])) continue; prev[n] = c; q.push(n); } }
    if (prev[from] < 0) return null; const out = []; for (let c = from; c !== to; c = prev[c]) out.push({ x: X0 + (c % NX) * S, z: Z0 + Math.floor(c / NX) * S }); out.push({ x: b.x, z: b.z }); return out;
}

export function journey({ kind = 'burrl', seed = 1, skill = 0.6, log = null, max = 5 * 3600 } = {}) {
    const w = new World({ save: newSave(kind), seed }), b = new Bot(w, { skill, seed: seed * 3 }), Y = w.you, rows = []; let way = null, goalAt = null, t = 0, row = null, still = 0, at = { x: Y.x, z: Y.z }, stuck = 0, seen = new Set();
    const open = () => { const N = w.quest.now; row = { id: N ? `${w.quest.chapter.id}/${N.id}` : 'after', want: N?.level, t0: t, from: Y.level, fights: 0, falls: 0, beat: 0, foes: [], winds: 0 }; rows.push(row); }; open();
    while (t < max && !w.quest.over) {
        t += DT; const Q = w.quest; w.input = { x: 0, z: 0, hold: false };
        if (w.trial) b.trial(true);
        else if (w.fighting) { const L = w.foesNow.filter(f => f.up && !f.kind.guardian).concat(w.foesNow.filter(f => f.up && f.kind.guardian)), f = L.sort((a, c) => (Y.dist(a) + (a.kind.guardian ? 0 : -2)) - (Y.dist(c) + (c.kind.guardian ? 0 : -2)))[0]; if (f) b.fight(f); way = null; }
        else if (w.near && wants(w)) w.approach();
        else if (Y.up) {
            for (const f of w.save.pack) { const l = lessons(w.save, f); if (l.length) learn(w.save, f, l[0], Math.floor(b.r() * 3) + 1); }
            if (w.save.with.length < 2 || t % 60 < DT) best(w);
            if (Y.hp < Y.max * 0.55) { /* get your breath */ } else {
                const g = Q.goal(), to = goal(w, g); if (Q.now?.kind === 'talk' && Y.dist(WORLD.den) > 60 && w.travel('den')) { way = null; continue; }
                if (to && to.x !== undefined) { if (!way || Math.hypot(goalAt.x - to.x, goalAt.z - to.z) > 4) { way = route(Y, to); goalAt = { x: to.x, z: to.z }; if (!way) { rows.stuck = `no way to ${to.x.toFixed(0)}, ${to.z.toFixed(0)} for ${row.id}`; break; } }
                    while (way.length > 1 && Math.hypot(way[0].x - Y.x, way[0].z - Y.z) < 1.7) way.shift(); const p = way[0], d = Math.hypot(p.x - Y.x, p.z - Y.z) || 1; if (way.length > 1 || d > 0.6) w.input = { x: (p.x - Y.x) / d, z: (p.z - Y.z) / d, hold: false }; } }
        }
        w.step(DT); const E = w.events.splice(0);
        for (const e of E) { if (e.type === 'fight') row.fights++; if (e.type === 'youdown') row.falls++; if (e.type === 'secondwind') row.winds++; if (e.type === 'beaten' || e.type === 'guardian') { row.beat++; row.foes.push(e.who.level - Y.level); if (e.who.name || e.who.kind.guardian) row.vs = Y.level; } if (e.type === 'stepdone') { row.t = t - row.t0; row.to = Y.level; row.pack = w.pack.map(f => f.level); if (log) log(row); open(); way = null; } if (e.type === 'home') way = null; seen.add(e.type); }
        if ((still += DT) > 20) { still = 0; if (!w.fighting && !w.trial && Y.up && Math.hypot(at.x - Y.x, at.z - Y.z) < 1.5 && Y.hp > Y.max * 0.6) { if (++stuck > 4) { rows.stuck = `stood still at ${Y.x.toFixed(0)}, ${Y.z.toFixed(0)} on ${row.id}`; break; } way = null; const a = b.r() * 6.28; Y.x += Math.sin(a) * stuck; Y.z += Math.cos(a) * stuck;          /* (as anybody would: a step back, then a longer one) */ } else stuck = 0; at = { x: Y.x, z: Y.z }; }
        if (row && t - row.t0 > 1500) { rows.stuck = `${row.id} took over 25 minutes`; break; }
    }
    rows.pop(); rows.t = t; rows.over = w.quest.over; rows.world = w; rows.seen = seen; return rows;
}
/** Would you stop to win this one over? When the step asks, and when it's somebody new and worth having along. */
function wants(w) { const o = w.near, N = w.quest.now, P = w.save.pack; if (N?.kind === 'join') return true; return !P.some(f => f.kind === o.kind.id) && P.length < 12; }
/** The two strongest come along; if anybody is still to teach something, one of those. */
function best(w) { const L = [...w.save.pack].sort((a, b) => b.level - a.level).slice(0, 2).map(f => f.uid); if (!L.length || L.every(u => w.save.with.includes(u))) return; w.save.with = L; w.callPack(); }
function goal(w, g) { const N = w.quest.now; if (!N) return null; if (N.kind === 'learn') { const c = w.bodies.filter(b => !b.tame && b.up && !b.asleep && !b.guards && b.level <= w.you.level + 2 && b.brain.mode !== 'away' && Land.landAt(b.x, b.z).id === 'valley').sort((a, b) => w.you.dist(a) - w.you.dist(b))[0]; return c || g; } if (N.kind === 'old' && !g.far) return w.you.level >= N.level - 2 ? g : near(w) || g; return g; }
const near = w => w.bodies.filter(b => !b.tame && b.up && !b.asleep && !b.guards && b.brain.mode !== 'away' && Land.landAt(b.x, b.z) === Land.landAt(w.you.x, w.you.z)).sort((a, b) => w.you.dist(a) - w.you.dist(b))[0];

if (process.argv[1].endsWith('journey.mjs')) {
    const [kind = 'burrl', seed = 1, skill = 0.6] = process.argv.slice(2), avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
    console.log('step            min  fights beat falls  level  want  theirs  friends');
    const R = journey({ kind, seed: +seed, skill: +skill, log: r => console.log(`${r.id.padEnd(14)} ${(r.t / 60).toFixed(1).padStart(5)} ${String(r.fights).padStart(5)} ${String(r.beat).padStart(5)} ${String(r.falls).padStart(4)}${r.winds ? '+' + r.winds : '  '} ${String(r.from).padStart(3)}→${String(r.to).padEnd(3)} ${String(r.want).padStart(3)}  ${avg(r.foes).toFixed(1).padStart(5)}   ${r.pack.join(',')}`) });
    console.log(R.stuck ? `STUCK: ${R.stuck}` : R.over ? 'the year goes round again' : 'ran out of time', `after ${(R.t / 60).toFixed(0)} minutes, ${R.reduce((a, r) => a + r.falls, 0)} falls, ${QUEST.reduce((a, c) => a + c.steps.length, 0)} steps`); process.exit(R.over ? 0 : 1);
}
