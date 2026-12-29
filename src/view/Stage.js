// ============================================================
// STAGE — the picture of the world: every body has its creature, every event its answer
// ============================================================
import { THREE } from '../engine/lib.js';
import * as R from '../engine/Renderer.js';
import * as Lights from '../engine/Lights.js';
import { Critter, bodyOf } from './Critter.js';
import { Ground, ripples } from './Ground.js';
import { Wood } from './Wood.js';
import { Grass } from './Grass.js';
import { Fx } from './Fx.js';
import { Marks } from './Marks.js';
import { Camera } from './Camera.js';
import { height, water, props, landAt } from '../sim/land.js';
import { ELEMENTS, STATUS } from '../data/elements.js';
import { GROWTH_COLOURS } from '../data/moods.js';
import { WORLD, PONDS } from '../data/lands.js';
import { LIST } from '../creatures/index.js';
import { settings } from '../ui/settings.js';

const TINT = { soaked: 0x9fc8e8, burning: 0xffa060, rooted: 0xc8a878, chilled: 0xbfe0ff }, SEASON = { oldsnarl: 0xb4e45c, oldswelter: 0xffc23a, oldmizzle: 0xff8a34, oldrime: 0xbfe8ff }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export class Stage {
    constructor(canvas) {
        const { scene, camera } = R.init(canvas); this.scene = scene; this.camera = camera; R.setView(108);
        this.ground = new Ground(scene); this.wood = new Wood(scene); this.grass = new Grass(scene); this.fx = new Fx(scene); this.marks = new Marks(scene); this.cam = new Camera(camera); this.critters = new Map(); this.slow = 1; this.stop = 0; this.zzz = 0; this.carried = []; this.growing = [];
        this.dress('spring');
    }
    /** The season the valley is in: its ground, its leaves. The other lands never change. */
    dress(season) { this.season = season; this.ground.dress(season); this.wood.dress(season); this.grass.dress(season); this.light(0); }
    /** The light where you are: the land's own, what the story asks for, or an old one's. */
    light(secs = 2) { const W = this.world, L = W ? landAt(W.you.x, W.you.z) : WORLD.lands[0], v = L === WORLD.lands[0], G = W?.guardian, own = v ? this.season : L.mood; this.fx.airCol = GROWTH_COLOURS[own].air; R.setMood(G ? G.kind.fight.mood : v && W?.quest?.mood ? W.quest.mood : own, secs); }
    /** Build every body before the first frame, so nobody walks in with a stutter. `step(k)` between them lets the page breathe. */
    async ready(tick) { for (let i = 0; i < LIST.length; i++) { bodyOf(LIST[i]); await tick?.((i + 1) / LIST.length); } }
    /** Draw all of it once, and one of everybody, so that nothing is drawn for the first time in the middle of a fight. They are kept, unseen: a shader nobody uses any more is thrown away. */
    prime() { const L = LIST.map(k => { const c = new Critter(k); c.root.position.set(WORLD.start.x || 0, 0, WORLD.start.z); return c; }); this.grass.update(_v.set(WORLD.start.x || 0, 0, WORLD.start.z)); R.prime(L.map(c => c.root)); this.kept = L; }
    enter(world) { for (const c of this.critters.values()) c.dispose(); this.critters.clear(); this.world = world; this.cam.fresh = true; this.cam.yaw = Math.PI; this.fx.you = world.you; this.wood.know(world.save, true); this.carried = []; this.growing = []; this.light(0); }
    of(b) { let c = this.critters.get(b); if (!c) { c = new Critter(b.kind); c.scale = b.size; this.scene.add(c.root); this.critters.set(b, c); } return c; }
    at(b, up = 0.6) { return { x: b.x, y: height(b.x, b.z) + b.y + up * b.size, z: b.z }; }

    /** Answer what happened. */
    on(e) {
        const F = this.fx, C = this.cam, b = e.who, you = this.world.you;
        switch (e.type) {
        case 'go': F.go(b, e.act, height(b.x, b.z)); if (b.kind.guardian) C.bump(0.35); break;
        case 'hurt': { const p = this.at(b, 0.6), big = Math.min(2, 0.7 + e.amount / b.max * 5); if (!e.soft) { F.hit(p, e.el, e.combo || e.edge ? big * 1.5 : big); if (b.you) C.bump(0.28 + e.amount / b.max); else if (e.from?.you) { C.bump(e.strike ? 0.08 : 0.22 * big); if (!e.strike) this.stop = Math.max(this.stop, e.combo || e.edge ? 0.09 : 0.045);          /* (a held breath on a move that lands; on every tap it read as a stutter) */ if (!e.strike) C.punch(e.combo || e.edge ? 1 : 0.45); } } break; }
        case 'slip': F.slip({ x: b.x, y: height(b.x, b.z), z: b.z }); if (b.you) { this.slowT = 0.34; C.punch(0.6); } break;
        case 'block': F.hit(this.at(b), 'plain', e.sharp ? 1.6 : 0.8); break;
        case 'steam': F.steam(this.at(b)); break;
        case 'burst': F.hit({ x: e.x, y: height(e.x, e.z) + e.y, z: e.z }, e.move === 'stonespit' ? 'earth' : 'fire', 1); break;
        case 'zone': F.zone(e.zone); break;
        case 'crash': F.crash(b.x + Math.sin(b.face) * b.r, b.z + Math.cos(b.face) * b.r, b.kind.guardian ? 2 : 1); C.bump(0.5); break;
        case 'quake': F.quake(e.x, e.z, e.k); C.bump(0.35 * e.k); break;
        case 'land': F.dust(b.x, height(b.x, b.z), b.z, 6, 1); break;
        case 'mend': F.puff('mote', 5, () => { const p = this.at(b, 0.2); return { x: p.x + (Math.random() - 0.5) * b.r * 2, y: p.y, z: p.z + (Math.random() - 0.5) * b.r * 2, vy: 1.4, max: 0.8, s0: 0.17, s1: 0.03, c0: 0xa8ffe0 }; }); break;
        case 'grew': this.growing.push({ b, t: 0, you: e.you }); if (e.you) { if (!this.world.fighting) this.slowT = 0.5; C.punch(0.8); Lights.flash(this.at(b, 0.8), 0xffc45a, 60, 14, 1.2); } F.ring(this.at(b, 0.05), 0xffe08a, e.you ? 4.5 : 2.6, 0.8); break;
        case 'cry': for (let i = 0; i < 3; i++) F.ring({ x: b.x, y: height(b.x, b.z) + 0.1 + i * 0.05, z: b.z }, 0xffe2a0, 3 + i * 2.5, 0.5 + i * 0.16); C.punch(1); C.bump(0.4); break;
        case 'leap': case 'away': F.dust(b.x, height(b.x, b.z), b.z, 8, 1); break;
        case 'beaten': if (e.got) F.fly(this.at(b, 0.5), you, Math.min(9, 4 + Math.round(e.got / 30))); this.slowT = 0.6; F.dust(b.x, height(b.x, b.z), b.z, 14, 1.4); C.punch(1); break;
        case 'guardian': F.fly(this.at(b, 0.5), you, 16); this.slowT = e.type === 'guardian' ? 1.4 : 0.6; F.dust(b.x, height(b.x, b.z), b.z, 14, 1.4); C.punch(1); break;
        case 'youdown': this.slowT = 0.9; break;
        case 'trialend': if (e.won) { F.joy(this.at(b, 0.4), 40); F.ring(this.at(b, 0.1), 0xffd27a, 4, 0.9); } break;
        case 'trialbeat': if (e.what === 'tag') { F.joy(this.at(b, 0.6), 10); C.bump(0.12); } if (e.what === 'bluff') C.bump(0.15); break;
        case 'wakes': C.bump(1); F.quake(b.x, b.z, 2); this.light(3); break;
        case 'place': if (e.newLand) this.light(2.5); break;
        case 'sleeps': this.light(2); break;
        case 'home': case 'travelled': this.light(0.4); this.cam.fresh = true; this.cam.yaw = Math.PI; F.joy(this.at(you, 0.2), 16); break;
        case 'leapt': F.dust(b.x, height(b.x, b.z), b.z, b.kind.guardian ? 18 : 8, b.kind.guardian ? 2 : 1); break;
        case 'slam': F.slam(e); C.bump(b.kind.guardian ? 0.7 : 0.25); break;
        case 'stone': { const p = { x: e.x, y: height(e.x, e.z) + 1.4, z: e.z }; this.wood.wake.know(this.world.save.stones); F.joy(p, 44); for (let i = 0; i < 3; i++) F.ring({ ...p, y: p.y - 1.2 + i * 0.05 }, 0xffc45a, 4 + i * 3, 0.7 + i * 0.25); Lights.flash(p, 0xffb84a, 70, 18, 1.4); C.bump(0.3); C.punch(1); break; }
        case 'rested': F.joy(this.at(you, 0.3), 14); F.ring(this.at(you, 0.05), 0xffd27a, 2.4, 0.7); break;
        case 'berry': this.wood.berries.know(this.world.save.berries); F.joy({ x: e.x, y: height(e.x, e.z) + 0.9, z: e.z }, 30); F.ring(this.at(you, 0.05), 0xff7a5a, 3, 0.8); break;
        case 'secondwind': { const p = this.at(you, 0.4); this.slowT = 0.6; F.joy(p, 40); F.ring(this.at(you, 0.05), 0xb4e45c, 6, 0.8); F.ring(this.at(you, 0.05), 0xffffff, 3.4, 0.5); C.punch(1); break; }
        case 'woken': F.down(this.at(b, 0.7), 26, b.size); break;
        case 'found': F.joy({ x: e.x, y: height(e.x, e.z) + (e.what === 'light' ? 0.9 : 0.2), z: e.z }, e.what === 'light' ? 26 : 10); break;
        case 'wave': C.bump(0.25); for (const q of this.world.quest?.wave || []) F.down(this.at(q, 0.8), 18, 1.2); break;
        case 'bowed': { const p = this.at(you, 0.4), c = SEASON[e.kind] || 0xffffff; F.airCol = c; F.joy(p, 60); for (let i = 0; i < 4; i++) F.ring({ ...p, y: p.y - 0.3 }, c, 4 + i * 4, 0.8 + i * 0.3); Lights.flash(p, c, 90, 24, 2); this.wood.gates.forEach(g => g.know(this.world.save.old.includes(g.w.opens))); if (!e.last) this.carried.push(e.kind); this.light(3); break; }
        case 'lullcomes': C.bump(0.8); this.light(3); F.quake(e.x, e.z, 1.6); break;
        case 'answered': F.ring(this.at(b, 0.05), SEASON[b.kind.id] || 0xffffff, 7, 0.9); C.bump(0.3); break;
        case 'rages': if (b.kind.id !== 'oldsnarl') { F.rage(b, b.act?.m?.el || b.el); C.bump(0.9); break; } for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; F.roots.add({ x: b.x + Math.cos(a) * 4.4, y: height(b.x + Math.cos(a) * 4.4, b.z + Math.sin(a) * 4.4), z: b.z + Math.sin(a) * 4.4, turn: -a - 1.57, s: 2, life: 1.6, wait: i * 0.02 }); } C.bump(0.9); break;
        case 'left': { const c = this.critters.get(b); if (c) { c.dispose(); this.critters.delete(b); } break; }
        }
        void you;
    }

    /** How fast time runs this frame: a held breath on a heavy blow, slower when you slip past one. */
    pace(dt) { if (this.stop > 0) { this.stop -= dt; return 0.04; } if (this.slowT > 0) { this.slowT -= dt; return 0.3; } return 1; }

    draw(dt, real, { foe = null, scene = null } = {}) {
        const W = this.world, Y = W.you, T = W.trial; this.camera.getWorldPosition(_eye); _f.setFromProjectionMatrix(_m.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse));
        const reach = R.viewFar() + 8; let far = 0; for (const b of W.bodies) if (!this.critters.has(b) && Math.abs(b.x - Y.x) < reach && Math.abs(b.z - Y.z) < reach && (scene || this.cam.fresh || Math.max(Math.abs(b.x - Y.x), Math.abs(b.z - Y.z)) < 60 || !far++)) this.of(b);      // whoever is near enough to be seen has a body: of those far off, one more a frame
        for (const [b, c] of this.critters) if (Math.abs(b.x - Y.x) > reach + 40 || Math.abs(b.z - Y.z) > reach + 40) { c.dispose(); this.critters.delete(b); }
        for (const [b, c] of this.critters) {
            { const n = b.you || scene ? 1 : Math.min(1, Math.max(0, (Math.hypot(c.root.position.x - _eye.x, c.root.position.y + 0.4 * b.size - _eye.y, c.root.position.z - _eye.z) - 1.3 * b.size - b.r) / 1.1)); c.u.uFade.value = n; }
            const d = Math.hypot(b.x - _eye.x, b.z - _eye.z), near = Math.hypot(b.x - Y.x, b.z - Y.z) < 25, show = d < R.viewFar() + 3 && (near || this.inView(b)); c.mesh.castShadow = near; c.root.visible = show; if (!show) continue; c.skip = (c.skip || 0) + 1; const far = d > 34, every = d > 55 ? 3 : far ? 2 : 1; c.owed = (c.owed || 0) + dt; if (c.skip % every && c.placed) continue; const q = c.owed; c.owed = 0;
            const g = height(b.x, b.z), wet = water(b.x, b.z), sink = b.kind.flies ? 0 : b.kind.swims ? Math.min(0.42 * b.size, wet * 0.75) - Math.max(0, wet - 0.55 * b.size) : Math.min(0.1, wet * 0.2); c.scale += (b.size - c.scale) * Math.min(1, q * 4); c.root.position.set(b.x, g - sink + (wet > 1 && !b.kind.swims && !b.kind.flies ? wet - 1 : 0) + (b.kind.flies ? 0 : 0), b.z); c.root.rotation.y = b.face; c.root.scale.setScalar(c.scale * (c.pop || 1)); c.placed = true;
            // Lean with the land.
            if (!b.kind.flies) { const s = Math.sin(b.face), k = Math.cos(b.face), l = b.r * 0.9, pit = Math.atan2(height(b.x - s * l, b.z - k * l) - height(b.x + s * l, b.z + k * l), 2 * l); c.pit = (c.pit || 0) + (Math.max(-0.5, Math.min(0.5, pit)) - (c.pit || 0)) * Math.min(1, q * 8); c.root.rotation.set(0, b.face, 0); c.root.rotateX(c.pit); }
            const st = b.status, on = st.rooted > 0 ? 'rooted' : st.burning > 0 ? 'burning' : st.chilled > 0 ? 'chilled' : st.soaked > 0 ? 'soaked' : null, a = b.act, tr = T && T.of === b, look = b.foe && b.up ? wrap(Math.atan2(b.foe.x - b.x, b.foe.z - b.z) - b.face) : tr ? 0 : null;
            const state = b.asleep ? 'winded' : tr ? (T.how === 'proud' && T.pose === 'bow' ? 'bow' : 'idle') : b.state === 'winded' && b.kind.guardian ? 'bow' : b.you && T?.how === 'proud' && T.pose === 'bow' && !W.input.hold ? 'bow' : b.state === 'winded' ? 'winded' : st.dazed > 0 ? 'hurt' : b.state;
            c.u.uWarnCol.value.setHex(c.glow > 0.01 ? 0xffcf6a : a?.m?.el ? ELEMENTS[a.m.el].col : 0xff9a4a);
            c.animate(q, { speed: a && a.phase === 'go' && (a.kind === 'lunge' || a.kind === 'dodge') ? 0 : b.speed || 0, turn: b.turn, state, act: tr && T.pose === 'bluff' ? { kind: 'lunge', phase: 'go', k: 0.5 } : a, warn: c.glow > 0.01 ? c.glow : a?.phase === 'tell' && !b.tame ? 0.35 + 0.65 * a.k : b.edge > 0 ? 0.25 : 0, flash: b.flash * (settings.calm ? 0.25 : b.kind.guardian ? 0.3 : 0.7), mood: b.brain.mode === 'fight' || (tr && T.how === 'proud') ? 1 : 0, tint: on && TINT[on], look: look === null ? null : { x: Math.sin(look), y: 0 }, hop: b.y / c.scale, happy: b.happy > 0, grey: b.lulled ? 1 : b.kind.guardian && b.asleep && b.kind.id !== 'lull' ? 0.8 : 0 }); if (b.lulled && near && Math.random() < 0.05) this.fx.down(this.at(b, 0.8), 1, 1);
        }
        this.fx.draw(dt, W); if (!scene) this.marks.draw(dt, W, this.fx); else this.marks.beam.visible = false; this.cam.follow(real, Y, foe, { trial: T, scene }); const p = _v.set(Y.x, height(Y.x, Y.z), Y.z);
        Lights.hold('den', this.wood.den.at, 0xff9a4a, 14, 9); if (this.wood.den.q[1].k > 0.5) { const h = this.wood.den.hearth; Lights.hold('hearth', h, 0xff8a3a, 9 + Math.sin(this.fx.t * 9) * 1.5, 6); if (dt && Math.random() < 0.5 && Math.hypot(h.x - Y.x, h.z - Y.z) < 34) this.fx.puff('flame', 1, () => ({ x: h.x + (Math.random() - 0.5) * 0.4, y: h.y - 0.25, z: h.z + (Math.random() - 0.5) * 0.4, vy: 1.1, max: 0.55, s0: 0.42, s1: 0.08 })); } const wake = this.wood.wake.near(Y), berry = this.wood.berries.near(Y); if (wake) Lights.hold('wake', { x: wake.x, y: wake.y + 1.6, z: wake.z }, 0xffb04a, 13, 9); if (berry) Lights.hold('berry', { x: berry.x, y: berry.y + 1.2, z: berry.z }, 0xff5a4a, 7, 5);
        this.grow(dt);
        const G = W.guardian; if (G) for (const s of STONES) if (Math.hypot(s.x - Y.x, s.z - Y.z) < 26) Lights.hold(s, { x: s.x, y: height(s.x, s.z) + 2, z: s.z }, 0xffb45a, 8, 7);
        // A season you are bringing home goes round you till you're under the oak, and then up into it.
        if (this.carried.length && !W.peaceful) { const D = WORLD.den; if (Math.hypot(Y.x - D.x, Y.z - D.z) < 26) { this.wood.den.know(W.save.old); this.fx.joy(this.wood.den.crown, 40); this.leafed = this.carried; this.carried = []; } else this.carried.forEach((k, i) => { const a = W.t * 1.6 + i * 1.57, q = { x: Y.x + Math.cos(a) * 1.3, y: height(Y.x, Y.z) + 1.1 + Math.sin(a * 1.7) * 0.25, z: Y.z + Math.sin(a) * 1.3 }; if (Math.random() < 0.7) this.fx.puff('mote', 1, () => ({ ...q, max: 0.9, s0: 0.2, s1: 0.02, c0: SEASON[k] })); Lights.hold('season' + i, q, SEASON[k], 6, 6); }); }
        // Steam off the hot springs.
        for (const s of PONDS) if (s.hot && dt && Math.random() < 0.25 && Math.hypot(s.x - Y.x, s.z - Y.z) < 46) this.fx.puff('smoke', 1, () => ({ x: s.x + (Math.random() - 0.5) * s.rx * 1.5, y: s.level + 0.2, z: s.z + (Math.random() - 0.5) * s.rz * 1.5, vy: 0.9, vx: 0.2, max: 2.6, s0: 0.8, s1: 3, white: true }));
        this.grass.update(p); this.wood.update(real, this.camera, R.viewFar()); Lights.update(real, p); R.updateMood(real); R.followSun(p); R.render(settledDt(real));
    }
    /** A new level: leaves and light wind up round the body, it swells, and it bursts out a size bigger. */
    grow(dt) {
        const F = this.fx, L = 1.25; this.growing = this.growing.filter(g => {
            g.t += dt; const b = g.b, c = this.critters.get(b), k = g.t / L, y = height(b.x, b.z) + b.y, big = g.you ? 1 : 0.6; if (!c) return false; if (k >= 1) { c.pop = 1; c.glow = 0; return false; }
            c.pop = k < 0.55 ? 1 - 0.1 * Math.sin(k / 0.55 * Math.PI) : 1 + 0.3 * big * Math.sin((k - 0.55) / 0.45 * Math.PI); c.glow = Math.sin(Math.min(1, k * 1.15) * Math.PI) * (settings.calm ? 0.35 : 0.8);
            if (k < 0.62 && dt) for (let s = 0; s < (g.you ? 3 : 1); s++) { const a = g.t * 11 + s * 2.094, r = (b.r + 0.9) * (1.15 - k * 0.7), h = k * 2.6 * b.size, p = { x: b.x + Math.cos(a) * r, y: y + 0.1 + h, z: b.z + Math.sin(a) * r }; F.puff('mote', 2, () => ({ ...p, vy: 0.5, max: 0.8, s0: 0.24, s1: 0.03, c0: 0xffe08a, c1: 0xff9a4a })); F.puff('petal', 1, () => ({ ...p, vx: -Math.sin(a) * 2.2, vy: 1.2, vz: Math.cos(a) * 2.2, max: 1.1, s0: 0.2, s1: 0.16, c0: [0x9ac04a, 0xc8dc6a, 0xffd27a][s] })); }
            if (k > 0.6 && !g.out) { g.out = true; const p = this.at(b, 0.5); F.joy(p, g.you ? 54 : 18); F.ring(this.at(b, 0.05), 0xffffff, 3.4 * big + 1, 0.45); F.ring(this.at(b, 0.05), 0xffc45a, 6.5 * big + 1, 0.8); F.dust(b.x, y, b.z, 10, 1.3); if (g.you) { this.cam.bump(0.18); Lights.flash(p, 0xffd88a, 90, 18, 0.8); } }
            Lights.hold(g, { x: b.x, y: y + 1, z: b.z }, 0xffc45a, 20 * big, 9); return true;
        });
    }
    inView(b) { _s.center.set(b.x, height(b.x, b.z) + b.size, b.z); _s.radius = 3 * b.size; return _f.intersectsSphere(_s); }
    ground_(x, z) { return height(x, z); }
    /** Where a point in the world is on the screen, or null behind you. */
    screen(p) { _v.set(p.x, p.y, p.z).project(this.camera); return _v.z > 1 ? null : { x: (_v.x * 0.5 + 0.5) * innerWidth, y: (0.5 - _v.y * 0.5) * innerHeight }; }
}
const STONES = props.filter(p => p.ring), _eye = new THREE.Vector3(), _f = new THREE.Frustum(), _m = new THREE.Matrix4(), _s = new THREE.Sphere(), _v = new THREE.Vector3(), settledDt = dt => Math.min(0.05, dt);
void STATUS; void ripples;

