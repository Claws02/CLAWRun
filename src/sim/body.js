// ============================================================
// BODY — one creature in the world: what it is, what it can do now, and doing it
// ============================================================
// You, your friends and the wild are the same thing here; only who decides differs (input, or sim/brain.js).
//   body.want = { x, z }   where it is trying to go, -1..1 of its pace
//   strike() dodge(dx, dz) use(slot, target) cry()   → true if it began
// ============================================================
import { CREATURES } from '../creatures/index.js';
import { MOVES, STRIKES } from '../data/moves.js';
import { STATUS } from '../data/elements.js';
import { FEEL, GROWTH } from '../data/feel.js';
import * as Land from './land.js';

let ids = 1;
export const angle = (x, z) => Math.atan2(x, z);
export const turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

export class Body {
    constructor(world, { kind, level = 1, x = 0, z = 0, side = 'wild', moves = null, uid = null, name = null, k: size = 1, heart = 1 }) {
        const k = CREATURES[kind];
        Object.assign(this, { world, id: ids++, uid, kind: k, el: k.fight?.els?.[0] || k.el, name, k: size || 1, heartK: heart, side, x, z, vx: 0, vz: 0, y: 0, vy: 0, face: 0, turn: 0, state: 'idle', t: 0, act: null, foe: null, home: { x, z }, chain: 0, chainT: 9, breath: 100, restT: 0, calmT: 9, edge: 0, flash: 0, safe: 0, guard: null, cry: 0, happy: 0, brain: {} });
        this.status = { soaked: 0, burning: 0, rooted: 0, chilled: 0, dazed: 0 }; this.by = {}; this.want = { x: 0, z: 0 };
        this.moves = (moves || k.moves).slice(0, 4);
        this.setLevel(level); this.hp = this.max;
    }
    setLevel(l) {
        const s = this.kind.stats, had = this.max ? this.hp / this.max : 1;
        this.level = l; this.max = Math.round(s.heart * (1 + GROWTH.heart * (l - 1)) * (this.side === 'wild' && !this.kind.guardian ? FEEL.wildHeart * this.heartK : 1) * (this.you ? 1 + GROWTH.berry * (this.world.save.berries?.length || 0) : 1)); this.hp = this.max * had;
        this.might = s.might * (1 + GROWTH.might * (l - 1)) * (this.side === 'wild' ? FEEL.wildMight : 1); this.hide = s.hide * (1 + GROWTH.hide * (l - 1));
        this.size = this.kind.guardian || this.kind.folk ? this.kind.scale : GROWTH.size(l) * this.k; this.r = this.kind.guardian || this.kind.folk ? this.kind.r : this.kind.r * this.size; this.pace = s.pace;
    }
    get you() { return this.side === 'you'; }
    get tame() { return this.side !== 'wild'; }
    get up() { return this.state !== 'winded' && this.state !== 'gone' && this.state !== 'trial'; }
    get helpless() { return this.status.dazed > 0 || this.state === 'hurt'; }
    get free() { return this.up && !this.helpless && !this.act; }
    dist(o) { return Math.hypot(o.x - this.x, o.z - this.z); }
    gap(o) { return this.dist(o) - this.r - o.r; }
    say(type, o = {}) { this.world.events.push({ type, who: this, x: this.x, z: this.z, ...o }); }

