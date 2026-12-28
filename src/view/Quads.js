// ============================================================
// QUADS — flares, shockwaves along the ground, and the marks left on it
// ============================================================
// From ELEMENTAL's Juice.js: three pools of instanced quads, each one draw call, none while nothing shows. The CPU writes a slot when something
// happens; the graphics chip ages it.
// ============================================================
import { THREE } from '../engine/lib.js';
export const MARK = { scorch: 0, wet: 1, crack: 2 };
const NOISE = /* glsl */`
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ return 0.55 * vnoise(p) + 0.3 * vnoise(p * 2.1 + 7.3) + 0.15 * vnoise(p * 4.3 + 1.7); }`;

/** A pool of N instanced quads with per-instance pos (vec3), data (vec4: born, life, size, kind), color (vec3) and extra (vec4). */
export class Quads {
    constructor(scene, n, material) {
        const base = new THREE.PlaneGeometry(1, 1);
        const g = new THREE.InstancedBufferGeometry();
        g.index = base.index;
        g.setAttribute('position', base.getAttribute('position'));
        const mk = (k, size) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * size), size); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; };
        this.a = { pos: mk('aPos', 3), data: mk('aData', 4), color: mk('aColor', 3), extra: mk('aExtra', 4) };
        for (let i = 0; i < n; i++) this.a.data.array[i * 4 + 1] = 1e-3;     // born 0, a life long over: unseen
        g.instanceCount = n;
        this.mesh = new THREE.Mesh(g, material);
        this.mesh.frustumCulled = false;
        this.mesh.renderOrder = 5;
        scene.add(this.mesh);
        Object.assign(this, { n, i: 0, mat: material, until: -1 });
        this.mesh.visible = false;                       // nothing showing: no draw call
    }
    /** Drawn only while something in it is still alive. */
    tick(t) { this.mesh.visible = t < this.until; }
    /** The next slot (the oldest is reused). */
    put(p, born, life, size, kind, color, extra = [0, 0, 0, 0]) {
        const i = this.i = (this.i + 1) % this.n, A = this.a;
        this.until = Math.max(this.until, born + life);
        A.pos.array.set([p.x, p.y, p.z], i * 3);
        A.data.array.set([born, life, size, kind], i * 4);
        A.color.array.set([color.r, color.g, color.b], i * 3);
        A.extra.array.set(extra, i * 4);
        for (const [k, a] of Object.entries(A)) { const w = a.itemSize; a.clearUpdateRanges(); a.addUpdateRange(i * w, w); a.needsUpdate = true; void k; }
        return i;
    }
    live(t) { let c = 0; const d = this.a.data.array; for (let i = 0; i < this.n; i++) if (t - d[i * 4] < d[i * 4 + 1]) c++; return c; }
    dispose() { this.mesh.parent?.remove(this.mesh); this.mesh.geometry.dispose(); this.mat.dispose(); }
}

export const flareMat = () => new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uK: { value: 1 } },
    vertexShader: /* glsl */`
        attribute vec3 aPos; attribute vec4 aData; attribute vec3 aColor;
        uniform float uTime, uK;
        varying vec2 vUv; varying float vA; varying vec3 vC;
        void main() {
            float age = (uTime - aData.x) / aData.y;
            if (age < 0.0 || age > 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
            float s = aData.z * uK * (0.55 + 0.9 * sqrt(age));
            vec4 mv = modelViewMatrix * vec4(aPos, 1.0);
            mv.xy += position.xy * s;
            gl_Position = projectionMatrix * mv;
            vUv = position.xy; vA = pow(1.0 - age, 1.8); vC = aColor;
        }`,
    fragmentShader: /* glsl */`
        varying vec2 vUv; varying float vA; varying vec3 vC;
        void main() {
            float r = length(vUv) * 2.0;
            float glow = exp(-r * r * 5.0);
            float star = max(exp(-abs(vUv.x) * 38.0) * exp(-abs(vUv.y) * 4.0), exp(-abs(vUv.y) * 38.0) * exp(-abs(vUv.x) * 4.0));
            vec3 c = vC * (glow * 1.9 + star * 0.9) + vec3(1.0) * pow(glow, 5.0) * 0.9;     // bright enough to read on a sunlit floor
            gl_FragColor = vec4(c * vA, 1.0);
        }`,
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
});

