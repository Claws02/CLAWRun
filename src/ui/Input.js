// ============================================================
// INPUT — two thumbs, or a keyboard and mouse, turned into what you do
// ============================================================
//   left half    push: walk or run · flick: dodge that way
//   right half   tap: strike · swipe up, right, down, left: moves 0 1 2 3 (or tap a petal) · slow drag: look round
//   keys         WASD walk (Shift: softly) · J or click: strike · arrow keys: the four moves · Space: dodge · E: win over (hold) · Q: pack call · Tab: your pack · Esc: pause
// ============================================================
import { settings } from './settings.js';
const FLICK = 240, SWIPE = 30, REACH = 54;
export class Input {
    /** `on`: { strike, move(slot), dodge(x, y) (screen directions, or none), look(dx, dy), win(down), cry, pack, pause }   `petal(x, y)` → the slot under a point, or -1 */
    constructor(el, on, petal) {
        this.on = on; this.x = 0; this.y = 0; this.stick = null; this.act = null; this.keys = new Set(); this.live = false; this.touch = matchMedia('(pointer: coarse)').matches; this.soft = false;
        el.addEventListener('pointerdown', e => {
            if (!this.live) return; if (e.pointerType !== 'mouse') this.touch = true; else this.touch = false; const left = settings.leftHand ? e.clientX > innerWidth * 0.55 : e.clientX < innerWidth * 0.45, p = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: e.timeStamp, mode: '' };
            try { el.setPointerCapture(e.pointerId); } catch (x) { /* a made-up pointer (tests) */ } if (e.pointerType === 'mouse') { p.look = e.button === 2; this.act = p; } else if (left && !this.stick) this.stick = p; else if (!this.act) this.act = p;
        });
        el.addEventListener('pointermove', e => {
            const s = this.stick, a = this.act;
            if (s && e.pointerId === s.id) { s.x = e.clientX; s.y = e.clientY; const dx = s.x - s.x0, dy = s.y - s.y0, d = Math.hypot(dx, dy); if (d > REACH && e.timeStamp - s.t > FLICK) { s.x0 = s.x - dx / d * REACH; s.y0 = s.y - dy / d * REACH; } }
            if (a && e.pointerId === a.id) { const dx = e.clientX - a.x0, dy = e.clientY - a.y0, d = Math.hypot(dx, dy); if (a.mode === 'look' || (a.look && d > 3)) { a.mode = 'look'; this.on.look(-(e.clientX - a.x) * 0.0065, (e.clientY - a.y) * 0.004); } else if (!a.mode && d > SWIPE && e.timeStamp - a.t < FLICK + 60) { a.mode = 'done'; this.on.move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy < 0 ? 0 : 2); } else if (!a.mode && d > 9 && e.timeStamp - a.t > FLICK + 60) a.mode = 'look'; a.x = e.clientX; a.y = e.clientY; }
        });
        const up = e => {
            const s = this.stick, a = this.act;
            if (s && e.pointerId === s.id) { const dx = e.clientX - s.x0, dy = e.clientY - s.y0; this.stick = null; if (this.live && e.type === 'pointerup' && e.timeStamp - s.t < FLICK && Math.hypot(dx, dy) > 22) this.on.dodge(dx, dy); }
            if (a && e.pointerId === a.id) { this.act = null; if (this.live && e.type === 'pointerup' && !a.mode && !a.look) { const p = petal(a.x0, a.y0); if (p >= 0) this.on.move(p); else this.on.strike(); } }
        };
        el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('contextmenu', e => e.preventDefault());
        addEventListener('keydown', e => {
            if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.code === 'Escape' && !e.repeat) { this.on.pause(); return; } if (!this.live) return; const k = e.code; this.touch = false; if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) e.preventDefault(); if (e.repeat) return; this.keys.add(k);
            const m = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(k); if (m >= 0) this.on.move(m); if (k === 'KeyJ' || k === 'Enter') this.on.strike(); if (k === 'Space') this.on.dodge(); if (k === 'KeyE') this.on.win(true); if (k === 'KeyQ') this.on.cry(); if (k === 'Tab') this.on.pack();
        });
        addEventListener('keyup', e => { this.keys.delete(e.code); if (e.code === 'KeyE') this.on.win(false); }); addEventListener('blur', () => this.clear());
    }
    clear() { this.keys.clear(); this.stick = this.act = null; this.x = this.y = 0; this.on.win(false); }
    /** Once a frame: the stick, -1..1, y up. */
    read() {
        const K = this.keys, s = this.stick; let x = 0, y = 0; if (s) { const dx = s.x - s.x0, dy = s.y - s.y0, d = Math.hypot(dx, dy), k = Math.min(1, d / REACH); if (k > 0.13) { x = dx / d * (k - 0.13) / 0.87; y = -dy / d * (k - 0.13) / 0.87; } }
        else { x = (K.has('KeyD') ? 1 : 0) - (K.has('KeyA') ? 1 : 0); y = (K.has('KeyW') ? 1 : 0) - (K.has('KeyS') ? 1 : 0); const d = Math.hypot(x, y) || 1, k = this.soft || K.has('ShiftLeft') || K.has('ShiftRight') ? 0.5 : 1; x *= k / d; y *= k / d; }
        this.x = x; this.y = y; return this;
    }
}
