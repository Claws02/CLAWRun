// ============================================================
// PORTRAIT — a creature drawn without a browser or a graphics chip
// ============================================================
// For looking at a body while its data is being written: a small software renderer (sun, sky, creases, eyes) over the real
// sculpted, posed mesh. Not the game's shader: no fur, no glow round lights, no cast shadows.
//   node tools/portrait.mjs out.png burrl,skirl [--turn 30] [--pose run|walk|tell:lunge|go:lunge|winded|bow] [--h 420] [--w 420] [--up 12] [--t 1.4]
// ============================================================
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { THREE } from '../src/engine/lib.js';
import { CREATURES } from '../src/creatures/index.js';
import { Critter } from '../src/view/Critter.js';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const out = process.argv[2], ids = (process.argv[3] || Object.keys(CREATURES).join(',')).split(','), W = +arg('w', 420), H = +arg('h', 420), up = +arg('up', 12) * Math.PI / 180;
const turns = arg('turn', '30').split(',').map(Number), poses = arg('pose', 'idle').split(','), secs = +arg('t', 1.4), SS = 2;
const cells = []; for (const id of ids) for (const p of poses) for (const t of turns) cells.push([id, p, t]);
const cols = +arg('cols', turns.length * poses.length > 1 ? turns.length * poses.length : Math.min(4, cells.length)), rows = Math.ceil(cells.length / cols), IW = W * cols, IH = H * rows, img = new Uint8Array(IW * IH * 3);
const srgb = x => 255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(Math.min(1, x), 1 / 2.4) - 0.055), ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const sun = new THREE.Vector3(0.5, 0.8, 0.55).normalize(), v = new THREE.Vector3(), n = new THREE.Vector3();

