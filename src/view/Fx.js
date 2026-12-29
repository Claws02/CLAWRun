// ============================================================
// FX — what a move looks like: warnings on the ground, elements, dust, light
// ============================================================
// Told what happened by the world's events (view/Stage.js), and asked to draw bolts, zones and warnings as they stand each frame. Changes nothing.
// ============================================================
import { THREE } from '../engine/lib.js';
import { Particles } from './Particles.js';
import { Quads, Drapes, flareMat, ringMat, decalMat, MARK } from './Quads.js';
import * as Lights from '../engine/Lights.js';
import { lens } from '../engine/Post.js';
import { bodyMaterial, seeded } from '../engine/Kit.js';
import { ELEMENTS } from '../data/elements.js';
import { MOVES } from '../data/moves.js';
import { quality } from '../engine/Renderer.js';
import { height, water } from '../sim/land.js';
import { ripples } from './Ground.js';
import { settings } from '../ui/settings.js';

const R = (a = 1, b) => b === undefined ? (Math.random() * 2 - 1) * a : a + Math.random() * (b - a), _c = new THREE.Color(), _v = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

// A patch of ground lit up in the shape a blow will take, filling as it comes. Draped over the land.
class Warning {
    constructor(scene) {
        this.n = 15; const g = this.g = new THREE.PlaneGeometry(2, 2, this.n - 1, this.n - 1); this.uv = Float32Array.from(g.attributes.position.array); g.attributes.position.setUsage(THREE.DynamicDrawUsage);
        this.u = { uShape: { value: 0 }, uFill: { value: 0 }, uArc: { value: 1 }, uCol: { value: new THREE.Color() }, uA: { value: 0 }, uTime: { value: 0 } };
        this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6,
            vertexShader: 'attribute vec2 aP; varying vec2 vP; void main() { vP = aP; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
            fragmentShader: `uniform float uShape, uFill, uArc, uA, uTime; uniform vec3 uCol; varying vec2 vP;
void main() { float e, f, edge; vec2 p = vP; float r = length(p);
  if (uShape < 0.5) { e = 1.0 - r; f = r; } else if (uShape < 1.5) { float a = abs(atan(p.x, p.y)); e = min(1.0 - r, (uArc - a) * r); f = r; } else { e = min(1.0 - abs(p.x), min(p.y + 1.0, 1.0 - p.y) * uArc); f = p.y * 0.5 + 0.5; }
  if (e < 0.0) discard; float w = fwidth(e) * 1.6 + 0.012; edge = smoothstep(0.05 + w, 0.02, e); float in_ = smoothstep(uFill + 0.02, uFill - 0.02, f), front = smoothstep(0.07, 0.0, abs(f - uFill));
  float hatch = 0.75 + 0.25 * sin((p.x + p.y) * 26.0 - uTime * 5.0);
  // A dark skirt round a bright line, so it reads on any ground, and by shape as much as by colour.
  float skirt = smoothstep(0.17, 0.03, e) * 0.55, a = max(max(edge, skirt), max(in_ * 0.5 * hatch, front * 0.85)) + 0.12;
  vec3 c = mix(uCol, vec3(1.0, 0.96, 0.86), max(edge, front) * 0.5); c = mix(c, vec3(0.1, 0.06, 0.04), clamp(skirt * 1.4 * (1.0 - edge) * (1.0 - front) * (1.0 - in_ * 0.7), 0.0, 1.0)); gl_FragColor = vec4(c, min(1.0, a) * uA); }` }));
        g.setAttribute('aP', new THREE.BufferAttribute(Float32Array.from({ length: this.n * this.n * 2 }, (_, i) => this.uv[(i >> 1) * 3 + i % 2]), 2)); this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 4; scene.add(this.mesh);
    }
    show({ x, z, face = 0, shape, w, l, arc = 1, fill, col, a = 1, t }) {
        const P = this.g.attributes.position.array, s = Math.sin(face), c = Math.cos(face); this.mesh.visible = true;
        for (let i = 0; i < this.n * this.n; i++) { let u = this.uv[i * 3], v = this.uv[i * 3 + 1]; const lx = u * w, lz = shape === 2 ? (v * 0.5 + 0.5) * l : v * l, X = x + c * lx + s * lz, Z = z - s * lx + c * lz; P[i * 3] = X; P[i * 3 + 1] = Math.max(height(X, Z), -0.55) + 0.06; P[i * 3 + 2] = Z; }
        this.g.attributes.position.needsUpdate = true; const U = this.u; U.uShape.value = shape; U.uFill.value = fill; U.uArc.value = arc; U.uCol.value.set(col); U.uA.value = a; U.uTime.value = t;
    }
}
// Things that rise out of the ground and sink back: roots, broken stone.
class Rise {
    constructor(scene, geo, n) { this.n = n; this.m = new THREE.InstancedMesh(geo, bodyMaterial(), n); this.m.castShadow = true; this.m.receiveShadow = true; this.m.frustumCulled = false; this.m.visible = false; scene.add(this.m); this.q = []; this.o = new THREE.Object3D(); }
    add(o) { if (this.q.length >= this.n) this.q.shift(); this.q.push({ t: -(o.wait || 0), life: 1.4, s: 1, up: 0.12, lean: 0, ...o }); }
    update(dt) {
        let n = 0; this.q = this.q.filter(q => { q.t += dt; if (q.t < 0) return true; if (q.t > q.life) return false; const k = Math.min(1, q.t / q.up), d = Math.min(1, (q.life - q.t) / 0.35), e = (1 - (1 - k) ** 3) * (k < 1 ? 1 : 1 + 0.12 * Math.exp(-(q.t - q.up) * 9) * Math.sin((q.t - q.up) * 30)) * d, O = this.o;
            if (q.vx !== undefined) { q.vy -= 18 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const g = height(q.x, q.z) + 0.05; if (q.y < g) { q.y = g; q.vy *= -0.3; q.vx *= 0.6; q.vz *= 0.6; q.w *= 0.5; } q.a = (q.a || 0) + q.w * dt; O.position.set(q.x, q.y, q.z); O.rotation.set(q.a, q.turn, q.a * 0.7); O.scale.setScalar(q.s * d); } else { O.position.set(q.x, q.y - (1 - e) * q.s * 1.1, q.z); O.rotation.set(q.lean, q.turn, 0, 'YXZ'); O.scale.set(q.s, q.s * Math.max(0.05, e), q.s); }
            O.updateMatrix(); this.m.setMatrixAt(n++, O.matrix); return true; }); this.m.count = n; this.m.visible = n > 0; if (n) this.m.instanceMatrix.needsUpdate = true;
    }
}
function rootGeo() {
    const pos = [], col = [], nor = [], idx = [], rows = 9, seg = 6; for (let j = 0; j <= rows; j++) { const t = j / rows, r = 0.17 * (1 - t) ** 0.8 + 0.012, x = Math.sin(t * 2.6) * 0.22, z = 0.55 * t * t - 0.1, y = Math.sin(t * 1.75) * 1.25 - 0.1; for (let i = 0; i < seg; i++) { const a = i / seg * 6.283 + t * 2; pos.push(x + Math.cos(a) * r, y, z + Math.sin(a) * r); nor.push(Math.cos(a), 0.2, Math.sin(a)); const k = (i % 2 ? 1.1 : 0.6) * (0.75 + 0.5 * t); col.push(0.2 * k, 0.13 * k, 0.07 * k); } }
    for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) { const a = j * seg + i, b = j * seg + (i + 1) % seg; idx.push(a, a + seg, b, b, a + seg, b + seg); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
function rockGeo() { const g = new THREE.IcosahedronGeometry(0.5, 1), p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const f = 0.75 + 0.45 * seeded(Math.round(p.getX(i) * 9) * 3 + Math.round(p.getY(i) * 9) * 7 + Math.round(p.getZ(i) * 9) * 13); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f); } g.computeVertexNormals(); for (let i = 0; i < p.count; i++) { const k = 0.8 + 0.4 * seeded(Math.floor(i / 3)); c.push(0.23 * k, 0.19 * k, 0.14 * k); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.deleteAttribute('uv'); return g; }

