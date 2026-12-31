// ============================================================
// SCREENS — title, choosing who you are, somebody speaking, your pack, the map, settings, the turning year, the end
// ============================================================
// Each is made when it opens and thrown away when it closes. Text and pictures come from the data files, so a new creature or move shows up by itself.
// ============================================================
import { el } from './Hud.js';
import { icon } from './icons.js';
import { guide } from './Guide.js';
import { TALES, tales } from '../data/tales.js';
import { wordmark } from './wordmark.js';
import { settings, set } from './settings.js';
import { sound } from '../audio/Sound.js';
import { LIST, CREATURES } from '../creatures/index.js';
import { MOVES } from '../data/moves.js';
import { ELEMENTS } from '../data/elements.js';
import { TEMPERS } from '../data/tempers.js';
import { GROWTH } from '../data/feel.js';
import { WORLD, STONES, PLACES, LAND, landOfOld, season } from '../data/lands.js';
import { QUEST } from '../data/quest.js';
import { lessons, learn, setMove } from '../sim/world.js';
import { shareIt } from './Biz.js';
import { height, water, props, rim, landAt, path } from '../sim/land.js';

const root = document.getElementById('screens'), DIR = ['up', 'right', 'down', 'left'];
const btn = (text, on, cls = '') => { const b = el('button', cls); b.type = 'button'; if (text.startsWith('<')) b.innerHTML = text; else b.textContent = text; b.addEventListener('click', () => { sound.ui(); on(b); }); return b; };
const mv = id => { const m = MOVES[id]; return `<span class="mv" style="--c:${ELEMENTS[m.el].css}">${icon(m.icon)}${m.name}</span>`; };
const elem = k => `<span class="el" style="--c:${ELEMENTS[k].css}">${icon(k)}${ELEMENTS[k].name}</span>`;
let open = null;
export const screens = {
    get now() { return open?.id || null; },
    close() { root.replaceChildren(); open = null; },
    show(id, node, { back = null } = {}) { root.replaceChildren(node); open = { id, back }; node.dataset.screen = id; const f = node.querySelector('button.go, button'); if (f && matchMedia('(pointer: fine)').matches) f.focus({ preventScroll: true }); sound.ui('open'); return node; },
    back() { if (open?.back) { sound.ui(); open.back(); return true; } return false; },

    loading() { const n = el('div', 'screen load', `${wordmark({ id: 'ld' })}<div class="bar"><i></i></div>`), i = n.querySelector('i'); i.style.transform = 'scaleX(0)'; i.style.transition = 'transform .2s'; root.replaceChildren(n); open = { id: 'loading' }; return k => { i.style.transform = `scaleX(${k})`; }; },
    oops(text, again) { const n = el('div', 'screen oops', '<h2>Something snapped</h2>'); const p = el('p'); p.textContent = text; n.append(p, btn('Start again', again, 'go')); root.replaceChildren(n); open = { id: 'oops' }; },

    title({ save, go, fresh, options, how }) {
        const n = el('div', 'screen title', `<div>${wordmark()}<p class="line">You are the creature.</p></div>`), s = el('div', 'stack'), r = el('div', 'row2');
        if (save) { s.append(btn(`Go on as ${CREATURES[save.you.kind].name}`, go, 'go')); r.append(btn('Start over', b => { if (b.dataset.sure) fresh(); else { b.dataset.sure = 1; b.textContent = 'Lose this world? Yes'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'Start over'; }, 4000); } })); } else s.append(btn('Wake up', fresh, 'go'));
        r.append(btn('How to play', how), btn('Settings', options)); s.append(r); n.append(s); this.show('title', n);
    },
    choose({ at = 0, look, pick, back }) {
        const L = LIST.filter(c => c.you); let i = at; const n = el('div', 'screen choose', '<h2>Who are you?</h2><div class="who"></div>'), w = n.lastChild;
        const draw = () => { const c = L[i]; w.innerHTML = `<h1>${c.name}</h1>${elem(c.el)}<p></p><div class="mvs">${c.moves.map(mv).join('')}</div><div class="nav"></div>`; w.querySelector('p').textContent = c.says; const nav = w.querySelector('.nav'); nav.append(btn(icon('left', 'The one before'), () => step(-1), 'arrow'), btn(`Be a ${c.name}`, () => pick(c.id), 'go'), btn(icon('right', 'The next one'), () => step(1), 'arrow')); look(c.id); };
        const step = d => { i = (i + d + L.length) % L.length; draw(); }; let x0 = null; n.addEventListener('pointerdown', e => { x0 = e.clientX; }); n.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 60) step(e.clientX < x0 ? 1 : -1); x0 = null; }); n.addEventListener('keydown', e => { if (e.code === 'ArrowLeft') step(-1); if (e.code === 'ArrowRight') step(1); });
        draw(); this.show('choose', n, { back });
    },
    /** How everything works, on its own. */
    guide({ back, save = null, keys = false }) { const n = el('div', 'screen veil'), s = el('div', 'sheet'), h = el('header', '', '<h2>How to play</h2>'); h.append(btn('Done', back, 'go')); s.append(h, guide({ save, keys })); n.append(s); this.show('guide', n, { back }); },
    /** Nan, asked: her tales so far, what to do now, how things work. */
    nan({ face, save, next, tale, how, done }) {
        const n = el('div', 'screen talk still'), b = el('div', 'says', `<span class="mug"><img src="${face}" alt=""></span><h3>Nan Puddock</h3><p></p><div class="ask"></div>`), a = b.querySelector('.ask'), up = tales(save), new_ = (save.told || 0) < up; b.querySelector('p').textContent = new_ ? 'Sit down a minute. I\'ve remembered something.' : up < TALES.length ? 'Bring me another season and I\'ll tell you some more.' : 'That\'s all of it. The next bit\'s yours.';
        if (new_) a.append(btn(`${icon('star')}Tell me: ${TALES[save.told || 0].name}`, () => tale(save.told || 0), 'go')); a.append(btn(`${icon('way')}What should I do now?`, next), btn(`${icon('swipe')}How do things work?`, how)); for (let i = Math.min(save.told || 0, up) - 1; i >= 0; i--) a.append(btn(`${icon('oak')}Again: ${TALES[i].name}`, () => tale(i))); a.append(btn('Goodbye', done)); n.append(b); this.show('nan', n, { back: done });
    },
    /** Somebody says something: `lines` one at a time, a tap to go on. */
    talk({ name, face, lines, line, done }) {
        const n = el('div', 'screen talk'), b = el('div', 'says', `<span class="mug"><img src="${face}" alt=""></span><h3></h3><p></p><div class="foot"><span class="dots">${lines.map(() => '<i></i>').join('')}</span></div>`), p = b.querySelector('p'), dots = b.querySelectorAll('.dots i'); b.querySelector('h3').textContent = name; let i = -1, at = 0;
        const go = () => { if (performance.now() - at < 220) return; at = performance.now(); if (++i >= lines.length) return done(); p.textContent = lines[i]; dots.forEach((d, k) => d.classList.toggle('on', k <= i)); next.textContent = i === lines.length - 1 ? 'Go on' : 'Next'; say(`${name}: ${lines[i]}`); line?.(i); }, next = btn('Next', () => {}, 'go'); b.querySelector('.foot').append(next); n.append(b); n.addEventListener('click', go); n.addEventListener('keydown', e => { if (e.code === 'KeyE') go(); }); this.show('talk', n, { back: done }); next.focus({ preventScroll: true }); go();
    },
    pause({ resume, pack, options, den, map, how, quit, busy }) {
        const n = el('div', 'screen veil'), s = el('div', 'sheet'), c = el('div', 'stack'); s.append(el('h2', 'big', 'Paused')); s.firstChild.style.cssText = 'font-size:46px;text-align:center'; c.classList.add('choices'); const go = btn('Go on', resume, 'go'); c.append(go, btn('Map', map), btn('Your pack', pack), btn('Guide', how), btn('Settings', options)); const d = btn('Back to the den', den); if (busy) d.hidden = true; c.append(d, btn('Leave the valley', quit)); s.append(c); n.append(s); this.show('pause', n, { back: resume });
    },

    // ---- your pack: friends, moves, the map ----------------------------------------------------------------------------------
    pack({ world, faces, done, tab = 'pack', changed, travel = null, keys = false }) {
        const save = world.save, n = el('div', 'screen veil'), s = el('div', 'sheet'), head = el('header'), tabs = el('div', 'tabs'), body = el('div'); tabs.setAttribute('role', 'tablist'); head.append(tabs, btn('Go on', done, 'go')); s.append(head, body); n.append(s); let pickFor = null, teach = null;
        const T = { pack: ['Pack', friends], moves: ['Moves', moves], map: ['Map', map], guide: ['Guide', b => b.append(guide({ save, keys }))] }, tabE = {}; for (const [k, [name]] of Object.entries(T)) { const b = tabE[k] = btn(name, () => { teach = pickFor = null; go(k); }); b.setAttribute('role', 'tab'); tabs.append(b); }
        const c2 = id => body.querySelector(`[data-move="${id}"]`)?.classList.add('fresh');
        const go = k => { tab = k; for (const q in tabE) tabE[q].setAttribute('aria-selected', q === k); body.replaceChildren(); T[k][1](body); };
        const pic = k => `<img src="${faces[k]}" alt="">`;
        function friends(b) {
            const C = el('div', 'cards'), Y = CREATURES[save.you.kind], y = el('div', 'card pcard', `${pic(Y.id)}<div><h3>You, a ${Y.name}</h3><p>Level ${save.you.level}. ${ELEMENTS[Y.el].name}.</p></div><div class="mvs">${save.you.moves.map(mv).join('')}</div>`); C.append(y); const ya = el('div', 'acts'); y.append(ya); setTimeout(() => shareIt(ya, { big: `I'm a level ${save.you.level} ${Y.name}${save.pack.length ? ` with ${save.pack.length} friend${save.pack.length === 1 ? '' : 's'}` : ''}` }));
            for (const f of save.pack) {
                const K = CREATURES[f.kind], on = save.with.includes(f.uid), les = lessons(save, f), next = GROWTH.hearts.find(h => (f.wins || 0) < h), c = el('div', 'card pcard', `${pic(f.kind)}<div><h3>${f.name ? `${f.name}, a ${K.name}` : K.name}</h3><p>Level ${f.level}. ${ELEMENTS[K.el].name}, ${TEMPERS[K.temper].name.toLowerCase()}.</p><p class="dim">${on ? 'Runs with you' : 'Resting at the den'}. ${les.length ? 'Ready to teach you.' : next ? `${next - (f.wins || 0)} more win${next - (f.wins || 0) === 1 ? '' : 's'} together and it will teach you a move.` : 'It has taught you what it knows.'}</p></div><div class="mvs">${f.moves.map(mv).join('')}</div>`), a = el('div', 'acts');
                if (les.length) a.append(btn('Learn from it', () => { teach = f; go('moves'); }, 'go')); a.append(btn(on ? 'Let it rest' : 'Bring it along', () => { if (on) save.with = save.with.filter(u => u !== f.uid); else save.with = [...save.with, f.uid].slice(-2); changed('pack'); go('pack'); })); c.append(a); C.append(c);
            }
            if (!save.pack.length) C.append(el('div', 'card', '<h3>Nobody yet</h3><p>Beat a creature, then stay and win it over. Proud ones, shy ones and playful ones each want something different.</p>')); b.append(C);
            const m = el('div', 'cards'); m.style.cssText = 'margin-top:14px;grid-template-columns:repeat(auto-fill,minmax(104px,1fr))'; for (const c of LIST.filter(c => !c.folk)) { const met = save.met[c.id] || save.old.includes(c.id) || c.id === save.you.kind, e = el('div', '', `<span class="mug"><img src="${faces[c.id]}" alt="" style="${met ? '' : 'filter:brightness(0);opacity:.6'}"></span><div style="font:600 19px Grenze,serif">${met ? c.name : 'Not met'}</div>`); e.style.textAlign = 'center'; m.append(e); } b.append(m);
        }
        function moves(b) {
            const c = el('div', 'card'), row = (id, extra) => { const m = MOVES[id], r = el('div', 'mrow', `<span class="ic" style="--c:${ELEMENTS[m.el].css}">${icon(m.icon)}</span><div><b>${m.name}</b><p></p></div><span class="dir"></span>`); r.dataset.move = id; r.querySelector('p').textContent = m.says; const x = r.lastChild; if (typeof extra === 'string') x.textContent = extra; else if (extra) x.append(extra); return r; };
            if (teach && !pickFor) { c.append(el('h3', '', `What should ${teach.name || CREATURES[teach.kind].name} teach you?`)); for (const id of lessons(save, teach)) c.append(row(id, btn('Learn', () => { pickFor = id; go('moves'); }, 'go'))); b.append(c); return; }
            if (pickFor) { c.append(el('h3', '', `Which way should ${MOVES[pickFor].name} go?`), el('p', 'dim', 'It takes the place of the move there now. You keep that one, and can change back here.')); save.you.moves.forEach((id, i) => c.append(row(id, btn(keys ? `${DIR[i][0].toUpperCase()}${DIR[i].slice(1)} arrow` : `Swipe ${DIR[i]}`, () => { const learned = pickFor; if (teach) { learn(save, teach, pickFor, i); changed('learned', pickFor); } else setMove(save, pickFor, i); teach = pickFor = null; changed('moves', learned); sound.sting('grew'); go('moves'); c2(learned); })))); b.append(c); return; }
            c.append(el('h3', '', 'What you do')); save.you.moves.forEach((id, i) => c.append(row(id, keys ? `${DIR[i][0].toUpperCase()}${DIR[i].slice(1)} arrow` : `Swipe ${DIR[i]}`))); b.append(c);
            const spare = save.you.known.filter(id => !save.you.moves.includes(id)); const k = el('div', 'card'); k.style.marginTop = '12px'; k.append(el('h3', '', spare.length ? 'What else you know' : 'Learning')); if (!spare.length) k.append(el('p', '', 'Win fights beside a friend and it will teach you one of its moves.')); for (const id of spare) k.append(row(id, btn('Use', () => { pickFor = id; go('moves'); }))); k.append(el('p', 'dim', 'Water puts out fire, fire eats air, air wears down earth, earth drinks water.')); b.append(k);
        }
        function map(b) {
            const c = el('div', 'card'), q = world.quest, C = q?.chapter, N = q?.now, G = q?.goal(), Y = world.you, here = landAt(Y.x, Y.z), known = l => l.id === 'valley' || save.old.includes(WORLD.ways.find(w => w.to_ === l.id).opens); view = view || here.id;
            c.append(el('h3', '', C ? `Chapter ${QUEST.indexOf(C) + 1}: ${C.name}` : `${season(save.season).name}, year ${season(save.season).year}`)); const say = el('p'); say.innerHTML = '<b></b> '; say.firstChild.textContent = G ? `${G.say}.` : ''; say.append(N?.note || (C ? '' : 'The old ones are up for a rematch, and the year turns each time one bows.')); c.append(say);
            const S = el('div', 'seasons'); for (const [old, name, col] of [['oldsnarl', 'Spring', '#b4d45c'], ['oldswelter', 'Summer', '#ffc23a'], ['oldmizzle', 'Autumn', '#ef9a4a'], ['oldrime', 'Winter', '#bfe4f8']]) { const e = el('span', save.old.includes(old) ? 'home' : '', `${icon('oak')}${name}${save.old.includes(old) ? ' is home' : ''}`); e.style.setProperty('--c', col); S.append(e); } c.append(S); b.append(c);
            const m = el('div', 'card'), L = el('div', 'lands'); m.style.marginTop = '12px'; for (const l of [...WORLD.lands.filter(known), null]) { const id = l ? l.id : 'all', e = btn(l ? l.name : 'All of it', () => { view = id; go('map'); }); e.setAttribute('aria-pressed', view === id); L.append(e); } m.append(L, drawMap(world, view, known, G));
            // Every stone you have woken in this land, one press away.
            const at = el('div', 'places'), list = view === 'all' ? STONES : STONES.filter(s => s.land.id === view), ok = travel && !world.fighting; if (view === 'valley' || view === 'all') at.append(btn(`${icon('oak')}Go to the den`, () => travel('den'))); for (const s of list) if (save.stones.includes(s.id)) at.append(btn(`${icon('stone')}Go to ${s.name}`, () => travel(s.id))); if (ok && at.children.length) m.append(at); m.append(el('p', 'dim', world.fighting ? 'You can\'t travel in the middle of a fight.' : list.some(s => !save.stones.includes(s.id)) ? 'Wake more stones to travel to them.' : '')); b.append(m);
        }
        let view = null;
        go(tab); this.show('pack', n, { back: done });
    },
    settings({ back, quality }) {
        const n = el('div', 'screen veil'), s = el('div', 'sheet'), h = el('header', '', '<h2>Settings</h2>'), c = el('div', 'card'); h.append(btn('Done', back, 'go')); s.append(h, c); n.append(s);
        const line = (name, ctl) => { const r = el('div', 'set'), t = el('span'); t.textContent = name; ctl.setAttribute?.('aria-label', name); r.append(t, ctl); c.append(r); };
        for (const [k, name] of [['music', 'Music'], ['sound', 'Sounds']]) { const i = el('input'); i.type = 'range'; i.min = 0; i.max = 1; i.step = 0.05; i.value = settings[k]; i.addEventListener('input', () => set(k, +i.value)); i.addEventListener('change', () => sound.ui()); line(name, i); }
        const sw = (k, name) => { const b = btn(settings[k] ? 'On' : 'Off', () => { set(k, !settings[k]); b.textContent = settings[k] ? 'On' : 'Off'; b.setAttribute('aria-checked', settings[k]); }, 'sw'); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', settings[k]); line(name, b); };
        sw('calm', 'Less movement and shaking'); sw('buzz', 'Vibration, where the device has it'); sw('leftHand', 'Swap thumbs');
        const g = el('div', 'seg'); for (const [k, name] of [['auto', 'Auto'], ['high', 'Best'], ['battery', 'Light']]) { const b = btn(name, () => { set('picture', k); quality(k); for (const q of g.children) q.setAttribute('aria-pressed', q === b); }); b.setAttribute('aria-pressed', settings.picture === k); g.append(b); } line('Picture', g); const links = el('p', 'links', '<a href="privacy.html">Privacy</a> <a href="terms.html">Terms</a>'); s.append(links); this.show('settings', n, { back });
    },
    year({ s, who, go, art = null }) { this.big('year', `${s.name} comes`, `${who} bows, and goes back to sleep the ordinary way. The year turns with it: the valley changes colour, and everything that lives anywhere comes back as strong as you are. Your friends stay.`, 'Go on', go, { big: `${who} bowed, and ${s.name.toLowerCase()} came`, line: 'Who would you be?', art }); },
    ending({ save, go, art = null }) { const t = Math.round((save.played || 0) / 60), h = Math.floor(t / 60), n = save.pack.length; this.big('ending', 'The year goes round', `You woke all four old ones and the Lull with them, and you were the smallest creature in the wood when you started. Level ${save.you.level}, ${n === 0 ? 'and all on your own' : n === 1 ? 'one friend' : `${n} friends`}, ${h ? `${h} hour${h === 1 ? '' : 's'} and ` : ''}${t % 60} minutes. The old ones would like a rematch, and there is more of the year to see.`, 'Run about in it', go, { big: `I woke all four old ones at level ${save.you.level}`, line: 'Can you wake them?', art }); },
    big(id, title, text, word, go, told) { const n = el('div', 'screen veil'), k = el('div', 'sheet'); k.style.cssText = 'text-align:center;margin:auto'; k.append(el('h2', 'big', title)); k.firstChild.style.fontSize = 'clamp(44px,9vw,76px)'; const p = el('p'); p.style.cssText = 'font-size:21px;max-width:560px;margin:0 auto'; p.textContent = text; const d = el('div', 'stack'); d.append(btn(word, go, 'go')); k.append(p, d); n.append(k); this.show(id, n); shareIt(d, told); },
};
const say = t => { document.getElementById('say').textContent = t; };

