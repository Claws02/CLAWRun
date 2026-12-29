// ============================================================
// HUD — what you need to know while playing, and no more
// ============================================================
// Read from the world every frame; it changes nothing. Elements are made once and only touched when what they show has changed.
// ============================================================
import { icon, ICON } from './icons.js';
import { MOVES } from '../data/moves.js';
import { ELEMENTS, STATUS } from '../data/elements.js';
import { TEMPERS } from '../data/tempers.js';
import { FEEL, GROWTH, GIFTS } from '../data/feel.js';
import { lessons } from '../sim/world.js';
import { BERRIES, WORLD } from '../data/lands.js';
import { CREATURES } from '../creatures/index.js';
import { QUEST } from '../data/quest.js';
import { tales } from '../data/tales.js';
import { settings } from './settings.js';
import { Notices } from './Notices.js';

export const el = (tag, cls = '', html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };      // `html` is only ever ours: names and icons from data/
const set = (e, k, v) => { const c = e._c || (e._c = {}); if (c[k] === v) return; c[k] = v; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k === 'hide') e.hidden = v; else if (k[0] === '.') e.classList.toggle(k.slice(1), v); else if (k.startsWith('--')) e.style.setProperty(k, v); else e.style[k] = v; };
const say = document.getElementById('say'), speak = t => { say.textContent = t; };
const nm = b => b.name || b.kind.name;
const pct = v => `scaleX(${Math.max(0, Math.min(1, v)).toFixed(3)})`;

