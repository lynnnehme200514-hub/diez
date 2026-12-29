import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, verbRound, wordRound, tensesAt, fallTime, multiplier, LIVES } from '../game.js';
import { PERSONS, TENSES, accepted, conj } from '../engine.js';
import { idOf } from '../vocabulary.js';

const seeded = (a = 1) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const W = (es, fr, t = 'fruits', more = {}) => ({ id: idOf(es), es, fr, t, ...more });
const WORDS = [W('la piña', "l'ananas"), W('la cereza', 'la cerise'), W('el limón', 'le citron'), W('la fresa', 'la fraise'), W('tejer', 'tricoter', 'hobbies'),
  W('la frutilla', 'la fraise (?)', 'fruits', { low: true }), W('El tren estaba muy limpio.', 'Le train était très propre.', 'travel', { kind: 'sent' })];

test('the first shelves are the three clear times, and the rest arrive level by level', () => {
  assert.deepEqual(tensesAt(1), ['pres', 'pret', 'fut']);
  assert.deepEqual(tensesAt(2), ['pres', 'pret', 'fut', 'impf', 'cond']);
  assert.equal(tensesAt(5).length, 11);
  assert.deepEqual(tensesAt(40), tensesAt(5));
  assert.ok(!tensesAt(5).includes('part'));
});

test('a verb book has exactly one shelf where it belongs', () => {
  for (let level = 1; level <= 6; level++) for (let seed = 0; seed < 300; seed++) {
    const r = verbRound(level, seeded(seed * 7 + level), { vos: true });
    assert.equal(r.options.length, 3);
    assert.equal(new Set(r.options).size, 3);
    assert.ok(r.options.every(t => tensesAt(level).includes(t)), `level ${level} uses only its own tenses`);
    assert.equal(r.options[r.answer], r.want);
    assert.equal(r.text, conj(r.sub, r.want, r.person));
    for (const t of r.options) if (t !== r.want) {
      assert.ok(!PERSONS.some(p => accepted(r.sub, t, p).includes(r.text)), `${r.text} (${r.sub}) could also sit on ${t}`);
    }
  }
});

test('vosotros stays out unless the learner practises it', () => {
  for (let seed = 0; seed < 300; seed++) assert.notEqual(verbRound(5, seeded(seed), { vos: false }).person, '2p');
});

test('later levels really use the new tenses', () => {
  const seen = new Set();
  for (let seed = 0; seed < 300; seed++) seen.add(verbRound(5, seeded(seed), { vos: false }).want);
  for (const t of Object.keys(TENSES)) if (t !== 'part') assert.ok(seen.has(t), `${t} never came up`);
});

test('a word book asks the meaning and offers three words, one of them right', () => {
  for (let seed = 0; seed < 100; seed++) {
    const r = wordRound(WORDS, seeded(seed));
    const w = WORDS.find(x => x.id === r.id);
    assert.equal(r.text, w.fr);
    assert.equal(r.options.length, 3);
    assert.equal(r.options[r.answer], w.es);
    assert.ok(!w.low && w.kind !== 'sent', 'only short, certain words fly');
    assert.ok(!r.options.includes('la frutilla'));
  }
  assert.equal(wordRound(WORDS.slice(0, 2), seeded(1)), null, 'too few words to play');
});

test('swear words never fly by', () => {
  const words = [...WORDS, W('joder', 'putain', 'swear', { rude: true })];
  for (let seed = 0; seed < 100; seed++) { const r = wordRound(words, seeded(seed)); assert.ok(!r.options.includes('joder')); }
});

test('placing a book scores, and a run of right answers multiplies the points', () => {
  assert.deepEqual([1, 4, 5, 9, 10, 500].map(multiplier), [1, 1, 2, 2, 3, 5]);
  const g = createGame({ mode: 'verb', rng: seeded(4) });
  let total = 0;
  for (let i = 1; i <= 6; i++) {
    const r = g.next(), res = g.answer(r.answer);
    assert.ok(res.ok);
    assert.equal(res.gained, 10 * multiplier(i) * (r.gold ? 2 : 1));
    total += res.gained;
  }
  assert.equal(g.score, total);
  assert.equal(g.combo, 6);
  assert.equal(g.lives, LIVES);
});

test('a wrong shelf or a dropped book costs a candle, ends the run and is kept for the end', () => {
  const g = createGame({ mode: 'verb', rng: seeded(9) });
  g.answer(g.next().answer);
  const r = g.next(), wrong = (r.answer + 1) % 3, res = g.answer(wrong);
  assert.equal(res.ok, false);
  assert.equal(res.right, r.options[r.answer]);
  assert.equal(g.combo, 0);
  assert.equal(g.top, 1);
  assert.equal(g.lives, LIVES - 1);
  assert.deepEqual(g.misses[0], { text: r.text, sub: r.sub, right: r.want, gave: r.options[wrong], want: r.want });
  g.next(); g.answer(-1);
  assert.equal(g.misses[1].gave, null);
  assert.equal(g.over, false);
  g.next(); g.answer(-1);
  assert.equal(g.lives, 0);
  assert.equal(g.over, true);
});

test('every eight books the level rises and the books fall faster, down to a floor', () => {
  const g = createGame({ mode: 'verb', rng: seeded(2) });
  for (let i = 0; i < 8; i++) { assert.equal(g.level, 1); g.answer(g.next().answer); }
  assert.equal(g.level, 2);
  assert.ok(fallTime(2) < fallTime(1));
  assert.ok(fallTime(1) >= 7, 'time to read three shelves at the start');
  assert.equal(fallTime(60), fallTime(99));
  assert.ok(fallTime(99) >= 3);
});

test('missed words carry their id, so they can come back in the vocabulary review', () => {
  const g = createGame({ mode: 'word', words: WORDS, rng: seeded(5) });
  const r = g.next(); g.answer(-1);
  assert.equal(g.misses[0].id, r.id);
  assert.equal(g.misses[0].right, WORDS.find(w => w.id === r.id).es);
});
