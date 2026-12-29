import test from 'node:test';
import assert from 'node:assert/strict';
import { pack, unpack, KEYS } from '../backup.js';

const store = (o = {}) => ({ o, getItem: k => o[k] ?? null, setItem: (k, v) => { o[k] = String(v); }, removeItem: k => { delete o[k]; } });
const DIEZ = JSON.stringify({ v: 1, done: 3, cards: { 'hacer.pret.1s': { box: 2 } }, days: { '2026-12-01': { done: true } } });

test('one backup holds every book: verbs, vocabulary, game and writing', () => {
  const from = store({ diez: DIEZ, 'diez-vocab': '{"v":1,"cards":{"piña":{"box":1}}}', 'diez-game': '{"best":{"verb":90}}', 'loteria-escritura': '{"textos":[1]}', other: 'secret' });
  const text = pack(from), to = store({ diez: '{}' });
  assert.ok(!text.includes('secret'), 'nothing from outside the app');
  assert.equal(unpack(text, to), true);
  for (const k of KEYS) assert.equal(to.o[k] ?? null, from.o[k] ?? null, k);
});

test('a backup copied from the older version still works and leaves the new books alone', () => {
  const to = store({ 'diez-vocab': '{"v":1,"cards":{"a":{}}}' });
  assert.equal(unpack(DIEZ, to), true);
  assert.equal(to.o.diez, DIEZ);
  assert.equal(to.o['diez-vocab'], '{"v":1,"cards":{"a":{}}}');
});

test('anything else is refused and changes nothing', () => {
  for (const bad of ['', 'hello', '{}', '[]', '{"v":1}', '{"app":"diez","books":{"diez":"broken"}}', DIEZ.slice(0, -4)]) {
    const to = store({ diez: DIEZ });
    assert.equal(unpack(bad, to), false, bad);
    assert.deepEqual(to.o, { diez: DIEZ });
  }
});
