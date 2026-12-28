// ============================================================
// TRIAL — winning a beaten creature over
// ============================================================
// Three ways, by temper (data/tempers.js). All of them are something you do, and none of them is a dice roll.
//   proud    hold its stare: keep the button down through its bluffs, let go when it bows
//   shy      back away slowly: lead it off with a light touch on the stick, and stand still when it does
//   playful  play chase: tag it three times before it gets bored
// ============================================================
import { TEMPERS } from '../data/tempers.js';
import { FEEL } from '../data/feel.js';
import { angle } from './body.js';
import * as Land from './land.js';

export class Trial {
    constructor(world, of) {
        const Y = world.you; Object.assign(this, { world, of, how: of.kind.temper, T: TEMPERS[of.kind.temper], t: 0, k: 0, fear: 0, step_: 'wake', over: false });
        of.state = 'trial'; of.act = null; Y.act = null; this.pose = 'up'; this.r = world.r;
        const T = this.T;
        if (this.how === 'proud') { this.held = false; this.left = this.r.int(...T.bluffs); this.of_ = this.left; this.next = 1.4; }
        if (this.how === 'shy') { this.halts = this.r.int(...T.halts); this.haltAt = Array.from({ length: this.halts }, (_, i) => T.far * (i + 0.7 + this.r() * 0.3) / (this.halts + 1)); this.from = { x: of.x, z: of.z }; }
        if (this.how === 'playful') { this.tags = 0; this.rest = 1; }
    }
    say(what, o = {}) { this.world.say('trialbeat', { what, trial: this, who: this.of, ...o }); }
    step(dt, input) {
        const W = this.world, Y = W.you, o = this.of; this.t += dt; o.t += 0;
        this[this.how](dt, input, W, Y, o);
        if (W.trial === this && this.pose !== 'run') { o.want.x = o.want.z = 0; }
    }
    // A creature under trial moves by itself: Body.step only moves what is `up`.
    go(o, x, z, pace, dt) { const l = Math.hypot(x, z) || 1, p = Land.push(o.x + x / l * pace * dt, o.z + z / l * pace * dt, o.r, o.kind.swims || o.kind.flies); o.face = angle(x, z); o.x = p.x; o.z = p.z; o.speed = pace; return p.hit; }

    proud(dt, input, W, Y, o) {
        const T = this.T; Y.want.x = Y.want.z = 0; Y.look = angle(o.x - Y.x, o.z - Y.z); o.face = angle(Y.x - o.x, Y.z - o.z); o.speed = 0;
        if (!this.held) { if (input.hold) { this.held = true; this.say('held'); } else if (this.t > 6) return W.finish(false, T.lost); return; }
        this.next -= dt; this.k = 1 - (this.left + Math.max(0, Math.min(1, this.next))) / (this.of_ + 1);
        if (this.pose === 'bow') { if (!input.hold) { Y.happy = 0.6; return W.finish(true); } if (this.next <= 0) return W.finish(false, T.lost); return; }
        if (!input.hold) return W.finish(false, this.pose === 'bluff' ? T.lost : T.early);
        if (this.pose === 'bluff') { const d = Y.gap(o); if (this.next > 0.35 && d > 0.5) this.go(o, Y.x - o.x, Y.z - o.z, 7, dt); else if (d < 2) this.go(o, o.x - Y.x, o.z - Y.z, 3, dt), o.face = angle(Y.x - o.x, Y.z - o.z); if (this.next <= 0) { this.pose = 'up'; this.next = this.r.in(...T.every); } return; }
        if (this.next <= 0) { if (this.left > 0) { this.left--; this.pose = 'bluff'; this.next = 0.8; this.say('bluff'); } else { this.pose = 'bow'; this.next = T.bow; this.say('bow'); } }
    }
    shy(dt, input, W, Y, o) {
        const T = this.T, l = Math.min(1, Math.hypot(input.x, input.z)), far = Math.hypot(o.x - this.from.x, o.z - this.from.z), halt = this.pose === 'halt';
        Y.want.x = input.x * 0.72; Y.want.z = input.z * 0.72; const pace = Math.hypot(Y.vx, Y.vz) / Y.pace, close = Y.gap(o) < 1.1, toward = (Y.vx * (o.x - Y.x) + Y.vz * (o.z - Y.z)) > 0.6;
        const rude = halt ? pace > 0.12 && this.haltT < T.halt_ - 0.45 : pace > T.fast || (toward && pace > 0.2) || close;
        this.fear = Math.max(0, Math.min(1, this.fear + dt * (rude ? T.scare * (halt ? 1.3 : 0.5 + pace) : -T.settle))); this.k = Math.min(1, far / T.far);
        if (this.fear >= 1 || this.t > T.secs) return W.finish(false, T.lost);
        if (halt) { if ((this.haltT -= dt) <= 0) { this.pose = 'up'; this.say('on'); } o.speed = 0; o.face = angle(Y.x - o.x, Y.z - o.z); return; }
        if (this.haltAt.length && far > this.haltAt[0]) { this.haltAt.shift(); this.pose = 'halt'; this.haltT = T.halt_ = 1.5; this.say('halt'); return; }
        const d = Y.gap(o); o.speed = 0; if (d > 2.1 && this.fear < 0.7) this.go(o, Y.x - o.x, Y.z - o.z, Math.min(3.1, 1 + d * 0.5), dt); else o.face = angle(Y.x - o.x, Y.z - o.z);
        if (far >= T.far) W.finish(true);
    }
    playful(dt, input, W, Y, o) {
        const T = this.T; Y.want.x = input.x; Y.want.z = input.z; this.k = this.tags / T.tags; this.left = T.secs - this.t; o.speed = 0;
        if (this.left <= 0) return W.finish(false, T.lost);
        if (this.rest > 0) { this.rest -= dt; this.pose = this.rest > 0 ? 'wait' : 'run'; o.face = angle(Y.x - o.x, Y.z - o.z); if (this.rest <= 0) this.juke = 0; return; }
        // Away from you, bending round what's in its way, cutting to one side now and then; it tires, so a straight chase gets there.
        let ax = o.x - Y.x, az = o.z - Y.z; const d = Math.hypot(ax, az) || 1; if ((this.juke -= dt) <= 0) { this.juke = this.r.in(0.7, 1.3); this.cut = this.r.in(-0.95, 0.95); }
        const s = Math.sin(this.cut), c = Math.cos(this.cut), hx = o.home.x - o.x, hz = o.home.z - o.z, hl = Math.hypot(hx, hz) || 1, pull = Math.min(1, hl / 22); ax /= d; az /= d;
        this.run = (this.run || 0) + dt; const tired = Math.max(0.62, T.burst - this.run * 0.16);
        const hit = this.go(o, ax * c + az * s + hx / hl * pull, -ax * s + az * c + hz / hl * pull, Y.pace * tired * (d > 7 ? 0.7 : 1), dt); if (hit) this.cut = this.r.in(-1.4, 1.4);
        if (Y.gap(o) < 0.42 || (Y.act?.kind === 'dodge' && Y.gap(o) < 0.8)) { this.tags++; this.rest = T.rest; this.run = 0; this.pose = 'wait'; o.happy = 0.5; this.say('tag', { n: this.tags }); if (this.tags >= T.tags) W.finish(true); }
    }
}
void FEEL;
