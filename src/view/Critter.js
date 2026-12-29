// ============================================================
// CRITTER — a creature you can see: its skin on its bones, moved by what it is doing
// ============================================================
// No clips: every pose is worked out from the state, and the joints are eased toward it, so one thing always runs into the next.
// Which way it moves is its `plan`: quad (four legs), hop (two), wing (flies). A new creature with one of these plans needs no code.
//
//   new Critter(kind) → .root (add it to the scene, place and turn it)     .animate(dt, S)
//   S: { speed m/s, turn rad/s, state, act: { kind, phase: 'tell'|'go'|'after', k 0..1 } | null, look: { x, y } | null, hop: m off the ground,
//        warn 0..1, flash 0..1, mood 0..1, tint: colour | null, happy }
// ============================================================
import { THREE } from '../engine/lib.js';
import { sculpt } from './sculpt.js';
import { hide } from './hide.js';
import { quality } from '../engine/Renderer.js';

const built = new Map();
/** The body of a kind, made once and shared by all of them. */
export function bodyOf(kind) {
    let b = built.get(kind.id);
    if (!b) built.set(kind.id, b = sculpt(kind.body, { cells: kind.guardian ? 80 : kind.folk ? 52 : quality.tier === 'mobile' ? 58 : 66 }));
    return b;
}
const { sin, cos, max, min, abs, PI } = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), smooth = t => t * t * (3 - 2 * t);
let seed = 1;

