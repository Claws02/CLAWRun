// ============================================================
// WOOD — the trees, stones and roots that stand in the valley
// ============================================================
// Each kind has three shapes, built once; every one that stands is an instance of a shape (one draw call a shape and layer, however many).
// Leaves are cards: small clusters of painted leaves facing every way over a rounded mass and lit as that mass, so a crown is soft and full
// of light instead of a ball. The camera's view is re-sorted a few times a second: what is behind it or lost in the fog isn't drawn.
// ============================================================
import { THREE } from '../engine/lib.js';
import { Kit, at, seeded, kitMaterials, sky, wind } from '../engine/Kit.js';
import { props, height } from '../sim/land.js';
import { GROWTH_COLOURS } from '../data/moods.js';
import { VALLEY } from '../data/valley.js';

const BARK = { oak: 0x6a5138, birch: 0xd9d3c4, willow: 0x5e4c38, snag: 0x3a2e2a, ember: 0x4a3630, snarl: 0x54422f }, V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---- a leaf cluster, painted -------------------------------------------------------------------------------------------
let _leaf = null;
function leafMap() {
    if (_leaf) return _leaf; const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
    for (let i = 0; i < 34; i++) { const a = seeded(i) * 6.283, d = Math.sqrt(seeded(i + 40)) * S * 0.36, x = S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d, l = S * (0.12 + 0.07 * seeded(i + 80)), w = l * 0.52; g.save(); g.translate(x, y); g.rotate(a + (seeded(i + 9) - 0.5) * 1.8); const v = 150 + Math.floor(seeded(i + 20) * 105); g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -w, l, 0); g.quadraticCurveTo(0, w, -l, 0); g.fill(); g.strokeStyle = 'rgba(70,70,70,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-l, 0); g.lineTo(l * 0.8, 0); g.stroke(); g.restore(); }
    _leaf = new THREE.CanvasTexture(c); _leaf.anisotropy = 2; return _leaf;
}
let _leafMat = null;
function leafMaterial() {
    if (_leafMat) return _leafMat; const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.42, map: leafMap() });
    m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, { uWind: wind.time, uGust: wind.force, uSunDir: sky.dir });
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind, uGust; varying vec3 vRound;').replace('#include <begin_vertex>', `#include <begin_vertex>
vRound = normalize(mat3(instanceMatrix) * normal); { vec3 w = (instanceMatrix * vec4(position, 1.0)).xyz; float p = w.x * 0.35 + w.z * 0.28, k = 0.4 + 0.05 * position.y; transformed.x += (sin(uWind * 1.3 + p) * 0.06 + sin(uWind * 3.3 + p * 3.0 + w.y * 2.0) * 0.03) * uGust * k; transformed.z += (cos(uWind * 1.1 + p * 1.2) * 0.05 + sin(uWind * 3.9 + w.x * 2.4) * 0.03) * uGust * k; transformed.y += sin(uWind * 2.7 + w.x * 1.7 + w.z) * 0.02 * uGust; }`);
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uSunDir; varying vec3 vRound;')
            // Lit as the round mass it belongs to, whichever side of the card shows; the sun comes through from behind.
            .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize((viewMatrix * vec4(vRound, 0.0)).xyz); vec3 nonPerturbedNormal = normal;')
            .replace('#include <opaque_fragment>', `{ vec3 r = normalize(vRound), vd = normalize((vec4(normalize(vViewPosition), 0.0) * viewMatrix).xyz); float sun = dot(r, normalize(uSunDir)), thru = pow(max(dot(-vd, normalize(uSunDir)), 0.0), 3.0);
outgoingLight *= 0.78 + 0.36 * smoothstep(-0.5, 0.9, r.y); outgoingLight += diffuseColor.rgb * vec3(1.5, 1.35, 0.7) * thru * 0.7 * smoothstep(-0.6, 0.6, sun + 0.4); }
#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'leafcard'; return _leafMat = m;
}
// Clusters over a set of lumps [{x,y,z,r,sq}], each card facing out from its lump, tinted light on top and dark within.
function crownGeo(lumps, per, size, seed) {
    const P = [], N = [], U = [], C = [], I = []; let mid = V3(0, 0, 0); lumps.forEach(l => mid.add(V3(l.x, l.y, l.z))); mid.multiplyScalar(1 / lumps.length);
    lumps.forEach((l, q) => { for (let i = 0; i < per; i++) {
        const s = seed + q * 57 + i, u = (i + 0.5) / per * 2 - 1, a = i * 2.39996 + seeded(s) * 0.6, r = Math.sqrt(1 - u * u), out = V3(Math.cos(a) * r, u, Math.sin(a) * r), c = V3(l.x, l.y, l.z).addScaledVector(V3(out.x, out.y * (l.sq ?? 0.8), out.z), l.r * (0.82 + 0.22 * seeded(s + 3)));
        const face = out.clone().add(V3(seeded(s + 5) - 0.5, seeded(s + 6) - 0.5, seeded(s + 7) - 0.5).multiplyScalar(1.3)).normalize(), X = V3(0, 1, 0).cross(face).normalize(), Y = face.clone().cross(X), roll = seeded(s + 8) * 6.283, k = size * (0.8 + 0.5 * seeded(s + 9)), cx = Math.cos(roll) * k, sx = Math.sin(roll) * k, n = c.clone().sub(mid); n.y *= 1.3; n.normalize().lerp(out, 0.45).normalize();
        const b = P.length / 3, tint = 0.66 + 0.3 * (out.y * 0.5 + 0.5) + 0.16 * seeded(s + 11);
        for (const [e, f] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = c.clone().addScaledVector(X, e * cx - f * sx).addScaledVector(Y, e * sx + f * cx); P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); U.push((e + 1) / 2, (f + 1) / 2); C.push(tint, tint, tint); } I.push(b, b + 1, b + 2, b, b + 2, b + 3);
    } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}

// ---- wood: limbs that taper and wander ----------------------------------------------------------------------------------
function limb(k, pts, r0, r1, col, { seg = 7, ridge = 0.16, moss = null } = {}) {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => V3(...p))), rows = pts.length * 3, ring = [], a = new THREE.Color(col), m = moss && new THREE.Color(moss); let up = V3(0.4, 0.2, 1).normalize();
    for (let j = 0; j <= rows; j++) { const t = j / rows, c = curve.getPoint(t), d = curve.getTangent(t), u = up.clone().addScaledVector(d, -up.dot(d)).normalize(), v = d.clone().cross(u), r = r0 + (r1 - r0) * Math.pow(t, 0.8); up = u; ring.push(Array.from({ length: seg }, (_, i) => { const g = i / seg * 6.2832 + t * 1.4, n = u.clone().multiplyScalar(Math.cos(g)).addScaledVector(v, Math.sin(g)), w = 1 + (i % 2 ? ridge : -ridge) * (0.6 + seeded(i * 3 + j)), col1 = a.clone().multiplyScalar((i % 2 ? 1.12 : 0.62) * (0.9 + 0.2 * seeded(i + j * 7))); if (m && n.y > 0.35) col1.lerp(m, Math.min(1, (n.y - 0.35) * 2.2) * (0.5 + 0.5 * seeded(j + i))); return { p: c.clone().addScaledVector(n, r * w), n, c: col1 }; })); }
    const q = e => k.vert('body', e.p, e.n, e.c); for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) { const e = ring[j][i], f = ring[j][(i + 1) % seg], g = ring[j + 1][i], h = ring[j + 1][(i + 1) % seg]; q(e); q(f); q(g); q(f); q(h); q(g); k.tris += 2; }
}
const flare = (k, r, col, seed, n = 5, moss = null) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + seeded(seed + i), l = r * (2 + seeded(seed + i + 9) * 1.2); limb(k, [[Math.cos(a) * r * 0.45, r * 1.5, Math.sin(a) * r * 0.45], [Math.cos(a) * r * 1.05, r * 0.5, Math.sin(a) * r * 1.05], [Math.cos(a + 0.25) * l * 0.75, 0.03, Math.sin(a + 0.25) * l * 0.75], [Math.cos(a + 0.4) * l, -0.18, Math.sin(a + 0.4) * l]], r * 0.42, r * 0.12, col, { seg: 6, moss }); } };

