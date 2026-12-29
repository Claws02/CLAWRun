// ============================================================
// CHECK — is every creature, move and place entry whole?
// ============================================================
// `check()` → a list of plain sentences, empty when all is well. tools/check-data.mjs prints them; qa/unit.mjs fails on any.
// It exists so that adding a creature or a move is safe: a wrong name or a missing number is caught here, not in a fight.
// ============================================================
import { MOVES, STRIKES, KINDS } from './moves.js';
import { ELEMENTS, STATUS } from './elements.js';
import { TEMPERS } from './tempers.js';
import { WORLD, HOMES, STONES, BERRIES, PLACES, STONE, LAND } from './lands.js';
import { QUEST } from './quest.js';
import { GIFTS } from './feel.js';
import { TALES, MOTHER } from './tales.js';
import { GUIDE } from './guide.js';
import { LIST, CREATURES } from '../creatures/index.js';
import * as Land from '../sim/land.js';

const NEED = { lunge: ['reach', 'width', 'speed'], bolt: ['reach', 'width', 'speed', 'count'], burst: ['reach'], cone: ['reach', 'arc', 'ticks', 'secs'], zone: ['reach', 'width', 'after', 'ticks'], wave: ['reach', 'width', 'speed'], leap: ['reach', 'width', 'secs'], guard: ['secs', 'knock', 'sets'], mend: ['reach', 'secs', 'ticks'] };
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
        if (c.guardian) { const F = c.fight; if (!F?.acts?.length) say(w, 'is an old one, so it needs fight.acts'); for (const [i, L] of (F?.acts || []).entries()) { for (const [m] of L) if (!moves[m]) say(w, `does "${m}" in phase ${i + 1}, which is not a move`); if (!L.some(a => a[2] !== 'near')) say(w, `has nothing to do from far off in phase ${i + 1}`); if (!L.some(a => a[2] !== 'far')) say(w, `has nothing to do close to in phase ${i + 1}`); } if (F?.els && F.els.length !== F.acts?.length) say(w, 'needs an element for each phase'); if (!moves[c.helps]) say(w, `helps with "${c.helps}", which is not a move`); }
    }
    // ---- the world
    const dry = (who, p) => { if (Land.rim(p.x, p.z) > -2) say(who, `at ${p.x}, ${p.z} is up in the hills`); if (Land.water(p.x, p.z) > 0.7) say(who, `at ${p.x}, ${p.z} is under water`); };
    for (const h of HOMES) { const w = `the ${h.kind} home`; if (!CREATURES[h.kind]) say(w, 'is for nobody we know'); if (!(h.level?.[0] <= h.level?.[1])) say(w, 'has its levels the wrong way round'); if (Land.rim(h.x, h.z) > -4) say(w, `at ${h.x}, ${h.z} is up in the hills`); if (Land.water(h.x, h.z) > 0.6 && !CREATURES[h.kind]?.swims) say(w, `at ${h.x}, ${h.z} is under water`); if (h.level[0] < h.land.level[0] || h.level[1] > h.land.level[1]) say(w, `at ${h.x}, ${h.z} is outside ${h.land.name}'s levels (${h.land.level.join(' to ')})`); }
    for (const c of creatures) if (!c.guardian && !c.folk && !HOMES.some(h => h.kind === c.id)) say(`creature "${c.id}"`, 'has no home, so nobody will meet it (data/lands.js)');
    for (const l of WORLD.lands) { if (!CREATURES[l.old.kind]?.guardian) say(l.name, 'has an old one that is not one'); if (!GIFTS[l.old.kind]) say(l.name, 'has an old one with no gift (data/feel.js)'); if (l.old.level < Math.max(...l.homes.map(h => h.level[1]))) say(l.name, 'has somebody stronger than its old one'); }
    for (const s of STONES) { dry(`the stone ${s.id}`, s); if (s.guard && !CREATURES[s.guard.kind]) say(`the stone ${s.id}`, `is guarded by "${s.guard.kind}", which is not a creature`); } for (const b of BERRIES) dry('a heartberry', b); for (const w of WORLD.ways) if (!GIFTS[w.opens]) say(`the ${w.id} gate`, 'opens for nobody'); if (new Set(PLACES.map(p => p.id)).size !== PLACES.length) say('places', 'two have the same id');
    // ---- the story
    let last = 0; const line = (w, t) => { if (!CREATURES[t.who]) say(w, `"${t.who}" can't say anything: not a creature`); for (const q of t.lines) if (q.length > 125) say(w, `a line is ${q.length} letters; keep it under 125: ${q.slice(0, 30)}…`); };
    for (const C of QUEST) { if (!LAND[C.land]) say(`chapter ${C.id}`, 'is in no land'); for (const t of [C.talk, C.after]) if (t) line(`chapter ${C.id}`, t);
        for (const N of C.steps) { const w = `step ${C.id}/${N.id}`; if (!N.say || N.say.length > 52) say(w, 'needs a line to say, under 52 letters'); if (!(N.level >= last)) say(w, `is for level ${N.level}, but the one before was for ${last}`); last = N.level; if (N.talk) line(w, N.talk);
            if (N.kind === 'stone' && !STONE[N.stone]) say(w, `there is no stone "${N.stone}"`); if (N.kind === 'old' && !CREATURES[N.old]?.guardian) say(w, `"${N.old}" is not an old one`); if (['beat', 'join', 'reach', 'hold'].includes(N.kind)) { if (!N.at) say(w, 'needs a place (at)'); else dry(w, N.at); } if (['track', 'gather'].includes(N.kind)) { if (!(N.points?.length > 1)) say(w, 'needs points'); else N.points.forEach(p => dry(w, p)); } if (N.who && !CREATURES[N.who]) say(w, `"${N.who}" is not a creature`); for (const v of N.waves || []) for (const [k] of v) if (!CREATURES[k]) say(w, `a wave has "${k}" in it, which is not a creature`); } }
    // ---- what Nan tells, and the guide
    if (TALES.length !== WORLD.lands.length + 2) say('the tales', `there are ${TALES.length}; one to start with, one for each old one and one for the end makes ${WORLD.lands.length + 2}`);
    for (const t of [...TALES, { name: 'your mother', lines: [...MOTHER.found, ...MOTHER.says] }]) { if (!t.name || t.name.length > 28) say('the tales', `"${t.name}" needs a name of up to 28 letters`); for (const q of t.lines) if (q.length > 125) say(`the tale "${t.name}"`, `a line is ${q.length} letters; keep it under 125: ${q.slice(0, 30)}…`); }
    for (const [k, p] of [['asleep', MOTHER.asleep], ['home', MOTHER.home]]) dry(`your mother, ${k},`, p);
    const ids = new Set(); for (const g of GUIDE) { const w = `the guide's "${g.id}"`; if (ids.has(g.id)) say(w, 'is there twice'); ids.add(g.id); if (!g.name || !g.icon) say(w, 'needs a name and an icon'); if (!g.says && !(g.touch && g.keys)) say(w, 'needs says, or both touch and keys'); for (const t of [g.says, g.touch, g.keys]) if (t?.length > 215) say(w, `is ${t.length} letters; keep it under 215`); if (g.show && !['ring', 'pairs', 'tempers', 'gifts'].includes(g.show)) say(w, `shows "${g.show}", which is not a picture we have`); }
    return bad;
}
