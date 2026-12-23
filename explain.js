// Short sentences shown after an answer: how the form is built, and what slipped.

import { VERBS, PRONOUN, conj, isIrregular } from './engine.js';

const SHORT = { pres: 'presente', prsub: 'presente de subjuntivo', perf: 'pretérito perfecto', pret: 'indefinido', impf: 'imperfecto', plup: 'pluscuamperfecto', fut: 'futuro', cond: 'condicional', isub: 'imperfecto de subjuntivo', psub: 'pluscuamperfecto de subjuntivo', condp: 'condicional compuesto', part: 'participle' };
export const SENSE = { pres: 'now', prsub: 'after quiero que, para que', perf: 'time still open', pret: 'finished past', impf: 'was doing, used to do', plup: 'before another past', fut: 'will', cond: 'would', isub: 'after an unreal si', psub: 'unreal si in the past', condp: 'would have', part: 'used after haber' };
export const shortName = t => SHORT[t];

/** One line on how this form is made. Empty when the verb is fully regular here. */
export function build(v, t, p) {
  const V = VERBS[v];
  if (t === 'part') return isIrregular(v, 'part') ? `Irregular participle: ${conj(v, 'part')}.` : '';
  if (['perf', 'plup', 'psub', 'condp'].includes(t)) {
    const [aux, part] = conj(v, t, p).split(' ');
    return `${aux} + ${part}.${isIrregular(v, 'part') ? ' The participle is irregular.' : ''}`;
  }
  if (t === 'prsub') return buildPresentSubjunctive(v);
  if (t === 'isub') return `From ellos ${conj(v, 'pret', '3p')}: drop -ron, add -ra.`;
  if (!isIrregular(v, t)) return '';
  if (t === 'fut' || t === 'cond') return `Stem ${V.fut ?? conj(v, 'fut', '1s').slice(0, -1)}-, then the normal endings.`;
  if (t === 'impf') return 'One of only three irregular verbs in the imperfecto: ser, ir, ver.';
  if (t === 'pret') {
    if (V.strong) return `Stem ${V.strong}-, endings -e, -iste, -o, -imos, -isteis, -${V.strong.endsWith('j') ? 'eron' : 'ieron'}. No accent.`;
    if (V.y) return 'i turns into y between vowels, only for él and ellos.';
    if (V.pret) return 'Fully irregular. Learn it as a set.';
    if (v.endsWith('ir')) return `${V.sc[0] === 'o' ? 'o turns into u' : 'e turns into i'}, only for él and ellos.`;
    const [a, b] = v.endsWith('car') ? ['c', 'qu'] : v.endsWith('gar') ? ['g', 'gu'] : ['z', 'c'];
    return `${a} turns into ${b} before é, only for yo.`;
  }
  if (V.pres) return 'Fully irregular. Learn it as a set.';
  const sc = V.sc && `${V.sc.split('>').join(' turns into ')}, except for nosotros and vosotros.`;
  // A yo form that only follows from the stem change needs no line of its own.
  if (V.yo && sc) return `yo is ${V.yo}. Then ${sc}`;
  return sc || `Only yo is irregular: ${V.yo}.`;
}

function buildPresentSubjunctive(v) {
  const V = VERBS[v], ending = v.endsWith('ar') ? '-e' : '-a';
  if (V.sub) return 'Fully irregular. Learn it as a set.';
  if (V.yo || V.pres) return `From yo ${conj(v, 'pres', '1s')}: drop -o, add ${ending}.`;
  const lines = [];
  if (V.sc) {
    const [a, b] = V.sc.split('>');
    lines.push(v.endsWith('ir')
      ? `${a} turns into ${b}, and into ${a === 'o' ? 'u' : 'i'} for nosotros and vosotros.`
      : `${a} turns into ${b}, except for nosotros and vosotros.`);
  }
  const spell = [['car', 'c', 'qu'], ['gar', 'g', 'gu'], ['zar', 'z', 'c']].find(([end]) => v.endsWith(end));
  if (spell) lines.push(`${spell[1]} turns into ${spell[2]} before e, in every person.`);
  return lines.join(' ') || `From yo ${conj(v, 'pres', '1s')}: drop -o, add ${ending}.`;
}

/** What the learner's answer actually was. */
export function diagnose(g, v, t, p) {
  const want = t.split('/')[0];
  if (g.result === 'accent') return 'Right form. Mind the accent.';
  if (!g.given || g.result === 'right') return '';
  if (g.gaveTense === want) return `Right tense, wrong person: “${g.given}” goes with ${PRONOUN[g.gavePerson]}.`;
  if (g.gaveTense) return `“${g.given}” is the ${shortName(g.gaveTense)} (${SENSE[g.gaveTense]}).`;
  if (g.regularised) return `“${g.given}” follows the regular pattern, but ${v} is an exception here.`;
  return `“${g.given}” is not a form of ${v}.`;
}
