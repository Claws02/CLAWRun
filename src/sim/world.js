// ============================================================
// WORLD — the valley at work: who is in it, what lands on whom, who gives in, who grows
// ============================================================
// The whole game with no picture and no sound: `new World({ save, seed })`, then `step(1/60)` with `input` set. What happened is left
// in `events` for the view, the sound and the HUD to answer (they never change anything here). qa/unit.mjs and qa/balance.mjs play it in Node.
//
//   input: { x, z }  the stick, in the world's directions       hold: the win-over button is down
//   you.strike() · you.dodge(x, z) · you.use(slot) · cry() · approach() · leave()
// ============================================================
import { MOVES } from '../data/moves.js';
import { against, STATUS } from '../data/elements.js';
import { FEEL, GROWTH } from '../data/feel.js';
import { VALLEY, season } from '../data/valley.js';
import { CREATURES } from '../creatures/index.js';
import { Body, angle, turnTo } from './body.js';
import { think } from './brain.js';
import { Trial } from './trial.js';
import { rng } from './rng.js';
import * as Land from './land.js';

export class World {
    constructor({ save, seed = 1, peaceful = false }) {
        this.save = save; this.r = rng(seed); this.t = 0; this.events = []; this.bodies = []; this.bolts = []; this.zones = []; this.trial = null; this.input = { x: 0, z: 0, hold: false };
        this.cry = 0; this.nests = []; this.guardian = null; this.peaceful = peaceful;
        const me = save.you, at = save.at || VALLEY.start;
        this.you = this.add({ kind: me.kind, level: me.level, x: at.x, z: at.z, side: 'you', moves: me.moves }); this.you.face = Math.PI;
        this.callPack();
        if (!peaceful) { for (const h of VALLEY.homes) for (let i = 0; i < h.n; i++) this.nests.push({ h, i, body: null, wait: 0 }); this.fill(true); }
    }
    get season() { return season(this.save.season || 0); }
    add(o) { const b = new Body(this, o); this.bodies.push(b); return b; }
    remove(b) { const i = this.bodies.indexOf(b); if (i >= 0) this.bodies.splice(i, 1); this.events.push({ type: 'left', who: b }); }
    say(type, o = {}) { this.events.push({ type, ...o }); }
    get pack() { return this.bodies.filter(b => b.side === 'pack'); }
    foes(a, b) { return a !== b && a.tame !== b.tame && !(b.state === 'trial' || a.state === 'trial'); }

    /** The friends who run with you, beside you. */
    callPack() {
        for (const b of this.pack) this.remove(b);
        (this.save.with || []).forEach((uid, i) => { const f = this.save.pack.find(p => p.uid === uid); if (!f) return; const y = this.you, s = i ? 1 : -1, b = this.add({ kind: f.kind, level: f.level, side: 'pack', moves: f.moves, uid, x: y.x + s * 1.8, z: y.z + 1.6 }); b.face = y.face; });
    }

    // ---- who is about --------------------------------------------------------------------------------------------
    fill(all = false) {
        for (const n of this.nests) {
            if (n.body && this.bodies.includes(n.body)) continue; n.body = null;
            if (!all && ((n.wait -= 1) > 0 || Math.hypot(n.h.x - this.you.x, n.h.z - this.you.z) < 34)) continue;
            const h = n.h, a = this.r() * 6.283, b = this.add({ kind: h.kind, level: this.r.int(h.level[0], h.level[1]) + this.season.more, x: h.x + Math.cos(a) * 2.5 * (n.i + 0.4), z: h.z + Math.sin(a) * 2.5 * (n.i + 0.4) });
            b.home = { x: h.x, z: h.z }; b.face = this.r() * 6.283; n.body = b; n.wait = FEEL.respawn;
        }
        if (!this.guardian && !this.peaceful) { const g = VALLEY.guardian, b = this.guardian = this.add({ kind: g.kind, level: g.level + this.season.more, x: VALLEY.ring.x, z: VALLEY.ring.z - 4 }); b.asleep = true; b.home = { x: b.x, z: b.z }; }
    }

