// ============================================================
// SITE: where this game lives, and which business features are on.
//
// MOVING THE GAME: change `home` and nothing else (the old address stays in
// `old`), then run  node qa/biz/stamp.mjs  so the pages' preview tags say the same
// (GitHub does it for you on a branch: .github/workflows/address.yml).
// The servers' ALLOWED_ORIGINS must hold the new address too: docs/GO_LIVE.md in CLAWGames.
// The iPhone app's bundle ID and saved progress don't depend on any of this.
//
// Everything here is public. No secrets.
// ============================================================
export const SITE = {
    game: 'snarlwood',                     // its name to our own servers: never change it
    name: 'Snarlwood',
    save: 'snarlwood.',                    // what this game's saves start with (ui/store.js, ui/settings.js)
    home: 'https://claws02.github.io/CLAWRun/',
    old: ['https://claws02.github.io/CLAWRun/'],
    art: 'assets/share/home.jpg',          // the picture on a shared result that has none of its own

    // Each feature's own switch. Payments, ads and moving saves stay off until Caleb says so.
    on: { links: true, share: true, counts: true, move: false, pass: false, ads: false },

    // The counting server (cloudflare/count-worker in CLAWGames). Empty: nothing is counted, sent or kept.
    counts: 'https://claw-count.calebtlawson.workers.dev',

    // No rooms here, so nothing to sell a Host Pass for: the switch is only here because every game has the same ones.
    pass: { url: '', key: null, price: '', paddle: { env: 'sandbox', token: '', price: '' } },

    // Moving saves: is the copy arriving from the old address later than the one here? A world doesn't say when it was last
    // played, so a world that is here already always stays.
    newer: () => false,
};