// What a new player is told, once each, when it is true. Never in a fight (Notices.js), so how to fight is said on the way to the first one.
// Two lines on a phone at most: a few words of what it is, and up to 60 letters of what to do.
const HINTS = {
    move: { i: 'thumb', b: 'Walk', act: 'push', touch: 'Press anywhere on the left, and push.', keys: 'W A S D. Hold Shift to go softly.' },
    strike: { i: 'claw', b: 'Strike', act: 'tap', touch: 'Tap on the right, in rhythm. The third hits hardest.', keys: 'Click or J, in rhythm. The third hits hardest.' },
    warn: { i: 'dodge', b: 'Dodge', act: 'flick', touch: 'When the ground lights up, flick your left thumb.', keys: 'When the ground lights up, press Space.' },
    swipe: { i: 'swipe', b: 'Your four moves', act: 'swipe', touch: 'Swipe on the right: up, right, down or left.', keys: 'The arrow keys. They cost breath, the green bar.' },
    win: { i: 'heart', b: 'It\'s beaten', touch: 'Go up to it to win it over, or leave it be.' },
    friend: { i: 'cry', b: 'You have a friend', touch: 'Fight side by side to fill the call, then press it.', keys: 'Fight side by side to fill the call, then press Q.' },
    goal: { i: 'way', b: 'Where to go', touch: 'Follow the arrow. Tap this spot for your map.', keys: 'Follow the arrow. Click this spot for your map.' },
    strong: { i: 'fire', b: 'That was strong', touch: 'Water beats fire, fire air, air earth, earth water.' },
    weak: { i: 'fire', b: 'That was weak', touch: 'Its element beats yours. Body moves are never weak.' },
    combo: { i: 'star', b: 'Those two go together', touch: 'Some moves set up others. The guide shows which.' },
    named: { i: 'stone', b: 'Somebody with a name', touch: 'Tougher than most, and worth winning over.' },
    berry: { i: 'heart', b: 'Something red in the leaves', touch: 'A heartberry. It makes you tougher for good.' },
    den: { i: 'oak', b: 'Your den', touch: 'Friends rest here. Swap them in your pack.' },
    guide: { i: 'star', b: 'There\'s a guide', touch: 'How everything works is in the menu, under Guide.' },
}, ASIDE = ['strong', 'weak', 'combo', 'named', 'berry', 'den', 'guide'];      // these can wait for another day, if there is something else to say
export const TIPS = HINTS;
export class Hud {
    constructor(root, faces, on) {
        this.root = root; this.faces = faces; this.on = on; this.notices = new Notices(); root.innerHTML = '';
        const q = (cls, html, tag = 'div') => { const e = el(tag, cls, html); root.append(e); return e; };
        this.edge = q('hurtedge'); this.foes = Array.from({ length: 6 }, () => { const e = q('foe', '<span></span><div class="bar"><b></b><i></i></div><div class="st"></div>'); e.hidden = true; return { e, name: e.children[0], bar: e.children[1].children[1], late: e.children[1].children[0], st: e.children[2] }; });
        this.nums = Array.from({ length: 18 }, () => { const e = q('num', '<span></span>'); e.hidden = true; return { e, s: e.firstChild, t: 0 }; }); this.numAt = 0;
        this.way = q('way', `${icon('way')}<span></span>`); this.wayA = this.way.firstChild; this.wayT = this.way.lastChild; this.stick = q('stick', '<i></i>'); this.knob = this.stick.firstChild;
        const corner = q('corner'), you = q('you', '<div class="face"><img alt=""><span class="lv"></span></div><div class="bars"><div class="bar" role="img" aria-label="Health"><b></b><i></i></div><div class="bar br" role="img" aria-label="Breath"><i></i></div><div class="bar xp" role="img" aria-label="Growth"><i></i></div></div>'); this.face = you.querySelector('img'); this.lv = you.querySelector('.lv'); [this.hpLate, this.hp, this.br, this.xp] = you.querySelectorAll('.bar b, .bar i');
        this.goal = q('goal', `${icon('way')}<span><b></b><small></small></span>`, 'button'); this.goalA = this.goal.firstChild; [this.goalT, this.goalM] = this.goal.querySelectorAll('b, small'); this.goal.addEventListener('click', () => on.map());
        this.pals = q('pals'); this.palE = [0, 1].map(() => { const e = el('div', 'pal', '<img alt="">'); e.hidden = true; this.pals.append(e); return e; });
        this.note = el('div', 'note'); this.note.hidden = true; corner.append(you, this.pals, this.goal, this.note);          // what you're told stands where the line about the quest stands, in its place: it never takes more of the picture
        this.menu = q('menu', icon('menu', 'Menu'), 'button'); this.menu.addEventListener('click', () => on.pause());
        this.pad = q('pad'); this.petals = [0, 1, 2, 3].map(s => { const e = el('div', 'petal'); e.dataset.s = s; e.innerHTML = `<span class="fill"></span><span class="ic"></span><span class="key">${'↑→↓←'[s]}</span>`; this.pad.append(e); return { e, fill: e.children[0], ic: e.children[1] }; }); this.hitE = el('div', 'hitmark', icon('claw')); this.pad.append(this.hitE);
        const side = q('side'); this.cry = el('button', 'round cry', icon('cry', 'Pack call') + '<span class="key" style="right:0;bottom:0">Q</span>'); this.dodge = el('button', 'round', icon('dodge', 'Dodge') + '<span class="key" style="right:-8px;bottom:0">Space</span>'); side.append(this.cry, this.dodge); this.cry.addEventListener('pointerdown', () => on.cry()); this.dodge.addEventListener('pointerdown', () => on.dodge());
        const top = q('top'); this.trial = el('div', 'trial'); top.append(this.trial); this.coach = q('coach', '<i></i><b></b>'); this.coach.hidden = true; this.ban = q('banner'); this.ban.hidden = true; this.bang = q('bang', '!'); this.bang.hidden = true; this.chap = q('chapter', '<small></small><b></b>'); this.trial.hidden = true;
        this.win = q('win'); this.winB = el('button', '', ''); this.win.append(this.winB); this.win.hidden = true; const dn = e => { e.preventDefault(); if (this.world?.talker && !this.world.near) return; set(this.winB, '.held', true); on.win(true); }, up = () => { set(this.winB, '.held', false); on.win(false); }; this.winB.addEventListener('pointerdown', dn); this.winB.addEventListener('click', () => on.talk());      /* talking waits for the finger to lift, or the lift would press what opens under it */
         for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) this.winB.addEventListener(k, up);
    }
    /** The slot whose petal is under a point, or -1. */
    petalAt(x, y) { return this.petals.findIndex(p => { const r = p.e.getBoundingClientRect(); return Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) < r.width * 0.52; }); }
    pressed(slot) { const e = slot < 0 ? this.hitE : this.petals[slot].e; e.classList.add('hit'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('hit'), 110); }
    hint(id) {
        const S = this.world.save.seen, N = this.notices, H = HINTS[id]; if (S[id] || this.world.peaceful || N.has('hint-' + id) || (ASIDE.includes(id) && (N.now?.hint || N.list.some(n => n.hint)))) return;
        N.add({ key: 'hint-' + id, kind: 'note', hint: id, rank: id === 'move' ? 1.5 : 0, secs: H.act ? 14 : 5, keep: id === 'win' ? 9 : 60, icon: H.i, head: H.b, text: this.touch ? H.touch : H.keys || H.touch, act: this.touch ? H.act : null });
    }
    /** Show the thumb doing it, where it's done. */
    coach_(act) { this.coach.hidden = !act; if (!act) return; const left = act === 'push' || act === 'flick', L = settings.leftHand, w = innerWidth, h = innerHeight, r = this.pad.getBoundingClientRect(); this.coach.className = `coach ${act}`; this.coach.style.transform = left ? `translate(${L ? w - 104 : 104}px,${h - 112}px)` : `translate(${act === 'tap' ? r.left + r.width / 2 : r.left + r.width / 2}px,${r.top + r.height / 2}px)`; }
    /** You've done what a hint asked: say so, and let it go. */
    did(id) { const N = this.notices; if (N.now?.hint !== id || N.up < 1) return; this.note.classList.add('done'); this.coach.hidden = true; N.finish(); }

    // ---- a banner, for the things worth stopping to enjoy: a new level, a friend, a move, a gift ---------------------------------------
    /** { small, head, from?, text?, stats?: [[name, amount]], icon?, face?, col?, secs?, after?, key? } */
    banner(o, mix) { this.notices.add({ key: o.key || o.head, kind: 'banner', rank: 2, secs: 2.8, ...o }, mix); }
    unroll(o) {
        const B = this.ban, sprig = '<svg class="sprig" viewBox="0 0 120 60" aria-hidden="true"><path class="stem" d="M118 34C86 40 50 38 6 22"/>' + [[96, 37, -1], [78, 38, 1], [60, 37, -1], [42, 34, 1], [24, 29, -1], [8, 23, 1]].map(([x, y, s], i) => `<path class="lf" style="--i:${i}" d="M${x} ${y}q${-10} ${s * 4} ${-13} ${s * 17}q${12} ${s * -3} ${13} ${s * -17}"/>`).join('') + '</svg>';
        B.innerHTML = `${sprig}<div class="in"><span class="pic">${o.face ? `<img src="${o.face}" alt="">` : icon(o.icon || 'star')}</span><small></small><b></b><p></p><div class="stats"></div><i class="glint"></i></div>${sprig}`; if (o.col) B.style.setProperty('--c', o.col); else B.style.removeProperty('--c');
        B.querySelector('small').textContent = o.small || ''; const h = B.querySelector('b'); h.textContent = o.head; if (o.from) { h.innerHTML = ''; h.append(o.word + ' ', Object.assign(el('span', 'roll'), { innerHTML: `<i>${+o.from}</i><i>${+o.to}</i>` })); } const p = B.querySelector('p'); p.textContent = o.text || ''; p.hidden = !o.text; const S = B.querySelector('.stats'); (o.stats || []).forEach(([n, v], i) => { const e = el('span', '', icon(v[1])); e.style.setProperty('--i', i); e.append(`${n} +${v[0]}`); S.append(e); }); S.hidden = !o.stats;
        B.hidden = false; B.classList.remove('go'); void B.offsetWidth; B.classList.add('go'); speak(`${o.small || ''} ${o.from ? `${o.word} ${o.to}` : o.head}. ${o.text || ''} ${(o.stats || []).map(([n, v]) => `${n} plus ${v[0]}`).join(', ')}`);
    }

    /** A few words for a moment: what just happened. */
    tell(head, text = '', i = 'star', secs = 3) { this.notices.add({ key: head, kind: 'note', icon: i, head, text, secs, keep: 45 }); }
    /** Put up what is to be said now (or nothing). */
    show(n) {
        this.note.hidden = this.ban.hidden = this.coach.hidden = true; set(this.chap, '.on', n?.kind === 'chapter'); set(this.root, '.noting', n?.kind === 'note'); set(this.root, '.cheering', n?.kind === 'banner'); if (!n) return;
        if (n.kind === 'banner') return this.unroll(n); if (n.kind === 'chapter') { this.chap.children[0].textContent = n.small; this.chap.children[1].textContent = n.head; return speak(`${n.small}: ${n.head}`); }
        if (n.hint) { this.world.save.seen[n.hint] = 1; this.count = 0; this.coach_(n.act); }
        this.note.className = n.text ? 'note' : 'note one'; this.note.innerHTML = icon(n.icon); const d = el('div'), b = el('b'); b.textContent = n.head; d.append(b, n.text || ''); this.note.append(d); this.note.hidden = false; speak(`${n.head}. ${n.text || ''}`);
    }
    number(p, text, cls) { const n = this.nums[this.numAt = (this.numAt + 1) % this.nums.length]; n.p = p; n.t = 0.85; n.e.hidden = true; n.e.className = `num ${cls}`; n.s.textContent = text; n.s.style.animation = 'none'; void n.s.offsetWidth; n.s.style.animation = ''; n.dx = (Math.random() - 0.5) * 34; }
    enter(world) { this.world = world; this.hush(); this.goalWait = 0; this.now = null; this.goalNote = ''; this.calm = 9; this.easy = 0; this.hurt = 0; this.moved = 0; this.root.hidden = false; }
    /** Say nothing, and forget what there was to say. */
    hush() { this.notices.clear(); this.bang.hidden = true; this.show(null); }

    on_(e, stage) {
        const W = this.world, b = e.who, S = W.save.seen;
        switch (e.type) {
        case 'strike': if (b.you && ++this.count >= 3) this.did('strike'); break; case 'go': if (b.you) this.did('swipe'); break; case 'dodge': if (b.you) this.did('warn'); break;
        case 'combo': if (e.by?.tame) this.hint('combo'); break;
        case 'hurt': { if (e.soft && !b.you) break; if (e.from?.you && !e.strike && !b.you) { if (e.strong) this.hint('strong'); else if (e.weak) this.hint('weak'); } const big = b.kind.guardian, at = stage.at(b, big ? 0.9 : 1.15); this.number(at, String(Math.max(1, Math.round(e.amount))), b.you ? 'you_' : e.combo || e.edge ? 'good' : e.weak ? 'weak' : ''); if (e.combo) this.number({ ...at, y: at.y + 0.6 }, e.combo.says, 'good'); if (b.you) this.hurt = Math.min(0.8, this.hurt + 0.25 + e.amount / b.max * 1.5); break; }
        case 'mend': if (b.you || b.side === 'pack') this.number(stage.at(b, 1.1), '+' + Math.round(e.amount), 'heal'); break;
        case 'slip': if (b.you) { this.number(stage.at(b, 1.3), 'Slipped it!', 'good'); S.warn = 1; } break;
        case 'broken': this.number(stage.at(b, 1.3), 'Stopped it', 'good'); break;
        case 'place': this.notices.add({ key: 'place', kind: 'note', rank: 0, secs: 1.8, keep: 4, icon: 'map', head: e.place.name }); break;
        case 'chapter': this.notices.add({ key: 'chapter', kind: 'chapter', rank: 3, secs: 2.8, small: `Chapter ${QUEST.indexOf(e.chapter) + 1}`, head: e.chapter.name }); break;
        case 'quest': this.goalWait = 0; if (e.fresh) { this.goal.classList.remove('new'); void this.goal.offsetWidth; this.goal.classList.add('new'); this.goalNote = e.step.note || ''; this.goalNoteT = 9; } break;
        case 'stone': this.tell('The stone is awake', 'You\'ll wake here if you fall.', 'stone'); break;
        case 'rested': this.number(stage.at(W.you, 1.4), 'Mended', 'heal'); break;
        case 'berry': this.tell('A heartberry', `You're tougher for good. ${e.n} of ${BERRIES.length} found.`, 'heart'); break;
        case 'secondwind': this.number(stage.at(b, 1.4), 'Second wind!', 'good'); break;
        case 'woken': this.number(stage.at(b, 1.5), 'Awake', 'heal'); break;
        case 'found': case 'wave': this.number(stage.at(W.you, 1.5), `${e.n} of ${e.of}`, 'good'); break;
        case 'bowed': if (e.gift) this.banner({ small: `${CREATURES[e.kind].name} leaves you`, head: e.gift.name, text: e.gift.says, icon: e.gift.icon, secs: 4 }); break;
        case 'lullcomes': this.tell('The Lull is on the Downs', 'Go when you\'re ready.', 'air', 4); break;
        case 'travelled': break;
        case 'beaten': this.hint('win'); this.xp.parentNode.classList.remove('gain'); void this.xp.offsetWidth; this.xp.parentNode.classList.add('gain'); break;
        case 'grew': { const g = e.gain, gains = q => ({ gain: q, stats: [['Health', [q.heart, 'heart']], ['Strength', [`${q.might}%`, 'claw']], ['Hide', [`${q.hide}%`, 'stone']]] }); if (!e.you || W.fighting) this.number(stage.at(b, 1.5), `Level ${e.level}!`, 'heal');
            if (e.you) this.banner({ key: 'level', after: 0.75, small: 'You\'ve grown', word: 'Level', from: e.level - e.up, to: e.level, head: `Level ${e.level}`, face: this.faces[b.kind.id], ...gains(g) }, old => ({ from: old.from, ...gains({ heart: old.gain.heart + g.heart, might: old.gain.might + g.might, hide: old.gain.hide + g.hide }) })); break; }
        case 'teaches': this.tell(`${nm(b)} can teach you a move`, 'Open your pack to see which.', 'heart', 4); break;
        case 'cryready': if (!S.friend2) { S.friend2 = 1; this.tell('Your pack is ready', this.touch ? 'In a fight, press the call: they all go at once.' : 'In a fight, press Q: they all go at once.', 'cry', 4); } break;
        case 'trialend': if (e.won) { this.banner({ small: e.room ? 'Runs with you now' : 'Will wait at your den', head: nm(b), face: this.faces[b.kind.id], text: e.room ? TEMPERS[b.kind.temper].done : 'Two can run with you. Swap them in your pack.', col: ELEMENTS[b.kind.el].css }); this.afterFriend = true; break; } this.tell(e.why === 'left' ? 'You let it go' : e.why, e.why === 'left' ? '' : 'It went home. You can always try again.', 'way', 2.6); break;
        case 'season': this.hush(); break;
        case 'frienddown': this.number(stage.at(b, 1.4), 'Winded', 'weak'); break; case 'home': this.tell(e.at === 'den' ? 'You\'re back in the den' : 'You wake by the stone', 'Nothing is lost.', 'heart', 2.6); break;
        }
    }
    update(dt, stage, input) {
        const W = this.world, Y = W.you, T = W.trial, S = W.save.seen; this.touch = input.touch; set(this.root, '.keys', !input.touch); set(this.root, '.left', settings.leftHand);
        const h = Math.max(0, Y.hp / Y.max); set(this.hp, 'transform', pct(h)); set(this.hpLate, 'transform', pct(h)); set(this.br, 'transform', pct(Y.breath / 100)); set(this.xp, 'transform', pct((W.save.you.xp || 0) / GROWTH.next(Y.level))); set(this.lv, 'text', String(Y.level)); if (this.face._src !== this.faces[Y.kind.id]) this.face.src = this.face._src = this.faces[Y.kind.id];
        const P = W.pack; this.palE.forEach((e, i) => { const f = P[i]; set(e, 'hide', !f); if (!f) return; const img = e.firstChild; if (img._k !== f.kind.id) { img._k = f.kind.id; img.src = this.faces[f.kind.id]; img.alt = f.kind.name; } set(e, '--hp', (f.hp / f.max).toFixed(2)); set(e, '.down', !f.up); const r = W.save.pack.find(p => p.uid === f.uid); set(e, '.can', !!r && lessons(W.save, r).length > 0); });
        this.petals.forEach((p, s) => { const id = Y.moves[s], m = MOVES[id]; if (p.id !== id) { p.id = id; p.ic.innerHTML = `<svg class="i" viewBox="0 0 24 24" role="img" aria-label="${m.name}"><path d="${m.icon}"/></svg>`; p.e.style.setProperty('--c', ELEMENTS[m.el].css); } set(p.fill, 'transform', `scaleY(${Math.min(1, Y.breath / m.breath).toFixed(2)})`); set(p.e, '.short', Y.breath < m.breath); });
        set(this.pad, 'hide', !!T); set(this.dodge, 'hide', !!T && T.how !== 'playful'); const cr = (W.save.cry || 0) / FEEL.cry.full; set(this.cry, 'hide', !P.length || !!T); set(this.cry, '--k', cr.toFixed(2)); set(this.cry, '.full', cr >= 1);
        // The stick: where your thumb is, or where it could go.
        const s = input.stick; set(this.stick, 'hide', !input.touch || (!s && S.move > 0 && this.notices.now?.hint !== 'move')); if (input.touch) { const L = settings.leftHand ? innerWidth - 104 : 104; set(this.stick, '.rest', !s); set(this.stick, 'transform', s ? `translate(${s.x0}px,${s.y0}px)` : `translate(${L}px,${innerHeight - 112}px)`); set(this.knob, 'transform', s ? `translate(${(input.x * 46).toFixed(0)}px,${(-input.y * 46).toFixed(0)}px)` : 'none'); }
        if (!this.coach.hidden && s && /push|flick/.test(this.coach.className)) this.coach.hidden = true;          // your own thumb is there now
        // Who you are up against.
        const near = W.bodies.filter(b => !b.tame && b.state !== 'gone' && !b.asleep && (W.foesNow?.includes(b) || (b.state === 'winded' && Y.dist(b) < 12) || (b.up && Y.dist(b) < 9))).slice(0, 6);
        this.foes.forEach((f, i) => { const b = near[i], big = b?.kind.guardian, p = b && !T && (big ? { x: innerWidth / 2, y: innerHeight > innerWidth && innerWidth <= 560 ? 132 : 2 } : stage.screen(stage.at(b, 1.35))); set(f.e, 'hide', !p); if (!p) return; if (f.who !== b || f.el !== b.el) { f.who = b; f.name.innerHTML = `<em style="--c:${ELEMENTS[b.el].css}">${icon(b.el, ELEMENTS[b.el].name)}</em>`; f.name.append(big ? b.kind.name : `${nm(b)} ${b.level}`); f.el = b.el; set(f.e, '.boss', !!big); }
            const x = Math.max(60, Math.min(innerWidth - 60, p.x)); f.e.style.transform = `translate(${x.toFixed(1)}px,${big ? `calc(var(--t) + ${p.y}px)` : `${(p.y - 30).toFixed(1)}px`})`; const k = Math.max(0, b.hp / b.max); set(f.bar, 'transform', pct(k)); set(f.late, 'transform', pct(k)); set(f.st, 'html', b.state === 'winded' ? '<span style="--c:#f1e3c6">Winded</span>' : Object.keys(STATUS).filter(q => b.status[q] > 0).map(q => `<span style="--c:${STATUS[q].css}">${STATUS[q].name}</span>`).join('')); });
        for (const n of this.nums) { if (n.t <= 0) continue; n.t -= dt; if (n.t <= 0) { n.e.hidden = true; continue; } const p = stage.screen(n.p); n.e.hidden = !p; if (p) n.e.style.transform = `translate(${(p.x + n.dx).toFixed(1)}px,${p.y.toFixed(1)}px)`; }
        this.hurt = Math.max(0, this.hurt - dt * 1.6); const low = h < 0.28 && Y.up ? 0.3 + (settings.calm ? 0 : 0.12 * Math.sin(W.t * 4)) : 0; set(this.edge, 'opacity', Math.max(this.hurt, low).toFixed(2));
        // Won over, or could be.
        const N = T ? null : W.near; const who = N || T || ['chapter'].includes(this.notices.now?.kind) || this.notices.now?.hint === 'move' ? null : W.talker, showWin = !!N || !!who || (T && T.how === 'proud'); set(this.win, 'hide', !showWin); set(this.win, '.low', !!T); if (who) set(this.winB, 'html', `${who === 'nan' ? 'Talk to Nan' : 'Say hello'}${this.touch ? '' : ' (E)'}<small>${who === 'nan' ? 'Tales, and how things work' : 'She\'s home'}</small>`); else if (showWin) { const o = N || T.of, K = TEMPERS[o.kind.temper], key = this.touch ? '' : 'E'; set(this.winB, 'html', T ? (T.pose === 'bow' ? 'Let go!' : `Hold${key ? ' ' + key : ''}`) : `Win over ${nm(o)}${key ? ` (${key})` : ''}<small>${K.name}: ${K.how.toLowerCase()}</small>`); }
        this.trialBox(T); set(this.trial, 'hide', !T); set(this.trial, '.brief', !!T && T.t > 4); set(this.root, '.boss', !!W.foesNow?.some(b => b.kind.guardian) && !T);
        // What you're after, and which way it is.
        const boss = !!W.foesNow?.some(b => b.kind.guardian); if ((this.goalWait -= dt) <= 0 || !this.now) { this.goalWait = 0.15; this.now = W.quest?.goal() || null; } const G = this.now, d = G && G.x !== undefined ? Math.hypot(G.x - Y.x, G.z - Y.z) : 0, seek = d > 9 && !W.fighting && !T; set(this.goal, 'hide', !G || !!T || boss || this.notices.now?.kind === 'note'); set(this.root, '.busy', this.calm < 0.8);
        if (G) { set(this.goalT, 'text', G.say); const hint = this.goalNote && this.goalNoteT > 0; if (hint && this.calm > 0.8 && !this.goal.hidden) this.goalNoteT -= dt; set(this.goalM, 'text', hint ? this.goalNote : [G.more, d > 9 ? `${Math.round(d)} m` : ''].filter(Boolean).join(' · ')); set(this.goalM, 'hide', !this.goalM.textContent); const a = Math.atan2(G.x - Y.x, G.z - Y.z), rel = Math.atan2(Math.sin(stage.cam.yaw - a), Math.cos(stage.cam.yaw - a)); set(this.goalA, 'transform', d > 2 ? `rotate(${rel.toFixed(2)}rad)` : ''); set(this.goalA, 'opacity', d > 2 ? '1' : '.4');
            if (seek) { const p = stage.screen({ x: G.x, y: stage.ground_(G.x, G.z) + 2.4, z: G.z }), cx = innerWidth / 2, cy = innerHeight / 2, tall = innerHeight > innerWidth, up = tall ? 206 : 96, on = p && p.x > 40 && p.x < innerWidth - 40 && p.y > up && p.y < innerHeight * 0.62; const X = on ? p.x : cx + Math.sin(rel) * cx * 0.66, Y1 = on ? p.y : Math.max(up, cy - Math.cos(rel) * cy * 0.46); this.way.style.transform = `translate(${X.toFixed(0)}px,${Y1.toFixed(0)}px)`; set(this.wayA, 'transform', `rotate(${on ? 3.1416 : rel.toFixed(2)}rad)`); set(this.wayT, 'text', `${Math.round(d)} m`); } }
        set(this.way, 'hide', !G || !seek);
        // What there is to say, one thing at a time, and nothing while somebody is after you.
        const busy = W.fighting || !!T, Q = this.notices; this.calm = W.fighting ? 0 : this.calm + dt; if (Q.update(dt, busy)) this.show(Q.now); this.easy = busy || Q.now || Q.list.length ? 0 : this.easy + dt;
        // A gate that is still shut says why.
        if ((this.gateT = (this.gateT || 0) - dt) < 0 && !W.fighting && !T) { this.gateT = 0.5; const w = WORLD.ways.find(w => !W.save.old.includes(w.opens) && Math.hypot(w.gate.x - Y.x, w.gate.z - Y.z) < 9); if (w) { this.gateT = 14; this.tell('The thorns won\'t move', `Not while ${CREATURES[w.opens].name} is asleep.`, 'way'); } }
        // Nan has something new to tell.
        { const n = W.nan, fresh = (W.save.told || 0) < tales(W.save), dn = Math.hypot(n.x - Y.x, n.z - Y.z), p = fresh && dn < 40 && !W.fighting && !T ? stage.screen(stage.at(n, 1.35)) : null; set(this.bang, 'hide', !p); if (p) this.bang.style.transform = `translate(${p.x.toFixed(0)}px,${p.y.toFixed(0)}px)`; if (fresh && dn < 16 && this.nanSaid !== W.save.told && !W.fighting && !T && W.t > 20) { this.nanSaid = W.save.told; this.tell('Nan has a tale for you', 'Go up to her and press Talk.', 'oak', 3.5); } }
        if ((this.lookT = (this.lookT || 0) - dt) < 0 && !W.fighting && !T) { this.lookT = 0.6; if (W.nearBerry) this.hint('berry'); else if (W.bodies.some(b => b.guards && b.lulled && b.dist(Y) < 15)) this.hint('named'); else if (W.resters?.some(b => b !== W.mum && b.dist(Y) < 9)) this.hint('den'); else if (S.swipe && S.win && S.goal && S.friend) this.hint('guide'); }
        // First steps.
        this.moved += (Y.speed || 0) * dt; if (this.moved > 9) this.did('move'); if (!S.move) this.hint('move'); else if (!busy) { if (this.afterFriend) { this.afterFriend = false; this.hint('friend'); } else if (this.moved > 9 && this.easy > 0.8) this.hint(['strike', 'warn', 'swipe', 'goal'].find(k => !S[k]) || 'goal'); }
    }
    trialBox(T) {
        if (!T) { this.tr = null; return; }
        if (this.tr !== T) { this.tr = T; const K = T.T; this.trial.innerHTML = `<h3>${icon(K.icon)} ${K.how}</h3><p>${K.teach}</p><div class="row"></div><div class="beatword"></div>`; const row = this.trial.querySelector('.row'); row.innerHTML = T.how === 'shy' ? '<span>With you</span><div class="meter"><i></i></div><span>Afraid</span><div class="meter fear"><i></i></div>' : T.how === 'playful' ? '<span>Tagged</span><div class="meter"><i></i></div><span>Bored</span><div class="meter fear"><i></i></div>' : '<span>Trust</span><div class="meter"><i></i></div>'; this.trM = this.trial.querySelectorAll('.meter i'); this.trW = this.trial.querySelector('.beatword'); speak(`${K.how}. ${K.teach}`); }
        set(this.trM[0], 'transform', pct(T.k)); if (this.trM[1]) set(this.trM[1], 'transform', pct(T.how === 'shy' ? T.fear : 1 - T.left / T.T.secs));
        const w = T.how === 'proud' ? (!T.held ? (this.touch ? 'Hold the button' : 'Hold E') : T.pose === 'bluff' ? 'Hold!' : T.pose === 'bow' ? 'Let go!' : '') : T.how === 'shy' ? (T.pose === 'halt' ? 'Stand still' : T.fear > 0.45 ? 'Slower' : 'Walk away softly') : T.pose === 'run' ? 'Catch it' : `${T.tags} of ${T.T.tags}`;
        set(this.trW, 'text', w); set(this.trW, '.stop', w === 'Hold!' || w === 'Stand still' || w === 'Slower'); set(this.trW, '.yes', w === 'Let go!');
    }
}
void ICON; void GIFTS;
