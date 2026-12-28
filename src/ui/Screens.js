// ============================================================
// SCREENS — title, choosing who you are, your pack, the map, settings, the turning year
// ============================================================
// Each is made when it opens and thrown away when it closes. Text and pictures come from the data files, so a new creature or move shows up by itself.
// ============================================================
import { el } from './Hud.js';
import { icon } from './icons.js';
import { wordmark } from './wordmark.js';
import { settings, set } from './settings.js';
import { sound } from '../audio/Sound.js';
import { LIST, CREATURES } from '../creatures/index.js';
import { MOVES } from '../data/moves.js';
import { ELEMENTS } from '../data/elements.js';
import { TEMPERS } from '../data/tempers.js';
import { GROWTH } from '../data/feel.js';
import { VALLEY, season } from '../data/valley.js';
import { lessons, learn, setMove } from '../sim/world.js';
import { height, water, props } from '../sim/land.js';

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

    title({ save, go, fresh, options }) {
        const n = el('div', 'screen title', `<div>${wordmark()}<p class="line">You are the creature.</p></div>`), s = el('div', 'stack'), r = el('div', 'row2');
        if (save) { s.append(btn(`Go on as ${CREATURES[save.you.kind].name}`, go, 'go')); r.append(btn('Start over', b => { if (b.dataset.sure) fresh(); else { b.dataset.sure = 1; b.textContent = 'Lose this world? Yes'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'Start over'; }, 4000); } })); } else s.append(btn('Wake up', fresh, 'go'));
        r.append(btn('Settings', options)); s.append(r); n.append(s); this.show('title', n);
    },
    choose({ at = 0, look, pick, back }) {
        const L = LIST.filter(c => c.you); let i = at; const n = el('div', 'screen choose', '<h2>Who are you?</h2><div class="who"></div>'), w = n.lastChild;
        const draw = () => { const c = L[i]; w.innerHTML = `<h1>${c.name}</h1>${elem(c.el)}<p></p><div class="mvs">${c.moves.map(mv).join('')}</div><div class="nav"></div>`; w.querySelector('p').textContent = c.says; const nav = w.querySelector('.nav'); nav.append(btn(icon('left', 'The one before'), () => step(-1), 'arrow'), btn(`Be a ${c.name}`, () => pick(c.id), 'go'), btn(icon('right', 'The next one'), () => step(1), 'arrow')); look(c.id); };
        const step = d => { i = (i + d + L.length) % L.length; draw(); }; let x0 = null; n.addEventListener('pointerdown', e => { x0 = e.clientX; }); n.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 60) step(e.clientX < x0 ? 1 : -1); x0 = null; }); n.addEventListener('keydown', e => { if (e.code === 'ArrowLeft') step(-1); if (e.code === 'ArrowRight') step(1); });
        draw(); this.show('choose', n, { back });
    },
    pause({ resume, pack, options, den, quit, busy }) {
        const n = el('div', 'screen veil'), s = el('div', 'sheet'), c = el('div', 'stack'); s.append(el('h2', 'big', 'Paused')); s.firstChild.style.cssText = 'font-size:46px;text-align:center'; c.style.flexDirection = 'column'; const go = btn('Go on', resume, 'go'); c.append(go, btn('Your pack', pack), btn('Settings', options)); const d = btn('Back to the den', den); if (busy) d.hidden = true; c.append(d, btn('Leave the valley', quit)); s.append(c); n.append(s); this.show('pause', n, { back: resume });
    },

    // ---- your pack: friends, moves, the map ----------------------------------------------------------------------------------
    pack({ world, faces, done, tab = 'pack', changed, keys = false }) {
        const save = world.save, n = el('div', 'screen veil'), s = el('div', 'sheet'), head = el('header'), tabs = el('div', 'tabs'), body = el('div'); tabs.setAttribute('role', 'tablist'); head.append(tabs, btn('Go on', done, 'go')); s.append(head, body); n.append(s); let pickFor = null, teach = null;
        const T = { pack: ['Pack', friends], moves: ['Moves', moves], map: ['Valley', map] }, tabE = {}; for (const [k, [name]] of Object.entries(T)) { const b = tabE[k] = btn(name, () => { teach = pickFor = null; go(k); }); b.setAttribute('role', 'tab'); tabs.append(b); }
        const go = k => { tab = k; for (const q in tabE) tabE[q].setAttribute('aria-selected', q === k); body.replaceChildren(); T[k][1](body); };
        const pic = k => `<img src="${faces[k]}" alt="">`;
        function friends(b) {
            const C = el('div', 'cards'), Y = CREATURES[save.you.kind], y = el('div', 'card pcard', `${pic(Y.id)}<div><h3>You, a ${Y.name}</h3><p>Level ${save.you.level}. ${ELEMENTS[Y.el].name}.</p></div><div class="mvs">${save.you.moves.map(mv).join('')}</div>`); C.append(y);
            for (const f of save.pack) {
                const K = CREATURES[f.kind], on = save.with.includes(f.uid), les = lessons(save, f), next = GROWTH.hearts.find(h => (f.wins || 0) < h), c = el('div', 'card pcard', `${pic(f.kind)}<div><h3>${K.name}</h3><p>Level ${f.level}. ${ELEMENTS[K.el].name}, ${TEMPERS[K.temper].name.toLowerCase()}.</p><p class="dim">${on ? 'Runs with you' : 'Resting at the den'}. ${les.length ? 'Ready to teach you.' : next ? `${next - (f.wins || 0)} more win${next - (f.wins || 0) === 1 ? '' : 's'} together and it will teach you a move.` : 'It has taught you what it knows.'}</p></div><div class="mvs">${f.moves.map(mv).join('')}</div>`), a = el('div', 'acts');
                if (les.length) a.append(btn('Learn from it', () => { teach = f; go('moves'); }, 'go')); a.append(btn(on ? 'Let it rest' : 'Bring it along', () => { if (on) save.with = save.with.filter(u => u !== f.uid); else save.with = [...save.with, f.uid].slice(-2); changed('pack'); go('pack'); })); c.append(a); C.append(c);
            }
            if (!save.pack.length) C.append(el('div', 'card', '<h3>Nobody yet</h3><p>Beat a creature, then stay and win it over. Proud ones, shy ones and playful ones each want something different.</p>')); b.append(C);
            const m = el('div', 'cards'); m.style.cssText = 'margin-top:14px;grid-template-columns:repeat(auto-fill,minmax(104px,1fr))'; for (const c of LIST) { const met = save.met[c.id] || c.id === save.you.kind, e = el('div', '', `<span class="mug"><img src="${faces[c.id]}" alt="" style="${met ? '' : 'filter:brightness(0);opacity:.6'}"></span><div style="font:600 19px Grenze,serif">${met ? c.name : 'Not met'}</div>`); e.style.textAlign = 'center'; m.append(e); } b.append(m);
        }
        function moves(b) {
            const c = el('div', 'card'), row = (id, extra) => { const m = MOVES[id], r = el('div', 'mrow', `<span class="ic" style="--c:${ELEMENTS[m.el].css}">${icon(m.icon)}</span><div><b>${m.name}</b><p></p></div><span class="dir"></span>`); r.querySelector('p').textContent = m.says; const x = r.lastChild; if (typeof extra === 'string') x.textContent = extra; else if (extra) x.append(extra); return r; };
            if (teach && !pickFor) { c.append(el('h3', '', `What should ${CREATURES[teach.kind].name} teach you?`)); for (const id of lessons(save, teach)) c.append(row(id, btn('Learn', () => { pickFor = id; go('moves'); }, 'go'))); b.append(c); return; }
            if (pickFor) { c.append(el('h3', '', `Which way should ${MOVES[pickFor].name} go?`), el('p', 'dim', 'It takes the place of the move there now. You keep that one, and can change back here.')); save.you.moves.forEach((id, i) => c.append(row(id, btn(keys ? `${DIR[i][0].toUpperCase()}${DIR[i].slice(1)} arrow` : `Swipe ${DIR[i]}`, () => { if (teach) learn(save, teach, pickFor, i); else setMove(save, pickFor, i); teach = pickFor = null; changed('moves'); sound.sting('grew'); go('moves'); })))); b.append(c); return; }
            c.append(el('h3', '', 'What you do')); save.you.moves.forEach((id, i) => c.append(row(id, keys ? `${DIR[i][0].toUpperCase()}${DIR[i].slice(1)} arrow` : `Swipe ${DIR[i]}`))); b.append(c);
            const spare = save.you.known.filter(id => !save.you.moves.includes(id)); const k = el('div', 'card'); k.style.marginTop = '12px'; k.append(el('h3', '', spare.length ? 'What else you know' : 'Learning')); if (!spare.length) k.append(el('p', '', 'Win fights beside a friend and it will teach you one of its moves.')); for (const id of spare) k.append(row(id, btn('Use', () => { pickFor = id; go('moves'); }))); k.append(el('p', 'dim', 'Water puts out fire, fire eats air, air wears down earth, earth drinks water.')); b.append(k);
        }
        function map(b) { const c = el('div', 'card'); const S = season(save.season); c.append(el('h3', '', `${S.name}, year ${S.year}`), drawMap(world)); b.append(c); }
        go(tab); this.show('pack', n, { back: done });
    },
    settings({ back, quality }) {
        const n = el('div', 'screen veil'), s = el('div', 'sheet'), h = el('header', '', '<h2>Settings</h2>'), c = el('div', 'card'); h.append(btn('Done', back, 'go')); s.append(h, c); n.append(s);
        const line = (name, ctl) => { const r = el('div', 'set'), t = el('span'); t.textContent = name; ctl.setAttribute?.('aria-label', name); r.append(t, ctl); c.append(r); };
        for (const [k, name] of [['music', 'Music'], ['sound', 'Sounds']]) { const i = el('input'); i.type = 'range'; i.min = 0; i.max = 1; i.step = 0.05; i.value = settings[k]; i.addEventListener('input', () => set(k, +i.value)); i.addEventListener('change', () => sound.ui()); line(name, i); }
        const sw = (k, name) => { const b = btn(settings[k] ? 'On' : 'Off', () => { set(k, !settings[k]); b.textContent = settings[k] ? 'On' : 'Off'; b.setAttribute('aria-checked', settings[k]); }, 'sw'); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', settings[k]); line(name, b); };
        sw('calm', 'Less movement and shaking'); sw('buzz', 'Vibration, where the device has it'); sw('leftHand', 'Swap thumbs');
        const g = el('div', 'seg'); for (const [k, name] of [['auto', 'Auto'], ['high', 'Best'], ['battery', 'Light']]) { const b = btn(name, () => { set('picture', k); quality(k); for (const q of g.children) q.setAttribute('aria-pressed', q === b); }); b.setAttribute('aria-pressed', settings.picture === k); g.append(b); } line('Picture', g); this.show('settings', n, { back });
    },
    year({ s, go }) { const n = el('div', 'screen veil'), k = el('div', 'sheet'); k.style.textAlign = 'center'; k.append(el('h2', 'big', `${s.name} comes`)); k.firstChild.style.fontSize = 'clamp(44px,9vw,76px)'; const p = el('p'); p.style.cssText = 'font-size:21px;max-width:520px;margin:0 auto'; p.textContent = 'Old Snarl bows, and goes back under. The year turns with it: the wood changes colour, and everything that lives here comes back stronger. Your friends stay.'; const d = el('div', 'stack'); d.append(btn('Go on', go, 'go')); k.append(p, d); n.append(k); this.show('year', n); },
};

