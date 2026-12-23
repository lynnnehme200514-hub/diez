// Spanish verb engine: builds every form from a small set of rules and
// exceptions, and explains what went wrong when an answer does not match.

export const PERSONS = ['1s', '2s', '3s', '1p', '2p', '3p'];
export const PRONOUN = { '1s': 'yo', '2s': 'tú', '3s': 'él / ella', '1p': 'nosotros', '2p': 'vosotros', '3p': 'ellos' };

// group: the four "times" the whole app is colour-coded by.
export const TENSES = {
  pres:  { name: 'Presente', en: 'present', group: 'present', ex: 'hago' },
  prsub: { name: 'Presente de subjuntivo', en: 'present subjunctive', group: 'unreal', ex: 'haga' },
  perf:  { name: 'Pretérito perfecto', en: 'present perfect', group: 'past', ex: 'he hecho' },
  pret:  { name: 'Pretérito indefinido', en: 'preterite', group: 'past', ex: 'hice' },
  impf:  { name: 'Pretérito imperfecto', en: 'imperfect', group: 'past', ex: 'hacía' },
  plup:  { name: 'Pluscuamperfecto', en: 'past perfect', group: 'past', ex: 'había hecho' },
  fut:   { name: 'Futuro', en: 'future', group: 'future', ex: 'haré' },
  cond:  { name: 'Condicional', en: 'conditional', group: 'unreal', ex: 'haría' },
  isub:  { name: 'Imperfecto de subjuntivo', en: 'imperfect subjunctive', group: 'unreal', ex: 'hiciera' },
  psub:  { name: 'Pluscuamperfecto de subjuntivo', en: 'past perfect subjunctive', group: 'unreal', ex: 'hubiera hecho' },
  condp: { name: 'Condicional compuesto', en: 'conditional perfect', group: 'unreal', ex: 'habría hecho' },
  part:  { name: 'Participio', en: 'past participle', group: 'past', ex: 'hecho' },
};

