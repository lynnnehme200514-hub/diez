// The vocabulary book: chapters, search, reviews, and fixing or adding words.
// What is asked and when is decided in vocabulary.js.

import { TOPICS } from './vocab.js';
import { check, twin, search, modeFor, plan, choices, record, stats, answers, idOf, KNOWN } from './vocabulary.js';

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ACCENTS = ['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü'];
const topicName = t => TOPICS.find(x => x.id === t)?.name ?? 'My own words';
const many = (n, one, more = one + 's') => `${n.toLocaleString('en')} ${n === 1 ? one : more}`;

let env, app, R = null;
const $ = (s, root = app) => root.querySelector(s);
const $$ = (s, root = app) => [...root.querySelectorAll(s)];

export function stopReview() { clearTimeout(R?.auto); R = null; }
export const reviewing = () => /^#vocab\/review/.test(location.hash);

/** e: { app, state, words(), today, save(), speak(text), fit() } */
export function vocabScreen(e) {
  env = e; app = e.app; stopReview();
  const [, page, arg] = location.hash.split('/');
  if (page === 'review') return review(arg);
  if (page === 't') return chapter(arg);
  if (page === 'check') return doubts();
  if (page === 'add') return add(arg);
  shelf();
}

// ---------- the book itself ----------

function shelf() {
  const words = env.words(), n = stats(env.state, words.filter(w => !w.rude), env.today);
  const next = plan(env.state, words, env.today), back = next.filter(id => env.state.cards[id]?.due <= env.today).length, fresh = next.filter(id => !env.state.cards[id]).length;
  const what = !next.length ? 'Add a word to begin.' : [back && `${back} back from earlier`, fresh && `${fresh} new`].filter(Boolean).join(', ') || 'Nothing is due, so these are your weakest ones.';
  app.innerHTML = `<div class="page vocab">
    <section class="revise"><h1>${next.length ? `Revise ${many(next.length, 'word')}` : 'No words yet'}</h1><p class="muted">${what}</p>${next.length ? '<a class="main-btn" href="#vocab/review">Start</a>' : ''}
      <p class="known"><b>${n.known.toLocaleString('en')}</b> of ${many(n.total, 'word')} known</p><div class="meter"><i style="width:${n.total ? n.known / n.total * 100 : 0}%"></i></div></section>
    <section><label class="find">Find a word<input type="search" id="q" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="In Spanish or French"></label><div id="found"></div></section>
    ${n.check ? `<a class="notice" href="#vocab/check"><strong>${many(n.check, 'word')} to check</strong><span>I was not sure of your handwriting. They stay out of practice until you confirm them.</span></a>` : ''}
    <section><h2>Chapters</h2><div class="chapters">${[...TOPICS, { id: 'mine', name: 'My own words' }].map(t => {
      const s = stats(env.state, words, env.today, t.id), total = s.total + s.check;
      return total ? `<a href="#vocab/t/${t.id}"><strong>${t.name}</strong><span>${total}</span><div class="meter"><i style="width:${s.total ? s.known / s.total * 100 : 0}%"></i></div></a>` : '';
    }).join('')}</div></section>
    <a class="line-btn wide" href="#vocab/add">Add a word</a></div>`;
  const q = $('#q'), found = $('#found');
  q.addEventListener('input', () => {
    const hits = search(words, q.value).slice(0, 30);
    found.innerHTML = q.value.trim() ? hits.length ? list(hits, true) : `<p class="about muted">Not in your notebooks. <a href="#vocab/add/${encodeURIComponent(q.value.trim())}">Add it</a></p>` : '';
    wireList(found);
  });
}

const level = w => { const b = env.state.cards[w.id]?.box; return b === undefined ? '' : b >= KNOWN ? 'known' : 'started'; };
const list = (words, where = false) => `<div class="words">${words.map(w => `<details data-id="${esc(w.id)}" class="${level(w)}"><summary><b lang="es">${esc(w.es)}</b><span lang="fr">${esc(w.fr)}</span></summary></details>`).join('')}</div>${where ? '' : ''}`;

