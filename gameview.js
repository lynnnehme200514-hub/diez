// The night library: draws the game, moves the book and plays the sounds.
// The rules (what is asked, scores, levels) are in game.js.

import { TENSES } from './engine.js';
import { createGame, fallTime, multiplier, tensesAt, LIVES } from './game.js';
import { shortName, SENSE } from './explain.js';
import { modeFor } from './vocabulary.js';
import { play, wake } from './zzfx.js';

const KEY = 'diez-game';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const read = () => { try { return { best: {}, sound: true, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return { best: {}, sound: true }; } };
let keep = read();
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(keep)); } catch { /* scores are a bonus */ } };
const sound = (name, arg) => { if (keep.sound) play(name, arg); };

// Lanterns and window in the painting, as fractions of the picture (720 x 1280).
const LAMPS = [[.224, .192, 1], [.771, .192, 1], [.205, .565, 1], [.79, .565, 1], [.352, .643, .5], [.645, .643, .5]];
const MOON = [.5, .3];
const HUE = { past: '110,150,255', present: '255,205,80', future: '90,225,160', unreal: '235,110,190', gold: '255,214,120', moon: '170,205,255', ember: '255,110,60' };

let G = null; // the run on screen

export function stopGame() {
  if (!G) return;
  cancelAnimationFrame(G.raf); clearTimeout(G.wait);
  removeEventListener('resize', G.resize); removeEventListener('keydown', G.key); document.removeEventListener('visibilitychange', G.hide);
  G = null;
}

/** env: { app, words(), vos, onVerbMiss(want, gave), onWordMiss(id) } */
export function gameScreen(env) {
  stopGame();
  keep = read();
  env.app.innerHTML = `<div class="arena">
    <div class="hall"></div><canvas></canvas>
    <header><a href="#today" aria-label="Back to the library"><svg viewBox="0 0 20 20"><path d="M4 4L16 16M16 4L4 16"/></svg></a>
      <div class="candles" role="img"></div><p class="score" aria-live="off"></p>
      <button class="mute" aria-label="Sound" aria-pressed="${keep.sound}"><svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4Z"/><path class="on" d="M16 9.2c1.6 1.6 1.6 4 0 5.6M18.4 6.8c3 3 3 7.4 0 10.4"/><path class="off" d="M16.5 9.5l5 5M21.5 9.5l-5 5"/></svg></button></header>
    <p class="combo" aria-hidden="true"></p>
    <div class="flight"><div class="vol night" hidden><div class="vol-page"></div><div class="vol-back"></div><div class="vol-cover"><p lang="es"></p><small></small></div><div class="vol-spine"></div></div></div>
    <p class="call" role="status"></p>
    <div class="cases"></div><div class="sheet"></div></div>`;
  const $ = s => env.app.querySelector(s);
  const canvas = $('canvas'), ctx = canvas.getContext('2d');
  const g = G = {
    env, $, canvas, ctx, ctxW: 0, ctxH: 0, bits: [], dust: [], glow: {}, charm: 0, shake: 0, t: 0, last: 0, phase: 'menu', at: 0, game: null,
    vol: $('.vol'), cover: $('.vol-cover'), pose: { x: 0, y: 0, s: 1, ry: 0, rz: 0, rx: 0 }, paused: false,
  };
  g.resize = () => size(g); g.key = e => key(g, e);
  g.hide = () => { if (document.hidden && g.phase === 'hang') pause(g); };
  addEventListener('resize', g.resize); addEventListener('keydown', g.key); document.addEventListener('visibilitychange', g.hide);
  $('.mute').addEventListener('click', e => { keep.sound = !keep.sound; store(); wake(); e.currentTarget.setAttribute('aria-pressed', keep.sound); sound('right', 3); });
  size(g);
  for (let i = 0; i < 46; i++) g.dust.push({ x: Math.random(), y: Math.random(), z: .3 + Math.random() * .7, p: Math.random() * 7 });
  menu(g);
  g.last = performance.now();
  g.raf = requestAnimationFrame(now => frame(g, now));
}

// ---------- menus ----------

