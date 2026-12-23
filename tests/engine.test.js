import test from 'node:test';
import assert from 'node:assert/strict';
import { VERBS, PERSONS, conj, accepted, grade, regular, isIrregular } from '../engine.js';

// Full tables written out by hand, so the rules in engine.js are checked
// against something that does not come from those same rules.
const TABLES = `
ser pres soy eres es somos sois son
ser pret fui fuiste fue fuimos fuisteis fueron
ser impf era eras era éramos erais eran
ser isub fuera fueras fuera fuéramos fuerais fueran
ser cond sería serías sería seríamos seríais serían
estar pres estoy estás está estamos estáis están
estar pret estuve estuviste estuvo estuvimos estuvisteis estuvieron
estar isub estuviera estuvieras estuviera estuviéramos estuvierais estuvieran
ir pres voy vas va vamos vais van
ir pret fui fuiste fue fuimos fuisteis fueron
ir impf iba ibas iba íbamos ibais iban
ir fut iré irás irá iremos iréis irán
haber fut habré habrás habrá habremos habréis habrán
haber isub hubiera hubieras hubiera hubiéramos hubierais hubieran
tener pres tengo tienes tiene tenemos tenéis tienen
tener pret tuve tuviste tuvo tuvimos tuvisteis tuvieron
tener fut tendré tendrás tendrá tendremos tendréis tendrán
tener cond tendría tendrías tendría tendríamos tendríais tendrían
hacer pres hago haces hace hacemos hacéis hacen
hacer pret hice hiciste hizo hicimos hicisteis hicieron
hacer cond haría harías haría haríamos haríais harían
hacer isub hiciera hicieras hiciera hiciéramos hicierais hicieran
decir pres digo dices dice decimos decís dicen
decir pret dije dijiste dijo dijimos dijisteis dijeron
decir fut diré dirás dirá diremos diréis dirán
decir isub dijera dijeras dijera dijéramos dijerais dijeran
poder pres puedo puedes puede podemos podéis pueden
poder pret pude pudiste pudo pudimos pudisteis pudieron
poder cond podría podrías podría podríamos podríais podrían
poner pres pongo pones pone ponemos ponéis ponen
poner pret puse pusiste puso pusimos pusisteis pusieron
poner cond pondría pondrías pondría pondríamos pondríais pondrían
querer pres quiero quieres quiere queremos queréis quieren
querer pret quise quisiste quiso quisimos quisisteis quisieron
querer cond querría querrías querría querríamos querríais querrían
saber pres sé sabes sabe sabemos sabéis saben
saber pret supe supiste supo supimos supisteis supieron
saber cond sabría sabrías sabría sabríamos sabríais sabrían
venir pres vengo vienes viene venimos venís vienen
venir pret vine viniste vino vinimos vinisteis vinieron
venir cond vendría vendrías vendría vendríamos vendríais vendrían
salir pres salgo sales sale salimos salís salen
salir pret salí saliste salió salimos salisteis salieron
salir fut saldré saldrás saldrá saldremos saldréis saldrán
dar pres doy das da damos dais dan
dar pret di diste dio dimos disteis dieron
dar isub diera dieras diera diéramos dierais dieran
ver pres veo ves ve vemos veis ven
ver pret vi viste vio vimos visteis vieron
ver impf veía veías veía veíamos veíais veían
traer pres traigo traes trae traemos traéis traen
traer pret traje trajiste trajo trajimos trajisteis trajeron
traer isub trajera trajeras trajera trajéramos trajerais trajeran
conducir pres conduzco conduces conduce conducimos conducís conducen
conducir pret conduje condujiste condujo condujimos condujisteis condujeron
caber pres quepo cabes cabe cabemos cabéis caben
caber pret cupe cupiste cupo cupimos cupisteis cupieron
caber cond cabría cabrías cabría cabríamos cabríais cabrían
valer fut valdré valdrás valdrá valdremos valdréis valdrán
andar pret anduve anduviste anduvo anduvimos anduvisteis anduvieron
oír pres oigo oyes oye oímos oís oyen
oír pret oí oíste oyó oímos oísteis oyeron
oír impf oía oías oía oíamos oíais oían
oír fut oiré oirás oirá oiremos oiréis oirán
caer pres caigo caes cae caemos caéis caen
caer pret caí caíste cayó caímos caísteis cayeron
leer pret leí leíste leyó leímos leísteis leyeron
leer isub leyera leyeras leyera leyéramos leyerais leyeran
construir pres construyo construyes construye construimos construís construyen
construir pret construí construiste construyó construimos construisteis construyeron
reír pres río ríes ríe reímos reís ríen
reír pret reí reíste rio reímos reísteis rieron
reír cond reiría reirías reiría reiríamos reiríais reirían
pedir pres pido pides pide pedimos pedís piden
pedir pret pedí pediste pidió pedimos pedisteis pidieron
pedir isub pidiera pidieras pidiera pidiéramos pidierais pidieran
seguir pres sigo sigues sigue seguimos seguís siguen
seguir pret seguí seguiste siguió seguimos seguisteis siguieron
elegir pres elijo eliges elige elegimos elegís eligen
elegir pret elegí elegiste eligió elegimos elegisteis eligieron
sentir pres siento sientes siente sentimos sentís sienten
sentir pret sentí sentiste sintió sentimos sentisteis sintieron
preferir pret preferí preferiste prefirió preferimos preferisteis prefirieron
dormir pres duermo duermes duerme dormimos dormís duermen
dormir pret dormí dormiste durmió dormimos dormisteis durmieron
dormir isub durmiera durmieras durmiera durmiéramos durmierais durmieran
morir pret morí moriste murió morimos moristeis murieron
empezar pres empiezo empiezas empieza empezamos empezáis empiezan
empezar pret empecé empezaste empezó empezamos empezasteis empezaron
jugar pres juego juegas juega jugamos jugáis juegan
jugar pret jugué jugaste jugó jugamos jugasteis jugaron
buscar pret busqué buscaste buscó buscamos buscasteis buscaron
volver pres vuelvo vuelves vuelve volvemos volvéis vuelven
encontrar pres encuentro encuentras encuentra encontramos encontráis encuentran
entender pres entiendo entiendes entiende entendemos entendéis entienden
conocer pres conozco conoces conoce conocemos conocéis conocen
proponer cond propondría propondrías propondría propondríamos propondríais propondrían
mantener pret mantuve mantuviste mantuvo mantuvimos mantuvisteis mantuvieron
hablar pres hablo hablas habla hablamos habláis hablan
hablar pret hablé hablaste habló hablamos hablasteis hablaron
hablar impf hablaba hablabas hablaba hablábamos hablabais hablaban
hablar fut hablaré hablarás hablará hablaremos hablaréis hablarán
hablar isub hablara hablaras hablara habláramos hablarais hablaran
comer pres como comes come comemos coméis comen
comer pret comí comiste comió comimos comisteis comieron
comer impf comía comías comía comíamos comíais comían
vivir pres vivo vives vive vivimos vivís viven
vivir isub viviera vivieras viviera viviéramos vivierais vivieran
ser prsub sea seas sea seamos seáis sean
estar prsub esté estés esté estemos estéis estén
ir prsub vaya vayas vaya vayamos vayáis vayan
haber prsub haya hayas haya hayamos hayáis hayan
saber prsub sepa sepas sepa sepamos sepáis sepan
dar prsub dé des dé demos deis den
ver prsub vea veas vea veamos veáis vean
tener prsub tenga tengas tenga tengamos tengáis tengan
hacer prsub haga hagas haga hagamos hagáis hagan
caber prsub quepa quepas quepa quepamos quepáis quepan
conocer prsub conozca conozcas conozca conozcamos conozcáis conozcan
seguir prsub siga sigas siga sigamos sigáis sigan
elegir prsub elija elijas elija elijamos elijáis elijan
oír prsub oiga oigas oiga oigamos oigáis oigan
construir prsub construya construyas construya construyamos construyáis construyan
reír prsub ría rías ría riamos riáis rían
poder prsub pueda puedas pueda podamos podáis puedan
querer prsub quiera quieras quiera queramos queráis quieran
jugar prsub juegue juegues juegue juguemos juguéis jueguen
empezar prsub empiece empieces empiece empecemos empecéis empiecen
buscar prsub busque busques busque busquemos busquéis busquen
llegar prsub llegue llegues llegue lleguemos lleguéis lleguen
pedir prsub pida pidas pida pidamos pidáis pidan
sentir prsub sienta sientas sienta sintamos sintáis sientan
dormir prsub duerma duermas duerma durmamos durmáis duerman
hablar prsub hable hables hable hablemos habléis hablen
comer prsub coma comas coma comamos comáis coman
vivir prsub viva vivas viva vivamos viváis vivan
`.trim().split('\n').map(l => l.split(' '));