// A land from above (or all of them), painted from the same numbers the ground is made of.
const pics = new Map(), PAPER = { valley: [214, 194, 146], noon: [226, 178, 122], fen: [204, 168, 104], rime: [220, 222, 220] };
function paint(id) {
    if (pics.has(id)) return pics.get(id); const l = LAND[id], E = l ? l.edge + 6 : 0, B = l ? { x: l.x - E, z: l.z - E, w: 2 * E, h: 2 * E } : { x: -300, z: -302, w: 600, h: 404 }, W = l ? 260 : 420, H = Math.round(W * B.h / B.w), c = el('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), I = g.createImageData(W, H), k = B.w / W, st = l ? 1.5 : 2.5, X = x => (x - B.x) / k, Z = z => (z - B.z) / k;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = B.x + i * k, z = B.z + j * k, e = rim(x, z), o = (j * W + i) * 4; if (e > 3) continue; const L = landAt(x, z), P = PAPER[L.id], h = height(x, z), s = Math.max(-1, Math.min(1, (height(x - st, z - st) - h) * 0.9)), w = water(x, z) > 0.05, up = Math.floor(h / 1.6) !== Math.floor(height(x + k * 0.8, z + k * 0.8) / 1.6), t = path(x, z) < 1.7, q = (w ? [116, 158, 164] : P.map(v => (v - Math.max(-2, Math.min(9, h)) * 4) * (t ? 1.12 : 1))).map(v => v * (1 - s * 0.18) * (up && l ? 0.86 : 1)); I.data.set([...q, e > 0 ? 160 : 255], o); }
    g.putImageData(I, 0, 0); const r = l ? 1.5 : 0.9; for (const p of props) { if (!p.r || p.t === 'wake' || rim(p.x, p.z) > 0) continue; g.fillStyle = p.t === 'rock' || p.ring ? '#5d5548' : p.t === 'mesa' ? '#8a4a30' : p.t === 'shard' ? '#6f8296' : { valley: 'rgba(70,88,44,.75)', noon: 'rgba(110,104,50,.8)', fen: 'rgba(168,84,34,.75)', rime: 'rgba(62,96,92,.75)' }[landAt(p.x, p.z).id]; g.beginPath(); g.arc(X(p.x), Z(p.z), r * (p.t === 'mesa' ? 2 : p.t === 'snarl' ? 1.7 : 1), 0, 7); g.fill(); }
    const out = { c, B, W, H, l }; pics.set(id, out); return out;
}
function drawMap(world, id, known, G) {
    const P = paint(id), c = el('canvas', 'map'), M = P.l ? 1040 : 1400, N = Math.round(M * P.H / P.W); c.width = M; c.height = N; if (!P.l) c.style.maxWidth = '100%'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', P.l ? `${P.l.name}: ${P.l.places.map(p => p.name).join(', ')}` : 'All four lands, the valley in the middle'); const g = c.getContext('2d'), K = M / P.B.w, X = x => (x - P.B.x) * K, Z = z => (z - P.B.z) * K, sv = world.save, inside = p => p.x > P.B.x && p.x < P.B.x + P.B.w && p.z > P.B.z && p.z < P.B.z + P.B.h; g.imageSmoothingEnabled = true; g.drawImage(P.c, 0, 0, M, N); g.textAlign = 'center'; g.lineJoin = 'round';
    const word = (t, x, z, s, col = '#23180f') => { g.font = `800 ${s}px Grenze, serif`; const w = g.measureText(t).width / 2 + 8, X1 = Math.min(M - w, Math.max(w, X(x))), Y1 = Math.max(s, Math.min(N - 10, Z(z))); g.lineWidth = s * 0.24; g.strokeStyle = 'rgba(241,227,198,.94)'; g.strokeText(t, X1, Y1); g.fillStyle = col; g.fillText(t, X1, Y1); };
    const stone = (s, k) => { const on = sv.stones.includes(s.id), x = X(s.x), y = Z(s.z); g.beginPath(); g.moveTo(x - 11 * k, y + 15 * k); g.lineTo(x - 8 * k, y - 15 * k); g.lineTo(x, y - 21 * k); g.lineTo(x + 8 * k, y - 14 * k); g.lineTo(x + 11 * k, y + 15 * k); g.closePath(); g.lineWidth = 7 * k; g.strokeStyle = '#23180f'; g.stroke(); g.fillStyle = on ? '#ffb83a' : '#8d8a80'; g.fill(); };
    if (P.l) { for (const p of P.l.places) word(p.name, p.x, p.z + (p.id === 'hollow' ? -8 : 0) - (P.l.stones.some(s => Math.hypot(s.x - p.x, s.z - p.z) < 9) ? 11 : 0), 46); for (const s of P.l.stones) stone(s, 1.25); if (P.l.id === 'valley') word('Den', WORLD.den.x, WORLD.den.z + 4, 40, '#7a3a14'); const k = P.l.old.kind; if (!sv.old.includes(k) || world.quest?.over) word(CREATURES[k].name, P.l.ring.x, P.l.ring.z + 9, 42, '#8f2f10'); }
    else { for (const l of WORLD.lands) { if (!known(l)) { g.save(); g.fillStyle = 'rgba(150,152,146,.88)'; for (let i = 0; i < 26; i++) { const a = i * 2.4, d = Math.sqrt(i / 26) * l.edge * 0.86; g.beginPath(); g.arc(X(l.x + Math.cos(a) * d), Z(l.z + Math.sin(a) * d), 27 * K, 0, 7); g.fill(); } g.restore(); word('Asleep', l.x, l.z, 54, '#4a4c48'); } else word(l.name, l.x, l.z - 44, 58); } for (const s of STONES) if (known(s.land)) stone(s, 0.85); }
    if (G && G.x !== undefined) { const t = G.far && inside(G.far) ? G.far : G; if (inside(t)) { const x = X(t.x), y = Z(t.z), R = P.l ? 34 : 26; for (const [w, col] of [[14, '#23180f'], [7, '#ff7a2a']]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.arc(x, y, R, 0, 7); g.stroke(); } } }
    const Y = world.you; if (inside(Y)) { g.save(); g.translate(X(Y.x), Z(Y.z)); g.rotate(Math.PI - Y.face); g.scale(1.15, 1.15); g.fillStyle = '#d9552c'; g.strokeStyle = '#fff3d8'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, -25); g.lineTo(18, 19); g.lineTo(0, 9); g.lineTo(-18, 19); g.closePath(); g.stroke(); g.fill(); g.restore(); } return c;
}
void PLACES; void landOfOld;
