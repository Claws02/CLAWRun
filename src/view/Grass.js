// ============================================================
// GRASS — tufts, ferns, reeds and flowers round you, that part as you run through
// ============================================================
// From ELEMENTAL's Grass.js: a square patch that travels with you; each tuft has its own spot in the world, and spots left behind come round
// again in front, so nothing pops where you look and the count never grows. One draw call a kind.
// ============================================================
import { THREE } from '../engine/lib.js';
import { dress, seeded, wind } from '../engine/Kit.js';
import { quality } from '../engine/Renderer.js';
import * as Land from '../sim/land.js';
import { WORLD } from '../data/lands.js';
import { GROWTH_COLOURS } from '../data/moods.js';
import { noise2 } from '../sim/rng.js';

class Patch {
    constructor(scene, geo, { step, side, grow }) {
        Object.assign(this, { step, n: side, grow }); const N = side * side;
        this.mat = dress(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { sway: 'blade', tile: false, key: '-grass', also: sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);'); sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', 'transformed *= smoothstep(1.4, 3.4, distance(cameraPosition, (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz));      // never in front of your eyes\n#include <project_vertex>'); } });
        this.mesh = new THREE.InstancedMesh(geo, this.mat, N); this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); this.mesh.frustumCulled = false; this.mesh.receiveShadow = true; scene.add(this.mesh);
        this.at = new Int32Array(N * 2).fill(1 << 30); this.k = new Float32Array(N); this.y = new Float32Array(N); this.o = new THREE.Object3D(); this.c = new THREE.Color();
    }
    reset() { this.at.fill(1 << 30); this.ci = null; }
    update(p) {
        const S = this.step, n = this.n, ci = Math.round(p.x / S), cj = Math.round(p.z / S), R = n * S / 2; if (ci === this.ci && cj === this.cj) return; this.ci = ci; this.cj = cj;
        const O = this.o, half = n >> 1, thin = quality.fx ?? 1, C = this.mesh.instanceColor.array;
        for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
            const s = a * n + b, i = ci - half + ((a - ci + half) % n + n) % n, j = cj - half + ((b - cj + half) % n + n) % n, r1 = seeded(i * 12.9 + j * 78.2), r2 = seeded(i * 39.3 + j * 11.1), x = (i + r1 - 0.5) * S, z = (j + r2 - 0.5) * S;
            if (this.at[s * 2] !== i || this.at[s * 2 + 1] !== j) { this.at[s * 2] = i; this.at[s * 2 + 1] = j; this.k[s] = this.grow(x, z, r1, r2, seeded(i * 5.7 + j * 3.3), this.c); this.y[s] = Land.height(x, z); if (this.k[s]) this.c.toArray(C, s * 3); }
            const k = this.k[s] * Math.min(1, Math.max(0, (R - Math.hypot(x - p.x, z - p.z)) / 5)) * (r2 < thin ? 1 : 0);
            if (k > 0.02) { O.position.set(x, this.y[s] - 0.03, z); O.rotation.set(0, r1 * 6.28, 0); O.scale.set(k * 1.5, k, k * 1.5); } else { O.position.set(x, -80, z); O.scale.setScalar(0.0001); } O.updateMatrix(); this.mesh.setMatrixAt(s, O.matrix);
        }
        this.mesh.instanceMatrix.needsUpdate = this.mesh.instanceColor.needsUpdate = true;
    }
}
const V = WORLD.lands[0], D = WORLD.den, bare = (x, z) => Land.path(x, z) < 1.7 || Math.hypot(x - D.x, z - D.z) < 5 || WORLD.lands.some(l => Math.abs(x - l.ring.x) < l.ring.r && Math.hypot(x - l.ring.x, z - l.ring.z) < l.ring.r - 1);
// What each kind of ground will bear: blades (how many of a hundred spots, how tall), flowers, ferns.
const BEARS = { grass: [0.95, 1, 0.6, 1], meadow: [0.95, 1.35, 0.6, 1], moss: [0.6, 1, 0.25, 1], ash: [0.16, 0.66, 0, 0], dust: [0.3, 0.75, 0.2, 0.1], clay: [0.1, 0.6, 0.05, 0.1], amber: [0.8, 1, 0.3, 0.9], peat: [0.7, 1.2, 0.2, 0.6], snow: [0.17, 0.8, 0.12, 0.1], scree: [0.12, 0.7, 0.08, 0.05] };
/** How far under water a spot is (under nothing: above it), or -9 with no pond about. */
const under = (x, z) => { const p = Land.pondAt(x, z, 1.7); return p ? p.ice ? (Land.pondAt(x, z, 1.05) ? 1 : -9) : p.level - Land.height(x, z) : -9; };