    step(dt) {
        this.t += dt; const Y = this.you;
        if (Y.up && !this.trial) { Y.want.x = this.input.x; Y.want.z = this.input.z; } else if (!this.trial) { Y.want.x = Y.want.z = 0; }
        if (this.trial) this.trial.step(dt, this.input);
        for (const b of [...this.bodies]) { if (!b.you && b.up) think(b, dt); b.step(dt); }
        this.apart(); this.flying(dt); this.laid(dt); this.down(dt);
        const s = Math.floor(this.t); if (s !== this.sec) { this.sec = s; if (!this.peaceful) this.fill(); }
        // The fight you're in: whoever is after you or yours, or you after them.
        const F = this.bodies.filter(b => !b.tame && b.up && b.brain.mode === 'fight' && b.dist(Y) < FEEL.leash); if (F.length && !this.fighting) this.say('fight', { with: F[0] }); if (!F.length && this.fighting) this.say('calm'); this.fighting = F.length > 0; this.foesNow = F;
        const P = Land.place(Y.x, Y.z); if (P !== this.placeNow) { this.placeNow = P; this.say('place', { place: P }); }
    }

    // Bodies don't stand in each other.
    apart() {
        const B = this.bodies;
        for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
            const a = B[i], b = B[j]; if (a.state === 'gone' || b.state === 'gone') continue;
            const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), m = (a.r + b.r) * 0.92; if (d >= m) continue;
            if (a.act?.m?.safe || b.act?.m?.safe) continue;
            const w = b.r ** 2 / (a.r ** 2 + b.r ** 2), k = d > 1e-3 ? (m - d) / d * 0.6 : 0.1; a.x -= dx * k * w; a.z -= dz * k * w; b.x += dx * k * (1 - w); b.z += dz * k * (1 - w);
        }
    }

    // ---- moves, as they go ------------------------------------------------------------------------------------------
    acting(b, dt) {
        const a = b.act, m = a.m; a.t += dt;
        const near = (reach, arc, f) => { for (const o of this.bodies) if (this.foes(b, o) && o.up && !a.hit.has(o) && b.gap(o) < reach && (arc >= 360 || Math.abs(turnTo(b.face, angle(o.x - b.x, o.z - b.z))) < arc * Math.PI / 360 + Math.atan2(o.r, b.dist(o)))) f(o); };
        const end = (rest = 0.28) => { a.phase = 'after'; a.t = 0; a.rest = rest * (b.tame ? 0.7 : 1.5); };
        if (a.phase === 'after') { a.k = a.t / a.rest; if (a.t >= a.rest) b.act = null; return; }
        if (a.kind === 'strike') {
            a.k = a.t / a.secs; if (!a.done && a.t >= a.tell) { a.done = true; near(m.reach, m.arc, o => { a.hit.add(o); const c = FEEL.chain.times[b.chain]; if (this.hit(b, o, { power: m.power * c, el: 'plain', knock: a.last ? 7 : 2, strike: true })) { b.breath = Math.min(100, b.breath + FEEL.breath.strike); } }); }
            if (a.t >= a.secs) b.act = null; return;
        }
        if (a.kind === 'dodge') { a.k = a.t / a.secs; const v = FEEL.dodge.speed * Math.cos(Math.min(1, a.k) * 1.25); b.vx = a.dx * v; b.vz = a.dz * v; if (a.t >= a.secs) b.act = null; return; }
        if (a.phase === 'tell') {
            a.k = Math.min(1, a.t / a.tell); if (a.t < a.tell) return;
            a.phase = 'go'; a.t = 0; a.k = 0; b.face = a.face; b.say('go', { move: a.id, act: a });
            const s = Math.sin(a.face), c = Math.cos(a.face);
            if (m.kind === 'bolt') { for (let i = 0; i < (m.count || 1); i++) { const g = a.face + (i - ((m.count || 1) - 1) / 2) * (m.spread || 0) * Math.PI / 180; this.bolts.push({ by: b, a, m, id: a.id, x: b.x + Math.sin(g) * b.r, z: b.z + Math.cos(g) * b.r, y: 0.7 * b.size, dx: Math.sin(g), dz: Math.cos(g), left: m.reach, r: m.width * (b.kind.guardian ? 2 : 1), hit: new Set() }); } return end(0.22); }
            if (m.kind === 'wave') { const n = b.kind.guardian ? [-0.55, 0, 0.55] : [0], hit = new Set(); for (const g of n) this.bolts.push({ by: b, a, m, id: a.id, wave: true, x: b.x + s * b.r, z: b.z + c * b.r, y: 0, dx: Math.sin(a.face + g), dz: Math.cos(a.face + g), left: m.reach * (b.kind.guardian ? 1.5 : 1), r: m.width, hit }); this.say('quake', { x: b.x, z: b.z, k: b.kind.guardian ? 1 : 0.5 }); return end(0.4); }
            if (m.kind === 'zone') { const spots = b.kind.guardian ? this.bodies.filter(o => this.foes(b, o) && o.up && b.dist(o) < 20) : [a.at]; for (const p of spots) { const lead = p.vx ? 0.35 : 0, x = (p.x ?? p.x) + (p.vx || 0) * lead, z = p.z + (p.vz || 0) * lead; this.zones.push({ by: b, a, m, id: a.id, x, z, r: m.width * (b.kind.guardian ? 1.35 : 1), t: -m.after, n: 0, hit: new Set() }); } return end(0.3); }
            if (m.kind === 'guard') b.guard = { t: 0, m, a };
            if (m.lift) b.vy = 5;
            return;
        }
        // go
        const big = b.kind.guardian ? 1.9 : 1;
        if (m.kind === 'lunge') {
            const secs = m.reach * (b.kind.guardian ? 1.5 : 1) / m.speed; a.k = a.t / secs; const v = m.speed * (a.k < 0.85 ? 1 : (1 - a.k) / 0.15); b.vx = Math.sin(a.face) * Math.max(0, v); b.vz = Math.cos(a.face) * Math.max(0, v); if (m.safe) b.safe = Math.max(b.safe, 0.05);
            let stop = false; near(m.width * 0.55 * big, 230, o => { a.hit.add(o); this.hit(b, o, { ...m, move: a.id, times: a.times, edge: a.edge, dir: a.face }); if (!m.pierce) stop = true; });
            if (m.heavy && b.bump && b.bump.t !== 'hill') { this.daze(b, 1.5, b); b.say('crash', { prop: b.bump }); this.hurt(b, b.max * (b.kind.guardian ? 0.03 : 0.07), { from: b, el: 'plain', soft: true, low: 1 }); b.act = null; b.vx *= -0.3; b.vz *= -0.3; return; }
            if (stop) { b.vx *= 0.15; b.vz *= 0.15; return end(0.3); } if (a.t >= secs) { b.vx *= 0.3; b.vz *= 0.3; end(m.heavy ? 0.45 : 0.25); }
        } else if (m.kind === 'burst') {
            a.k = a.t / 0.3; near(m.reach * big * Math.min(1, 0.45 + a.k * 0.6), 360, o => { a.hit.add(o); this.hit(b, o, { ...m, move: a.id, times: a.times, edge: a.edge }); }); if (a.t >= 0.3) end(0.3);
        } else if (m.kind === 'cone') {
            const secs = Math.max(0.12, m.secs); a.k = a.t / secs; const n = Math.min(m.ticks, 1 + Math.floor(a.k * m.ticks)); if (n > a.n) { a.n = n; a.hit.clear(); near(m.reach * big, m.arc, o => { a.hit.add(o); this.hit(b, o, { ...m, power: m.power / m.ticks, move: a.id, times: a.times, edge: a.edge && n === 1, tick: n > 1, dir: a.face }); }); } if (a.t >= secs) end(0.3);
        } else if (m.kind === 'guard') { a.k = a.t / m.secs; b.guard && (b.guard.t = a.t); if (a.t >= m.secs) { b.guard = null; end(0.15); } }
        else if (m.kind === 'mend') { a.k = a.t / m.secs; const n = Math.min(m.ticks, 1 + Math.floor(a.k * m.ticks)); if (n > a.n) { a.n = n; for (const o of this.bodies) if (o.tame === b.tame && o.up && b.dist(o) < m.reach) { const v = m.power / m.ticks * b.might; o.hp = Math.min(o.max, o.hp + v); o.status.burning = 0; this.say('mend', { who: o, x: o.x, z: o.z, amount: v }); } } if (a.t >= m.secs) end(0.15); }
    }
    flying(dt) {
        this.bolts = this.bolts.filter(q => {
            const v = q.m.speed * dt; q.x += q.dx * v; q.z += q.dz * v; q.left -= v; q.y = q.wave ? 0 : Math.max(0.35, q.y - dt * 0.4);
            for (const o of this.bodies) if (this.foes(q.by, o) && o.up && !q.hit.has(o) && Math.hypot(o.x - q.x, o.z - q.z) < o.r + q.r) { q.hit.add(o); this.hit(q.by, o, { ...q.m, move: q.id, times: q.a.times, edge: q.a.edge, dir: angle(q.dx, q.dz), far: true }); if (!q.m.pierce && !(q.slipped === o)) { this.say('burst', { move: q.id, x: q.x, z: q.z, y: q.y }); return false; } }
            const p = q.wave ? null : Land.push(q.x, q.z, 0.05, true); if (p?.hit) { this.say('burst', { move: q.id, x: q.x, z: q.z, y: q.y, on: p.hit }); return false; }
            return q.left > 0;
        });
    }
    laid(dt) {
        this.zones = this.zones.filter(q => {
            q.t += dt; if (q.t < 0) return true; const secs = q.m.secs || 0.5;
            if (!q.up) { q.up = true; this.say('zone', { zone: q, move: q.id, x: q.x, z: q.z }); }
            const n = Math.min(q.m.ticks, 1 + Math.floor(q.t / secs * q.m.ticks)); if (n > q.n) { q.n = n; q.hit.clear(); }
            for (const o of this.bodies) if (this.foes(q.by, o) && o.up && !q.hit.has(o) && Math.hypot(o.x - q.x, o.z - q.z) < q.r + o.r * 0.5) { q.hit.add(o); this.hit(q.by, o, { ...q.m, power: q.m.power / q.m.ticks, move: q.id, times: q.a.times, edge: q.a.edge && q.n === 1, tick: q.n > 1, far: true }); }
            return q.t < secs;
        });
    }

    // ---- what a blow does ------------------------------------------------------------------------------------------------
    /** `b` lands something on `o`. False if it got out of the way or was turned aside. */
    hit(b, o, { power, el = 'plain', knock = 0, move = null, times = 1, sets = null, cash = null, strike = false, edge = false, tick = false, dir = null, far = false, breaks = false }) {
        if (o.safe > 0) {
            if (o.act?.kind === 'dodge' && !o.slipped && !strike) { o.slipped = true; o.breath = Math.min(100, o.breath + FEEL.slip.breath); o.edge = FEEL.slip.edge; if (o.you) this.fillCry(FEEL.cry.slip); o.say('slip', { from: b }); }
            return false;
        }
        const g = o.guard; if (g && !breaks) {
            const front = Math.abs(turnTo(o.face, angle(b.x - o.x, b.z - o.z))) < 2;
            if (front) { const sharp = g.t < 0.32; o.say('block', { from: b, sharp }); this.hurt(o, power * 0.15 * b.might / o.hide, { from: b, el, soft: true }); if (!far) { this.hurt(b, g.m.power * o.might / b.hide * (sharp ? 1.6 : 1), { from: o, el: 'plain' }); this.shove(b, o, g.m.knock); if (sharp) this.daze(b, g.m.sets.secs, o); } if (sharp && o.you) this.fillCry(FEEL.cry.slip); return false; }
        }
        const e = against(el, o.kind.el); let k = e, combo = null;
        if (cash && o.status[cash.on] > 0 && !tick) { k *= cash.times; combo = cash; o.status[cash.on] = 0; if (b.tame) this.fillCry(FEEL.cry.combo); o.say('combo', { says: cash.says, by: b, status: cash.on }); }
        if (o.status.dazed > 0) k *= 1.15;
        const dmg = power * k * times * b.might / o.hide * this.r.in(0.94, 1.06);
        if (breaks && o.act && o.act.phase === 'tell' && !o.kind.guardian) { o.act = null; o.say('broken'); }
        if (sets) this.mark(o, sets.on, sets.secs, b);
        o.brain.from = b; this.hurt(o, dmg, { from: b, el, strong: e > 1, weak: e < 1, combo, edge, strike, move, tick });
        if (o.up && knock) this.shove(o, dir === null ? b : { x: o.x - Math.sin(dir), z: o.z - Math.cos(dir) }, knock * (tick ? 0.5 : 1));
        return true;
    }
    mark(o, on, secs, by) {
        if (on === 'dazed') return this.daze(o, secs, by);
        if (o.kind.guardian && on === 'rooted') secs *= 0.35;
        if (on === 'soaked') { if (o.status.burning > 0) { o.status.burning = 0; o.say('steam'); } } if (on === 'burning' && o.status.soaked > 0) { o.status.soaked = 0; o.say('steam'); return; }
        if (!(o.status[on] > 0)) o.say('status', { status: on }); o.status[on] = Math.max(o.status[on], secs); o.by[on] = by;
    }
    daze(o, secs, by) { if (o.kind.guardian) { secs = by === o ? secs * 1.6 : secs * 0.3; } if (o.dazeAgain > this.t) secs *= 0.4; o.dazeAgain = this.t + 4; if (secs < 0.15) return; o.status.dazed = Math.max(o.status.dazed, secs); if (o.act && o.act.phase !== 'after') { o.act = null; o.guard = null; } o.say('status', { status: 'dazed', secs }); }
    shove(o, from, k) { const d = Math.hypot(o.x - from.x, o.z - from.z) || 1, m = k / (o.kind.guardian ? 6 : 0.6 + 0.4 * o.size * (o.kind.r / 0.5)); o.vx += (o.x - from.x) / d * m; o.vz += (o.z - from.z) / d * m; }
    hurt(o, dmg, { from = null, el = 'plain', soft = false, low = 0, ...rest } = {}) {
        if (!o.up || o.asleep) return; if (o.you && this.mercy) dmg *= 0.6;
        o.hp = Math.max(low, o.hp - dmg); o.calmT = 0; o.flash = soft ? 0.35 : 1;
        o.say('hurt', { amount: dmg, from, el, soft, y: 1.1 * o.size, ...rest });
        if (o.you) this.fillCry(dmg / o.max * 100 * 0.35); else if (from?.tame) this.fillCry(dmg / o.max * 100 * FEEL.cry.hurt * (o.kind.guardian ? 1.4 : 0.45));
        if (o.hp <= 0) return this.beaten(o, from);
        if (!soft && !o.kind.guardian && dmg > o.max * (o.tame ? 0.08 : FEEL.flinchAt) && !(o.act?.phase === 'go') && !o.guard) { const heavy = dmg > o.max * 0.22; if (o.act?.phase === 'tell' && !heavy && !o.tame) return; o.act = null; o.state = 'hurt'; o.hurtT = heavy ? FEEL.heavyHurt : FEEL.hurt; }
    }
    fillCry(n) { const was = this.save.cry || 0; if (!this.pack.length) return; this.save.cry = Math.min(FEEL.cry.full, was + n); if (was < FEEL.cry.full && this.save.cry >= FEEL.cry.full) this.say('cryready'); }
    /** You call; every friend goes at once, with the move that suits, half as hard again. */
    callOut() {
        const Y = this.you; if ((this.save.cry || 0) < FEEL.cry.full || !Y.up || Y.helpless) return false; const foe = Y.aim(20); if (!foe) return false;
        this.save.cry = 0; Y.face = angle(foe.x - Y.x, foe.z - Y.z); Y.guard = null; Y.act = { kind: 'cry', phase: 'after', t: 0, rest: 0.6, k: 0, m: null, face: Y.face, hit: new Set() }; Y.say('cry'); Y.breath = 100; Y.edge = FEEL.slip.edge;
        this.pack.forEach((f, i) => { if (!f.up) return; f.brain.call = { at: this.t + 0.25 + i * 0.55, foe }; });
        return true;
    }

    // ---- beaten --------------------------------------------------------------------------------------------------------------
    beaten(o, by) {
        o.act = null; o.guard = null; for (const k in o.status) o.status[k] = 0; o.state = 'winded'; o.windT = FEEL.winded; o.vx = o.vz = 0;
        if (o.you) { o.windT = 3.2; this.say('youdown', { by }); return; }
        if (o.side === 'pack') { o.windT = 10; o.say('frienddown'); return; }
        const n = o.brain; n.mode = 'winded'; this.save.met[o.kind.id] = this.save.met[o.kind.id] || { beat: 0, joined: 0 }; this.save.met[o.kind.id].beat++;
        const got = GROWTH.worth(o.level) * (o.kind.guardian ? 6 : 1); this.grow(got, o);
        for (const f of this.pack) { const p = this.save.pack.find(q => q.uid === f.uid); p.wins = (p.wins || 0) + 1; const H = GROWTH.hearts; if (H.includes(p.wins)) this.say('teaches', { friend: p, body: f }); }
        if (o.kind.guardian) { o.windT = 7; this.say('guardian', { who: o }); } else this.say('beaten', { who: o, by, got });
    }
    grow(xp, from) {
        const give = (rec, body, k) => { rec.xp = (rec.xp || 0) + xp * k; let up = 0; while (rec.level < GROWTH.cap && rec.xp >= GROWTH.next(rec.level)) { rec.xp -= GROWTH.next(rec.level); rec.level++; up++; } if (up) { body.setLevel(rec.level); body.hp = Math.min(body.max, body.hp + body.max * 0.5); body.happy = 1.2; this.say('grew', { who: body, level: rec.level, you: body.you }); } };
        give(this.save.you, this.you, 1); for (const f of this.pack) give(this.save.pack.find(p => p.uid === f.uid), f, GROWTH.friend);
    }
    down(dt) {
        for (const o of [...this.bodies]) {
            if (o.state !== 'winded') continue; if (this.trial?.of === o) continue; o.windT -= dt; if (o.windT > 0) continue;
            if (o.you) { this.home(); continue; }
            if (o.side === 'pack') { o.state = 'idle'; o.hp = o.max * 0.4; o.say('friendup'); continue; }
            if (o.kind.guardian) { this.turnYear(o); continue; }
            this.away(o);
        }
    }
    /** It gets up and goes home. */
    away(o, happy = false) { o.state = 'idle'; o.hp = o.max * 0.35; o.brain.mode = 'away'; o.brain.t = 0; o.brain.wary = 1; o.say('away', { happy }); }
    /** You wake in the den, mended. Nothing is lost. */
    home() {
        const Y = this.you, D = VALLEY.den; this.trial = null; Y.state = 'idle'; Y.hp = Y.max; Y.breath = 100; Y.x = D.x; Y.z = D.z - 2; Y.vx = Y.vz = 0; Y.face = Math.PI; Y.calmT = 9;
        this.bolts = []; this.zones = []; for (const b of this.bodies) if (!b.tame) { if (b.brain.mode === 'fight') { b.brain.mode = 'graze'; b.x = b.home.x; b.z = b.home.z; b.hp = b.max; } b.foe = null; if (b.kind.guardian && !b.asleep) { b.asleep = true; b.hp = b.max; b.phase = 0; } }
        this.callPack(); this.say('home');
    }
    turnYear(o) {
        this.remove(o); this.guardian = null; this.save.season = (this.save.season || 0) + 1; this.save.year = season(this.save.season).year;
        for (const b of [...this.bodies]) if (!b.tame) this.remove(b); for (const n of this.nests) { n.body = null; n.wait = 0; }
        this.home(); this.fill(true); this.say('season', { season: this.season });
    }

    // ---- winning one over -------------------------------------------------------------------------------------------------------
    /** The winded creature you could try to win over now, or null. */
    get near() { const Y = this.you; if (!Y.up || this.trial || this.fighting) return null; let best = null, b = 3.4; for (const o of this.bodies) if (o.state === 'winded' && !o.tame && !o.kind.guardian && o.windT > 0.5) { const d = Y.gap(o); if (d < b) { b = d; best = o; } } return best; }
    approach() { const o = this.near; if (!o) return false; this.trial = new Trial(this, o); this.say('trial', { trial: this.trial, who: o }); return true; }
    leave() { if (!this.trial) return; this.finish(false, 'left'); }
    finish(won, why) {
        const T = this.trial, o = T.of; this.trial = null; o.look = null; this.you.look = null; this.you.state = 'idle';
        if (!won) { this.away(o); this.say('trialend', { won, why, who: o }); return; }
        const met = this.save.met[o.kind.id] = this.save.met[o.kind.id] || { beat: 1, joined: 0 }; met.joined++;
        const f = { uid: (this.save.uid = (this.save.uid || 0) + 1), kind: o.kind.id, level: o.level, xp: 0, moves: o.moves.slice(), wins: 0 }; this.save.pack.push(f);
        const with_ = this.save.with; const room = with_.length < 2; if (room) with_.push(f.uid);
        for (const n of this.nests) if (n.body === o) { n.body = null; n.wait = FEEL.respawn * 1.5; }
        if (room) { o.side = 'pack'; o.uid = f.uid; o.state = 'idle'; o.brain = {}; o.setLevel(o.level); o.hp = o.max; o.happy = 2.4; } else { this.remove(o); }
        this.say('trialend', { won, who: o, friend: f, room });
    }
}

