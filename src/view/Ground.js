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
import { VALLEY as V } from '../data/valley.js';
import { GROWTH_COLOURS } from '../data/moods.js';

const C = h => new THREE.Color(h), ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const PAINT = { grass: [C(0x6f8c3c), C(0x86a046)], meadow: [C(0x8b9c44), C(0xa4ac52)], moss: [C(0x43603a), C(0x587444)], ash: [C(0x7a5a48), C(0x8e6a50)], dirt: [C(0x8a6c48), C(0x9c7e56)], sand: [C(0xb8a070), C(0xc8b080)], rock: [C(0x7e776c), C(0x8e867a)], bed: [C(0x4e5a48), C(0x5e6a52)], snow: [C(0xdde6ea), C(0xeef3f5)] };

export class Ground {
    constructor(scene) { this.scene = scene; this.group = new THREE.Group(); scene.add(this.group); this.pond = pond(); scene.add(this.pond); }
    /** Paint it for a season (and build it the first time). */
    dress(mood) {
        const { n, cell, half, h } = Land.GRID, green = GROWTH_COLOURS[mood].ground, frost = mood === 'frost', N = n * n, pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), col = new Float32Array(N * 3), kind = new Float32Array(N * 3), c = new THREE.Color(), t = new THREE.Color();
        const grassTint = C(GROWTH_COLOURS[mood].grass[0]);
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
            const k = j * n + i, x = -half + i * cell, z = -half + j * cell, y = h[k]; pos.set([x, y, z], k * 3);
            const nx = h[j * n + Math.max(0, i - 1)] - h[j * n + Math.min(n - 1, i + 1)], nz = h[Math.max(0, j - 1) * n + i] - h[Math.min(n - 1, j + 1) * n + i], l = Math.hypot(nx, 2 * cell, nz); nor.set([nx / l, 2 * cell / l, nz / l], k * 3);
            // The places run into one another: each weighs in by how near it is.
            c.setRGB(0, 0, 0); let w = 0, gr = 0; const q = noise2(x * 0.09, z * 0.09, 21);
            for (const p of V.places) { const d = Math.hypot(x - p.x, z - p.z) / p.r + (noise2(x * 0.07, z * 0.07, 33) - 0.5) * 0.5, a = Math.exp(-d * d * 3.4) + 1e-6, P = PAINT[p.ground]; t.copy(P[0]).lerp(P[1], q); if (p.ground !== 'ash') t.lerp(grassTint, p.ground === 'moss' ? 0.22 : 0.5); c.r += t.r * a; c.g += t.g * a; c.b += t.b * a; w += a; gr += a * (p.ground === 'ash' ? 0.1 : p.ground === 'moss' ? 0.6 : 1); }
            c.multiplyScalar(1 / w); gr /= w; let pave = 0, rip = 0;
            const lay = (P, a, g = 0) => { if (a <= 0) return; t.copy(P[0]).lerp(P[1], q); c.lerp(t, a); gr *= 1 - a * (1 - g); };
            const wob = (noise2(x * 0.3, z * 0.3, 40) - 0.5) * 1.6;
            if (z < 66 && z > -58) lay(PAINT.dirt, ss(3.1, 1.1, Math.abs(x - Land.pathX(z)) + wob) * 0.9);
            lay(PAINT.dirt, ss(V.den.r, V.den.r - 4, Math.hypot(x - V.den.x, z - V.den.z) + wob) * 0.8);
            { const d = Math.hypot(x - V.ring.x, z - V.ring.z) + wob * 0.4, a = ss(V.ring.r + 1, V.ring.r - 1.5, d); lay(PAINT.dirt, a * 0.7); pave = Math.max(pave, a * ss(0.25, 0.6, noise2(x * 0.2, z * 0.2, 44) + 0.15)); lay(PAINT.rock, pave * 0.6); }
            const deep = V.pond.level - y; lay(PAINT.sand, ss(-0.55, -0.12, deep) * (Math.hypot(x - V.pond.x, z - V.pond.z) < 34 ? 1 : 0)); lay(PAINT.bed, ss(0.15, 0.9, deep));
            const steep = 1 - nor[k * 3 + 1]; lay(PAINT.rock, ss(0.16, 0.34, steep));
            if (frost && deep < -0.1) { const s = ss(0.3, 0.6, noise2(x * 0.12, z * 0.12, 50) + 0.18) * ss(0.4, 0.15, steep); lay(PAINT.snow, s * 0.92); rip = s; }
            col.set([c.r, c.g, c.b], k * 3); kind.set([pave, rip, gr * green], k * 3);
        }
        if (!this.geo) this.build(n, pos, nor, col, kind); else { this.geo.color.array.set(col); this.geo.kind.array.set(kind); this.geo.color.needsUpdate = this.geo.kind.needsUpdate = true; }
        this.pond.material.uniforms.uIce.value = frost ? 1 : 0;
    }
    build(n, pos, nor, col, kind) {
        const A = this.geo = { pos: new THREE.BufferAttribute(pos, 3), nor: new THREE.BufferAttribute(nor, 3), color: new THREE.BufferAttribute(col, 3), kind: new THREE.BufferAttribute(kind, 3) }, S = Math.ceil((n - 1) / 6), mat = kitMaterials().ground;
        for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) {
            const idx = []; for (let j = b * S; j < Math.min(n - 1, (b + 1) * S); j++) for (let i = a * S; i < Math.min(n - 1, (a + 1) * S); i++) { const p = j * n + i; idx.push(p, p + n, p + 1, p + 1, p + n, p + n + 1); }
            const g = new THREE.BufferGeometry(); g.setAttribute('position', A.pos); g.setAttribute('normal', A.nor); g.setAttribute('color', A.color); g.setAttribute('aKind', A.kind); g.setIndex(idx);
            const box = new THREE.Box3(), v = new THREE.Vector3(); for (const i of idx) box.expandByPoint(v.fromArray(pos, i * 3)); g.boundingBox = box; g.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
            const m = new THREE.Mesh(g, mat); m.receiveShadow = true; this.group.add(m);
        }
    }
    update() {}
}