function menu(g) {
  g.phase = 'menu'; g.vol.hidden = true;
  g.$('.arena').className = 'arena idle';
  const usable = g.env.words().filter(w => !w.low && modeFor(w) !== 'flip' && w.fr.length <= 44).length;
  const best = m => keep.best[m] ? `Best: ${keep.best[m]}` : 'Not played yet';
  g.$('.sheet').innerHTML = `<div class="title"><h1>The night library</h1><p>Books fly in from the window. Tap the shelf each one belongs to before it lands. You have three candles.</p></div>
    <div class="pair"><button class="cover cobalt" data-mode="verb"><b>Verbs</b><span>Which tense is it?</span><small>${best('verb')}</small></button>
    <button class="cover green" data-mode="word" ${usable < 3 ? 'disabled' : ''}><b>My words</b><span>French to Spanish</span><small>${usable < 3 ? 'Add some words first' : best('word')}</small></button></div>`;
  g.$('.sheet').querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { wake(); start(g, b.dataset.mode); }));
}

function start(g, mode) {
  g.game = createGame({ mode, words: g.env.words(), vos: g.env.vos });
  g.shown = null; g.charm = 0; g.bits.length = 0;
  g.$('.arena').className = 'arena playing';
  g.$('.sheet').innerHTML = '';
  g.$('.combo').textContent = '';
  hud(g);
  g.$('.cases').innerHTML = [0, 1, 2].map(i => `<button class="case" data-i="${i}"><i class="row"></i><span class="plate"></span></button>`).join('');
  g.$('.cases').querySelectorAll('.case').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); choose(g, +b.dataset.i); }));
  g.$('.cases').querySelectorAll('.case').forEach(b => b.addEventListener('click', e => { if (e.detail === 0) choose(g, +b.dataset.i); }));
  next(g);
}

function over(g) {
  const { game } = g, m = game.mode, record = game.score > (keep.best[m] ?? 0);
  if (record) { keep.best[m] = game.score; store(); }
  g.phase = 'over'; g.vol.hidden = true;
  sound('over');
  g.$('.arena').className = 'arena idle ended';
  g.$('.call').textContent = ''; g.$('.call').className = 'call';
  const seen = new Set(), rows = game.misses.filter(x => !seen.has(x.text) && seen.add(x.text)).map(x => m === 'verb'
    ? `<li><b lang="es">${esc(x.text)}</b><span>${esc(x.sub)}, ${shortName(x.right)}</span></li>`
    : `<li><b lang="es">${esc(x.right)}</b><span lang="fr">${esc(x.text)}</span></li>`).join('');
  g.$('.sheet').innerHTML = `<div class="paper"><h1>${record ? 'Your best run yet' : 'The candles are out'}</h1>
    <p class="big">${game.score}</p><p>${game.placed} ${game.placed === 1 ? 'book' : 'books'} shelved, longest run ${game.top}.${record ? '' : ` Best: ${keep.best[m] ?? 0}.`}</p>
    ${rows ? `<h2>To remember</h2><ul>${rows}</ul>` : ''}${m === 'word' && rows ? '<p>These words come back tomorrow in your vocabulary book.</p>' : ''}
    <button class="main-btn" id="again">Play again</button><a class="line-btn" href="#today">Back to the library</a></div>`;
  g.$('#again').addEventListener('click', () => { wake(); start(g, m); });
}

function pause(g) {
  g.paused = true;
  g.$('.sheet').innerHTML = '<button class="resume">Paused. Tap to go on.</button>';
  g.$('.resume').addEventListener('click', () => { g.paused = false; g.$('.sheet').innerHTML = ''; wake(); });
}

function hud(g) {
  const { game } = g, m = multiplier(game.combo);
  g.$('.score').textContent = game.score;
  const c = g.$('.candles');
  c.setAttribute('aria-label', `${game.lives} of ${LIVES} candles left`);
  c.innerHTML = Array.from({ length: LIVES }, (_, i) => `<i class="${i < game.lives ? '' : 'out'}"></i>`).join('');
  const combo = g.$('.combo'), text = game.combo >= 2 ? `${game.combo} in a row${m > 1 ? `, points ×${m}` : ''}` : '';
  if (combo.textContent !== text) { combo.textContent = text; if (text && !calm()) combo.animate([{ transform: 'scale(1.25)' }, { transform: 'none' }], 220); }
}

// ---------- one book ----------

