// The vocabulary book: checks answers, decides when each word comes back,
// and keeps the learner's own corrections. No screen code here.

import { addDays } from './session.js';

// Days until a word returns, by how many times in a row it was right.
const DAYS = [1, 1, 3, 7, 15, 30, 60];
export const KNOWN = 3; // right this many times in a row, over at least five days

// ---------- comparing answers ----------

const ARTICLE = /^(el|la|los|las|un|una|unos|unas|lo)\s+/;
const plain = s => String(s ?? '').normalize('NFC').toLowerCase().replace(/[¿?¡!.,;:"«»()]/g, ' ').replace(/\s+/g, ' ').trim();
const bare = s => s.replace(ARTICLE, '');
const article = s => s.match(ARTICLE)?.[1] ?? '';
const flat = s => s.replace(/ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'ñ');

/** Same word, same id: case, the article and punctuation do not count; accents do. */
export const idOf = es => bare(plain(es));

export const answers = w => [w.es, ...(w.alt ?? [])].flatMap(a => a.split(' / ')).map(plain).filter(Boolean);

/** 'right' | 'accent' (a missing or extra accent) | 'article' (wrong gender) | 'wrong' */
export function check(typed, word) {
  const t = plain(typed);
  if (!t) return 'wrong';
  let best = 'wrong';
  for (const a of answers(word)) {
    const clash = article(t) && article(a) && article(t) !== article(a);
    if (bare(t) === bare(a)) { if (!clash) return 'right'; best = 'article'; }
    else if (flat(bare(t)) === flat(bare(a)) && best === 'wrong') best = clash ? 'article' : 'accent';
  }
  return best;
}

const meanings = w => w.fr.split(/[/;,]/).map(f => flat(plain(f)).replace(/^(le|la|les|un|une|des|l'|l’)\s*/, '')).filter(Boolean);
const same = (a, b) => { const m = meanings(a); return meanings(b).some(x => m.includes(x)); };

/** Another word from the notebooks with the same meaning, when that is what was typed. */
export function twin(typed, word, words) {
  if (!plain(typed)) return null;
  return words.find(w => w.id !== word.id && !w.low && same(w, word) && ['right', 'accent'].includes(check(typed, w))) ?? null;
}

export function search(words, text) {
  const q = flat(plain(text));
  if (!q) return [];
  const score = w => {
    const all = [...answers(w).map(a => flat(bare(a))), ...w.fr.split(/[/;,]/).map(f => flat(plain(f)))];
    return Math.min(...all.map(a => a === q || a.replace(/^(le|la|les|un|une|l['’])\s*/, '') === q ? 0 : a.startsWith(q) ? 1 : a.split(' ').some(p => p.startsWith(q)) ? 2 : a.includes(q) && q.length > 2 ? 3 : 9));
  };
  return words.map(w => [score(w), w]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1].es.length - b[1].es.length).map(x => x[1]);
}

// ---------- what is kept ----------

export const newVocab = () => ({ v: 1, cards: {}, edits: {}, gone: {}, ok: {}, added: [] });

export function loadVocab(json) {
  try {
    const s = JSON.parse(json);
    if (s?.v !== 1 || typeof s.cards !== 'object') return newVocab();
    return { ...newVocab(), ...s };
  } catch { return newVocab(); }
}

/** The notebook list with the learner's fixes, removals and additions applied. */
export function wordsFor(base, state) {
  const seen = new Set(), out = [];
  const push = w => { if (w.es && w.fr && !seen.has(w.id) && !state.gone[w.id]) { seen.add(w.id); out.push(w); } };
  for (const w of base) {
    const fix = state.edits[w.id];
    push(fix ? { ...w, ...fix, low: false, fixed: true } : state.ok[w.id] ? { ...w, low: false } : w);
  }
  for (const a of state.added) push({ ...a, id: idOf(a.es), mine: true });
  return out;
}

// ---------- practice ----------

const LONG = 26;
/** How a word is asked: chosen from a list while new, typed later, self-judged when it is a whole phrase. */
export function modeFor(word, card) {
  if (word.kind === 'sent' || word.es.length > LONG || /[:,]/.test(word.es)) return 'flip';
  return (card?.box ?? 0) < 1 ? 'pick' : 'type';
}

// Swear words only come up in their own chapter.
const usable = (words, topic) => words.filter(w => !w.low && (topic ? w.t === topic : !w.rude));
// New words come in a mixed order that stays the same from day to day.
const order = id => { let h = 2166136261; for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619); return (h ^ h >>> 13) >>> 0; };

/** The ids for one review: what is due, then new words, then (if nothing else) the weakest ones. */
export function plan(state, words, today, { size = 20, fresh = 12, topic } = {}) {
  const pool = usable(words, topic), card = w => state.cards[w.id];
  const due = pool.filter(w => card(w) && card(w).due <= today).sort((a, b) => card(a).due < card(b).due ? -1 : card(a).due > card(b).due ? 1 : card(a).box - card(b).box);
  const ids = due.slice(0, size).map(w => w.id);
  const unseen = pool.filter(w => !card(w));
  if (!topic) unseen.sort((a, b) => order(a.id) - order(b.id));
  for (const w of unseen) {
    if (ids.length >= size || ids.length - Math.min(due.length, size) >= fresh) break;
    ids.push(w.id);
  }
  if (ids.length) return ids;
  return pool.filter(card).sort((a, b) => card(a).box - card(b).box || (card(a).due < card(b).due ? -1 : 1)).slice(0, size).map(w => w.id);
}

export function record(state, id, result, today) {
  const c = state.cards[id] ?? { box: 0, due: today, n: 0, bad: 0 };
  const early = c.n > 0 && c.due > today;
  c.n++;
  if (result === 'easy') { c.box = Math.min(Math.max(c.box + 1, KNOWN + 1), DAYS.length - 1); c.due = addDays(today, DAYS[c.box]); }
  else if (result === 'wrong') { c.box = 0; c.bad++; c.due = addDays(today, 1); }
  else if (result !== 'right') c.due = addDays(today, 1);
  else if (!early) { c.box = Math.min(c.box + 1, DAYS.length - 1); c.due = addDays(today, DAYS[c.box]); }
  state.cards[id] = c;
  return c;
}

const shape = es => { const p = plain(es); return article(p) ? 'noun' : /^\S*(ar|er|ir|ír)(se)?$/.test(p) ? 'verb' : 'other'; };

/** `n` answers to choose from: the right one and others that look like it, from the same topic first. */
export function choices(word, words, rng = Math.random, n = 4) {
  const shuffle = a => a.map(v => [rng(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  const others = usable(words).filter(w => w.id !== word.id && w.es !== word.es && modeFor(w) !== 'flip' && !same(w, word));
  const like = w => (shape(w.es) === shape(word.es) ? 0 : 2) + (w.t === word.t ? 0 : 1);
  const ranked = [0, 1, 2, 3].flatMap(k => shuffle(others.filter(w => like(w) === k)));
  return shuffle([word.es, ...[...new Set(ranked.map(w => w.es))].slice(0, n - 1)]);
}

export function stats(state, words, today, topic) {
  const all = words.filter(w => !topic || w.t === topic), pool = all.filter(w => !w.low);
  const cards = pool.map(w => state.cards[w.id]);
  return {
    total: pool.length,
    fresh: cards.filter(c => !c).length,
    due: cards.filter(c => c && c.due <= today).length,
    known: cards.filter(c => c && c.box >= KNOWN).length,
    check: all.length - pool.length,
  };
}
