import test from 'node:test';
import assert from 'node:assert/strict';
import { SENTENCES, FOCUS, WHY, WARMUP_VERBS, parse } from '../data.js';
import { tile } from '../tile.js';
import { VERBS, TENSES, PERSONS } from '../engine.js';

// The tenses each code trains. A sentence filed under the wrong code would show
// the wrong explanation, so every gap is checked against this.
const EXPECT = {
  Q1: ['prsub'], Q2: ['prsub'], Q3: ['prsub'], Q4: ['prsub'],
  P1: ['pret'], P2: ['pret'], I1: ['impf'], I2: ['impf'], F1: ['perf'], F2: ['perf'], L1: ['plup'],
  R1: ['pres'], R2: ['pres', 'fut'], U1: ['fut'], U2: ['fut'], S1: ['isub', 'cond'], C2: ['cond'], C3: ['cond'],
  S2: ['isub'], S3: ['isub'], S4: ['isub'], H1: ['psub', 'condp'], H2: ['psub', 'cond'],
};

test('parse splits text, gaps and the signal word', () => {
  const s = parse('S1', 'No hay pan.» [Si] {haber.isub.3s:} pan, lo {comer.cond.1s}.|If there were bread, I would eat it.');
  assert.equal(s.lead, 'No hay pan.');
  assert.deepEqual(s.gaps.map(g => [g.v, g.t, g.p, g.who]), [['haber', 'isub', '3s', ''], ['comer', 'cond', '1s', 'yo']]);
  assert.deepEqual(s.signal, ['Si']);
  assert.equal(s.full, 'Si hubiera pan, lo comería.');
  assert.equal(s.en, 'If there were bread, I would eat it.');
});

test('a gap that opens the sentence is capitalised', () => {
  assert.equal(parse('U2', '¿{estar.fut.3s} en casa?|Can he be home?').full, '¿Estará en casa?');
});

test('every sentence is well formed and filed under the right code', () => {
  for (const s of SENTENCES) {
    assert.ok(WHY[s.code], s.full);
    assert.ok(s.en.length > 5, s.full);
    assert.ok(s.gaps.length >= 1 && s.gaps.length <= 2, s.full);
    assert.match(s.full, /[.?!]$/, s.full);
    assert.doesNotMatch(s.full, /[{}[\]»|]/, s.full);
    for (const g of s.gaps) {
      assert.ok(VERBS[g.v], `${g.v} in ${s.full}`);
      assert.ok(PERSONS.includes(g.p), s.full);
      for (const t of g.t.split('/')) assert.ok(TENSES[t], s.full);
      assert.ok(EXPECT[s.code].includes(g.t.split('/')[0]), `${s.code} ${g.t}: ${s.full}`);
    }
  }
});

test('the present subjunctive has its own sentences, for each kind of trigger', () => {
  for (const code of ['Q1', 'Q2', 'Q3', 'Q4']) assert.ok(SENTENCES.filter(s => s.code === code).length >= 10, code);
});

test('no two topics share a tile', () => {
  const art = FOCUS.map(f => tile(f.id).replace(/class="tile [^"]*"/, m => m.includes('solid') ? 'solid ' + f.group : f.group));
  assert.equal(new Set(art).size, FOCUS.length);
});

test('no sentence appears twice', () => {
  assert.equal(new Set(SENTENCES.map(s => s.id)).size, SENTENCES.length);
});

test('every focus has enough to practise', () => {
  for (const f of FOCUS) {
    const n = SENTENCES.filter(s => f.codes.includes(s.code)).length;
    assert.ok(n >= 10, `${f.id} has ${n} sentences`);
    assert.ok(f.forms.v.length * f.forms.t.length >= 5, f.id);
    for (const v of f.forms.v) assert.ok(VERBS[v], `${f.id} ${v}`);
    for (const t of f.forms.t) assert.ok(TENSES[t], `${f.id} ${t}`);
    assert.ok(f.title && f.lead && f.trap && f.rows.length >= 2, f.id);
  }
});

test('every sentence code belongs to a focus', () => {
  const used = new Set(FOCUS.flatMap(f => f.codes));
  for (const s of SENTENCES) assert.ok(used.has(s.code), s.code);
});

test('warm-up verbs exist and work in every person', () => {
  for (const v of WARMUP_VERBS) assert.ok(VERBS[v] && !VERBS[v].solo, v);
});
