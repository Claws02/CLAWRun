// A graphics card that draws nothing and counts everything: the real game runs on it in Node, and says what it asked for in each frame.
// Used by qa/frames.mjs. `gl.n` holds the counts since the last `gl.take()`: programs linked, buffers made, bytes sent, textures (re)made, draws.
export function fakeGL() {
    const zero = () => ({ programs: 0, buffers: 0, made: 0, sent: 0, textures: 0, storage: 0, draws: 0, tris: 0, fresh: 0 }), drawn = new WeakSet(); let prog = null; const C = { n: zero(), take() { const n = C.n; C.n = zero(); return n; } }; const size = d => typeof d === 'number' ? d : d?.byteLength || 0;
    const own = {
        getContextAttributes: () => ({ alpha: true, antialias: true, depth: true, stencil: false }), isContextLost: () => false, getExtension: k => /anisotropic|debug_renderer|float|half|draw_buffers|multi|provoking|parallel/i.test(k) ? null : {}, getSupportedExtensions: () => [],
        getShaderPrecisionFormat: () => ({ rangeMin: 127, rangeMax: 127, precision: 23 }), getParameter: k => k === 7938 ? 'WebGL 2.0' : k === 35724 ? 'WebGL GLSL ES 3.00' : k === 3088 || k === 2978 ? new Int32Array([0, 0, 393, 852]) : k === 36347 || k === 36348 || k === 36349 ? 1024 : k === 36183 ? 4 : k === 34930 || k === 35660 || k === 35661 ? 16 : 4096,
        getShaderParameter: () => true, getProgramParameter: (p, k) => k === 35718 || k === 35721 || k === 35382 ? 0 : true, getShaderInfoLog: () => '', getProgramInfoLog: () => '', getError: () => 0, checkFramebufferStatus: () => 36053, getUniformBlockIndex: () => 0, getUniformLocation: () => ({}), getAttribLocation: () => 0, readPixels() {},
        linkProgram() { C.n.programs++; }, bufferData(t, d) { C.n.buffers++; C.n.made += size(d); C.n.sent += size(d); }, bufferSubData(t, o, d, s, n) { C.n.sent += n ? n * d.BYTES_PER_ELEMENT : size(d); },
        texImage2D() { C.n.textures++; }, texStorage2D() { C.n.textures++; }, texSubImage2D(...a) { C.n.sent += size(a[a.length - 1]); }, renderbufferStorage() { C.n.storage++; }, renderbufferStorageMultisample() { C.n.storage++; },
    };
    own.createProgram = () => ({}); own.useProgram = p => { prog = p; };
    // `fresh`: a program drawing for the first time. A phone's driver does the last of its work then, not when it was linked.
    for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) own[k] = (...a) => { const inst = /Inst/.test(k), n = /Arrays/.test(k) ? a[2] : a[1]; C.n.draws++; C.n.tris += n / 3 * (inst ? a[a.length - 1] : 1); if (prog && !drawn.has(prog)) { drawn.add(prog); C.n.fresh++; } };
    // Every constant three.js asks for, by its number in the WebGL 2 standard where the answer depends on it; any other name is a number of its own.
    const K = { VERSION: 7938, SHADING_LANGUAGE_VERSION: 35724, SCISSOR_BOX: 3088, VIEWPORT: 2978, ACTIVE_UNIFORMS: 35718, ACTIVE_ATTRIBUTES: 35721, LINK_STATUS: 35714, COMPILE_STATUS: 35713, FRAMEBUFFER_COMPLETE: 36053, MAX_VERTEX_UNIFORM_VECTORS: 36347, MAX_VARYING_VECTORS: 36348, MAX_FRAGMENT_UNIFORM_VECTORS: 36349, MAX_SAMPLES: 36183, MAX_TEXTURE_IMAGE_UNITS: 34930, MAX_VERTEX_TEXTURE_IMAGE_UNITS: 35660, MAX_COMBINED_TEXTURE_IMAGE_UNITS: 35661 }; let id = 1e5;
    C.gl = new Proxy(own, { get: (t, k) => { if (k in t) return t[k]; if (typeof k !== 'string') return undefined; if (/^[A-Z0-9_]+$/.test(k)) return t[k] = K[k] ?? id++; return t[k] = /^create/.test(k) ? () => ({}) : () => null; } }); return C;
}
/** Enough of a browser for the game's modules to load. */
export function fakeBrowser({ w = 393, h = 852, agent = 'iPhone', dpr = 3 } = {}) {
    const C = fakeGL(), ctx2d = () => new Proxy({}, { get: (t, k) => /Gradient$/.test(String(k)) ? () => ({ addColorStop() {} }) : k === 'createImageData' || k === 'getImageData' ? (a, b, c, d) => ({ data: new Uint8ClampedArray(4 * (c || a) * (d || b)), width: c || a, height: d || b }) : k === 'measureText' ? () => ({ width: 10 }) : typeof k === 'string' ? (t[k] ?? (() => {})) : undefined, set: (t, k, v) => { t[k] = v; return true; } });
    const canvas = () => ({ width: 0, height: 0, style: {}, addEventListener() {}, removeEventListener() {}, setAttribute() {}, toDataURL: () => 'data:,', getContext: k => k === '2d' ? ctx2d() : C.gl });
    const G = { innerWidth: w, innerHeight: h, devicePixelRatio: dpr, document: { createElement: canvas, createElementNS: canvas, body: { classList: { toggle() {} } } }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }), self: globalThis, window: globalThis, OffscreenCanvas: undefined };
    for (const k in G) Object.defineProperty(globalThis, k, { value: G[k], writable: true, configurable: true }); Object.defineProperty(globalThis, 'navigator', { value: { userAgent: agent, maxTouchPoints: 5 }, configurable: true, writable: true }); return { C, canvas };
}
