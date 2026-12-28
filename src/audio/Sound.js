// ============================================================
// SOUND — every noise in the valley, made on the spot (Web Audio, no files), and the music (Score.js)
// ============================================================
// The voice of a creature is worked out from its data (`voice: { pitch, rough, long }`) and its size, so a new one has a voice too.
// It listens to the world's events (on) and changes nothing. Starts on the first touch or key, as browsers insist.
// ============================================================
import { Score } from './Score.js';
import { TUNE_OF } from '../data/music.js';
import { MOVES } from '../data/moves.js';
import { settings, onSetting } from '../ui/settings.js';
const rnd = (a, b) => a + Math.random() * (b - a);
class Sound {
    constructor() {
        this.ctx = null; this.live = 0; this.count = {}; this.piece = 'title'; this.ear = null; this.muted = typeof location !== 'undefined' && /[?&]mute/.test(location.search); if (typeof window === 'undefined') return;
        for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => this.unlock(), { capture: true, passive: true });
        document.addEventListener('visibilitychange', () => { if (this.ctx) document.hidden ? this.ctx.suspend() : this.ctx.resume().catch(() => {}); });
        onSetting(k => { if (this.ctx && (k === 'sound' || k === 'music')) this.levels(); });
    }
    unlock() {
        if (this.ctx) { if (this.ctx.state !== 'running' && !document.hidden) this.ctx.resume().catch(() => {}); return; }
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; let c; try { c = this.ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { return; } c.resume?.();
        const master = this.master = c.createGain(), comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.release.value = 0.2; master.gain.value = this.muted ? 0 : 0.9; master.connect(comp); comp.connect(c.destination);
        this.sfx = c.createGain(); this.sfx.connect(master); this.air = c.createGain(); this.air.connect(master);
        const len = c.sampleRate * 1.7 | 0, ir = c.createBuffer(2, len, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.4; }
        this.hall = c.createConvolver(); this.hall.buffer = ir; const wet = c.createGain(); wet.gain.value = 0.3; this.hall.connect(wet); wet.connect(master);
        const n = c.sampleRate * 2, mk = () => c.createBuffer(1, n, c.sampleRate); this.white = mk(); this.brown = mk(); const w = this.white.getChannelData(0), b = this.brown.getChannelData(0); let last = 0; for (let i = 0; i < n; i++) { w[i] = Math.random() * 2 - 1; last = (last + 0.02 * w[i]) / 1.02; b[i] = last * 3.5; }
        // The wind in the leaves, always there, a little louder when you run.
        const s = c.createBufferSource(); s.buffer = this.brown; s.loop = true; this.windF = c.createBiquadFilter(); this.windF.type = 'bandpass'; this.windF.frequency.value = 420; this.windF.Q.value = 0.5; this.wind = c.createGain(); this.wind.gain.value = 0; s.connect(this.windF); this.windF.connect(this.wind); this.wind.connect(this.air); s.start();
        this.score = new Score(c, master, this.hall); this.levels(); this.score.play(this.piece);
    }
    levels() { const t = this.ctx.currentTime; this.sfx.gain.setTargetAtTime(settings.sound, t, 0.1); this.air.gain.setTargetAtTime(settings.sound, t, 0.1); this.score.volume = settings.music; }
    play(piece) { if (this.piece === piece) return; this.piece = piece; this.score?.play(piece); }
    sting(id) { this.score?.sting(id); }

    // ---- the bench: a filtered breath of noise, and a note that slides ----------------------------------------------------
    out(v, p, wet = 0.15) { const c = this.ctx, g = c.createGain(); g.gain.value = 0; let n = g; if (p && this.ear) { const dx = p.x - this.ear.x, dz = p.z - this.ear.z, d = Math.hypot(dx, dz); v *= Math.max(0, 1 - d / 42) ** 1.5; const pan = c.createStereoPanner?.(); if (pan) { pan.pan.value = Math.max(-0.8, Math.min(0.8, (dx * -Math.cos(this.yaw || 0) + dz * Math.sin(this.yaw || 0)) / 14)); g.connect(pan); n = pan; } } n.connect(this.sfx); if (wet) { const w = c.createGain(); w.gain.value = wet; n.connect(w); w.connect(this.hall); } return [g, v]; }
    env(g, v, t, a, d) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0008, t + a + d); }
    noise({ v = 0.3, at = 0, a = 0.004, d = 0.2, f = 1000, to = f, q = 0.8, type = 'bandpass', p = null, brown = false, wet }) {
        if (!this.ctx || this.live > 46) return; const c = this.ctx, t = c.currentTime + at, s = c.createBufferSource(), F = c.createBiquadFilter(), [g, vol] = this.out(v, p, wet); if (vol < 0.004) return; s.buffer = brown ? this.brown : this.white; F.type = type; F.Q.value = q; F.frequency.setValueAtTime(f, t); F.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + a + d); s.connect(F); F.connect(g); this.env(g, vol, t, a, d); s.start(t, Math.random()); s.stop(t + a + d + 0.03); this.live++; s.onended = () => { this.live--; g.disconnect(); };
    }
    note({ v = 0.2, at = 0, a = 0.005, d = 0.25, f = 300, to = f, type = 'sine', p = null, fm = 0, rate = 2, wet }) {
        if (!this.ctx || this.live > 46) return; const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), [g, vol] = this.out(v, p, wet); if (vol < 0.004) return; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + a + d); if (fm) { const m = c.createOscillator(), k = c.createGain(); m.frequency.value = f * rate; k.gain.value = f * fm; m.connect(k); k.connect(o.frequency); m.start(t); m.stop(t + a + d + 0.05); } o.connect(g); this.env(g, vol, t, a, d); o.start(t); o.stop(t + a + d + 0.05); this.live++; o.onended = () => { this.live--; g.disconnect(); };
    }
    /** A creature says something: 'call' | 'angry' | 'hurt' | 'down' | 'glad' | 'ask'. */
    voice(b, how, v = 0.3) {
        if (!this.ctx || this.live > 40) return; const V = b.kind.voice, big = b.kind.guardian ? 1 : b.size, f0 = V.pitch / Math.sqrt(big) * rnd(0.95, 1.06), c = this.ctx, t = c.currentTime, L = V.long * { call: 1.3, angry: 1.1, hurt: 0.5, down: 1.7, glad: 0.7, ask: 0.8 }[how], [g, vol] = this.out(v, b, 0.3); if (vol < 0.006) return;
        const o = c.createOscillator(), F = c.createBiquadFilter(), F2 = c.createBiquadFilter(), mix = c.createGain(); o.type = V.rough > 0.4 ? 'sawtooth' : 'triangle'; const P = o.frequency, bend = { call: [0.8, 1.35, 0.9], angry: [1.1, 0.9, 0.7], hurt: [1.5, 1.2, 0.8], down: [1.1, 0.8, 0.45], glad: [1, 1.5, 1.8], ask: [0.9, 1, 1.4] }[how]; P.setValueAtTime(f0 * bend[0], t); P.linearRampToValueAtTime(f0 * bend[1], t + L * 0.4); P.linearRampToValueAtTime(f0 * bend[2], t + L);
        const m = c.createOscillator(), mk = c.createGain(); m.type = 'square'; m.frequency.value = how === 'glad' ? 17 : 26 + V.rough * 34; mk.gain.value = f0 * (how === 'angry' ? 0.35 : 0.16) * V.rough; m.connect(mk); mk.connect(P); m.start(t); m.stop(t + L + 0.1);
        F.type = 'bandpass'; F.Q.value = 2.4; F.frequency.setValueAtTime(f0 * 2.2, t); F.frequency.linearRampToValueAtTime(f0 * (how === 'hurt' ? 5 : 4), t + L * 0.4); F.frequency.linearRampToValueAtTime(f0 * 2, t + L); F2.type = 'lowpass'; F2.frequency.value = Math.min(9000, f0 * 9); o.connect(F); F.connect(mix); const dry = c.createGain(); dry.gain.value = 0.3; o.connect(F2); F2.connect(dry); dry.connect(mix); mix.gain.value = 1.6; mix.connect(g); this.env(g, vol, t, 0.02, L); o.start(t); o.stop(t + L + 0.08); this.live++; o.onended = () => { this.live--; g.disconnect(); };
        if (V.rough > 0.3) this.noise({ v: v * 0.35 * V.rough, a: 0.02, d: L, f: f0 * 5, to: f0 * 2.4, q: 1.2, p: b });
    }
    thump(p, k = 1) { this.note({ f: 130, to: 42, d: 0.2 + 0.1 * k, v: 0.5 * k, p }); this.noise({ f: 700, to: 160, d: 0.1, v: 0.32 * k, p, type: 'lowpass' }); }
    el(el, p, k = 1) {
        if (el === 'fire') { this.noise({ f: 700, to: 260, d: 0.42 * k, a: 0.02, v: 0.42, q: 0.5, p }); for (let i = 0; i < 4; i++) this.noise({ at: rnd(0.02, 0.35), f: rnd(1800, 4200), d: 0.02, v: 0.16, q: 3, p }); }
        else if (el === 'water') { this.noise({ f: 1500, to: 420, d: 0.34 * k, a: 0.01, v: 0.32, q: 0.7, p }); for (let i = 0; i < 4; i++) { const f = rnd(420, 1100); this.note({ at: rnd(0, 0.26), f, to: f * 1.7, d: 0.05, v: 0.09, p }); } }
        else if (el === 'air') { this.noise({ f: 500, to: 2600, d: 0.26 * k, a: 0.07, v: 0.3, q: 1.6, p }); }
        else if (el === 'earth') { this.thump(p, 0.85 * k); for (let i = 0; i < 5; i++) this.noise({ at: rnd(0.02, 0.28), f: rnd(300, 1100), d: 0.04, v: 0.2, q: 2, p }); }
        else this.noise({ f: 900, to: 380, d: 0.1, v: 0.2, p });
    }
    ui(what = 'tap') { if (what === 'tap') { this.note({ f: 520, to: 340, d: 0.06, v: 0.12, type: 'triangle', wet: 0 }); this.noise({ f: 2400, d: 0.02, v: 0.07, wet: 0 }); } else if (what === 'no') this.note({ f: 190, to: 150, d: 0.12, v: 0.14, type: 'triangle', wet: 0 }); else if (what === 'open') this.noise({ f: 700, to: 2200, a: 0.05, d: 0.12, v: 0.1, wet: 0 }); }

    // ---- what happened ------------------------------------------------------------------------------------------------------
    on(e) {
        this.count[e.type] = (this.count[e.type] || 0) + 1; if (!this.ctx) return; const b = e.who, p = b ? { x: b.x, z: b.z } : e.x !== undefined ? { x: e.x, z: e.z } : null;
        switch (e.type) {
        case 'strike': this.noise({ f: 900, to: 2300, a: 0.03, d: 0.07, v: 0.13, q: 1.4, p }); break;
        case 'tell': if (!b.tame) { this.note({ f: 340, to: 620, a: 0.08, d: Math.min(0.5, e.act.tell), v: 0.07, type: 'triangle', p }); if (Math.random() < 0.7) this.voice(b, 'angry', 0.24); } else if (b.you) this.noise({ f: 300, to: 900, a: 0.06, d: 0.08, v: 0.1, p }); break;
        case 'go': { const m = MOVES[e.move]; if (e.move === 'screech') { this.note({ f: 2100, to: 1300, d: 0.35, v: 0.2, type: 'sawtooth', fm: 0.12, rate: 0.07, p }); break; } if (m.kind === 'mend') { [0, 4, 7, 12].forEach((s, i) => this.note({ at: i * 0.09, f: 523 * 2 ** (s / 12), d: 0.5, v: 0.09, p })); break; } if (m.el === 'plain') { this.noise({ f: 260, to: 1000, a: 0.05, d: 0.2, v: 0.28, p }); if (b.you && Math.random() < 0.5) this.voice(b, 'angry', 0.2); } else this.el(m.el, p, 1.1); break; }
        case 'hurt': if (e.soft) break; this.thump(p, Math.min(1.25, 0.45 + e.amount / b.max * 3)); if (e.el !== 'plain') this.el(e.el, p, 0.7); if (e.strong) this.note({ f: 660, to: 990, d: 0.09, v: 0.1, type: 'triangle', p }); if (!e.tick && Math.random() < (b.you ? 0.55 : 0.35)) this.voice(b, 'hurt', 0.22); break;
        case 'combo': [0, 7, 12].forEach((s, i) => this.note({ at: i * 0.045, f: 587 * 2 ** (s / 12), d: 0.2, v: 0.13, type: 'triangle', p })); break;
        case 'slip': if (b.you) { this.note({ f: 880, to: 1760, d: 0.24, v: 0.14 }); this.noise({ f: 3200, to: 900, a: 0.02, d: 0.3, v: 0.16 }); } break;
        case 'dodge': this.noise({ f: 420, to: 1300, a: 0.03, d: 0.13, v: 0.18, p }); break;
        case 'block': this.note({ f: 240, to: 180, d: 0.12, v: 0.25, type: 'square', p }); this.noise({ f: 1800, d: 0.06, v: 0.2, p }); break;
        case 'burst': this.el(e.move === 'stonespit' ? 'earth' : 'fire', p, 0.6); break;
        case 'zone': this.el(MOVES[e.move].el, p, 1.2); break;
        case 'quake': this.note({ f: 74, to: 32, d: 0.7, v: 0.6 * e.k, p }); this.noise({ f: 240, to: 80, d: 0.6, v: 0.5 * e.k, brown: true, p }); break;
        case 'crash': this.thump(p, 1.3); for (let i = 0; i < 6; i++) this.noise({ at: rnd(0.02, 0.35), f: rnd(400, 1500), d: 0.05, v: 0.24, q: 2, p }); break;
        case 'status': if (e.status === 'dazed') [0, 3, 0, 3].forEach((s, i) => this.note({ at: i * 0.08, f: 740 * 2 ** (s / 12), d: 0.08, v: 0.06, p })); break;
        case 'steam': this.noise({ f: 3500, to: 1200, a: 0.03, d: 0.5, v: 0.2, q: 0.6, p }); break;
        case 'mend': if (b.you) this.note({ f: rnd(700, 1100), d: 0.3, v: 0.05 }); break;
        case 'notice': this.voice(b, b.kind.temper === 'proud' ? 'call' : 'ask', 0.2); break;
        case 'angry': this.voice(b, 'angry', 0.34); break;
        case 'beaten': this.voice(b, 'down', 0.36); this.sting('won'); break;
        case 'guardian': this.voice(b, 'down', 0.6); this.sting('season'); break;
        case 'grew': if (b.you) this.sting('grew'); else this.voice(b, 'glad', 0.2); break;
        case 'trial': this.voice(b, 'ask', 0.26); break;
        case 'trialbeat': if (e.what === 'bluff') this.voice(b, 'angry', 0.44); else if (e.what === 'bow') { this.note({ f: 392, to: 392, a: 0.05, d: 0.7, v: 0.16 }); this.note({ f: 588, a: 0.05, d: 0.7, v: 0.1 }); this.voice(b, 'glad', 0.2); } else if (e.what === 'halt') { this.note({ f: 330, to: 247, d: 0.25, v: 0.15, type: 'triangle' }); this.voice(b, 'ask', 0.2); } else if (e.what === 'on') this.note({ f: 247, to: 330, d: 0.2, v: 0.1, type: 'triangle' }); else if (e.what === 'tag') { this.voice(b, 'glad', 0.36); this.note({ f: 523 * 2 ** ((e.n || 1) * 2 / 12), d: 0.2, v: 0.15, type: 'triangle' }); } break;
        case 'trialend': if (e.won) { this.sting('friend'); this.voice(b, 'glad', 0.4); } else this.voice(b, 'ask', 0.2); break;
        case 'cry': this.voice(b, 'call', 0.7); this.world?.pack.forEach((f, i) => setTimeout(() => this.voice(f, 'call', 0.45), 190 + i * 170)); break;
        case 'cryready': this.note({ f: 440, to: 660, d: 0.35, v: 0.13, type: 'triangle' }); break;
        case 'nobreath': this.noise({ f: 700, to: 300, d: 0.12, v: 0.12 }); break;
        case 'youdown': this.voice(b, 'down', 0.5); this.sting('lost'); break;
        case 'frienddown': this.voice(b, 'hurt', 0.36); break; case 'friendup': this.voice(b, 'glad', 0.24); break;
        case 'wakes': this.note({ f: 50, to: 28, a: 0.2, d: 2, v: 0.8 }); this.voice(b, 'angry', 0.9); break; case 'rages': this.voice(b, 'angry', 0.9); break;
        case 'stone': this.sting('stone'); this.noise({ f: 300, to: 1800, a: 0.4, d: 0.9, v: 0.2, q: 0.6, p }); break;
        case 'chapter': this.sting('chapter'); break; case 'lullcomes': this.note({ f: 60, to: 34, a: 0.6, d: 2.6, v: 0.7 }); this.noise({ f: 900, to: 200, a: 0.8, d: 2, v: 0.25, q: 0.4 }); break;
        case 'rested': [0, 5, 12].forEach((s, i) => this.note({ at: i * 0.1, f: 392 * 2 ** (s / 12), d: 0.5, v: 0.1 })); break;
        case 'berry': [0, 4, 7, 12, 16].forEach((s, i) => this.note({ at: i * 0.07, f: 523 * 2 ** (s / 12), d: 0.4, v: 0.12, type: 'triangle' })); break;
        case 'found': [0, 7].forEach((s, i) => this.note({ at: i * 0.09, f: 494 * 2 ** ((s + e.n * 2) / 12), d: 0.4, v: 0.13, type: 'triangle' })); break;
        case 'stepdone': [7, 12].forEach((s, i) => this.note({ at: 0.15 + i * 0.12, f: 392 * 2 ** (s / 12), d: 0.5, v: 0.12 })); break;
        case 'secondwind': this.sting('grew'); this.voice(b, 'call', 0.5); break; case 'woken': this.note({ f: 660, to: 990, d: 0.4, v: 0.08, p }); break;
        case 'wave': this.note({ f: 196, to: 147, a: 0.05, d: 0.7, v: 0.24, type: 'sawtooth' }); break; case 'answered': this.voice(b, 'call', 0.8); break;
        case 'bowed': this.sting('season'); this.noise({ f: 300, to: 3000, a: 0.8, d: 1.6, v: 0.24, q: 0.5 }); break;
        case 'travelled': this.noise({ f: 500, to: 2600, a: 0.12, d: 0.5, v: 0.24, q: 0.8 }); this.note({ f: 392, to: 784, d: 0.5, v: 0.1 }); break;
        case 'leapt': this.noise({ f: 300, to: 1500, a: 0.04, d: 0.3, v: 0.3, p }); break;
        case 'slam': this.note({ f: 90, to: 34, d: 0.5, v: 0.4 + 0.4 * e.k, p }); this.thump(p, 0.8 + 0.6 * e.k); if (b.el === 'air' || b.kind.id === 'oldrime') for (let i = 0; i < 5; i++) this.note({ at: rnd(0, 0.2), f: rnd(1600, 3600), d: 0.15, v: 0.05, p }); break;
        case 'leap': case 'land': this.thump(p, 0.35); break;
        }
    }
    /** Every frame while playing. */
    update(dt, { world = null, yaw = 0, menu = false } = {}) {
        if (!this.ctx) return; this.world = world; this.yaw = yaw;
        if (world) {
            const Y = world.you, G = world.guardian, up = G && !G.asleep && G.up; this.ear = Y; if (!menu) this.play(up ? G.kind.fight.tune || 'guardian' : TUNE_OF[world.placeNow?.id] || 'valley'); this.score.danger = up ? (G.hp < G.max * 0.5 || Y.hp < Y.max * 0.3 ? 3 : 2) : world.fighting ? (Y.hp < Y.max * 0.3 ? 3 : 2) : 0;
            const run = Math.min(1, (Y.speed || 0) / 8); { const L = world.placeNow?.land?.id, quiet = world.quest?.mood === 'lull' && L === 'valley'; this.wind.gain.setTargetAtTime(quiet ? 0.015 : (L === 'rime' ? 0.2 : L === 'noon' ? 0.05 : 0.1) + run * 0.1, this.ctx.currentTime, 0.6); this.windF.frequency.setTargetAtTime(L === 'rime' ? 760 : L === 'noon' ? 300 : 420, this.ctx.currentTime, 1); this.still = quiet; }
            // Feet, by how fast they go.
            if (!menu && Y.up && Y.speed > 1 && Y.y < 0.05 && (this.stepT = (this.stepT || 0) - dt * Y.speed) < 0) { this.stepT = 2.1 * Y.size; this.noise({ f: rnd(240, 420), to: 150, d: 0.05, v: 0.1, type: 'lowpass', wet: 0 }); }
            // Birds in the day, somewhere.
            if (!menu && !world.fighting && !this.still && (this.bird = (this.bird ?? 3) - dt) < 0) { this.bird = rnd(3, 11); const f = rnd(2100, 3600), p = { x: Y.x + rnd(-16, 16), z: Y.z + rnd(-16, 16) }; for (let i = 0; i < 2 + Math.random() * 4; i++) this.note({ at: i * rnd(0.09, 0.16), f: f * rnd(0.92, 1.1), to: f * rnd(0.8, 1.25), d: 0.07, v: 0.05, p, wet: 0.5 }); }
        } else { this.score.danger = 0; this.play('title'); this.wind.gain.setTargetAtTime(0.09, this.ctx.currentTime, 0.4); }
        this.score.update(dt);
    }
}
export const sound = new Sound();