    // ---- beginning things -----------------------------------------------------------------------------------
    can(slot) { const m = MOVES[this.moves[slot]]; return !!m && this.free && this.breath >= m.breath; }
    /** The foe a move would go for: the one you're on, or the nearest near the way you face. */
    aim(reach) {
        let best = null, b = 1e9;
        for (const o of this.world.bodies) if (this.world.foes(this, o) && o.up) { const d = this.gap(o); if (d > reach) continue; const off = Math.abs(turnTo(this.face, angle(o.x - this.x, o.z - this.z))), s = d + off * 2.2 - (o === this.foe ? 3 : 0); if (s < b) { b = s; best = o; } }
        return best;
    }
    use(slot, target = null, { free = false, name = null, times = 1 } = {}) {
        const id = name || this.moves[slot], m = MOVES[id]; if (!m) return false;
        if (!free && !this.can(slot)) { if (this.you && this.free) this.say('nobreath', { slot }); return false; }
        if (free && !this.up) return false;
        if (!free) { this.breath -= m.breath; this.restT = FEEL.breath.rest; }
        target = target || this.aim(m.reach + 3);
        const tell = m.tell * (this.you ? FEEL.yourTell : this.side === 'pack' ? FEEL.friendTell : 1);
        this.act = { kind: m.kind, id, m, slot, phase: 'tell', t: 0, tell, k: 0, target, hit: new Set(), times: times * (this.edge > 0 ? this.edgeTimes || FEEL.slip.times : 1), edge: this.edge > 0, n: 0 };
        if (this.edge > 0 && this.you) this.edge = 0;
        if (target) this.face = angle(target.x - this.x, target.z - this.z);
        this.act.face = this.face; this.act.at = target ? { x: target.x, z: target.z } : { x: this.x + Math.sin(this.face) * Math.min(6, m.reach), z: this.z + Math.cos(this.face) * Math.min(6, m.reach) };
        if (m.kind === 'leap') this.mark_(this.act, target);
        this.say('tell', { move: id, act: this.act });
        return true;
    }
    /** Where a leap comes down: on whoever it is after, no further than it can jump. */
    mark_(a, o) { if (!o) return; const r = a.m.reach * (this.kind.guardian ? 2 : 1), dx = o.x + (o.vx || 0) * 0.25 - this.x, dz = o.z + (o.vz || 0) * 0.25 - this.z, d = Math.hypot(dx, dz) || 1, k = Math.min(1, r / d); a.at = { x: this.x + dx * k, z: this.z + dz * k }; }
    strike() {
        if (!this.free) return false; const C = FEEL.chain; if (this.chainT < C.gap) return false;
        this.chain = this.chainT < C.window ? (this.chain + 1) % 3 : 0; this.chainT = 0;
        const m = STRIKES[this.kind.strike], target = this.aim(3.4);
        if (target) this.face = angle(target.x - this.x, target.z - this.z);
        const reach = target ? Math.min(m.step + 1.4, Math.max(0, this.gap(target) - 0.25)) : m.step;
        this.vx += Math.sin(this.face) * reach * 7; this.vz += Math.cos(this.face) * reach * 7;
        this.act = { kind: 'strike', phase: 'go', t: 0, tell: 0.1, secs: this.chain === 2 ? 0.34 : 0.24, k: 0, side: this.chain % 2 ? -1 : 1, last: this.chain === 2, m, hit: new Set(), done: false };
        this.say('strike', { last: this.chain === 2 });
        return true;
    }
    dodge(dx, dz) {
        const D = FEEL.dodge; if (!this.up || this.helpless || this.status.rooted > 0 || this.breath < D.breath * 0.6 || this.act?.kind === 'dodge') return false;
        if (this.act && this.act.phase !== 'after' && !(this.act.phase === 'tell' && this.you) && this.act.kind !== 'strike') return false;
        const l = Math.hypot(dx, dz); if (l < 0.2) { dx = -Math.sin(this.face); dz = -Math.cos(this.face); } else { dx /= l; dz /= l; }
        this.breath = Math.max(0, this.breath - D.breath); this.restT = D.rest; this.safe = D.safe * (this.you && this.world.gift('oldmizzle')?.safe || 1); this.slipped = false;
        const off = turnTo(this.face, angle(dx, dz));
        this.act = { kind: 'dodge', phase: 'go', t: 0, secs: D.secs, k: 0, dx, dz, side: Math.sin(off), hit: new Set() };
        this.say('dodge'); return true;
    }