export class Grass {
    constructor(scene) {
        const hi = quality.tier === 'high'; this.valley = GROWTH_COLOURS.spring; const G = p => p.land === V ? this.valley : GROWTH_COLOURS[p.land.mood];
        const tall = (x, z) => 0.5 + noise2(x * 0.08, z * 0.08, 61) * 0.9;
        this.blades = new Patch(scene, tuft(), { step: 0.46, side: hi ? 84 : 56, grow: (x, z, r1, r2, r3, c) => {
            if (bare(x, z)) return 0; const p = Land.place(x, z); if (under(x, z) > -0.12) return 0; const B = BEARS[p.ground], ash = p.ground === 'ash'; let k = B[0]; if (k < 0.5 && !ash) k *= noise2(x * 0.13, z * 0.13, 66) * 2.4; if (r3 > k) return 0;
            c.setHex(ash ? 0x8a6a4c : G(p).grass[Math.floor(r2 * 3)]); if (p.ground === 'moss') c.multiplyScalar(0.72); c.multiplyScalar(0.8 + 0.2 * r3); return 0.36 * B[1] * tall(x, z) * (0.7 + r1 * 0.6) * (p.open && B[0] > 0.5 ? 1.1 : 1); } });
        this.blooms = new Patch(scene, flower(), { step: 1.1, side: hi ? 34 : 24, grow: (x, z, r1, r2, r3, c) => { if (bare(x, z)) return 0; const p = Land.place(x, z); if (r3 > BEARS[p.ground][2] || noise2(x * 0.11, z * 0.11, 70) < (p.open ? 0.5 : 0.62) || under(x, z) > -0.2) return 0; c.setHex(G(p).flowers[Math.floor((noise2(x * 0.05, z * 0.05, 90) * 0.7 + r2 * 0.3) * 3.99)]); return 0.6 + r1 * 0.35; } });
        this.ferns = new Patch(scene, fern(), { step: 1.5, side: hi ? 34 : 24, grow: (x, z, r1, r2, r3, c) => {
            if (bare(x, z)) return 0; const p = Land.place(x, z), w = under(x, z), g = G(p);
            if (w > -0.35 && w < 0.35 && p.land.id !== 'noon' && p.land.id !== 'rime') { c.setHex(p.land === V ? 0x8aa050 : 0xb89a48); return r3 < (p.land === V ? 0.6 : 0.24) ? 1.5 + r1 * 0.5 : 0; } if (w > -0.3) return 0; const t = noise2(x * 0.1, z * 0.1, 80); if (t < (p.fern || p.roots ? 0.48 : 0.62) || r3 > 0.75 * BEARS[p.ground][3]) return 0; c.setHex((g[p.roots ? 'snarl' : 'oak'] || g.grass)[Math.floor(r2 * 3)]); return 0.62 + r1 * 0.4; } });
    }
    // Flowers, in drifts.
    dress(valley) { this.valley = GROWTH_COLOURS[valley]; this.blades.reset(); this.ferns.reset(); this.blooms.reset(); }
    update(p) { wind.hero.value.set(p.x, p.y, p.z); this.blades.update(p); this.ferns.update(p); this.blooms.update(p); }
}
function geo(pos, col) { const g = new THREE.BufferGeometry(), n = pos.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Array.from({ length: n * 3 }, (_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g; }
function tuft() {
    const pos = [], col = []; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + i, r = 0.08 + 0.14 * seeded(i), lean = 0.2 + 0.28 * seeded(i + 4), h = 0.66 + 0.34 * seeded(i + 9), w = 0.045, x = Math.cos(a) * r, z = Math.sin(a) * r, sx = -Math.sin(a) * w, sz = Math.cos(a) * w, mx = x + Math.cos(a) * lean * 0.35, mz = z + Math.sin(a) * lean * 0.35, tx = x + Math.cos(a) * lean, tz = z + Math.sin(a) * lean;
        pos.push(x - sx, 0, z - sz, x + sx, 0, z + sz, mx + sx * 0.8, h * 0.6, mz + sz * 0.8, x - sx, 0, z - sz, mx + sx * 0.8, h * 0.6, mz + sz * 0.8, mx - sx * 0.8, h * 0.6, mz - sz * 0.8, mx - sx * 0.8, h * 0.6, mz - sz * 0.8, mx + sx * 0.8, h * 0.6, mz + sz * 0.8, tx, h, tz); for (const k of [0.4, 0.4, 0.92, 0.4, 0.92, 0.92, 0.92, 0.92, 1.25]) col.push(k, k, k * 0.92); } return geo(pos, col);
}
// A fern: seven fronds arching out, each with its leaflets.
function fern() {
    const pos = [], col = []; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + seeded(i) * 0.5, L = 0.85 + seeded(i + 5) * 0.3, H = 0.75 + seeded(i + 9) * 0.25, at = t => [Math.cos(a) * L * t, H * Math.sin(t * 1.9) * 0.95, Math.sin(a) * L * t]; for (let q = 1; q < 13; q++) { const t = q / 13, [x, y, z] = at(t), [x2, y2, z2] = at(t + 0.055), w = 0.27 * Math.sin(Math.min(1, t * 1.15 + 0.12) * Math.PI) + 0.015; for (const s of [-1, 1]) { pos.push(x, y, z, x2, y2, z2, x + Math.cos(a) * 0.09 - Math.sin(a) * w * s, y - 0.05, z + Math.sin(a) * 0.09 + Math.cos(a) * w * s); const k = 0.55 + t * 0.4; col.push(k * 0.8, k * 0.8, k * 0.7, k, k, k * 0.85, k * 1.25, k * 1.25, k); } } } return geo(pos, col);
}
// A few flowers on thin stems: five petals and a dark eye. The petals take the colour; stems stay dim.
function flower() {
    const pos = [], col = []; for (let i = 0; i < 4; i++) { const a = i * 2.2 + 0.4, r = 0.1 + 0.17 * seeded(i + 2), x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.5 + 0.3 * seeded(i + 7), R = 0.075 + 0.02 * seeded(i), tx = x + Math.cos(a) * 0.08, tz = z + Math.sin(a) * 0.08; pos.push(x - 0.008, 0, z, x + 0.008, 0, z, tx, h, tz); for (let k = 0; k < 3; k++) col.push(0.2, 0.3, 0.12);
        for (let q = 0; q < 5; q++) { const b = q / 5 * 6.283 + i, d = 0.62; pos.push(tx, h, tz, tx + Math.cos(b - d) * R, h + 0.03, tz + Math.sin(b - d) * R, tx + Math.cos(b + d) * R, h + 0.03, tz + Math.sin(b + d) * R, tx + Math.cos(b - d) * R, h + 0.03, tz + Math.sin(b - d) * R, tx + Math.cos(b) * R * 1.35, h + 0.015, tz + Math.sin(b) * R * 1.35, tx + Math.cos(b + d) * R, h + 0.03, tz + Math.sin(b + d) * R); col.push(0.4, 0.3, 0.1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.9, 0.9, 0.9, 1, 1, 1); } }
    return geo(pos, col);
}
