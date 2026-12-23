import test from 'node:test';
import assert from 'node:assert/strict';
import { newState, load, isoDay, addDays, focusFor, createSession, wall, mixups, stubborn, accuracy, SESSION } from '../session.js';
import { FOCUS, SENTENCES } from '../data.js';
import { TENSES } from '../engine.js';
import { conj, grade, accepted } from '../engine.js';

// Small seeded generator, so a failing run can be repeated.
const seeded = (a = 1) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 2 ** 32; };
const gapsOf = item => item.kind === 'sent' ? item.s.gaps : [item.gap];
const right = item => gapsOf(item).map(g => grade(conj(g.v, g.t.split('/')[0], g.p), g.v, g.t, g.p));
const wrong = item => gapsOf(item).map(g => grade('zzz', g.v, g.t, g.p));

function play(state, date, answer, rng = seeded(), step = 9) {
  const s = createSession(state, date, rng), seen = [];
  for (let sec = 0; ; sec += step) {
    const item = s.next(sec);
    if (!item) break;
    seen.push({ item, sec });
    if (item.kind !== 'rule') s.record(item, answer(item, seen.length));
  }
  s.finish(SESSION);
  return seen;
}

test('days are local dates and add up across months', () => {
  assert.equal(isoDay(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-03-28', 2), '2026-03-30');
});

test('a session ends at ten minutes and not before', () => {
  const s = createSession(newState(), '2026-12-13', seeded());
  assert.equal(SESSION, 600);
  assert.ok(s.next(599));
  assert.equal(s.next(600), null);
});

test('the session opens with one verb in eight times, same person', () => {
  const first = play(newState(), '2026-12-13', right).slice(0, 8).map(x => x.item);
  assert.deepEqual(first.map(i => i.gap.t), ['pres', 'perf', 'pret', 'impf', 'fut', 'cond', 'prsub', 'isub']);
  assert.equal(new Set(first.map(i => i.gap.v + i.gap.p)).size, 1);
});

test('the topic card is shown once, before its exercises', () => {
  const seen = play(newState(), '2026-12-13', right);
  assert.equal(seen.filter(x => x.item.kind === 'rule').length, 1);
  assert.equal(seen.find(x => x.item.phase === 'focus').item.kind, 'rule');
});

test('the last block is all si sentences', () => {
  const si = play(newState(), '2026-12-13', right).filter(x => x.item.phase === 'si');
  assert.ok(si.length >= 5);
  for (const { item } of si) assert.ok(/si\b/i.test(item.s.full), item.s.full);
});

test('a missed item comes back in the same session, and again tomorrow', () => {
  const state = newState();
  let missed;
  const seen = play(state, '2026-12-13', item => {
    if (!missed && item.phase === 'focus') { missed = item.key; return wrong(item); }
    return right(item);
  });
  assert.ok(seen.filter(x => x.item.key === missed).length >= 2);
  assert.equal(state.cards[missed].due, '2026-12-14');
  const next = play(state, '2026-12-14', right);
  assert.ok(next.some(x => x.item.key === missed));
});

test('a right answer moves further away each time', () => {
  const state = newState(), s = createSession(state, '2026-12-13', seeded());
  const item = s.next(0);
  const gaps = [];
  for (let i = 0; i < 4; i++) { s.record(item, right(item)); gaps.push(state.cards[item.key].due); }
  assert.deepEqual(gaps, ['2026-12-14', '2026-12-16', '2026-12-20', '2026-12-28']);
});

test('the same item never comes twice in a row', () => {
  const state = newState(), rng = seeded(7);
  for (let d = 0; d < 20; d++) {
    const seen = play(state, addDays('2026-12-13', d), (i, n) => n % 3 ? right(i) : wrong(i), rng);
    for (let i = 1; i < seen.length; i++) assert.notEqual(seen[i].item.key, seen[i - 1].item.key);
  }
});

// The topics added later come first, then the original plan from its start.
const PLAN = [...FOCUS.filter(f => f.added), ...FOCUS.filter(f => !f.added)].map(f => f.id);

test('topics follow the planned order, and skipped days skip nothing', () => {
  const state = newState(), rng = seeded(5);
  assert.deepEqual(PLAN.slice(0, 3), ['para', 'subirr', 'si2']);
  PLAN.forEach((id, d) => {
    const date = addDays('2026-12-13', d * 2);
    assert.equal(focusFor(state, date).id, id, `day ${d + 1}`);
    play(state, date, right, rng);
    assert.equal(focusFor(state, date).id, id, 'the same topic all day');
  });
});

test('someone already part way gets the new topics next, then carries on where they were', () => {
  const state = newState(), rng = seeded(9);
  const old = FOCUS.filter(f => !f.added);
  old.slice(0, 5).forEach(f => { state.foc[f.id] = { acc: 1, at: state.done++ }; });
  const seen = [0, 1, 2].map(d => {
    const date = addDays('2026-12-23', d), id = focusFor(state, date).id;
    play(state, date, right, rng);
    return id;
  });
  assert.deepEqual(seen, ['para', 'subirr', old[5].id]);
});

test('after all topics, the weakest one returns', () => {
  const state = newState(), rng = seeded(3);
  for (let d = 0; d < FOCUS.length; d++) {
    const date = addDays('2026-12-13', d), weak = focusFor(state, date).id === 'part';
    play(state, date, i => weak && i.phase === 'focus' ? wrong(i) : right(i), rng);
  }
  assert.equal(focusFor(state, addDays('2026-12-13', FOCUS.length)).id, 'part');
});

test('tap choices hold one right answer and three different wrong ones', () => {
  const state = newState(), rng = seeded(5);
  let taps = 0;
  for (let d = 0; d < 15; d++) for (const { item } of play(state, addDays('2026-12-13', d), (i, n) => n % 2 ? right(i) : wrong(i), rng)) {
    if (item.mode !== 'tap') continue;
    taps++;
    const g = item.s.gaps[0], ok = g.t.split('/').flatMap(t => accepted(g.v, t, g.p));
    assert.equal(new Set(item.options).size, 4, item.s.full);
    assert.equal(item.options.filter(o => ok.includes(o)).length, 1, `${item.s.full}: ${item.options}`);
  }
  assert.ok(taps > 50);
});

test('vosotros can be switched off', () => {
  const state = newState(), rng = seeded(9);
  state.set.vos = false;
  for (let d = 0; d < 15; d++) for (const { item } of play(state, addDays('2026-12-13', d), right, rng)) {
    if (item.kind !== 'rule') for (const g of gapsOf(item)) assert.notEqual(g.p, '2p');
  }
});

test('mix-ups and stubborn forms are counted', () => {
  const state = newState(), s = createSession(state, '2026-12-13', seeded());
  const item = { kind: 'form', phase: 'focus', key: 'hacer.cond', gap: { v: 'hacer', t: 'cond', p: '1s' } };
  s.record(item, [grade('hacía', 'hacer', 'cond', '1s')]);
  s.record(item, [grade('hacía', 'hacer', 'cond', '1s')]);
  assert.deepEqual(mixups(state)[0], { want: 'cond', gave: 'impf', n: 2 });
  assert.equal(stubborn(state)[0].key, 'hacer.cond');
  assert.equal(accuracy(state, 'cond'), 0);
  assert.equal(accuracy(state, 'pret'), null);
});

test('an accent slip counts as known but stays close', () => {
  const state = newState(), s = createSession(state, '2026-12-13', seeded());
  const item = { kind: 'form', phase: 'focus', key: 'hacer.cond', gap: { v: 'hacer', t: 'cond', p: '1s' } };
  s.record(item, [grade('haria', 'hacer', 'cond', '1s')]);
  assert.equal(accuracy(state, 'cond'), 1);
  assert.equal(state.cards['hacer.cond'].due, '2026-12-14');
  assert.equal(state.cards['hacer.cond'].box, 0);
});

test('the wall shows done, missed, today and coming days', () => {
  const state = newState();
  play(state, '2026-12-13', right);
  const w = wall(state, '2026-12-15');
  assert.equal(w.length, 35);
  assert.deepEqual(w.slice(0, 4).map(t => t.state), ['done', 'missed', 'today', 'ahead']);
  assert.equal(w[0].focus, PLAN[0]);
  // After five full weeks the window slides by whole weeks, today stays in it.
  const later = wall(state, addDays('2026-12-13', 40));
  assert.equal(later.length, 35);
  assert.equal(later.filter(t => t.state === 'today').length, 1);
});

test('an unfinished day keeps its time and is not counted as done', () => {
  const state = newState(), s = createSession(state, '2026-12-13', seeded());
  s.finish(240);
  assert.equal(state.days['2026-12-13'].sec, 240);
  assert.ok(!state.days['2026-12-13'].done);
  assert.equal(state.done, 0);
  createSession(state, '2026-12-13', seeded()).finish(600);
  assert.equal(state.done, 1);
});

test('finishing twice counts one day', () => {
  const state = newState(), s = createSession(state, '2026-12-13', seeded());
  s.finish(600); s.finish(600);
  assert.equal(state.done, 1);
});

test('saved progress survives a round trip, and damaged data starts clean', () => {
  const state = newState();
  play(state, '2026-12-13', right);
  assert.deepEqual(load(JSON.stringify(state)), state);
  for (const bad of [null, '', '{', '[]', '{"v":99}', '"x"']) assert.deepEqual(load(bad), newState());
});

test('the mixed block keeps changing tense and covers every past tense within two weeks', () => {
  const state = newState(), rng = seeded(13), used = new Set();
  for (let d = 0; d < 14; d++) {
    const mix = play(state, addDays('2026-12-13', d), right, rng).filter(x => x.item.phase === 'mix' && !x.item.again).map(x => x.item.s.gaps[0].t.split('/')[0]);
    for (let i = 1; i < mix.length; i++) assert.notEqual(mix[i], mix[i - 1]);
    mix.forEach(t => used.add(t));
  }
  for (const t of ['pres', 'perf', 'pret', 'impf', 'plup', 'fut', 'cond', 'isub']) assert.ok(used.has(t), t);
});

test('three months of practice reach most of the sentences', () => {
  const state = newState(), rng = seeded(11);
  for (let d = 0; d < 90; d++) play(state, addDays('2026-12-13', d), (i, n) => n % 5 ? right(i) : wrong(i), rng, 12);
  const met = SENTENCES.filter(s => state.cards['s.' + s.id]).length;
  assert.ok(met / SENTENCES.length > 0.9, `${met} of ${SENTENCES.length}`);
});

test('a tense you know well is typed from the start, a shaky one is tapped first', () => {
  const modes = acc => {
    const state = newState();
    for (const t of Object.keys(TENSES)) state.tense[t] = Array.from({ length: 20 }, (_, i) => i < acc * 20 ? 1 : 0);
    const s = createSession(state, '2026-12-13', seeded(4)), out = new Set();
    for (let i = 0; i < 20; i++) out.add(s.next(400).mode);
    return [...out];
  };
  assert.deepEqual(modes(0.9), ['type']);
  assert.deepEqual(modes(0.4), ['tap']);
});

test('only items from earlier days are labelled as coming back', () => {
  const state = newState();
  const day1 = play(state, '2026-12-13', right).filter(x => x.item.phase === 'review' && !x.item.again);
  assert.ok(day1.length && day1.every(x => x.item.fresh));
  const day2 = play(state, '2026-12-14', right).filter(x => x.item.phase === 'review' && !x.item.again);
  assert.ok(day2.length && day2.every(x => !x.item.fresh));
});

test('the present subjunctive keeps coming up in the daily session', () => {
  const state = newState(), rng = seeded(11);
  let days = 0;
  for (let d = 0; d < 14; d++) {
    const seen = play(state, addDays('2026-12-13', d), right, rng);
    if (seen.some(x => x.item.phase !== 'warm' && x.item.kind !== 'rule' && gapsOf(x.item).some(g => g.t === 'prsub'))) days++;
  }
  assert.ok(days >= 11, `only ${days} of 14 days`);
});