function next(g) {
  const { game } = g, r = game.next();
  g.round = r; g.phase = 'in'; g.at = 0;
  g.need = fallTime(game.level) * (game.mode === 'word' ? 1.12 : 1);
  g.vol.className = `vol ${r.gold ? 'sun' : r.kind === 'verb' ? ['night', 'rose'][game.placed % 2] : ['night', 'plum', 'rose', 'cobalt'][game.placed % 4]}`;
  g.cover.firstElementChild.textContent = r.text;
  g.cover.firstElementChild.lang = r.kind === 'verb' ? 'es' : 'fr';
  g.cover.lastElementChild.textContent = r.sub;
  const long = Math.max(...r.text.split(/[\s/]+/).map(w => w.length)), lines = r.text.length / 12;
  g.cover.style.setProperty('--size', Math.max(15, Math.min(36, g.bookW * .74 / (long * .64), g.bookW * 1.05 / Math.max(2.4, lines + 1))) + 'px');
  g.vol.hidden = false;
  g.$('.call').textContent = ''; g.$('.call').className = 'call';
  const cases = [...g.$('.cases').children];
  cases.forEach((b, i) => {
    const o = r.options[i], plate = b.querySelector('.plate');
    b.className = `case ${r.kind === 'verb' ? TENSES[o].group : 'word'}`;
    plate.innerHTML = r.kind === 'verb' ? `<b lang="es">${shortName(o)}</b><small>${SENSE[o]}</small>` : `<b lang="es">${esc(o)}</b>`;
    // Long words get smaller letters, never a break in the middle.
    const name = r.kind === 'verb' ? shortName(o) : o, word = Math.max(...name.split(' ').map(w => w.length));
    plate.style.setProperty('--fs', Math.max(12, Math.min(name.length > 22 ? 15 : 18, (plate.clientWidth - 14) / (word * .6))) + 'px');
  });
  sound('fly');
}

function choose(g, i) {
  if (g.paused || (g.phase !== 'hang' && g.phase !== 'in') || !g.game) return;
  if (g.phase === 'in' && g.at < .2) return;
  const level = g.game.level, round = g.round, res = g.game.answer(i);
  const { x, y } = g.pose;
  g.from = { ...g.pose }; g.at = 0; g.pick = i;
  const cases = [...g.$('.cases').children];
  if (res.ok) {
    g.phase = 'home';
    sound(round.gold ? 'gold' : 'right', g.game.combo);
    const hue = round.kind === 'verb' ? HUE[TENSES[round.want].group] : HUE.gold;
    burst(g, x, y, 14, round.gold ? HUE.gold : HUE.moon, 150);
    g.land = () => {
      const b = cases[i].getBoundingClientRect(), box = g.canvas.getBoundingClientRect();
      const cx = b.left - box.left + b.width / 2, cy = b.top - box.top + 30;
      burst(g, cx, cy, round.gold ? 60 : 32, hue, 290);
      ring(g, cx, cy, hue);
      g.bits.push({ kind: 'text', text: '+' + res.gained, x: cx, y: cy - 16, vx: 0, vy: -64, life: 1, max: 1, size: round.gold ? 30 : 23 });
      cases[i].classList.add('lit');
      const row = cases[i].querySelector('.row'), s = document.createElement('i');
      s.className = 'mini ' + (['cobalt', 'green', 'plum', 'rose', 'night', 'sun'][Math.floor(Math.random() * 6)]);
      s.style.height = 78 + Math.random() * 22 + '%';
      row.append(s);
      if (row.childElementCount > 9) row.firstElementChild.remove();
      hud(g);
      if (g.game.level > level) levelUp(g);
    };
  } else {
    g.phase = 'drop'; g.shake = 1;
    sound('wrong');
    for (let k = 0; k < 9; k++) g.bits.push({ kind: 'page', x, y, vx: (Math.random() - .5) * 260, vy: -60 - Math.random() * 190, a: Math.random() * 6, va: (Math.random() - .5) * 9, life: 1.7, max: 1.7, size: 9 + Math.random() * 9 });
    cases[round.answer].classList.add('right');
    if (i >= 0) cases[i].classList.add('bad');
    const call = g.$('.call');
    call.className = 'call show';
    call.innerHTML = round.kind === 'verb'
      ? `<b lang="es">${esc(round.text)}</b> is ${esc(shortName(round.want))}: ${SENSE[round.want]}.`
      : `<span lang="fr">${esc(round.text)}</span> is <b lang="es">${esc(res.right)}</b>.`;
    if (round.kind === 'verb' && i >= 0) g.env.onVerbMiss(round.want, round.options[i]);
    if (round.kind === 'word') g.env.onWordMiss(round.id);
    hud(g);
    const c = g.$('.candles').children[g.game.lives]?.getBoundingClientRect();
    if (c) for (let k = 0; k < 8; k++) g.bits.push({ kind: 'smoke', x: c.left + 5, y: c.top + 4, vx: (Math.random() - .5) * 16, vy: -16 - Math.random() * 26, life: 1.5, max: 1.5, size: 6 + Math.random() * 8 });
  }
}