const PARTICIPLES = {
  ir: 'ido', hacer: 'hecho', decir: 'dicho', ver: 'visto', poner: 'puesto', escribir: 'escrito',
  abrir: 'abierto', romper: 'roto', volver: 'vuelto', morir: 'muerto', resolver: 'resuelto',
  descubrir: 'descubierto', devolver: 'devuelto', proponer: 'propuesto', imprimir: 'impreso',
  leer: 'leído', oír: 'oído', traer: 'traído', caer: 'caído', creer: 'creído', reír: 'reído',
  construir: 'construido', ser: 'sido', estar: 'estado', tener: 'tenido', dar: 'dado',
  venir: 'venido', saber: 'sabido', hablar: 'hablado', comer: 'comido', vivir: 'vivido',
};

test('hand-written tables match the engine', () => {
  for (const [v, t, ...forms] of TABLES) {
    assert.deepEqual(PERSONS.map(p => conj(v, t, p)), forms, `${v} ${t}`);
  }
});

test('participles', () => {
  for (const [v, f] of Object.entries(PARTICIPLES)) assert.equal(conj(v, 'part'), f, v);
});

test('compound tenses', () => {
  assert.equal(conj('ir', 'perf', '1s'), 'he ido');
  assert.equal(conj('hacer', 'perf', '2p'), 'habéis hecho');
  assert.equal(conj('salir', 'plup', '3s'), 'había salido');
  assert.equal(conj('saber', 'psub', '1p'), 'hubiéramos sabido');
  assert.equal(conj('venir', 'condp', '1s'), 'habría venido');
});