export const ringMat = () => new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */`
        attribute vec3 aPos; attribute vec4 aData; attribute vec3 aColor;
        uniform float uTime;
        varying vec2 vUv; varying float vAge; varying vec3 vC;
        void main() {
            float age = (uTime - aData.x) / aData.y;
            if (age < 0.0 || age > 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
            float r = aData.z * (0.15 + 0.85 * (1.0 - pow(1.0 - age, 3.0)));
            vec3 p = aPos + vec3(position.x, 0.0, -position.y) * r * 2.0;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
            vUv = position.xy; vAge = age; vC = aColor;
        }`,
    fragmentShader: /* glsl */`
        varying vec2 vUv; varying float vAge; varying vec3 vC;
        void main() {
            float d = length(vUv) * 2.0;
            float w = mix(0.22, 0.05, vAge);
            float band = smoothstep(w, 0.0, abs(d - 0.86)) + 0.25 * smoothstep(0.86, 0.0, d) * (1.0 - vAge);
            float a = band * pow(1.0 - vAge, 1.4) * 0.75;
            if (a < 0.01) discard;
            gl_FragColor = vec4(vC, a);
        }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
});

export const decalMat = () => new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */`
        attribute vec3 aPos; attribute vec4 aData; attribute vec3 aColor; attribute vec4 aExtra;   // aExtra: normal xyz, angle
        uniform float uTime;
        varying vec2 vUv; varying float vAge, vKind, vSeed;
        void main() {
            float age = (uTime - aData.x) / aData.y;
            if (age < 0.0 || age > 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
            vec3 n = normalize(aExtra.xyz);
            vec3 t = normalize(abs(n.y) < 0.99 ? cross(n, vec3(0.0, 1.0, 0.0)) : cross(n, vec3(1.0, 0.0, 0.0)));
            vec3 b = cross(n, t);
            float c = cos(aExtra.w), s = sin(aExtra.w);
            vec3 tr = t * c + b * s, br = -t * s + b * c;
            vec3 p = aPos + (tr * position.x + br * position.y) * aData.z + n * 0.03;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
            vUv = position.xy; vAge = age; vKind = aData.w; vSeed = aExtra.w;
        }`,
    fragmentShader: /* glsl */`
        uniform float uTime;
        varying vec2 vUv; varying float vAge, vKind, vSeed;
        ${NOISE}
        void main() {
            vec2 uv = vUv * 2.0;
            float d = length(uv);
            float n = fbm(uv * 2.4 + vSeed * 3.1);
            float fade = min(1.0, (1.0 - vAge) * 5.0) * min(1.0, vAge * 60.0);
            vec3 col; float a;
            if (vKind < 0.5) {                      // scorch: a charred blotch, embers at its edge while fresh
                float m = smoothstep(1.0, 0.25, d + (n - 0.5) * 0.7);
                float cool = max(0.0, 1.0 - vAge * 5.0), rim = smoothstep(0.24, 0.0, abs(m - 0.35 - 0.25 * (1.0 - cool))) * cool;
                float veins = smoothstep(0.12, 0.0, abs(n - 0.5)) * m * cool;                     // it glows in its cracks, then goes to ash
                rim = max(rim, veins);
                col = mix(mix(vec3(0.05, 0.04, 0.035), vec3(0.32, 0.3, 0.29), smoothstep(0.25, 0.8, vAge) * smoothstep(0.45, 0.75, n)), vec3(1.0, 0.42 + 0.3 * cool, 0.1), rim);
                a = max(m * 0.82, rim * 0.9);
            } else if (vKind < 1.5) {               // wet: a dark, soft-edged patch
                float m = smoothstep(1.0, 0.35, d + (n - 0.5) * 0.5);
                float gl = smoothstep(0.93, 1.0, 1.0 - abs(fbm(uv * 3.0 + uTime * 0.25) - fbm(uv * 2.7 - uTime * 0.21 + 4.0))) * (1.0 - vAge);
                col = mix(vec3(0.04, 0.06, 0.09), vec3(0.75, 0.9, 1.0), gl * 0.5); a = m * (0.58 + gl * 0.2);      // a sheen moving over it
            } else {                                // cracked earth: a dent and radial fissures
                float ang = atan(uv.y, uv.x);
                float f = pow(abs(sin(ang * 4.0 + n * 5.0 + vSeed)), 60.0) + pow(abs(sin(ang * 7.0 - n * 4.0 + vSeed * 2.0)), 90.0) * 0.7;
                float lines = f * smoothstep(1.0, 0.15, d) * step(0.12, d);
                float dent = smoothstep(0.45, 0.0, d + (n - 0.5) * 0.3) * 0.5;
                lines = max(lines, smoothstep(0.045, 0.0, abs(d + (n - 0.5) * 0.35 - 0.72)) * 0.55 * step(0.35, n));      // and a broken ring round it
                col = vec3(0.08, 0.065, 0.05); a = max(lines, dent) * 0.85;
            }
            a *= fade * smoothstep(1.0, 0.78, d);
            if (a < 0.01) discard;
            gl_FragColor = vec4(col, a);
        }`,
    transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8,
});


/** Marks too big to lie flat: draped over the land. `put` works out the shape once; after that the graphics chip fades it. */
export class Drapes {
    constructor(scene, n, height) {
        this.height = height; this.i = 0; const N = this.N = 14, like = decalMat();
        this.pool = Array.from({ length: n }, () => { const g = new THREE.PlaneGeometry(2, 2, N, N), u = { uTime: { value: 0 }, uAge: { value: 2 }, uKind: { value: 0 }, uSeed: { value: 0 } }, uv = Float32Array.from({ length: g.attributes.position.count * 2 }, (_, i) => g.attributes.position.array[(i >> 1) * 3 + i % 2]); g.setAttribute('aP', new THREE.BufferAttribute(uv, 2));
            const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, fragmentShader: like.fragmentShader, vertexShader: 'attribute vec2 aP; uniform float uAge, uKind, uSeed; varying vec2 vUv; varying float vAge, vKind, vSeed; void main() { vUv = aP * 0.5; vAge = uAge; vKind = uKind; vSeed = uSeed; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }' })); m.frustumCulled = false; m.visible = false; m.renderOrder = 3; scene.add(m); return { m, u, uv, born: 0, life: 0 }; });
    }
    put(x, z, born, life, size, kind) { const q = this.pool[this.i = (this.i + 1) % this.pool.length], P = q.m.geometry.attributes.position, a = Math.random() * 6.28, c = Math.cos(a) * size / 2, s = Math.sin(a) * size / 2; for (let i = 0; i < P.count; i++) { const u = q.uv[i * 2], v = q.uv[i * 2 + 1], X = x + u * c + v * s, Z = z - u * s + v * c; P.setXYZ(i, X, this.height(X, Z) + 0.045, Z); } P.needsUpdate = true; q.born = born; q.life = life; q.u.uKind.value = kind; q.u.uSeed.value = a; }
    tick(t) { for (const q of this.pool) { const k = (t - q.born) / (q.life || 1); q.m.visible = q.life > 0 && k < 1; q.u.uAge.value = k; q.u.uTime.value = t; } }
}