function levelUp(g) {
  const { game } = g, was = tensesAt(game.level - 1), fresh = game.mode === 'verb' ? tensesAt(game.level).filter(t => !was.includes(t)) : [];
  sound('level');
  const call = g.$('.call');
  call.className = 'call show level';
  call.innerHTML = `<b>Level ${game.level}</b>${fresh.length ? ` New shelves: ${fresh.map(shortName).join(', ')}.` : ' The books fly faster.'}`;
  for (const [x, y] of LAMPS) { const p = place(g, x, y); burst(g, p.x, p.y, 10, HUE.gold, 130); }
  g.hold = fresh.length ? 1.5 : .7;
}

function key(g, e) {
  if (g.phase === 'menu' || g.phase === 'over' || e.repeat) return;
  const i = '123'.indexOf(e.key);
  if (e.key && i >= 0) choose(g, i);
}

// ---------- drawing ----------

function size(g) {
  const box = g.$('.arena').getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
  g.W = box.width; g.H = box.height; g.canvas.width = g.W * d; g.canvas.height = g.H * d; g.ctx.setTransform(d, 0, 0, d, 0, 0);
  g.bookW = Math.min(g.W * .56, g.H * .3, 260);
  const v = g.vol.style; v.width = g.bookW + 'px'; v.height = g.bookW / .745 + 'px'; v.setProperty('--thick', g.bookW * .2 + 'px');
}
// The painting is drawn to cover the screen; find where a point of it lands.
function place(g, u, v) {
  const s = Math.max(g.W / 720, g.H / 1280) * 1.04;
  return { x: g.W / 2 + (u - .5) * 720 * s, y: g.H / 2 + (v - .5) * 1280 * s, s };
}

function sprite(g, rgb) {
  if (g.glow[rgb]) return g.glow[rgb];
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), q = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  q.addColorStop(0, `rgba(255,255,255,1)`); q.addColorStop(.16, `rgba(${rgb},.95)`); q.addColorStop(.45, `rgba(${rgb},.28)`); q.addColorStop(1, `rgba(${rgb},0)`);
  x.fillStyle = q; x.fillRect(0, 0, 64, 64);
  return g.glow[rgb] = c;
}
const dot = (g, rgb, x, y, r, a) => { if (a <= 0) return; g.ctx.globalAlpha = Math.min(1, a); g.ctx.drawImage(sprite(g, rgb), x - r, y - r, r * 2, r * 2); };

function burst(g, x, y, n, rgb, speed) {
  if (calm()) n = Math.ceil(n / 4);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, v = speed * (.25 + Math.random() * .9), life = .5 + Math.random() * .7;
    g.bits.push({ kind: 'spark', rgb: Math.random() < .3 ? HUE.gold : rgb, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * .25, life, max: life, size: 3 + Math.random() * 7, pull: 260 });
  }
}
const ring = (g, x, y, rgb) => g.bits.push({ kind: 'ring', rgb, x, y, vx: 0, vy: 0, life: .5, max: .5, size: 96 });

const ease = t => 1 - (1 - t) ** 3, smooth = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;