/** A round picture of each creature's face, drawn from the creature itself: kind → data address. */
export function faces() {
    const N = 176, { renderer } = R.get(), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 0.1, 30), rt = new THREE.WebGLRenderTarget(N, N, { samples: 4 }), px = new Uint8Array(N * N * 4), out = {}, sun = new THREE.DirectionalLight(0xfff0d0, 7), c = document.createElement('canvas'), was = renderer.getRenderTarget(), col = new THREE.Color(), a0 = renderer.getClearAlpha(); renderer.getClearColor(col);
    sun.position.set(2, 3, 3); scene.add(sun, new THREE.HemisphereLight(0xdfeaf0, 0x7a6a48, 3.2)); c.width = c.height = N; const g = c.getContext('2d'), h = v => { v /= 255; v = v * 1.05; return 255 * Math.min(1, v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055); }, S = { speed: 0, state: 'idle', act: null, look: { x: 0, y: 0 }, turn: 0, hop: 0 };
    renderer.setClearColor(0x000000, 0);
    for (const k of LIST) { const m = new Critter(k); scene.add(m.root); m.blink = 9; for (let i = 0; i < 20; i++) m.animate(1 / 60, S); m.u.uLid.value = 0; m.root.updateMatrixWorld(true); const p = m.B.head.getWorldPosition(new THREE.Vector3()), e = k.body.eyes, s = (Array.isArray(e) ? e[0] : e).r / 0.062, d = 2.3 * Math.max(0.9, Math.min(k.guardian ? 2.6 : 1.5, s)); p.y += 0.05 * s; p.z += 0.12 * s; cam.position.set(p.x + d * 0.52, p.y + d * 0.13, p.z + d * 0.84); cam.lookAt(p); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); renderer.readRenderTargetPixels(rt, 0, 0, N, N, px); const I = g.createImageData(N, N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, o = ((N - 1 - y) * N + x) * 4; I.data[o] = h(px[i]); I.data[o + 1] = h(px[i + 1]); I.data[o + 2] = h(px[i + 2]); I.data[o + 3] = px[i + 3]; } g.putImageData(I, 0, 0); out[k.id] = c.toDataURL(); m.dispose(); }
    renderer.setClearColor(col, a0); renderer.setRenderTarget(was); rt.dispose(); return out;
}
