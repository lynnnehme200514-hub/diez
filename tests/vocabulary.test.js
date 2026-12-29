import test from 'node:test';
import assert from 'node:assert/strict';
import { check, newVocab, loadVocab, wordsFor, modeFor, plan, choices, record, stats, idOf, twin, search, KNOWN } from '../vocabulary.js';

const seeded = (a = 1) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const W = (es, fr, t = 'fruits', more = {}) => ({ id: idOf(es), es, fr, t, ...more });
const BASE = [
  W('la piña', "l'ananas"), W('el plátano', 'la banane', 'fruits', { alt: ['la banana', 'el cambur'] }), W('la cereza', 'la cerise'),
  W('el limón', 'le citron'), W('la fresa', 'la fraise'), W('la manzana', 'la pomme'), W('la ciruela', 'la prune'),
  W('sin embargo', 'cependant', 'links'), W('al contrario', 'au contraire', 'links'), W('no obstante', 'néanmoins', 'links'),
  W('tejer', 'tricoter', 'hobbies'), W('coser', 'coudre', 'hobbies'), W('apostar', 'parier', 'hobbies'),
  W('El tren estaba muy limpio.', 'Le train était très propre.', 'travel', { kind: 'sent' }),
  W('la frutilla', 'la fraise (?)', 'fruits', { low: true }),
];

test('an answer is right with or without its article, and in any case', () => {
  assert.equal(check('la piña', BASE[0]), 'right');
  assert.equal(check('Piña', BASE[0]), 'right');
  assert.equal(check('  la  piña. ', BASE[0]), 'right');
});

test('any of the variants written in the notebook is right', () => {
  assert.equal(check('la banana', BASE[1]), 'right');
  assert.equal(check('cambur', BASE[1]), 'right');
});

test('a missing accent is a slip, not a wrong answer, but ñ is a real letter', () => {
  assert.equal(check('el platano', BASE[1]), 'accent');
  assert.equal(check('limon', BASE[3]), 'accent');
  assert.equal(check('la pina', BASE[0]), 'wrong');
});

test('the wrong gender is told apart from the wrong word', () => {
  assert.equal(check('el piña', BASE[0]), 'article');
  assert.equal(check('la limón', BASE[3]), 'article');
  assert.equal(check('la naranja', BASE[0]), 'wrong');
  assert.equal(check('', BASE[0]), 'wrong');
});

test('a word without an article in the notebook accepts one from the learner', () => {
  assert.equal(check('la tienda', W('tienda', 'magasin')), 'right');
});

test('ids stay the same when only case, accents or the article change', () => {
  assert.equal(idOf('La Piña'), idOf('piña'));
  assert.notEqual(idOf('la piña'), idOf('la pina'));
});

test('a damaged save starts fresh and a good one keeps its cards', () => {
  assert.deepEqual(loadVocab('nonsense'), newVocab());
  assert.deepEqual(loadVocab('{"v":9}'), newVocab());
  const s = newVocab(); record(s, BASE[0].id, 'right', '2026-12-29');
  assert.equal(loadVocab(JSON.stringify(s)).cards[BASE[0].id].box, 1);
});

test('uncertain readings stay out of practice until the learner confirms them', () => {
  const s = newVocab();
  assert.ok(wordsFor(BASE, s).find(w => w.es === 'la frutilla').low);
  assert.ok(!plan(s, wordsFor(BASE, s), '2026-12-29', { size: 50, fresh: 50 }).includes(idOf('la frutilla')));
  s.ok[idOf('la frutilla')] = 1;
  assert.ok(!wordsFor(BASE, s).find(w => w.es === 'la frutilla').low);
  assert.ok(plan(s, wordsFor(BASE, s), '2026-12-29', { size: 50, fresh: 50 }).includes(idOf('la frutilla')));
});

test('the learner can fix, remove and add words', () => {
  const s = newVocab();
  s.edits[idOf('la frutilla')] = { es: 'la frutilla', fr: 'la fraise (Argentine)' };
  s.gone[idOf('la ciruela')] = 1;
  s.added.push({ es: 'la sandía', fr: 'la pastèque', t: 'fruits' });
  const words = wordsFor(BASE, s);
  assert.equal(words.find(w => w.es === 'la frutilla').fr, 'la fraise (Argentine)');
  assert.ok(!words.find(w => w.es === 'la frutilla').low, 'a fixed word is trusted');
  assert.ok(!words.some(w => w.es === 'la ciruela'));
  assert.equal(words.find(w => w.es === 'la sandía').t, 'fruits');
  assert.equal(new Set(words.map(w => w.id)).size, words.length, 'ids are unique');
});

