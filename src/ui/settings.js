// What the player has set, kept between visits. Safe where storage is blocked: it just forgets.
const KEY = 'snarlwood.settings', DEF = { music: 0.7, sound: 1, buzz: true, calm: false, leftHand: false, picture: 'auto' };
let had = {}; try { had = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* first visit, or no storage */ }
if (had.calm === undefined && typeof matchMedia === 'function') DEF.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const settings = { ...DEF }; for (const k in DEF) if (typeof had[k] === typeof DEF[k]) settings[k] = had[k];
const ears = [];
export function set(k, v) { settings[k] = v; try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (e) { /* no storage */ } ears.forEach(f => f(k, v)); }
export const onSetting = f => ears.push(f);
