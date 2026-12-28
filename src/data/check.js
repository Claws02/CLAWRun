// ============================================================
// CHECK — is every creature, move and place entry whole?
// ============================================================
// `check()` → a list of plain sentences, empty when all is well. tools/check-data.mjs prints them; qa/unit.mjs fails on any.
// It exists so that adding a creature or a move is safe: a wrong name or a missing number is caught here, not in a fight.
// ============================================================
import { MOVES, STRIKES, KINDS } from './moves.js';
import { ELEMENTS, STATUS } from './elements.js';
import { TEMPERS } from './tempers.js';
import { VALLEY } from './valley.js';
import { LIST, CREATURES } from '../creatures/index.js';
import * as Land from '../sim/land.js';

const NEED = { lunge: ['reach', 'width', 'speed'], bolt: ['reach', 'width', 'speed', 'count'], burst: ['reach'], cone: ['reach', 'arc', 'ticks', 'secs'], zone: ['reach', 'width', 'after', 'ticks'], wave: ['reach', 'width', 'speed'], guard: ['secs', 'knock', 'sets'], mend: ['reach', 'secs', 'ticks'] };
const BONES = { quad: ['hips', 'chest', 'neck', 'head', 'jaw', 'tail1', 'foreL', 'shinL', 'hindL', 'hockL'], hop: ['hips', 'chest', 'neck', 'head', 'tail1', 'foreL', 'hindL', 'hockL', 'footL'], wing: ['hips', 'chest', 'neck', 'head', 'wingL', 'tail1'] };
const SHAPES = ['tube', 'plate', 'leaf', 'web'];
const num = x => typeof x === 'number' && isFinite(x);

