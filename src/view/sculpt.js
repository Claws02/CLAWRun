// ============================================================
// SCULPT — a creature's body, grown from its data
// ============================================================
//
// A creature file (src/creatures/) says where its bones are and lays flesh along them: round-ended limbs of any thickness, each
// belonging to a bone. Here they are melted into one skin (a distance field with soft joins, meshed by surface nets), coloured,
// shaded in its creases, and tied to the bones by how near each is, so it bends without a seam. Horns, plates, leaves, claws
// and wings are added to the same mesh, stiff on one bone. The result is ONE skinned mesh: one draw call a creature.
//
//   sculpt(body, { cells }) → { geometry, bones: [{ name, parent, at }], tris }     no WebGL needed; tools/check-data.mjs runs it too
//
// Body data (metres, standing on y = 0, facing +Z; x > 0 is its left). A name ending in * is made twice, once for each side.
//   bones: { name: [parent, x, y, z] }
//   flesh: [[bone, ax, ay, az, ar,  bx, by, bz, br,  colour, softness]]
//   hard:  [{ b, t: 'tube',  p: [[x, y, z, r]…], c, c2, g }]      a horn, claw, tooth, root, antler (c → c2 along it; g: glow at the tip)
//          [{ b, t: 'plate', at, rot, s: [w, h, d], c, c2 }]       a domed scale, c2 its edge
//          [{ b, t: 'leaf',  at, rot, s: [w, l], bend, c, c2, g }] a leaf or feather, from its stalk
//          [{ b, t: 'web',   p: [[x, y, z]…], c, c2, spots, g }]   skin stretched over points, the first its root (wings, sails)
//   eyes:  { b, at: [x, y, z], r, look: [x, y, z], iris }
//   coat:  { coat, belly, … colours }, pattern: { t: 'bands'|'spots'|'saddle', c, … }
// ============================================================

import { THREE } from '../engine/lib.js';

