// ============================================================
// QUEST — keeps your place in the story (data/quest.js) and says when a step is done
// ============================================================
// Kept in the save as { c: chapter, s: step, n: how far into it, got: [points reached], heard: chapter talked }. It listens to the same events
// everybody else does, so nothing in the fights knows about it. What it does itself: puts a guard at a stone, sends the waves of a `hold`.
//   .now  the step, or null when the story is over    .goal() → { say, x, z, more } what the screen shows    events: quest · talk · chapter
// ============================================================
import { QUEST, FREE } from '../data/quest.js';
import { WORLD, STONE, HOMES, landOfOld, LAND } from '../data/lands.js';
import { GROWTH } from '../data/feel.js';

export const newQuest = () => ({ c: 0, s: 0, n: 0, got: [], heard: -1 });
export class Quest {
    constructor(world) { this.w = world; this.q = world.save.quest || (world.save.quest = newQuest()); this.wave = null; this.wait = 0; }
    get chapter() { return QUEST[this.q.c] || null; }
    get now() { return this.chapter?.steps[this.q.s] || null; }
    get over() { return this.q.c >= QUEST.length; }
    /** The light the story asks for in the valley, if any. */
    get mood() { return this.chapter?.mood || null; }

    /** Something happened (every world event comes through here). */
    hear(e) {
        const N = this.now, Q = this.q; if (!N) return;
        if (N.kind === 'beat' && e.type === 'beaten' && (!N.who || e.who.kind.id === N.who)) { Q.n++; this.tell(); }
        if (N.kind === 'join' && e.type === 'trialend' && e.won && (!N.land || livesIn(e.who.kind.id, N.land))) { Q.n++; }
    }
    tell() { this.w.say('quest', { step: this.now, n: this.q.n }); }
    step(dt) {
        const W = this.w, Y = W.you, Q = this.q; if (this.over) return;
        if (Q.heard < Q.c && !W.trial) { Q.heard = Q.c; const C = this.chapter; W.say('chapter', { chapter: C, first: Q.c === 0 }); if (C.talk) W.say('talk', C.talk); this.begin(); return; }
        if ((this.wait -= dt) > 0 || W.trial || !Y.up) return; const N = this.now; if (!this.began) this.begin();
        const by = (p, r) => Math.hypot(p.x - Y.x, p.z - Y.z) < r; let done = false;
        switch (N.kind) {
        case 'beat': done = Q.n >= N.n; break;
        case 'join': done = Q.n >= N.n || (N.land ? W.save.pack.some(f => livesIn(f.kind, N.land)) : W.save.pack.length >= N.n); break;
        case 'learn': done = W.save.pack.some(f => f.taught?.length); break;
        case 'reach': done = by(N.at, N.r); break;
        case 'stone': done = W.save.stones.includes(N.stone); break;
        case 'talk': done = by(WORLD[N.with], 6); break;
        case 'gather': N.points.forEach((p, i) => { if (!Q.got.includes(i) && by(p, 2.4)) { Q.got.push(i); W.say('found', { x: p.x, z: p.z, n: Q.got.length, of: N.points.length, what: 'light' }); } }); done = Q.got.length >= N.points.length; break;
        case 'track': { const i = Q.got.length; if (i < N.points.length) { if (by(N.points[i], 3)) { Q.got.push(i); W.say('found', { ...N.points[i], n: i + 1, of: N.points.length, what: 'track' }); } } else if (N.guard) { if (!this.guard) this.guard = W.named(N.guard, N.points[N.points.length - 1], 'track'); done = Q.n > 0 || this.guard.state === 'winded'; } else done = true; break; }
        case 'hold': done = this.hold(N, dt); break;
        case 'old': done = N.old === 'lull' ? !!W.save.lull : W.save.old.includes(N.old); if (!done && N.old === 'lull') W.bringLull(); break;
        }
        if (done) this.finish(N);
    }
    /** Waves come one after another while you stay near; go too far and the wave you left starts again. */
    hold(N, dt) {
        const W = this.w, Y = W.you, Q = this.q, d = Math.hypot(N.at.x - Y.x, N.at.z - Y.z), H = this.wave;
        if (!H) { if (d < 9 && !W.fighting) this.send(N, Q.n); return false; }
        if (d > 34) { for (const b of H) if (W.bodies.includes(b) && !b.tame) W.remove(b); this.wave = null; return false; }
        let left = 0; for (const b of H) if (!b.freed && !b.tame && W.bodies.includes(b)) { left++; if (b.dist(Y) > 23) { const a = W.r() * 6.283; Object.assign(b, W.stand(Y.x + Math.sin(a) * 11, Y.z + Math.cos(a) * 11)); } if (b.up && b.brain.mode !== 'fight') { b.brain.mode = 'fight'; b.brain.wait = 1; b.foe = Y; } } if (left) return false;
        if ((this.rest = (this.rest ?? 2.2) - dt) > 0) return false; this.rest = undefined; this.wave = null; Q.n++; if (Q.n < N.waves.length) { this.send(N, Q.n); return false; }
        if (N.stone) W.wakeStone(N.stone); return true;
    }
    send(N, i) { const W = this.w; this.wave = N.waves[i].map(([kind, level], k) => { const a = W.r.in(-0.5, 0.5) + k * 1.4 + i * 2, p = { x: N.at.x + Math.sin(a) * 13, z: N.at.z - Math.cos(a) * 13 }; const b = W.add({ kind, level, ...W.stand(p.x, p.z) }); b.home = { x: N.at.x, z: N.at.z }; b.lulled = true; b.sent = true; b.brain = { mode: 'fight', wait: 1.4 + k }; b.foe = W.you; return b; }); W.say('wave', { n: i + 1, of: N.waves.length, x: N.at.x, z: N.at.z }); }
    begin() { this.began = true; this.guard = null; this.wave = null; const N = this.now; if (N) this.w.say('quest', { step: N, fresh: true, n: this.q.n }); }
    finish(N) {
        const W = this.w, Q = this.q, C = this.chapter; if (N.talk) W.say('talk', N.talk); W.say('stepdone', { step: N });
        // Never left behind: a share of your next level for every step, and as much more as it takes to be where the next one expects you.
        W.reward(GROWTH.step, N.level); Q.s++; Q.n = 0; Q.got = []; this.wait = 0.5; this.guard = null; this.wave = null;
        if (Q.s >= C.steps.length) { Q.c++; Q.s = 0; if (C.after) W.say('talk', C.after); if (this.over) { W.say('ending'); this.began = false; return; } } this.began = false; if (!this.now) return; if (Q.heard >= Q.c) this.begin();
    }
    /** Where to go and what to do, for the screen. */
    goal() {
        const N = this.now, W = this.w, Q = this.q; if (!N) return { say: FREE.say, free: true }; let at = N.at, more = '';
        if (N.kind === 'stone') { at = STONE[N.stone]; const g = W.guards.get(N.stone); if (g && !W.save.stones.includes(N.stone) && Math.hypot(at.x - W.you.x, at.z - W.you.z) < 22 && g.state !== 'winded') more = `${g.name} is in the way`; }
        if (N.kind === 'beat' && N.n > 1) more = `${Q.n} of ${N.n}`; if (N.kind === 'gather') { const L = N.points.filter((_, i) => !Q.got.includes(i)); at = nearest(L, W.you); more = `${Q.got.length} of ${N.points.length}`; }
        if (N.kind === 'track') { at = N.points[Math.min(Q.got.length, N.points.length - 1)]; if (Q.got.length >= N.points.length && N.guard) more = `${N.guard.name} is in the way`; } if (N.kind === 'talk') at = WORLD[N.with]; if (N.kind === 'hold') more = this.wave ? `${Q.n + 1} of ${N.waves.length}` : '';
        if (N.kind === 'old') { const l = landOfOld(N.old); at = l ? l.ring : WORLD.last; const lv = l ? l.old.level : WORLD.last.level; if (W.you.level < lv - 2) more = `Level ${lv}. You're ${W.you.level}`; }
        // Whoever is nearest will do, if the step is only about somebody.
        if ((N.kind === 'beat' || N.kind === 'join') && at) { const land = N.land || this.chapter.land, c = W.bodies.filter(b => !b.tame && !b.asleep && b.state !== 'gone' && !b.kind.guardian && (!N.who || b.kind.id === N.who) && b.brain.mode !== 'away' && inLand(b, LAND[land])); const b = nearest(c, W.you); if (b) at = b; }
        // In another land: the way there first.
        if (at) { const w = wayTo(W.you, at); if (w) return { say: N.say, more, x: w.x, z: w.z, far: at, step: N }; } return { say: N.say, more, x: at?.x, z: at?.z, step: N };
    }
}
const livesIn = (kind, land) => LAND[land].homes.some(h => h.kind === kind) && !LAND.valley.homes.some(h => h.kind === kind);
const nearest = (L, p) => { let b = null, m = 1e9; for (const o of L) { const d = Math.hypot(o.x - p.x, o.z - p.z); if (d < m) { m = d; b = o; } } return b; };
const inLand = (p, l) => Math.hypot(p.x - l.x, p.z - l.z) < l.edge + 22;
/** The next pass to go through to get from a to b, or null if they're in the same land. */
export function wayTo(a, b) {
    const V = WORLD.lands[0], of = p => WORLD.lands.reduce((m, l) => Math.hypot(p.x - l.x, p.z - l.z) - l.edge < Math.hypot(p.x - m.x, p.z - m.z) - m.edge ? l : m, V), A = of(a), B = of(b); if (A === B) return null;
    const w = WORLD.ways.find(w => w.to_ === (A === V ? B.id : A.id)), end = A === V ? w.to : w.from; return Math.hypot(end.x - a.x, end.z - a.z) < 6 ? null : end;
}
void HOMES;