// ---- a save ---------------------------------------------------------------------------------------------------------------
export const SAVE_V = 1;
export const newSave = kind => ({ v: SAVE_V, you: { kind, level: 1, xp: 0, moves: CREATURES[kind].moves.slice(), known: [] }, pack: [], with: [], met: {}, season: 0, cry: 0, uid: 0, at: null, seen: {}, played: 0 });
/** A save from storage, made safe: unknown creatures and moves dropped, numbers in range. Null if there is nothing to keep. */
export function mendSave(s) {
    if (!s || s.v !== SAVE_V || !CREATURES[s.you?.kind]) return null;
    const lv = l => Math.min(GROWTH.cap, Math.max(1, Math.round(+l || 1))), mv = (m, k) => { const a = [...new Set(Array.isArray(m) ? m : [])].filter(x => MOVES[x]); for (const x of CREATURES[k].moves) if (a.length < 4 && !a.includes(x)) a.push(x); return a.slice(0, 4); };
    const n = newSave(s.you.kind); n.you = { kind: s.you.kind, level: lv(s.you.level), xp: Math.max(0, +s.you.xp || 0), moves: mv(s.you.moves, s.you.kind), known: (s.you.known || []).filter(x => MOVES[x]) };
    n.pack = (s.pack || []).filter(p => CREATURES[p?.kind] && p.uid).map(p => ({ uid: p.uid, kind: p.kind, level: lv(p.level), xp: Math.max(0, +p.xp || 0), moves: mv(p.moves, p.kind), wins: Math.max(0, +p.wins || 0), taught: (p.taught || []).filter(x => MOVES[x]) }));
    n.with = (s.with || []).filter(u => n.pack.some(p => p.uid === u)).slice(0, 2); for (const k in s.met || {}) if (CREATURES[k]) n.met[k] = { beat: +s.met[k].beat || 0, joined: +s.met[k].joined || 0 };
    n.season = Math.max(0, Math.floor(+s.season || 0)); n.cry = Math.min(100, Math.max(0, +s.cry || 0)); n.uid = Math.max(+s.uid || 0, ...n.pack.map(p => p.uid), 0); n.seen = { ...(s.seen || {}) }; n.played = +s.played || 0;
    if (s.at && isFinite(s.at.x) && isFinite(s.at.z)) { const p = Land.push(s.at.x, s.at.z, 0.6); n.at = { x: p.x, z: p.z }; }
    return n;
}
/** What a friend can teach you now: one of its moves for each heart, those you don't know. */
export const lessons = (save, f) => { const h = GROWTH.hearts.filter(w => (f.wins || 0) >= w).length, left = h - (f.taught || []).length; return left > 0 ? f.moves.filter(m => !save.you.moves.includes(m) && !save.you.known.includes(m)) : []; };
export function learn(save, f, move, slot) { f.taught = [...(f.taught || []), move]; save.you.known.push(move); setMove(save, move, slot); }
export function setMove(save, move, slot) { const M = save.you.moves, old = M[slot], at = M.indexOf(move); if (at >= 0) { M[at] = old; M[slot] = move; return; } if (old && !save.you.known.includes(old)) save.you.known.push(old); M[slot] = move; }
