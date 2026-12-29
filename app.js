import { VERBS, TENSES, PRONOUN, conj, grade, isIrregular } from './engine.js';
import { FOCUS, WHY, WARMUP } from './data.js';
import { LESSONS } from './lessons.js';
import { SESSION, PHASES, load, newState, isoDay, focusFor, createSession, wall, accuracy, mixups, stubborn } from './session.js';
import { build, diagnose, shortName, SENSE } from './explain.js';
import { tile } from './tile.js';
import { WORDS } from './vocab.js';
import { newVocab, loadVocab, wordsFor, record, stats } from './vocabulary.js';
import { vocabScreen, stopReview, reviewing } from './vocabview.js';
import { pack, unpack } from './backup.js';
import { gameScreen, stopGame } from './gameview.js';
import { libraryHtml, wireLibrary, closed, bookFor } from './library.js';

const KEY = 'diez';
const app = document.getElementById('app');
const $ = (sel, root = app) => root.querySelector(sel);
const $$ = (sel, root = app) => [...root.querySelectorAll(sel)];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const first = t => t.split('/')[0];
const group = t => TENSES[first(t)].group;
const capital = s => s[0].toUpperCase() + s.slice(1);

// ---------- storage ----------

const read = () => { try { return load(localStorage.getItem(KEY)); } catch { return newState(); } };
let state = read();
let storageOk = true;
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); storageOk = true; } catch { storageOk = false; }
}
const WORD_KEY = 'diez-vocab';
let words = (() => { try { return loadVocab(localStorage.getItem(WORD_KEY)); } catch { return newVocab(); } })();
function saveWords() { try { localStorage.setItem(WORD_KEY, JSON.stringify(words)); } catch { storageOk = false; } }
navigator.storage?.persist?.().catch(() => {});

// ---------- speech ----------

let voice = null;
const pickVoice = () => {
  const all = window.speechSynthesis?.getVoices() ?? [];
  voice = all.find(v => /es[-_]ES/i.test(v.lang)) ?? all.find(v => /^es/i.test(v.lang)) ?? null;
};
pickVoice();
window.speechSynthesis?.addEventListener?.('voiceschanged', pickVoice);
function speak(text, always = false) {
  if (!(state.set.sound || always) || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'es-ES'; u.rate = 0.95;
  if (voice) u.voice = voice;
  speechSynthesis.speak(u);
}

// ---------- shared pieces ----------

// Singular on the left, plural on the right.
const formGrid = (v, t, p) => `<dl class="forms ${group(t)}">${['1s', '1p', '2s', '2p', '3s', '3p'].map(q => q === '2p' && !state.set.vos ? '<dt></dt><dd></dd>' : `<dt>${PRONOUN[q]}</dt><dd lang="es"${q === p ? ' class="hit"' : ''}>${conj(v, t, q)}</dd>`).join('')}</dl>`;

const ruleCard = f => `<div class="rule ${f.group}"><p>${f.lead}</p><table>${f.rows.map(([a, b]) => `<tr><td lang="es">${a}</td><td>${b}</td></tr>`).join('')}</table><p class="trap">${f.trap}</p></div>`;

const wallHtml = (drop = false) => {
  const today = isoDay(), tiles = wall(state, today), n = state.done;
  return `<div class="wall" role="img" aria-label="${n} ${n === 1 ? 'day' : 'days'} done">${tiles.map((d, i) => {
    const now = d.date === today, done = d.state === 'done';
    const id = d.focus ?? FOCUS[i % FOCUS.length].id;
    return `<div class="${now && !done ? 'now' : ''} ${now && done && drop ? 'drop' : ''}">${tile(id, done ? 'full' : 'line')}</div>`;
  }).join('')}</div>`;
};

// ---------- today ----------

let installEvent = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; if (route() === 'today') today(); });
addEventListener('appinstalled', () => { installEvent = null; if (route() === 'today') today(); });
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);

