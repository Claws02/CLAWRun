// ============================================================
// BRAIN — how the wild, and your friends, decide
// ============================================================
//   graze    potters about its home          notice   has seen you: a proud one stands its ground, a shy one keeps away, a playful one bounces
//   fight    circles, waits its turn (FEEL.attackers at once), warns, goes          away    beaten or scared: runs home
// Friends keep beside you, go for what you go for, prefer the move that makes the most of what is on the foe, and get up again if they fall.
// ============================================================
import { MOVES } from '../data/moves.js';
import { against } from '../data/elements.js';
import { FEEL } from '../data/feel.js';
import { angle, turnTo } from './body.js';
import * as Land from './land.js';

const toward = (b, x, z, k = 1) => { const dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz) || 1; b.want.x = dx / d * k; b.want.z = dz / d * k; return d; };
const stop = b => { b.want.x = b.want.z = 0; };

export function think(b, dt) {
    const n = b.brain; n.t = (n.t || 0) + dt; n.wait = (n.wait ?? b.world.r.in(0.4, 1.4)) - dt; if (!n.mode) n.mode = b.side === 'pack' ? 'pack' : 'graze';
    if (b.side === 'pack') return friend(b, dt, n);
    if (b.kind.guardian) return guardian(b, dt, n);
    const W = b.world, Y = W.you, d = b.dist(Y), R = W.r;
    if (n.from && n.mode !== 'fight' && n.mode !== 'away') return fight(b, n, n.from);       // struck: that settles it
    // Whoever the Lull has hold of doesn't roam: it stands where it was left, and goes for anybody who comes near.
    if (b.lulled && (n.mode === 'graze' || n.mode === 'notice')) { if (Math.hypot(b.x - b.home.x, b.z - b.home.z) > 1.8) { b.look = null; toward(b, b.home.x, b.home.z, 0.7); } else { stop(b); b.look = d < 14 ? angle(Y.x - b.x, Y.z - b.z) : null; } if (Y.up && !W.trial && d < 8.5) fight(b, n, Y); return; }
    switch (n.mode) {
    case 'graze': {
        b.look = null; if (n.wait <= 0) { n.wait = R.in(1.5, 4.5); if (R.chance(0.6)) { const a = R() * 6.283, l = R.in(1, 5); n.to = { x: b.home.x + Math.cos(a) * l, z: b.home.z + Math.sin(a) * l }; } else n.to = null; }
        if (n.to && toward(b, n.to.x, n.to.z, 0.3) < 0.6) n.to = null; if (!n.to) stop(b);
        if (Y.up && !W.trial && d < 10.5 && !(n.wary > 0 && (n.wary -= dt * 0.05) > 0)) { n.mode = 'notice'; n.t = 0; n.dare = 0; b.say('notice'); } break; }
    case 'notice': {
        b.look = angle(Y.x - b.x, Y.z - b.z); if (d > 15 || !Y.up || W.trial) { n.mode = 'graze'; b.look = null; break; }
        const T = b.kind.temper;
        if (T === 'proud') { stop(b); n.dare += dt * (d < 6.5 ? 1 : -0.4); if (n.dare > 2.2 || d < 2.2 + b.r) fight(b, n, Y); }
        else if (T === 'shy') { if (d < 8) { toward(b, b.x * 2 - Y.x, b.z * 2 - Y.z, d < 5 ? 0.8 : 0.45); if (Math.hypot(b.x - b.home.x, b.z - b.home.z) > 13) { n.dare += dt; stop(b); if (n.dare > 1.2 && d < 4) fight(b, n, Y); } } else stop(b); }
        else { const a = angle(b.x - Y.x, b.z - Y.z) + 0.5 * Math.sin(b.t * 0.7); if (d > 5.5) toward(b, Y.x, Y.z, 0.7); else if (d < 3.6) toward(b, b.x + Math.sin(a), b.z + Math.cos(a), 0.6); else { b.want.x = Math.cos(a) * 0.55; b.want.z = -Math.sin(a) * 0.55; } n.dare += dt; if (n.dare > 5) fight(b, n, Y); }
        break; }
    case 'fight': battle(b, dt, n); break;
    case 'away': { b.look = null; const h = toward(b, b.home.x, b.home.z, 0.9); if (h < 2 || n.t > 6) { if (b.sent) { b.world.remove(b); return; } n.mode = 'graze'; n.from = null; n.wary = 1; b.hp = Math.max(b.hp, b.max * 0.6); } break; }
    }
}
function fight(b, n, foe) { n.mode = 'fight'; n.wait = b.world.r.in(0.5, 1.1); b.foe = foe; b.say('angry');
    for (const o of b.world.bodies) if (o !== b && !o.tame && o.kind === b.kind && o.dist(b) < 9 && o.up && o.brain.mode !== 'fight') { o.brain.mode = 'fight'; o.brain.wait = b.world.r.in(1.2, 2.4); o.foe = foe; } }