// The inside of a word is only made when it is opened: some chapters hold hundreds.
function wireList(root) {
  $$('details', root).forEach(d => d.addEventListener('toggle', () => { if (d.open && d.childElementCount === 1) inside(d); }));
}
function inside(d) {
  const w = env.words().find(x => x.id === d.dataset.id), c = env.state.cards[w.id];
  const box = document.createElement('div');
  box.innerHTML = `${w.alt?.length ? `<p>Also: <span lang="es">${w.alt.map(esc).join(', ')}</span></p>` : ''}${w.note ? `<p>${esc(w.note)}</p>` : ''}
    <p class="muted">${topicName(w.t)}. ${!c ? 'Not practised yet.' : c.box >= KNOWN ? `Known, back on ${day(c.due)}.` : `Back on ${day(c.due)}.`}</p>
    <div class="row">${w.low ? '<button class="line-btn" data-do="ok">It is right</button>' : '<button class="line-btn" data-do="say">Listen</button>'}<button class="line-btn" data-do="edit">Fix</button><button class="line-btn" data-do="drop">Remove</button></div>`;
  $$('details > div', d.parentNode).forEach(x => x !== box && x.parentNode !== d && x.parentNode.open && (x.parentNode.open = false));
  d.append(box);
  $$('[data-do]', box).forEach(b => b.addEventListener('click', () => act(b.dataset.do, w, d, box)));
}
const day = iso => new Date(iso + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });

function act(what, w, d, box) {
  const { state } = env;
  if (what === 'say') return env.speak(w.es, true);
  if (what === 'ok') { state.ok[w.id] = 1; env.save(); d.classList.remove('low'); return leave(d, 'Kept. It is in your reviews now.'); }
  if (what === 'drop') {
    const mine = state.added.findIndex(a => idOf(a.es) === w.id), was = mine >= 0 ? state.added[mine] : null;
    if (was) state.added.splice(mine, 1); else state.gone[w.id] = 1;
    env.save();
    return leave(d, `Removed “${esc(w.es)}”.`, () => { if (was) state.added.push(was); else delete state.gone[w.id]; env.save(); });
  }
  box.innerHTML = form(w);
  wireForm(box, w, got => {
    const mine = state.added.find(a => idOf(a.es) === w.id);
    if (mine) Object.assign(mine, got); else state.edits[w.id] = got;
    env.save();
    $('summary', d).innerHTML = `<b lang="es">${esc(got.es)}</b><span lang="fr">${esc(got.fr)}</span>`;
    box.remove(); d.open = false;
  });
}
function leave(d, text, undo) {
  const p = document.createElement('p');
  p.className = 'gone'; p.setAttribute('role', 'status');
  p.innerHTML = `<span>${text}</span>${undo ? '<button>Undo</button>' : ''}`;
  d.replaceWith(p);
  $('button', p)?.addEventListener('click', () => { undo(); p.replaceWith(d); d.open = false; });
}

const field = (id, label, value, lang) => `<label>${label}<input id="${id}" lang="${lang}" value="${esc(value)}" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"></label>`;
const form = w => `<form class="fix" novalidate>${field('es', 'Spanish', w.es, 'es')}${field('fr', 'French', w.fr, 'fr')}
  <label>Chapter<select id="t">${[...TOPICS, { id: 'mine', name: 'My own words' }].map(t => `<option value="${t.id}" ${t.id === w.t ? 'selected' : ''}>${t.name}</option>`).join('')}</select></label>
  <p class="msg" role="alert"></p><button class="main-btn">Save</button></form>`;
function wireForm(root, w, done) {
  $('form', root).addEventListener('submit', e => {
    e.preventDefault();
    const es = $('#es', root).value.trim(), fr = $('#fr', root).value.trim(), id = idOf(es);
    const twinId = env.words().some(x => x.id === id && x.id !== w.id);
    const msg = !es || !fr ? 'Write the word in both languages.' : twinId ? 'That word is already in the book.' : '';
    $('.msg', root).textContent = msg;
    if (!msg) done({ es, fr, t: $('#t', root).value });
  });
}

function chapter(t) {
  const words = env.words().filter(w => w.t === t), n = stats(env.state, words, env.today);
  const next = plan(env.state, words, env.today, { topic: t }).length;
  app.innerHTML = `<div class="page vocab"><header><a class="back" href="#vocab">All chapters</a><h1>${topicName(t)}</h1><p class="muted about">${many(n.total + n.check, 'word')}, ${n.known} known${n.check ? `, ${n.check} to check` : ''}.</p></header>
    ${next ? `<a class="main-btn" href="#vocab/review/${t}">Revise ${many(next, 'word')}</a>` : ''}
    <section>${words.length ? list(words) : '<p class="muted">Nothing here yet.</p>'}</section><a class="line-btn wide" href="#vocab/add">Add a word</a></div>`;
  wireList(app);
}

