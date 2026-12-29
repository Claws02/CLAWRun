// ============================================================
// GUIDE — what there is to do and how far you've got, and how everything works (words in data/guide.js, numbers from the save)
// ============================================================
import { el } from './Hud.js';
import { icon } from './icons.js';
import { GUIDE } from '../data/guide.js';
import { QUEST } from '../data/quest.js';
import { TALES } from '../data/tales.js';
import { WORLD, STONES, BERRIES } from '../data/lands.js';
import { MOVES } from '../data/moves.js';
import { ELEMENTS, STATUS } from '../data/elements.js';
import { TEMPERS } from '../data/tempers.js';
import { GIFTS } from '../data/feel.js';
import { CREATURES, WILD } from '../creatures/index.js';

/** Everything on offer: [icon, name, how many you have, of how many, what it's for]. */
export function offer(s) {
    const q = s.quest || { c: 0, s: 0 }, all = QUEST.reduce((a, c) => a + c.steps.length, 0), done = QUEST.slice(0, q.c).reduce((a, c) => a + c.steps.length, 0) + q.s, has = [...(s.pack || []).map(p => p.kind)], known = new Set([...s.you.moves, ...s.you.known]);
    return [['way', 'The quest', done, all, 'Wake the four old ones and bring the seasons home'], ['air', 'Old ones woken', s.old.length, WORLD.lands.length, 'Each gives you something, and opens the next land'], ['heart', 'Kinds of friend', new Set(has).size, WILD.length, 'Win one of everybody over'], ['swipe', 'Moves you know', known.size, Object.keys(MOVES).length, 'Friends teach you theirs'], ['stone', 'Wakestones', s.stones.length, STONES.length, 'Rest, wake and travel by them'], ['heart', 'Heartberries', s.berries.length, BERRIES.length, 'Hidden, three to a land'], ['oak', 'Nan\'s tales', s.told || 0, TALES.length, 'Told at the den']];
}
const chip = k => `<span class="el" style="--c:${ELEMENTS[k].css}">${icon(k)}${ELEMENTS[k].name}</span>`, move = id => `<span class="mv" style="--c:${ELEMENTS[MOVES[id].el].css}">${icon(MOVES[id].icon)}${MOVES[id].name}</span>`;
const SHOW = {
    ring: () => `<div class="beats">${['water', 'fire', 'air', 'earth'].map(k => `<div>${chip(k)}<span>beats</span>${chip(ELEMENTS[k].beats)}</div>`).join('')}</div>`,
    pairs: () => `<div class="pairs">${Object.entries(STATUS).map(([k, S]) => { const by = Object.keys(MOVES).filter(m => MOVES[m].sets?.on === k), then = Object.keys(MOVES).filter(m => MOVES[m].cash?.on === k); return then.length ? `<div><b class="tag" style="--c:${S.css}">${S.name}</b><p><span class="dim">Left by</span> ${by.map(move).join(' ')}</p><p><span class="dim">Then use</span> ${then.map(move).join(' ')}</p></div>` : ''; }).join('')}</div>`,
    tempers: () => `<div class="pairs">${Object.values(TEMPERS).map(T => `<div><b>${icon(T.icon)} ${T.name}</b><p>${T.teach}</p></div>`).join('')}</div>`,
    gifts: s => `<div class="pairs">${Object.entries(GIFTS).map(([k, G]) => { const on = s?.old.includes(k); return `<div class="${on ? '' : 'yet'}"><b>${icon(G.icon)} ${G.name}</b><p>${on ? G.says : `From ${CREATURES[k].name}: ${G.says[0].toLowerCase()}${G.says.slice(1)}`}</p></div>`; }).join('')}</div>`,
};
export function guide({ save = null, keys = false, at = null }) {
    const b = el('div', 'guide');
    if (save) { const c = el('div', 'card', '<h3>What there is to do</h3><div class="offer"></div>'), o = c.lastChild; for (const [i, name, n, of, why] of offer(save)) o.append(el('div', n >= of ? 'full' : '', `${icon(i)}<span><b>${name}</b><small>${why}</small></span><em>${n} of ${of}</em><i style="--k:${(n / of).toFixed(3)}"></i>`)); b.append(c); }
    b.append(el('h2', 'sub', 'How it works')); const g = el('div', 'cards'); for (const G of GUIDE) { const c = el('div', `card how${G.show ? ' wide' : ''}`, `<h3>${icon(G.icon)} ${G.name}</h3><p>${G.says || (keys ? G.keys : G.touch)}</p>${G.show ? SHOW[G.show](save) : ''}`); c.dataset.id = G.id; g.append(c); } b.append(g);
    if (at) setTimeout(() => b.querySelector(`[data-id="${at}"]`)?.scrollIntoView({ block: 'start' }), 30); return b;
}
