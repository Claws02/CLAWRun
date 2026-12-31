// ============================================================
// MAIN — starts the game, and passes things between the world, the picture, the sound and your hands
// ============================================================
// States: loading → title → choose → play ⇄ (paused | pack | talk | year | ending), settings over title or pause. The world only moves in `play`.
// ============================================================
import * as R from './engine/Renderer.js';
import { Beat } from './engine/Beat.js';
import { Stage, faces } from './view/Stage.js';
import { World, newSave } from './sim/world.js';
import { height, pathX } from './sim/land.js';
import { FEEL } from './data/feel.js';
import { WORLD, season } from './data/lands.js';
import { CREATURES } from './creatures/index.js';
import { TALES, MOTHER } from './data/tales.js';
import { MOVES } from './data/moves.js';
import { ELEMENTS } from './data/elements.js';
import { Hud } from './ui/Hud.js';
import { Input } from './ui/Input.js';
import { screens } from './ui/Screens.js';
import { settings, onSetting } from './ui/settings.js';
import { store } from './ui/store.js';
import * as Biz from './ui/Biz.js';
import { sound } from './audio/Sound.js';

const canvas = document.getElementById('game'), Q = new URLSearchParams(location.search);
let stage, hud, input, world = null, state = 'loading', pics = {}, scene = null, last = 0, owed = 0, keepT = 0, scale = 1, shown = 0;
const calm = () => document.body.classList.toggle('calm', settings.calm); calm(); onSetting(calm);
const buzz = p => { if (settings.buzz && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { /* not here */ } };
const set = s => { state = s; if (input) { input.live = s === 'play'; if (s !== 'play') input.clear(); } document.getElementById('hud').hidden = !(s === 'play'); };
const keep = () => { if (!world || world.peaceful) return; const Y = world.you; if (Y.up && !world.trial && !world.fighting) world.save.at = { x: Y.x, z: Y.z }; store.keep(world.save); };

// ---- the title, and choosing ------------------------------------------------------------------------------------------------
const SPOT = { x: pathX(47), z: 47 }, GROUND = height(SPOT.x, SPOT.z);      // on the path, the valley behind
function show(kind, save = null) { world = new World({ save: { ...(save || newSave(kind)), at: SPOT }, seed: 3, peaceful: true }); world.you.face = 0.45; world.pack.forEach((f, i) => { f.x = SPOT.x + (i ? 1.7 : -1.6); f.z = SPOT.z - 0.9; f.face = i ? -0.1 : 0.7; }); stage.dress(season(save?.season || 0).mood); stage.enter(world); }
const shape = () => innerHeight > innerWidth ? 'tall' : innerHeight < 520 ? 'short' : 'wide', now = () => performance.now() / 1000;
function title() { const save = store.load(), L = { tall: [5.6, 0.95], short: [4.6, 0.5], wide: [5.2, 0.85] }; set('title'); show(save?.you.kind || 'burrl', save); scene = () => { const [dist, up] = L[shape()]; return { yaw: Math.PI + 0.18 + Math.sin(now() * 0.05) * 0.1, pitch: 0.05, dist, y: GROUND + up, ...SPOT }; }; stage.cam.fresh = true; screens.title({ save, go: () => play(store.load()), fresh: () => choose(), options: () => options(title), how: () => screens.guide({ back: title, save, keys: !input.touch }) }); }
function choose() { const L = { tall: [4.3, 0.02, 0], short: [3.5, 0.5, 1.5], wide: [4.6, 0.2, 0] }; set('choose'); scene = () => { const [dist, up, side] = L[shape()]; return { yaw: Math.PI + 0.12 + Math.sin(now() * 0.4) * 0.22, pitch: 0.12, dist, y: GROUND + up, x: SPOT.x + side, z: SPOT.z }; }; screens.choose({ look: k => { show(k); sound.voice(world.you, 'glad', 0.35); }, pick: k => { store.clear(); const s = newSave(k); store.keep(s); play(s); }, back: title }); }
function options(back) { screens.settings({ back, quality: k => R.setQuality(k) }); }

// ---- playing ------------------------------------------------------------------------------------------------------------------------
function play(save) { said.length = 0; world = new World({ save, seed: (Date.now() & 0xffff) + 1 }); scene = null; stage.dress(season(save.season || 0).mood); stage.enter(world); hud.enter(world); screens.close(); set('play'); owed = 0; keep(); Biz.mark('first'); canvas.focus({ preventScroll: true }); }
function pause() { if (state === 'play') { set('paused'); keep(); } screens.pause({ busy: world.fighting || world.trial, resume, pack: () => pack(), options: () => options(pause), map: () => pack('map'), how: () => pack('guide'), den: () => { world.home(true); resume(); }, quit: () => { keep(); title(); } }); }
function resume() { screens.close(); set('play'); last = 0; canvas.focus({ preventScroll: true }); }
function pack(tab) { if (world.trial) return; if (state === 'play') set('paused'); screens.pack({ world, faces: pics, tab, travel: id => { if (world.travel(id)) { keep(); resume(); } }, done: () => { keep(); resume(); }, keys: !input.touch, changed: (k, id) => { if (k === 'learned') { const m = MOVES[id]; world.learned = 1; hud.banner({ small: 'You\'ve learned', head: m.name, text: m.says, icon: m.icon, col: ELEMENTS[m.el].css, secs: 4 }); return; } if (k === 'pack') world.callPack(); world.you.moves = world.save.you.moves; } }); }
// ---- somebody has something to say, or the year does: once what just happened has been seen, one after another -----------------------------
const said = []; let hush = 0;
function speak(e) {
    if (e.type === 'season') { const art = snap(); set('year'); sound.sting('season'); Biz.mark('finish'); return screens.year({ s: e.season, who: CREATURES[e.kind].name, go: after, art }); } if (e.type === 'ending') { const art = snap(); set('ending'); sound.sting('season'); Biz.mark('finish'); return screens.ending({ save: world.save, go: after, art }); }
    const Y = world.you, nan = world.nan, near = e.who === 'nan' && !e.self && Math.hypot(nan.x - Y.x, nan.z - Y.z) < 14, K = e.self ? Y.kind : CREATURES[e.who]; set('talk'); face(near ? nan : null);
    screens.talk({ name: e.self ? 'You' : e.name || K.name, face: pics[K.id], lines: e.lines, done: after, line: i => sound.voice({ kind: K, size: 1, x: Y.x, z: Y.z }, i % 2 ? 'ask' : 'call', 0.24) });
}
/** What you were looking at, for a shared picture. Drawn once more and copied at once, before the browser lets the frame go. */
function snap() { try { stage.draw(0, 0, { foe: null, scene: null }); const k = Math.min(1, 1080 / Math.max(1, canvas.width)), c = document.createElement('canvas'); c.width = Math.round(canvas.width * k); c.height = Math.round(canvas.height * k); c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height); return c; } catch (e) { return null; } }
/** Turn to somebody and put the two of you in the picture, with friends out of the way; or, with nobody, just you. */
function face(who, low = 0) {
    const Y = world.you, tall = innerHeight > innerWidth; Y.vx = Y.vz = 0; Y.speed = 0; Y.want.x = Y.want.z = 0;
    if (!who) { const y0 = stage.cam.yaw; scene = () => ({ yaw: y0 + Math.sin(now() * 0.25) * 0.12, pitch: 0.2, dist: tall ? 6 : 5, x: Y.x, y: height(Y.x, Y.z) + (tall ? -0.2 : innerHeight < 520 ? -0.5 : 0.1), z: Y.z }); return; }
    const a = Math.atan2(who.x - Y.x, who.z - Y.z), s = Math.sin(a), c = Math.cos(a), d = Math.hypot(who.x - Y.x, who.z - Y.z), k = who.size; Y.face = a; who.face = a + Math.PI; if (d > 3.4) { Y.x = who.x - s * 3; Y.z = who.z - c * 3; }
    world.pack.forEach((f, i) => { const m = i ? 1 : -1; f.vx = f.vz = 0; f.speed = 0; f.x = who.x + s * 2.2 + c * m * 2.6; f.z = who.z + c * 2.2 - s * m * 2.6; f.face = a + Math.PI; });
    scene = () => ({ yaw: a + 0.75 + Math.sin(now() * 0.3) * 0.05, pitch: 0.34, dist: (tall ? 6.4 : 5) * (0.8 + 0.2 * k), x: (Y.x + who.x) / 2, y: height(who.x, who.z) + (tall ? -0.3 : 0.1) - (innerHeight < 520 ? 0.55 : low * 0.75), z: (Y.z + who.z) / 2 });
}
/** You went up to somebody at the den and asked. */
function chat(who) {
    set('talk'); const b = who === 'nan' ? world.nan : world.mum; face(b); const line = i => sound.voice({ kind: b.kind, size: b.size, x: b.x, z: b.z }, i % 2 ? 'ask' : 'call', 0.24), says = (lines, done) => screens.talk({ name: who === 'nan' ? 'Nan Puddock' : 'Your mother', face: pics[b.kind.id], lines, line, done });
    if (who === 'mum') return says(MOTHER.says, after); const save = world.save, menu = () => { face(b, 1); screens.nan({ face: pics.nan, save, done: after, tale: i => { face(b); says(TALES[i].lines, () => { if (i === (save.told || 0)) { save.told = i + 1; sound.sting('friend'); keep(); } menu(); }); }, how: () => { scene = null; set('paused'); pack('guide'); },
        next: () => { face(b); const N = world.quest.now, G = world.quest.goal(); says(N ? [`${G.say}. That's what's next.`, N.note, 'The arrow at the top knows the way. So does the map.'].filter(Boolean) : ['Whatever you like. The old ones are up for a rematch, and the year turns each time one bows.'], menu); } }); }; line(0); menu();
}
function after() { scene = null; keep(); if (said.length) speak(said.shift()); else resume(); }