function installHtml() {
  if (installed()) return '';
  if (installEvent) return `<section class="install"><h2>Put Diez on this phone</h2><p>It gets its own icon and works without internet.</p><button class="main-btn" id="install">Install Diez</button></section>`;
  if (isApple) return `<section class="install"><h2>Put Diez on this iPhone</h2><ol><li>Open this page in Safari.</li><li>Tap Share, then Add to Home Screen.</li><li>Start from the new icon. Your progress is kept there, not in Safari.</li></ol></section>`;
  if (/Android/.test(navigator.userAgent)) return `<section class="install"><h2>Put Diez on this phone</h2><p>Open the Chrome menu and tap Add to home screen.</p></section>`;
  return '';
}

function today() {
  const date = isoDay(), day = state.days[date], f = focusFor(state, date);
  const days = wall(state, date), row = Math.floor(days.findIndex(d => d.date === date) / 7) * 7;
  const week = days.slice(row, row + 7).map((d, i) => ({ state: d.state, now: d.date === date, focus: d.focus ?? (d.date === date ? f : FOCUS[(row + i) % FOCUS.length]).id ?? f.id }));
  const next = day?.done ? focusFor({ ...state, days: {} }, date) : f;
  const below = `${storageOk ? '' : '<p>This browser is blocking storage, so progress will be lost when you close the page. Turn off private browsing.</p>'}${installHtml()}`;
  app.innerHTML = libraryHtml({
    title: next.title, lead: day?.done ? 'Your next topic, for tomorrow.' : next.lead, done: !!day?.done,
    started: !!day?.sec, left: Math.ceil((SESSION - (day?.sec ?? 0)) / 60),
    waiting: { vocab: stats(words, wordsFor(WORDS, words).filter(w => !w.rude), date).due },
    week, weekLabel: `This week: ${week.filter(d => d.state === 'done').length} of 7 days done`,
  }, below && `<div class="home">${below}</div>`);
  wireLibrary(app);
  $('#start')?.addEventListener('click', () => { location.hash = 'session'; });
  $('#install')?.addEventListener('click', async () => { const e = installEvent; installEvent = null; await e.prompt(); today(); });
}

// ---------- session ----------

const ACCENTS = ['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü'];
const IDLE = 60_000;
let S = null;

function startSession() {
  const date = isoDay();
  if (state.days[date]?.done) { location.replace('#today'); return; }
  const plan = createSession(state, date);
  S = { plan, sec: state.days[date].sec, item: null, told: false, lastAct: Date.now(), auto: 0, warmAt: 0 };
  S.tick = setInterval(tick, 1000);
  app.innerHTML = '';
  fit();
  next();
}

function stopSession() {
  if (!S) return;
  clearInterval(S.tick); clearTimeout(S.auto);
  S.plan.finish(S.sec);
  save();
  window.speechSynthesis?.cancel();
  S = null;
}

function tick() {
  if (document.hidden) return;
  S.idle = Date.now() - S.lastAct > IDLE;
  if (!S.idle) S.sec = Math.min(SESSION, S.sec + 1);
  paintClock();
}

function paintClock() {
  $$('.clock i').forEach((el, i) => el.style.setProperty('--f', Math.max(0, Math.min(1, S.sec / 60 - i))));
  const el = $('.left');
  if (el) el.textContent = S.idle ? 'Paused' : S.sec >= SESSION ? 'Last one' : `${Math.ceil((SESSION - S.sec) / 60)} min`;
}

for (const ev of ['pointerdown', 'keydown', 'input']) addEventListener(ev, () => { if (S) { S.lastAct = Date.now(); } }, { passive: true });

const bar = () => `<header class="bar"><button id="quit" aria-label="Pause and go back"><svg viewBox="0 0 20 20"><path d="M4 4L16 16M16 4L4 16"/></svg></button><div class="clock" role="img" aria-label="Time used">${'<i></i>'.repeat(10)}</div><span class="left"></span></header>`;

