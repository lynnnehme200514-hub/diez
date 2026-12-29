// Keeps the whole app on the phone, so it opens without internet.
// After changing any file, run `npm run stamp`: phones then fetch the new copy.
const VERSION = 'diez-bdfaea8f';
const FILES = [
  './', 'index.html', 'app.js', 'backup.js', 'data.js', 'engine.js', 'explain.js', 'game.css', 'game.js', 'gameview.js', 'lessons.js', 'library.css', 'library.js', 'session.js', 'style.css', 'tile.js', 'vocab.js', 'vocabulary.js', 'vocabview.js', 'zzfx.js', 'manifest.webmanifest',
  'escritura/', 'escritura/app.js', 'escritura/dibujos.js', 'escritura/index.html', 'escritura/puente.js', 'escritura/temas.js',
  'fonts/alfa-slab-one.woff2', 'fonts/figtree.woff2', 'fonts/young-serif.woff2',
  'art/cover-cobalt.webp', 'art/cover-green.webp', 'art/cover-night.webp', 'art/cover-plum.webp', 'art/cover-rose.webp', 'art/cover-sun.webp', 'art/hall.webp', 'art/nopal.webp', 'art/open.webp', 'art/plank.webp', 'art/spine-clay.webp', 'art/spine-cobalt.webp', 'art/spine-cream.webp', 'art/spine-green.webp', 'art/spine-night.webp', 'art/spine-plum.webp', 'art/spine-rose.webp', 'art/spine-sun.webp', 'art/wall.webp',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('diez-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit ?? fetch(e.request)));
});