test('both subjunctive endings are accepted', () => {
  assert.ok(accepted('hacer', 'isub', '1s').includes('hiciese'));
  assert.ok(accepted('hacer', 'isub', '1p').includes('hiciésemos'));
  assert.ok(accepted('ir', 'psub', '1s').includes('hubiese ido'));
  assert.equal(grade('tuviese', 'tener', 'isub', '1s').result, 'right');
});

test('second accepted tense counts as right', () => {
  assert.equal(grade('hubiera ido', 'ir', 'condp/psub', '1s').result, 'right');
  assert.equal(grade('quisiera', 'querer', 'cond/isub', '1s').result, 'right');
});

test('grading ignores case and stray spaces', () => {
  assert.equal(grade('  He  Ido ', 'ir', 'perf', '1s').result, 'right');
});

test('a missing accent is a slip, unless it makes another real form', () => {
  assert.equal(grade('haria', 'hacer', 'cond', '1s').result, 'accent');
  const g = grade('hablo', 'hablar', 'pret', '3s');
  assert.equal(g.result, 'wrong');
  assert.equal(g.gaveTense, 'pres');
  assert.equal(grade('hablara', 'hablar', 'fut', '3s').gaveTense, 'isub');
});

test('a wrong tense is named', () => {
  const g = grade('hacía', 'hacer', 'cond', '1s');
  assert.equal(g.result, 'wrong');
  assert.equal(g.gaveTense, 'impf');
  assert.equal(g.answer, 'haría');
});

test('a wrong person is named', () => {
  const g = grade('harías', 'hacer', 'cond', '1s');
  assert.equal(g.gaveTense, 'cond');
  assert.equal(g.gavePerson, '2s');
});

test('a made-up regular form is recognised', () => {
  assert.equal(regular('hacer', 'cond', '1s'), 'hacería');
  assert.ok(grade('hacería', 'hacer', 'cond', '1s').regularised);
  assert.ok(grade('he hacido', 'hacer', 'perf', '1s').regularised);
  assert.ok(grade('andé', 'andar', 'pret', '1s').regularised);
  assert.ok(grade('rompido', 'romper', 'part').regularised);
  assert.ok(!grade('xyz', 'hacer', 'cond', '1s').regularised);
});

test('an empty answer is wrong, not a crash', () => {
  assert.equal(grade('', 'ir', 'pret', '1s').result, 'wrong');
});

test('irregular flag', () => {
  assert.ok(isIrregular('hacer', 'cond'));
  assert.ok(!isIrregular('hablar', 'cond'));
  assert.ok(isIrregular('pedir', 'pret'));
});

test('every verb conjugates in every tense without gaps', () => {
  for (const v of Object.keys(VERBS)) for (const t of ['pres','pret','impf','perf','plup','fut','cond','isub','condp','psub']) for (const p of PERSONS) {
    assert.match(conj(v, t, p), /^[a-záéíóúñü ]+$/, `${v} ${t} ${p}`);
  }
});

test('the present subjunctive is graded like any other time', () => {
  assert.equal(grade('seas', 'ser', 'prsub', '2s').result, 'right');
  assert.equal(grade('eres', 'ser', 'prsub', '2s').gaveTense, 'pres');
  assert.equal(grade('fueras', 'ser', 'prsub', '2s').gaveTense, 'isub');
  assert.equal(grade('este', 'estar', 'prsub', '3s').result, 'accent');
  assert.equal(grade('esten', 'estar', 'prsub', '3p').result, 'accent');
  assert.ok(grade('saba', 'saber', 'prsub', '1s').regularised);
  assert.ok(isIrregular('buscar', 'prsub'));
  assert.ok(!isIrregular('hablar', 'prsub'));
});
