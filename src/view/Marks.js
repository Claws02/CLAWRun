// ============================================================
// MARKS — what the quest leaves in the world for you to find: a light over where to go, tracks to follow, last lights to gather
// ============================================================
// Reads the quest (sim/quest.js) and changes nothing.
// ============================================================
import { THREE } from '../engine/lib.js';
import { height } from '../sim/land.js';
import { wind, seeded } from '../engine/Kit.js';
import * as Lights from '../engine/Lights.js';
import { settings } from '../ui/settings.js';

const FIXED = new Set(['stone', 'reach', 'talk', 'hold', 'old', 'track']), _o = new THREE.Object3D(), _n = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), _q = new THREE.Quaternion();
export class Marks {
    constructor(scene) {
        // A tall soft shaft, brightest at the ground. No fog on it: it is what you walk towards.
        const g = new THREE.CylinderGeometry(1, 1, 1, 24, 1, true); g.translate(0, 0.5, 0);
        this.beam = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uA: { value: 0 }, uTime: wind.time },
            vertexShader: 'varying float vY; varying float vE; void main() { vY = position.y; vec3 n = normalize(normalMatrix * normal); vec4 v = modelViewMatrix * vec4(position, 1.0); vE = abs(dot(n, normalize(-v.xyz))); gl_Position = projectionMatrix * v; }',
            fragmentShader: 'uniform float uA, uTime; varying float vY, vE; void main() { float a = pow(1.0 - vY, 2.2) * (0.25 + 0.75 * vE * vE) * (0.88 + 0.12 * sin(uTime * 1.7 + vY * 9.0)); gl_FragColor = vec4(vec3(1.0, 0.72, 0.3) * a * uA, 1.0); }' }));
        this.beam.renderOrder = 5; this.beam.visible = false; scene.add(this.beam);
        const toe = [], add = (x, z, r, s = 1.3) => { const c = new THREE.CircleGeometry(r, 10); c.rotateX(-Math.PI / 2); c.scale(1, 1, s); c.translate(x, 0, z); toe.push(c); }; add(0, -0.08, 0.26); add(-0.24, 0.3, 0.11); add(0, 0.38, 0.12); add(0.24, 0.3, 0.11);
        const pos = toe.flatMap(c => [...c.toNonIndexed().attributes.position.array]), pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        this.prints = new THREE.InstancedMesh(pg, new THREE.MeshBasicMaterial({ color: 0x1c1410, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), 120); this.prints.count = 0; this.prints.frustumCulled = false; this.prints.renderOrder = 3; scene.add(this.prints); this.k = 0;
        this.orbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 12, 9), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.1, 0.9) }), 8); this.orbs.count = 0; this.orbs.frustumCulled = false; scene.add(this.orbs);
    }
    /** Lay the tracks from the mark you stand at to the next, small or as long as you are. */
    lay(q) {
        const N = q?.now, P = N?.kind === 'track' ? N.points : null, got = q?.q.got.length || 0, key = P ? `${N.id}${got}` : ''; if (key === this.key) return; this.key = key; let n = 0;
        if (P) { const big = N.guard ? 0.55 : 1.7, gap = N.guard ? 0.85 : 2.3, to = P[Math.min(got, P.length - 1)], from = got ? P[got - 1] : { x: to.x - 14, z: to.z - 9 }, dx = to.x - from.x, dz = to.z - from.z, d = Math.hypot(dx, dz) || 1, a = Math.atan2(dx, dz);
            for (let s = 0; s < d && n < 120; s += gap) { const side = n % 2 ? 1 : -1, w = Math.sin(s * 0.21) * 1.4 * Math.sin(s / d * Math.PI), x = from.x + dx * s / d + Math.cos(a) * (side * 0.3 * big + w), z = from.z + dz * s / d - Math.sin(a) * (side * 0.3 * big + w), e = 0.3; _n.set(height(x - e, z) - height(x + e, z), 2 * e, height(x, z - e) - height(x, z + e)).normalize(); _o.position.set(x, height(x, z) + 0.03, z); _o.quaternion.setFromAxisAngle(UP, a + (seeded(n) - 0.5) * 0.3).premultiply(_q.setFromUnitVectors(UP, _n)); _o.scale.setScalar(big); _o.updateMatrix(); this.prints.setMatrixAt(n++, _o.matrix); } }
        this.prints.count = n; this.prints.instanceMatrix.needsUpdate = true;
    }
    draw(dt, world, fx) {
        const q = world.quest, Y = world.you, N = q?.now; this.lay(q); let on = 0, n = 0; const t = wind.time.value;
        if (N) { const G = q.goal(), d = G.x === undefined ? 0 : Math.hypot(G.x - Y.x, G.z - Y.z); if (FIXED.has(N.kind) && !G.far && d > 7 && !world.fighting) { on = Math.min(1, (d - 7) / 8) * (settings.calm ? 0.7 : 1); this.beam.position.set(G.x, height(G.x, G.z) - 0.5, G.z); this.beam.scale.set(0.6 + d * 0.012, 26, 0.6 + d * 0.012); }
            if (N.kind === 'gather') N.points.forEach((p, i) => { if (q.q.got.includes(i)) return; const y = height(p.x, p.z) + 0.9 + Math.sin(t * 1.6 + i * 2) * 0.18; _o.position.set(p.x, y, p.z); _o.quaternion.identity(); _o.scale.setScalar(1 + 0.12 * Math.sin(t * 5 + i)); _o.updateMatrix(); this.orbs.setMatrixAt(n++, _o.matrix); if (Math.hypot(p.x - Y.x, p.z - Y.z) < 32) { Lights.hold('last' + i, { x: p.x, y, z: p.z }, 0xffb84a, 12, 9); if (Math.random() < 0.35) fx.puff('mote', 1, () => ({ x: p.x + (Math.random() - 0.5) * 0.5, y, z: p.z + (Math.random() - 0.5) * 0.5, vy: 0.7, max: 1.1, s0: 0.12, s1: 0.02, c0: 0xffd27a })); } }); }
        this.orbs.count = n; this.orbs.visible = n > 0; if (n) this.orbs.instanceMatrix.needsUpdate = true;
        this.k += (on - this.k) * Math.min(1, dt * 3); this.beam.material.uniforms.uA.value = this.k * 0.5; this.beam.visible = this.k > 0.01;
    }
}