/** Show the next view without ever leaving the page without a focused input, so the keyboard stays up. */
function swap(html, cls = '') {
  const old = $('.session'), view = document.createElement('form');
  view.className = 'session ' + cls;
  view.noValidate = true;
  view.innerHTML = bar() + html;
  app.append(view);
  const input = $('input.gap', view);
  input?.focus({ preventScroll: true });
  old?.remove();
  $('#quit', view).type = 'button';
  $('#quit', view).addEventListener('click', () => { location.hash = 'today'; });
  view.addEventListener('submit', e => { e.preventDefault(); S.told ? next() : submit(); });
  paintClock();
  return view;
}

function next() {
  clearTimeout(S.auto);
  const item = S.plan.next(S.sec);
  if (!item) return end();
  S.item = item; S.told = false;
  if (item.kind === 'rule') return showRule(item.focus);
  if (item.kind === 'form') showForm(item); else showSentence(item);
}

const phaseName = item => item.again ? 'One you missed, again' : PHASES.find(p => p.id === (item.fresh ? 'mix' : item.phase)).name;

function showRule(f) {
  S.told = true;
  swap(`<div class="ask"><p class="phase">Topic of the day</p><h1 lang="es">${f.title}</h1>${ruleCard(f)}</div><div class="foot"><button class="main-btn">Practise it</button></div>`);
}

const inputHtml = (i, label) => `<input class="gap" data-i="${i}" lang="es" aria-label="${esc(label)}" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="${label ? 'go' : 'next'}">`;
const typeFoot = `<div class="foot"><div class="keys">${ACCENTS.map(a => `<button type="button" data-k="${a}" tabindex="-1">${a}</button>`).join('')}</div><button class="main-btn" id="check">Show answer</button></div>`;

function showForm({ gap, phase, cue, again }) {
  const { v, t, p } = gap, T = TENSES[t];
  let steps = '';
  if (phase === 'warm') {
    const at = WARMUP.findIndex(([x]) => x === t);
    steps = `<div class="steps" aria-hidden="true">${WARMUP.map(([x], i) => `<i class="${group(x)} ${i < at ? 'on' : i === at ? 'at' : ''}"></i>`).join('')}</div>`;
  }
  const who = t === 'part' ? 'he' : PRONOUN[p];
  const line = cue ? `${cue}, ${who}` : who;
  swap(`<div class="ask ${T.group}">${steps || `<p class="phase">${phaseName(S.item)}</p>`}
    <p class="verb" lang="es">${v}<small lang="en">${VERBS[v].en}</small></p>
    <span class="chip">${T.name}${again ? '' : `: ${SENSE[t]}`}</span>
    <label class="line"><span lang="es">${line}</span>${inputHtml(0, `${v}, ${T.name}, ${who}`)}</label></div>${typeFoot}`);
  wireTyping();
}

function phraseHtml(s, slot) {
  return s.parts.map(x => typeof x === 'number' ? slot(s.gaps[x], x) : esc(x).replace(/\u0001/g, '<span data-sig>').replace(/\u0002/g, '</span>')).join('');
}
const hint = g => `<small>${g.v}${g.who ? `, ${g.who}` : ''}</small>`;

function showSentence(item) {
  const { s, mode } = item;
  const head = `<p class="phase">${phaseName(item)}</p>${s.lead ? `<p class="lead" lang="es">${s.lead}</p>` : ''}`;
  if (mode === 'tap') {
    swap(`<div class="ask">${head}<p class="phrase" lang="es">${phraseHtml(s, g => `<span class="blank">${hint(g)}</span>`)}</p><p class="muted">${esc(s.en)}</p></div>
      <div class="foot"><div class="picks" lang="es">${item.options.map(o => `<button type="button" data-o="${o}">${o}</button>`).join('')}</div></div>`);
    $$('[data-o]').forEach(b => b.addEventListener('click', () => { if (!S.told) tell([b.dataset.o]); }));
  } else {
    swap(`<div class="ask">${head}<p class="phrase" lang="es">${phraseHtml(s, (g, i) => `<span class="slot">${inputHtml(i, `${g.v} ${g.who}`)}${hint(g)}</span>`)}</p><p class="muted">${esc(s.en)}</p></div>${typeFoot}`);
    wireTyping();
  }
}