/** Which foe: the one on it, the one who hurt it last, never one who is down. */
function choose(b, n) {
    const W = b.world; let best = null, s0 = 1e9;
    for (const o of W.bodies) if (W.foes(b, o) && o.up) { const s = b.dist(o) - (o === b.foe ? 2.5 : 0) - (o === n.from ? 2 : 0) - (o.you ? 1.5 : 0); if (s < s0) { s0 = s; best = o; } }
    return best;
}
const usable = (b, m, d) => { switch (m.kind) { case 'lunge': return d < m.reach * 0.85 && d > 0.8; case 'burst': return d < m.reach * 0.75 * (b.kind.guardian ? 1.8 : 1); case 'cone': return d < m.reach * 0.8; case 'bolt': return d < m.reach * 0.85 && d > 2; case 'zone': return d < m.reach; case 'wave': return d < m.reach * 0.9; case 'leap': return d < m.reach && d > 1.6; case 'guard': return false; case 'mend': return false; } };
/** The best of its moves from here: what is strong, what makes the most of what is on the foe, not the same again. */
export function pickMove(b, foe, n) {
    const R = b.world.r, d = b.gap(foe); let best = -1, s0 = 0;
    b.moves.forEach((id, i) => { const m = MOVES[id]; if (b.breath < m.breath) return; if (m.kind === 'mend') { const hurt = b.world.bodies.filter(o => o.tame === b.tame && o.up && o.hp < o.max * 0.5 && b.dist(o) < m.reach).length; if (hurt && R.chance(0.6)) { best = i; s0 = 99; } return; } if (!usable(b, m, d)) return; let s = m.power * against(m.el, foe.el) * (0.6 + R() * 0.8); if (m.cash && foe.status[m.cash.on] > 0) s *= 2.6; if (m.sets && foe.status[m.sets.on] > 0) s *= 0.5; if (n.last === id) s *= 0.45; if (s > s0) { s0 = s; best = i; } });
    return best;
}
function battle(b, dt, n) {
    const W = b.world, R = W.r; if (!b.foe || !b.foe.up || W.trial) { b.foe = choose(b, n); if (!b.foe || W.trial) { n.mode = 'graze'; n.from = null; b.look = null; stop(b); return; } }
    const foe = b.foe, d = b.gap(foe); if (Math.hypot(b.x - b.home.x, b.z - b.home.z) > FEEL.leash && d > 6) { n.mode = 'away'; n.t = 0; n.from = null; return; } if ((n.again = (n.again ?? 2) - dt) < 0) { n.again = 2.5; b.foe = choose(b, n) || foe; }
    b.look = angle(foe.x - b.x, foe.z - b.z); if (b.act) return;
    // Something is about to land on it: a quick one gets out of the way, a hard one braces.
    if (foe.act && foe.act.phase === 'tell' && foe.act.target === b && n.saw !== foe.act) { n.saw = foe.act; const g = b.moves.findIndex(m => MOVES[m].kind === 'guard'); if (g >= 0 && d < 7 && R.chance(0.4)) { b.use(g, foe); return; } if (R.chance(0.1 + b.pace * 0.018)) { const s = R.chance(0.5) ? 1 : -1; b.dodge(Math.cos(b.look) * s, -Math.sin(b.look) * s); return; } }
    // Circle at its distance; go when it is its turn.
    n.way = n.way || (R.chance(0.5) ? 1 : -1); if (R.chance(dt * 0.35)) n.way *= -1;
    const busy = W.bodies.filter(o => o !== b && !o.tame && o.foe === foe && o.act && o.act.phase !== 'after').length < FEEL.attackers, G = b.kind.gap, out = d < G - 0.8 ? -0.75 : d > G + 1.2 ? 1 : 0, s = Math.sin(b.look), c = Math.cos(b.look), side = d < G + 3 ? 0.5 * n.way : 0;
    b.want.x = s * out + c * side; b.want.z = c * out - s * side;
    if (n.wait > 0 || !busy || foe.state === 'trial') return;
    const i = pickMove(b, foe, n);
    if (i >= 0) { n.last = b.moves[i]; b.use(i, foe); n.wait = b.kind.every * R.in(0.75, 1.3); }
    else if (d < 2) { b.strike(); n.wait = 0.8; } else { b.want.x = s; b.want.z = c; if (n.wait < -2.5) n.wait = 0.3; }
}