const D = Math.PI / 180, V = (x, y, z) => new THREE.Vector3(x, y, z);
const lin = new Map();
const rgb = h => { let c = lin.get(h); if (!c) { const k = new THREE.Color(h); lin.set(h, c = [k.r, k.g, k.b]); } return c; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y, z) {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, h = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = h * h * (3 - 2 * h);
    const L = (a, b, t) => a + (b - a) * t;
    return L(L(L(hash(i, j, k), hash(i + 1, j, k), u), L(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v), L(L(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), L(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v), w);
}

// How far to the nearest of the points scattered one to a unit cube (and some cubes have none): round spots of uneven size.
function dots(x, y, z) {
    let d = 9; const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const p = i + a, q = j + b, r = k + c, h = hash(p, q, r); if (h > 0.6) continue; d = Math.min(d, Math.hypot(p + hash(q, r, p) - x, q + hash(r, p, q) - y, r + hash(p, r, q) - z) * (0.8 + h)); }
    return d;
}

const pair = n => n.endsWith('*') ? [[n.slice(0, -1) + 'L', 1], [n.slice(0, -1) + 'R', -1]] : [[n, 1]];

/** Bones in order, parents first, both sides made. */
export function skeletonOf(body) {
    const out = [];
    for (const [n, [par, x, y, z]] of Object.entries(body.bones)) for (const [name, s] of pair(n)) out.push({ name, parent: par ? (par.endsWith('*') ? par.slice(0, -1) + (s > 0 ? 'L' : 'R') : par) : null, at: [x * s, y, z] });
    return out;
}

export function sculpt(body, { cells = 60 } = {}) {
    const bones = skeletonOf(body), at = Object.fromEntries(bones.map((b, i) => [b.name, i]));
    // 'chest*' where the chest is one bone: flesh on both sides of it.
    const both = n => { const p = pair(n); return p.length > 1 && at[p[0][0]] === undefined ? p.map(([, s]) => [n.slice(0, -1), s]) : p; };
    const col = k => rgb(typeof k === 'number' ? k : body.coat[k] ?? 0xff00ff);
    // ---- the field -------------------------------------------------------------------------------------
    const F = [];
    for (const [b, ax, ay, az, ar, bx, by, bz, br, c, k = 0.08] of body.flesh) for (const [name, s] of both(b)) {
        const dx = (bx - ax) * s, dy = by - ay, dz = bz - az;
        F.push({ b: at[name], ax: ax * s, ay, az, ar, dx, dy, dz, l2: Math.max(1e-9, dx * dx + dy * dy + dz * dz), dr: br - ar, c: col(c), belly: c === 'coat', k,
            cx: ax * s + dx / 2, cy: ay + dy / 2, cz: az + dz / 2, R: Math.hypot(dx, dy, dz) / 2 + Math.max(ar, br) });
    }
    const one = (f, x, y, z) => { const px = x - f.ax, py = y - f.ay, pz = z - f.az, h = Math.min(1, Math.max(0, (px * f.dx + py * f.dy + pz * f.dz) / f.l2)); const ex = px - f.dx * h, ey = py - f.dy * h, ez = pz - f.dz * h; return Math.sqrt(ex * ex + ey * ey + ez * ez) - f.ar - f.dr * h; };      // (Math.hypot is many times slower)
    const field = (x, y, z) => {
        let d = 1e3;
        for (let i = 0; i < F.length; i++) {
            const f = F[i], ux = x - f.cx, uy = y - f.cy, uz = z - f.cz, far = d + f.k + f.R; if (far < 0 || ux * ux + uy * uy + uz * uz > far * far) continue;
            const e = one(f, x, y, z), h = Math.max(f.k - Math.abs(d - e), 0) / f.k;
            d = Math.min(d, e) - h * h * f.k * 0.25;
        }
        return d;
    };
    const lo = [1e3, 1e3, 1e3], hi = [-1e3, -1e3, -1e3];
    for (const f of F) for (const [x, y, z, r] of [[f.ax, f.ay, f.az, f.ar], [f.ax + f.dx, f.ay + f.dy, f.az + f.dz, f.ar + f.dr]]) [x, y, z].forEach((q, i) => { lo[i] = Math.min(lo[i], q - r - 0.05); hi[i] = Math.max(hi[i], q + r + 0.05); });
    const S = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / cells, n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / S) + 2);
    const G = new Float32Array(n[0] * n[1] * n[2]), I = (i, j, k) => i + n[0] * (j + n[1] * k);
    for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) {
        for (let i = 0; i < n[0]; i++) {
            const d = field(lo[0] + i * S, lo[1] + j * S, lo[2] + k * S);
            G[I(i, j, k)] = d;
            // Far from the skin nothing crosses: step over what the distance says is empty.
            const jump = Math.floor((Math.abs(d) - 0.16) / S) - 2;
            for (let q = 0; q < jump && i + 1 < n[0]; q++) G[I(++i, j, k)] = d;
        }
    }
    // ---- surface nets: one corner in each cell the skin passes through -----------------------------------
    const cell = new Int32Array(G.length).fill(-1), P = [], idx = [];
    for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
        { const o = I(i, j, k), a = G[o] < 0, r = n[0], q = r * n[1]; if (a === G[o + 1] < 0 && a === G[o + r] < 0 && a === G[o + r + 1] < 0 && a === G[o + q] < 0 && a === G[o + q + 1] < 0 && a === G[o + q + r] < 0 && a === G[o + q + r + 1] < 0) continue; }
        let x = 0, y = 0, z = 0, m = 0;
        const g = (a, b, c) => G[I(i + a, j + b, k + c)];
        for (const [a, b, c, d, e, f] of EDGES) { const p = g(a, b, c), q = g(d, e, f); if ((p < 0) !== (q < 0)) { const t = p / (p - q); x += a + (d - a) * t; y += b + (e - b) * t; z += c + (f - c) * t; m++; } }
        if (!m) continue;
        cell[I(i, j, k)] = P.length / 3;
        P.push(lo[0] + (i + x / m) * S, lo[1] + (j + y / m) * S, lo[2] + (k + z / m) * S);
    }
    const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
    for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) {
        const o = G[I(i, j, k)] < 0;
        if (o !== G[I(i + 1, j, k)] < 0) quad(cell[I(i, j - 1, k - 1)], cell[I(i, j, k - 1)], cell[I(i, j, k)], cell[I(i, j - 1, k)], !o);
        if (o !== G[I(i, j + 1, k)] < 0) quad(cell[I(i - 1, j, k - 1)], cell[I(i - 1, j, k)], cell[I(i, j, k)], cell[I(i, j, k - 1)], !o);
        if (o !== G[I(i, j, k + 1)] < 0) quad(cell[I(i - 1, j - 1, k)], cell[I(i, j - 1, k)], cell[I(i, j, k)], cell[I(i - 1, j, k)], !o);
    }
    // ---- each corner: onto the skin, its normal, colour, shade and bones ----------------------------------
    const N = P.length / 3, B = mesh(), pat = body.pattern, coat = col('coat'), belly = col('belly');
    for (let v = 0; v < N; v++) {
        let x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2], nx = 0, ny = 1, nz = 0;
        for (let q = 0; q < 2; q++) {
            const e = S * 0.4, d = field(x, y, z);
            nx = field(x + e, y, z) - field(x - e, y, z); ny = field(x, y + e, z) - field(x, y - e, z); nz = field(x, y, z + e) - field(x, y, z - e);
            const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
            if (!q) { x -= nx * d; y -= ny * d; z -= nz * d; }
        }
        let c = [0, 0, 0], cw = 0, own = 0; const w = new Map();
        for (const f of F) {
            const d = one(f, x, y, z); if (d > 0.45) continue;
            const a = Math.exp(-Math.max(0, d) / Math.max(0.006, f.k * 0.22)), s = Math.exp(-Math.max(0, d) / 0.055);
            c = [c[0] + f.c[0] * a, c[1] + f.c[1] * a, c[2] + f.c[2] * a]; cw += a; if (f.belly) own += a;
            w.set(f.b, Math.max(w.get(f.b) || 0, s));
        }
        c = cw ? c.map(q => q / cw) : coat; own = cw ? own / cw : 1;
        // Pale underneath; a pattern over the back; never quite even.
        c = mix(c, belly, own * ss(-0.05, -0.65, ny));
        if (pat && own > 0.02) {
            const pc = col(pat.c), k = own * (pat.k ?? 0.85) * ss(-0.35, 0.25, ny);
            if (pat.t === 'bands') c = mix(c, pc, k * ss(0.1, 0.5, Math.sin(z * pat.f + (noise(x * 5, y * 5, z * 5) - 0.5) * 2.4)) * ss(pat.from ?? -9, (pat.from ?? -9) + 0.1, z) * ss((pat.to ?? 9) + 0.1, pat.to ?? 9, z));
            else if (pat.t === 'spots') c = mix(c, pc, k * ss(0.36, 0.28, dots(x * pat.f, y * pat.f, z * pat.f)));
            else if (pat.t === 'saddle') c = mix(c, pc, k * ss(pat.y - 0.05, pat.y + 0.08, y + (noise(x * 9, 1, z * 9) - 0.5) * 0.14));
        }
        const m = 0.9 + 0.2 * noise(x * 11, y * 11, z * 11), ao = 0.5 + 0.5 * Math.min(1, Math.max(0, field(x + nx * 0.11, y + ny * 0.11, z + nz * 0.11) / 0.11)), foot = 0.72 + 0.28 * ss(0, 0.28, y);
        const top = [...w].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = top.reduce((a, b) => a + b[1], 0) || 1;
        B.vert([x, y, z], [nx, ny, nz], c.map(q => q * m * ao * foot), top.map(q => q[0]), top.map(q => q[1] / sum), 0, 1);
    }
    for (let i = 0; i < idx.length; i++) B.idx.push(idx[i]);

    // ---- what is hard ------------------------------------------------------------------------------------
    for (const h of body.hard || []) for (const [name, s] of both(h.b)) SHAPE[h.t]?.(B, h, at[name], s, col);
    if (body.eyes) for (const e of [].concat(body.eyes)) for (const s of [1, -1]) eye(B, e, at[e.b], s, col);
    return { geometry: B.done(), bones, tris: B.idx.length / 3 };
}
const EDGES = [[0, 0, 0, 1, 0, 0], [0, 1, 0, 1, 1, 0], [0, 0, 1, 1, 0, 1], [0, 1, 1, 1, 1, 1], [0, 0, 0, 0, 1, 0], [1, 0, 0, 1, 1, 0], [0, 0, 1, 0, 1, 1], [1, 0, 1, 1, 1, 1], [0, 0, 0, 0, 0, 1], [1, 0, 0, 1, 0, 1], [0, 1, 0, 0, 1, 1], [1, 1, 0, 1, 1, 1]];

