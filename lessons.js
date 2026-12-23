// The lessons: when each time is used, how it is made, and every exception.
// Only the verbs are listed here. Their forms come from engine.js, so a lesson
// can never disagree with what the exercises accept.

const MODELS = ['hablar', 'comer', 'vivir'];
const models = t => MODELS.map(v => ({ v, t }));
const ALL = ['1s', '2s', '3s', '1p', '2p', '3p'];

const STRONG = ['tener', 'estar', 'andar', 'haber', 'poder', 'poner', 'saber', 'caber', 'hacer', 'venir', 'querer', 'mantener', 'proponer'];
const J_STEM = ['decir', 'traer', 'conducir', 'producir', 'traducir'];
const IR_CHANGE = ['pedir', 'seguir', 'conseguir', 'servir', 'repetir', 'elegir', 'sentir', 'preferir', 'mentir', 'dormir', 'morir', 'reír'];
const Y_VERBS = ['leer', 'creer', 'caer', 'oír', 'construir'];

const futureGroups = show => [
  { title: 'A vowel drops out', show, verbs: ['poder', 'saber', 'haber', 'caber', 'querer'] },
  { title: 'A d takes its place', show, verbs: ['tener', 'poner', 'venir', 'salir', 'valer', 'mantener', 'proponer'] },
  { title: 'A short stem', show, verbs: ['hacer', 'decir'] },
];

const participleHint = { title: 'The participle can be irregular', note: 'The full list is in the lesson “Ido, hecho, dicho”.', rows: [['hecho', 'hacer'], ['dicho', 'decir'], ['visto', 'ver'], ['puesto', 'poner'], ['vuelto', 'volver'], ['escrito', 'escribir']] };