function doubts() {
  const words = env.words().filter(w => w.low);
  app.innerHTML = `<div class="page vocab"><header><a class="back" href="#vocab">All chapters</a><h1>To check against your notebook</h1><p class="muted about">${words.length ? 'Open a word to confirm it, fix it or remove it.' : 'Nothing left to check.'}</p></header>
    ${words.length ? `<section>${list(words)}</section>` : ''}</div>`;
  wireList(app);
}

function add(text = '') {
  let given = ''; try { given = decodeURIComponent(text); } catch { /* keep it empty */ }
  app.innerHTML = `<div class="page vocab"><header><a class="back" href="#vocab">All chapters</a><h1>Add a word</h1></header><section>${form({ es: given, fr: '', t: 'mine' })}<div id="saved" role="status"></div></section></div>`;
  wireForm(app, { id: null }, got => {
    env.state.added.push(got); delete env.state.gone[idOf(got.es)]; env.save();
    $('#saved').innerHTML = `<p class="gone"><span>Added <b lang="es">${esc(got.es)}</b>.</span></p>`;
    $('#es').value = ''; $('#fr').value = ''; $('#es').focus();
  });
}

// ---------- a review ----------

function review(topic) {
  const words = env.words(), ids = plan(env.state, words, env.today, { topic });
  if (!ids.length) { location.replace('#vocab'); return; }
  R = { topic, words, queue: ids.map(id => ({ id })), at: 0, size: ids.length, right: 0, missed: [], told: false };
  app.innerHTML = '';
  env.fit();
  ask();
}

const back = () => R?.topic ? `#vocab/t/${R.topic}` : '#vocab';

/** The old card is removed only after the new input has the focus, so the keyboard stays up. */
function swap(html) {
  const old = $('.session'), view = document.createElement('form');
  view.className = 'session vocab-card'; view.noValidate = true;
  const done = Math.min(R.at, R.size);
  view.innerHTML = `<header class="bar"><button type="button" id="quit" aria-label="Stop and go back"><svg viewBox="0 0 20 20"><path d="M4 4L16 16M16 4L4 16"/></svg></button><div class="way"><i style="width:${done / R.size * 100}%"></i></div><span class="left">${Math.min(R.at + 1, R.size)} of ${R.size}</span></header>${html}`;
  app.append(view);
  $('input.gap', view)?.focus({ preventScroll: true });
  old?.remove();
  $('#quit', view).addEventListener('click', () => { location.hash = back(); });
  view.addEventListener('submit', e => { e.preventDefault(); R.told ? next() : submit(); });
  return view;
}