cells.forEach(([id, pose, turn], ci) => {
    const kind = CREATURES[id], c = new Critter(kind), [p0, k0] = pose.split(':');
    const S = { speed: p0 === 'run' ? 6 : p0 === 'walk' ? 2 : 0, state: ['winded', 'bow', 'hurt'].includes(p0) ? p0 : 'idle', act: p0 === 'tell' || p0 === 'go' ? { kind: k0, phase: p0, k: p0 === 'tell' ? 0.9 : 0.5, side: 1 } : null };
    for (let i = 0; i < secs * 60; i++) c.animate(1 / 60, S);
    c.root.rotation.y = turn * Math.PI / 180; c.root.updateMatrixWorld(true); c.mesh.skeleton.update();
    const g = c.mesh.geometry, P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, F = g.attributes.aFx, E = g.attributes.aEye, X = g.index.array, m = P.count, q = new Float32Array(m * 6);
    const box = [1e9, -1e9, 1e9, -1e9], cu = Math.cos(up), su = Math.sin(up);
    for (let i = 0; i < m; i++) {
        v.fromBufferAttribute(P, i); const p = v.clone(); c.mesh.applyBoneTransform(i, v); v.applyMatrix4(c.mesh.matrixWorld);
        n.fromBufferAttribute(N, i).multiplyScalar(0.01).add(p); c.mesh.applyBoneTransform(i, n); n.applyMatrix4(c.mesh.matrixWorld).sub(v).normalize();
        const sy = v.y * cu - v.z * su, sz = v.y * su + v.z * cu; q.set([v.x, sy, sz, n.x, n.y, n.z], i * 6);
        box[0] = Math.min(box[0], v.x); box[1] = Math.max(box[1], v.x); box[2] = Math.min(box[2], sy); box[3] = Math.max(box[3], sy);
    }
    const w = W * SS, h = H * SS, sc = Math.min(w / (box[1] - box[0]), h / (box[3] - box[2])) * 0.88, ox = w / 2 - (box[0] + box[1]) / 2 * sc, oy = h / 2 + (box[2] + box[3]) / 2 * sc, zb = new Float32Array(w * h).fill(-1e9), px = new Float32Array(w * h * 3);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const t = y / h; px.set([0.16 + 0.12 * t, 0.24 + 0.12 * t, 0.2 + 0.05 * t], (y * w + x) * 3); }
    for (let t = 0; t < X.length; t += 3) {
        const a = X[t], b = X[t + 1], d = X[t + 2], ax = q[a * 6] * sc + ox, ay = oy - q[a * 6 + 1] * sc, bx = q[b * 6] * sc + ox, by = oy - q[b * 6 + 1] * sc, dx = q[d * 6] * sc + ox, dy = oy - q[d * 6 + 1] * sc, A = (bx - ax) * (dy - ay) - (dx - ax) * (by - ay);
        if (Math.abs(A) < 1e-6) continue;
        for (let y = Math.max(0, Math.floor(Math.min(ay, by, dy))); y <= Math.min(h - 1, Math.ceil(Math.max(ay, by, dy))); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx, dx))); x <= Math.min(w - 1, Math.ceil(Math.max(ax, bx, dx))); x++) {
            const u = ((bx - x) * (dy - y) - (dx - x) * (by - y)) / A, vv = ((dx - x) * (ay - y) - (ax - x) * (dy - y)) / A, ww = 1 - u - vv; if (u < 0 || vv < 0 || ww < 0) continue;
            const z = q[a * 6 + 2] * u + q[b * 6 + 2] * vv + q[d * 6 + 2] * ww, o = y * w + x; if (z <= zb[o]) continue; zb[o] = z;
            const I = (B, k) => B.getComponent(a, k) * u + B.getComponent(b, k) * vv + B.getComponent(d, k) * ww, J = k => q[a * 6 + k] * u + q[b * 6 + k] * vv + q[d * 6 + k] * ww;
            let nx = J(3), ny = J(4), nz = J(5); const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const fz = ny * su + nz * cu; if (fz < 0) { nx = -nx; ny = -ny; nz = -nz; }
            let r = I(C, 0), gg = I(C, 1), bb = I(C, 2), wet = 0; const glow = I(F, 0);
            if (I(F, 2) > 0.5) {
                let ex = I(E, 0), ey = I(E, 1), ez = I(E, 2); const el = Math.hypot(ex, ey, ez); ex /= el; ey /= el; ez /= el; const R = Math.hypot(ex, ey), fr = ez > 0 ? 1 : 0, lid = 0.62 + (-0.72 - 0.62) * c.lid, L = ss(lid - 0.03, lid + 0.03, ey) + ss(-0.75, -0.81, ey);
                const mixc = (k, q2) => { r += (q2[0] - r) * k; gg += (q2[1] - gg) * k; bb += (q2[2] - bb) * k; }, ir = 0.75 + 0.9 * ss(0.62, 0.3, R); r *= ir; gg *= ir; bb *= ir;
                mixc(1 - ss(0.74, 0.7, R) * fr, [0.86, 0.82, 0.76]); const ring = 1 - 0.85 * ss(0.045, 0, Math.abs(R - 0.7)) * fr; r *= ring; gg *= ring; bb *= ring; mixc(ss(0.44, 0.4, R) * fr, [0.012, 0.01, 0.014]);
                const gl = ss(0.2, 0.15, Math.hypot(ex + 0.24, ey - 0.32)) * fr; r += gl; gg += gl; bb += gl; const lc = c.u.uLidCol.value; mixc(Math.min(1, L), [lc.r * 0.8, lc.g * 0.8, lc.b * 0.8]); wet = 0.35;
            }
            const lam = Math.max(0, nx * sun.x + ny * sun.y + nz * sun.z), sky = 0.5 + 0.5 * ny, rim = Math.pow(1 - Math.min(1, Math.abs(fz)), 3) * 0.5, lt = [1.75 * lam + 0.42 * sky + 0.16, 1.55 * lam + 0.48 * sky + 0.15, 1.2 * lam + 0.6 * sky + 0.14];
            const gk = Math.min(1, glow); px[o * 3] = (r * (lt[0] + rim + wet)) * (1 - gk) + r * 2 * gk; px[o * 3 + 1] = (gg * (lt[1] + rim + wet)) * (1 - gk) + gg * 2 * gk; px[o * 3 + 2] = (bb * (lt[2] + rim + wet)) * (1 - gk) + bb * 2 * gk;
        }
    }
    const X0 = (ci % cols) * W, Y0 = Math.floor(ci / cols) * H;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let k = 0; k < 3; k++) { let s = 0; for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) s += px[((y * SS + j) * w + x * SS + i) * 3 + k]; img[((Y0 + y) * IW + X0 + x) * 3 + k] = Math.min(255, srgb(s / SS / SS)); }
    console.log(id, pose, turn, 'triangles', c.tris);
});
const crcT = Array.from({ length: 256 }, (_, i) => { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }), crc = b => { let c = ~0; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(8 + d.length + 4); o.writeUInt32BE(d.length); b.copy(o, 4); o.writeUInt32BE(crc(b), 8 + d.length); return o; }, hd = Buffer.alloc(13); hd.writeUInt32BE(IW); hd.writeUInt32BE(IH, 4); hd[8] = 8; hd[9] = 2;
const raw = Buffer.alloc((IW * 3 + 1) * IH); for (let y = 0; y < IH; y++) Buffer.from(img.buffer, y * IW * 3, IW * 3).copy(raw, y * (IW * 3 + 1) + 1);
writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