const SHAPES = {
    oak(k, s) { const c = BARK.oak, b = seeded(s) - 0.5; limb(k, [[0, -0.2, 0], [b * 0.3, 1.2, 0.1], [b * 0.9, 2.5, -0.1], [b * 0.4, 3.7, 0.1]], 0.46, 0.26, c, { seg: 9, moss: 0x6a8a3c }); flare(k, 0.44, c, s, 5, 0x6a8a3c); const L = [{ x: b * 0.5, y: 5.2, z: 0, r: 1.5 }]; for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + s, d = 1.5 + seeded(s + i) * 0.5, y = 3.9 + seeded(s * 2 + i) * 1.1; limb(k, [[b * 0.5, 2.9, 0], [Math.cos(a) * d * 0.5, y - 0.7, Math.sin(a) * d * 0.5], [Math.cos(a) * d, y, Math.sin(a) * d]], 0.17, 0.06, c, { seg: 5 }); L.push({ x: Math.cos(a) * d, y: y + 0.3, z: Math.sin(a) * d, r: 1.12 + seeded(s + i * 5) * 0.3 }); } return crownGeo(L, 22, 0.62, s); },
    birch(k, s) { const b = (seeded(s) - 0.5) * 0.8; limb(k, [[0, -0.2, 0], [b * 0.3, 1.8, 0], [b, 3.6, 0.1], [b * 1.2, 5.6, 0]], 0.17, 0.05, BARK.birch, { seg: 7, ridge: 0.03 }); for (let i = 0; i < 9; i++) k.box('body', 0.2 - i * 0.012, 0.035 + seeded(s + i) * 0.04, 0.1, at(b * 0.3 * i / 5 + 0.03, 0.4 + i * 0.42, 0.12 - i * 0.008, 0, seeded(i + s) * 3, 0), 0x2e2a28); const L = []; for (let i = 0; i < 5; i++) { const a = i * 2.4 + s, d = i ? 0.75 - i * 0.05 : 0; L.push({ x: b + Math.cos(a) * d, y: 3.3 + i * 0.68, z: Math.sin(a) * d, r: 0.86 - i * 0.07, sq: 0.95 }); } return crownGeo(L, 17, 0.46, s); },
    willow(k, s) { const c = BARK.willow, b = seeded(s) - 0.5; limb(k, [[0, -0.2, 0], [b, 1.1, 0.2], [b * 1.7, 2.4, 0]], 0.5, 0.3, c, { seg: 9, moss: 0x7c9a48 }); flare(k, 0.46, c, s, 4, 0x7c9a48); const L = [{ x: b * 1.7, y: 3.7, z: 0, r: 1.25 }]; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, d = 1.7 + (i % 2) * 0.35; for (let q = 0; q < 3; q++) L.push({ x: b * 1.7 + Math.cos(a) * (d + q * 0.12), y: 3.3 - q * 0.75, z: Math.sin(a) * (d + q * 0.12), r: 0.52 - q * 0.08, sq: 1.5 }); } return crownGeo(L, 7, 0.44, s); },
    snag(k, s) { const c = BARK.snag, b = seeded(s) - 0.5; limb(k, [[0, -0.2, 0], [b * 0.6, 1.3, 0.1], [b * 0.1, 2.6, 0.2], [b * 1.2, 4.1, 0]], 0.3, 0.05, c, { seg: 7 }); flare(k, 0.28, c, s, 4); for (let i = 0; i < 4; i++) { const a = i * 1.9 + s, y = 1.5 + i * 0.6; limb(k, [[0, y, 0.1], [Math.cos(a) * 0.6, y + 0.4, Math.sin(a) * 0.6], [Math.cos(a + 0.4) * 1.1, y + 1.0, Math.sin(a + 0.4) * 1.1]], 0.09, 0.015, c, { seg: 5 }); } const tr = new THREE.CatmullRomCurve3([V3(0, -0.2, 0), V3(b * 0.6, 1.3, 0.1), V3(b * 0.1, 2.6, 0.2), V3(b * 1.2, 4.1, 0)]); for (let i = 0; i < 6; i++) { const t = 0.14 + i * 0.1, q = tr.getPoint(t), r = (0.3 - 0.25 * t ** 0.8) * 0.92, g = i * 2.3 + s; k.box('glow', 0.035, 0.16 + seeded(i + s) * 0.2, 0.05, at(q.x + Math.sin(g) * r, q.y, q.z + Math.cos(g) * r, 0, g, 0.1), 0xff7a2a); } return null; },
    ember(k, s) { const c = BARK.ember, b = seeded(s) - 0.5; limb(k, [[0, -0.2, 0], [b * 0.8, 0.9, 0.1], [b * 0.4, 1.9, -0.1]], 0.3, 0.16, c, { seg: 7 }); flare(k, 0.28, c, s, 4); const L = []; for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + s, d = 1.0; limb(k, [[b * 0.4, 1.7, 0], [Math.cos(a) * d * 0.6, 2.2, Math.sin(a) * d * 0.6], [Math.cos(a) * d, 2.7, Math.sin(a) * d]], 0.1, 0.03, c, { seg: 5 }); L.push({ x: Math.cos(a) * d, y: 2.9 + seeded(i + s) * 0.3, z: Math.sin(a) * d, r: 0.72, sq: 0.6 }); } return crownGeo(L, 14, 0.44, s); },
    // The Snarlwood's own: trunks of several roots plaited together, standing on their roots.
    snarl(k, s) { const c = BARK.snarl, M = 0x5f8a3e; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + s, T = (t, r) => [Math.cos(a + t) * r, 0, Math.sin(a + t) * r], q = [[0, 1.7], [0.5, 0.85], [1.5, 0.5], [2.6, 0.46], [3.6, 0.6], [4.3, 1.5]].map(([t, r]) => T(t, r)); [-0.25, 0.75, 1.9, 3.2, 4.4, 5.3].forEach((y, j) => { q[j][1] = y + seeded(s + i * 3 + j) * 0.3; }); limb(k, q, 0.3, 0.1, c, { seg: 7, moss: M }); } const L = [{ x: 0, y: 6.4, z: 0, r: 1.5, sq: 0.6 }]; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + s + 4.3, d = 1.9 + seeded(s + i) * 0.5; L.push({ x: Math.cos(a) * d, y: 5.7 + seeded(i * 7 + s) * 0.5, z: Math.sin(a) * d, r: 1.15, sq: 0.55 }); } return crownGeo(L, 17, 0.62, s); },
    rock(k, s) { for (let i = 0; i < 3; i++) { const r = [0.95, 0.6, 0.45][i], a = s + i * 2.1, d = i ? 0.75 : 0, g = new THREE.IcosahedronGeometry(r, 2), p = g.attributes.position; for (let q = 0; q < p.count; q++) { const x = p.getX(q), y = p.getY(q), z = p.getZ(q), f = 0.82 + 0.34 * seeded(Math.round(x * 3.2) * 7 + Math.round(y * 3.2) * 13 + Math.round(z * 3.2) * 29 + s + i); p.setXYZ(q, x * f, y * f * 0.72, z * f); } k.geo('body', g, at(Math.cos(a) * d, r * 0.3, Math.sin(a) * d, 0, a, 0), [0x857d70, 0x7a7266, 0x91887a][(i + Math.floor(s)) % 3], { flat: true }); } const c = new THREE.IcosahedronGeometry(0.62, 2); k.geo('body', c, at(0, 0.62, 0, 0, 0, 0, 1.15, 0.26, 1.15), 0x6e8e40); return null; },
    // Old stones round the ring, each with a mark cut in it.
    stone(k, s) { k.box('body', 1.3, 3.4, 0.75, at(0, 1.5, 0, 0.05, 0, (seeded(s) - 0.5) * 0.14), 0x8b8578, { ch: 0.2 }); k.box('body', 1.35, 0.35, 0.8, at(0, 3.2, 0, 0, 0, (seeded(s) - 0.5) * 0.14), 0x6d8c42, { ch: 0.14 }); for (let i = 0; i < 3; i++) for (const f of [-1, 1]) k.box('glow', 0.07, 0.5, 0.03, at((i - 1) * 0.28, 1.9 + (i % 2) * 0.3, f * 0.385, 0, 0, (i - 1) * 0.5 * (s % 2 ? 1 : -1)), 0xd8a860); return null; },
    pier(k) { k.box('body', 0.01, 0.01, 0.01, at(0, -1, 0), 0x54422f); return null; },
    arch(k, s) { const c = BARK.snarl; for (let i = 0; i < 6; i++) { const w = 3.5 + (i % 3) * 0.35, hh = 5.2 + (i % 2) * 0.7, z = (i - 2.5) * 0.24, t = (seeded(s + i) - 0.5) * 1.3; limb(k, [[-w - 0.8, -0.4, z * 2.5], [-w, 1.6, z + t * 0.3], [-w * 0.72, hh * 0.78, z - t * 0.3], [0, hh + t * 0.3, z + t * 0.5], [w * 0.74, hh * 0.76, z + t * 0.4], [w, 1.5, z - t * 0.2], [w + 0.9, -0.4, z * 2.2]], 0.42 - i * 0.03, 0.3, c, { seg: 7, moss: 0x5f8a3e }); } const L = []; for (let i = 0; i < 7; i++) L.push({ x: (i - 3) * 1.05, y: 5.7 - Math.abs(i - 3) * 0.42, z: (seeded(i + s) - 0.5) * 1.2, r: 0.62, sq: 0.5 }); return crownGeo(L, 10, 0.44, s); },
};