export class Fx {
    constructor(scene) {
        this.scene = scene; this.t = 0; const P = this.P = new Particles(scene, { additive: 1100, alpha: 1420 }); this.pool = {}; for (const [k, n] of Object.entries({ flame: 260, ember: 200, spark: 160, mote: 420 })) this.pool[k] = P.pool(n, k); for (const [k, n] of Object.entries({ dust: 300, chip: 160, drop: 320, mist: 180, streak: 160, smoke: 100 })) this.pool[k] = P.pool(n, k);
        this.pool.petal = P.pool(150, { kind: 'chip', add: false, g: -0.35, drag: 0.5, turb: 0.9, c0: 0xffffff, a0: 0.95, c1: 0xffffff, a1: 0, spin: 2.5 });
        this.flares = new Quads(scene, 40, flareMat()); this.rings = new Quads(scene, 24, ringMat()); this.marks = new Quads(scene, 40, decalMat()); this.drapes = new Drapes(scene, 7, height);
        this.warn = Array.from({ length: 12 }, () => new Warning(scene)); this.roots = new Rise(scene, rootGeo(), 90); this.rocks = new Rise(scene, rockGeo(), 90);
        this.stones = new THREE.InstancedMesh(rockGeo(), bodyMaterial(), 12); this.stones.frustumCulled = false; this.stones.castShadow = true; scene.add(this.stones); this.mud = Array.from({ length: 4 }, () => { const m = new Warning(scene); return m; });
        this.airCol = 0xffffff; this.o = new THREE.Object3D(); this.flying = [];
    }
    get k() { return quality.fx ?? 1; }
    puff(pool, n, f) { n = Math.ceil(n * this.k); for (let i = 0; i < n; i++) this.pool[pool].spawn(f(i / n, i)); }
    flare(p, col, s, life = 0.3) { if (settings.calm) { s *= 0.5; } this.flares.put(p, this.t, life, s, 0, _c.set(col)); }
    ring(p, col, r, life = 0.5) { this.rings.put(p, this.t, life, r, 0, _c.set(col)); }
    mark(x, z, kind, s, life = 9) { if (this.k < 0.7) return; if (s > 2.4) return this.drapes.put(x, z, this.t, life, s, MARK[kind]); const e = 0.5, n = _v.set(height(x - e, z) - height(x + e, z), 2 * e, height(x, z - e) - height(x, z + e)).normalize(); this.marks.put({ x, y: height(x, z), z }, this.t, life, s, MARK[kind], _c.set(0xffffff), [n.x, n.y, n.z, Math.random() * 6.28]); }
    dust(x, y, z, n = 8, s = 1, col) { this.puff('dust', n, () => ({ x: x + R(0.3 * s), y: y + 0.1, z: z + R(0.3 * s), vx: R(2 * s), vy: R(0.4, 1.8), vz: R(2 * s), max: R(0.5, 1), s0: 0.25 * s, s1: 0.9 * s, ...(col ? { c0: col, c1: col } : {}) })); }

