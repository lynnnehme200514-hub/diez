// Plans each ten-minute session and keeps the learner's progress.
// No screen code here, so all of it can be tested on its own.

import { PERSONS, TENSES, conj, accepted } from './engine.js';
import { SENTENCES, FOCUS, SI_CODES, WARMUP, WARMUP_VERBS } from './data.js';

export const SESSION = 600;
export const PHASES = [
  { id: 'warm', name: 'One verb, every time', until: 120 },
  { id: 'review', name: 'Back from earlier days', until: 210 },
  { id: 'focus', name: 'Topic of the day', until: 390 },
  { id: 'mix', name: 'Pick the right time', until: 510 },
  { id: 'si', name: 'Si…', until: SESSION },
];

// Days until a card returns, by how many times in a row it was right.
const INTERVAL = [1, 1, 3, 7, 15, 30, 60];
const WINDOW = 20; // answers kept per tense for the accuracy figure

// ---------- state ----------

export const newState = () => ({ v: 1, done: 0, cards: {}, tense: {}, mix: {}, foc: {}, days: {}, set: { vos: true, sound: true } });

export function load(json) {
  try {
    const s = JSON.parse(json);
    if (s?.v !== 1 || typeof s.cards !== 'object' || typeof s.days !== 'object') return newState();
    const fresh = newState();
    return { ...fresh, ...s, set: { ...fresh.set, ...s.set } };
  } catch { return newState(); }
}

const two = n => String(n).padStart(2, '0');
export const isoDay = (d = new Date()) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
const num = iso => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
export const addDays = (iso, n) => new Date((num(iso) + n) * 864e5).toISOString().slice(0, 10);

// ---------- progress figures ----------

export function accuracy(state, t) {
  const a = state.tense[t];
  return a?.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
}

export const mixups = state => Object.entries(state.mix)
  .map(([k, n]) => { const [want, gave] = k.split('>'); return { want, gave, n }; })
  .sort((a, b) => b.n - a.n);

export const stubborn = state => Object.entries(state.cards)
  .filter(([k, c]) => c.wrong && c.box < 3 && !k.startsWith('s.'))
  .map(([key, c]) => ({ key, ...c }))
  .sort((a, b) => b.wrong - a.wrong || a.box - b.box);

export function focusFor(state, date) {
  const set = state.days[date]?.focus;
  if (set) return FOCUS.find(f => f.id === set) ?? FOCUS[0];
  // A topic added later comes first, even for someone far into the plan.
  const added = FOCUS.filter(f => f.added), planned = FOCUS.filter(f => !f.added);
  const fresh = added.find(f => !state.foc[f.id]);
  if (fresh) return fresh;
  const at = Math.max(0, state.done - added.length);
  if (at < planned.length) return planned[at];
  // Lowest score first, with a pull towards topics not seen for a while.
  const score = f => {
    const r = state.foc[f.id];
    if (!r) return -1;
    const ago = state.done - r.at;
    return ago < 4 ? 9 : r.acc - ago * 0.01;
  };
  return [...FOCUS].sort((a, b) => score(a) - score(b))[0];
}

export function wall(state, today) {
  const first = Object.keys(state.days).sort()[0] ?? today;
  const gone = num(today) - num(first);
  const shift = gone < 35 ? 0 : (Math.floor(gone / 7) - 4) * 7;
  return Array.from({ length: 35 }, (_, i) => {
    const date = addDays(first, shift + i), day = state.days[date];
    const st = day?.done ? 'done' : date === today ? 'today' : num(date) < num(today) ? 'missed' : 'ahead';
    return { date, state: st, focus: day?.focus ?? null };
  });
}

// ---------- one session ----------

// Which other tenses make a believable wrong choice.
const NEAR = {
  pres: ['prsub', 'pret', 'impf', 'perf', 'fut'], prsub: ['pres', 'isub', 'fut', 'cond', 'pret'], pret: ['impf', 'perf', 'plup', 'pres', 'cond'],
  impf: ['pret', 'cond', 'perf', 'plup', 'pres'], perf: ['pret', 'plup', 'impf', 'pres', 'cond'],
  plup: ['perf', 'pret', 'impf', 'condp', 'psub'], fut: ['cond', 'pres', 'isub', 'impf', 'pret'],
  cond: ['fut', 'impf', 'isub', 'pres', 'pret'], isub: ['cond', 'prsub', 'impf', 'pret', 'pres'],
  psub: ['condp', 'plup', 'isub', 'perf', 'cond'], condp: ['psub', 'plup', 'cond', 'perf', 'isub'],
};

