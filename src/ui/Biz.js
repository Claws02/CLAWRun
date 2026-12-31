// ============================================================
// BIZ: where the game meets the code it shares with CLAW's other games (src/biz): counting, sharing, moving saves. None of it is
// needed to play, so it is loaded once the title is up, and if it can't be, nothing else is missing.
//   boot(search)   once, when the title is up
//   mark(what)     a number for the private player counts: 'first' (you went out to play), 'finish' (an old one bowed), 'share'
//   shareIt(host, result, cls)   puts a Share button at the end of `host`, if sharing is on
// ============================================================
import { SITE } from '../site.js';
import { homeLink } from '../biz/address.js';

let count = null, lib = null; const early = [];
export const mark = what => { if (count) count.mark(what); else if (early.length < 40) early.push(what); };
function said(text) { document.querySelector('.biz-said')?.remove(); const d = document.createElement('div'); d.className = 'biz-said'; d.setAttribute('role', 'status'); d.textContent = text; document.body.append(d); setTimeout(() => d.remove(), 2600); }
async function share() { if (!SITE.on.share) return null; if (!lib) { const S = await import('../biz/share.js'); S.setup({ say: said, look: { back: '#17241d', ink: '#f1e3c6', bright: '#f2a93b', font: "'Alegreya Sans', 'Trebuchet MS', sans-serif", head: 'Grenze, Georgia, serif' }, onShared: () => mark('share') }); lib = S; } return lib; }
export function shareIt(host, r, cls = '') { if (!SITE.on.share) return; share().then(S => { if (S && host.isConnected) host.append(S.button({ title: 'Snarlwood', line: 'Who would you be?', link: homeLink('share'), ...r }, { cls: `share-btn ${cls}` })); }).catch(() => { /* no Share button, and nothing else missing */ }); }
export function boot(search) {
    const go = async () => {
        try { await share(); } catch (e) { /* a Share button tries again itself */ }
        try { if (SITE.on.counts && SITE.counts) { const C = await import('../biz/count.js'); C.start(search); count = C; early.splice(0).forEach(C.mark); } else { count = { mark() {} }; early.length = 0; } } catch (e) { /* not counted */ }
        try { if (SITE.on.move) (await import('../biz/handoff.js')).leave(); } catch (e) { /* the old address stays the game */ }
    };
    if (globalThis.requestIdleCallback) requestIdleCallback(go, { timeout: 4000 }); else setTimeout(go, 1200);
}
/** A world brought from the game's old address goes in place before anything reads it (src/biz/handoff.js; off until SITE.on.move). */
export async function arrived() { if (!/[#&]save=/.test(location.hash)) return false; try { return (await (await import('../biz/handoff.js')).arrive()) === 'kept'; } catch (e) { return false; } }