export class Critter {
    constructor(kind) {
        this.kind = kind;
        const b = bodyOf(kind); this.tris = b.tris;
        this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body);
        this.mat = hide(kind.body.coat); this.u = this.mat.userData.u;
        this.B = {}; this.rest = {};
        const bones = b.bones.map(d => { const o = new THREE.Bone(); o.name = d.name; this.B[d.name] = o; return o; }), byName = Object.fromEntries(b.bones.map(d => [d.name, d.at]));
        b.bones.forEach((d, i) => { const p = d.parent ? byName[d.parent] : [0, 0, 0]; bones[i].position.set(d.at[0] - p[0], d.at[1] - p[1], d.at[2] - p[2]); this.rest[d.name] = bones[i].position.clone(); (d.parent ? this.B[d.parent] : this.body).add(bones[i]); });
        this.mesh = new THREE.SkinnedMesh(b.geometry, this.mat);
        this.mesh.castShadow = this.mesh.receiveShadow = true;
        this.body.add(this.mesh);
        this.root.updateMatrixWorld(true);
        this.mesh.bind(new THREE.Skeleton(bones), this.mesh.matrixWorld);
        this.mesh.frustumCulled = false;
        this.names = b.bones.map(d => d.name); this.cur = Object.fromEntries(this.names.map(n => [n, [0, 0, 0]])); this.want = Object.fromEntries(this.names.map(n => [n, [0, 0, 0]]));
        this.t = (seed = (seed * 16807) % 2147483647) % 100; this.phase = 0; this.blink = 1 + this.t % 3; this.lid = 0; this.at = { y: 0, rx: 0, rz: 0, ry: 0, z: 0, s: 1 }; this.to = { ...this.at }; this.side = 1; this.lean = 0; this.glance = [0, 0]; this.earT = 0;
        this.leg = kind.plan === 'wing' ? 0.6 : (byName.foreL || [0, 0.4])[1];
    }
    r(n, x = 0, y = 0, z = 0) { const w = this.want[n]; if (w) { w[0] += x; w[1] += y; w[2] += z; } }
    // Both of a pair: y and z mirrored.
    rr(n, x = 0, y = 0, z = 0) { this.r(n + 'L', x, y, z); this.r(n + 'R', x, -y, -z); }

    animate(dt, S) {
        this.t += dt; const t = this.t, O = this.to, k = this.kind;
        for (const n of this.names) this.want[n].fill(0);
        O.y = O.rx = O.rz = O.ry = O.z = 0; O.s = 1;
        const sp = S.speed || 0, out = S.state === 'winded' || S.state === 'gone', step = sp / (this.leg * 5.2);
        this.phase += dt * step * 2 * PI * (k.plan === 'hop' ? 0.5 : 0.62) * (sp > 0.05 ? 1 : 0);
        this.lean += (clamp(S.turn || 0, -4, 4) * 0.06 * min(1, sp / 4) - this.lean) * min(1, dt * 8);
        O.rz = -this.lean;
        this[k.plan](sp, t, S, out);
        if (S.act && !out) this.acting(S.act, S);
        if (S.state === 'hurt') { this.r('neck', -0.5); this.r('head', -0.25); O.rx -= 0.16; O.y -= 0.05; }
        if (S.state === 'bow') { O.rx += 0.2; O.y -= 0.05; this.r('neck', 0.75); this.r('head', 0.35); this.rr('fore', -0.35); this.rr('shin', 0.6); }
        if (S.state === 'roll') { O.rz += PI * 0.9 + sin(t * 9) * 0.25; O.y += this.leg * 0.9; for (const n of ['fore', 'hind']) this.rr(n, sin(t * 11) * 0.5, 0, 0); }
        if (S.happy) { O.y += abs(sin(t * 9)) * 0.12; this.r('tail1', 0, sin(t * 16) * 0.6); this.r('tail2', 0, sin(t * 16 - 0.6) * 0.5); }
        // Ease: the legs of a run keep up with the ground, the rest of it follows on.
        const quick = 1 - Math.exp(-dt * (S.act?.phase === 'go' ? 40 : sp > 1 ? 26 : 13)), slow = 1 - Math.exp(-dt * 12);
        for (const n of this.names) { const c = this.cur[n], w = this.want[n], q = /^(fore|shin|hind|hock|foot|wing)/.test(n) ? quick : slow; for (let i = 0; i < 3; i++) c[i] += (w[i] - c[i]) * q; this.B[n].rotation.set(c[0], c[1], c[2]); }
        for (const i in O) this.at[i] += (O[i] - this.at[i]) * (i === 'ry' ? 1 : S.act?.phase === 'go' ? quick : slow);
        const A = this.at; this.body.position.set(0, A.y + (S.hop || 0), A.z); this.body.rotation.set(A.rx, A.ry, A.rz); this.body.scale.set(1 / Math.sqrt(A.s), A.s, 1 / Math.sqrt(A.s));
        this.face(dt, S, out);
    }

    // ---- four legs ---------------------------------------------------------------------------------------------
    quad(sp, t, S, out) {
        const O = this.to, p = this.phase, run = smooth(clamp((sp - 2.6) / 2.4)), amp = clamp(sp / 2.4) * (0.42 + 0.3 * run);
        if (out) return this.flop(t);
        const legs = [['foreL', 'shinL', 0, 1], ['foreR', 'shinR', PI * (1 - 0.86 * run), 1], ['hindL', 'hockL', PI * (1 + 0.12 * run), -1], ['hindR', 'hockR', PI * (1 - run) * 1 + run * PI * 1.28, -1]];
        for (const [u, l, o, f] of legs) { const a = p + o, sw = sin(a), lift = max(0, cos(a)); this.r(u, sw * amp - lift * amp * 0.35); this.r(l, f > 0 ? lift * amp * 1.5 : -lift * amp * 0.4 + 0.0); if (f < 0) this.r(l, lift * amp * 1.0); }
        O.y += abs(sin(p + (run ? 0.6 : 0))) * 0.05 * amp * 2 * (1 + run);
        O.rx += sin(p + 0.5) * 0.1 * run; this.r('chest', -sin(p + 0.5) * 0.16 * run); this.r('neck', -sin(p + 0.9) * 0.1 * run + 0.18 * run); this.r('head', -0.12 * run + sin(p * 2) * 0.03 * amp);
        const idle = 1 - clamp(sp / 1.2), br = sin(t * 1.9);
        this.r('chest', br * 0.02 * idle); this.r('neck', br * 0.035 * idle); O.s += br * 0.008 * idle;
        this.r('tail1', 0.1 * run, sin(t * 1.7) * 0.25 * idle + sin(p) * 0.22 * (1 - idle)); this.r('tail2', 0, sin(t * 1.7 - 0.8) * 0.3 * idle + sin(p - 0.9) * 0.25 * (1 - idle)); this.r('tail3', 0, sin(t * 1.7 - 1.6) * 0.3 * idle);
        if (this.B.nose1) { this.r('nose1', sin(t * 2.3) * 0.12, sin(t * 1.3) * 0.16); this.r('nose2', sin(t * 2.3 - 0.8) * 0.2, sin(t * 1.3 - 0.7) * 0.2); }
    }
    flop(t) {
        const O = this.to, h = this.leg; O.rz = 1.36; O.y = h * 0.42; O.s = 1 + sin(t * 3.4) * 0.02;
        this.r('neck', 0.25 + sin(t * 3.4) * 0.03, 0, 0.12); this.r('head', 0.1); this.r('jaw', 0.35);
        this.rr('fore', -0.5, 0, 0); this.rr('hind', 0.35, 0, 0); this.rr('shin', 0.55); this.rr('hock', -0.35); this.r('tail1', 0.4, 0.3); this.rr('ear', 0.4, 0, 0.3);
    }
    // ---- two ---------------------------------------------------------------------------------------------------
    hop(sp, t, S, out) {
        if (out) { this.flop(t); this.to.y = 0.22; return; }
        const O = this.to, p = this.phase, go = clamp(sp / 2), up = max(0, sin(p)), down = max(0, -sin(p)), idle = 1 - go;
        O.y += up * 0.42 * go * (0.5 + sp / 12) - down * 0.08 * go; O.rx += (0.38 - cos(p) * 0.26) * go; O.s += (up * 0.06 - down * 0.1) * go;
        this.rr('hind', (up * 0.9 - down * 0.5 - 0.1) * go); this.rr('hock', (-up * 0.9 + down * 0.4) * go); this.rr('foot', (up * 0.8) * go);
        this.r('neck', -0.3 * go + cos(p) * 0.12 * go); this.r('head', -0.1 * go); this.rr('fore', -0.3 * go + sin(t * 2.2) * 0.04, 0, 0);
        this.r('tail1', (-0.25 + sin(p - 0.6) * 0.4) * go + sin(t * 1.6) * 0.06, sin(t * 1.4) * 0.2 * idle); this.r('tail2', sin(p - 1.3) * 0.4 * go, sin(t * 1.4 - 0.7) * 0.25 * idle); this.r('tail3', sin(p - 1.9) * 0.4 * go, sin(t * 1.4 - 1.3) * 0.2 * idle);
        this.rr('ear', 0.55 * go * (0.5 + up) + sin(t * 1.9) * 0.04, 0, 0.1 * go); O.s += sin(t * 2.6) * 0.012 * idle;
    }
    // ---- wings ------------------------------------------------------------------------------------------------
    wing(sp, t, S, out) {
        const O = this.to;
        if (out) { O.y = -0.28; O.rz = 0.25; O.rx = 0.1; this.rr('wing', 0, 0, -0.5 + sin(t * 2.4) * 0.08); this.rr('hindwing', 0, 0, -0.35); this.r('head', 0.4); this.rr('ear', 0.5); return; }
        const f = t * (13 + sp * 1.2), b = sin(f), S1 = 0.62 + 0.1 * clamp(sp / 5);
        this.rr('wing', 0.1, b * 0.12, b * S1 + 0.18); this.rr('hindwing', 0, 0, sin(f - 0.7) * S1 * 0.8 + 0.1);
        O.y += (k => k.flies)(this.kind) - 0.35 + sin(t * 2.1) * 0.08 - b * 0.03; O.rx += clamp(sp / 7) * 0.42; this.r('neck', -clamp(sp / 7) * 0.3);
        this.r('tail1', 0.16 + sin(t * 2.1 - 0.6) * 0.1); this.r('tail2', 0.16 + sin(t * 2.1 - 1.2) * 0.12); this.rr('ear', sin(t * 2.7) * 0.07 + clamp(sp / 7) * 0.4, 0, sin(t * 1.9) * 0.05); this.rr('fore', 0.3 + sin(t * 3) * 0.1); this.rr('hind', 0.5 + sin(t * 3 + 1) * 0.1);
    }

    // ---- doing something ------------------------------------------------------------------------------------------
    acting(a) {
        const O = this.to, q = a.phase === 'tell' ? smooth(clamp(a.k * 1.6)) : 1, go = a.phase === 'go', after = a.phase === 'after', e = after ? 1 - smooth(clamp(a.k)) : 1, shake = a.phase === 'tell' ? sin(this.t * 46) * 0.018 * q : 0, h = this.leg;
        const crouch = m => { O.y -= h * 0.24 * m; this.rr('fore', -0.45 * m); this.rr('shin', 0.95 * m); this.rr('hind', -0.6 * m); this.rr('hock', 0.9 * m); };
        switch (a.kind) {
        case 'strike': { const w = after ? e : sin(clamp(a.k) * PI); this.r('neck', 0.35 * w, 0.5 * w * a.side); this.r('head', -0.2 * w, 0.3 * w * a.side); this.r('jaw', 0.5 * w); O.z += 0.22 * w; O.rx += 0.08 * w; O.rz += a.side * 0.1 * w; this.r(a.side > 0 ? 'foreL' : 'foreR', -1.1 * w); if (this.kind.plan === 'hop') { this.rr('hind', -0.9 * w); O.rx -= 0.35 * w; } break; }
        case 'dodge': O.rx += sin(a.k * PI) * 0.12; O.rz += (a.side || 0) * sin(a.k * PI) * 0.5; O.y += sin(a.k * PI) * 0.22; this.rr('fore', -0.7); this.rr('hind', 0.8); break;
        case 'lunge':
            if (!go && !after) { crouch(q); O.z -= 0.2 * q; O.rx -= 0.05 * q; this.r('neck', 0.5 * q); this.r('head', -0.3 * q + shake); this.rr('ear', 0.7 * q); this.r('tail1', -0.5 * q); O.rz += shake; } else { O.y += 0.12 * e * sin(clamp(a.k) * PI); O.rx += 0.06 * e; this.r('neck', 0.35 * e); this.r('head', -0.35 * e); this.rr('fore', -1.0 * e); this.rr('shin', 0.2 * e); this.rr('hind', 0.95 * e); this.r('jaw', 0.5 * e); O.s += 0.0; }
            break;
        case 'leap':
            if (!go && !after) { crouch(q * 1.25); O.rx -= 0.12 * q; this.r('neck', 0.35 * q); this.r('head', -0.3 * q + shake); this.rr('ear', 0.6 * q); O.s -= 0.1 * q; } else { const d = go ? smooth(clamp((a.k - 0.45) * 2)) : 1; O.rx += (go ? -0.5 + 0.95 * d : 0.1) * e; this.rr('fore', (-1.1 + 0.5 * d) * e); this.rr('hind', (0.9 - 1.5 * d) * e); this.rr('hock', 0.3 * e); this.rr('foot', 0.5 * (1 - d) * e); this.rr('ear', 0.7 * (1 - d) * e); this.rr('wing', 0, 0, 0.7 * e); if (after) O.s -= 0.14 * e; }
            break;
        case 'burst':
            if (!go && !after) { crouch(q * 0.9); O.ry = -0.7 * q; this.r('head', 0.2 * q + shake); this.r('tail1', 0, 0.9 * q); O.s -= 0.07 * q; } else { O.ry = go ? -0.7 + smooth(clamp(a.k)) * (2 * PI + 0.7) : 0; O.y += 0.16 * e; this.r('tail1', 0, -0.9 * e); this.r('tail2', 0, -0.5 * e); O.s += 0.05 * e; this.rr('wing', 0, 0, 0.5 * e); }
            break;
        case 'bolt': case 'cone':
            if (!go && !after) { O.rx -= 0.14 * q; this.r('neck', -0.55 * q); this.r('head', -0.25 * q + shake); this.r('nose1', -0.5 * q); O.z -= 0.08 * q; this.r('chest', -0.1 * q); } else { O.rx += 0.1 * e; O.z += 0.06 * e; this.r('neck', 0.4 * e); this.r('head', -0.15 * e + sin(this.t * 40) * 0.03 * e); this.r('jaw', 0.75 * e); this.r('nose1', -0.75 * e); this.r('nose2', -0.5 * e); }
            break;
        case 'zone': case 'wave':
            if (!go && !after) { O.rx -= 0.62 * q; O.y += h * 0.3 * q; this.rr('fore', -1.1 * q, 0, 0.2 * q); this.rr('shin', 1.2 * q); this.rr('hind', 0.55 * q); this.r('neck', 0.3 * q + shake); if (this.kind.plan !== 'quad') { O.rx += 0.4 * q; O.y += 0.2 * q; } } else { O.rx += 0.14 * e; O.y -= h * 0.16 * e; this.rr('fore', -0.3 * e); this.r('neck', 0.45 * e); O.s -= 0.06 * e; }
            break;
        case 'guard': crouch(0.8 * e); this.r('neck', 0.8 * e); this.r('head', 0.4 * e); this.r('tail1', -0.7 * e); O.s += 0.05 * e + sin(this.t * 30) * 0.01; break;
        case 'mend': this.r('neck', -0.45 * e); this.r('head', -0.2 * e); this.r('nose1', -0.6 * e); O.y += 0.04 * sin(this.t * 6); this.rr('ear', -0.2 * e); break;
        case 'cry': O.rx -= 0.2 * e; this.r('neck', -0.65 * e); this.r('head', -0.45 * e + sin(this.t * 30) * 0.02); this.r('jaw', 0.8 * e); this.rr('fore', 0.2 * e); break;
        }
    }

    face(dt, S, out) {
        const u = this.u, m = S.act && !out ? 1 : S.mood || 0;
        if ((this.blink -= dt) < -0.14) this.blink = 1.6 + (this.t * 7.3 % 3.4);
        const want = out ? 0.86 : S.grey > 0.5 && !S.act ? 0.45 : S.happy ? 0.9 : S.state === 'bow' ? 0.8 : S.state === 'hurt' ? 0.75 : this.blink < 0 ? 1 : 0;
        this.lid += (want - this.lid) * min(1, dt * 26); u.uLid.value = this.lid;
        u.uMood.value += (m - u.uMood.value) * min(1, dt * 9);
        const L = S.look || { x: sin(this.t * 0.7) * 0.4 * (sin(this.t * 0.31) > 0.3 ? 1 : 0), y: 0 };
        this.glance[0] += (clamp(L.x, -1, 1) - this.glance[0]) * min(1, dt * 14); this.glance[1] += (clamp(L.y || 0, -1, 1) - this.glance[1]) * min(1, dt * 14); u.uGlance.value.set(this.glance[0], this.glance[1]);
        if (S.look && this.B.neck && !out && !S.act) { this.B.neck.rotation.y += this.glance[0] * 0.35; this.B.head.rotation.y += this.glance[0] * 0.35; }
        if ((this.earT -= dt) < 0) this.earT = 1.5 + this.t * 3.1 % 3; const fl = max(0, 0.18 - this.earT) * 5; if (this.B.earL) { this.B.earL.rotation.z += sin(fl * 9) * 0.25 * fl; }
        u.uWarn.value += ((S.warn || 0) - u.uWarn.value) * min(1, dt * 20); u.uFlash.value = S.flash || 0;
        u.uGlow.value = out ? 0.25 : 0.85 + 0.15 * sin(this.t * 5.3) + (S.act ? 0.8 : 0);
        if (S.tint) u.uTint.value.setHex(S.tint); u.uTintK.value += ((S.tint ? 0.7 : 0) - u.uTintK.value) * min(1, dt * 6); u.uGrey.value += ((S.grey || 0) * 0.85 - u.uGrey.value) * min(1, dt * 1.6);
    }
    dispose() { this.root.parent?.remove(this.root); this.mat.dispose(); this.mesh.skeleton.dispose(); }
}
