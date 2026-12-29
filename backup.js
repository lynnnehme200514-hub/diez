// One text that holds everything the app keeps on the phone, for all the books.

export const KEYS = ['diez', 'diez-vocab', 'diez-game', 'loteria-escritura', 'loteria-escritura-borrador'];

const parse = s => { try { return JSON.parse(s); } catch { return null; } };
const isDiez = s => s?.v === 1 && typeof s.cards === 'object' && typeof s.days === 'object';

export function pack(storage) {
  const books = {};
  for (const k of KEYS) { const v = storage.getItem(k); if (v !== null) books[k] = v; }
  return JSON.stringify({ app: 'diez', v: 2, books });
}

/** Puts a backup back. Returns false, and changes nothing, when the text is not one. */
export function unpack(text, storage) {
  const got = parse(text);
  // The first version of the app copied only the verb progress.
  if (isDiez(got)) { storage.setItem('diez', text.trim()); return true; }
  if (got?.app !== 'diez' || !got.books || (got.books.diez !== undefined && !isDiez(parse(got.books.diez)))) return false;
  const good = KEYS.filter(k => typeof got.books[k] === 'string' && (parse(got.books[k]) !== null || k === 'loteria-escritura-borrador'));
  if (!good.length) return false;
  for (const k of good) storage.setItem(k, got.books[k]);
  return true;
}