// ---- the ones who run with you -------------------------------------------------------------------------------------------
function friend(b, dt, n) {
    const W = b.world, Y = W.you, i = W.pack.indexOf(b), s = i ? 1 : -1, far = b.dist(Y);
    if (far > 34) { b.x = Y.x + s * 2; b.z = Y.z + 2.5; }
    if (n.call && W.t > n.call.at) { const f = n.call.foe; n.call = null; if (f.up) { let best = null, v = -1; for (const id of b.moves) { const m = MOVES[id]; if (['guard', 'mend'].includes(m.kind)) continue; const k = m.power * against(m.el, f.el) * (m.cash && f.status[m.cash.on] > 0 ? m.cash.times : 1); if (k > v) { v = k; best = id; } } const g = b.gap(f), m = MOVES[best]; if (['burst', 'cone', 'lunge'].includes(m.kind) && g > m.reach * 0.5) { const a = angle(b.x - f.x, b.z - f.z), r = f.r + b.r + Math.min(1.5, m.reach * 0.4); b.x = f.x + Math.sin(a) * r; b.z = f.z + Math.cos(a) * r; b.say('leap'); } b.act = null; b.use(-1, f, { free: true, name: best, times: FEEL.cry.times }); return; } }
    let foe = null; if (W.fighting && !W.trial) { foe = Y.foe?.up && W.foes(b, Y.foe) ? Y.foe : Y.act?.target?.up ? Y.act.target : null; if (!foe || b.dist(foe) > 18) { let m = 13; for (const o of W.foesNow || []) if (o.up && b.dist(o) < m) { m = b.dist(o); foe = o; } } }
    if (!foe) { // beside you, a little behind, each on its own side
        b.look = null; b.foe = null; const f = Y.face, x = Y.x - Math.sin(f) * 1.7 + Math.cos(f) * s * 1.7, z = Y.z - Math.cos(f) * 1.7 - Math.sin(f) * s * 1.7, d = Math.hypot(x - b.x, z - b.z);
        if (W.trial) { stop(b); if (Y.gap(b) < 2.5 && b.dist(W.trial.of) < 5) toward(b, b.x * 2 - W.trial.of.x, b.z * 2 - W.trial.of.z, 0.4); return; }
        if (d < 0.7 || (d < 2.4 && Math.hypot(Y.vx, Y.vz) < 0.4)) { stop(b); if (n.wait < 0) { n.wait = W.r.in(2, 6); n.idle = W.r() * 6.283; } } else { toward(b, x, z, Math.min(1.12, 0.25 + d * 0.32)); b.pace = Math.max(b.kind.stats.pace, Y.pace * 1.06); } return;
    }
    b.foe = foe; b.pace = b.kind.stats.pace; const d = b.gap(foe); b.look = angle(foe.x - b.x, foe.z - b.z); if (b.act) return;
    if (foe.act && foe.act.target === b && foe.act.phase === 'tell' && n.saw !== foe.act) { n.saw = foe.act; if (W.r.chance(0.4)) { b.dodge(Math.cos(b.look) * s, -Math.sin(b.look) * s); return; } }
    const G = Math.min(b.kind.gap, 4.5), out = d < G - 1 ? -0.6 : d > G + 1 ? 1 : 0, a = b.look, side = 0.45 * s; b.want.x = Math.sin(a) * out + Math.cos(a) * side; b.want.z = Math.cos(a) * out - Math.sin(a) * side;
    if (n.wait > 0) return; const m = pickMove(b, foe, n), cash = m >= 0 && MOVES[b.moves[m]].cash && foe.status[MOVES[b.moves[m]].cash.on] > 0;
    if (m >= 0) { n.last = b.moves[m]; b.use(m, foe); n.wait = b.kind.every * W.r.in(1.1, 1.8) * (cash ? 0.6 : 1); } else if (d < 1.8) { b.strike(); n.wait = 0.9; }
}

