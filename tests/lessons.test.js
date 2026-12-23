import test from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS } from '../lessons.js';
import { VERBS, TENSES, PERSONS, isIrregular, conj } from '../engine.js';

const listed = l => l.exceptions.flatMap(g => g.verbs ?? []);

test('there is a lesson for every time the app trains', () => {
  const covered = new Set(LESSONS.flatMap(l => l.tenses));
  for (const t of Object.keys(TENSES)) assert.ok(covered.has(t), t);
  assert.equal(new Set(LESSONS.map(l => l.id)).size, LESSONS.length);
});

test('every lesson says when, how, shows examples and the usual mistake', () => {
  for (const l of LESSONS) {
    assert.ok(l.title && l.es && l.group && l.what, l.id);
    assert.ok(l.when.length >= 2, l.id);
    assert.ok(l.how.length >= 1, l.id);
    assert.ok(l.examples.length >= 3, l.id);
    assert.ok(l.trap, l.id);
  }
});

test('a verb listed as an exception really is one', () => {
  for (const l of LESSONS) {
    if (!l.exceptionsOf) { assert.equal(listed(l).length, 0, l.id); continue; }
    for (const v of listed(l)) {
      assert.ok(VERBS[v], `${l.id}: ${v}`);
      assert.ok(isIrregular(v, l.exceptionsOf), `${l.id}: ${v} is regular`);
    }
  }
});

test('no exception is left out of its lesson', () => {
  for (const t of ['pres', 'prsub', 'pret', 'impf', 'fut', 'cond', 'isub', 'part']) {
    const lessons = LESSONS.filter(l => l.exceptionsOf === t);
    assert.ok(lessons.length, `no lesson for ${t}`);
    const all = new Set(lessons.flatMap(listed));
    const missing = Object.keys(VERBS).filter(v => isIrregular(v, t) && !all.has(v));
    assert.deepEqual(missing, [], `${t}: ${missing.join(', ')}`);
  }
});

test('the forms shown for exceptions can be built', () => {
  for (const l of LESSONS) for (const g of l.exceptions) {
    assert.ok(g.title, l.id);
    for (const p of g.show ?? []) assert.ok(p === 'part' || PERSONS.includes(p), l.id);
    if (g.verbs) assert.ok(g.show?.length, `${l.id}: ${g.title}`);
    else assert.ok(g.rows?.length || g.note, `${l.id}: ${g.title}`);
    for (const v of g.verbs ?? []) for (const p of g.show) {
      assert.ok(conj(v, g.tense ?? l.exceptionsOf, p === 'part' ? '1s' : p));
    }
  }
});