test('a first review mixes new words from all over the notebooks, never more than asked', () => {
  const s = newVocab(), words = wordsFor(BASE, s), ids = plan(s, words, '2026-12-29', { size: 20, fresh: 5 });
  assert.equal(ids.length, 5);
  assert.deepEqual(plan(s, words, '2026-12-29', { size: 20, fresh: 5 }), ids, 'the same words until they are answered');
  const many = Array.from({ length: 200 }, (_, i) => W(`palabra${i}`, `mot ${i}`, i < 100 ? 'a' : 'b'));
  const mixed = plan(s, many, '2026-12-29', { size: 20, fresh: 20 }).map(id => many.find(w => w.id === id).t);
  assert.ok(mixed.includes('a') && mixed.includes('b'));
});

test('words that are due come before new ones, oldest first', () => {
  const s = newVocab(), words = wordsFor(BASE, s);
  record(s, BASE[5].id, 'right', '2026-12-20');   // due 21st
  record(s, BASE[6].id, 'right', '2026-12-25');   // due 26th
  record(s, BASE[7].id, 'right', '2026-12-29');   // due 30th: not yet
  const ids = plan(s, words, '2026-12-29', { size: 4, fresh: 2 });
  assert.deepEqual(ids.slice(0, 2), [BASE[5].id, BASE[6].id]);
  assert.equal(ids.length, 4);
  assert.ok(ids.slice(2).every(id => !s.cards[id]), 'then new ones');
});

test('a review can be limited to one topic', () => {
  const s = newVocab(), ids = plan(s, wordsFor(BASE, s), '2026-12-29', { size: 20, fresh: 20, topic: 'links' });
  assert.deepEqual(ids, ['sin embargo', 'al contrario', 'no obstante'].map(idOf));
});

test('right answers push a word further away, wrong ones bring it back tomorrow', () => {
  const s = newVocab(), id = BASE[0].id;
  record(s, id, 'right', '2026-12-01'); assert.deepEqual([s.cards[id].box, s.cards[id].due], [1, '2026-12-02']);
  record(s, id, 'right', '2026-12-02'); assert.deepEqual([s.cards[id].box, s.cards[id].due], [2, '2026-12-05']);
  record(s, id, 'right', '2026-12-05'); assert.deepEqual([s.cards[id].box, s.cards[id].due], [3, '2026-12-12']);
  record(s, id, 'accent', '2026-12-12'); assert.deepEqual([s.cards[id].box, s.cards[id].due], [3, '2026-12-13']);
  record(s, id, 'wrong', '2026-12-13'); assert.deepEqual([s.cards[id].box, s.cards[id].due], [0, '2026-12-14']);
  assert.equal(s.cards[id].bad, 1);
});

test('practising a word before it is due does not move it further away', () => {
  const s = newVocab(), id = BASE[0].id;
  record(s, id, 'right', '2026-12-01'); record(s, id, 'right', '2026-12-02');
  record(s, id, 'right', '2026-12-03');
  assert.deepEqual([s.cards[id].box, s.cards[id].due], [2, '2026-12-05']);
  record(s, id, 'wrong', '2026-12-03');
  assert.equal(s.cards[id].box, 0, 'but a miss always counts');
});

test('when nothing is due and nothing is new, the weakest words come back for practice', () => {
  const s = newVocab(), words = wordsFor(BASE.slice(0, 4), s);
  for (const w of words) record(s, w.id, 'right', '2026-12-29');
  record(s, words[2].id, 'wrong', '2026-12-29');
  const ids = plan(s, words, '2026-12-29', { size: 3, fresh: 3 });
  assert.equal(ids.length, 3);
  assert.equal(ids[0], words[2].id);
});

test('new words are picked from a list, later ones are typed, long ones are judged by the learner', () => {
  assert.equal(modeFor(BASE[0], undefined), 'pick');
  assert.equal(modeFor(BASE[0], { box: 0 }), 'pick');
  assert.equal(modeFor(BASE[0], { box: 1 }), 'type');
  assert.equal(modeFor(BASE[13], { box: 3 }), 'flip');
  assert.equal(modeFor(W('andar: anduve, anduviste, anduvo', 'marcher (passé simple)'), { box: 2 }), 'flip');
});

