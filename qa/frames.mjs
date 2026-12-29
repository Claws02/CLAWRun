// ============================================================
// FRAMES — what each frame of play asks of a phone (node qa/frames.mjs, half a minute)
// ============================================================
// The real picture code runs here on a graphics card that draws nothing and counts everything (fakegl.mjs), on a screen the size of an iPhone:
// a walk, a fight, an old one, another land, while the picture's sharpness is pushed up and down as hard as it goes. A phone stutters when a
// frame of play makes something new: a shader, a buffer, a texture, a canvas of another size; or sends it a lot at once. So none may.
// It can't say how long a real phone takes over a frame: only that no frame has a reason to take much longer than the one before.
// ============================================================
import { fakeBrowser } from './fakegl.mjs';
const { C, canvas } = fakeBrowser(), R = await import('../src/engine/Renderer.js'), { Stage } = await import('../src/view/Stage.js'), { World, newSave } = await import('../src/sim/world.js'), { WORLD } = await import('../src/data/lands.js');
let bad = 0; const ok = (v, what) => { console.log((v ? 'ok   ' : 'FAIL ') + what); if (!v) bad++; }, STEP = 1 / 60, wide = [];
const stage = new Stage(canvas()); await stage.ready(); const s = newSave('burrl'); s.you.level = 9; s.pack = [['skirl', 1], ['dewsnout', 2]].map(([kind, uid]) => ({ uid, kind, level: 8, xp: 0, moves: null, wins: 3 })); s.pack[0].moves = ['galedart', 'whirl', 'pounce', 'screech']; s.pack[1].moves = ['gush', 'mudslick', 'tailsweep', 'dewveil']; s.with = [1, 2]; s.uid = 2; s.stones = ['downs', 'mere', 'ridge', 'snarl', 'stair', 'springs', 'stacks']; s.old = ['oldsnarl'];
const W = new World({ save: s, seed: 3 }), Y = W.you; stage.enter(W); stage.prime(); const load = C.take(); console.log(`     before you play: ${load.programs} shaders, ${(load.made / 1e6).toFixed(0)} MB taken in`);
let n = 0; const play = (secs, name, f, { cut = 0 } = {}) => {
    const rows = []; let was = null, lurch = 0; for (let i = 0; i < secs * 60; i++) { f?.(i); W.step(STEP); for (const e of W.events.splice(0)) stage.on(e); W.between(0.5, () => stage.draw(STEP, STEP, { foe: W.foesNow?.[0] || null })); R.adapt([1 / 40, 1 / 60][Math.floor(n++ / 240) % 2]); wide.push(R.quality.pixelRatio); const c = C.take(); if (i >= cut) { rows.push(c); if (was !== null) lurch = Math.max(lurch, Math.abs(stage.cam.real - was) * 60); was = stage.cam.real; } }
    const most = k => Math.max(...rows.map(r => r[k])), all = k => rows.reduce((a, r) => a + r[k], 0), mid = k => rows.map(r => r[k]).sort((a, b) => a - b)[rows.length >> 1];
    ok(!all('programs') && !all('fresh'), `${name}: no shader made, or drawn with for the first time, in ${rows.length} frames (${all('programs')}, ${all('fresh')})`); ok(!all('storage'), `${name}: nothing drawn into is made anew (${all('storage')})`); ok(most('made') < 30e3, `${name}: no shape taken in (at most ${most('made')} bytes in a frame)`); ok(most('textures') <= 6, `${name}: no more than a creature or two gets a body in one frame (${most('textures')} textures)`); ok(most('sent') < 110e3, `${name}: at most ${(most('sent') / 1e3).toFixed(0)} KB sent in a frame`);
    console.log(`     ${mid('draws')} draws, ${(mid('tris') / 1e3).toFixed(0)}k triangles in a usual frame`); ok(most('draws') < 190, `${name}: at most ${most('draws')} draws`); ok(lurch < 24, `${name}: the camera comes in or goes out at ${lurch.toFixed(0)} m a second at most`);
};
const to = (x, z) => () => { const dx = x - Y.x, dz = z - Y.z, d = Math.hypot(dx, dz) || 1; W.input.x = d > 1 ? dx / d : 0; W.input.z = d > 1 ? dz / d : 0; Y.hp = Y.max; }, still = () => { W.input.x = W.input.z = 0; };
play(9, 'a walk', to(20, 9)); play(12, 'past trees', to(-34, 26));
const k = W.bodies.find(b => b.kind.id === 'kilnhorn'); k.x = Y.x + 3; k.z = Y.z - 3; still(); Y.max = Y.hp = 9999;
play(12, 'a fight', i => { Y.hp = Y.max; if (i === 0) { k.brain.mode = 'fight'; k.foe = Y; k.max = k.hp = 2000; } if (i % 40 === 20) Y.strike(); if (i % 90 === 50) Y.use((i / 90 | 0) % 4, k); if (i % 130 === 70) Y.dodge(1, 0); W.save.cry = 100; if (i === 400) W.callOut(); });
W.travel('stacks'); play(6, 'another land', i => { if (i === 90) { const L = WORLD.lands.find(l => l.old.kind === 'oldswelter'); Y.x = L.ring.x + 10; Y.z = L.ring.z; W.callPack(); stage.cam.fresh = true; } }, { cut: 100 });
play(12, 'an old one', i => { Y.hp = Y.max; const o = W.guardian || W.olds.get('oldswelter'); if (i === 0) { o.asleep = false; o.brain.mode = 'fight'; o.foe = Y; } if (o && i === 300) o.hp = o.max * 0.45; if (i % 40 === 20) Y.strike(); if (i % 90 === 50) Y.use((i / 90 | 0) % 4, o); });
ok(new Set(wide).size > 3, `the picture's sharpness did change meanwhile (${[...new Set(wide)].sort().join(', ')})`);
console.log(bad ? `${bad} failed` : 'frames: nothing is made while you play'); process.exit(bad ? 1 : 0);
