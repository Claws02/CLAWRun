// ============================================================
// NOTICES — what you're told while playing, one thing at a time, and never in the middle of a fight
// ============================================================
//
// Everything the game has to say goes in here, and comes out in its turn: a new level, a chapter, a tip, the name of a
// place. While something is after you (`busy`), nothing does. What was up goes away at once; what comes up meanwhile
// waits until it has been quiet for a moment, if it is still worth saying by then.
//
//   { key, kind, rank, secs, keep, ...what to show }
//     key    one of these at a time: a newer one takes the older one's place
//     rank   what goes first (more is sooner) · secs: how long it's up · keep: how long it may wait before it's stale (always, if not said) · after: not before it's this old
//
// Pure: no page, no clock of its own. qa/unit.mjs plays it.
// ============================================================
export const NOTICE = { quiet: 1.1, gap: 0.45, least: 1.4, most: 6 };       // s after a fight before anything is said · between two · seen for less than this, it's said again after · how many may wait

export class Notices {
    constructor() { this.clear(); }
    clear() { this.list = []; this.now = null; this.left = 0; this.up = 0; this.rest = 0; this.was = false; }
    has(key) { return this.now?.key === key || this.list.some(n => n.key === key); }
    /** `mix(old)`: make one of the two, when one with the same key is still waiting. */
    add(n, mix = null) {
        const i = this.list.findIndex(o => o.key === n.key); if (i >= 0) { const o = this.list[i]; this.list.splice(i, 1); if (mix) n = { ...n, ...mix(o) }; }
        this.list.push({ rank: 1, secs: 3, age: 0, ...n }); this.list.sort((a, b) => b.rank - a.rank); if (this.list.length > NOTICE.most) this.list.pop();
    }
    /** What is up has been done, or read: let it go in `s` more seconds. */
    finish(s = 0.9) { this.left = Math.min(this.left, s); }
    /** → true when what is up (`now`, or null) has changed. */
    update(dt, busy) {
        const had = this.now; for (const n of this.list) n.age += dt; this.list = this.list.filter(n => !(n.age > n.keep));
        if (busy) { this.rest = NOTICE.quiet; if (had) { this.now = null; if (this.up < NOTICE.least && !(had.keep < 20)) this.list.unshift(had); } return !!had; }
        if (had) { this.up += dt; if ((this.left -= dt) > 0) return false; this.now = null; this.rest = NOTICE.gap; return true; }
        if ((this.rest -= dt) > 0 || !this.list.length || this.list[0].age < this.list[0].after) return false;          // (what matters less doesn't slip in while the first of them waits for its moment)
        this.now = this.list.shift(); this.left = this.now.secs; this.up = 0; return true;
    }
}