// Everything about a corner in one place. fx: glow, coat (1 fur · 0 smooth), eye; eyeDir: where on the eyeball.
function mesh() {
    const p = [], n = [], c = [], si = [], sw = [], fx = [], ed = [], idx = [];
    return {
        idx, count: () => p.length / 3,
        vert(P, N, C, b, w, glow = 0, fur = 0, e = null) {
            p.push(...P); n.push(...N); c.push(...C);
            for (let i = 0; i < 4; i++) { si.push(b[i] ?? 0); sw.push(w[i] ?? 0); }
            fx.push(glow, fur, e ? 1 : 0); ed.push(...(e || [0, 0, 0]));
            return p.length / 3 - 1;
        },
        done() {
            const g = new THREE.BufferGeometry(), f = (k, a, w) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, w));
            f('position', p, 3); f('normal', n, 3); f('color', c, 3); f('aFx', fx, 3); f('aEye', ed, 3); f('skinWeight', sw, 4);
            g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setIndex(idx);
            g.computeBoundingSphere(); return g;
        },
    };
}

const side = (p, s) => V(p[0] * s, p[1], p[2]);
const place = (at, rot, s) => new THREE.Matrix4().compose(side(at, s), new THREE.Quaternion().setFromEuler(new THREE.Euler((rot?.[0] || 0) * D, (rot?.[1] || 0) * D * s, (rot?.[2] || 0) * D * s, 'YXZ')), V(1, 1, 1));
const SHAPE = {
    tube(B, h, bone, s, col) {
        const pts = h.p.map(q => side(q, s)), rs = h.p.map(q => q[3]), n = h.n || 8, a = col(h.c), b = col(h.c2 ?? h.c);
        const curve = new THREE.CatmullRomCurve3(pts), rows = Math.max(2, (pts.length - 1) * (h.fine || 4)), rings = [];
        let up = V(0.3, 1, 0.2).normalize();
        for (let j = 0; j <= rows; j++) {
            const t = j / rows, c = curve.getPoint(t), dir = curve.getTangent(t), q = t * (rs.length - 1), i = Math.min(rs.length - 2, Math.floor(q)), r = rs[i] + (rs[i + 1] - rs[i]) * (q - i);
            const u = up.clone().addScaledVector(dir, -up.dot(dir)).normalize(), v = V(0, 0, 0).crossVectors(dir, u); up = u;
            const row = [];
            for (let k = 0; k < n; k++) {
                const g = k / n * 6.2832, N = u.clone().multiplyScalar(Math.cos(g)).addScaledVector(v, Math.sin(g)), ridge = h.ridged ? 1 + 0.09 * Math.sin(j * (h.wave || 2.1)) : 1;
                const C = mix(a, b, h.c2 !== undefined ? ss(0.1, 0.95, t) : 0).map(x => x * (h.ridged ? 0.84 + 0.2 * Math.sin(j * (h.wave || 2.1)) : 1) * (0.82 + 0.18 * N.y));
                row.push(B.vert(c.clone().addScaledVector(N, r * ridge).toArray(), N.toArray(), C, [bone], [1], (h.g || 0) * ss(0.25, 1, t)));
            }
            rings.push(row);
        }
        for (let j = 0; j < rows; j++) for (let k = 0; k < n; k++) { const p = rings[j][k], q = rings[j][(k + 1) % n], r = rings[j + 1][k], t = rings[j + 1][(k + 1) % n]; B.idx.push(p, q, r, q, t, r); }
    },
    plate(B, h, bone, s, col) {
        const M = place(h.at, h.rot, s), R = new THREE.Matrix3().getNormalMatrix(M), [w, hh, d] = h.s, a = col(h.c), b = col(h.c2 ?? h.c), n = 10, rows = 4, rings = [];
        const top = B.vert(V(0, hh, 0).applyMatrix4(M).toArray(), V(0, 1, 0).applyMatrix3(R).toArray(), a, [bone], [1], 0, h.fur || 0);
        for (let j = 1; j <= rows; j++) {
            const row = [], e = j / rows * 1.5;
            for (let k = 0; k < n; k++) {
                const g = k / n * 6.2832, x = Math.cos(g) * Math.sin(e), z = Math.sin(g) * Math.sin(e), y = Math.cos(e), pull = z > 0 ? 1 : 1.25;
                row.push(B.vert(V(x * w / 2 * (1 - 0.18 * z), y * hh, z * d / 2 * pull).applyMatrix4(M).toArray(), V(x / w, y / hh * 0.5, z / d).normalize().applyMatrix3(R).normalize().toArray(), mix(a, b, ss(0.45, 1, j / rows)).map(q => q * (0.9 + 0.2 * hash(k, j, w * 9))), [bone], [1], 0, h.fur || 0));
            }
            rings.push(row);
        }
        for (let k = 0; k < n; k++) B.idx.push(top, rings[0][(k + 1) % n], rings[0][k]);
        for (let j = 0; j < rows - 1; j++) for (let k = 0; k < n; k++) { const p = rings[j][k], q = rings[j][(k + 1) % n], r = rings[j + 1][k], t = rings[j + 1][(k + 1) % n]; B.idx.push(p, q, r, q, t, r); }
    },
    // Both faces are drawn (the material is two-sided); it curls over its length and is folded a little along the rib.
    leaf(B, h, bone, s, col) {
        const M = place(h.at, h.rot, s), R = new THREE.Matrix3().getNormalMatrix(M), [w, l] = h.s, a = col(h.c), b = col(h.c2 ?? h.c), rows = 5, bend = (h.bend ?? 40) * D, rings = [];
        for (let j = 0; j <= rows; j++) {
            const t = j / rows, g = bend * t, y = bend ? Math.sin(g) / bend * l : l * t, z = bend ? (1 - Math.cos(g)) / bend * l : 0, wide = w / 2 * (h.round ? Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) : Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.9)) ** 0.8);
            rings.push([-1, 0, 1].map(q => { const nn = V(-q * 0.45, Math.sin(g), -Math.cos(g)).normalize(); return B.vert(V(q * wide, y, z + Math.abs(q) * wide * 0.3).applyMatrix4(M).toArray(), nn.applyMatrix3(R).normalize().toArray(), mix(a, b, t).map(c => c * (q ? 1 : 0.78)), [bone], [1], (h.g || 0) * t); }));
        }
        for (let j = 0; j < rows; j++) for (let q = 0; q < 2; q++) { const p = rings[j][q], u = rings[j][q + 1], r = rings[j + 1][q], t = rings[j + 1][q + 1]; B.idx.push(p, u, r, u, t, r); }
    },
    web(B, h, bone, s, col) {
        const pts = h.p.map(q => side(q, s)), a = col(h.c), b = col(h.c2 ?? h.c), sp = h.spots ? col(h.spots.c) : null, root = pts[0], rim = pts.slice(1), curve = new THREE.CatmullRomCurve3(rim), n = rim.length * 5, rows = 6, rings = [];
        const nn = V(0, 0, 0).crossVectors(rim[0].clone().sub(root), rim[rim.length - 1].clone().sub(root)).normalize(); if (nn.y < 0) nn.negate();
        for (let j = 0; j <= rows; j++) rings.push(Array.from({ length: n + 1 }, (_, i) => {
            const t = j / rows, e = curve.getPoint(i / n), p = root.clone().lerp(e, t), u = i / n; p.addScaledVector(nn, Math.sin(t * Math.PI) * (h.dome ?? 0.05));
            let c = mix(a, b, ss(0.55, 0.98, t)); c = c.map(q => q * (0.9 + 0.14 * Math.cos(u * n * 1.26)));
            let g = 0;
            if (sp) { const d = Math.hypot((u - h.spots.u) * 1.6, t - h.spots.t) / h.spots.r; if (d < 1) { c = d > 0.72 ? mix(b, sp, 0.3) : d > 0.36 ? sp : col(h.spots.c2 ?? h.spots.c); g = d < 0.72 ? h.spots.g || 0 : 0; } }
            return B.vert(p.toArray(), nn.toArray(), c, [bone], [1], g);
        }));
        for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const p = rings[j][i], q = rings[j][i + 1], r = rings[j + 1][i], t = rings[j + 1][i + 1]; B.idx.push(p, r, q, q, r, t); }
    },
};

// An eyeball: the material draws iris, pupil, glint and lid on it from which way each spot faces (view/hide.js).
function eye(B, e, bone, s, col) {
    const look = V(e.look?.[0] ?? 0.5, e.look?.[1] ?? 0.05, e.look?.[2] ?? 1).normalize(); look.x *= s;
    const Z = look.normalize(), X = V(0, 1, 0).cross(Z).normalize(), Y = Z.clone().cross(X), c = side(e.at, s), iris = col(e.iris ?? 'eye'), n = 14, m = 10, start = B.count();
    for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) {
        const a = j / m * Math.PI, g = i / n * 6.2832, l = [Math.sin(a) * Math.cos(g), Math.sin(a) * Math.sin(g), Math.cos(a)];
        const w = X.clone().multiplyScalar(l[0]).addScaledVector(Y, l[1]).addScaledVector(Z, l[2]);
        B.vert(c.clone().addScaledVector(w, e.r).toArray(), w.toArray(), iris, [bone], [1], 0, 0, l);
    }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = start + j * (n + 1) + i, q = p + 1, r = p + n + 1, t = r + 1; B.idx.push(p, r, q, q, r, t); }
}