function wireTyping() {
  const inputs = $$('input.gap'), check = $('#check');
  let active = inputs[0];
  const label = () => { check.textContent = inputs.some(i => i.value.trim()) ? 'Check' : 'Show answer'; };
  inputs.forEach(i => { i.addEventListener('focus', () => { active = i; }); i.addEventListener('input', label); });
  $$('.keys button').forEach(b => {
    // Keep the keyboard open: the key must not take the focus away from the input.
    b.addEventListener('pointerdown', e => e.preventDefault());
    b.addEventListener('click', () => { active.focus({ preventScroll: true }); active.setRangeText(b.dataset.k, active.selectionStart, active.selectionEnd, 'end'); label(); });
  });
  check.addEventListener('pointerdown', e => e.preventDefault());
}

function submit() {
  const inputs = $$('input.gap');
  if (!inputs.length) return;
  // Enter in the first of two gaps moves on to the second.
  const empty = inputs.find(i => !i.value.trim());
  if (empty && inputs.some(i => i.value.trim()) && document.activeElement !== empty) { empty.focus({ preventScroll: true }); return; }
  tell(inputs.map(i => i.value));
}

function tell(answers) {
  const { item } = S, gaps = item.kind === 'sent' ? item.s.gaps : [item.gap];
  const grades = gaps.map((g, i) => grade(answers[i] ?? '', g.v, g.t, g.p));
  const ok = S.plan.record(item, grades);
  S.told = true;
  S.plan.finish(Math.min(S.sec, SESSION - 1));
  save();
  const spoken = item.kind === 'sent' ? item.s.full : conj(gaps[0].v, gaps[0].t, gaps[0].p);
  speak(spoken);
  if (ok) tellRight(item, gaps, grades); else tellWrong(item, gaps, grades);
}

function tellRight(item, gaps, grades) {
  const slip = grades.some(g => g.result === 'accent');
  const foot = $('.foot');
  const band = document.createElement('div');
  band.className = `band ${group(gaps[0].t)}`;
  // Same height as what it covers, so nothing jumps.
  band.style.minHeight = foot.offsetHeight + 'px';
  const answer = item.kind === 'sent' ? item.s.full : grades[0].result === 'accent' ? grades[0].answer : grades[0].given;
  band.innerHTML = `<div role="status"><span>${slip ? 'Right form. Mind the accent.' : 'Right'}</span><strong lang="es">${esc(answer)}</strong></div>`;
  band.addEventListener('pointerdown', e => e.preventDefault());
  band.addEventListener('click', next);
  foot.replaceWith(band);
  S.auto = setTimeout(next, slip ? 2600 : item.kind === 'sent' ? 1700 : 1000);
}

function tellWrong(item, gaps, grades) {
  document.activeElement?.blur?.();
  const bad = gaps.map((g, i) => ({ g, r: grades[i] })).filter(x => x.r.result === 'wrong');
  const lines = bad.map(({ g, r }) => {
    const t = first(g.t), made = build(g.v, t, g.p), slip = diagnose(r, g.v, g.t, g.p);
    return `<div class="told-list ${group(t)}">${slip ? `<p>${esc(slip)}</p>` : ''}<p>${item.kind === 'sent' ? `<b lang="es">${g.v}</b>, ${shortName(t)}. ` : ''}${made}</p>${t === 'part' ? '' : formGrid(g.v, t, g.p)}</div>`;
  }).join('');
  const top = item.kind === 'sent'
    ? `<p class="phrase told" lang="es">${phraseHtml(item.s, (g, i) => `<b class="${group(g.t)}">${i === 0 && item.s.opens ? capital(conj(g.v, first(g.t), g.p)) : conj(g.v, first(g.t), g.p)}</b>`).replace(/<span data-sig>(.*?)<\/span>/g, '<u>$1</u>')}</p><p class="muted">${esc(item.s.en)}</p><p>${WHY[item.s.code]}</p>`
    : `<p class="verb" lang="es">${conj(item.gap.v, item.gap.t, item.gap.p)}<small lang="en">${item.gap.v}, ${shortName(item.gap.t)}</small></p>`;
  swap(`<div class="ask">${top}${lines}</div><div class="foot"><button class="main-btn" id="go">Next</button></div>`);
  $('.ask').scrollTop = 0;
  $('#go').focus({ preventScroll: true });
}

