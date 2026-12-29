// The rules of the library game: which book flies next, which shelves are offered,
// and how a run is scored. Drawing and sound live in gameview.js.

import { VERBS, PERSONS, conj, accepted } from './engine.js';
import { choices, modeFor } from './vocabulary.js';

export const LIVES = 3;

// Tenses arrive in the order they get confused: first the three clear times.
const STEPS = [['pres', 'pret', 'fut'], ['impf', 'cond'], ['perf', 'plup'], ['prsub', 'isub'], ['condp', 'psub']];
export const tensesAt = level => STEPS.slice(0, Math.min(Math.max(level, 1), STEPS.length)).flat();

// The neighbours each tense is mistaken for, most tempting first.
const NEAR = {
  pres: ['prsub', 'pret'], pret: ['impf', 'perf', 'pres'], impf: ['pret', 'cond', 'isub'], perf: ['pret', 'plup'],
  plup: ['perf', 'psub', 'condp'], fut: ['cond', 'pres'], cond: ['fut', 'isub', 'condp', 'impf'],
  prsub: ['pres', 'isub'], isub: ['cond', 'prsub', 'impf', 'psub'], condp: ['psub', 'cond', 'plup'], psub: ['condp', 'isub', 'plup'],
};

export const multiplier = combo => 1 + Math.min(4, Math.floor(combo / 5));
/** Seconds a book takes to reach the floor. */
export const fallTime = level => Math.max(3.2, 8 - 0.55 * (level - 1));

const pick = (a, rng) => a[Math.floor(rng() * a.length)];
const shuffle = (a, rng) => a.map(v => [rng(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);

/** A conjugated form and three tenses, only one of which can hold it. */
export function verbRound(level, rng = Math.random, { vos = false } = {}) {
  const tenses = tensesAt(level), verbs = Object.keys(VERBS), persons = PERSONS.filter(p => vos || p !== '2p');
  const newest = STEPS[Math.min(Math.max(level, 1), STEPS.length) - 1];
  for (;;) {
    const want = pick(rng() < 0.4 ? newest : tenses, rng), sub = pick(verbs, rng), person = pick(persons, rng);
    const text = conj(sub, want, person);
    const free = tenses.filter(t => t !== want && !PERSONS.some(p => accepted(sub, t, p).includes(text)));
    if (free.length < 2) continue;
    const near = NEAR[want].filter(t => free.includes(t));
    const first = near.length ? pick(near.slice(0, 2), rng) : pick(free, rng);
    const second = pick(free.filter(t => t !== first), rng);
    const options = shuffle([want, first, second], rng);
    return { kind: 'verb', text, sub, person, want, options, answer: options.indexOf(want) };
  }
}

/** A meaning from the notebooks and three Spanish words, one of them right. */
export function wordRound(words, rng = Math.random) {
  const pool = words.filter(w => !w.low && !w.rude && modeFor(w) !== 'flip' && w.fr.length <= 44);
  if (pool.length < 3) return null;
  const w = pick(pool, rng), options = choices(w, pool, rng, 3);
  return { kind: 'word', text: w.fr, sub: '', id: w.id, options, answer: options.indexOf(w.es) };
}

export function createGame({ mode = 'verb', words = [], rng = Math.random, vos = false } = {}) {
  const g = { mode, score: 0, combo: 0, top: 0, lives: LIVES, placed: 0, level: 1, misses: [], round: null, over: false };
  g.next = () => {
    g.round = mode === 'word' ? wordRound(words, rng) : verbRound(g.level, rng, { vos });
    g.round.gold = rng() < 0.12;
    return g.round;
  };
  /** `i` is the shelf chosen, or -1 when the book reached the floor. */
  g.answer = i => {
    const r = g.round, right = r.options[r.answer];
    if (i === r.answer) {
      g.combo++; g.top = Math.max(g.top, g.combo); g.placed++;
      const gained = 10 * multiplier(g.combo) * (r.gold ? 2 : 1);
      g.score += gained; g.level = 1 + Math.floor(g.placed / 8);
      return { ok: true, gained, right };
    }
    const miss = { text: r.text, sub: r.sub, right, gave: i >= 0 ? r.options[i] : null };
    if (r.id) miss.id = r.id;
    if (r.want) miss.want = r.want;
    g.misses.push(miss);
    g.combo = 0; g.lives--; g.over = g.lives <= 0;
    return { ok: false, gained: 0, right };
  };
  return g;
}
