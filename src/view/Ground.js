// ============================================================
// GROUND — the land you see: hills, paths, the pond
// ============================================================
// The heights are sim/land.js's own grid, so what is drawn is what is walked on. Drawn in 6 × 6 pieces (the camera culls them) with the
// kit's ground material: vertex colour says what it is made of, `aKind` how it is grained (paving, ripples, green).
// ============================================================
import { THREE } from '../engine/lib.js';
import { kitMaterials, wind, sky } from '../engine/Kit.js';
import * as Land from '../sim/land.js';
import { noise2 } from '../sim/rng.js';
import { WORLD, PLACES, PONDS } from '../data/lands.js';
import { GROWTH_COLOURS } from '../data/moods.js';

const C = h => new THREE.Color(h), ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const PAINT = { grass: [C(0x6f8c3c), C(0x86a046)], meadow: [C(0x8b9c44), C(0xa4ac52)], moss: [C(0x43603a), C(0x587444)], ash: [C(0x7a5a48), C(0x8e6a50)], dirt: [C(0x8a6c48), C(0x9c7e56)], sand: [C(0xb8a070), C(0xc8b080)], rock: [C(0x7e776c), C(0x8e867a)], bed: [C(0x4e5a48), C(0x5e6a52)], snow: [C(0xdde6ea), C(0xeef3f5)],
    dust: [C(0xb8784a), C(0xd09a62)], clay: [C(0xa8623e), C(0xc48a5c)], amber: [C(0x8e6428), C(0xb07a30)], peat: [C(0x4c4230), C(0x65583a)], scree: [C(0x7e8894), C(0x9aa6b2)], redrock: [C(0x9a5638), C(0xb06a44)], bluerock: [C(0x74808e), C(0x8c98a6)], ice: [C(0x9cc4d8), C(0xc0dde8)], leaves: [C(0xb8641e), C(0xd89430)], packed: [C(0xb8c4cc), C(0xccd6dc)], trod: [C(0xc89a64), C(0xdab278)], mud: [C(0x5c4a32), C(0x6e5a3c)] };
const HOW = { valley: { rock: 'rock', way: 'dirt' }, noon: { rock: 'redrock', way: 'trod' }, fen: { rock: 'rock', way: 'mud' }, rime: { rock: 'bluerock', way: 'packed' } };