function frame(g, now) {
  if (G !== g) return;
  g.raf = requestAnimationFrame(n => frame(g, n));
  const dt = g.paused ? 0 : Math.min(.05, (now - g.last) / 1000);
  g.last = now; g.t += dt; g.at += dt;
  const { ctx, W, H, t } = g, still = calm();
  step(g, dt, still);

  ctx.clearRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';
  // Lanterns breathe; they burn brighter as the run goes on.
  g.charm += (Math.min(1, (g.game?.combo ?? 0) / 14) - g.charm) * Math.min(1, dt * 2);
  LAMPS.forEach(([u, v, k], i) => {
    const p = place(g, u, v), f = still ? .8 : .72 + .16 * Math.sin(t * 7 + i * 2.1) * Math.sin(t * 3.1 + i) + .1 * Math.sin(t * 17 + i * 5);
    dot(g, '255,170,70', p.x, p.y, (92 + 70 * g.charm) * k * p.s * 1.5, f * (.34 + .3 * g.charm));
  });
  const m = place(g, ...MOON);
  dot(g, HUE.moon, m.x, m.y, 260 * m.s, .16 + .3 * g.charm);
  if (!still) for (const d of g.dust) {
    const x = ((d.x + Math.sin(t * .13 + d.p) * .04 + t * .004 * d.z) % 1) * W, y = ((d.y - t * .012 * d.z + 9) % 1) * H;
    const lit = Math.max(.12, 1 - Math.hypot((x - W / 2) / (W * .42), (y - H * .42) / (H * .5)));
    dot(g, g.charm > .35 && d.p > 4 ? HUE.gold : HUE.moon, x, y, (1.6 + 2.6 * d.z) * (1 + g.charm), lit * (.5 + .4 * Math.sin(t * 1.7 + d.p)));
  }
  if (g.phase === 'hang' || g.phase === 'in') halo(g);
  for (const b of g.bits) if (b.kind === 'spark') dot(g, b.rgb, b.x, b.y, b.size * (.5 + b.life / b.max), b.life / b.max);
  for (const b of g.bits) if (b.kind === 'ring') {
    const q = 1 - b.life / b.max; ctx.globalAlpha = (1 - q) * .8; ctx.strokeStyle = `rgb(${b.rgb})`; ctx.lineWidth = 5 * (1 - q) + 1; ctx.beginPath(); ctx.arc(b.x, b.y, b.size * ease(q), 0, 6.3); ctx.stroke();
  }
  ctx.globalCompositeOperation = 'source-over';
  for (const b of g.bits) {
    const q = b.life / b.max;
    if (b.kind === 'page') { ctx.save(); ctx.globalAlpha = Math.min(1, q * 2); ctx.translate(b.x, b.y); ctx.rotate(b.a); ctx.scale(1, Math.abs(Math.cos(b.a * 1.7)) * .8 + .2); ctx.fillStyle = '#fbf1d6'; ctx.fillRect(-b.size * .7, -b.size, b.size * 1.4, b.size * 2); ctx.fillStyle = 'rgba(60,60,110,.45)'; for (let l = -2; l < 3; l++) ctx.fillRect(-b.size * .5, l * b.size * .33, b.size, 1); ctx.restore(); }
    if (b.kind === 'smoke') { ctx.globalAlpha = q * .28; ctx.fillStyle = '#c9cfe6'; ctx.beginPath(); ctx.arc(b.x, b.y, b.size * (1.7 - q), 0, 6.3); ctx.fill(); }
    if (b.kind === 'text') { ctx.globalAlpha = Math.min(1, q * 2); ctx.font = `400 ${b.size}px "Young Serif", Georgia, serif`; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(20,14,40,.75)'; ctx.strokeText(b.text, b.x, b.y); ctx.fillStyle = '#ffe3a1'; ctx.fillText(b.text, b.x, b.y); }
  }
  ctx.globalAlpha = 1;
}

/** The ring of light round the book is the time left. */
function halo(g) {
  const { ctx, pose } = g, left = g.phase === 'in' ? 1 : Math.max(0, 1 - g.at / g.need), late = left < .3;
  const rgb = g.round.gold ? HUE.gold : late ? HUE.ember : HUE.moon, r = g.bookW * pose.s * .93;
  dot(g, rgb, pose.x, pose.y, r * 1.9, (.42 + (late ? .22 * Math.sin(g.t * 14) : 0)) * Math.min(1, pose.s));
  if (g.phase !== 'hang') return;
  ctx.globalAlpha = .9; ctx.strokeStyle = `rgb(${rgb})`; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(pose.x, pose.y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); ctx.stroke();
  const a = -Math.PI / 2 + Math.PI * 2 * left;
  dot(g, rgb, pose.x + Math.cos(a) * r, pose.y + Math.sin(a) * r, 15, 1);
  if (!calm() && Math.random() < .5) g.bits.push({ kind: 'spark', rgb, x: pose.x + Math.cos(a) * r, y: pose.y + Math.sin(a) * r, vx: (Math.random() - .5) * 40, vy: (Math.random() - .5) * 40, life: .6, max: .6, size: 3.5, pull: 60 });
}

function step(g, dt, still) {
  const { W, H, pose, t } = g, from = place(g, ...MOON);
  const top = H * .405;
  if (g.phase === 'in') {
    const q = Math.min(1, g.at / (still ? .2 : .62)), e = ease(q);
    pose.x = mix(from.x, W / 2, e) + (still ? 0 : Math.sin(q * 3.14) * W * .13 * (g.game.placed % 2 ? 1 : -1)); pose.y = mix(from.y, top, e); pose.s = mix(.05, .8, e);
    pose.ry = still ? 0 : (1 - e) * 420; pose.rz = still ? 0 : (1 - e) * -24; pose.rx = 0;
    if (!still) g.bits.push({ kind: 'spark', rgb: g.round.gold ? HUE.gold : HUE.moon, x: pose.x, y: pose.y, vx: (Math.random() - .5) * 50, vy: (Math.random() - .5) * 50, life: .7, max: .7, size: 4 + 9 * pose.s, pull: 40 });
    if (q === 1) { g.phase = 'hang'; g.at = 0; }
  } else if (g.phase === 'hang') {
    const q = Math.min(1, g.at / g.need);
    pose.x = W / 2 + (still ? 0 : Math.sin(t * 1.3) * 7); pose.y = top + q * H * .055 + (still ? 0 : Math.sin(t * 2.1) * 5);
    pose.s = mix(.8, 1.02, q); pose.ry = still ? 0 : Math.sin(t * 1.1) * 13; pose.rz = still ? 0 : Math.sin(t * .9) * 2.2; pose.rx = still ? 0 : Math.sin(t * 1.6) * 4;
    if (q === 1) choose(g, -1);
  } else if (g.phase === 'home') {
    const b = g.$('.cases').children[g.pick].getBoundingClientRect(), box = g.canvas.getBoundingClientRect();
    const q = Math.min(1, g.at / (still ? .15 : .36)), e = smooth(q);
    pose.x = mix(g.from.x, b.left - box.left + b.width / 2, e); pose.y = mix(g.from.y, b.top - box.top + 30, e) - Math.sin(q * 3.14) * 46;
    pose.s = mix(g.from.s, .2, e); pose.ry = mix(g.from.ry, 90, e); pose.rz = mix(g.from.rz, 0, e); pose.rx = 0;
    if (q === 1) { g.vol.hidden = true; g.phase = 'gap'; g.at = 0; g.hold = .16; g.land(); }
  } else if (g.phase === 'drop') {
    const q = g.at;
    pose.y = g.from.y - 90 * q + 1150 * q * q; pose.rz = g.from.rz + q * 130; pose.rx = q * 70; pose.s = g.from.s;
    if (pose.y > H + g.bookW) g.vol.hidden = true;
    if (g.at > 2.3) { if (g.game.over) over(g); else next(g); }
  } else if (g.phase === 'gap' && g.at > g.hold) next(g);

  if (g.phase !== 'menu' && g.phase !== 'over') g.vol.style.transform = `translate(${pose.x - g.bookW / 2}px, ${pose.y - g.bookW / 1.49}px) scale(${pose.s}) rotateZ(${pose.rz}deg) rotateX(${pose.rx}deg) rotateY(${pose.ry}deg)`;
  g.shake = Math.max(0, g.shake - dt * 2.6);
  const k = still ? 0 : g.shake * g.shake * 11, hall = g.$('.hall');
  if (hall) hall.style.transform = `translate(${(Math.random() - .5) * k + (still ? 0 : Math.sin(t * .21) * 5)}px, ${(Math.random() - .5) * k}px) scale(${1.04 + .025 * g.charm})`;
  for (const b of g.bits) {
    b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.kind === 'spark') { b.vy += b.pull * dt; b.vx *= 1 - 1.6 * dt; b.vy *= 1 - 1.6 * dt; }
    if (b.kind === 'page') { b.vy += 230 * dt; b.vx *= 1 - .9 * dt; b.vy *= 1 - 1.2 * dt; b.a += b.va * dt; }
  }
  g.bits = g.bits.filter(b => b.life > 0);
}
