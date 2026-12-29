// ============================================================
// RENDERER — scene, light, sky and the quality tier
// ============================================================
//
// One directional sun with a tight shadow frustum that follows the hero, a
// hemisphere fill, and fog that doubles as atmosphere and as a draw-distance
// limit. Quality is chosen at boot from the device (pixel ratio and shadow
// size), then the resolution ADAPTS (adapt()): when frames run long (a big
// fire, a crowded town) it renders fewer pixels, a step at a time, and goes
// back up when things are calm. Sharpness is what a busy moment can spare.
//
// Nothing is made or made anew while you play: the canvas, every texture drawn
// into and the shadows keep their size (Post.js says how fewer pixels are drawn
// all the same), and prime() draws everything there is once, behind the loading
// screen. qa/frames.mjs counts, and fails if a frame of play makes anything.
// ============================================================

import { THREE } from './lib.js';
import { wind, sky as air } from './Kit.js';
import * as Lights from './Lights.js';
import { Post } from './Post.js';
import { Pace } from './Pace.js';
import { MOODS } from '../data/moods.js';

let renderer, scene, camera, sun, sunTarget, hemi, sky, post;
let mood = null;              // { from, to, t, dur } while a change of light is under way
export const quality = { tier: 'high', canvas: 1, pixelRatio: 1, shadowSize: 1024, maxRatio: 1, minRatio: 1, adaptive: true, level: 0, fx: 1, viewK: 1, post: true };
// The QUALITY LADDER, taken in turn with the resolution (Pace.js) when frames run long. Level 0 is everything.
//   1  three-quarters of the flames
//   2  shadows every other frame (never less: your own would trail behind you)
//   3  half the flames, no glow or grade (engine/Post.js)
export const LEVELS = [{ shadowEvery: 1, fx: 1 }, { shadowEvery: 1, fx: 0.75 }, { shadowEvery: 2, fx: 0.75 }, { shadowEvery: 2, fx: 0.5 }];
const _pace = new Pace({ ratio: 1, min: 1, max: 1 });          // which of it this device can hold

export function init(canvas) {
    const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && innerWidth < 1100);
    quality.tier = mobile ? 'mobile' : 'high';
    // Phones start at 1.5× (a sharp picture for a third fewer pixels than 2×) and climb to 2× when there's room.
    const dpr = window.devicePixelRatio || 1;
    quality.maxRatio = Math.min(dpr, 2);
    quality.pixelRatio = mobile ? Math.min(dpr, 1.5) : quality.maxRatio;
    quality.canvas = quality.maxRatio;           // the canvas itself: it stays
    quality.minRatio = Math.min(quality.pixelRatio, mobile ? 0.85 : Math.max(0.6, quality.maxRatio * 0.5));
    quality.shadowSize = mobile ? 1024 : 2048;
    quality.viewK = mobile ? 0.85 : 1;           // phones see a little less far (the fog closes in to match)
    quality.level = 0; quality.fx = 1; quality.floor = 0;
    _frameNo = 0;
    _pace.set(_limits());

    // The scene's edges are smoothed in the target it is drawn to (Post.js); the canvas only ever gets the finished picture.
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(quality.canvas);
    renderer.setSize(innerWidth, innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;    // r180+ removed PCFSoft; PCF is now the soft one
    renderer.shadowMap.autoUpdate = false;           // render() decides when the shadows are redrawn (the quality ladder)
    renderer.shadowMap.needsUpdate = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    // Drawn by the processor (no graphics chip): no finishing passes unless asked for.
    const gl = renderer.getContext(), dbg = gl.getExtension('WEBGL_debug_renderer_info');
    quality.soft = /swiftshader|llvmpipe|software/i.test(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '');
    renderer.info.autoReset = false;                 // one frame's figures, every pass of it
    post = new Post(renderer);
    quality.post = !quality.soft;

    scene = new THREE.Scene();
    const m = MOODS.day;
    sky = _sky();
    scene.add(sky);
    scene.fog = new THREE.Fog(m.skyLow, m.fogNear, m.fogFar);

    camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 200);

    // Physically based light units (r155+): the r128 intensities times π.
    hemi = new THREE.HemisphereLight(0xcfe0ff, 0x5a4a38, 0.75 * Math.PI);
    scene.add(hemi);
    mood = null;
    setMood.current = 'day';
    view.k = 1;
    sun = new THREE.DirectionalLight(0xffe2b8, 1.9 * Math.PI);
    sun.castShadow = true;
    sun.shadow.mapSize.set(quality.shadowSize, quality.shadowSize);
    const S = 20;
    Object.assign(sun.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 1, far: 80 });
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.02;
    sunTarget = new THREE.Object3D();
    scene.add(sun, sunTarget);
    sun.target = sunTarget;

    Lights.init(scene, mobile ? 3 : 5);
    _applyMood(m, m, 1);

    addEventListener('resize', resize);
    return { renderer, scene, camera };
}

