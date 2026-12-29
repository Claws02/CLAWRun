// ============================================================
// CAMERA — low behind you; in a fight it brings the foe into the picture by itself
// ============================================================
// You never have to work it. A slow drag looks round, and it comes back when you move on.
// ============================================================
import { THREE } from '../engine/lib.js';
import { height, around } from '../sim/land.js';
import { settings } from '../ui/settings.js';
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), _p = new THREE.Vector3();
export class Camera {
    constructor(cam) { this.cam = cam; this.yaw = Math.PI; this.pitch = 0.3; this.dist = 7; this.mine = 0; this.at = new THREE.Vector3(); this.shake = 0; this.t = 0; this.fresh = true; this.zoom = 1; this.kick = 0; this.pull = this.go = this.hid = 0; }
    /** Look round by hand: radians. */
    orbit(dx, dy) { this.yaw = wrap(this.yaw + dx); this.pitch = Math.min(1.1, Math.max(0.05, this.pitch + dy)); this.mine = 2.6; }
    bump(k) { if (!settings.calm) this.shake = Math.min(1, this.shake + k); }
    punch(k) { if (!settings.calm) this.kick = Math.max(this.kick, k); }
    follow(dt, you, foe, { trial = null, scene = null } = {}) {
        this.t += dt; this.mine = Math.max(0, this.mine - dt); const tall = innerHeight > innerWidth, S = you.size, y = height(you.x, you.z) + you.y * 0.5;
        let tx = you.x, ty = y + 0.75 * S, tz = you.z, dist = (tall ? 7.6 : 6.2) * (0.75 + 0.35 * S), pitch = tall ? 0.42 : 0.3, yaw = this.yaw, rate = 1.1;
        const o = trial ? trial.of : foe;
        if (o) { const dx = o.x - you.x, dz = o.z - you.z, d = Math.hypot(dx, dz), big = o.kind.guardian; yaw = Math.atan2(dx, dz) + (tall ? 0.12 : 0.34); rate = trial ? 2.2 : big ? 2.4 : 1.7; tx += dx * (tall ? 0.4 : 0.42); tz += dz * (tall ? 0.4 : 0.42); ty += big ? 1.2 : 0; dist += Math.min(9, d * (tall ? 0.72 : 0.42)) + (big ? 3.4 : 0); pitch = (tall ? 0.52 : 0.36) + (big ? 0.03 : 0); }
        else if (you.speed > 1) { const go = Math.atan2(you.vx, you.vz), off = wrap(go - this.yaw); yaw = Math.abs(off) > 2.4 ? this.yaw : this.yaw + off; rate = 1.25 * Math.min(1, you.speed / 5) * Math.abs(Math.sin(off)); }
        if (scene) { yaw = scene.yaw; pitch = scene.pitch; dist = scene.dist; rate = 1.6; tx = scene.x ?? tx; ty = scene.y ?? ty; tz = scene.z ?? tz; this.mine = 0; }
        if (!this.mine) { this.yaw = wrap(this.yaw + wrap(yaw - this.yaw) * (1 - Math.exp(-rate * dt))); this.pitch = damp(this.pitch, pitch, 1.8, dt); }
        this.dist = damp(this.dist, dist * this.zoom, 2.6, dt); const k = this.fresh ? 1e3 : o ? 5 : 9; this.at.x = damp(this.at.x, tx, k, dt); this.at.y = damp(this.at.y, ty, k * 0.7, dt); this.at.z = damp(this.at.z, tz, k, dt); const cut = this.fresh; if (cut) { this.dist = dist; this.go = this.hid = this.pull = 0; this.fresh = false; }
        // A trunk in the way: come in front of it, if it stays there, and gently. One you only run past goes by as trees do: until 2026-12-29 the
        // camera leapt in for each, six metres in a tenth of a second.
        let D = this.dist; const s = Math.sin(this.yaw), c = Math.cos(this.yaw), ch = Math.cos(this.pitch), sh = Math.sin(this.pitch);
        for (const p of around(this.at.x, this.at.z, 3)) { if (!p.r || p.t === 'rock') continue; const dx = p.x - this.at.x, dz = p.z - this.at.z, along = -(dx * s + dz * c), side = Math.abs(dx * c - dz * s); if (along > 1.6 && along < D * ch + 0.4 && side < p.r + 0.35) D = Math.min(D, Math.max(2.6, (along - p.r - 0.4) / ch)); }
        const by = this.dist - D; this.hid = by > 0.3 ? Math.min(0.6, this.hid + dt) : Math.max(0, this.hid - dt * 2);
        this.go = damp(this.go, Math.max(-5, Math.min(7, ((this.hid > 0.35 ? by : 0) - this.pull) * 3)), 9, dt); this.pull = cut ? 0 : Math.max(0, this.pull + this.go * dt); D = this.real = this.dist - this.pull;
        _p.set(this.at.x - s * ch * D, this.at.y + sh * D, this.at.z - c * ch * D); _p.y = Math.max(_p.y, height(_p.x, _p.z) + 0.7);
        this.shake = Math.max(0, this.shake - dt * 2.4); this.kick = damp(this.kick, 0, 9, dt); const q = this.shake ** 2 * 0.42, T = this.t * 31; _p.x += Math.sin(T * 1.1) * q; _p.y += Math.sin(T * 1.7 + 1) * q; _p.z += Math.sin(T * 1.3 + 2) * q;
        this.cam.position.copy(_p); this.cam.lookAt(this.at.x, this.at.y + (tall ? 0.1 : 0.35), this.at.z); this.cam.rotation.z += Math.sin(T * 0.9) * q * 0.06;
        const fov = (tall ? 58 : 48) - this.kick * 6; if (Math.abs(this.cam.fov - fov) > 0.05) { this.cam.fov = fov; this.cam.updateProjectionMatrix(); }
    }
}
