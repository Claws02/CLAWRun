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
import { Camera } from './Camera.js';
import { height, water, props } from '../sim/land.js';
import { ELEMENTS, STATUS } from '../data/elements.js';
import { GROWTH_COLOURS } from '../data/moods.js';
import { VALLEY } from '../data/valley.js';
import { LIST } from '../creatures/index.js';
import { settings } from '../ui/settings.js';

const TINT = { soaked: 0x9fc8e8, burning: 0xffa060, rooted: 0xc8a878 }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export class Stage {
    constructor(canvas) {
        const { scene, camera } = R.init(canvas); this.scene = scene; this.camera = camera; R.setView(108);
        this.ground = new Ground(scene); this.wood = new Wood(scene); this.grass = new Grass(scene); this.fx = new Fx(scene); this.cam = new Camera(camera); this.critters = new Map(); this.slow = 1; this.stop = 0; this.zzz = 0;
        this.dress('spring');
    }
    dress(mood) { this.mood = mood; this.ground.dress(mood); this.wood.dress(mood); this.grass.dress(mood); this.fx.airCol = GROWTH_COLOURS[mood].air; R.setMood(mood); }
    /** Build every body before the first frame, so nobody walks in with a stutter. `step(k)` between them lets the page breathe. */
    async ready(tick) { for (let i = 0; i < LIST.length; i++) { bodyOf(LIST[i]); await tick?.((i + 1) / LIST.length); } }
    enter(world) { for (const c of this.critters.values()) c.dispose(); this.critters.clear(); this.world = world; this.cam.fresh = true; this.cam.yaw = Math.PI; this.fx.you = world.you; for (const b of world.bodies) this.of(b); }
    of(b) { let c = this.critters.get(b); if (!c) { c = new Critter(b.kind); c.scale = b.size; this.scene.add(c.root); this.critters.set(b, c); } return c; }
    at(b, up = 0.6) { return { x: b.x, y: height(b.x, b.z) + b.y + up * b.size, z: b.z }; }

    /** Answer what happened. */
    on(e) {
        const F = this.fx, C = this.cam, b = e.who, you = this.world.you;
        switch (e.type) {
        case 'go': F.go(b, e.act, height(b.x, b.z)); if (b.kind.guardian) C.bump(0.35); break;
        case 'hurt': { const p = this.at(b, 0.6), big = Math.min(2, 0.7 + e.amount / b.max * 5); if (!e.soft) { F.hit(p, e.el, e.combo || e.edge ? big * 1.5 : big); if (b.you) C.bump(0.28 + e.amount / b.max); else if (e.from?.you) { C.bump(e.strike ? 0.08 : 0.22 * big); this.stop = Math.max(this.stop, e.strike ? 0.03 : e.combo || e.edge ? 0.11 : 0.06); if (!e.strike) C.punch(e.combo || e.edge ? 1 : 0.45); } } break; }
        case 'slip': F.slip({ x: b.x, y: height(b.x, b.z), z: b.z }); if (b.you) { this.slowT = 0.34; C.punch(0.6); } break;
        case 'block': F.hit(this.at(b), 'plain', e.sharp ? 1.6 : 0.8); break;
        case 'steam': F.steam(this.at(b)); break;
        case 'burst': F.hit({ x: e.x, y: height(e.x, e.z) + e.y, z: e.z }, e.move === 'stonespit' ? 'earth' : 'fire', 1); break;
        case 'zone': F.zone(e.zone); break;
        case 'crash': F.crash(b.x + Math.sin(b.face) * b.r, b.z + Math.cos(b.face) * b.r, b.kind.guardian ? 2 : 1); C.bump(0.5); break;
        case 'quake': F.quake(e.x, e.z, e.k); C.bump(0.35 * e.k); break;
        case 'land': F.dust(b.x, height(b.x, b.z), b.z, 6, 1); break;
        case 'mend': F.puff('mote', 5, () => { const p = this.at(b, 0.2); return { x: p.x + (Math.random() - 0.5) * b.r * 2, y: p.y, z: p.z + (Math.random() - 0.5) * b.r * 2, vy: 1.4, max: 0.8, s0: 0.17, s1: 0.03, c0: 0xa8ffe0 }; }); break;
        case 'grew': F.joy(this.at(b, 0.3), 20); F.ring({ ...this.at(b, 0.1) }, 0xffe08a, 2.6, 0.8); break;
        case 'cry': for (let i = 0; i < 3; i++) F.ring({ x: b.x, y: height(b.x, b.z) + 0.1 + i * 0.05, z: b.z }, 0xffe2a0, 3 + i * 2.5, 0.5 + i * 0.16); C.punch(1); C.bump(0.4); break;
        case 'leap': case 'away': F.dust(b.x, height(b.x, b.z), b.z, 8, 1); break;
        case 'beaten': case 'guardian': this.slowT = e.type === 'guardian' ? 1.4 : 0.6; F.dust(b.x, height(b.x, b.z), b.z, 14, 1.4); C.punch(1); break;
        case 'youdown': this.slowT = 0.9; break;
        case 'trialend': if (e.won) { F.joy(this.at(b, 0.4), 40); F.ring(this.at(b, 0.1), 0xffd27a, 4, 0.9); } break;
        case 'trialbeat': if (e.what === 'tag') { F.joy(this.at(b, 0.6), 10); C.bump(0.12); } if (e.what === 'bluff') C.bump(0.15); break;
        case 'wakes': C.bump(1); F.quake(b.x, b.z, 2); R.setMood('snarl', 3); break;
        case 'sleeps': case 'home': R.setMood(this.mood, 2); this.cam.fresh = e.type === 'home'; break;
        case 'rages': for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; F.roots.add({ x: b.x + Math.cos(a) * 4.4, y: height(b.x + Math.cos(a) * 4.4, b.z + Math.sin(a) * 4.4), z: b.z + Math.sin(a) * 4.4, turn: -a - 1.57, s: 2, life: 1.6, wait: i * 0.02 }); } C.bump(0.9); break;
        case 'left': { const c = this.critters.get(b); if (c) { c.dispose(); this.critters.delete(b); } break; }
        }
        void you;
    }

    /** How fast time runs this frame: a held breath on a heavy blow, slower when you slip past one. */
    pace(dt) { if (this.stop > 0) { this.stop -= dt; return 0.04; } if (this.slowT > 0) { this.slowT -= dt; return 0.3; } return 1; }

    draw(dt, real, { foe = null, scene = null } = {}) {
        const W = this.world, Y = W.you, T = W.trial; this.camera.getWorldPosition(_eye); _f.setFromProjectionMatrix(_m.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse));
        for (const b of W.bodies) this.of(b);      // whoever has come since: friends called back, creatures come home
        for (const [b, c] of this.critters) {
            { const n = b.you || scene ? 1 : Math.min(1, Math.max(0, (Math.hypot(c.root.position.x - _eye.x, c.root.position.y + 0.4 * b.size - _eye.y, c.root.position.z - _eye.z) - 1.3 * b.size - b.r) / 1.1)); c.u.uFade.value = n; }
            const d = Math.hypot(b.x - _eye.x, b.z - _eye.z), near = Math.hypot(b.x - Y.x, b.z - Y.z) < 25, show = d < R.viewFar() + 3 && (near || this.inView(b)); c.mesh.castShadow = near; c.root.visible = show; if (!show) continue; c.skip = (c.skip || 0) + 1; const far = d > 34, every = d > 55 ? 3 : far ? 2 : 1; c.owed = (c.owed || 0) + dt; if (c.skip % every && c.placed) continue; const q = c.owed; c.owed = 0;
            const g = height(b.x, b.z), wet = water(b.x, b.z), sink = b.kind.flies ? 0 : b.kind.swims ? Math.min(0.42 * b.size, wet * 0.75) - Math.max(0, wet - 0.55 * b.size) : Math.min(0.1, wet * 0.2); c.scale += (b.size - c.scale) * Math.min(1, q * 4); c.root.position.set(b.x, g - sink + (wet > 1 && !b.kind.swims && !b.kind.flies ? wet - 1 : 0), b.z); c.root.rotation.y = b.face; c.root.scale.setScalar(c.scale); c.placed = true;
            // Lean with the land.
            if (!b.kind.flies) { const s = Math.sin(b.face), k = Math.cos(b.face), l = b.r * 0.9, pit = Math.atan2(height(b.x - s * l, b.z - k * l) - height(b.x + s * l, b.z + k * l), 2 * l); c.pit = (c.pit || 0) + (Math.max(-0.5, Math.min(0.5, pit)) - (c.pit || 0)) * Math.min(1, q * 8); c.root.rotation.set(0, b.face, 0); c.root.rotateX(c.pit); }
            const st = b.status, on = st.rooted > 0 ? 'rooted' : st.burning > 0 ? 'burning' : st.soaked > 0 ? 'soaked' : null, a = b.act, tr = T && T.of === b, look = b.foe && b.up ? wrap(Math.atan2(b.foe.x - b.x, b.foe.z - b.z) - b.face) : tr ? 0 : null;
            const state = b.asleep ? 'winded' : tr ? (T.how === 'proud' && T.pose === 'bow' ? 'bow' : 'idle') : b.state === 'winded' && b.kind.guardian ? 'bow' : b.you && T?.how === 'proud' && T.pose === 'bow' && !W.input.hold ? 'bow' : b.state === 'winded' ? 'winded' : st.dazed > 0 ? 'hurt' : b.state;
            c.u.uWarnCol.value.setHex(a?.m?.el ? ELEMENTS[a.m.el].col : 0xff9a4a);
            c.animate(q, { speed: a && a.phase === 'go' && (a.kind === 'lunge' || a.kind === 'dodge') ? 0 : b.speed || 0, turn: b.turn, state, act: tr && T.pose === 'bluff' ? { kind: 'lunge', phase: 'go', k: 0.5 } : a, warn: a?.phase === 'tell' && !b.tame ? 0.35 + 0.65 * a.k : b.edge > 0 ? 0.25 : 0, flash: b.flash * (settings.calm ? 0.25 : b.kind.guardian ? 0.3 : 0.7), mood: b.brain.mode === 'fight' || (tr && T.how === 'proud') ? 1 : 0, tint: on && TINT[on], look: look === null ? null : { x: Math.sin(look), y: 0 }, hop: b.y / c.scale, happy: b.happy > 0 });
        }
        this.fx.draw(dt, W); this.cam.follow(real, Y, foe, { trial: T, scene }); const p = _v.set(Y.x, height(Y.x, Y.z), Y.z);
        Lights.hold('den', this.wood.den.at, 0xff9a4a, 14, 9); for (const s of STONES) if (Math.hypot(s.x - Y.x, s.z - Y.z) < 26 && W.guardian && !W.guardian.asleep) { Lights.hold(s, { x: s.x, y: height(s.x, s.z) + 2, z: s.z }, 0xffb45a, 8, 7); }
        this.grass.update(p); this.wood.update(real, this.camera, R.viewFar()); Lights.update(real, p); R.updateMood(real); R.followSun(p); R.render(settledDt(real));
    }
    inView(b) { _s.center.set(b.x, height(b.x, b.z) + b.size, b.z); _s.radius = 3 * b.size; return _f.intersectsSphere(_s); }
    /** Where a point in the world is on the screen, or null behind you. */
    screen(p) { _v.set(p.x, p.y, p.z).project(this.camera); return _v.z > 1 ? null : { x: (_v.x * 0.5 + 0.5) * innerWidth, y: (0.5 - _v.y * 0.5) * innerHeight }; }
}
const STONES = props.filter(p => p.t === 'stone'), _eye = new THREE.Vector3(), _f = new THREE.Frustum(), _m = new THREE.Matrix4(), _s = new THREE.Sphere(), _v = new THREE.Vector3(), settledDt = dt => Math.min(0.05, dt);
void STATUS; void ripples; void VALLEY;

