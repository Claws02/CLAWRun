// The gallery: every creature on a plinth, to look at (gallery.html?of=burrl&turn=30&pose=run). For whoever builds; not part of the game.
import { THREE } from '../engine/lib.js';
import { LIST, CREATURES } from '../creatures/index.js';
import { Critter } from './Critter.js';
import * as R from '../engine/Renderer.js';
const q = new URLSearchParams(location.search), { scene, camera } = R.init(document.getElementById('c'));
R.setMood(q.get('mood') || 'day'); R.quality.post = q.get('post') !== '0'; R.quality.pixelRatio = 1;
const of = q.get('of') ? q.get('of').split(',').map(k => CREATURES[k]) : LIST, turn = +(q.get('turn') || 28) * Math.PI / 180, W = 1.9;
const t0 = performance.now(), cols = +(q.get('cols') || of.length), list = of.map((c, i) => { const m = new Critter(c); m.root.position.set((i % cols - (cols - 1) / 2) * W * (c.scale ? 1.4 : 1), 0, -Math.floor(i / cols) * 2.2); m.root.rotation.y = turn; m.root.scale.setScalar(c.scale ? 1 : 1); scene.add(m.root); return m; });
window.__built = performance.now() - t0; window.__tris = list.map(m => [m.kind.id, m.tris]);
const g = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x7c9a5a })); g.receiveShadow = true; scene.add(g);
const d = +(q.get('d') || 1.7 * cols + 1.4), h = +(q.get('h') || 0.6); camera.position.set(0, h + d * 0.22, d); camera.lookAt(0, h, 0); camera.fov = 32; camera.updateProjectionMatrix();
const pose = q.get('pose'), secs = +(q.get('t') || 1.37);
const S = { speed: pose === 'run' ? 6 : pose === 'walk' ? 2 : 0, state: ['hurt', 'winded', 'bow'].includes(pose) ? pose : 'idle', act: pose === 'tell' ? { kind: q.get('kind') || 'lunge', phase: 'tell', k: 0.9 } : pose === 'go' ? { kind: q.get('kind') || 'lunge', phase: 'go', k: 0.5 } : null, turn: 0, hop: 0, look: null };
for (let i = 0; i < secs * 60; i++) list.forEach(m => m.animate(1 / 60, S));
R.followSun(new THREE.Vector3()); R.prime();
let n = 0; const loop = () => { if (q.get('live')) list.forEach(m => m.animate(1 / 60, S)); R.render(1 / 60); if (++n < 3 || q.get('live')) requestAnimationFrame(loop); else window.__ready = true; }; loop();