export const LESSONS = [
  {
    id: 'pres', group: 'present', title: 'The present', es: 'Presente: hago', tenses: ['pres'], exceptionsOf: 'pres',
    what: 'What happens now, what happens regularly, and what is always true.',
    when: ['A habit: todos los días, normalmente, siempre.', 'Right now: ahora, ahora mismo.', 'A fact: Madrid está en España.', 'A plan that is already fixed: mañana tengo clase.'],
    how: ['Take off -ar, -er or -ir and add the ending.'],
    tables: models('pres'),
    exceptions: [
      { title: 'Only yo changes', note: 'The other five forms follow the pattern.', show: ['1s', '2s'], verbs: ['hacer', 'poner', 'salir', 'traer', 'caer', 'valer', 'proponer', 'saber', 'dar', 'ver', 'caber', 'conocer', 'parecer', 'nacer', 'conducir', 'producir', 'traducir'] },
      { title: 'e turns into ie', note: 'In every person except nosotros and vosotros.', show: ['1s', '1p'], verbs: ['querer', 'pensar', 'empezar', 'cerrar', 'entender', 'perder', 'sentir', 'preferir', 'mentir'] },
      { title: 'o turns into ue', note: 'Again, nosotros and vosotros stay normal.', show: ['1s', '1p'], verbs: ['poder', 'dormir', 'morir', 'encontrar', 'contar', 'recordar', 'aprobar', 'volver', 'devolver', 'resolver', 'mover'] },
      { title: 'u turns into ue', show: ['3s', '1p'], verbs: ['jugar'] },
      { title: 'It rains', note: 'Llover has only the “it” form.', show: ['3s'], verbs: ['llover'] },
      { title: 'e turns into i', note: 'Elegir also writes j (elijo). Seguir drops the u (sigo).', show: ['1s', '1p'], verbs: ['pedir', 'seguir', 'conseguir', 'servir', 'repetir', 'elegir', 'reír'] },
      { title: 'Yo is odd and the stem also changes', show: ['1s', '2s', '1p'], verbs: ['tener', 'venir', 'decir', 'mantener'] },
      { title: 'A y appears', show: ['1s', '2s', '1p'], verbs: ['oír', 'construir'] },
      { title: 'Learn these as a set', show: ALL, verbs: ['ser', 'estar', 'ir', 'haber'] },
    ],
    examples: [['Normalmente salgo a las seis.', 'I normally leave at six.'], ['No sé dónde está.', 'I don’t know where it is.'], ['¿Quieres venir?', 'Do you want to come?']],
    trap: 'Don’t carry the stem change into nosotros: podemos, not “puedemos”.',
  },
  {
    id: 'part', group: 'past', title: 'Ido, hecho, dicho', es: 'Participio', tenses: ['part'], exceptionsOf: 'part',
    what: 'The form that goes after haber: he ido, había hecho.',
    when: ['After haber: he, has, ha, había, habría, hubiera.', 'As a description with estar: la puerta está abierta. There it changes ending.'],
    how: ['-ar verbs end in -ado: hablar, hablado.', '-er and -ir verbs end in -ido: comer, comido. Ir, ido.'],
    exceptions: [
      { title: 'Ending in -to', show: ['part'], verbs: ['ver', 'poner', 'proponer', 'volver', 'devolver', 'resolver', 'escribir', 'abrir', 'romper', 'descubrir', 'morir'] },
      { title: 'Ending in -cho', show: ['part'], verbs: ['hacer', 'decir'] },
      { title: 'Printed', note: 'Imprimido is also accepted.', show: ['part'], verbs: ['imprimir'] },
      { title: 'Only an accent to add', show: ['part'], verbs: ['traer', 'caer', 'leer', 'creer', 'oír', 'reír'] },
    ],
    examples: [['He ido al banco.', 'I have been to the bank.'], ['¿Has hecho la cena?', 'Have you made dinner?'], ['Nunca lo había visto.', 'I had never seen it.']],
    trap: 'Ido, sido and dado look strange but they are regular. After haber the form never changes: ella ha ido, not “ha ida”.',
  },
  {
    id: 'perf', group: 'past', title: 'The recent past', es: 'Pretérito perfecto: he ido', tenses: ['perf'],
    what: 'What has happened in a time that is not over yet.',
    when: ['Time still open: hoy, esta mañana, esta semana, este año.', 'Experience with no date: nunca, alguna vez.', 'With ya and todavía no.'],
    how: ['haber in the present, then the participle: he hablado, has comido.'],
    tables: [{ v: 'haber', t: 'pres' }],
    exceptions: [participleHint],
    examples: [['Hoy he ido al médico.', 'I went to the doctor today.'], ['¿Alguna vez has estado en México?', 'Have you ever been to Mexico?'], ['Todavía no hemos comido.', 'We haven’t eaten yet.']],
    trap: 'Keep haber and the participle together: “no lo he visto”. In Latin America people often say “hoy fui” instead.',
  },
  {
    id: 'pret', group: 'past', title: 'The finished past', es: 'Pretérito indefinido: fui', tenses: ['pret'], exceptionsOf: 'pret',
    what: 'An action that is finished, at a time that is finished.',
    when: ['A past moment: ayer, anoche, la semana pasada, en 2020.', 'Hace + time: hace dos días.', 'One event after another in a story.'],
    how: ['Take off the ending and add these. -er and -ir verbs share them.'],
    tables: models('pret'),
    exceptions: [
      { title: 'New stem, no accents', note: 'Endings: -e, -iste, -o, -imos, -isteis, -ieron. Él hizo is written with z.', show: ['1s', '3s'], verbs: STRONG },
      { title: 'Stem in j', note: 'Ellos ends in -eron, without the i.', show: ['1s', '3p'], verbs: J_STEM },
      { title: '-ir verbs that slip for él and ellos', note: 'e turns into i, o turns into u.', show: ['1s', '3s', '3p'], verbs: IR_CHANGE },
      { title: 'A y for él and ellos', show: ['1s', '3s', '3p'], verbs: Y_VERBS },
      { title: 'Spelling changes for yo', note: 'To keep the same sound.', show: ['1s', '3s'], verbs: ['buscar', 'llegar', 'pagar', 'empezar', 'jugar'] },
      { title: 'Learn these as a set', note: 'Ser and ir are identical. The context tells you which.', show: ALL, verbs: ['ser', 'ir', 'dar', 'ver'] },
    ],
    examples: [['Ayer fui al mercado.', 'Yesterday I went to the market.'], ['Anoche no dormí nada.', 'I didn’t sleep at all last night.'], ['Me dijo la verdad.', 'He told me the truth.']],
    trap: 'The accent changes the meaning: hablo is “I speak”, habló is “she spoke”.',
  },
  {
    id: 'impf', group: 'past', title: 'The past in progress', es: 'Pretérito imperfecto: iba', tenses: ['impf'], exceptionsOf: 'impf',
    what: 'How things were, what was going on, or what used to happen.',
    when: ['A habit: antes, siempre, todos los veranos, de pequeño.', 'The background: the weather, the time, someone’s age or feelings.', 'Something in progress when another thing happened.'],
    how: ['Take off the ending and add these.'],
    tables: models('impf'),
    exceptions: [{ title: 'Only three in the whole language', show: ALL, verbs: ['ser', 'ir', 'ver'] }],
    examples: [['De pequeño jugaba en la calle.', 'As a child I used to play in the street.'], ['Eran las tres de la mañana.', 'It was three in the morning.'], ['Comía cuando me llamaste.', 'I was eating when you called me.']],
    trap: '-er and -ir verbs carry an accent in every person: comía, comías, comíamos.',
  },
  {
    id: 'plup', group: 'past', title: 'The past before the past', es: 'Pluscuamperfecto: había ido', tenses: ['plup'],
    what: 'Something that had already happened before another past moment.',
    when: ['With ya, antes, todavía no.', 'A reason that came first: no tenía hambre porque había comido.'],
    how: ['haber in the imperfect, then the participle: había hablado.'],
    tables: [{ v: 'haber', t: 'impf' }],
    exceptions: [participleHint],
    examples: [['El tren ya había salido.', 'The train had already left.'], ['Nunca habíamos estado allí.', 'We had never been there.'], ['No sabía que habías vuelto.', 'I didn’t know you had come back.']],
    trap: 'Two past actions: the earlier one takes había. “Cuando llegué, ya se había ido.”',
  },
  {
    id: 'which', group: 'past', title: 'Which past do I use?', es: 'He ido, fui, iba, había ido', tenses: [],
    what: 'Four questions, asked in order, that pick the right past.',
    when: ['Did it happen before another past moment? había ido.', 'Is it a habit, a background or unfinished? iba.', 'Is the time still open (hoy, este año)? he ido.', 'Otherwise it is finished: fui.'],
    how: ['Look for the time word first. It usually decides for you.'],
    exceptions: [{ title: 'Time words', rows: [['hoy, esta semana, ya, nunca', 'he ido'], ['ayer, anoche, en 2019, hace un año', 'fui'], ['antes, siempre, de niño, mientras', 'iba'], ['ya + before another past', 'había ido']] }],
    examples: [['Hoy he trabajado mucho.', 'I have worked a lot today.'], ['Ayer trabajé mucho.', 'I worked a lot yesterday.'], ['Antes trabajaba mucho.', 'I used to work a lot.']],
    trap: 'One sentence can use two: “Cocinaba cuando llegaste.” The background is iba, the interruption is fui.',
  },
  {
    id: 'fut', group: 'future', title: 'The future', es: 'Futuro: iré', tenses: ['fut'], exceptionsOf: 'fut',
    what: 'What will happen, and guesses about right now.',
    when: ['A prediction or a promise: algún día, mañana, te prometo que.', 'A guess about now: ¿quién será? means “I wonder who it is”.', 'After si + present: si puedo, iré.'],
    how: ['Keep the whole infinitive and add the ending. The same endings serve every verb.'],
    tables: models('fut'),
    exceptions: futureGroups(['1s', '3p']),
    examples: [['Mañana te llamaré.', 'I’ll call you tomorrow.'], ['Serán las cinco.', 'It must be about five.'], ['¿Vendrás a la fiesta?', 'Will you come to the party?']],
    trap: 'In daily talk “voy a + infinitive” is very common: voy a ir.',
  },
  {
    id: 'prsub', group: 'unreal', title: 'Para que seas', es: 'Presente de subjuntivo: sea, vaya, tenga', tenses: ['prsub'], exceptionsOf: 'prsub',
    what: 'The form for things that are wanted, felt, doubted or not yet real, now or in the future.',
    when: ['After para que: te llamo para que lo sepas.', 'After quiero que, espero que, ojalá: quiero que vengas.', 'After cuando about the future: cuando llegues.', 'The full list of triggers is in the next lesson.'],
    how: ['Start from yo in the present: hablo, tengo.', 'Drop the -o.', '-ar verbs add -e, -es, -e, -emos, -éis, -en.', '-er and -ir verbs add -a, -as, -a, -amos, -áis, -an.'],
    tables: models('prsub'),
    exceptions: [
      { title: 'The odd yo stays in every person', note: 'tengo gives tenga, tengamos. conozco gives conozca.', show: ['1s', '1p'], verbs: ['tener', 'venir', 'decir', 'hacer', 'poner', 'salir', 'traer', 'caer', 'oír', 'valer', 'ver', 'caber', 'construir', 'mantener', 'proponer', 'conocer', 'parecer', 'nacer', 'conducir', 'producir', 'traducir'] },
      { title: 'e turns into ie, but not for nosotros', show: ['1s', '1p'], verbs: ['querer', 'pensar', 'empezar', 'cerrar', 'entender', 'perder'] },
      { title: 'o turns into ue, but not for nosotros', show: ['1s', '1p'], verbs: ['poder', 'encontrar', 'contar', 'recordar', 'aprobar', 'volver', 'devolver', 'resolver', 'mover'] },
      { title: 'It rains', show: ['3s'], verbs: ['llover'] },
      { title: '-ir verbs change for nosotros too', note: 'Nosotros and vosotros take i or u: sintamos, durmamos.', show: ['1s', '1p'], verbs: ['sentir', 'preferir', 'mentir', 'dormir', 'morir'] },
      { title: 'e turns into i in every person', show: ['1s', '1p'], verbs: ['pedir', 'seguir', 'conseguir', 'servir', 'repetir', 'elegir', 'reír'] },
      { title: 'Spelling changes, to keep the sound', note: 'c to qu, g to gu, z to c.', show: ['1s', '1p'], verbs: ['buscar', 'llegar', 'pagar', 'jugar'] },
      { title: 'Learn these six by heart', show: ALL, verbs: ['ser', 'estar', 'ir', 'haber', 'saber', 'dar'] },
    ],
    examples: [['Quiero que seas feliz.', 'I want you to be happy.'], ['Espero que no haya problemas.', 'I hope there are no problems.'], ['Cuando puedas, ven.', 'Come when you can.']],
    trap: 'The vowels swap: habla is “he speaks”, hable is used after que. Coma is the subjunctive of comer.',
  },
  {
    id: 'que', group: 'unreal', title: 'When do I need it?', es: 'Para que, quiero que, cuando…', tenses: [],
    what: 'Some words ask for the subjunctive. Learn the words, and the form follows.',
    when: ['Someone wants to influence someone else.', 'A feeling or a judgement about something.', 'Doubt or denial.', 'A future moment that has not happened.'],
    how: ['Find the trigger, then check there are two different subjects: yo quiero que tú vengas.', 'With one subject, use the infinitive: quiero venir.'],
    exceptions: [
      { title: 'Wanting and asking', rows: [['quiero que', 'I want … to'], ['espero que, ojalá', 'I hope'], ['te pido que', 'I ask you to'], ['prefiero que', 'I would rather']] },
      { title: 'Always, whatever the sentence', rows: [['para que', 'so that'], ['antes de que', 'before'], ['sin que', 'without'], ['a no ser que', 'unless'], ['con tal de que', 'as long as']] },
      { title: 'Feelings, judgements, doubt', rows: [['me alegro de que', 'I am glad that'], ['me molesta que', 'it annoys me that'], ['es importante que', 'it is important that'], ['es posible que', 'it may be that'], ['no creo que, dudo que', 'I don’t think, I doubt']] },
      { title: 'Only about the future', rows: [['cuando llegues', 'when you arrive'], ['en cuanto pueda', 'as soon as I can'], ['hasta que venga', 'until she comes']] },
      { title: 'No subjunctive here', rows: [['creo que viene', 'I think he is coming'], ['cuando llego, como', 'a habit, not the future'], ['si tengo tiempo', 'never after si']] },
    ],
    examples: [['Te lo digo para que lo sepas.', 'I’m telling you so that you know.'], ['No creo que venga.', 'I don’t think she’ll come.'], ['Creo que viene.', 'I think she’s coming.']],
    trap: 'If the first verb is past or “would”, the second one changes too: quiero que vengas, but quería que vinieras.',
  },
  {
    id: 'cond', group: 'unreal', title: 'Would', es: 'Condicional: haría', tenses: ['cond'], exceptionsOf: 'cond',
    what: 'What you would do.',
    when: ['An imagined situation: en tu lugar, yo lo haría.', 'A polite request: ¿podrías ayudarme?', 'Advice: deberías dormir.', 'The future seen from the past: dijo que vendría.'],
    how: ['Keep the whole infinitive and add -ía, -ías, -ía, -íamos, -íais, -ían.'],
    tables: models('cond'),
    exceptions: futureGroups(['1s', '3p']),
    examples: [['Me gustaría viajar.', 'I would like to travel.'], ['Yo no diría nada.', 'I wouldn’t say anything.'], ['¿Qué harías tú?', 'What would you do?']],
    trap: 'haría is “I would do”. hacía is “I was doing”. One letter apart.',
  },
  {
    id: 'isub', group: 'unreal', title: 'The unreal form', es: 'Imperfecto de subjuntivo: tuviera', tenses: ['isub'], exceptionsOf: 'isub',
    what: 'For things that are not real: after si, ojalá and como si, and after a past wish or request.',
    when: ['After si, when it is not true now: si tuviera dinero.', 'After ojalá: ojalá pudiera.', 'After como si: habla como si lo supiera.', 'After a past wish or request: quería que vinieras.'],
    how: ['Take ellos in the finished past (hablaron). Remove -ron. Add -ra.', 'Nosotros always has an accent: habláramos.'],
    tables: models('isub'),
    exceptions: [
      { title: 'From the new-stem verbs', note: 'tuvieron gives tuviera.', show: ['1s', '1p'], verbs: STRONG },
      { title: 'From the j verbs', note: 'dijeron gives dijera.', show: ['1s', '1p'], verbs: J_STEM },
      { title: 'From the -ir stem changers', note: 'pidieron gives pidiera.', show: ['1s', '1p'], verbs: IR_CHANGE },
      { title: 'From the y verbs', note: 'leyeron gives leyera.', show: ['1s', '1p'], verbs: Y_VERBS },
      { title: 'From the set verbs', note: 'Ser and ir are identical.', show: ['1s', '1p'], verbs: ['ser', 'ir', 'dar'] },
    ],
    examples: [['Si fuera tú, lo haría.', 'If I were you, I would do it.'], ['Ojalá estuvieras aquí.', 'I wish you were here.'], ['Quería que me llamaras.', 'I wanted you to call me.']],
    trap: 'You may also hear the -se ending (tuviese). It means the same and is correct.',
  },
  {
    id: 'si', group: 'unreal', title: 'Si sentences', es: 'Si tengo, si tuviera, si hubiera tenido', tenses: ['psub', 'condp'],
    what: '“If… then…”. There are three kinds, depending on how real the “if” is.',
    when: ['Possible: si tengo tiempo, iré.', 'Imagined now: si tuviera tiempo, iría.', 'Impossible, it is past: si hubiera tenido tiempo, habría ido.'],
    how: ['Possible: si + present, then future.', 'Imagined: si + the unreal form (tuviera), then would (iría).', 'Past: si + hubiera + participle, then habría + participle.'],
    tables: [{ v: 'haber', t: 'isub', label: 'hubiera' }, { v: 'haber', t: 'cond', label: 'habría' }],
    exceptions: [{ title: 'Variations', note: 'Either half can come first.', rows: [['Si hubiera estudiado, ahora trabajaría.', 'past cause, result today'], ['Si lo llego a saber, no voy.', 'very informal, you only need to understand it'], ['No sé si vendrá.', 'here si means “whether”, so a future is fine']] }],
    examples: [['Si llueve, me quedo en casa.', 'If it rains, I’ll stay home.'], ['Si pudiera, viviría en el campo.', 'If I could, I would live in the country.'], ['Si lo hubiera sabido, habría venido.', 'If I had known, I would have come.']],
    trap: 'Never put would right after si: not “si tendría”, but “si tuviera”.',
  },
];