function end() {
  const date = isoDay();
  clearInterval(S.tick);
  S.plan.finish(SESSION);
  S = null;
  save();
  const day = state.days[date] ?? Object.values(state.days).at(-1);
  app.innerHTML = `${wallHtml(true)}<div class="end"><div><h1>Ten minutes done</h1><p class="muted about">${day.ok} of ${day.n} right the first time.</p></div>
    ${day.miss.length ? `<section><h2>These come back tomorrow</h2><ul class="miss">${day.miss.slice(0, 8).map(m => `<li><b lang="es">${conj(m.v, m.t, m.p)}</b><span>${m.v}, ${shortName(m.t)}</span></li>`).join('')}</ul></section>` : ''}
    <button class="main-btn" id="done">Finish</button></div>`;
  $('#done').addEventListener('click', () => { location.hash = 'today'; });
  scrollTo(0, 0);
}

// iPhone keyboards cover the page instead of resizing it, so follow the visible area.
function fit() {
  const vv = window.visualViewport;
  if (!vv) return;
  document.documentElement.style.setProperty('--vh', vv.height + 'px');
  document.documentElement.style.setProperty('--vt', vv.offsetTop + 'px');
}
window.visualViewport?.addEventListener('resize', fit);
window.visualViewport?.addEventListener('scroll', fit);

document.addEventListener('visibilitychange', () => {
  if (document.hidden && S) { S.plan.finish(Math.min(S.sec, SESSION - 1)); save(); }
  if (!document.hidden) { if (S) S.lastAct = Date.now(); else if (route() === 'today') today(); }
});

// ---------- progress ----------

function progress() {
  const rows = ['pres', 'prsub', 'perf', 'pret', 'impf', 'plup', 'fut', 'cond', 'isub', 'psub', 'condp', 'part'].map(t => {
    const a = accuracy(state, t), T = TENSES[t];
    return `<div class="${T.group}"><p>${T.name}<span>${a === null ? 'not yet' : Math.round(a * 100) + '%'}</span></p><div class="meter"><i style="width:${(a ?? 0) * 100}%"></i></div></div>`;
  }).join('');
  const mix = mixups(state).slice(0, 4), hard = stubborn(state).slice(0, 8);
  app.innerHTML = `<div class="page">${wallHtml()}<section><h1>Where you stand</h1><p class="muted about">Your last 20 answers in each tense.</p><div class="times">${rows}</div></section>
    <section><h2>What you mix up</h2>${mix.length ? `<ul class="miss">${mix.map(m => `<li><b lang="es">${TENSES[m.gave].ex} for ${TENSES[m.want].ex}</b><span>${shortName(m.gave)} for ${shortName(m.want)}, ${m.n} ${m.n === 1 ? 'time' : 'times'}</span></li>`).join('')}</ul>` : '<p class="muted about">When you write one tense and need another, the pair shows up here.</p>'}</section>
    <section><h2>Stubborn forms</h2>${hard.length ? `<ul class="miss">${hard.map(h => { const [v, t] = h.key.split('.'); return `<li><b lang="es">${conj(v, t, '1s')}</b><span>${v}, ${shortName(t)}, missed ${h.wrong} ${h.wrong === 1 ? 'time' : 'times'}</span></li>`; }).join('')}</ul>` : '<p class="muted about">Forms you miss collect here until you get them right three times.</p>'}</section>
    <section><h2>Settings</h2>
      <label class="set">Practise vosotros<input type="checkbox" id="vos" ${state.set.vos ? 'checked' : ''}></label>
      <label class="set">Read answers aloud<input type="checkbox" id="sound" ${state.set.sound ? 'checked' : ''}></label>
      <div class="set" style="display:block;padding-top:16px"><p>Everything in the library, your texts included, lives only on this phone. Copy it to keep a backup or move to another phone.</p>
      <div class="row"><button class="line-btn" id="copy">Copy backup</button><button class="line-btn" id="restore">Restore backup</button></div><div id="box" aria-live="polite"></div></div>
    </section></div>`;
  $('#vos').addEventListener('change', e => { state.set.vos = e.target.checked; save(); });
  $('#sound').addEventListener('change', e => { state.set.sound = e.target.checked; save(); });
  const box = $('#box');
  $('#copy').addEventListener('click', async () => {
    const text = pack(localStorage);
    try { await navigator.clipboard.writeText(text); box.innerHTML = '<p class="about">Backup copied. Paste it into a note to keep it.</p>'; }
    catch { box.innerHTML = '<textarea readonly aria-label="Backup"></textarea><p>Copy this text and keep it in a note.</p>'; $('textarea', box).value = text; $('textarea', box).select(); }
  });
  $('#restore').addEventListener('click', () => {
    box.innerHTML = '<textarea aria-label="Paste your backup" placeholder="Paste your backup here"></textarea><div class="row"><button class="line-btn" id="use">Replace everything here</button></div><p id="msg"></p>';
    $('#use', box).addEventListener('click', () => {
      if (!unpack($('textarea', box).value.trim(), localStorage)) { $('#msg', box).textContent = 'That text is not a Diez backup. Copy the whole text and try again.'; return; }
      location.reload();
    });
  });
}

