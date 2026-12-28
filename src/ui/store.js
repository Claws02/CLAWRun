// The save: one world, kept in this browser, with the one before it beside it. Never throws; `store.ok` is false when nothing can be kept.
import { mendSave } from '../sim/world.js';
const KEY = 'snarlwood.save', OLD = 'snarlwood.save.before';
export const store = { ok: true,
    load() { for (const k of [KEY, OLD]) { try { const s = mendSave(JSON.parse(localStorage.getItem(k))); if (s) return s; } catch (e) { /* unreadable: try the one before */ } } return null; },
    keep(save) { try { const was = localStorage.getItem(KEY); localStorage.setItem(KEY, JSON.stringify(save)); if (was && mendSave(JSON.parse(was))) localStorage.setItem(OLD, was); this.ok = true; } catch (e) { this.ok = false; } },
    clear() { try { localStorage.removeItem(KEY); localStorage.removeItem(OLD); } catch (e) { /* no storage */ } },
};