export class Wood {
    constructor(scene) {
        this.sets = []; const M = kitMaterials();
        for (const t of [...new Set(props.map(p => p.t))]) { if (t === 'pier') continue; for (let v = 0; v < 3; v++) {
            const list = props.filter(p => p.t === t && (t === 'arch' ? 0 : p.v) === v); if (!list.length) continue; const k = new Kit(), leaves = SHAPES[t](k, 1 + v * 11.3), g = k.build(), meshes = [];
            for (const m of g.children) { const i = new THREE.InstancedMesh(m.geometry, m.material === M.glow ? M.glow : M.body, list.length); i.castShadow = m.material !== M.glow; i.receiveShadow = true; meshes.push(i); }
            if (leaves) { const i = new THREE.InstancedMesh(leaves, leafMaterial(), list.length); i.castShadow = true; i.receiveShadow = false; i.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(list.length * 3), 3); i.userData.leaves = true; i.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: leafMap(), alphaTest: 0.42 }); meshes.push(i); }
            const o = new THREE.Object3D(), items = list.map(p => { const y = height(p.x, p.z); o.position.set(p.x, y - 0.05, p.z); o.rotation.set(0, p.turn, 0); o.scale.setScalar(p.s); o.updateMatrix(); return { p, m: o.matrix.clone(), y, col: new THREE.Color(1, 1, 1), reach: (t === 'rock' ? 1.6 : 4.5) * p.s }; });
            for (const i of meshes) { i.frustumCulled = false; i.name = 'wood-' + t; scene.add(i); } this.sets.push({ t, items, meshes });
        } }
        this.f = new THREE.Frustum(); this.m = new THREE.Matrix4(); this.s = new THREE.Sphere(); this.wait = 0; this.den = den(); scene.add(this.den.group);
    }
    dress(mood) { const G = GROWTH_COLOURS[mood]; for (const s of this.sets) { const c = G[s.t === 'arch' ? 'snarl' : s.t]; if (c) for (const i of s.items) { const n = seeded(i.p.seed); i.col.setHex(c[Math.floor(n * 3)]).multiplyScalar(0.92 + 0.2 * seeded(i.p.seed + 3)); } } this.wait = 0; }
    update(dt, camera, far) {
        if ((this.wait -= dt) > 0) return; this.wait = 0.12; this.f.setFromProjectionMatrix(this.m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); const cx = camera.position.x, cz = camera.position.z;
        for (const s of this.sets) { let n = 0; for (const i of s.items) { const dx = i.p.x - cx, dz = i.p.z - cz, d = Math.hypot(dx, dz); if (d > far + 4) continue; this.s.center.set(i.p.x, i.y + i.reach * 0.7, i.p.z); this.s.radius = i.reach + (d < 26 ? 5 : 1); if (!this.f.intersectsSphere(this.s)) continue; for (const m of s.meshes) { m.setMatrixAt(n, i.m); if (m.userData.leaves) i.col.toArray(m.instanceColor.array, n * 3); } n++; } for (const m of s.meshes) { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; if (m.userData.leaves) m.instanceColor.needsUpdate = true; } }
    }
}

