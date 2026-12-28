// The light of each season (engine/Renderer.js): sky, sun, fog, and what the wood is coloured. Colours as a picker shows them.
export const MOODS = {
    day:    { skyHigh: 0x4a8ec2, skyLow: 0xd8e6d4, fogNear: 30, fogFar: 105, sun: 0xffe9bd, sunI: 2.2, hemiSky: 0xcfe2ee, hemiGround: 0x7d7a4e, hemiI: 0.92, exposure: 1.02, cloud: 0.55, dir: [20, 22, 12] },
    spring: { skyHigh: 0x3f86bd, skyLow: 0xe6e6c4, fogNear: 26, fogFar: 108, sun: 0xffe4bc, sunI: 1.95, hemiSky: 0xc6e0ea, hemiGround: 0x7c7c48, hemiI: 0.86, exposure: 0.95, cloud: 0.55, dir: [22, 15, 14] },
    summer: { skyHigh: 0x2f7cc4, skyLow: 0xf0ddb0, fogNear: 30, fogFar: 115, sun: 0xffd890, sunI: 2.1, hemiSky: 0xd2e2ea, hemiGround: 0x8a7440, hemiI: 0.86, exposure: 0.95, cloud: 0.4, dir: [18, 20, -14] },
    autumn: { skyHigh: 0x5b7396, skyLow: 0xf0c08c, fogNear: 22, fogFar: 96, sun: 0xffb878, sunI: 2.0, hemiSky: 0xd8cfd2, hemiGround: 0x7e5636, hemiI: 0.86, exposure: 1.04, cloud: 0.65, dir: [-22, 12, 14] },
    frost:  { skyHigh: 0x6f94bd, skyLow: 0xe4e4ea, fogNear: 18, fogFar: 88, sun: 0xffe6d2, sunI: 1.9, hemiSky: 0xd6e2f4, hemiGround: 0x8c909c, hemiI: 1.05, exposure: 0.98, cloud: 0.8, dir: [-20, 13, -12] },
    // While Old Snarl is up.
    snarl:  { skyHigh: 0x2c3a40, skyLow: 0xb08a58, fogNear: 20, fogFar: 74, sun: 0xffa860, sunI: 1.7, hemiSky: 0x93a4a0, hemiGround: 0x5a4a34, hemiI: 0.74, exposure: 1.06, cloud: 0.95, dir: [20, 12, 12] },
};
/** What grows, by season: leaves of each kind of tree, grass (three tints), ground, and what drifts on the air. */
export const GROWTH_COLOURS = {
    spring: { oak: [0x7fae3e, 0x96bf4a, 0x659a3a], birch: [0xb6cf5a, 0xc8da6e, 0x9cc04e], willow: [0x9cba58, 0xaac662, 0x88aa50], snarl: [0x4c7a42, 0x5c8a48, 0x3e6a3c], ember: [0xd8783a, 0xe89048, 0xc05a30], grass: [0x6c9440, 0x86a54a, 0x557c3a], ground: 1, air: 0xffd9e6, flowers: [0xfff4da, 0xffd24a, 0xc99aff, 0xff9aa8] },
    summer: { oak: [0x5f8f34, 0x73a03c, 0x4c7c2e], birch: [0x8fb144, 0xa2c04e, 0x7a9f3c], willow: [0x7c9c42, 0x8aaa4a, 0x6b8c3a], snarl: [0x3c6636, 0x4a743c, 0x305a32], ember: [0xe0662a, 0xf08038, 0xb84a24], grass: [0x8a9444, 0xa8a450, 0x70843c], ground: 0.8, air: 0xffe9a0, flowers: [0xffffff, 0xffb02e, 0xff6a5a, 0xffe27a] },
    autumn: { oak: [0xc8702c, 0xd98a34, 0xa8522a], birch: [0xe6b63a, 0xf0c850, 0xd09a2e], willow: [0xc0a048, 0xceb054, 0xa88a40], snarl: [0x8a4a34, 0x9c5a38, 0x6e3a30], ember: [0xb03a24, 0xcc4c2c, 0x8c2e22], grass: [0xb09448, 0xc4a854, 0x94803e], ground: 0.45, air: 0xe8923a, flowers: [0xe8d8b0, 0xd06a3a, 0xc89a4a, 0xf0e0c0] },
    frost:  { oak: [0xc6d4d6, 0xdce6e8, 0xa8babe], birch: [0xe2eaec, 0xf2f6f6, 0xc8d4d8], willow: [0xc0d0ce, 0xd0dedc, 0xaabcbc], snarl: [0x7c94a0, 0x94aab4, 0x66808c], ember: [0xc87850, 0xe09468, 0xa05c44], grass: [0xb4c4b8, 0xd0dad2, 0x9cb0a6], ground: 0.0, air: 0xffffff, flowers: [0xffffff, 0xcfe6ff, 0xe6dcff, 0xffffff] },
};