    // ---- a blow lands ----------------------------------------------------------------------------------------------------
    hit(p, el, big = 1) {
        const c = ELEMENTS[el].col; this.flare(p, c, 1.5 * big, 0.26); if (big > 1.3) lens(p, 1.6 * big, 0.03, { secs: 0.25, ring: true });
        this.puff('spark', 6 * big, () => ({ ...p, vx: R(6), vy: R(1, 6), vz: R(6), max: R(0.25, 0.5), s0: 0.09, s1: 0.02, c0: c })); if (el === 'plain') this.dust(p.x, p.y, p.z, 6, 0.8 * big); else this[el](p, big);
    }
    fire(p, k = 1) { this.puff('flame', 9 * k, () => ({ x: p.x + R(0.3 * k), y: p.y + R(0.2), z: p.z + R(0.3 * k), vx: R(1.6), vy: R(1, 3), vz: R(1.6), max: R(0.3, 0.6), s0: 0.5 * k, s1: 0.12 })); this.puff('ember', 6 * k, () => ({ ...p, vx: R(3), vy: R(1, 5), vz: R(3), max: R(0.5, 1.1), s0: 0.07, s1: 0.02 })); Lights.flash(p, 0xff7a2a, 26 * k, 8, 0.3); }
    water(p, k = 1) { this.puff('drop', 12 * k, () => ({ x: p.x + R(0.2), y: p.y, z: p.z + R(0.2), vx: R(4), vy: R(1.5, 5), vz: R(4), max: R(0.4, 0.8), s0: 0.13, s1: 0.05 })); this.puff('mist', 4 * k, () => ({ ...p, vx: R(1.4), vy: R(0.5, 1), vz: R(1.4), max: R(0.4, 0.7), s0: 0.4, s1: 1.1 * k })); }
    air(p, k = 1) { this.puff('streak', 9 * k, () => ({ x: p.x + R(0.4), y: p.y + R(0.4), z: p.z + R(0.4), vx: R(8), vy: R(3), vz: R(8), max: R(0.25, 0.45), s0: 0.16, s1: 0.05 })); this.puff('mote', 4 * k, () => ({ ...p, vx: R(2), vy: R(1), vz: R(2), max: 0.5, s0: 0.16, s1: 0.02 })); }
    earth(p, k = 1) { this.puff('chip', 9 * k, () => ({ ...p, vx: R(4), vy: R(2, 6), vz: R(4), max: R(0.5, 0.9), s0: 0.14, s1: 0.1 })); this.dust(p.x, p.y, p.z, 6 * k, 0.9 * k); }
    steam(p) { this.puff('smoke', 10, () => ({ x: p.x + R(0.5), y: p.y, z: p.z + R(0.5), vx: R(0.8), vy: R(1, 2.4), vz: R(0.8), max: R(0.7, 1.3), s0: 0.5, s1: 1.5, white: true })); }
    slip(p) { this.ring({ x: p.x, y: p.y + 0.06, z: p.z }, 0xffffff, 2, 0.4); this.puff('streak', 12, i => ({ x: p.x + Math.cos(i * 6.28) * 0.5, y: p.y + 0.5, z: p.z + Math.sin(i * 6.28) * 0.5, vx: Math.cos(i * 6.28) * 7, vy: 1, vz: Math.sin(i * 6.28) * 7, max: 0.3, s0: 0.12, s1: 0.03, c0: 0xffffff })); }
    joy(p, n = 26) { this.puff('mote', n, () => ({ x: p.x + R(0.7), y: p.y + R(0.2, 1), z: p.z + R(0.7), vx: R(1.2), vy: R(1, 3), vz: R(1.2), max: R(0.8, 1.7), s0: 0.2, s1: 0.03, c0: 0xffe08a, c1: 0xff9a5a })); this.puff('petal', n * 0.6, () => ({ x: p.x + R(0.9), y: p.y + R(0.5, 1.4), z: p.z + R(0.9), vx: R(2), vy: R(1.5, 4), vz: R(2), max: R(1.4, 2.4), s0: 0.16, s1: 0.13, c0: this.airCol })); }
    crash(x, z, k = 1) { const y = height(x, z); for (let i = 0; i < 7 * k; i++) this.rocks.add({ x, y: y + 0.6, z, vx: R(4), vy: R(3, 7), vz: R(4), w: R(9), s: R(0.15, 0.4), life: R(1, 1.8), turn: R(3) }); this.dust(x, y, z, 14, 1.6); this.mark(x, z, 'crack', 3 * k); }
    quake(x, z, k = 1) { const y = height(x, z); this.ring({ x, y: y + 0.1, z }, 0xf2d6a0, 7 * k, 0.6); this.dust(x, y, z, 16 * k, 1.8); this.mark(x, z, 'crack', 4.5 * k, 12); }