function ask() {
  clearTimeout(R.auto);
  const turn = R.queue[R.at];
  if (!turn) return end();
  const w = R.words.find(x => x.id === turn.id), card = env.state.cards[w.id], mode = turn.again ? (modeFor(w, { box: 1 }) === 'flip' ? 'flip' : 'type') : modeFor(w, card);
  Object.assign(R, { turn, w, mode, told: false, tries: 0 });
  const top = `<p class="phase">${turn.again ? 'One you missed, again' : card ? topicName(w.t) : `New: ${topicName(w.t)}`}</p><p class="prompt" lang="fr">${esc(w.fr)}</p>`;
  const easy = card || turn.again ? '' : '<button type="button" class="easy" id="easy">I know this one well</button>';
  if (mode === 'pick') {
    swap(`<div class="ask">${top}</div><div class="foot">${easy}<div class="stack" lang="es">${choices(w, R.words).map(o => `<button type="button" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div></div>`);
    $$('[data-o]').forEach(b => b.addEventListener('click', () => { if (!R.told) tell(b.dataset.o === w.es ? 'right' : 'wrong', b.dataset.o); }));
  } else if (mode === 'flip') {
    swap(`<div class="ask">${top}<p class="muted">Say it in Spanish, then look.</p></div><div class="foot">${easy}<button type="button" class="main-btn" id="show">Show it</button></div>`);
    $('#show').addEventListener('click', flip);
  } else {
    swap(`<div class="ask">${top}<label class="line"><input class="gap" lang="es" aria-label="In Spanish" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="go"></label><p class="hint" role="status"></p></div>
      <div class="foot"><div class="keys">${ACCENTS.map(a => `<button type="button" data-k="${a}" tabindex="-1">${a}</button>`).join('')}</div><button class="main-btn" id="check">Show answer</button></div>`);
    const input = $('input.gap'), button = $('#check');
    const label = () => { button.textContent = input.value.trim() ? 'Check' : 'Show answer'; };
    input.addEventListener('input', label);
    button.addEventListener('pointerdown', e => e.preventDefault());
    $$('.keys button').forEach(b => { b.addEventListener('pointerdown', e => e.preventDefault()); b.addEventListener('click', () => { input.focus({ preventScroll: true }); input.setRangeText(b.dataset.k, input.selectionStart, input.selectionEnd, 'end'); label(); }); });
  }
  $('#easy')?.addEventListener('click', () => tell('easy'));
}

function submit() {
  if (R.mode !== 'type') return;
  const typed = $('input.gap').value, other = R.tries ? null : twin(typed, R.w, R.words);
  const got = check(typed, R.w);
  if (got === 'wrong' && other) {
    R.tries++;
    $('.hint').innerHTML = `<b lang="es">${esc(other.es)}</b> works too. Your notebook has another one here, starting with “${esc(answers(R.w)[0].replace(/^(el|la|los|las|un|una) /, '')[0])}”.`;
    $('input.gap').select();
    return;
  }
  tell(got, typed);
}

function flip() {
  R.told = true;
  const { w } = R;
  env.speak(w.es);
  swap(`<div class="ask"><p class="prompt small" lang="fr">${esc(w.fr)}</p><p class="phrase told" lang="es">${esc(w.es)}</p>${extra(w)}</div><div class="foot"><div class="picks"><button type="button" id="no">Not yet</button><button type="button" id="yes">I knew it</button></div></div>`);
  $('#no').addEventListener('click', () => { mark('wrong'); next(); });
  $('#yes').addEventListener('click', () => { mark('right'); next(); });
}

const extra = w => `${w.alt?.length ? `<p>Also: <span lang="es">${w.alt.map(esc).join(', ')}</span></p>` : ''}${w.note ? `<p class="muted">${esc(w.note)}</p>` : ''}`;

function mark(result) {
  const { w, turn } = R;
  // The second look at a missed word is practice: tomorrow decides.
  if (!turn.again) {
    record(env.state, w.id, result, env.today); env.save();
    if (result === 'wrong') { R.missed.push(w); R.queue.push({ id: w.id, again: true }); } else R.right++;
  }
}

function tell(result, given) {
  R.told = true;
  mark(result);
  const { w } = R;
  env.speak(w.es);
  if (result === 'wrong') {
    document.activeElement?.blur?.();
    swap(`<div class="ask"><p class="prompt small" lang="fr">${esc(w.fr)}</p><p class="verb" lang="es">${esc(w.es)}</p>${given?.trim() ? `<p class="muted">You ${R.mode === 'pick' ? 'chose' : 'wrote'} <span lang="es">${esc(given)}</span>.</p>` : ''}${extra(w)}</div><div class="foot"><button class="main-btn" id="go">Next</button></div>`);
    $('#go').focus({ preventScroll: true });
    return;
  }
  const foot = $('.foot'), band = document.createElement('div');
  band.className = 'band'; band.style.minHeight = foot.offsetHeight + 'px';
  band.innerHTML = `<div role="status"><span>${{ right: 'Right', easy: 'Good, it comes back in two weeks', accent: 'Right word. Mind the accent.', article: 'Right word, other gender.' }[result]}</span><strong lang="es">${esc(w.es)}</strong>${extra(w).replace('class="muted"', '')}</div>`;
  band.addEventListener('pointerdown', e => e.preventDefault());
  band.addEventListener('click', next);
  foot.replaceWith(band);
  R.auto = setTimeout(next, result === 'right' || result === 'easy' ? (w.note || w.alt?.length ? 1900 : 1150) : 2700);
}

function next() { if (!R) return; clearTimeout(R.auto); R.at++; ask(); }

function end() {
  const { size, right, missed, topic } = R, more = plan(env.state, R.words, env.today, { topic });
  const left = more.some(id => !env.state.cards[id] || env.state.cards[id].due <= env.today);
  app.innerHTML = `<div class="page vocab"><section><h1>${missed.length ? `${right} of ${size} right` : 'All of them right'}</h1><p class="muted about">${missed.length ? 'The ones below come back tomorrow.' : 'They come back later and later, as long as you remember them.'}</p></section>
    ${missed.length ? `<section><ul class="miss">${missed.map(w => `<li><b lang="es">${esc(w.es)}</b><span lang="fr">${esc(w.fr)}</span></li>`).join('')}</ul></section>` : ''}
    <div class="stack-btns">${left ? '<button class="main-btn" id="more">Another round</button>' : ''}<a class="line-btn wide" href="${back()}">Finish</a></div></div>`;
  $('#more')?.addEventListener('click', () => review(topic));
  R = { topic };
  scrollTo(0, 0);
}
