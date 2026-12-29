// ============================================================
// BEAT — how long a frame is for the game: the screen's own beat, not what the clock says of it
// ============================================================
//
// A browser tells the time of a frame to the nearest millisecond or so, and a frame can be told late though it is
// shown on time. Moved by those times, a steady walk goes 16, 17, 17, 16 ms: a shiver you can see. A screen shows
// pictures at an even beat, so each frame is taken to be a whole number of beats, and what that leaves over is paid
// back a little at a time: it never drifts from the real clock.
//
// Pure: no clock of its own. qa/unit.mjs plays it the times that phones give.
// ============================================================
const RATES = [30, 50, 60, 72, 75, 90, 100, 120, 144, 165, 240];

export class Beat {
    constructor() { this.last = []; this.beat = 1 / 60; this.off = 0; this.i = 0; }
    /** The clock says this frame took `t` s. → how far to move the game on. */
    take(t) {
        if (!(t > 0) || t > 0.1) { this.off = 0; return Math.max(0, t || 0); }          // it was away: nothing to keep in step with
        this.last[this.i = (this.i + 1) % 32] = t; if (this.i % 8 === 0) this._listen();
        const n = Math.round(t / this.beat), even = n * this.beat;
        if (!n || !this.sure || Math.abs(t - even) > this.beat * 0.4) return t;
        this.off += t - even; const back = this.off * 0.03; this.off -= back; return even + back;
    }
    // The beat is about the shortest frame there is lately (long ones are two or three beats), if a screen can have it.
    _listen() {
        const a = this.last.filter(Boolean).sort((x, y) => x - y); if (a.length < 8) return; const lo = a[a.length >> 2], near = a.filter(t => t < lo * 1.35 && t > lo * 0.65), t = near.reduce((s, x) => s + x, 0) / near.length;
        const r = RATES.reduce((p, q) => Math.abs(q * t - 1) < Math.abs(p * t - 1) ? q : p); this.sure = Math.abs(r * t - 1) < 0.045; if (this.sure && this.beat !== 1 / r) { this.beat = 1 / r; this.off = 0; }
    }
}