    // ---- a move goes ----------------------------------------------------------------------------------------------------------
    go(b, a, y) {
        const m = a.m, s = Math.sin(a.face), c = Math.cos(a.face), big = b.kind.guardian ? 1.9 : 1, p = { x: b.x + s * b.r, y: y + 0.6 * b.size, z: b.z + c * b.r }, C = ELEMENTS[m.el].col;
        if (m.kind === 'burst') { const r = m.reach * big + b.r; this.ring({ x: b.x, y: y + 0.12, z: b.z }, C, r, 0.42); this.dust(b.x, y, b.z, 10, 1.3); if (m.el === 'fire') { this.puff('flame', 44, i => { const g = i * 6.283, v = m.reach * 3.4; return { x: b.x + Math.cos(g) * b.r, y: y + 0.3, z: b.z + Math.sin(g) * b.r, vx: Math.cos(g) * v, vy: R(0.4, 1.4), vz: Math.sin(g) * v, max: R(0.32, 0.5), s0: 0.65, s1: 0.2 }; }); this.mark(b.x, b.z, 'scorch', r * 1.7); Lights.flash({ x: b.x, y: y + 1, z: b.z }, 0xff7a2a, 60, 12, 0.5); lens({ x: b.x, y: y + 0.6, z: b.z }, r, 0.03, { secs: 0.4, ring: true }); } if (m.el === 'air') this.puff('streak', 46, i => { const g = i * 25, q = R(0.5, m.reach + 0.6); return { x: b.x + Math.cos(g) * q, y: y + R(0.1, 1.9), z: b.z + Math.sin(g) * q, vx: -Math.sin(g) * 9 - Math.cos(g) * 5, vy: R(0, 2), vz: Math.cos(g) * 9 - Math.sin(g) * 5, max: R(0.35, 0.6), s0: 0.2, s1: 0.08 }; }); }
        if (m.kind === 'lunge') { this.dust(b.x, y, b.z, 8, 1.1 * big); if (m.el === 'air') this.puff('streak', 22, () => ({ x: b.x + R(0.7), y: y + R(0.2, 1.3), z: b.z + R(0.7), vx: s * R(8, 18), vy: R(0.6), vz: c * R(8, 18), max: R(0.3, 0.5), s0: 0.2, s1: 0.05 })); }
        if (a.id === 'screech') for (let i = 0; i < 3; i++) this.ring({ x: p.x + s * (0.6 + i * 1.5), y: y + 0.3 + i * 0.1, z: p.z + c * (0.6 + i * 1.5) }, 0xeafff6, 1.2 + i * 0.9, 0.35 + i * 0.08), lens({ x: p.x + s * (1 + i * 1.8), y: p.y, z: p.z + c * (1 + i * 1.8) }, 1.4 + i * 0.6, 0.03, { secs: 0.35, ring: true });
        if (m.kind === 'bolt') { this.flare(p, C, 1.2); if (m.el === 'fire') this.fire(p, 0.5); else this.dust(p.x, p.y, p.z, 4, 0.6); }
        if (a.id === 'icebreaker') this.ice(p, 1.6);
        if (m.kind === 'mend') this.ring({ x: b.x, y: y + 0.1, z: b.z }, 0x9fe8d8, m.reach, 0.8);
        if (m.kind === 'zone' || m.kind === 'wave') this.dust(b.x + s * 0.6, y, b.z + c * 0.6, 8, 1.2 * big);
    }
    ice(p, k = 1) { this.puff('chip', 10 * k, () => ({ ...p, vx: R(4), vy: R(1, 5), vz: R(4), max: R(0.4, 0.8), s0: 0.15, s1: 0.08, c0: 0xdff4ff, c1: 0xa8d8f0 })); this.puff('mist', 4 * k, () => ({ ...p, vx: R(1.6), vy: R(0.4, 1), vz: R(1.6), max: R(0.4, 0.8), s0: 0.4, s1: 1.2 * k, c0: 0xe8f6ff })); }
    /** What you got from a win: lights that swing out and then come home to you. */
    fly(from, to, n) { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + R(0.4); this.flying.push({ ...from, t: -i * 0.045, life: R(0.65, 0.95), to, ox: Math.cos(a) * R(1.2, 2.2), oy: R(1, 2.2), oz: Math.sin(a) * R(1.2, 2.2) }); } }
    /** Dandelion down let go of. */
    down(p, n, s = 1) { this.puff('petal', n, () => ({ x: p.x + R(0.6 * s), y: p.y + R(0.4), z: p.z + R(0.6 * s), vx: R(1.2), vy: R(0.3, 1.8), vz: R(1.2), max: R(1.6, 3), s0: 0.12, s1: 0.1, c0: 0xe6e6de, c1: 0xffffff })); }
    /** Something big comes down out of the air. */
    slam({ x, z, r, k, who }) { const y = height(x, z), cold = who.kind.id === 'oldrime' || who.kind.id === 'shiverel'; this.ring({ x, y: y + 0.1, z }, cold ? 0xd8f0ff : 0xf2d6a0, r * 1.5, 0.5); this.dust(x, y, z, 12 + 16 * k, 1 + 0.8 * k, cold ? 0xe6f0f6 : undefined); this.mark(x, z, 'crack', r * 1.6, 9); if (cold) this.ice({ x, y: y + 0.4, z }, 1 + k); for (let i = 0; i < 4 + 6 * k; i++) this.rocks.add({ x: x + R(r * 0.5), y: y + 0.4, z: z + R(r * 0.5), vx: R(4), vy: R(2, 6), vz: R(4), w: R(9), s: R(0.12, 0.3), life: R(0.8, 1.4), turn: R(3) }); lens({ x, y: y + 0.5, z }, r * 1.2, 0.03, { secs: 0.35, ring: true }); }
    /** An old one pulls itself up: its element, all round it. */
    rage(b, el) { const y = height(b.x, b.z); for (let i = 0; i < 14; i++) { const g = i / 14 * 6.283, p = { x: b.x + Math.cos(g) * 3.6, y: y + 0.4, z: b.z + Math.sin(g) * 3.6 }; if (b.kind.id === 'oldrime') this.ice(p, 1); else this[el === 'plain' ? 'earth' : el](p, 1.1); } this.ring({ x: b.x, y: y + 0.1, z: b.z }, ELEMENTS[el].col, 9, 0.8); this.ring({ x: b.x, y: y + 0.2, z: b.z }, ELEMENTS[el].col, 5, 0.5); Lights.flash({ x: b.x, y: y + 2, z: b.z }, ELEMENTS[el].col, 80, 20, 1); }
    zone(q) {
        const y = height(q.x, q.z);
        if (q.id === 'cinderrain') { this.mark(q.x, q.z, 'scorch', q.r * 2); return; } if (q.id === 'leafstorm') { this.ring({ x: q.x, y: y + 0.1, z: q.z }, ELEMENTS.air.col, q.r, 0.5); return; }
        if (q.id === 'rootsnare') { const n = Math.round(9 * q.r / 2.3); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + R(0.2), d = q.r * R(0.35, 0.95), x = q.x + Math.cos(a) * d, z = q.z + Math.sin(a) * d; this.roots.add({ x, y: height(x, z), z, turn: -a - 1.57, s: R(0.8, 1.35) * (q.r / 2.3), life: R(1.5, 1.9), wait: R(0, 0.08), lean: R(0.15) }); } this.earth({ x: q.x, y: y + 0.3, z: q.z }, 1.6); this.mark(q.x, q.z, 'crack', q.r * 2.2); }
        else { this.water({ x: q.x, y: y + 0.2, z: q.z }, 1.6); this.mark(q.x, q.z, 'wet', q.r * 2.2, q.m.secs + 3); }
    }

    /** Zones that go on for a while: hot ash coming down, or leaves going round. */
    falling(q, lay, dt) {
        const y = height(q.x, q.z), hot = q.id === 'cinderrain', left = Math.min(1, (q.m.secs - q.t) * 3); lay({ x: q.x, z: q.z, shape: 0, w: q.r, l: q.r, fill: 1.2, col: q.by.tame ? '#f4e6c8' : ELEMENTS[q.m.el].css, a: (q.by.tame ? 0.3 : 0.75) * left }); if (!dt) return;
        if (hot) { this.puff('ember', 5, () => { const g = R(3.14), d = q.r * Math.sqrt(Math.random()); return { x: q.x + Math.cos(g) * d, y: y + R(3, 5), z: q.z + Math.sin(g) * d, vx: 0.6, vy: -9, vz: 0.3, max: R(0.35, 0.5), s0: 0.16, s1: 0.1 }; }); this.puff('flame', 2, () => { const g = R(3.14), d = q.r * Math.sqrt(Math.random()); return { x: q.x + Math.cos(g) * d, y: y + 0.15, z: q.z + Math.sin(g) * d, vy: R(0.8, 1.8), max: R(0.25, 0.45), s0: 0.5, s1: 0.1 }; }); Lights.hold(q, { x: q.x, y: y + 1, z: q.z }, 0xff7a2a, 16, 8); }
        else { this.puff('petal', 5, () => { const g = R(3.14), d = q.r * R(0.3, 1); return { x: q.x + Math.cos(g) * d, y: y + R(0.2, 1.8), z: q.z + Math.sin(g) * d, vx: -Math.sin(g) * 8 - Math.cos(g) * 2.4, vy: R(0, 1.6), vz: Math.cos(g) * 8 - Math.sin(g) * 2.4, max: R(0.4, 0.7), s0: 0.24, s1: 0.18, c0: [0xe08a30, 0xc8502a, 0xe8c040, 0x9ab04a][Math.floor(Math.random() * 4)] }; }); this.puff('streak', 2, () => { const g = R(3.14), d = q.r * R(0.6, 1); return { x: q.x + Math.cos(g) * d, y: y + R(0.2, 1.6), z: q.z + Math.sin(g) * d, vx: -Math.sin(g) * 9, vy: 0.6, vz: Math.cos(g) * 9, max: 0.35, s0: 0.14, s1: 0.05 }; }); }
    }

    // ---- what stands or flies this frame -------------------------------------------------------------------------------------------
    draw(dt, world, still) {
        this.t += dt; let w = 0; const T = this.t, warm = '#ff8a3c';
        const lay = o => { if (w < this.warn.length) this.warn[w++].show({ t: T, ...o }); };
        for (const b of world.bodies) { const a = b.act; if (a?.phase === 'go' && a.kind === 'leap' && !b.tame) { const w1 = a.m.width * (b.kind.guardian ? 1.7 : 1); lay({ x: a.at.x, z: a.at.z, fill: 1.2, col: a.m.el === 'plain' ? warm : ELEMENTS[a.m.el].css, shape: 0, w: w1, l: w1 }); } if (!a || a.phase !== 'tell' || !a.m || b.tame) continue; const m = a.m, big = b.kind.guardian ? 1.9 : 1, col = m.el === 'plain' ? warm : ELEMENTS[m.el].css, f = a.k, base = { x: b.x, z: b.z, face: a.face, fill: f, col, a: Math.min(1, a.t * 8) };
            if (m.kind === 'lunge') lay({ ...base, shape: 2, w: m.width * 0.6 * big + b.r * 0.6, l: m.reach * (b.kind.guardian ? 1.5 : 1) + b.r, arc: 8 }); else if (m.kind === 'leap') lay({ x: a.at.x, z: a.at.z, fill: f, col, a: base.a, shape: 0, w: m.width * (b.kind.guardian ? 1.7 : 1), l: m.width * (b.kind.guardian ? 1.7 : 1) }); else if (m.kind === 'burst') lay({ ...base, shape: 0, w: m.reach * big + b.r, l: m.reach * big + b.r }); else if (m.kind === 'cone') lay({ ...base, shape: 1, w: m.reach * big + b.r, l: m.reach * big + b.r, arc: m.arc * Math.PI / 360 }); else if (m.kind === 'bolt') for (let i = 0; i < m.count; i++) lay({ ...base, face: a.face + (i - (m.count - 1) / 2) * (m.spread || 0) * Math.PI / 180, shape: 2, w: 0.42, l: m.reach * 0.75, arc: 12, a: base.a * 0.75 }); else if (m.kind === 'wave') for (const g of b.kind.guardian ? [-0.55, 0, 0.55] : [0]) lay({ ...base, face: a.face + g, shape: 2, w: m.width * 0.8, l: m.reach * (b.kind.guardian ? 1.5 : 1), arc: 8 }); }
        let mud = 0; for (const q of world.zones) { if (q.t < 0) { const f = 1 + q.t / q.m.after; lay({ x: q.x, z: q.z, shape: 0, w: q.r, l: q.r, fill: f, col: q.by.tame ? '#f4e6c8' : ELEMENTS[q.m.el].css, a: q.by.tame ? 0.45 : 1 }); } else if (q.id === 'cinderrain' || q.id === 'leafstorm') this.falling(q, lay, dt); else if (q.id === 'mudslick') { if (mud < 4) this.mud[mud++].show({ x: q.x, z: q.z, shape: 0, w: q.r, l: q.r, fill: 1.2, col: '#4f6a5a', a: 0.85 * Math.min(1, (q.m.secs - q.t) * 3), t: T * 0.3 }); if (Math.random() < 0.5) this.puff('drop', 1, () => ({ x: q.x + R(q.r * 0.7), y: height(q.x, q.z) + 0.1, z: q.z + R(q.r * 0.7), vy: R(1, 2), max: 0.5, s0: 0.12, s1: 0.03 })); } }
        for (let i = w; i < this.warn.length; i++) this.warn[i].mesh.visible = false; for (let i = mud; i < 4; i++) this.mud[i].mesh.visible = false;
        let n = 0; const O = this.o;
        const stone = (x, y, z, k) => { if (n >= 12) return; O.position.set(x, y, z); O.rotation.set(T * 9 + n, T * 6, 0); O.scale.setScalar(k); O.updateMatrix(); this.stones.setMatrixAt(n++, O.matrix); };
        for (const q of world.bolts) {
            const g = height(q.x, q.z), p = { x: q.x, y: g + q.y, z: q.z };
            if (q.wave) { q.step = (q.step || 0) + q.m.speed * dt; while (q.step > 0.75) { q.step -= 0.75; const x = q.x + q.dz * R(0.5) * q.r, z = q.z + q.dx * R(0.5) * q.r;
                if (q.id === 'bogwave') { this.puff('drop', 9, () => { const w = R(q.r); return { x: q.x + q.dz * w, y: g + 0.2, z: q.z - q.dx * w, vx: q.dx * R(2, 6), vy: R(2.5, 5.5) * (1 - 0.5 * Math.abs(w) / q.r), vz: q.dz * R(2, 6), max: R(0.45, 0.7), s0: 0.26, s1: 0.14, c0: 0x7a8a62, c1: 0xb8c8a0 }; }); this.puff('mist', 3, () => { const w = R(q.r); return { x: q.x + q.dz * w, y: g + 0.6, z: q.z - q.dx * w, vx: q.dx * 3, vy: R(0.4, 1.4), vz: q.dz * 3, max: 0.6, s0: 0.7, s1: 1.5, c0: 0xc8cca8 }; }); if (Math.random() < 0.4) this.mark(q.x, q.z, 'wet', q.r * 1.6, 5); }
                else { this.rocks.add({ x, y: height(x, z) + 0.15, z, s: R(0.5, 0.95) * (q.r / 1.6), life: R(0.7, 1), up: 0.08, turn: R(3), lean: R(0.6) }); this.dust(x, g, z, 3, 1); if (Math.random() < 0.35) this.mark(x, z, 'crack', 1.8, 6); } } }
            else if (q.id === 'stonespit') { stone(p.x, p.y, p.z, 0.85); if (Math.random() < 0.6) this.puff('dust', 1, () => ({ ...p, vy: 0.2, max: 0.4, s0: 0.25, s1: 0.5 })); }
            else if (q.id === 'thistleshot') { this.puff('chip', 1, () => ({ ...p, max: 0.12, s0: 0.34, s1: 0.3, c0: 0xc878d8, c1: 0xc878d8 })); if (Math.random() < 0.7) this.puff('petal', 1, () => ({ ...p, vx: R(0.6), vy: 0.3, vz: R(0.6), max: R(0.5, 0.9), s0: 0.13, s1: 0.06, c0: 0xf0e2f4 })); }
            else { this.puff('flame', 2, () => ({ x: p.x + R(0.08), y: p.y + R(0.08), z: p.z + R(0.08), vx: q.dx * 3, vy: 0.4, vz: q.dz * 3, max: R(0.18, 0.32), s0: 0.42, s1: 0.1 })); if (Math.random() < 0.3) this.puff('ember', 1, () => ({ ...p, vx: R(1), vy: 1, vz: R(1), max: 0.6, s0: 0.05, s1: 0.02 })); Lights.hold(q, p, 0xff7a2a, 9, 6); }
        }
        this.stones.count = n; this.stones.visible = n > 0; if (n) this.stones.instanceMatrix.needsUpdate = true;
        for (const b of world.bodies) { const a = b.act; const y = height(b.x, b.z);
            if (a?.phase === 'go' && a.id === 'gush') { const s = Math.sin(a.face), c = Math.cos(a.face); this.puff('drop', 9, () => { const g = R(0.36), v = R(11, 15); return { x: b.x + s * b.r * 1.3, y: y + 0.55 * b.size, z: b.z + c * b.r * 1.3, vx: Math.sin(a.face + g) * v, vy: R(1, 3.2), vz: Math.cos(a.face + g) * v, max: R(0.35, 0.55), s0: 0.2, s1: 0.28 }; }); this.puff('mist', 2, () => { const g = R(0.3), d = R(1, 4.5); return { x: b.x + Math.sin(a.face + g) * d, y: y + 0.5, z: b.z + Math.cos(a.face + g) * d, vx: s * 5, vy: 0.4, vz: c * 5, max: 0.4, s0: 0.5, s1: 1.2 }; }); }
            if (a?.phase === 'go' && (a.id === 'sunlash' || a.id === 'rimebreath')) { const s = Math.sin(a.face), c = Math.cos(a.face), hot = a.id === 'sunlash', k = b.kind.guardian ? 1.7 : 1, half = a.m.arc * Math.PI / 360 * 0.8, from = { x: b.x + s * b.r * 1.2, y: y + (b.kind.guardian ? 1.3 : 0.6 * b.size), z: b.z + c * b.r * 1.2 };
                this.puff(hot ? 'flame' : 'mist', hot ? 9 : 6, () => { const g = a.face + R(half), v = R(0.7, 1) * a.m.reach * k * (hot ? 3.2 : 2.6); return { ...from, vx: Math.sin(g) * v, vy: R(0.6) - from.y * 0.0, vz: Math.cos(g) * v, max: R(0.26, 0.4), s0: 0.4 * k, s1: (hot ? 0.7 : 1.5) * k, ...(hot ? {} : { c0: 0xe4f6ff, c1: 0xffffff }) }; });
                if (hot) Lights.hold(a, { x: b.x + s * 3, y: y + 1, z: b.z + c * 3 }, 0xffa02a, 22, 10); else this.puff('chip', 3, () => { const g = a.face + R(half), v = R(8, 14); return { ...from, vx: Math.sin(g) * v, vy: R(1.5), vz: Math.cos(g) * v, max: R(0.3, 0.5), s0: 0.1, s1: 0.05, c0: 0xffffff, c1: 0xcfeaff }; }); }
            if (a?.phase === 'go' && a.id === 'icebreaker' && Math.random() < 0.8) this.ice({ x: b.x + Math.sin(a.face) * b.r * 1.4, y: y + 0.6, z: b.z + Math.cos(a.face) * b.r * 1.4 }, 0.5);
            if (b.status.chilled > 0 && b.up && Math.random() < 0.2) this.puff('mist', 1, () => ({ x: b.x + R(b.r * 0.7), y: y + 0.5 * b.size, z: b.z + R(b.r * 0.7), vy: -0.2, max: 0.7, s0: 0.25, s1: 0.6, c0: 0xe0f4ff }));
            if (a?.phase === 'go' && a.id === 'dewveil' && Math.random() < 0.8) this.puff('mist', 2, () => { const g = R(3.14), d = R(0, a.m.reach); return { x: b.x + Math.cos(g) * d, y: y + 0.2, z: b.z + Math.sin(g) * d, vy: R(0.6, 1.4), max: R(0.8, 1.4), s0: 0.3, s1: 0.9, c0: 0xbff5e8 }; });
            if (b.status.burning > 0 && b.up && Math.random() < 0.55) this.puff('flame', 1, () => ({ x: b.x + R(b.r * 0.6), y: y + R(0.3, 0.9) * b.size, z: b.z + R(b.r * 0.6), vy: R(0.8, 1.8), max: R(0.3, 0.5), s0: 0.38, s1: 0.08 })), Lights.hold(b, { x: b.x, y: y + 0.8, z: b.z }, 0xff7a2a, 7, 5);
            if (b.status.soaked > 0 && b.up && Math.random() < 0.22) this.puff('drop', 1, () => ({ x: b.x + R(b.r * 0.7), y: y + 0.6 * b.size, z: b.z + R(b.r * 0.7), vy: 0, max: 0.4, s0: 0.1, s1: 0.06 }));
            if (b.status.rooted > 0 && !b._held) { b._held = true; for (let i = 0; i < 5; i++) { const g = i / 5 * 6.283; this.roots.add({ x: b.x + Math.cos(g) * b.r * 1.1, y, z: b.z + Math.sin(g) * b.r * 1.1, turn: -g + 1.57, s: 0.75 * b.size, life: b.status.rooted + 0.3 }); } } if (!(b.status.rooted > 0)) b._held = false;
            if (b.edge > 0 && b.you && Math.random() < 0.4) this.puff('mote', 1, () => ({ x: b.x + R(b.r), y: y + R(0.2, 1), z: b.z + R(b.r), vy: 1.2, max: 0.5, s0: 0.14, s1: 0.03, c0: 0xffffff }));
            const wet = water(b.x, b.z); if (wet > 0.12 && b.speed > 1 && !b.kind.flies) { b._rip = (b._rip || 0) - dt * b.speed; if (b._rip < 0) { b._rip = 1.5; ripples.add(b.x, b.z, 0.8); this.puff('drop', 3, () => ({ x: b.x + R(0.3), y: -0.5, z: b.z + R(0.3), vx: b.vx * 0.3 + R(1), vy: R(1, 2.4), vz: b.vz * 0.3 + R(1), max: 0.4, s0: 0.1, s1: 0.04 })); } } else if (b.speed > 5 && b.up && !b.kind.flies && Math.random() < 0.14) this.dust(b.x, y, b.z, 1, 0.6); }
        this.flying = this.flying.filter(q => { q.t += dt; if (q.t < 0) return true; const k = q.t / q.life, b = q.to; if (k >= 1) { this.flare({ x: b.x, y: height(b.x, b.z) + 0.7 * b.size, z: b.z }, 0xffd27a, 0.7, 0.2); return false; } const e = k * k, o = Math.sin(k * Math.PI), ty = height(b.x, b.z) + 0.6 * b.size; this.puff('mote', 2, () => ({ x: q.x + (b.x - q.x) * e + q.ox * o, y: q.y + (ty - q.y) * e + q.oy * o, z: q.z + (b.z - q.z) * e + q.oz * o, max: 0.32, s0: 0.24, s1: 0.03, c0: 0xffd88a, c1: 0xff9a3a })); return true; });
        // What drifts on the air: petals, pollen, embers, leaves or snow, by season.
        if (!settings.calm && this.you && Math.random() < 0.22 * this.k) { const y = this.you; this.pool.petal.spawn({ x: y.x + R(13), y: height(y.x, y.z) + R(2, 6), z: y.z + R(13), vx: 0.7, vy: -0.25, vz: 0.4, max: R(4, 7), s0: 0.11, s1: 0.09, c0: this.airCol, c1: this.airCol }); if (Math.random() < 0.5) this.pool.mote.spawn({ x: y.x + R(11), y: height(y.x, y.z) + R(0.3, 2.4), z: y.z + R(11), vx: R(0.2), vy: 0.1, vz: R(0.2), max: R(2, 4), s0: 0.05, s1: 0.04, c0: 0xffe9a8 }); }
        this.roots.update(dt); this.rocks.update(dt); for (const q of [this.flares, this.rings, this.marks]) { q.mat.uniforms.uTime.value = T; q.tick(T); } this.drapes.tick(T); this.flares.mat.uniforms.uK.value = this.k; this.P.update(dt, innerHeight * quality.pixelRatio); void still; void MOVES; void UP;
    }
}