// The sky: a dome that follows the camera. Warm haze at the horizon (the fog's own colour, so land fades into it),
// cooler above, the sun's glow and disc where the light comes from, slow clouds lit from the sun's side, and stars
// once it is dark. One draw call; drawn last of what is solid, behind everything.
function _sky() {
    const mat = new THREE.ShaderMaterial({
        uniforms: { uHigh: air.high, uLow: air.low, uSun: air.sun, uDir: air.dir, uTime: wind.time, uCloud: { value: 0.4 }, uStars: { value: 0 }, uFlare: { value: 0 } },
        vertexShader: /* glsl */`
            varying vec3 vD;
            void main() { vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; }`,
        fragmentShader: /* glsl */`
            uniform vec3 uHigh, uLow, uSun, uDir; uniform float uTime, uCloud, uStars, uFlare;
            varying vec3 vD;
            float h(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
            float n(vec2 x) { vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
            float ridge(vec2 a) { float r = 0.0, k = 0.55, f = 2.3; for (int i = 0; i < 4; i++) { r += k * (1.0 - abs(2.0 * n(a * f + 11.0) - 1.0)); f *= 2.3; k *= 0.46; } return r; }
            void main() {
                vec3 d = normalize(vD), s = normalize(uDir);
                float up = max(d.y, 0.0), toSun = max(dot(d, s), 0.0);
                vec3 col = mix(uLow, uHigh, 1.0 - pow(1.0 - min(up * 1.35, 1.0), 2.4));
                float low = 1.0 - smoothstep(0.1, 0.7, s.y);
                col += uSun * (pow(toSun, 6.0) * (0.10 + 0.22 * low) + pow(toSun, 60.0) * 0.3 + smoothstep(0.9988, 0.9994, toSun) * 0.8);
                if (d.y > 0.02) {
                    vec2 q = d.xz / (d.y + 0.18) * 1.5 + uTime * 0.006;
                    float c = n(q) * 0.55 + n(q * 2.1 + 3.7) * 0.28 + n(q * 4.7 + 9.1) * 0.17;
                    float m = smoothstep(0.62 - uCloud * 0.3, 0.86 - uCloud * 0.2, c) * smoothstep(0.02, 0.16, d.y);
                    vec3 lit = mix(uLow, vec3(1.0), 0.55) + uSun * (0.08 + 0.3 * pow(toSun, 3.0));
                    // Thicker toward the sun: that side is lit, the other in its own shade.
                    vec2 q2 = q + normalize(s.xz + 1e-4) * 0.22;
                    float c2 = n(q2) * 0.55 + n(q2 * 2.1 + 3.7) * 0.28 + n(q2 * 4.7 + 9.1) * 0.17;
                    vec3 shade = mix(uLow, uHigh, 0.3) * 0.9;
                    col = mix(col, mix(shade, lit, clamp(0.62 + (c - c2) * 3.2, 0.0, 1.0)), m * 0.88);
                    if (uStars > 0.01) {
                        vec2 g = d.xz / (d.y + 0.35) * 60.0, id = floor(g);
                        float r = h(id), b = step(0.972, r) * smoothstep(0.42, 0.0, length(fract(g) - 0.5));
                        col += vec3(0.85, 0.9, 1.0) * b * uStars * (1.0 - m) * (0.6 + 0.4 * sin(uTime * 2.0 + r * 400.0));
                    }
                }
                // Mountains, a long way off: two ranges, each its own blue, lost in the haze at their feet.
                if (d.y < 0.3 && d.y > -0.05) {
                    vec2 a = normalize(d.xz + 1e-5), sd = normalize(s.xz + 1e-4) * 0.03;
                    for (int i = 0; i < 2; i++) {
                        float I = float(i), top = ridge(a * (1.0 + I * 0.7) + I * 5.3) * (0.21 - I * 0.08) - 0.012, k = smoothstep(top + 0.003, top - 0.003, d.y);
                        float lit = clamp(0.5 + (ridge(a * (1.0 + I * 0.7) + I * 5.3 - vec2(sd.y, -sd.x) - vec2(0.0, d.y * 0.6)) - ridge(a * (1.0 + I * 0.7) + I * 5.3 + vec2(sd.y, -sd.x) - vec2(0.0, d.y * 0.6))) * 2.2, 0.0, 1.0);
                        vec3 rock = mix(uHigh, uLow, 0.55 - I * 0.2) * (0.72 + 0.26 * lit);
                        rock = mix(rock, mix(uLow, vec3(1.0), 0.4), smoothstep(0.085, 0.13, d.y + (lit - 0.5) * 0.05) * 0.6);      // snow on the high ones
                        col = mix(col, mix(uLow, rock, smoothstep(-0.01, 0.1, d.y) * 0.8), k);
                    }
                }
                // Something burning beyond the eastern ridge (the prologue).
                float east = smoothstep(0.86, 1.0, dot(normalize(d.xz + 1e-5), vec2(1.0, 0.0))) * smoothstep(0.3, 0.0, abs(d.y - 0.03));
                col += vec3(1.0, 0.36, 0.1) * east * uFlare * (0.7 + 0.3 * sin(uTime * 7.0) * sin(uTime * 3.1));
                gl_FragColor = vec4(col, 1.0);
            }`,
        side: THREE.BackSide, depthWrite: false, depthTest: true, fog: false, toneMapped: false,
    });
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), mat);
    m.name = 'Sky';
    m.frustumCulled = false; m.renderOrder = 100;          // after everything solid: only the sky you can see is worked out
    return m;
}

