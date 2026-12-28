// Every creature in the game. A new one is a file in this folder and a line here (docs/ADDING_CREATURES.md); nothing else.
import burrl from './burrl.js';
import kilnhorn from './kilnhorn.js';
import dewsnout from './dewsnout.js';
import skirl from './skirl.js';
import brackjaw from './brackjaw.js';
import wickwing from './wickwing.js';
import oldsnarl from './oldsnarl.js';

export const LIST = [burrl, kilnhorn, dewsnout, skirl, brackjaw, wickwing, oldsnarl];
export const CREATURES = Object.fromEntries(LIST.map(c => [c.id, c]));