const on = {
    map() { if (state === 'play') pack('map'); },
    strike() { if (world.you.strike()) hud.pressed(-1); }, move(s) { hud.pressed(s); if (world.you.use(s)) world.save.seen.swipe = 1; },
    dodge(x, y) { const Y = world.you; let d; if (x !== undefined) d = turn(x, -y); else if (Math.hypot(world.input.x, world.input.z) > 0.2) d = world.input; else d = { x: -Math.sin(Y.face), z: -Math.cos(Y.face) }; Y.dodge(d.x, d.z); },
    look(x, y) { stage.cam.orbit(x, y); }, cry() { if (state === 'play') world.callOut(); }, pack() { pack(); },
    talk() { if (state === 'play' && !world.trial && !world.near && world.talker) chat(world.talker); },
    win(down) { if (!world) return; if (down && state === 'play' && !world.trial) { if (world.near) world.approach(); else if (input.keys.has('KeyE')) return on.talk(); } world.input.hold = down; },
    pause() { if (state === 'play') pause(); else screens.back(); },
};
/** A push on the screen, in the world's directions as the camera sees them. */
function turn(x, y) { const s = Math.sin(stage.cam.yaw), c = Math.cos(stage.cam.yaw); return { x: s * y - c * x, z: c * y + s * x }; }
function answer(e) {
    stage.on(e); hud.on_(e, stage); sound.on(e);
    switch (e.type) {
    case 'hurt': if (e.who.you && !e.soft) buzz(28); else if (e.from?.you && !e.strike) buzz(12); break; case 'slip': if (e.who.you) buzz([8, 30, 8]); break; case 'wakes': buzz([60, 60, 120]); break;
    case 'trialbeat': if (e.what === 'bluff') buzz(40); if (e.what === 'bow') buzz([15, 40, 15]); break;
    case 'stone': buzz([20, 40, 60]); keep(); break;
    case 'trialend': case 'home': case 'travelled': case 'grew': case 'beaten': case 'berry': case 'bowed': case 'stepdone': keep(); break;
    case 'season': keep(); stage.dress(e.season.mood); stage.light(1); said.push(e); hush = 0.9; break; case 'talk': said.push(e); hush = world.t < 1 ? 0.15 : 1.3; break; case 'ending': keep(); said.push(e); hush = 1.3; break;
    }
}
function advance(dt) {
    owed = Math.min(owed + dt * scale, 0.1); let n = 0; const o = turn(input.x, input.y); world.input.x = o.x; world.input.z = o.z; input.soft = world.trial?.how === 'shy';
    while (owed >= FEEL.step && n++ < 6) { world.step(FEEL.step); owed -= FEEL.step; const E = world.events.splice(0); for (const e of E) answer(e); if (state !== 'play') return; }
    if (said.length && (hush -= dt) <= 0 && !world.trial) speak(said.shift());
}
function frame(t) {
    requestAnimationFrame(frame); if (!world || lost) return; const real = last ? Math.min(0.25, (t - last) / 1000) : 1 / 60; last = t; const dt = Math.min(0.05, beat.take(real));
    try {
        if (state === 'play') { input.read(); scale = stage.pace(dt); world.save.played = (world.save.played || 0) + dt; advance(dt); if ((keepT += dt) > 12 && !world.fighting) { keepT = 0; keep(); } } else if (scene && state !== 'talk') { world.step(Math.min(1 / 60, dt)); world.events.length = 0; scale = 1; }
        const moving = state === 'play' || scene, show = () => { stage.draw(moving ? dt * scale : 0, moving ? dt : 0, { foe: foe(), scene: scene?.() }); if (state === 'play') hud.update(dt, stage, input); }; if (state === 'play') world.between(owed / FEEL.step, show); else show();
        sound.update(dt, { world: scene && state !== 'talk' ? null : world, yaw: stage.cam.yaw, menu: state !== 'play' }); if (state === 'play') R.adapt(real, world.fighting); shown++;
    } catch (e) { fail(e); }
}
/** Who the camera should keep in the picture. */
function foe() { if (state !== 'play' && !world.fighting) return null; const Y = world.you, L = world.foesNow || []; let b = null, d = 17; for (const o of L) { const q = Y.dist(o) - (o === watched ? 3 : 0); if (q < d) { d = q; b = o; } } return watched = b; }
let watched = null, lost = false, failed = false; const beat = new Beat();