// The valley from above, painted from the same numbers the land is made of.
let mapPic = null;
function drawMap(world) {
    const N = 260, E = VALLEY.edge, at = v => (v + E) / (2 * E); if (!mapPic) { mapPic = el('canvas'); mapPic.width = mapPic.height = N; const g = mapPic.getContext('2d'), I = g.createImageData(N, N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N * 2 * E - E, z = j / N * 2 * E - E, h = height(x, z), s = Math.max(-1, Math.min(1, (height(x - 1.5, z - 1.5) - h) * 0.9)), w = water(x, z) > 0.05, e = Math.hypot(x, z) / E, line = h > 0 && Math.floor(h / 1.6) !== Math.floor(height(x + 0.8, z + 0.8) / 1.6), k = (w ? [116, 158, 164] : [214 - h * 5, 194 - h * 5, 146 - h * 5]).map(c => c * (1 - s * 0.18) * (line ? 0.84 : 1)), o = (j * N + i) * 4; I.data.set([...k, e > 1 ? 0 : 255], o); } g.putImageData(I, 0, 0); g.fillStyle = 'rgba(70,88,44,.75)'; for (const p of props) if (p.r && p.t !== 'rock' && p.t !== 'stone' && Math.hypot(p.x, p.z) < E - 2) { g.beginPath(); g.arc(at(p.x) * N, at(p.z) * N, p.t === 'snarl' ? 2.6 : 1.5, 0, 7); g.fill(); } g.fillStyle = '#5d5548'; for (const p of props) if ((p.t === 'rock' || p.t === 'stone') && Math.hypot(p.x, p.z) < E - 2) g.fillRect(at(p.x) * N - 1, at(p.z) * N - 1, 2.4, 2.4); }
    const c = el('canvas', 'map'), M = 1040; c.width = c.height = M; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'The valley: Fern Hollow in the south, Mirror Mere in the west, Kiln Ridge in the east, the Snarlwood in the north'); const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(mapPic, 0, 0, M, M); g.textAlign = 'center'; g.lineJoin = 'round';
    const word = (t, x, z, s, col = '#23180f') => { g.font = `800 ${s}px Grenze, serif`; g.lineWidth = s * 0.24; g.strokeStyle = 'rgba(241,227,198,.92)'; g.strokeText(t, at(x) * M, at(z) * M); g.fillStyle = col; g.fillText(t, at(x) * M, at(z) * M); };
    for (const p of VALLEY.places) word(p.name, p.x, p.z + (p.id === 'hollow' ? -8 : 0), 44); word('Den', VALLEY.den.x, VALLEY.den.z + 3, 36, '#7a3a14'); if (world.guardian) word('Old Snarl', VALLEY.ring.x, VALLEY.ring.z, 40, '#8f2f10');
    const Y = world.you, x = at(Y.x) * M, y = at(Y.z) * M; g.save(); g.translate(x, y); g.rotate(Math.PI - Y.face); g.fillStyle = '#d9552c'; g.strokeStyle = '#fff3d8'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, -25); g.lineTo(18, 19); g.lineTo(0, 9); g.lineTo(-18, 19); g.closePath(); g.stroke(); g.fill(); g.restore(); return c;
}