const shuffle = (a, rng) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

function options(gap, rng) {
  const ok = gap.t.split('/').flatMap(t => accepted(gap.v, t, gap.p));
  const out = [ok[0]];
  for (const t of NEAR[gap.t.split('/')[0]]) {
    const f = conj(gap.v, t, gap.p);
    if (out.length < 4 && !ok.includes(f) && !out.includes(f)) out.push(f);
  }
  return shuffle(out, rng);
}

export function createSession(state, date, rng = Math.random) {
  const focus = focusFor(state, date);
  const day = state.days[date] ??= { sec: 0, n: 0, ok: 0, focus: focus.id, miss: [] };
  const persons = PERSONS.filter(p => state.set.vos || p !== '2p');
  const usable = SENTENCES.filter(s => state.set.vos || s.gaps.every(g => g.p !== '2p'));

  const warmVerb = WARMUP_VERBS[state.done % WARMUP_VERBS.length];
  const warmPerson = persons[(state.done * 2) % persons.length];
  const warm = WARMUP.map(([t, cue]) => ({ kind: 'form', phase: 'warm', key: `${warmVerb}.${t}`, gap: { v: warmVerb, t, p: warmPerson }, cue }));

  const met = new Map();   // key -> number of the item when last shown
  const retry = [];        // missed items waiting to come back
  const tries = new Map(); // key -> times requeued
  const focusMarks = [];
  let count = 0, ruleShown = false, last = null, lastTense = null;

  const isDue = key => state.cards[key] && state.cards[key].due <= date && !met.has(key);
  const weak = t => { const a = accuracy(state, t); return 1.5 - (a ?? 0.6); };

  /** Pick by weight: due and new ahead of shaky, shaky ahead of solid. Nothing shown twice in one session unless the pool is dry. */
  function pick(pool, keyOf, tenseOf) {
    let best = null, top = -Infinity;
    for (const x of pool) {
      const key = keyOf(x), c = state.cards[key];
      if (key === last) continue;
      let w = weak(tenseOf(x)) + rng();
      if (isDue(key)) w += 2;
      else if (!c) w += 2;
      else w -= c.box * 0.3;
      if (met.has(key)) w -= 20 - (count - met.get(key)) * 0.1;
      if (w > top) { top = w; best = x; }
    }
    return best;
  }

  function sentence(codes, phase) {
    const s = pick(usable.filter(s => codes(s.code)), s => 's.' + s.id, s => s.gaps[0].t.split('/')[0]);
    return makeSentence(s, phase);
  }
  /** A sentence in a different tense from the one before, weak tenses more often, so the time has to be chosen each time. */
  function mixed(phase) {
    const pool = usable.filter(s => !SI_CODES.includes(s.code)), tense = s => s.gaps[0].t.split('/')[0];
    const tenses = [...new Set(pool.map(tense))].filter(t => t !== lastTense);
    const weights = tenses.map(weak);
    let r = rng() * weights.reduce((a, b) => a + b, 0);
    const i = weights.findIndex(w => (r -= w) < 0);
    lastTense = tenses[i < 0 ? tenses.length - 1 : i];
    return makeSentence(pick(pool.filter(s => tense(s) === lastTense), s => 's.' + s.id, tense), phase);
  }
  function makeSentence(s, phase) {
    const key = 's.' + s.id;
    // New sentence in a shaky tense: recognise the form first. Otherwise: produce it.
    const known = (accuracy(state, s.gaps[0].t.split('/')[0]) ?? 0) >= 0.7;
    const tap = s.gaps.length === 1 && !known && !(state.cards[key]?.box > 0);
    return { kind: 'sent', phase, key, s, mode: tap ? 'tap' : 'type', ...(tap && { options: options(s.gaps[0], rng) }) };
  }

  function form(pool, phase) {
    const c = pick(pool, x => `${x.v}.${x.t}`, x => x.t);
    const allowed = (focus.forms.p && phase === 'focus' ? focus.forms.p : persons).filter(p => persons.includes(p));
    return { kind: 'form', phase, key: `${c.v}.${c.t}`, gap: { v: c.v, t: c.t, p: allowed[Math.floor(rng() * allowed.length)] } };
  }

  const focusForms = focus.forms.t.flatMap(t => focus.forms.v.map(v => ({ v, t })));

  function fromReview() {
    const due = Object.keys(state.cards).filter(isDue).sort((a, b) => state.cards[a].box - state.cards[b].box || (state.cards[a].due < state.cards[b].due ? -1 : 1));
    for (const key of due) {
      if (key === last) continue;
      if (key.startsWith('s.')) {
        const s = usable.find(s => 's.' + s.id === key);
        if (s) return makeSentence(s, 'review');
      } else {
        const [v, t] = key.split('.');
        if (TENSES[t]) return form([{ v, t }], 'review');
      }
    }
    return { ...mixed('review'), fresh: true }; // nothing due: use the time for new sentences
  }

  function build(phase) {
    switch (phase) {
      case 'review': return fromReview();
      case 'focus': {
        if (!ruleShown) { ruleShown = true; return { kind: 'rule', phase, key: 'rule', focus }; }
        // Two forms, then one sentence.
        return count % 3 === 2 ? sentence(c => focus.codes.includes(c), phase) : form(focusForms, phase);
      }
      case 'mix': return mixed(phase);
      default: {
        const r = rng(), past = state.done >= 3 || focus.id === 'si3';
        const codes = past && r < 0.2 ? ['H1', 'H2'] : r < 0.4 ? ['R2'] : ['S1'];
        return sentence(c => codes.includes(c), 'si');
      }
    }
  }

  function phaseAt(sec) {
    if (sec >= SESSION) return null;
    const p = PHASES.find(p => sec < p.until).id;
    return p === 'warm' && !warm.length ? 'review' : p;
  }

  return {
    focus, warmVerb, warmPerson,

    next(sec) {
      const phase = phaseAt(sec);
      if (!phase) return null;
      let item;
      if (phase === 'warm') item = warm.shift();
      else {
        const i = retry.findIndex(r => r.at <= count && r.item.key !== last && (phase !== 'si' || r.item.phase === 'si'));
        if (i >= 0) item = { ...retry.splice(i, 1)[0].item, phase, again: true };
        else item = build(phase);
      }
      if (item.kind !== 'rule') { last = item.key; met.set(item.key, count); count++; }
      return item;
    },

    /** grades: one result from engine.grade per gap. Returns true when the whole item was right. */
    record(item, grades) {
      const ok = grades.every(g => g.result !== 'wrong');
      const clean = grades.every(g => g.result === 'right');
      const gaps = item.kind === 'sent' ? item.s.gaps : [item.gap];

      const c = state.cards[item.key] ??= { box: 0, due: date, wrong: 0 };
      if (!ok) { c.box = Math.max(0, c.box - 2); c.wrong++; }
      else if (clean && !item.again) c.box = Math.min(c.box + 1, INTERVAL.length - 1);
      c.due = addDays(date, clean && !item.again ? INTERVAL[c.box] : 1);

      if (!item.again) {
        gaps.forEach((g, i) => {
          const t = g.t.split('/')[0], log = state.tense[t] ??= [];
          log.push(grades[i].result === 'wrong' ? 0 : 1);
          if (log.length > WINDOW) log.shift();
        });
        if (item.phase === 'focus') focusMarks.push(ok ? 1 : 0);
        day.n++;
        if (ok) day.ok++;
      }
      gaps.forEach((g, i) => {
        const t = g.t.split('/')[0], r = grades[i];
        if (r.result !== 'wrong') return;
        if (r.gaveTense && r.gaveTense !== t) state.mix[`${t}>${r.gaveTense}`] = (state.mix[`${t}>${r.gaveTense}`] ?? 0) + 1;
        if (!day.miss.some(m => m.v === g.v && m.t === t)) day.miss.push({ v: g.v, t, p: g.p });
      });

      if (!ok && (tries.get(item.key) ?? 0) < 2) {
        tries.set(item.key, (tries.get(item.key) ?? 0) + 1);
        const { options: _, ...rest } = item;
        retry.push({ at: count + 3, item: item.kind === 'sent' ? { ...rest, mode: 'type' } : rest });
      }
      return ok;
    },

    /** Save the time used. Ten full minutes lay the day's tile. */
    finish(sec) {
      day.sec = Math.min(SESSION, Math.round(sec));
      if (focusMarks.length) state.foc[focus.id] = { acc: focusMarks.reduce((a, b) => a + b, 0) / focusMarks.length, at: state.done };
      if (day.sec >= SESSION && !day.done) { day.done = true; state.done++; }
    },
  };
}