test('the four choices hold the right answer once and come from the same topic when they can', () => {
  const words = wordsFor(BASE, newVocab());
  for (let i = 0; i < 30; i++) {
    const c = choices(BASE[0], words, seeded(i), 4);
    assert.equal(c.length, 4);
    assert.equal(new Set(c).size, 4);
    assert.equal(c.filter(x => x === 'la piña').length, 1);
    assert.ok(!c.includes('la frutilla'), 'never an uncertain reading');
    assert.ok(c.every(x => words.find(w => w.es === x).t === 'fruits'));
  }
  const few = choices(BASE[10], words, seeded(3), 4);
  assert.equal(few.length, 4, 'a small topic borrows from the others');
});

test('the figures count what is due, new and known', () => {
  const s = newVocab(), words = wordsFor(BASE, s);
  for (const d of ['2026-12-01', '2026-12-02', '2026-12-05']) record(s, BASE[0].id, 'right', d);
  record(s, BASE[1].id, 'right', '2026-12-28');
  const n = stats(s, words, '2026-12-29');
  assert.equal(KNOWN, 3);
  // The first word is known and due again on the 12th; the second is due today.
  assert.deepEqual(n, { total: 14, fresh: 12, due: 2, known: 1, check: 1 });
  assert.deepEqual(stats(s, words, '2026-12-29', 'links'), { total: 3, fresh: 3, due: 0, known: 0, check: 0 });
});

test('two words with the same meaning are never offered against each other', () => {
  const words = [W('sin embargo', 'cependant', 'links'), W('no obstante', 'cependant / néanmoins', 'links'), W('además', 'de plus', 'links'), W('por eso', "c'est pourquoi", 'links'), W('aunque', 'bien que', 'links')];
  for (let i = 0; i < 20; i++) assert.ok(!choices(words[0], words, seeded(i), 4).includes('no obstante'));
});

test('the other choices look like the right one: verbs with verbs, nouns with nouns', () => {
  const words = [W('soñar', 'rêver', 'x'), W('la cama', 'le lit', 'x'), W('el sueño', 'le rêve', 'x'), W('dormir', 'dormir (fr)', 'x'), W('roncar', 'ronfler', 'x'), W('acostarse', 'se coucher', 'y')];
  for (let i = 0; i < 20; i++) assert.deepEqual(choices(words[0], words, seeded(i), 4).sort(), ['acostarse', 'dormir', 'roncar', 'soñar']);
});

test('a synonym from the notebooks is recognised instead of being called wrong', () => {
  const words = [W('sin embargo', 'cependant', 'links'), W('no obstante', 'cependant / néanmoins', 'links'), W('además', 'de plus', 'links')];
  assert.equal(twin('No obstante', words[0], words).es, 'no obstante');
  assert.equal(twin('además', words[0], words), null);
  assert.equal(twin('', words[0], words), null);
});

test('a word the learner already knows can jump ahead', () => {
  const s = newVocab(), id = BASE[0].id;
  record(s, id, 'easy', '2026-12-01');
  assert.ok(s.cards[id].box >= KNOWN);
  assert.equal(s.cards[id].due, '2026-12-16');
  record(s, id, 'easy', '2026-12-16');
  assert.equal(s.cards[id].due, '2027-01-15', 'and keeps moving away');
});

test('swear words stay in their own chapter', () => {
  const rude = W('joder', 'putain', 'swear', { rude: true }), words = [...BASE, rude], s = newVocab();
  assert.ok(!plan(s, words, '2026-12-29', { size: 99, fresh: 99 }).includes(rude.id));
  assert.ok(plan(s, words, '2026-12-29', { size: 99, fresh: 99, topic: 'swear' }).includes(rude.id));
  for (let i = 0; i < 20; i++) assert.ok(!choices(BASE[10], words, seeded(i), 4).includes('joder'));
});

test('searching finds a word in either language, with or without accents', () => {
  assert.deepEqual(search(BASE, 'platano').map(w => w.es), ['el plátano']);
  assert.deepEqual(search(BASE, 'CEPENDANT').map(w => w.es), ['sin embargo']);
  assert.deepEqual(search(BASE, 'cambur').map(w => w.es), ['el plátano'], 'variants count');
  assert.deepEqual(search(BASE, ' '), []);
  assert.equal(search([W('contar', 'compter'), W('el cuento', 'le conte'), W('con', 'avec')], 'con')[0].es, 'con', 'an exact word comes first');
});