// ---- when things go wrong ----------------------------------------------------------------------------------------------------------
function fail(e) { console.error(e); window.__errors.push(String(e?.stack || e)); if (failed) return; failed = true; try { keep(); } catch (x) { /* nothing to keep */ } set('oops'); world = null; screens.oops('Your world is kept. Starting again should put it right.', () => location.reload()); }
window.__errors = []; const ours = e => /\/src\/[\w/]+\.js/.test(String(e?.stack || ''));      // a page around the game (an app, a host) can have troubles of its own
addEventListener('error', e => { if (ours(e.error)) fail(e.error); }); addEventListener('unhandledrejection', e => { if (ours(e.reason)) fail(e.reason); });
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; if (state === 'play') pause(); }); canvas.addEventListener('webglcontextrestored', () => { lost = false; last = 0; });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (state === 'play') pause(); else keep(); } last = 0; }); addEventListener('pagehide', () => { if (state === 'play') pause(); else keep(); }); addEventListener('blur', () => { if (state === 'play' && !Q.has('qa')) pause(); });

async function start() {
    if (await Biz.arrived()) return location.reload();       // settings were read before it came: start once more, with everything in place
    const bar = screens.loading(), breathe = () => new Promise(r => setTimeout(r, 0)); await Promise.race([document.fonts?.ready, new Promise(r => setTimeout(r, 1500))]); bar(0.08); await breathe();
    stage = new Stage(canvas); if (Q.get('picture')) settings.picture = Q.get('picture'); if (settings.picture !== 'auto') R.setQuality(settings.picture); bar(0.3); await breathe();
    await stage.ready(async k => { bar(0.3 + 0.45 * k); await breathe(); }); pics = faces(); bar(0.85); await breathe();
    hud = new Hud(document.getElementById('hud'), pics, on); input = new Input(canvas, on, (x, y) => hud.petalAt(x, y)); world = null; show('burrl'); bar(0.92); await breathe(); stage.prime(); bar(1); await breathe(); title(); requestAnimationFrame(frame); Biz.boot(location.search);
}
start().catch(e => { const no = !document.createElement('canvas').getContext('webgl2'); if (no) screens.oops('This browser can\'t draw the valley. It needs WebGL 2: try a newer browser.', () => location.reload()); else fail(e); });
// For the tests (qa/), and for whoever builds: nothing in the game reads this.
window.__game = { get world() { return world; }, get stage() { return stage; }, get state() { return state; }, get shown() { return shown; }, get input() { return input; }, get hud() { return hud; }, get said() { return said; }, play, pack, pause, resume, title, newSave, R, sound, settings, advance: (secs, f) => { for (let i = 0; i < secs * 60 && state === 'play'; i++) { f?.(world, i); world.step(1 / 60); for (const e of world.events.splice(0)) answer(e); } }, quiet() { said.length = 0; } };
void WORLD;
