import test from 'node:test';
import assert from 'node:assert/strict';
import { build, diagnose, SENSE } from '../explain.js';
import { grade, VERBS, TENSES } from '../engine.js';

test('says how an irregular form is built', () => {
  assert.equal(build('tener', 'cond', '1s'), 'Stem tendr-, then the normal endings.');
  assert.equal(build('tener', 'isub', '1s'), 'From ellos tuvieron: drop -ron, add -ra.');
  assert.equal(build('tener', 'pret', '1s'), 'Stem tuv-, endings -e, -iste, -o, -imos, -isteis, -ieron. No accent.');
  assert.equal(build('decir', 'pret', '3p'), 'Stem dij-, endings -e, -iste, -o, -imos, -isteis, -eron. No accent.');
  assert.equal(build('hacer', 'part'), 'Irregular participle: hecho.');
  assert.equal(build('hacer', 'perf', '1s'), 'he + hecho. The participle is irregular.');
  assert.equal(build('ir', 'perf', '1s'), 'he + ido.');
  assert.equal(build('pedir', 'pret', '3s'), 'e turns into i, only for él and ellos.');
  assert.equal(build('dormir', 'pret', '3p'), 'o turns into u, only for él and ellos.');
  assert.equal(build('buscar', 'pret', '1s'), 'c turns into qu before é, only for yo.');
  assert.equal(build('poder', 'pres', '1s'), 'o turns into ue, except for nosotros and vosotros.');
  assert.equal(build('hacer', 'pres', '1s'), 'Only yo is irregular: hago.');
  assert.equal(build('tener', 'pres', '2s'), 'yo is tengo. Then e turns into ie, except for nosotros and vosotros.');
  assert.equal(build('ir', 'impf', '1s'), 'One of only three irregular verbs in the imperfecto: ser, ir, ver.');
  assert.equal(build('hablar', 'fut', '1s'), '');
});

test('says how the present subjunctive is built', () => {
  assert.equal(build('hablar', 'prsub', '1s'), 'From yo hablo: drop -o, add -e.');
  assert.equal(build('tener', 'prsub', '2s'), 'From yo tengo: drop -o, add -a.');
  assert.equal(build('poder', 'prsub', '1s'), 'o turns into ue, except for nosotros and vosotros.');
  assert.equal(build('dormir', 'prsub', '1p'), 'o turns into ue, and into u for nosotros and vosotros.');
  assert.equal(build('buscar', 'prsub', '1s'), 'c turns into qu before e, in every person.');
  assert.equal(build('empezar', 'prsub', '1s'), 'e turns into ie, except for nosotros and vosotros. z turns into c before e, in every person.');
  assert.equal(build('ser', 'prsub', '1s'), 'Fully irregular. Learn it as a set.');
});

test('names the slip', () => {
  const d = (x, ...a) => diagnose(grade(x, ...a), ...a);
  assert.equal(d('hacía', 'hacer', 'cond', '1s'), '“hacía” is the imperfecto (was doing, used to do).');
  assert.equal(d('he ido', 'ir', 'pret', '1s'), '“he ido” is the pretérito perfecto (time still open).');
  assert.equal(d('harías', 'hacer', 'cond', '1s'), 'Right tense, wrong person: “harías” goes with tú.');
  assert.equal(d('hacería', 'hacer', 'cond', '1s'), '“hacería” follows the regular pattern, but hacer is an exception here.');
  assert.equal(d('zzz', 'hacer', 'cond', '1s'), '“zzz” is not a form of hacer.');
  assert.equal(d('', 'hacer', 'cond', '1s'), '');
  assert.equal(d('haria', 'hacer', 'cond', '1s'), 'Right form. Mind the accent.');
});

test('never prints undefined, for any verb and tense', () => {
  for (const v of Object.keys(VERBS)) for (const t of Object.keys(TENSES)) for (const p of ['1s', '3s', '1p']) {
    assert.doesNotMatch(build(v, t, p), /undefined|null|NaN/, `${v} ${t}`);
  }
});

test('every tense has a short sense that fits any verb', () => {
  for (const t of Object.keys(TENSES)) { assert.ok(SENSE[t], t); assert.doesNotMatch(SENSE[t], /\bI\b/); }
});