/** A glow over the eastern horizon, 0..1 (something burning a long way off). */
export function setHorizonFire(k) { if (sky) sky.material.uniforms.uFlare.value = k; }

export function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
}

// ---- the time of day ---------------------------------------------------------------
//
// A scene sets its light (settings.mood), and the story can change it
// (the prologue's morning turning to dusk, then night after the fire).

export { MOODS };

const SUN = [14, 26, 10];
const _c = new THREE.Color(), _c2 = new THREE.Color(), _dir = new THREE.Vector3().fromArray(SUN), _v = new THREE.Vector3();
function _applyMood(a, b, k) {
    const mix = (x, y) => _c.setHex(x).lerp(_c2.setHex(y), k);
    sun.color.copy(mix(a.sun, b.sun));
    sun.intensity = (a.sunI + (b.sunI - a.sunI) * k) * Math.PI;
    hemi.color.copy(mix(a.hemiSky, b.hemiSky));
    hemi.groundColor.copy(mix(a.hemiGround, b.hemiGround));
    hemi.intensity = (a.hemiI + (b.hemiI - a.hemiI) * k) * Math.PI;
    scene.fog.color.copy(mix(a.skyLow, b.skyLow));
    scene.fog.near = (a.fogNear + (b.fogNear - a.fogNear) * k) * view.k;
    scene.fog.far = (a.fogFar + (b.fogFar - a.fogFar) * k) * view.k;
    renderer.toneMappingExposure = a.exposure + (b.exposure - a.exposure) * k;
    // The sky, in screen colours (like the fog, it skips tone mapping, so the horizon and the haze are one).
    const U = sky.material.uniforms, set = (u, x, y) => _c.setHex(x).lerp(_c2.setHex(y), k).getRGB(u.value, THREE.SRGBColorSpace);
    set(U.uHigh, a.skyHigh, b.skyHigh); set(U.uLow, a.skyLow, b.skyLow); set(U.uSun, a.sun, b.sun);
    U.uSun.value.multiplyScalar(Math.min(1, (a.sunI + (b.sunI - a.sunI) * k) / 1.6));
    U.uCloud.value = (a.cloud ?? 0.4) + ((b.cloud ?? 0.4) - (a.cloud ?? 0.4)) * k;
    U.uStars.value = (a.stars || 0) + ((b.stars || 0) - (a.stars || 0)) * k;
    _dir.fromArray(a.dir || SUN).lerp(_v.fromArray(b.dir || SUN), k);
    U.uDir.value.copy(_dir).normalize();
}

