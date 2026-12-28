// A player for the tests: sees a warning late, dodges some of the time, uses its moves, wins creatures over if asked.
import { World, newSave } from '../src/sim/world.js';
import { MOVES } from '../src/data/moves.js';
import { angle } from '../src/sim/body.js';
import { rng } from '../src/sim/rng.js';
export const DT = 1 / 60;
export class Bot {
    constructor(w, { skill = 0.6, seed = 5 } = {}) { this.w = w; this.skill = skill; this.r = rng(seed); this.saw = null; this.wait = 0; }
    /** One step of fighting `foe`. */
    fight(foe) {
        const w = this.w, Y = w.you, d = Y.gap(foe), a = angle(foe.x - Y.x, foe.z - Y.z); this.wait -= DT; Y.foe = foe;
        const G = 1.2; w.input = { x: Math.sin(a) * (d > G ? 1 : 0), z: Math.cos(a) * (d > G ? 1 : 0) };
        for (const o of w.bodies) if (!o.tame && o.act?.phase === 'tell' && o.act.target === Y && this.saw !== o.act && o.act.t > o.act.tell * 0.55 && Y.gap(o) < o.act.m.reach + 1) { this.saw = o.act; if (this.r() < this.skill) { const s = this.r() < 0.5 ? 1 : -1; Y.dodge(Math.cos(a) * s, -Math.sin(a) * s); return; } }
        for (const q of w.bolts) if (!q.by.tame && Math.hypot(q.x - Y.x, q.z - Y.z) < 3.2 && this.saw !== q && !q.hit.has(Y)) { this.saw = q; if (this.r() < this.skill) { Y.dodge(q.dz, -q.dx); return; } }
        if (this.wait > 0) return; if (w.save.cry >= 100) w.callOut();
        const slots = [0, 1, 2, 3].filter(i => Y.can(i) && MOVES[Y.moves[i]].kind !== 'guard').filter(i => { const m = MOVES[Y.moves[i]]; return m.kind === 'mend' ? Y.hp < Y.max * 0.5 : d < m.reach * 0.8; });
        if (slots.length && this.r() < 0.5) { Y.use(slots[Math.floor(this.r() * slots.length)]); this.wait = 0.45; } else if (d < 1.7) { Y.strike(); this.wait = 0.33; }
    }
    /** One step of a trial, done well (skill) or badly. */
    trial(good = true) {
        const T = this.w.trial, Y = this.w.you, o = T.of;
        if (T.how === 'proud') { this.bowT = T.pose === 'bow' ? (this.bowT || 0) + DT : 0; this.w.input = { x: 0, z: 0, hold: good ? !(this.bowT > 0.35) : T.pose === 'up' }; }
        else if (T.how === 'shy') { const x = T.from.x - o.x || Y.x - o.x, z = Y.z - o.z, l = Math.hypot(Y.x - o.x, z) || 1, k = T.pose === 'halt' && good ? 0 : good ? 0.62 : 1; void x; this.w.input = { x: (Y.x - o.x) / l * k, z: z / l * k, hold: false }; if (good && Y.gap(o) > 4.5) this.w.input.x = this.w.input.z = 0; }
        else { const l = Y.dist(o) || 1; this.w.input = { x: good ? (o.x - Y.x) / l : 0, z: good ? (o.z - Y.z) / l : 0, hold: false }; if (good && Y.gap(o) < 2.2 && Y.breath > 30) Y.dodge(o.x - Y.x, o.z - Y.z); }
    }
}
/** A world with nobody in it but you and whoever is put there. */
export function ring({ kind = 'burrl', level = 1, seed = 1, foes = [], friends = [] }) {
    const save = newSave(kind); save.you.level = level; friends.forEach((f, i) => { save.pack.push({ uid: i + 1, kind: f.kind, level: f.level, xp: 0, moves: f.moves || undefined, wins: 0 }); save.with.push(i + 1); }); for (const p of save.pack) p.moves = p.moves || null;
    save.uid = friends.length; for (const p of save.pack) if (!p.moves) delete p.moves;
    const w = new World({ save, seed, peaceful: true }); w.you.x = 0; w.you.z = 26; for (const f of w.pack) { f.x = 2; f.z = 27; }
    const out = foes.map((f, i) => { const b = w.add({ kind: f.kind, level: f.level, x: -3 + i * 3, z: 18 }); b.home = { x: 0, z: 18 }; b.brain.mode = 'fight'; b.foe = w.you; return b; });
    return { w, foes: out };
}