export class Ground {
    constructor(scene) { this.scene = scene; this.group = new THREE.Group(); scene.add(this.group); this.ponds = PONDS.map(p => { const m = pond(p); scene.add(m); return m; }); }
    /** Paint it (and build it the first time). `valley`: the light the valley is in; the other lands keep their own. */
    dress(valley) {
        if (this.was === valley) return; this.was = valley;
        const { nx, nz, cell, x0, z0, h, path, rim } = Land.GRID, N = nx * nz, first = !this.geo, V = WORLD.lands[0];
        const A = this.geo, pos = first ? new Float32Array(N * 3) : A.pos.array, nor = first ? new Float32Array(N * 3) : A.nor.array, col = first ? new Float32Array(N * 3) : A.color.array, kind = first ? new Float32Array(N * 3) : A.kind.array, c = new THREE.Color(), t = new THREE.Color(), tint = {}, G = l => GROWTH_COLOURS[l === V ? valley : l.mood];
        for (const l of WORLD.lands) tint[l.id] = C(G(l).grass[0]);
        for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
            const k = j * nx + i; if (rim[k] > 34) { if (first) { pos[k * 3] = x0 + i * cell; pos[k * 3 + 1] = h[k]; pos[k * 3 + 2] = z0 + j * cell; nor[k * 3 + 1] = 1; } continue; } const x = x0 + i * cell, z = z0 + j * cell, y = h[k], L = Land.landAt(x, z); if (!first && L !== V && rim[k] < -6) continue;
            if (first) { pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z; const ax = h[j * nx + Math.max(0, i - 1)] - h[j * nx + Math.min(nx - 1, i + 1)], az = h[Math.max(0, j - 1) * nx + i] - h[Math.min(nz - 1, j + 1) * nx + i], l = Math.sqrt(ax * ax + 4 * cell * cell + az * az); nor[k * 3] = ax / l; nor[k * 3 + 1] = 2 * cell / l; nor[k * 3 + 2] = az / l; }
            // The places run into one another: each weighs in by how near it is.
            c.setRGB(0, 0, 0); let w = 0, gr = 0, pave = 0, rip = 0, green = 0; const q = noise2(x * 0.09, z * 0.09, 21), n7 = (noise2(x * 0.07, z * 0.07, 33) - 0.5) * 0.5, how = HOW[L.id];
            for (const p of PLACES) { const dx = x - p.x, dz = z - p.z, e = Math.sqrt(dx * dx + dz * dz) / p.r; if (e > 2.6 && p.land !== L) continue; const d = e + n7, a = Math.exp(-d * d * 3.4) + (p.land === L ? 1e-6 : 0), P = PAINT[p.ground], o = GRAIN[p.ground]; t.copy(P[0]).lerp(P[1], q); if (o.tint) t.lerp(tint[p.land.id], o.tint); c.r += t.r * a; c.g += t.g * a; c.b += t.b * a; w += a; gr += a * o.green; pave += a * o.pave; rip += a * o.snow; green += a * G(p.land).ground; }
            c.multiplyScalar(1 / w); gr /= w; pave /= w; rip /= w; green /= w;
            const lay = (P, a, g = 0) => { if (a <= 0) return; t.copy(P[0]).lerp(P[1], q); c.lerp(t, a); gr *= 1 - a * (1 - g); };
            const wob = (noise2(x * 0.3, z * 0.3, 40) - 0.5) * 1.6;
            // Drifts of fallen leaves under the trees in the fen; bare cracks where the clay has baked.
            if (L.id === 'fen') lay(PAINT.leaves, ss(0.5, 0.72, noise2(x * 0.14, z * 0.14, 46)) * 0.7);
            if (path[k] < 6) { lay(PAINT[how.way], ss(3.1, 1.1, path[k] + wob) * 0.9); pave *= ss(1, 3, path[k]); }
            if (L === V) lay(PAINT.dirt, ss(WORLD.den.r, WORLD.den.r - 4, Math.hypot(x - WORLD.den.x, z - WORLD.den.z) + wob) * 0.8);
            { const g = L.ring, d = Math.hypot(x - g.x, z - g.z) + wob * 0.4; if (d < g.r + 1) { const a = ss(g.r + 1, g.r - 1.5, d); lay(PAINT[how.way], a * 0.7); pave = Math.max(pave, a * ss(0.25, 0.6, noise2(x * 0.2, z * 0.2, 44) + 0.15)); lay(PAINT[how.rock], pave * a * 0.6); } }
            const pd = Land.pondAt(x, z, 1.6); let deep = -9; if (pd) { deep = pd.level - y; if (pd.ice) { const e = Math.hypot((x - pd.x) / pd.rx, (z - pd.z) / pd.rz) + (noise2(x * 0.09 + 50, z * 0.09 + 50, 4) - 0.5) * 0.3; const a = ss(1.08, 0.98, e); lay(PAINT.ice, a); rip *= 1 - a; pave = Math.max(pave, a * 0.35); } else { lay(L.id === 'fen' ? PAINT.mud : PAINT.sand, ss(-0.55, -0.12, deep)); lay(PAINT.bed, ss(0.15, 0.9, deep)); if (pd.hot) lay(PAINT.sand, ss(-0.4, 0.1, deep) * 0.8); } }
            const steep = 1 - nor[k * 3 + 1]; lay(PAINT[how.rock], ss(0.16, 0.34, steep));
            if (L === V && valley === 'frost' && deep < -0.1) { const s = ss(0.3, 0.6, noise2(x * 0.12, z * 0.12, 50) + 0.18) * ss(0.4, 0.15, steep); lay(PAINT.snow, s * 0.92); rip = s; }
            if (L.id === 'rime' && steep < 0.3 && !(pd?.ice)) { const s = ss(0.35, 0.6, noise2(x * 0.1, z * 0.1, 51) + (rim[k] > -4 ? 0.3 : 0)) * ss(0.4, 0.2, steep) * ss(1.2, 3, path[k]); lay(PAINT.snow, s * 0.8); }
            col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b; kind[k * 3] = pave; kind[k * 3 + 1] = rip; kind[k * 3 + 2] = gr * green;
        }
        if (first) this.build(nx, nz, rim, pos, nor, col, kind); else A.color.needsUpdate = A.kind.needsUpdate = true;
        for (const m of this.ponds) if (m.userData.p.land === V) m.material.uniforms.uIce.value = valley === 'frost' ? 1 : 0;
    }
    build(nx, nz, rim, pos, nor, col, kind) {
        const A = this.geo = { pos: new THREE.BufferAttribute(pos, 3), nor: new THREE.BufferAttribute(nor, 3), color: new THREE.BufferAttribute(col, 3), kind: new THREE.BufferAttribute(kind, 3) }, S = 28, mat = kitMaterials().ground;
        for (let b = 0; b < nz - 1; b += S) for (let a = 0; a < nx - 1; a += S) {
            const idx = []; for (let j = b; j < Math.min(nz - 1, b + S); j++) for (let i = a; i < Math.min(nx - 1, a + S); i++) { const p = j * nx + i; if (rim[p] > 31) continue; idx.push(p, p + nx, p + 1, p + 1, p + nx, p + nx + 1); } if (!idx.length) continue;
            const g = new THREE.BufferGeometry(); g.setAttribute('position', A.pos); g.setAttribute('normal', A.nor); g.setAttribute('color', A.color); g.setAttribute('aKind', A.kind); g.setIndex(new THREE.Uint32BufferAttribute(idx, 1));
            const box = new THREE.Box3(), v = new THREE.Vector3(); for (const i of idx) box.expandByPoint(v.fromArray(pos, i * 3)); g.boundingBox = box; g.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
            const m = new THREE.Mesh(g, mat); m.receiveShadow = true; this.group.add(m);
        }
    }
}
// How each kind of ground is grained: how green it can be, how much of the season's grass is in its colour, paving or cracks, snow.
const GRAIN = Object.fromEntries(Object.entries({ grass: [1, 0.5], meadow: [1, 0.5], moss: [0.6, 0.22], ash: [0.1, 0], dust: [0.1, 0], clay: [0, 0, 0.5], amber: [0.5, 0.3], peat: [0.4, 0.15], snow: [0, 0, 0, 0.9], scree: [0, 0, 0.3, 0.2] }).map(([k, [green, tint, pave = 0, snow = 0]]) => [k, { green, tint, pave, snow }]));