    // ---- a step ----------------------------------------------------------------------------------------------
    step(dt) {
        this.t += dt; this.chainT += dt; this.flash = Math.max(0, this.flash - dt * 6); this.safe = Math.max(0, this.safe - dt); this.edge = Math.max(0, this.edge - dt); this.happy = Math.max(0, this.happy - dt);
        const st = this.status; for (const k in st) if (st[k] > 0) { st[k] = Math.max(0, st[k] - dt); if (!st[k]) this.say('cleared', { status: k }); }
        if (st.burning > 0 && this.up) { this.burnT = (this.burnT || 0) - dt; if (this.burnT <= 0) { this.burnT = 0.5; this.world.hurt(this, STATUS.burning.hurt * 0.5 * (this.by.burning?.might || 1), { from: this.by.burning, el: 'fire', soft: true }); } if (Land.water(this.x, this.z) > 0.3) st.burning = 0; }
        if ((this.restT -= dt) < 0) this.breath = Math.min(100, this.breath + FEEL.breath.back * dt * (this.kind.guardian ? 1.2 : this.you && this.world.gift('oldswelter')?.back || 1));
        this.calmT += dt; if (this.up && this.calmT > FEEL.calm && this.hp < this.max) this.hp = Math.min(this.max, this.hp + this.max * FEEL.mend * dt);
        if (this.state === 'hurt' && (this.hurtT -= dt) <= 0) this.state = 'idle';
        let slow = 1; for (const k in st) if (st[k] > 0 && STATUS[k].slow !== undefined) slow = Math.min(slow, STATUS[k].slow);
        const wet = Land.water(this.x, this.z); if (wet > 0.25 && !this.kind.flies && !this.kind.swims) slow *= FEEL.wade;
        if (this.act) this.world.acting(this, dt);
        // moving
        const a = this.act, driven = a && a.phase === 'go' && (a.kind === 'lunge' || a.kind === 'dodge' || a.kind === 'leap');
        let wx = 0, wz = 0;
        if (this.up && !this.helpless && !(a && (a.kind !== 'strike' || a.t < 0.12) && a.kind !== 'mend')) { const l = Math.hypot(this.want.x, this.want.z), k = l > 1 ? 1 / l : 1, P = this.pace * slow * (a ? 0.4 : 1); wx = this.want.x * k * P; wz = this.want.z * k * P; }
        if (!driven) {
            const dx = wx - this.vx, dz = wz - this.vz, d = Math.hypot(dx, dz), m = (Math.hypot(wx, wz) > 0.1 ? FEEL.accel : FEEL.brake) * dt * (this.kind.guardian ? 0.5 : 1); if (d > m) { this.vx += dx / d * m; this.vz += dz / d * m; } else { this.vx = wx; this.vz = wz; }
        }
        if (st.rooted > 0) { this.vx *= 0.6; this.vz *= 0.6; }
        const old = this.face, sp = Math.hypot(this.vx, this.vz);
        if (this.up && !this.helpless) {
            if (a && a.kind !== 'dodge' && a.kind !== 'strike') { if (a.phase === 'tell' && a.target?.up && a.t < a.tell * 0.72) { a.face = angle(a.target.x - this.x, a.target.z - this.z); if (a.kind === 'leap') this.mark_(a, a.target); } this.face += turnTo(this.face, a.face) * Math.min(1, dt * 14); }
            else if (this.look && !a) this.face += turnTo(this.face, this.look) * Math.min(1, dt * 9);
            else if (Math.hypot(wx, wz) > 0.3) this.face += turnTo(this.face, angle(wx, wz)) * Math.min(1, dt * FEEL.turn);
        }
        this.turn = turnTo(old, this.face) / dt; this.speed = sp;
        const p = Land.push(this.x + this.vx * dt, this.z + this.vz * dt, this.r * 0.85, this.kind.swims || this.kind.flies);
        this.bump = p.hit && p.hit.r > 0 && sp > 5 ? p.hit : null;
        this.x = p.x; this.z = p.z;
        this.vy -= 26 * dt; this.y = Math.max(0, this.y + this.vy * dt); if (this.y <= 0 && this.vy < 0) { if (this.vy < -5) this.say('land', { hard: -this.vy }); this.vy = 0; }
    }
}