// How far the scene can be seen: the moods' fog is for a courtyard; a region on terrain sees further.
const view = { k: 1, far: 95 };
/** How far the scene is drawn (after the device's share): culling follows it. */
export const viewFar = () => view.far;
/** Set how far the world is visible (metres to the far fog at day; 95 is the courtyard). */
export function setView(far = 95) {
    far *= quality.viewK;
    view.far = far;
    view.k = Math.max(0.5, far / MOODS.day.fogFar);
    camera.far = Math.max(200, far * 1.6);
    camera.updateProjectionMatrix();
    const m = MOODS[setMood.current] || MOODS.day;
    _applyMood(m, m, 1);
}

/** Change the light to `name` over `dur` seconds (0: at once). */
export function setMood(name, dur = 0) {
    const to = MOODS[name] || MOODS.day;
    const from = mood?.to || MOODS[setMood.current] || MOODS.day;
    setMood.current = name;
    if (!dur) { _applyMood(to, to, 1); mood = null; return; }
    mood = { from, to, t: 0, dur };
}

export function updateMood(dt) {
    if (!mood) return;
    mood.t = Math.min(mood.dur, mood.t + dt);
    _applyMood(mood.from, mood.to, mood.t / mood.dur);
    if (mood.t >= mood.dur) mood = null;
}

/** Keep the sun's shadow box centred on what matters. It moves by whole dots of the shadow map, or the edge of every shadow would crawl as you walk. */
export function followSun(p) {
    const dot = (sun.shadow.camera.right - sun.shadow.camera.left) / sun.shadow.mapSize.x, z = _z.copy(_dir).normalize(), x = _x.set(0, 1, 0).cross(z).normalize(), y = _y.crossVectors(z, x), a = x.dot(p), b = y.dot(p);
    sunTarget.position.copy(p).addScaledVector(x, Math.round(a / dot) * dot - a).addScaledVector(y, Math.round(b / dot) * dot - b);
    sun.position.copy(sunTarget.position).add(_dir);
}
const _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3();

/** Let the GPU go (the editor's Play mode starts and stops the game). */
export function dispose() {
    removeEventListener('resize', resize);
    scene?.traverse(o => { o.geometry?.dispose(); });
    post?.dispose();
    renderer?.dispose();
    renderer?.forceContextLoss();
    renderer = scene = camera = post = null;
}

let _frameNo = 0;
/** Draw. `dt`: how far the wind (foliage, clouds, cloth) moves on. */
export function render(dt = 0) {
    wind.time.value += dt;
    if (_frameNo++ % LEVELS[quality.level].shadowEvery === 0) renderer.shadowMap.needsUpdate = true;
    renderer.info.reset();
    renderer.setRenderTarget(post.target(quality.pixelRatio / quality.canvas));
    renderer.render(scene, camera);
    post.render(camera, air.dir.value, air.sun.value, !quality.post || quality.level === LEVELS.length - 1);
    Post.tick(dt);
}