// Still water: the sky in it, the bed through it near the bank, rings where somebody wades.
export const ripples = { list: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, -99, 0)), i: 0, add(x, z, k = 1) { this.i = (this.i + 1) % 6; this.list[this.i].set(x, z, wind.time.value, k); } };
function pond(p) {
    if (p.ice) { const o = new THREE.Object3D(); o.userData.p = p; o.material = { uniforms: { uIce: { value: 1 } } }; return o; }
    const n = p.rx > 15 ? 64 : 36, rows = 10, pos = [], idx = [], dep = [];
    for (let j = 0; j <= rows; j++) for (let i = 0; i < n; i++) { const a = i / n * 6.2832, r = j / rows * 1.42, x = p.x + Math.cos(a) * p.rx * r, z = p.z + Math.sin(a) * p.rz * r; pos.push(x, p.level, z); dep.push(p.level - Land.height(x, z)); }
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; idx.push(a, b, a + n, b, b + n, a + n); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aDeep', new THREE.Float32BufferAttribute(dep, 1)); g.setIndex(idx); g.computeVertexNormals();
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide,
        uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uTime: wind.time, uHigh: sky.high, uLow: sky.low, uSun: sky.sun, uDir: sky.dir, uIce: { value: 0 }, uHot: { value: p.hot ? 1 : 0 }, uRip: { value: ripples.list } },
        vertexShader: `attribute float aDeep; varying float vDeep; varying vec3 vW; #include <fog_pars_vertex>\nvoid main() { vDeep = aDeep; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition; #include <fog_vertex>\n}`.replace(/#include/g, '\n#include'),
        fragmentShader: `uniform float uTime, uIce, uHot; uniform vec3 uHigh, uLow, uSun, uDir; uniform vec4 uRip[6]; varying float vDeep; varying vec3 vW;
#include <fog_pars_fragment>
float h(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float n(vec2 x) { vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main() {
    float t = uTime * (1.0 - uIce); vec2 p = vW.xz, e = vec2(0.05, 0.0);
    #define W(q) (n(q * 1.3 + t * 0.35) + 0.5 * n(q * 3.1 - t * 0.5))
    vec2 g = vec2(W(p + e) - W(p - e), W(p + e.yx) - W(p - e.yx)) * 0.55;
    float ring = 0.0;
    for (int i = 0; i < 6; i++) { float a = uTime - uRip[i].z; if (a < 0.0 || a > 2.2) continue; vec2 d = p - uRip[i].xy; float r = length(d), w = r - a * 2.1; float k = exp(-w * w * 9.0) * (1.0 - a / 2.2) * uRip[i].w; g += d / max(r, 0.05) * sin(w * 9.0) * k * 0.5; ring += k * smoothstep(0.2, 1.0, sin(w * 9.0)); }
    vec3 N = normalize(vec3(-g.x, 1.0, -g.y)), V = normalize(cameraPosition - vW), R = reflect(-V, N);
    float f = 0.04 + 0.8 * pow(1.0 - max(dot(N, V), 0.0), 4.0);
    vec3 skyc = mix(uLow, uHigh, smoothstep(0.0, 0.55, R.y));
    vec3 body = mix(vec3(0.24, 0.44, 0.38), vec3(0.05, 0.2, 0.25), smoothstep(0.0, 1.5, vDeep));
    body = mix(body, mix(vec3(0.55, 0.78, 0.66), vec3(0.12, 0.5, 0.55), smoothstep(0.0, 0.8, vDeep)), uHot);
    vec3 c = mix(body, skyc, clamp(f + 0.22, 0.0, 1.0));
    c += uSun * pow(max(dot(R, normalize(uDir)), 0.0), 240.0) * 1.6;
    float edge = smoothstep(0.16, 0.02, vDeep + 0.05 * sin(uTime * 1.2 + p.x * 0.8 + p.y)) * (0.5 + 0.5 * n(p * 5.0 + t * 0.4)); c = mix(c, vec3(0.92, 0.97, 0.94), edge * 0.5 + ring * 0.35);
    c = mix(c, vec3(0.78, 0.87, 0.92) * (0.82 + 0.3 * n(p * 0.7) + 0.2 * smoothstep(0.03, 0.0, abs(n(p * 0.45) - 0.5))), uIce * 0.85);
    float a = smoothstep(-0.02, 0.1, vDeep) * mix(0.62, 0.94, smoothstep(0.0, 1.1, vDeep));
    gl_FragColor = vec4(c, max(a, uIce * smoothstep(-0.02, 0.05, vDeep) * 0.96)); 
#include <fog_fragment>
}` });
    const m = new THREE.Mesh(g, mat); m.renderOrder = 1; m.name = 'Pond'; m.userData.p = p; return m;
}