// ---- the old ones ----------------------------------------------------------------------------------------------------------
// Asleep until you step into the ring. Each tires through its phases, and does something new in each. What it does when is data, in its
// creature file: fight: { mood, acts: [phase: [[move, weight, 'near' | 'far' | '', times in a row]]], els: [phase: element] }.
function guardian(b, dt, n) {
    const W = b.world, Y = W.you, R = W.r, d = b.gap(Y), F = b.kind.fight, ring = Math.hypot(Y.x - b.home.x, Y.z - b.home.z);
    if (b.asleep) { stop(b); if (Y.up && ring < 12 && !W.trial) { b.asleep = false; n.mode = 'fight'; n.wait = 2.6; b.phase = 0; b.foe = Y; b.say('wakes'); } return; }
    if (ring > (b.ringR || 15) + 12) { if ((n.gone = (n.gone || 0) + dt) > 3) { W.settle(b); b.say('sleeps'); return; } } else n.gone = 0;
    const N = F.acts.length, ph = Math.min(N - 1, Math.floor((1 - b.hp / b.max) * N)); if (ph > (b.phase || 0)) { b.phase = ph; b.act = null; b.y = 0; n.wait = 1.6; n.more = 0; if (F.els) b.el = F.els[ph]; b.say('rages', { phase: ph }); W.say('quake', { x: b.x, z: b.z, k: 1.2 }); for (const o of W.bodies) if (W.foes(b, o) && b.gap(o) < 5) W.shove(o, b, 15); return; }
    if (!b.foe?.up || (n.again = (n.again ?? 4) - dt) < 0) { n.again = R.in(4, 7); b.foe = Y.up && R.chance(0.6) ? Y : choose(b, n); } const f = b.foe; if (!f) { stop(b); return; }
    b.look = angle(f.x - b.x, f.z - b.z); if (b.act) return; const g = b.gap(f); toward(b, f.x, f.z, g > 5 ? 0.75 : g < 1.5 ? 0.15 : 0.35); if (n.wait > 0) return;
    let best = null, s0 = 0; for (const a of F.acts[b.phase || 0]) { if (n.more > 0) break; const [id, w, when] = a; if ((when === 'near' && g > 3.6) || (when === 'far' && g < 4)) continue; const s = w * R() * (n.last === id ? 0.4 : 1); if (s > s0) { s0 = s; best = a; } }
    if (n.more > 0) { best = n.act; n.more--; } else if (best) { n.act = best; n.more = (best[3] || 1) - 1; } if (!best) { n.wait = 0.3; return; }
    b.breath = 100; if (b.use(-1, f, { free: true, name: best[0] })) { n.last = best[0]; n.wait = n.more > 0 ? 0.12 : b.kind.every * R.in(0.8, 1.2) * (1 - 0.16 * (b.phase || 0) * 3 / N); }
}
void turnTo; void Land;