function _setLevel(n) {
    quality.level = n;
    quality.fx = LEVELS[n].fx;
    renderer.shadowMap.needsUpdate = true;
}

/** The player's choice: 'auto' trades sharpness for frames as it goes; 'high' holds everything; 'battery' draws less, always. */
export function setQuality(mode) {
    if (!renderer) return;
    quality.adaptive = mode !== 'high';
    quality.maxRatio = mode === 'battery' ? Math.min(1, devicePixelRatio || 1) : Math.min(devicePixelRatio || 1, 2);
    quality.minRatio = Math.min(quality.maxRatio, mode === 'battery' ? 0.7 : quality.tier === 'mobile' ? 0.85 : Math.max(0.6, quality.maxRatio * 0.5));
    quality.pixelRatio = mode === 'auto' && quality.tier === 'mobile' ? Math.min(quality.maxRatio, 1.5) : quality.maxRatio;
    if (quality.soft && mode === 'auto') quality.pixelRatio = quality.minRatio = Math.min(quality.minRatio, 0.6);
    quality.canvas = quality.soft && mode === 'auto' ? quality.pixelRatio : quality.maxRatio;
    quality.floor = mode === 'battery' ? 2 : 0;                    // the best rung of the ladder it may climb back to
    quality.post = mode === 'high' || (mode !== 'battery' && !quality.soft);
    _setLevel(quality.floor);
    _pace.set(_limits());
    renderer.setPixelRatio(quality.canvas); renderer.setSize(innerWidth, innerHeight);          // (you are in a menu: the one time it may)
}

/**
 * Draw everything there is, once, now, behind the loading screen: what is hidden, what is out of sight, every pass and
 * `extra` (somebody of every kind). A phone finishes a material's shader, and takes a shape in, the first time each is
 * drawn; left to happen in play, that is a stutter when a fight starts or a place comes into view.
 */
export function prime(extra = []) {
    const put = [], keep = (o, k, v) => { if (o[k] !== v) { put.push([o, k, o[k]]); o[k] = v; } };
    for (const o of extra) scene.add(o);
    scene.traverse(o => { keep(o, 'visible', true); keep(o, 'frustumCulled', false); if (o.isInstancedMesh && !o.count) keep(o, 'count', 1); const g = o.geometry; if (g?.isInstancedBufferGeometry && !g.instanceCount) keep(g, 'instanceCount', 1); if (g && g.drawRange.count === 0) keep(g.drawRange, 'count', 3); });
    try { renderer.compile(scene, camera); } catch (e) { /* drawing does it too */ }
    renderer.shadowMap.needsUpdate = true; renderer.setRenderTarget(post.target()); renderer.render(scene, camera); post.lit = true;
    post.render(camera, air.dir.value, air.sun.value, true); post.render(camera, air.dir.value, air.sun.value);
    for (const [o, k, v] of put.reverse()) o[k] = v;
    for (const o of extra) scene.remove(o);
}

/** Hold the frame rate (Pace.js): call once a frame with the real (unclamped) frame time. `busy`: no moment to try for a better picture. */
export function adapt(frameSecs, busy = false) {
    if (!quality.adaptive || !renderer || !_pace.frame(frameSecs, busy)) return;
    if (_pace.level !== quality.level) _setLevel(_pace.level);
    quality.pixelRatio = _pace.ratio;            // how much of the target is drawn on, from the next frame: nothing is made anew
}
const _limits = () => ({ ratio: quality.pixelRatio, min: quality.minRatio, max: quality.maxRatio, level: quality.level, floor: quality.floor || 0, last: LEVELS.length - 1 });
export function info() { return renderer.info.render; }
export function get() { return { renderer, scene, camera }; }
