import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const text = f => readFileSync(new URL(f, root), 'utf8');

test('the offline list holds every file the app needs', () => {
  const listed = [...text('sw.js').match(/FILES = \[(.+?)\]/s)[1].matchAll(/'(.+?)'/g)].map(m => m[1]);
  for (const f of listed) assert.ok(f === './' || existsSync(new URL(f, root)), `${f} is listed but missing`);
  const needed = readdirSync(root).filter(f => /\.(js|css|html|webmanifest)$/.test(f) && f !== 'sw.js');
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