// sc: stem change in the present. yo: irregular first person.
// strong: irregular preterite stem. fut: irregular future/conditional stem.
// part: irregular participle. y: i turns into y between vowels.
// sub: present subjunctive that does not follow from the yo form.
// A tense given as a string lists all six forms.
export const VERBS = {
  ser: { en: 'to be', pres: 'soy eres es somos sois son', pret: 'fui fuiste fue fuimos fuisteis fueron', impf: 'era eras era éramos erais eran', sub: 'sea seas sea seamos seáis sean' },
  estar: { en: 'to be', pres: 'estoy estás está estamos estáis están', strong: 'estuv', sub: 'esté estés esté estemos estéis estén' },
  ir: { en: 'to go', pres: 'voy vas va vamos vais van', pret: 'fui fuiste fue fuimos fuisteis fueron', impf: 'iba ibas iba íbamos ibais iban', sub: 'vaya vayas vaya vayamos vayáis vayan' },
  haber: { en: 'there to be', pres: 'he has ha hemos habéis han', strong: 'hub', fut: 'habr', sub: 'haya hayas haya hayamos hayáis hayan' },
  tener: { en: 'to have', sc: 'e>ie', yo: 'tengo', strong: 'tuv', fut: 'tendr' },
  hacer: { en: 'to do, make', yo: 'hago', strong: 'hic', fut: 'har', part: 'hecho' },
  decir: { en: 'to say, tell', sc: 'e>i', yo: 'digo', strong: 'dij', fut: 'dir', part: 'dicho' },
  poder: { en: 'to be able to', sc: 'o>ue', strong: 'pud', fut: 'podr' },
  poner: { en: 'to put', yo: 'pongo', strong: 'pus', fut: 'pondr', part: 'puesto' },
  querer: { en: 'to want', sc: 'e>ie', strong: 'quis', fut: 'querr' },
  saber: { en: 'to know', yo: 'sé', strong: 'sup', fut: 'sabr', sub: 'sepa sepas sepa sepamos sepáis sepan' },
  venir: { en: 'to come', sc: 'e>ie', yo: 'vengo', strong: 'vin', fut: 'vendr' },
  salir: { en: 'to leave, go out', yo: 'salgo', fut: 'saldr' },
  dar: { en: 'to give', pres: 'doy das da damos dais dan', pret: 'di diste dio dimos disteis dieron', sub: 'dé des dé demos deis den' },
  ver: { en: 'to see', pres: 'veo ves ve vemos veis ven', pret: 'vi viste vio vimos visteis vieron', impf: 'veía veías veía veíamos veíais veían', part: 'visto' },
  traer: { en: 'to bring', yo: 'traigo', strong: 'traj', part: 'traído' },
  conducir: { en: 'to drive', yo: 'conduzco', strong: 'conduj' },
  producir: { en: 'to produce', yo: 'produzco', strong: 'produj' },
  traducir: { en: 'to translate', yo: 'traduzco', strong: 'traduj' },
  caber: { en: 'to fit', yo: 'quepo', strong: 'cup', fut: 'cabr' },
  valer: { en: 'to be worth', yo: 'valgo', fut: 'valdr' },
  andar: { en: 'to walk', strong: 'anduv' },
  mantener: { en: 'to keep, maintain', sc: 'e>ie', yo: 'mantengo', strong: 'mantuv', fut: 'mantendr' },
  proponer: { en: 'to propose', yo: 'propongo', strong: 'propus', fut: 'propondr', part: 'propuesto' },
  oír: { en: 'to hear', pres: 'oigo oyes oye oímos oís oyen', y: 1 },
  caer: { en: 'to fall', yo: 'caigo', y: 1 },
  leer: { en: 'to read', y: 1 },
  creer: { en: 'to believe', y: 1 },
  construir: { en: 'to build', pres: 'construyo construyes construye construimos construís construyen', y: 1 },
  reír: { en: 'to laugh', pres: 'río ríes ríe reímos reís ríen', pret: 'reí reíste rio reímos reísteis rieron', part: 'reído', sub: 'ría rías ría riamos riáis rían' },
  pedir: { en: 'to ask for, order', sc: 'e>i' },
  seguir: { en: 'to follow, keep on', sc: 'e>i', yo: 'sigo' },
  conseguir: { en: 'to get, manage', sc: 'e>i', yo: 'consigo' },
  servir: { en: 'to serve', sc: 'e>i' },
  repetir: { en: 'to repeat', sc: 'e>i' },
  elegir: { en: 'to choose', sc: 'e>i', yo: 'elijo' },
  sentir: { en: 'to feel', sc: 'e>ie' },
  preferir: { en: 'to prefer', sc: 'e>ie' },
  mentir: { en: 'to lie', sc: 'e>ie' },
  dormir: { en: 'to sleep', sc: 'o>ue' },
  morir: { en: 'to die', sc: 'o>ue', part: 'muerto' },
  pensar: { en: 'to think', sc: 'e>ie' },
  empezar: { en: 'to start', sc: 'e>ie' },
  cerrar: { en: 'to close', sc: 'e>ie' },
  entender: { en: 'to understand', sc: 'e>ie' },
  perder: { en: 'to lose, miss', sc: 'e>ie' },
  encontrar: { en: 'to find', sc: 'o>ue' },
  contar: { en: 'to tell, count', sc: 'o>ue' },
  recordar: { en: 'to remember', sc: 'o>ue' },
  aprobar: { en: 'to pass (an exam)', sc: 'o>ue' },
  volver: { en: 'to come back', sc: 'o>ue', part: 'vuelto' },
  devolver: { en: 'to give back', sc: 'o>ue', part: 'devuelto' },
  resolver: { en: 'to solve', sc: 'o>ue', part: 'resuelto' },
  mover: { en: 'to move', sc: 'o>ue' },
  llover: { en: 'to rain', sc: 'o>ue', solo: 1 },
  jugar: { en: 'to play', sc: 'u>ue' },
  conocer: { en: 'to know, meet', yo: 'conozco' },
  parecer: { en: 'to seem', yo: 'parezco' },
  nacer: { en: 'to be born', yo: 'nazco' },
  buscar: { en: 'to look for' },
  llegar: { en: 'to arrive' },
  pagar: { en: 'to pay' },
  escribir: { en: 'to write', part: 'escrito' },
  abrir: { en: 'to open', part: 'abierto' },
  romper: { en: 'to break', part: 'roto' },
  descubrir: { en: 'to discover', part: 'descubierto' },
  imprimir: { en: 'to print', part: 'impreso', part2: 'imprimido' },
  hablar: { en: 'to speak' },
  trabajar: { en: 'to work' },
  estudiar: { en: 'to study' },
  viajar: { en: 'to travel' },
  comprar: { en: 'to buy' },
  ganar: { en: 'to win, earn' },
  llamar: { en: 'to call' },
  esperar: { en: 'to wait, hope' },
  escuchar: { en: 'to listen to' },
  terminar: { en: 'to finish' },
  ayudar: { en: 'to help' },
  invitar: { en: 'to invite' },
  cocinar: { en: 'to cook' },
  cenar: { en: 'to have dinner' },
  ahorrar: { en: 'to save (money)' },
  dejar: { en: 'to leave, stop' },
  llevar: { en: 'to carry, take' },
  quedar: { en: 'to stay' },
  levantar: { en: 'to lift, get up' },
  pasar: { en: 'to happen, pass' },
  gustar: { en: 'to please', solo: 1 },
  importar: { en: 'to matter', solo: 1 },
  comer: { en: 'to eat' },
  beber: { en: 'to drink' },
  correr: { en: 'to run' },
  aprender: { en: 'to learn' },
  deber: { en: 'to have to, ought to' },
  vivir: { en: 'to live' },
  decidir: { en: 'to decide' },
  recibir: { en: 'to receive' },
};