export function check({ creatures = LIST, moves = MOVES } = {}) {
    const bad = [], say = (who, what) => bad.push(`${who}: ${what}`);
    for (const [id, m] of Object.entries(moves)) {
        const w = `move "${id}"`; if (!m.name || !m.says) say(w, 'needs a name and a sentence (says)'); if (m.says?.length > 90) say(w, `its sentence is ${m.says.length} letters; keep it under 90`);
        if (!ELEMENTS[m.el]) say(w, `"${m.el}" is not an element`); if (!KINDS.includes(m.kind)) { say(w, `"${m.kind}" is not a kind of move`); continue; }
        for (const k of ['breath', 'tell', 'power', ...NEED[m.kind]]) if (m[k] === undefined || (k !== 'sets' && !num(m[k]))) say(w, `needs a number for ${k}`);
        if (m.breath < 5 || m.breath > 60) say(w, `costs ${m.breath} breath; 5 to 60`); if (m.kind !== 'guard' && m.tell < 0.3) say(w, `warns for ${m.tell} s; at least 0.3, or nobody can dodge it`); if (m.power > 40) say(w, `power ${m.power}; 40 at most`);
        for (const k of ['sets', 'cash']) if (m[k] && !STATUS[m[k].on]) say(w, `${k} "${m[k].on}", which is not a state`); if (m.sets && !num(m.sets.secs)) say(w, 'sets a state for no time (secs)'); if (m.cash && (!(m.cash.times > 1) || !m.cash.says)) say(w, 'cash needs times (over 1) and a word to show (says)');
        if (!m.icon || !/^[Mm]/.test(m.icon)) say(w, 'needs an icon (an SVG path)');
    }
    for (const [id, m] of Object.entries(moves)) if (m.cash && !Object.values(moves).some(o => o.sets?.on === m.cash.on)) say(`move "${id}"`, `makes the most of "${m.cash.on}", but no move leaves it`);
    const seen = new Set();
    for (const c of creatures) {
        const w = `creature "${c.id}"`; if (seen.has(c.id)) say(w, 'is there twice'); seen.add(c.id); if (!c.name || !c.says) say(w, 'needs a name and a sentence (says)');
        if (!ELEMENTS[c.el] || c.el === 'plain') say(w, `"${c.el}" is not an element a creature can be`); if (!TEMPERS[c.temper]) say(w, `"${c.temper}" is not a temper`); if (!BONES[c.plan]) say(w, `"${c.plan}" is not a way of moving (quad, hop, wing)`);
        for (const k of ['heart', 'might', 'hide', 'pace']) if (!num(c.stats?.[k]) || c.stats[k] <= 0) say(w, `needs a number for stats.${k}`); if (!num(c.r) || c.r < 0.2) say(w, 'needs its radius, r (0.2 or more)'); if (!num(c.gap) || !num(c.every)) say(w, 'needs gap (how far off it keeps) and every (seconds between attacks)');
        if (!STRIKES[c.strike]) say(w, `"${c.strike}" is not a strike`); if (c.moves?.length !== 4) say(w, 'needs four moves'); for (const m of c.moves || []) if (!moves[m]) say(w, `knows "${m}", which is not a move`); if (new Set(c.moves).size !== (c.moves || []).length) say(w, 'has the same move twice'); if (!(c.moves || []).some(m => moves[m] && !['guard', 'mend'].includes(moves[m].kind))) say(w, 'has no move that attacks');
        if (!c.voice || !num(c.voice.pitch)) say(w, 'needs a voice');
        const B = c.body; if (!B) { say(w, 'has no body'); continue; }
        const names = new Set(), any = n => names.has(n) || names.has(n.replace('*', 'L')) || names.has(n.replace('*', ''));
        for (const [n, v] of Object.entries(B.bones || {})) { if (v[0] && !any(v[0])) say(w, `bone "${n}" hangs on "${v[0]}", which isn't above it`); if (v.length !== 4 || !v.slice(1).every(num)) say(w, `bone "${n}" needs a place (x, y, z)`); if (n.endsWith('*')) { names.add(n.replace('*', 'L')); names.add(n.replace('*', 'R')); } else names.add(n); }
        for (const n of BONES[c.plan] || []) if (!names.has(n)) say(w, `a "${c.plan}" needs the bone ${n.replace(/L$/, '*')}`);
        const col = (k, at) => { if (typeof k !== 'number' && B.coat?.[k] === undefined) say(w, `${at} is coloured "${k}", which is not in its coat`); };
        if (B.coat?.coat === undefined || B.coat?.belly === undefined) say(w, 'its coat needs coat and belly colours'); if (B.pattern) col(B.pattern.c, 'its pattern');
        (B.flesh || []).forEach((f, i) => { if (!any(f[0])) say(w, `flesh ${i} is on "${f[0]}", which is not a bone`); if (f.length < 10 || !f.slice(1, 9).every(num)) say(w, `flesh ${i} needs two ends (x, y, z, thickness each)`); if (f[4] <= 0 || f[8] <= 0) say(w, `flesh ${i} has no thickness`); col(f[9], `flesh ${i}`); }); if (!(B.flesh?.length > 3)) say(w, 'has hardly any flesh');
        (B.hard || []).forEach((h, i) => { if (!SHAPES.includes(h.t)) say(w, `hard ${i} is a "${h.t}"; tube, plate, leaf or web`); if (!any(h.b)) say(w, `hard ${i} is on "${h.b}", which is not a bone`); col(h.c, `hard ${i}`); if (h.c2 !== undefined) col(h.c2, `hard ${i}`); if (['tube', 'web'].includes(h.t) ? !(h.p?.length > 1) || !h.p.flat().every(num) : !(h.at?.length === 3 && h.s?.every(num))) say(w, `hard ${i} needs its points or its place and size`); });
        if (!B.eyes || !any(B.eyes.b)) say(w, 'needs eyes on a bone it has');
    }
    for (const h of VALLEY.homes) { if (!CREATURES[h.kind]) say('valley', `a home for "${h.kind}", which is not a creature`); if (!(h.level?.[0] <= h.level?.[1])) say('valley', `the ${h.kind} home's levels are the wrong way round`); if (Math.hypot(h.x, h.z) > VALLEY.edge - 6) say('valley', `the ${h.kind} home at ${h.x}, ${h.z} is up in the hills`); if (Land.water(h.x, h.z) > 0.6 && !CREATURES[h.kind]?.swims) say('valley', `the ${h.kind} home at ${h.x}, ${h.z} is under water`); }
    if (!CREATURES[VALLEY.guardian.kind]?.guardian) say('valley', 'its guardian is not one');
    const homeless = creatures.filter(c => !c.guardian && !VALLEY.homes.some(h => h.kind === c.id)); for (const c of homeless) say(`creature "${c.id}"`, 'has no home in the valley, so nobody will meet it (data/valley.js)');
    return bad;
}
