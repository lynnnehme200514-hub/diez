// Writes a new version name into sw.js, made from the contents of every file
// the app keeps offline. A changed name is what makes phones fetch the update.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const read = f => readFileSync(new URL(f, import.meta.url));

export function stamp() {
  const list = read('sw.js').toString().match(/FILES = \[(.+?)\]/s)[1];
  const files = [...list.matchAll(/'(.+?)'/g)].map(m => m[1]).filter(f => !f.endsWith('/')).sort();
  const hash = createHash('sha256');
  // Line endings differ between Windows and the server, so they are ignored.
  for (const f of files) hash.update(f).update(/\.(png|webp|woff2)$/.test(f) ? read(f) : read(f).toString().replace(/\r\n/g, '\n'));
  return 'diez-' + hash.digest('hex').slice(0, 8);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const sw = read('sw.js').toString().replace(/VERSION = '.+?'/, `VERSION = '${stamp()}'`);
  writeFileSync(new URL('sw.js', import.meta.url), sw);
  console.log(stamp());
}
