import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const text = f => readFileSync(new URL(f, root), 'utf8');

test('the offline list holds every file the app needs', () => {
  const listed = [...text('sw.js').match(/FILES = \[(.+?)\]/s)[1].matchAll(/'(.+?)'/g)].map(m => m[1]);
  for (const f of listed) assert.ok(f === './' || existsSync(new URL(f, root)), `${f} is listed but missing`);
  const inside = d => readdirSync(new URL(d, root)).map(f => d + f);
  const needed = ['./', 'art/', 'fonts/', 'escritura/'].flatMap(d => inside(d).map(f => f.replace('./', ''))).filter(f => /\.(js|css|html|webmanifest|webp|woff2)$/.test(f) && f !== 'sw.js');
  assert.ok(needed.length > 40 && listed.includes('escritura/'));
  for (const f of needed) assert.ok(listed.includes(f), `${f} would be missing offline`);
});

test('manifest icons exist at the size they claim', () => {
  for (const i of JSON.parse(text('manifest.webmanifest')).icons) {
    const png = readFileSync(new URL(i.src, root));
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, i.sizes);
  }
});

test('the offline version changes whenever a file does, so phones update', async () => {
  const { stamp } = await import('../stamp.mjs');
  assert.equal(text('sw.js').match(/VERSION = '(.+?)'/)[1], stamp(), 'run: npm run stamp');
});

test('every picture, font and script a page names is really there', () => {
  const seen = [];
  for (const f of ['index.html', 'style.css', 'library.css', 'game.css', 'library.js', 'gameview.js', 'app.js', 'escritura/index.html'])
    for (const [, url] of text(f).matchAll(/(?:url\(|src=|href=)["']?((?!data:|#|https?:|\$)[\w./-]+\.(?:webp|woff2|png|js|css|webmanifest))/g)) { seen.push(url); assert.ok(existsSync(new URL(url, new URL(f, root))), `${f} names ${url}`); }
  assert.ok(seen.length > 20, `${seen.length}`);
});