const PRES = { a: ['o', 'as', 'a', 'amos', 'áis', 'an'], e: ['o', 'es', 'e', 'emos', 'éis', 'en'], i: ['o', 'es', 'e', 'imos', 'ís', 'en'] };
const PRET = { a: ['é', 'aste', 'ó', 'amos', 'asteis', 'aron'], e: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'] };
const PRET_Y = ['í', 'íste', 'yó', 'ímos', 'ísteis', 'yeron'];
const STRONG = ['e', 'iste', 'o', 'imos', 'isteis', 'ieron'];
const IMPF = { a: ['aba', 'abas', 'aba', 'ábamos', 'abais', 'aban'], e: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'] };
const FUT = ['é', 'ás', 'á', 'emos', 'éis', 'án'];
const COND = IMPF.e;
const AUX = { perf: 'pres', plup: 'impf', condp: 'cond', psub: 'isub' };

const OPPOSITE = { a: ['e', 'es', 'e', 'emos', 'éis', 'en'], e: ['a', 'as', 'a', 'amos', 'áis', 'an'] };
const opposite = cls => OPPOSITE[cls === 'a' ? 'a' : 'e'];

const deaccent = s => s.replace(/[áéíóú]/g, c => 'aeiou'['áéíóú'.indexOf(c)]);
const cut = inf => ({ stem: inf.slice(0, -2), cls: deaccent(inf).slice(-2, -1) });
const last = (s, from, to) => { const i = s.lastIndexOf(from); return s.slice(0, i) + to + s.slice(i + from.length); };
const list = s => s.split(' ');

function change(v, stem) {
  const [from, to] = VERBS[v].sc.split('>');
  return last(stem, from, to);
}

function participle(v) {
  const V = VERBS[v];
  if (V.part) return V.part;
  const { stem, cls } = cut(v);
  if (cls === 'a') return stem + 'ado';
  return stem + (/[aeo]$/.test(stem) ? 'ído' : 'ido');
}

function present(v) {
  const V = VERBS[v];
  if (V.pres) return list(V.pres);
  const { stem, cls } = cut(v);
  const forms = PRES[cls].map((e, i) => (V.sc && i !== 3 && i !== 4 ? change(v, stem) : stem) + e);
  if (V.yo) forms[0] = V.yo;
  return forms;
}

// Built on the yo form of the present (tengo, tenga), with the endings swapped.
function presentSubjunctive(v) {
  const V = VERBS[v];
  if (V.sub) return list(V.sub);
  const { stem, cls } = cut(v);
  // -car, -gar and -zar verbs respell before e to keep their sound.
  const spell = s => cls === 'a' ? s.replace(/c$/, 'qu').replace(/g$/, 'gu').replace(/z$/, 'c') : s;
  return opposite(cls).map((end, i) => {
    let base = stem;
    if (V.yo || V.pres) base = present(v)[0].slice(0, -1);
    else if (V.sc && i !== 3 && i !== 4) base = change(v, stem);
    else if (V.sc && cls === 'i') base = V.sc[0] === 'o' ? last(stem, 'o', 'u') : last(stem, 'e', 'i');
    return spell(base) + end;
  });
}

function preterite(v) {
  const V = VERBS[v];
  if (V.pret) return list(V.pret);
  const { stem, cls } = cut(v);
  if (V.strong) {
    const forms = STRONG.map(e => V.strong + e);
    if (V.strong.endsWith('j')) forms[5] = V.strong + 'eron';
    if (v === 'hacer') forms[2] = 'hizo';
    return forms;
  }
  if (V.y) {
    const forms = PRET_Y.map(e => stem + e);
    // After u the endings carry no extra accent: construiste, not construíste.
    return stem.endsWith('u') ? forms.map((f, i) => (i === 0 ? f : f.replace('uí', 'ui'))) : forms;
  }
  const forms = PRET[cls === 'a' ? 'a' : 'e'].map(e => stem + e);
  if (cls === 'a') forms[0] = stem.replace(/c$/, 'qu').replace(/g$/, 'gu').replace(/z$/, 'c') + 'é';
  if (cls === 'i' && V.sc) {
    const weak = V.sc[0] === 'o' ? last(stem, 'o', 'u') : last(stem, 'e', 'i');
    forms[2] = weak + 'ió';
    forms[5] = weak + 'ieron';
  }
  return forms;
}

function imperfect(v) {
  if (VERBS[v].impf) return list(VERBS[v].impf);
  const { stem, cls } = cut(v);
  return IMPF[cls === 'a' ? 'a' : 'e'].map(e => stem + e);
}

function subjunctive(v, x = 'ra') {
  const base = preterite(v)[5].slice(0, -3);
  const accented = base.slice(0, -1) + (base.endsWith('a') ? 'á' : 'é');
  return [base + x, base + x + 's', base + x, accented + x + 'mos', base + x + 'is', base + x + 'n'];
}

const futureStem = v => VERBS[v].fut || deaccent(v);

function row(v, t) {
  switch (t) {
    case 'pres': return present(v);
    case 'prsub': return presentSubjunctive(v);
    case 'pret': return preterite(v);
    case 'impf': return imperfect(v);
    case 'fut': return FUT.map(e => futureStem(v) + e);
    case 'cond': return COND.map(e => futureStem(v) + e);
    case 'isub': return subjunctive(v);
    case 'part': return PERSONS.map(() => participle(v));
    default: return row('haber', AUX[t]).map(h => h + ' ' + participle(v));
  }
}

const at = p => Math.max(0, PERSONS.indexOf(p));

/** The main correct form. */
export const conj = (v, t, p) => row(v, t)[at(p)];

/** Every form that counts as correct for one tense. */
export function accepted(v, t, p) {
  const out = [conj(v, t, p)];
  if (t === 'isub') out.push(subjunctive(v, 'se')[at(p)]);
  if (t === 'psub') out.push(subjunctive('haber', 'se')[at(p)] + ' ' + participle(v));
  if (VERBS[v].part2 && (t === 'part' || AUX[t])) out.push(...out.map(f => f.replace(VERBS[v].part, VERBS[v].part2)));
  if (v === 'reír' && t === 'pret' && p === '3s') out.push('rió');
  return out;
}

/** What the form would be if the verb had no exceptions. */
export function regular(v, t, p) {
  const { stem, cls } = cut(v), i = at(p), k = cls === 'a' ? 'a' : 'e';
  const part = stem + (cls === 'a' ? 'ado' : 'ido');
  switch (t) {
    case 'pres': return stem + PRES[cls][i];
    case 'prsub': return stem + opposite(cls)[i];
    case 'pret': return stem + PRET[k][i];
    case 'impf': return stem + IMPF[k][i];
    case 'fut': return deaccent(v) + FUT[i];
    case 'cond': return deaccent(v) + COND[i];
    case 'isub': return stem + (cls === 'a' ? (i === 3 ? 'á' : 'a') : (i === 3 ? 'ié' : 'ie')) + ['ra', 'ras', 'ra', 'ramos', 'rais', 'ran'][i];
    case 'part': return part;
    default: return row('haber', AUX[t])[i] + ' ' + part;
  }
}

export const isIrregular = (v, t) => t === 'part' || AUX[t]
  ? participle(v) !== regular(v, 'part')
  : PERSONS.some(p => conj(v, t, p) !== regular(v, t, p));

const clean = s => s.normalize('NFC').toLowerCase().trim().replace(/\s+/g, ' ');

/**
 * Compare an answer with the target. `spec` may name several tenses
 * ("condp/psub"): the first is the one being trained, the rest also count.
 */
export function grade(input, v, spec, p) {
  const tenses = spec.split('/'), given = clean(input);
  const ok = tenses.flatMap(t => accepted(v, t, p));
  const out = { result: 'wrong', answer: ok[0], given, gaveTense: null, gavePerson: null, regularised: false };
  if (!given) return out;
  if (ok.includes(given)) return { ...out, result: 'right' };

  const search = [p, ...PERSONS.filter(q => q !== p)];
  for (const q of search) for (const t of Object.keys(TENSES)) {
    if (accepted(v, t, q).includes(given)) return { ...out, gaveTense: t, gavePerson: t === 'part' ? null : q };
  }
  if (ok.some(f => deaccent(f) === deaccent(given))) return { ...out, result: 'accent' };
  const made = deaccent(regular(v, tenses[0], p));
  return { ...out, regularised: made !== deaccent(ok[0]) && deaccent(given) === made };
}
