import test from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS, WORDS } from '../vocab.js';
import { check, idOf, modeFor, choices, plan, newVocab } from '../vocabulary.js';

const show = list => list.slice(0, 12).map(w => `${w.es} = ${w.fr}`).join('\n');

test('the notebooks are all there', () => {
  assert.ok(WORDS.length > 1800, `${WORDS.length} words`);
  assert.ok(TOPICS.length > 20);
});

test('every word is complete, tidy and in a real chapter', () => {
  const ids = new Set(TOPICS.map(t => t.id)), tidy = s => typeof s === 'string' && s === s.trim() && s && !/\s\s|\(\)|undefined|null/.test(s);
  const bad = WORDS.filter(w => !w.id || !tidy(w.es) || !tidy(w.fr) || !ids.has(w.t) || (w.alt ?? []).some(a => !tidy(a)) || ('note' in w && !tidy(w.note)));
  assert.equal(bad.length, 0, show(bad));
});

test('no word is there twice', () => {
  const seen = new Map(), twice = [];
  for (const w of WORDS) { if (seen.has(w.id)) twice.push(w); seen.set(w.id, w); }
  assert.equal(twice.length, 0, show(twice));
  assert.equal(new Set(WORDS.map(w => idOf(w.es) + '|' + w.fr)).size, WORDS.length);
});

test('typing exactly what the book says is right', () => {
  const bad = WORDS.filter(w => check(w.es, w) !== 'right' || (w.alt ?? []).some(a => check(a, w) !== 'right'));
  assert.equal(bad.length, 0, show(bad));
});

test('the French side is short enough to be a question', () => {
  const long = WORDS.filter(w => w.kind !== 'sent' && w.fr.length > 70);
  assert.equal(long.length, 0, show(long));
});

test('no chapter is nearly empty, and new words can always be asked', () => {
  for (const t of TOPICS) assert.ok(WORDS.filter(w => w.t === t.id).length >= 5, t.name);
  for (const w of WORDS.filter(w => !w.low && modeFor(w) === 'pick')) assert.equal(new Set(choices(w, WORDS)).size, 4, w.es);
  assert.equal(plan(newVocab(), WORDS, '2026-01-01').length, 12);
});