// Home: a burrow under the roots of the oldest oak, lit from inside.
function den() {
    const k = new Kit(), D = VALLEY.den, y = height(D.x, D.z), c = BARK.oak, M = 0x6f8f3e;
    for (let i = 0; i < 9; i++) { const a = Math.PI * (0.02 + i / 8 * 0.96), w = 1.55 + (i % 2) * 0.12; void a; limb(k, [[Math.cos(a) * 4.4, -0.5, 1.0 + Math.sin(a) * 2.2], [Math.cos(a) * 2.6, 0.9 + Math.sin(a) * 0.7, 0.9], [Math.cos(a) * w, 0.55 + Math.sin(a) * 1.5, 0.35 + (i % 3) * 0.15], [Math.cos(a) * 1.1, 2.9 + Math.sin(a) * 0.5, 1.2]], 0.42, 0.34, c, { seg: 7, moss: M }); }
    limb(k, [[0, 1.8, 1.6], [0.3, 4.2, 1.8], [-0.3, 6.6, 1.5], [0.2, 9, 1.7]], 1.35, 0.7, c, { seg: 13, moss: M }); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; limb(k, [[0, 6.4, 1.6], [Math.cos(a) * 2, 8.1, 1.6 + Math.sin(a) * 2], [Math.cos(a) * 3.8, 9.1, 1.6 + Math.sin(a) * 3.8]], 0.4, 0.1, c, { seg: 6 }); }
    k.geo('body', new THREE.SphereGeometry(1.32, 16, 10), at(0, 1.0, 1.35, 0, 0, 0, 1, 0.95, 0.75), 0x1c120c); k.geo('glow', new THREE.SphereGeometry(0.5, 10, 8), at(0, 0.75, 0.82, 0, 0, 0, 1.4, 0.75, 0.2), 0x8a4a18);
    for (let i = 0; i < 7; i++) k.geo('body', new THREE.IcosahedronGeometry(0.3 + seeded(i) * 0.2, 1), at(Math.cos(i * 0.75 - 0.5) * (2.4 + seeded(i + 3)), 0.05, -1.2 - Math.sin(i * 0.5) * 1.2, i, i, 0, 1, 0.6, 1), 0x8a8274, { flat: true });
    const g = k.build(), L = [{ x: 0, y: 10.2, z: 1.6, r: 2.7, sq: 0.75 }]; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; L.push({ x: Math.cos(a) * 3.6, y: 9.4 + seeded(i) * 0.9, z: 1.6 + Math.sin(a) * 3.6, r: 2.0, sq: 0.7 }); }
    const lm = new THREE.InstancedMesh(crownGeo(L, 44, 0.86, 5), leafMaterial(), 1); lm.setMatrixAt(0, new THREE.Matrix4()); lm.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array([0.32, 0.5, 0.09]), 3); lm.castShadow = true; lm.frustumCulled = false; g.add(lm); g.position.set(D.x, y, D.z + 3.4); return { group: g, leaves: lm, at: V3(D.x, y + 0.9, D.z + 3.6) };
}