// Still water: the sky in it, the bed through it near the bank, rings where somebody wades.
export const ripples = { list: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, -99, 0)), i: 0, add(x, z, k = 1) { this.i = (this.i + 1) % 6; this.list[this.i].set(x, z, wind.time.value, k); } };
function pond() {
    const p = V.pond, n = 64, rows = 10, pos = [], idx = [], dep = [];
    for (let j = 0; j <= rows; j++) for (let i = 0; i < n; i++) { const a = i / n * 6.2832, r = j / rows * 1.42, x = p.x + Math.cos(a) * p.rx * r, z = p.z + Math.sin(a) * p.rz * r; pos.push(x, p.level, z); dep.push(p.level - Land.height(x, z)); }
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; idx.push(a, b, a + n, b, b + n, a + n); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aDeep', new THREE.Float32BufferAttribute(dep, 1)); g.setIndex(idx); g.computeVertexNormals();
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide,
        uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uTime: wind.time, uHigh: sky.high, uLow: sky.low, uSun: sky.sun, uDir: sky.dir, uIce: { value: 0 }, uRip: { value: ripples.list } },
        vertexShader: `attribute float aDeep; varying float vDeep; varying vec3 vW; #include <fog_pars_vertex>\nvoid main() { vDeep = aDeep; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition; #include <fog_vertex>\n}`.replace(/#include/g, '\n#include'),
        fragmentShader: `uniform float uTime, uIce; uniform vec3 uHigh, uLow, uSun, uDir; uniform vec4 uRip[6]; varying float vDeep; varying vec3 vW;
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
    vec3 c = mix(body, skyc, clamp(f + 0.22, 0.0, 1.0));
    c += uSun * pow(max(dot(R, normalize(uDir)), 0.0), 240.0) * 1.6;
    float edge = smoothstep(0.16, 0.02, vDeep + 0.05 * sin(uTime * 1.2 + p.x * 0.8 + p.y)) * (0.5 + 0.5 * n(p * 5.0 + t * 0.4)); c = mix(c, vec3(0.92, 0.97, 0.94), edge * 0.5 + ring * 0.35);
    c = mix(c, vec3(0.78, 0.87, 0.92) * (0.82 + 0.3 * n(p * 0.7) + 0.2 * smoothstep(0.03, 0.0, abs(n(p * 0.45) - 0.5))), uIce * 0.85);
    float a = smoothstep(-0.02, 0.1, vDeep) * mix(0.62, 0.94, smoothstep(0.0, 1.1, vDeep));
    gl_FragColor = vec4(c, max(a, uIce * smoothstep(-0.02, 0.05, vDeep) * 0.96)); 
#include <fog_fragment>
}` });
    const m = new THREE.Mesh(g, mat); m.renderOrder = 1; m.name = 'Pond'; return m;
}
