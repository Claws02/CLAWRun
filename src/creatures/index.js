// Every creature in the game. A new one is a file in this folder and a line here (docs/ADDING_CREATURES.md); nothing else.
import burrl from './burrl.js';
import kilnhorn from './kilnhorn.js';
import dewsnout from './dewsnout.js';
import skirl from './skirl.js';
import brackjaw from './brackjaw.js';
import wickwing from './wickwing.js';
import thornlope from './thornlope.js';
import ashrill from './ashrill.js';
import mirrack from './mirrack.js';
import tumblejack from './tumblejack.js';
import hoarback from './hoarback.js';
import shiverel from './shiverel.js';
import oldsnarl from './oldsnarl.js';
import oldswelter from './oldswelter.js';
import oldmizzle from './oldmizzle.js';
import oldrime from './oldrime.js';
import lull from './lull.js';
import nan from './nan.js';

export const LIST = [burrl, kilnhorn, dewsnout, skirl, brackjaw, wickwing, thornlope, ashrill, mirrack, tumblejack, hoarback, shiverel, oldsnarl, oldswelter, oldmizzle, oldrime, lull, nan];
export const CREATURES = Object.fromEntries(LIST.map(c => [c.id, c]));
/** Those you can meet, fight and win over. */
export const WILD = LIST.filter(c => !c.guardian && !c.folk);