/** A round picture of each creature's face, drawn from the creature itself: kind → data address. */
export function faces() {
    const N = 176, { renderer } = R.get(), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 0.1, 30), rt = new THREE.WebGLRenderTarget(N, N, { samples: 4 }), px = new Uint8Array(N * N * 4), out = {}, sun = new THREE.DirectionalLight(0xfff0d0, 7), c = document.createElement('canvas'), was = renderer.getRenderTarget(), col = new THREE.Color(), a0 = renderer.getClearAlpha(); renderer.getClearColor(col);
    sun.position.set(2, 3, 3); scene.add(sun, new THREE.HemisphereLight(0xdfeaf0, 0x7a6a48, 3.2)); c.width = c.height = N; const g = c.getContext('2d'), h = v => { v /= 255; v = v * 1.05; return 255 * Math.min(1, v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055); }, S = { speed: 0, state: 'idle', act: null, look: { x: 0, y: 0 }, turn: 0, hop: 0 };
    renderer.setClearColor(0x000000, 0);
    for (const k of LIST) { const m = new Critter(k); scene.add(m.root); m.blink = 9; for (let i = 0; i < 20; i++) m.animate(1 / 60, S); m.u.uLid.value = 0; m.root.updateMatrixWorld(true); const p = m.B.head.getWorldPosition(new THREE.Vector3()), e = k.body.eyes, s = (Array.isArray(e) ? e[0] : e).r / 0.062, d = 2.3 * Math.max(0.9, Math.min(k.guardian ? 2.6 : 1.5, s)); p.y += 0.05 * s; p.z += 0.12 * s; cam.position.set(p.x + d * 0.52, p.y + d * 0.13, p.z + d * 0.84); cam.lookAt(p); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); renderer.readRenderTargetPixels(rt, 0, 0, N, N, px); const I = g.createImageData(N, N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, o = ((N - 1 - y) * N + x) * 4; I.data[o] = h(px[i]); I.data[o + 1] = h(px[i + 1]); I.data[o + 2] = h(px[i + 2]); I.data[o + 3] = px[i + 3]; } g.putImageData(I, 0, 0); out[k.id] = c.toDataURL(); m.dispose(); }
    renderer.setClearColor(col, a0); renderer.setRenderTarget(was); rt.dispose(); return out;
}
