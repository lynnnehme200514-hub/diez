// The library: a wall with one shelf of books and an open diary on the table.
// Also turns a book out of the shelf and opens it.

import { tile } from './tile.js';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Every book on the shelf, in order. `to` is where it opens. */
export const BOOKS = [
  { id: 'vocab', name: 'Vocabulary', cloth: 'green', to: '#vocab', h: 97 },
  { id: 'escritura', name: 'Writing', cloth: 'rose', to: 'escritura/', h: 91 },
  { id: 'lessons', name: 'Grammar', cloth: 'cobalt', to: '#lessons', h: 100 },
  { id: 'game', name: 'The game', cloth: 'night', to: '#game', h: 95 },
  { id: 'progress', name: 'Progress', cloth: 'plum', to: '#progress', h: 89 },
];
export const bookFor = id => BOOKS.find(b => b.id === id);

let last = null; // the book just closed settles back into its place

const spine = (b, waiting) => `<a class="spine ${b.cloth}${b.id === last ? ' back-in' : ''}" href="${b.to}" data-book="${b.id}" style="height:${b.h}%"><span>${b.name}</span>${waiting ? `<em class="ribbon" aria-label="${waiting} waiting">${waiting > 99 ? '99+' : waiting}</em>` : ''}</a>`;

/** `day`: { title, lead, done, left, started, week: [{state, focus, now}] } */
export function libraryHtml(day, below = '') {
  const books = BOOKS.map(b => spine(b, day.waiting?.[b.id]));
  books.splice(2, 0, '<i class="spine clay" style="height:84%"></i>');
  books.push('<i class="spine cream" style="height:92%"></i>');
  const week = day.week.map(d => `<i class="${d.state}${d.now ? ' today' : ''}">${tile(d.focus, d.state === 'done' ? 'full' : 'line')}</i>`).join('');
  return `<div class="library${below ? ' more' : ''}">
    <div class="scene">
      <div class="shelf"><div class="books">${books.join('')}<img class="nopal" src="art/nopal.webp" alt="" width="128" height="200"></div><img class="plank" src="art/plank.webp" alt="" width="760" height="70"></div>
      <section class="diary">
        <div class="leaf"><h1 lang="es">${day.title}</h1><p>${day.lead}</p></div>
        <div class="leaf"><p class="week" role="img" aria-label="${day.weekLabel}">${week}</p>${day.done
          ? `<p class="done-note">Today is done.</p>`
          : `<button class="seal" id="start"><small>${day.started ? 'Continue' : 'Start'}</small><b>${day.left}</b><span>${day.started ? 'min left' : 'minutes'}</span></button>`}</div>
      </section>
    </div>${below}</div>`;
}

export function wireLibrary(root) {
  last = null;
  root.querySelectorAll('[data-book]').forEach(a => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    openBook(bookFor(a.dataset.book), a);
  }));
}

export const closed = id => { last = id; };

/** The book turns out of the shelf, shows its cover, opens, and its page becomes the screen. */
async function openBook(book, el) {
  const go = () => { if (book.to.startsWith('#')) location.hash = book.to.slice(1); else location.href = book.to; };
  if (still() || !el.animate || document.querySelector('.opening')) return go();
  const r = el.getBoundingClientRect(), W = innerWidth, H = innerHeight;
  const h = Math.min(H * .62, 460), w = h * .745, thick = r.width * h / r.height;
  const layer = document.createElement('div');
  layer.className = 'opening';
  layer.innerHTML = `<div class="vol ${book.cloth}" style="width:${w}px;height:${h}px;left:${(W - w) / 2}px;top:${(H - h) / 2}px;--thick:${thick}px">
    <div class="vol-page"></div><div class="vol-cover"><strong>${book.name}</strong></div><div class="vol-spine"><span>${book.name}</span></div></div>`;
  document.body.append(layer);
  el.style.visibility = 'hidden';
  const vol = layer.firstElementChild, cover = vol.querySelector('.vol-cover'), page = vol.querySelector('.vol-page');
  // Start: only the spine shows, exactly where the book stands on the shelf.
  const k = r.height / h, x = r.left + r.width / 2 - W / 2, y = r.top + r.height / 2 - H / 2;
  const at = (dx, dy, s, turn) => `translate(${dx}px, ${dy}px) scale(${s}) rotateY(${turn}deg)`;
  await vol.animate([
    { transform: at(x, y, k, 90), easing: 'cubic-bezier(.3,0,.3,1)' },
    { transform: at(x, y - 34, k * 1.04, 90), offset: .24, easing: 'cubic-bezier(.45,0,.2,1)' },
    { transform: at(0, 0, 1, 0) },
  ], { duration: 780, fill: 'forwards' }).finished;
  cover.animate([{ transform: 'translateZ(calc(var(--thick) / 2)) rotateY(0deg)' }, { transform: 'translateZ(calc(var(--thick) / 2)) rotateY(-168deg)' }], { duration: 560, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
  const grow = Math.max(W / w, H / h) * 1.15;
  await vol.animate([{ transform: at(0, 0, 1, 0) }, { transform: at(0, 0, 1.04, 0), offset: .35, easing: 'cubic-bezier(.6,0,.4,1)' }, { transform: at(0, 0, grow, 0) }], { duration: 620, fill: 'forwards' }).finished;
  page.style.background = 'var(--ground)';
  go();
  if (book.to.startsWith('#')) await layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }).finished;
  // A page outside this one replaces the screen by itself; clean up in case it is cached and shown again.
  setTimeout(() => { layer.remove(); el.style.visibility = ''; }, book.to.startsWith('#') ? 0 : 1500);
}