// ---------- lessons ----------

const AREAS = [['present', 'Now'], ['past', 'The past'], ['future', 'What’s coming'], ['unreal', 'Wishes, would and if']];
const PERSON_HEAD = q => q === 'part' ? 'participle' : PRONOUN[q];

/** One group of exceptions: a table of verb, then the forms that show the change. */
function exceptionHtml(l, g) {
  const t = g.tense ?? l.exceptionsOf;
  let body = '';
  if (g.rows) body = `<table>${g.rows.map(([a, b]) => `<tr><td lang="es">${a}</td><td>${b}</td></tr>`).join('')}</table>`;
  else if (g.verbs && g.show.length === 6) body = g.verbs.map(v => `<h4 lang="es">${v}</h4>${formGrid(v, t)}`).join('');
  else if (g.verbs) body = `<table class="verbs"><tr><th></th>${g.show.map(q => `<th>${PERSON_HEAD(q)}</th>`).join('')}</tr>${g.verbs.map(v => `<tr lang="es"><th scope="row">${v}</th>${g.show.map(q => `<td>${conj(v, t, q === 'part' ? '1s' : q)}</td>`).join('')}</tr>`).join('')}</table>`;
  return `<div class="group"><h3>${g.title}</h3>${g.note ? `<p class="muted">${g.note}</p>` : ''}${body}</div>`;
}

const list = items => `<ul>${items.map(x => `<li>${x}</li>`).join('')}</ul>`;

function lessonPage(l) {
  app.innerHTML = `<article class="page lesson ${l.group}">
    <header><a class="back" href="#lessons">All lessons</a><h1>${l.title}</h1><p class="chip" lang="es">${l.es}</p><p class="what">${l.what}</p></header>
    <section><h2>When to use it</h2>${list(l.when)}</section>
    <section><h2>How to make it</h2>${list(l.how)}${(l.tables ?? []).map(x => `<h4 lang="es">${x.label ?? x.v}</h4>${formGrid(x.v, x.t)}`).join('')}</section>
    ${l.exceptions.length ? `<section><h2>${l.exceptionsOf ? 'Exceptions' : 'Good to know'}</h2>${l.exceptions.map(g => exceptionHtml(l, g)).join('')}</section>` : ''}
    <section><h2>Examples</h2><table>${l.examples.map(([a, b]) => `<tr><td lang="es">${a}</td><td>${b}</td></tr>`).join('')}</table></section>
    <section><h2>The usual mistake</h2><p class="trap">${l.trap}</p></section>
    <a class="line-btn back-btn" href="#lessons">All lessons</a></article>`;
}

