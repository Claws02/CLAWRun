// ============================================================
// HIDE — what a creature's skin is drawn with: fur, eyes, glow, flashes
// ============================================================
// One shader for every creature (compiled once); each has its own numbers (`userData.u`):
//   uWarn 0..1 and uWarnCol   it is about to strike: it lights up from within
//   uFlash                    just struck
//   uLid 0..1                 eyes open (0) to shut (1) · uGlance: where they look · uMood: 0 calm, 1 cross (the brow comes down)
//   uGrey                     how much of its colour the Lull has taken
//   uGlow                     how bright its own lights are · uTint, uTintK: soaked, burning, rooted
// ============================================================
import { THREE } from '../engine/lib.js';
import { surfaceTile, sky } from '../engine/Kit.js';

export function hide(coat = {}) {
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const u = { uWarn: { value: 0 }, uWarnCol: { value: new THREE.Color(1, 0.5, 0.2) }, uFlash: { value: 0 }, uLid: { value: 0 }, uGlance: { value: new THREE.Vector2() }, uMood: { value: 0 }, uGlow: { value: 1 }, uTint: { value: new THREE.Color(1, 1, 1) }, uTintK: { value: 0 }, uGrey: { value: 0 }, uLidCol: { value: new THREE.Color(coat.lid ?? coat.coat ?? 0x666666) }, uFade: { value: 1 } };
    mat.userData.u = u;
    mat.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, u, { uTile: { value: surfaceTile() }, uSunDir: sky.dir });
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aFx, aEye; varying vec3 vFx, vEye, vRest;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFx = aFx; vEye = aEye; vRest = position;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vFx, vEye, vRest; uniform sampler2D uTile; uniform float uWarn, uFlash, uLid, uMood, uGlow, uTintK, uFade, uGrey; uniform vec3 uWarnCol, uTint, uLidCol, uSunDir; uniform vec2 uGlance;
float eyeWet = 0.0;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
if (uFade < 0.99 && fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) > uFade) discard;
if (vFx.z > 0.5) {
    vec3 e = normalize(vEye); vec2 q = e.xy - uGlance * 0.32; float r = length(q), front = step(0.0, e.z);
    vec3 iris = diffuseColor.rgb * (0.75 + 0.9 * smoothstep(0.62, 0.3, r)) * (1.0 - 0.45 * smoothstep(0.0, 0.5, e.y));
    vec3 c = mix(vec3(0.86, 0.82, 0.76), iris, smoothstep(0.74, 0.7, r) * front);
    c *= 1.0 - 0.85 * smoothstep(0.045, 0.0, abs(r - 0.7)) * front;
    c = mix(c, vec3(0.012, 0.01, 0.014), smoothstep(0.44, 0.4, r) * front);
    vec2 g1 = e.xy - vec2(-0.24, 0.32), g2 = e.xy - vec2(0.24, -0.26);
    c += vec3(1.0) * smoothstep(0.2, 0.15, length(g1)) * front + vec3(0.35) * smoothstep(0.13, 0.05, length(g2)) * front;
    float lid = mix(0.62 - uMood * (0.32 + 0.3 * e.x * sign(-1.0)), -0.72, uLid), low = mix(-0.78, -0.7, uLid);
    float shut = smoothstep(lid - 0.03, lid + 0.03, e.y) + smoothstep(low + 0.03, low - 0.03, e.y);
    c = mix(c, uLidCol * (0.75 + 0.3 * e.y), clamp(shut, 0.0, 1.0));
    c *= 1.0 - 0.7 * smoothstep(0.07, 0.0, abs(e.y - lid)) ;
    diffuseColor.rgb = c; eyeWet = 1.0 - clamp(shut, 0.0, 1.0);
} else {
    vec3 an = abs(normalize(cross(dFdx(vRest), dFdy(vRest))));
    vec2 q = an.y > an.x && an.y > an.z ? vRest.xz : an.x > an.z ? vRest.zy : vRest.xy;
    // Fur: strokes that run along the body, over a coarser unevenness.
    float hair = texture2D(uTile, q * vec2(7.0, 1.6)).b - 0.5, lump = texture2D(uTile, q * 1.3).b - 0.5;
    diffuseColor.rgb *= 1.0 + (hair * 0.75 + lump * 0.35) * mix(0.35, 1.0, vFx.y);
}
diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * uTint, uTintK * (1.0 - vFx.z)); { float l = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(l) * vec3(0.96, 1.0, 1.0) + 0.03, uGrey * (1.0 - vFx.z * 0.6)); }`)
        .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
if (vFx.z < 0.5) { vec3 t1 = texture2D(uTile, vRest.zy * 2.6 + vRest.x).rgb - 0.5; normal = normalize(normal + vec3(t1.rg * 0.5 * vFx.y, 0.0)); }`)
        .replace('#include <opaque_fragment>', `{
    float kf = 1.0 - saturate(dot(normalize(vViewPosition), normal)), rim = kf * kf * kf;
    vec3 sunV = normalize((viewMatrix * vec4(uSunDir, 0.0)).xyz); float back = saturate(dot(normal, sunV) * 0.5 + 0.5);
    outgoingLight += (diffuseColor.rgb * 1.6 + vec3(0.32, 0.3, 0.26)) * rim * (0.25 + 0.75 * back) * mix(0.3, 0.85, vFx.y) * (1.0 - vFx.z);
    outgoingLight += diffuseColor.rgb * 0.35 * eyeWet;
    outgoingLight = mix(outgoingLight, diffuseColor.rgb * 2.6 * uGlow, vFx.x * min(1.0, uGlow));
    outgoingLight += uWarnCol * uWarn * (0.22 + 1.5 * rim) * (1.0 - 0.6 * vFx.z);
    outgoingLight = mix(outgoingLight, vec3(1.7, 1.6, 1.45), uFlash * 0.8);
}
#include <opaque_fragment>`);
    };
    mat.customProgramCacheKey = () => 'hide1';
    return mat;
}
