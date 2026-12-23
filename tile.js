// The azulejos. Each topic has its own tile; the corners of any two
// neighbours join into full circles, so the wall always reads as one pattern.

import { FOCUS } from './data.js';

const turn = (n, shape) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${360 / n * i} 50 50)">${shape}</g>`).join('');

// a: main colour, b: accent, w: ground
const MOTIF = [
  '<rect class="a" x="31" y="31" width="38" height="38"/><rect class="a" x="31" y="31" width="38" height="38" transform="rotate(45 50 50)"/><circle class="b" cx="50" cy="50" r="10"/>',
  turn(4, '<path class="a" d="M50 50C38 38 40 22 50 14C60 22 62 38 50 50Z"/>') + '<circle class="b" cx="50" cy="50" r="7"/>',
  '<path class="a" d="M50 14L86 50L50 86L14 50Z"/><path class="w" d="M50 26L74 50L50 74L26 50Z"/><path class="b" d="M50 37L63 50L50 63L37 50Z"/>',
  '<path class="a" d="M41 16h18v25h25v18H59v25H41V59H16V41h25Z"/><circle class="b" cx="50" cy="50" r="9"/>',
  turn(8, '<path class="a" d="M50 46C44 36 46 24 50 18C54 24 56 36 50 46Z"/>') + '<circle class="b" cx="50" cy="50" r="6"/>',
  turn(4, '<path class="a" d="M50 50V16L72 28Z"/>') + '<circle class="b" cx="50" cy="50" r="8"/>',
  turn(4, '<circle class="a" cx="50" cy="35" r="15"/>') + '<circle class="w" cx="50" cy="50" r="13"/><circle class="b" cx="50" cy="50" r="8"/>',
  '<circle class="a" cx="50" cy="50" r="32"/><circle class="w" cx="50" cy="50" r="23"/>' + turn(6, '<circle class="b" cx="50" cy="35" r="5"/>') + '<circle class="a" cx="50" cy="50" r="8"/>',
  // The ninth is for the seventeenth topic: eight drawings, glazed two ways, give sixteen.
  turn(4, '<path class="a" d="M50 50C50 30 62 18 80 20C82 38 70 50 50 50Z"/>') + '<circle class="b" cx="50" cy="50" r="9"/>',
];

const corner = turn(4, '<path class="k" d="M0 0H30A30 30 0 0 1 0 30Z"/><path class="w" d="M0 0H21A21 21 0 0 1 0 21Z"/><path class="k" d="M0 0H12A12 12 0 0 1 0 12Z"/>');

/** kind: 'full' is glazed, 'line' is the drawing before the colour goes on. */
export function tile(focusId, kind = 'full') {
  const i = Math.max(0, FOCUS.findIndex(f => f.id === focusId));
  const solid = i >= 8 && i < 16 ? ' solid' : '';
  return `<svg viewBox="0 0 100 100" class="tile ${kind} ${FOCUS[i].group}${solid}" aria-hidden="true"><rect class="g" width="100" height="100"/>${corner}${MOTIF[i < 16 ? i % 8 : 8]}</svg>`;
}