let lookup = 'hacer';
function lessons() {
  const id = location.hash.split('/')[1], one = LESSONS.find(l => l.id === id);
  if (one) return lessonPage(one);
  const verbs = Object.keys(VERBS).filter(v => !VERBS[v].solo).sort((a, b) => a.localeCompare(b, 'es'));
  app.innerHTML = `<div class="page"><section><h1>Lessons</h1><p class="muted about">Each time in plain words, with every exception the app trains.</p>
    ${AREAS.map(([g, name]) => `<div class="area ${g}"><h2>${name}</h2>${LESSONS.filter(l => l.group === g).map(l => `<a class="entry" href="#lessons/${l.id}"><strong>${l.title}</strong><span lang="es">${l.es}</span></a>`).join('')}</div>`).join('')}</section>
    <section><h2 id="look">Look up a verb</h2><select id="verb" aria-labelledby="look">${verbs.map(v => `<option value="${v}" ${v === lookup ? 'selected' : ''}>${v}, ${VERBS[v].en}</option>`).join('')}</select><div id="table"></div></section></div>`;
  const draw = () => {
    $('#table').innerHTML = ['pres', 'prsub', 'perf', 'pret', 'impf', 'fut', 'cond', 'isub'].map(t => `<div class="tense ${group(t)}"><p><span class="chip">${TENSES[t].name}</span><span>${isIrregular(lookup, t) ? 'irregular' : 'regular'}</span></p>${formGrid(lookup, t)}${t !== 'perf' && build(lookup, t, '3s') ? `<p class="muted" style="display:block">${build(lookup, t, '3s')}</p>` : ''}</div>`).join('');
  };
  $('#verb').addEventListener('change', e => { lookup = e.target.value; draw(); });
  draw();
}

// ---------- game ----------

function game() {
  gameScreen({
    app, vos: state.set.vos,
    words: () => wordsFor(WORDS, words),
    onVerbMiss: (want, gave) => { const k = `${want}>${gave}`; state.mix[k] = (state.mix[k] ?? 0) + 1; save(); },
    onWordMiss: id => { record(words, id, 'wrong', isoDay()); saveWords(); },
  });
}

// ---------- vocabulary ----------

const vocab = () => vocabScreen({
  app, state: words, today: isoDay(), fit, save: saveWords,
  words: () => wordsFor(WORDS, words),
  speak: (text, always) => speak(text, always),
});

// ---------- routes ----------

const route = () => ({ '#session': 'session', '#progress': 'progress', '#lessons': 'lessons', '#game': 'game', '#vocab': 'vocab' })[location.hash.split('/')[0]] ?? 'today';
// Full screens that must not be interrupted by an update.
const busy = () => ['session', 'game'].includes(route()) || reviewing();
let was = null;
function go() {
  const r = route(), book = bookFor(r);
  if (r !== 'session') stopSession();
  if (r !== 'game') stopGame();
  if (r !== 'vocab') stopReview();
  if (updateWaiting && !busy()) return location.reload();
  if (was && was !== r) closed(was);
  was = r;
  document.body.className = r === 'today' ? 'room' : busy() ? 'busy' : book ? `inside ${book.cloth}` : 'busy';
  document.querySelector('#top strong').textContent = book?.name ?? '';
  ({ today, progress, lessons, game, vocab, session: startSession })[r]();
  scrollTo(0, 0);
}
// A new version was downloaded: switch to it, but never in the middle of a session.
let updateWaiting = false;
addEventListener('hashchange', go);
// Opening the app always lands on Today, even if it was closed in the middle of a session.
if (busy()) history.replaceState(null, '', '#today');
go();

if ('serviceWorker' in navigator) {
  const sw = navigator.serviceWorker, updating = !!sw.controller;
  sw.register('sw.js').then(reg => {
    // An iPhone often wakes the app without reloading it, so ask again each time.
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
  }).catch(() => {});
  sw.addEventListener('controllerchange', () => {
    if (!updating) return;
    if (busy()) updateWaiting = true; else location.reload();
  });
}
