// Content: the practice sentences, the seventeen daily topics and the reasons
// shown after an answer.
//
// Sentence format, one per line:
//   lead » text with [signal word] and {verb.tense.person} | English
// A gap may accept a second tense: {ir.condp/psub.1s}
// A gap may replace its pronoun hint: {llover.impf.3s:} shows none.

import { conj, PRONOUN } from './engine.js';

const RAW = {
P1: `
[Ayer] {ir.pret.1s} al mercado con mi madre.|Yesterday I went to the market with my mother.
[El año pasado] {hacer.pret.1p} un viaje a Perú.|Last year we took a trip to Peru.
[Anoche] no {dormir.pret.1s} nada.|I didn't sleep at all last night.
[La semana pasada] {tener.pret.1s} tres exámenes.|I had three exams last week.
[En 2019] {vivir.pret.3p} seis meses en Lisboa.|In 2019 they lived in Lisbon for six months.
[Hace dos días] {venir.pret.3s} mi primo a cenar.|My cousin came to dinner two days ago.
[El lunes pasado] te {decir.pret.1s} la verdad.|Last Monday I told you the truth.
¿Qué {hacer.pret.2s} [el sábado pasado]?|What did you do last Saturday?
[Ayer] no {poder.pret.1s} llamarte.|I couldn't call you yesterday.
[Anoche] {poner.pret.2p} la música demasiado alta.|You all played the music too loud last night.
[El mes pasado] {empezar.pret.1s} un curso de cerámica.|Last month I started a ceramics course.
Mis abuelos {nacer.pret.3p} [en 1940].|My grandparents were born in 1940.
[Ayer] {llegar.pret.1s} tarde porque perdí el tren.|I arrived late yesterday because I missed the train.
García Lorca {morir.pret.3s} [en 1936].|García Lorca died in 1936.
[Hace un mes] {conducir.pret.1s} desde Sevilla hasta Bilbao.|A month ago I drove from Seville to Bilbao.
[Anteayer] {traer.pret.3p} los muebles nuevos.|They brought the new furniture the day before yesterday.
[Ayer] le {pedir.pret.3s} dinero a su hermano.|Yesterday she asked her brother for money.
[El verano pasado] {leer.pret.3s} diez novelas.|He read ten novels last summer.
[Anoche] {oír.pret.1p} un ruido muy raro.|We heard a very strange noise last night.
¿Dónde {estar.pret.2p} [el fin de semana pasado]?|Where were you all last weekend?
[Ayer] {buscar.pret.1s} las llaves durante una hora.|I looked for the keys for an hour yesterday.
El arquitecto {construir.pret.3s} esta casa [en 1928].|The architect built this house in 1928.
[El jueves pasado] {haber.pret.3s:} una huelga de metro.|There was a metro strike last Thursday.
[Ayer] les {dar.pret.1s} la noticia a mis padres.|I gave my parents the news yesterday.
[Anoche] {ver.pret.1p} una película malísima.|We watched a terrible film last night.
[Hace tres años] {dejar.pret.3s} de fumar.|She quit smoking three years ago.
[En 2020] {volver.pret.3p} a su pueblo.|In 2020 they went back to their village.
[Ayer] {pagar.pret.1s} yo la cena.|I paid for dinner yesterday.
[El domingo pasado] {jugar.pret.1s} al tenis con Lucía.|Last Sunday I played tennis with Lucía.`,
P2: `
Estaba en la ducha [cuando] me {llamar.pret.2s}.|I was in the shower when you called me.
[Entró, se sentó y] {pedir.pret.3s} un café.|He came in, sat down and ordered a coffee.
Mientras esperaba el autobús, [de repente] {empezar.pret.3s:} a llover.|While I was waiting for the bus, it suddenly started to rain.
[Abrí la puerta y] {ver.pret.1s} a mi hermana.|I opened the door and saw my sister.
Caminábamos por la playa [cuando] {encontrar.pret.1p} un perro perdido.|We were walking on the beach when we found a lost dog.
[Cuando me lo contaron], no lo {creer.pret.1s}.|When they told me, I didn't believe it.
Iba a salir, pero [al final] me {quedar.pret.1s} en casa.|I was going to go out, but in the end I stayed home.
Estudiaba Medicina, pero [un día] {decidir.pret.3s} ser músico.|He was studying medicine, but one day he decided to be a musician.
[De repente] {oír.pret.3p} un grito.|Suddenly they heard a scream.
[Se levantó], {poner.pret.3s} la mesa y nos llamó.|She got up, set the table and called us.
Estábamos dormidos [cuando] se {caer.pret.3s:} el árbol.|We were asleep when the tree fell.
[En cuanto lo supe], te {escribir.pret.1s}.|As soon as I found out, I wrote to you.
[Nos miramos] y nos {reír.pret.1p} a la vez.|We looked at each other and laughed at the same time.`,
I1: `
[De pequeños], {jugar.impf.1p} en la calle hasta la noche.|As children, we used to play in the street until night.
[Antes] {comer.impf.1s} carne, pero ya no.|I used to eat meat, but not any more.
[Todos los veranos] {ir.impf.1p} a casa de mis abuelos.|Every summer we used to go to my grandparents' house.
Mi abuela [siempre] nos {contar.impf.3s} historias antes de dormir.|My grandmother always used to tell us stories before bed.
[En aquella época] no {haber.impf.3s:} móviles.|Back then there were no mobile phones.
[Cuando vivíamos juntos], mi padre {hacer.impf.3s} paella los domingos.|When we lived together, my father used to make paella on Sundays.
¿Qué {querer.impf.2s} ser [cuando tenías diez años]?|What did you want to be when you were ten?
[Antes] {ver.impf.1p} más a los vecinos.|We used to see the neighbours more.
[En el colegio] siempre {llegar.impf.2s} tarde.|At school you always used to arrive late.
Cuando vivía en Roma, {trabajar.impf.1s} en un bar [por las noches].|When I lived in Rome, I used to work in a bar at night.
[Antes] mis padres {salir.impf.3p} a bailar [cada viernes].|My parents used to go out dancing every Friday.
[De niños] {creer.impf.1p} en los Reyes Magos.|As children we believed in the Three Kings.
[Antes] {ser.impf.2p} más puntuales.|You all used to be more punctual.`,
I2: `
{ser.impf.3p:} las tres de la mañana [cuando] oí el ruido.|It was three in the morning when I heard the noise.
[Mientras] yo {cocinar.impf.1s}, él ponía la mesa.|While I was cooking, he was setting the table.
[Cuando te conocí], {tener.impf.2s} el pelo largo.|When I met you, you had long hair.
No fui a trabajar porque {tener.impf.1s} fiebre.|I didn't go to work because I had a fever.
La casa {ser.impf.3s} enorme y tenía un jardín precioso.|The house was huge and had a beautiful garden.
[Cuando llegamos], {llover.impf.3s:} muchísimo.|When we arrived, it was pouring.
Salí sin abrigo aunque {hacer.impf.3s:} mucho frío.|I went out without a coat even though it was very cold.
¿Qué {hacer.impf.2s} [cuando te llamé]?|What were you doing when I called you?
[Mientras] vosotros {dormir.impf.2p}, yo limpiaba.|While you were all sleeping, I was cleaning.
Mi abuelo tenía ochenta años y [todavía] {conducir.impf.3s}.|My grandfather was eighty and still drove.
No te llamé porque no {saber.impf.1s} tu número.|I didn't call you because I didn't know your number.
Ana no vino porque {estar.impf.3s} enferma.|Ana didn't come because she was ill.
[Cuando entré], todos {hablar.impf.3p} a la vez.|When I walked in, everyone was talking at once.
Nos perdimos porque nadie {llevar.impf.3s:} un mapa.|We got lost because nobody was carrying a map.`,
F1: `
[Hoy] {ir.perf.1s} al médico.|I went to the doctor today.
[Esta semana] {tener.perf.1p} muchísimo trabajo.|We've had a huge amount of work this week.
[Esta mañana] {perder.perf.1s} el autobús.|I missed the bus this morning.
[Este año] {viajar.perf.3p} tres veces a Italia.|They've travelled to Italy three times this year.
[Hoy] no {hacer.perf.1s} nada útil.|I haven't done anything useful today.
¿Qué {comer.perf.2s} [hoy]?|What did you eat today?
[Este mes] {llover.perf.3s:} muy poco.|It has rained very little this month.
[Esta tarde] {ver.perf.1p} a tu hermana en el parque.|We saw your sister in the park this afternoon.
[Hoy] se {romper.perf.3s:} la lavadora.|The washing machine broke today.
[Hasta ahora] no {recibir.perf.1p} ninguna respuesta.|So far we haven't received any reply.
[Últimamente] {dormir.perf.1s} fatal.|I've been sleeping terribly lately.
[Este verano] {leer.perf.2p} un montón.|You've all read a ton this summer.
[Hoy] {haber.perf.3s:} un accidente en la autopista.|There was an accident on the motorway today.
[Esta mañana] {poner.perf.1s} la lavadora antes de salir.|I put the washing on this morning before leaving.
[Hoy] me {decir.perf.3p} que el museo está cerrado.|They told me today that the museum is closed.`,
F2: `
¿{estar.perf.2s} [alguna vez] en México?|Have you ever been to Mexico?
[Todavía no] les {decir.perf.1s} nada a mis padres.|I haven't told my parents anything yet.
[Ya] {escribir.perf.1s} el informe.|I've already written the report.
[Nunca] {ver.perf.1s} nevar.|I've never seen it snow.
¿[Ya] {volver.perf.3p} los niños del colegio?|Have the children come back from school yet?
[Todavía no] {abrir.perf.3p} la tienda.|They haven't opened the shop yet.
[Nunca] {comer.perf.1p} pulpo.|We've never eaten octopus.
¿[Alguna vez] te {romper.perf.2s} un hueso?|Have you ever broken a bone?
Mi hermano [ya] {resolver.perf.3s} el problema.|My brother has already solved the problem.
[Todavía no] {descubrir.perf.3p} la causa.|They haven't discovered the cause yet.
¿[Ya] {hacer.perf.2p} la maleta?|Have you all packed already?
[Nunca] me {mentir.perf.2s}.|You've never lied to me.
Es el mejor libro que {leer.perf.1s} [en mi vida].|It's the best book I've read in my life.
¿[Ya] te {ir.perf.2s}?|Have you left already?`,
L1: `
Cuando llegué al andén, el tren [ya] {salir.plup.3s}.|When I got to the platform, the train had already left.
No tenía hambre porque [ya] {comer.plup.1s}.|I wasn't hungry because I had already eaten.
Me contó que [el día anterior] {ver.plup.3s} un accidente.|He told me he had seen an accident the day before.
Cuando nos sentamos, la película [ya] {empezar.plup.3s}.|When we sat down, the film had already started.
Suspendió porque no {estudiar.plup.3s} nada.|She failed because she hadn't studied at all.
[Nunca antes] {estar.plup.1p} en un sitio tan bonito.|We had never been in such a beautiful place before.
Cuando llamaste, [todavía no] me {levantar.plup.1s}.|When you called, I hadn't got up yet.
Encontré la carta que me {escribir.plup.2s} [años antes].|I found the letter you had written me years before.
La policía descubrió que alguien {abrir.plup.3s:} la caja.|The police discovered that someone had opened the box.
Me di cuenta de que {perder.plup.1s} el pasaporte.|I realised I had lost my passport.
Volví a la tienda, pero [ya] la {cerrar.plup.3p}.|I went back to the shop, but they had already closed it.
¿Por qué no me dijisteis que {romper.plup.2p} el jarrón?|Why didn't you all tell me you had broken the vase?
Cuando por fin contestó, yo [ya] me {ir.plup.1s}.|When he finally answered, I had already left.`,
R1: `
[Todos los días] me {levantar.pres.1s} a las siete.|I get up at seven every day.
No te {oír.pres.1s} bien, hay mucho ruido.|I can't hear you well, there's a lot of noise.
[Normalmente] {salir.pres.1s} de trabajar a las seis.|I normally leave work at six.
No {conocer.pres.1s} a nadie en esta ciudad.|I don't know anyone in this city.
Mi hermana {jugar.pres.3s} al tenis [los martes].|My sister plays tennis on Tuesdays.
[Siempre] {pedir.pres.3p} lo mismo: tortilla y cerveza.|They always order the same thing: tortilla and beer.
¿Qué {querer.pres.2s} beber?|What do you want to drink?
[Cada mañana] {hacer.pres.1s} la cama y {poner.pres.1s} café.|Every morning I make the bed and put coffee on.
No {saber.pres.1s} dónde están mis gafas.|I don't know where my glasses are.
La tienda {cerrar.pres.3s} a las ocho.|The shop closes at eight.
{llevar.pres.1s} [tres años] viviendo aquí.|I've been living here for three years.
[Ahora mismo] no {poder.pres.1p} hablar.|We can't talk right now.
¿Me {dar.pres.2s} un minuto?|Can you give me a minute?
Yo {traer.pres.1s} el vino y vosotros traéis el postre.|I'm bringing the wine and you're bringing dessert.
[Nunca] {conducir.pres.1s} de noche.|I never drive at night.
Mis padres {dormir.pres.3p} la siesta [todos los domingos].|My parents take a nap every Sunday.
[Siempre] {decir.pres.2s} lo mismo.|You always say the same thing.
¿{venir.pres.2p} a cenar esta noche?|Are you all coming to dinner tonight?`,
R2: `
[Si] {tener.pres.1s} tiempo mañana, te {llamar.fut/pres.1s}.|If I have time tomorrow, I'll call you.
[Si] {llover.pres.3s:} mañana, nos {quedar.fut/pres.1p} en casa.|If it rains tomorrow, we'll stay home.
[Si] {estudiar.pres.2s} un poco más, {aprobar.fut/pres.2s}.|If you study a bit more, you'll pass.
[Si] no {salir.pres.1p} ya, {perder.fut/pres.1p} el tren.|If we don't leave now, we'll miss the train.
[Si] {venir.pres.2p} el sábado, {hacer.fut/pres.1p} una barbacoa.|If you all come on Saturday, we'll have a barbecue.
[Si] me {decir.pres.2s} qué pasa, {poder.fut/pres.1s} ayudarte.|If you tell me what's wrong, I'll be able to help you.
[Si] {poder.pres.1s}, {ir.fut/pres.1s} a verte este fin de semana.|If I can, I'll go and see you this weekend.
[Si] {querer.pres.2s}, te {decir.fut/pres.1s} dónde está.|If you want, I'll tell you where it is.
[Si] el vuelo {llegar.pres.3s} tarde, {tener.fut/pres.1p} que coger un taxi.|If the flight arrives late, we'll have to take a taxi.
[Si] no {dormir.pres.2s}, mañana no {poder.fut/pres.2s} concentrarte.|If you don't sleep, you won't be able to concentrate tomorrow.
[Si] {ver.pres.1s} a Marta, le {dar.fut/pres.1s} tu mensaje.|If I see Marta, I'll give her your message.
[Si] me {pedir.pres.3p} ayuda, {venir.fut/pres.1s} antes.|If they ask me for help, I'll come earlier.
[Si] {hacer.pres.3s:} sol, {salir.fut/pres.1p} en bici.|If it's sunny, we'll go out on our bikes.`,
U1: `
[Algún día] {tener.fut.1s} mi propio estudio.|One day I'll have my own studio.
[En 2080] {haber.fut.3s:} menos coches en las ciudades.|In 2080 there will be fewer cars in cities.
Te prometo que no se lo {decir.fut.1s} a nadie.|I promise I won't tell anyone.
[El año que viene] {poder.fut.1p} viajar más.|Next year we'll be able to travel more.
¿Crees que {venir.fut.3p} a la boda?|Do you think they'll come to the wedding?
No te preocupes, todo {salir.fut.3s} bien.|Don't worry, everything will turn out fine.
[Dentro de diez años] nadie {saber.fut.3s:} usar un mapa.|In ten years nobody will know how to use a map.
Seguro que Pablo {querer.fut.3s} venir con nosotros.|I'm sure Pablo will want to come with us.
[La próxima semana] {poner.fut/pres.3p} las ventanas nuevas.|They'll put in the new windows next week.
¿Dónde {vivir.fut.2s} [dentro de cinco años]?|Where will you be living in five years?
Este sofá no {caber.fut.3s} en el ascensor.|This sofa won't fit in the lift.
[Mañana] os {traer.fut/pres.1s} las fotos.|I'll bring you the photos tomorrow.
[Algún día] este piso {valer.fut.3s} el doble.|One day this flat will be worth double.
Te prometo que lo {hacer.fut.1s} [mañana].|I promise I'll do it tomorrow.
[El próximo curso] {ser.fut/pres.2p} compañeros de clase.|Next school year you'll be classmates.`,
U2: `
No contestan. ¿Dónde {estar.fut.3p}?|They're not answering. I wonder where they are.
No llevo reloj, pero {ser.fut.3p:} las cinco.|I'm not wearing a watch, but it must be five.
Llaman a la puerta. ¿Quién {ser.fut.3s:}?|Someone's at the door. I wonder who it is.
No ha venido a clase, {tener.fut.3s} fiebre.|She didn't come to class, she probably has a fever.`,
S1: `
[Si] {tener.isub.1s} más tiempo, {hacer.cond.1s} deporte cada día.|If I had more time, I would exercise every day.
[Si] {estar.isub.1s} en tu lugar, no {decir.cond.1s} nada.|If I were in your place, I wouldn't say anything.
[Si] {ganar.isub.1s} la lotería, {comprar.cond.1s} una casa en la costa.|If I won the lottery, I would buy a house on the coast.
[Si] {poder.isub.1p}, {vivir.cond.1p} en el campo.|If we could, we would live in the country.
[Si] {saber.isub.1s} la respuesta, te la {decir.cond.1s}.|If I knew the answer, I would tell you.
[Si] {vivir.isub.2s} más cerca, nos {ver.cond.1p} más.|If you lived closer, we would see each other more.
[Si] {hacer.isub.3s:} buen tiempo, {ir.cond.1p} a la playa.|If the weather were good, we would go to the beach.
[Si] no {llover.isub.3s:}, {salir.cond.1p} a dar una vuelta.|If it weren't raining, we would go out for a walk.
[Si] me {decir.isub.2s} la verdad, te {creer.cond.1s}.|If you told me the truth, I would believe you.
¿Qué {hacer.cond.2s} [si] {perder.isub.2s} el trabajo?|What would you do if you lost your job?
[Si] {haber.isub.3s:} menos tráfico, {llegar.cond.1p} antes.|If there were less traffic, we would get there sooner.
[Si] {querer.isub.3p}, {poder.cond.3p} ayudarnos.|If they wanted to, they could help us.
[Si] {dormir.isub.2p} más, no {estar.cond.2p} siempre cansados.|If you all slept more, you wouldn't always be tired.
[Si] {conducir.isub.3s} más despacio, no le {poner.cond.3p} tantas multas.|If he drove more slowly, they wouldn't give him so many fines.
[Si] mis padres {venir.isub.3p} a verme, {cocinar.cond.1s} para ellos.|If my parents came to see me, I would cook for them.
[Si] {leer.isub.2s} las instrucciones, lo {entender.cond.2s}.|If you read the instructions, you would understand it.
[Si] yo {ser.isub.1s} tú, {pedir.cond.1s} ayuda.|If I were you, I would ask for help.
[Si] el piso {tener.isub.3s} balcón, lo {comprar.cond.1p}.|If the flat had a balcony, we would buy it.
¿Adónde {ir.cond.2p} [si] {poder.isub.2p} viajar gratis?|Where would you all go if you could travel for free?
[Si] {traer.isub.2p} el postre, yo {poner.cond.1s} el vino.|If you all brought dessert, I would provide the wine.
[Si] {oír.isub.2s} lo que dicen de ti, te {reír.cond.2s}.|If you heard what they say about you, you would laugh.
[Si] {andar.isub.1p} un poco más, {ver.cond.1p} el mar.|If we walked a little further, we would see the sea.
[Si] {caber.isub.3p} todos en el coche, no {tener.cond.1p} que alquilar otro.|If they all fitted in the car, we wouldn't have to rent another one.
[Si] el profesor {repetir.isub.3s} la pregunta, {saber.cond.1s} qué contestar.|If the teacher repeated the question, I would know what to answer.
[Si] {hablar.isub.1s} mejor español, {trabajar.cond.1s} en Madrid.|If I spoke better Spanish, I would work in Madrid.
[Si] {empezar.isub.2s} hoy, {terminar.cond.2s} el viernes.|If you started today, you would finish on Friday.
[Si] me {pedir.isub.3p} perdón, los {invitar.cond.1s} otra vez.|If they apologised to me, I would invite them again.
[Si] {dar.isub.3p} el concierto en Barcelona, {ir.cond.1s} seguro.|If they gave the concert in Barcelona, I would definitely go.
[Si] la casa no {valer.isub.3s} tanto, la {comprar.cond.3p}.|If the house weren't worth so much, they would buy it.
[Si] la abuela nos {ver.isub.3s} ahora, no lo {creer.cond.3s}.|If Grandma saw us now, she wouldn't believe it.
No tengo coche, así que no voy a la playa.» [Si] {tener.isub.1s} coche, {ir.cond.1s} a la playa.|If I had a car, I would go to the beach.
No sé cocinar, por eso comemos fuera.» [Si] {saber.isub.1s} cocinar, {comer.cond.1p} en casa.|If I knew how to cook, we would eat at home.
Está enfermo y no viene.» [Si] no {estar.isub.3s} enfermo, {venir.cond.3s}.|If he weren't ill, he would come.
Trabajas demasiado y duermes mal.» [Si] {trabajar.isub.2s} menos, {dormir.cond.2s} mejor.|If you worked less, you would sleep better.
No me escuchan, así que no les digo nada.» [Si] me {escuchar.isub.3p}, les {decir.cond.1s} algo.|If they listened to me, I would tell them something.
Vivimos lejos y no nos vemos.» [Si] {vivir.isub.1p} cerca, nos {ver.cond.1p} más.|If we lived nearby, we would see each other more.
No hay ascensor, así que no quiero el piso.» [Si] {haber.isub.3s:} ascensor, {querer.cond.1s} el piso.|If there were a lift, I would want the flat.
Hace frío y no salimos.» [Si] no {hacer.isub.3s:} frío, {salir.cond.1p}.|If it weren't cold, we would go out.
Tengo que estudiar y no puedo ir.» [Si] no {tener.isub.1s} que estudiar, {poder.cond.1s} ir.|If I didn't have to study, I could go.
El cuadro no cabe en el salón y no lo pongo.» [Si] {caber.isub.3s}, lo {poner.cond.1s} en el salón.|If it fitted, I would put it in the living room.`,
C2: `
¿Me {poder.cond.2s} ayudar con esto?|Could you help me with this?
[Yo en tu lugar] {hablar.cond.1s} con ella.|In your place, I would talk to her.
Me {gustar.cond.3s:} aprender a navegar.|I would like to learn to sail.
{deber.cond.2s} dormir más.|You should sleep more.
¿Te {importar.cond.3s:} cerrar la ventana?|Would you mind closing the window?
{querer.cond/isub.1s} reservar una mesa para dos.|I would like to book a table for two.
{tener.cond.2p} que ir al médico.|You all should go to the doctor.
¿Qué {hacer.cond.2s} tú [en mi lugar]?|What would you do in my place?
Nosotros [en tu lugar] no {decir.cond.1p} nada.|In your place, we wouldn't say anything.
[Yo que tú], {salir.cond.1s} más temprano.|If I were you, I would leave earlier.
¿{venir.cond.2s} conmigo al museo?|Would you come to the museum with me?
Yo {poner.cond.1s} la mesa aquí, junto a la ventana.|I would put the table here, by the window.`,
C3: `
[Dijo que] {venir.cond.3s} al día siguiente.|He said he would come the next day.
[Sabía que] lo {hacer.cond.2s} bien.|I knew you would do it well.
[Pensaba que] {haber.cond.3s:} más gente.|I thought there would be more people.
[Nos prometieron que] {salir.cond.1p} pronto.|They promised us we would leave soon.
[Creíamos que] {poder.cond.1p} entrar gratis.|We thought we would be able to get in for free.
[Me aseguraste que] no se lo {decir.cond.2s} a nadie.|You assured me you wouldn't tell anyone.
[Anunciaron que] {poner.cond.3p} más trenes.|They announced they would put on more trains.
[Pensé que] {tener.cond.1s} más suerte.|I thought I would have more luck.`,
S2: `
Habla [como si] lo {saber.isub.3s} todo.|He talks as if he knew everything.
Me miró [como si] no me {conocer.isub.3s}.|She looked at me as if she didn't know me.
Gastas [como si] {tener.isub.2s} un millón en el banco.|You spend as if you had a million in the bank.
Comían [como si] no {haber.isub.3s:} un mañana.|They were eating as if there were no tomorrow.
Te tratan [como si] {ser.isub.2s} de la familia.|They treat you as if you were family.
Sonríe [como si] no {pasar.isub.3s:} nada.|She smiles as if nothing were happening.
Corríais [como si] os {seguir.isub.3s:} un toro.|You were all running as if a bull were chasing you.
Conduce [como si] {estar.isub.3s} solo en la carretera.|He drives as if he were alone on the road.
Lo cuenta [como si] {ser.isub.3s:} un chiste.|He tells it as if it were a joke.`,
S3: `
[Ojalá] {poder.isub.1s} quedarme más tiempo.|I wish I could stay longer.
[Ojalá] {estar.isub.2s} aquí.|I wish you were here.
[Ojalá] {tener.isub.1p} una terraza.|I wish we had a terrace.
[Ojalá] {hacer.isub.3s:} sol todos los días.|I wish it were sunny every day.
[Ojalá] {ser.isub.3s:} tan fácil.|I wish it were that easy.
[Ojalá] {saber.isub.1s} tocar el piano.|I wish I knew how to play the piano.
[Ojalá] mis vecinos no {poner.isub.3p} música de noche.|I wish my neighbours didn't play music at night.
[Ojalá] {vivir.isub.2p} más cerca.|I wish you all lived closer.`,
S4: `
[Quería que] {venir.isub.2s} conmigo.|I wanted you to come with me.
[Me gustaría que] me {decir.isub.2p} la verdad.|I would like you all to tell me the truth.
[Me pidió que] {traer.isub.1s} pan.|He asked me to bring bread.
[Nos pidieron que] {esperar.isub.1p} fuera.|They asked us to wait outside.
[Esperaba que] {haber.isub.3s:} más gente.|I was hoping there would be more people.
[Mi madre quería que] {estudiar.isub.1s} Derecho.|My mother wanted me to study law.
[Era necesario que] lo {saber.isub.3p} todos.|It was necessary for everyone to know.
[No creía que] {poder.isub.2s} hacerlo.|I didn't think you could do it.
[Le pedí que] me {hacer.isub.3s} un favor.|I asked him to do me a favour.
[Me molestaba que] {llegar.isub.3p} siempre tarde.|It bothered me that they always arrived late.
Salí [antes de que] {empezar.isub.3s} la tormenta.|I left before the storm started.
Te llamé [para que] me {dar.isub.2s} tu opinión.|I called you so that you would give me your opinion.
[Buscaba a alguien que] {hablar.isub.3s} árabe.|I was looking for someone who spoke Arabic.
[El médico nos pidió que] {dormir.isub.1p} más.|The doctor asked us to sleep more.
[Preferiría que] no lo {leer.isub.3s:} nadie.|I would prefer nobody to read it.
[Te pedí que] te {poner.isub.2s} el abrigo.|I asked you to put your coat on.
[No quería que] me {oír.isub.2p}.|I didn't want you all to hear me.`,
H1: `
[Si] {estudiar.psub.1s} más, {aprobar.condp/psub.1s}.|If I had studied more, I would have passed.
[Si] me {llamar.psub.2s}, {ir.condp/psub.1s} a buscarte.|If you had called me, I would have gone to pick you up.
[Si] lo {saber.psub.1s}, no {venir.condp/psub.1s}.|If I had known, I wouldn't have come.
[Si] {salir.psub.1p} antes, no {perder.condp/psub.1p} el avión.|If we had left earlier, we wouldn't have missed the plane.
[Si] no {llover.psub.3s:}, {hacer.condp/psub.1p} la cena fuera.|If it hadn't rained, we would have made dinner outside.
[Si] me lo {decir.psub.2p}, os {ayudar.condp/psub.1s}.|If you had all told me, I would have helped you.
[Si] {ver.psub.2s} la película, lo {entender.condp/psub.2s}.|If you had seen the film, you would have understood it.
[Si] no {abrir.psub.2s} la ventana, el gato no se {ir.condp/psub.3s}.|If you hadn't opened the window, the cat wouldn't have left.
[Si] {poner.psub.3p} más señales, nadie se {perder.condp/psub.3s:}.|If they had put up more signs, nobody would have got lost.
[Si] {tener.psub.1s} tu número, te {escribir.condp/psub.1s}.|If I had had your number, I would have written to you.
No te vi, por eso no te dije nada.» [Si] te {ver.psub.1s}, te {decir.condp/psub.1s} algo.|If I had seen you, I would have said something.
Volvió tarde y no cenó.» [Si] {volver.psub.3s} antes, {cenar.condp/psub.3s}.|If she had come back earlier, she would have had dinner.
Corrías y rompiste el vaso.» [Si] no {correr.psub.2s}, no {romper.condp/psub.2s} el vaso.|If you hadn't been running, you wouldn't have broken the glass.`,
H2: `
[Si] {estudiar.psub.1s} Arquitectura, [ahora] {trabajar.cond.1s} en un estudio.|If I had studied architecture, I would be working in a studio now.
[Si] {ahorrar.psub.1p} más, [hoy] {tener.cond.1p} una casa.|If we had saved more, we would have a house today.
[Si] {dormir.psub.2s} bien, [ahora] no {estar.cond.2s} de mal humor.|If you had slept well, you wouldn't be in a bad mood now.`,
Q1: `
[Quiero que] {venir.prsub.2s} conmigo.|I want you to come with me.
[Espero que] {tener.prsub.2s} un buen viaje.|I hope you have a good trip.
[Ojalá] {hacer.prsub.3s:} sol mañana.|I hope it's sunny tomorrow.
Mi madre [quiere que] {estudiar.prsub.1s} más.|My mother wants me to study more.
[Te pido que] me {decir.prsub.2s} la verdad.|I'm asking you to tell me the truth.
[Ojalá] {poder.prsub.2p} venir el sábado.|I hope you can all come on Saturday.
El médico [quiere que] {dormir.prsub.1s} ocho horas.|The doctor wants me to sleep eight hours.
¿[Quieres que] {poner.prsub.1s} la mesa?|Do you want me to set the table?
[Espero que] no {ser.prsub.3s:} demasiado tarde.|I hope it isn't too late.
Nos [han pedido que] {esperar.prsub.1p} aquí.|They've asked us to wait here.
[Ojalá] {ganar.prsub.1p} el partido.|I hope we win the match.
[Prefiero que] no {salir.prsub.2p} tan tarde.|I'd rather you all didn't go out so late.
¡[Que] {tener.prsub.2s} un buen día!|Have a nice day!`,
Q2: `
Te lo explico [para que] lo {entender.prsub.2s}.|I'm explaining it so that you understand it.
Habla más alto [para que] te {oír.prsub.1p}.|Speak up so that we can hear you.
Llámame [antes de que] {salir.prsub.3s:} el tren.|Call me before the train leaves.
Siempre se va [sin que] nadie lo {ver.prsub.3s:}.|He always leaves without anyone seeing him.
Te dejo las llaves [para que] {abrir.prsub.2s} la puerta.|I'm leaving you the keys so that you can open the door.
Os lo repito [para que] no {llegar.prsub.2p} tarde.|I'm saying it again so that you're not all late.
Trabaja mucho [para que] sus hijos {vivir.prsub.3p} mejor.|She works hard so that her children can live better.
Vámonos [antes de que] {empezar.prsub.3s:} a llover.|Let's go before it starts raining.
Puedes quedarte [con tal de que] no {hacer.prsub.2s} ruido.|You can stay as long as you don't make noise.
Voy a salir [a no ser que] {llover.prsub.3s:}.|I'm going out unless it rains.
Pongo la calefacción [para que] no {tener.prsub.2p} frío.|I'm putting the heating on so that you're not all cold.
Te doy la dirección [para que] no te {perder.prsub.2s}.|I'm giving you the address so that you don't get lost.`,
Q3: `
[Me alegro de que] {estar.prsub.2s} aquí.|I'm glad you're here.
[Es importante que] {dormir.prsub.2s} bien.|It's important that you sleep well.
[No creo que] {venir.prsub.3s} hoy.|I don't think she'll come today.
[Es posible que] {llover.prsub.3s:} esta tarde.|It might rain this afternoon.
[Me molesta que] siempre {llegar.prsub.3p} tarde.|It annoys me that they always arrive late.
[Dudo que] lo {saber.prsub.3s}.|I doubt he knows.
[Es necesario que] {hacer.prsub.1p} algo.|We need to do something.
¡[Qué pena que] no {poder.prsub.2p} quedaros!|What a shame you can't all stay!
[Es mejor que] {ir.prsub.1p} en metro.|We'd better go by metro.
[No es verdad que] {ser.prsub.3s:} tan caro.|It isn't true that it's so expensive.
[Me encanta que] me {llamar.prsub.2s}.|I love it that you call me.
[Tengo miedo de que] no {haber.prsub.3s:} entradas.|I'm afraid there may be no tickets.`,
Q4: `
[Cuando] {llegar.prsub.2s} a casa, llámame.|When you get home, call me.
[Cuando] {tener.prsub.1s} dinero, viajaré a Japón.|When I have money, I'll travel to Japan.
Te escribiré [en cuanto] {saber.prsub.1s} algo.|I'll write to you as soon as I know something.
[Cuando] {ser.prsub.1s} mayor, quiero vivir en el campo.|When I'm older, I want to live in the country.
Saldremos [cuando] {volver.prsub.3s} tu padre.|We'll go out when your father gets back.
Quédate aquí [hasta que] {venir.prsub.1s}.|Stay here until I come.
[Cuando] {poder.prsub.2s}, mándame las fotos.|When you can, send me the photos.
[En cuanto] {terminar.prsub.1p}, nos vamos.|As soon as we finish, we'll leave.
[Cuando] {ir.prsub.2p} a Madrid, avisadme.|When you all go to Madrid, let me know.
[Cuando] {ver.prsub.2s} a Ana, dale un beso.|When you see Ana, give her a kiss.
[Mientras] {vivir.prsub.1s} aquí, cuidaré el jardín.|As long as I live here, I'll look after the garden.
[Cuando] {hacer.prsub.3s:} calor, iremos a la piscina.|When it's hot, we'll go to the pool.`,
};

export const WHY = {
  P1: 'The time is over and closed, so the action goes in the indefinido.',
  P2: 'One event that moves the story forward. It happens once and is done: indefinido.',
  I1: 'A habit in the past, with no end in view: imperfecto.',
  I2: 'The scene around the event: what was going on, or how things were. Imperfecto.',
  F1: 'The period is still open (today, this week, this year), so use he, has, ha + participle.',
  F2: 'Experience up to now, with no date: he, has, ha + participle.',
  L1: 'It happened before another moment in the past: había + participle.',
  R1: 'A routine, a fact or right now: presente.',
  R2: 'A real possibility: si + presente, then futuro. The presente also works in the second half.',
  U1: 'A prediction or a promise: futuro.',
  U2: 'A guess about right now. Spanish uses the futuro for “must be” and “I wonder”.',
  S1: 'Not real now: si + imperfecto de subjuntivo, then condicional.',
  C2: 'A polite request, a wish or advice: condicional.',
  C3: 'The future seen from a past moment (“said he would”): condicional.',
  S2: '“Como si” compares with something that is not true, so it takes the -ra form.',
  S3: '“Ojalá” + the -ra form: you wish for something that is not the case.',
  S4: 'The first verb is past or condicional and triggers the subjunctive, so the second one takes the -ra form.',
  H1: 'A past that can no longer change: si + hubiera + participle, then habría + participle.',
  H2: 'Past condition, present result: si + hubiera + participle, then the simple condicional.',
  Q1: 'Wanting, asking or hoping that something happens: the verb after “que” takes the present subjunctive.',
  Q2: '“Para que”, “antes de que”, “sin que” and “a no ser que” always take the subjunctive.',
  Q3: 'A feeling, a judgement or a doubt about something: the verb after “que” takes the present subjunctive.',
  Q4: '“Cuando” about something that has not happened yet takes the present subjunctive, not the future.',
};

// Codes used for the "si" block at the end of a session.
export const SI_CODES = ['S1', 'R2', 'H1', 'H2'];

const id = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
const capital = s => s.replace(/^([¿¡]?)(\p{L})/u, (_, a, b) => a + b.toUpperCase());

export function parse(code, line) {
  const [es, en] = line.split('|');
  const [lead, body] = es.includes('»') ? es.split('»').map(s => s.trim()) : ['', es.trim()];
  const signal = [...body.matchAll(/\[(.+?)\]/g)].map(m => m[1]);
  const gaps = [];
  // parts: strings and gap numbers, in reading order. Signals stay marked with \u0001..\u0002.
  const parts = body.replace(/\[(.+?)\]/g, '\u0001$1\u0002').split(/(\{.+?\})/).filter(Boolean).map(x => {
    if (x[0] !== '{') return x;
    const [spec, who] = x.slice(1, -1).split(':');
    const [v, t, p] = spec.split('.');
    gaps.push({ v, t, p, who: who ?? PRONOUN[p] });
    return gaps.length - 1;
  });
  const full = capital(parts.map(x => typeof x === 'number' ? conj(gaps[x].v, gaps[x].t.split('/')[0], gaps[x].p) : x).join('').replace(/[\u0001\u0002]/g, ''));
  const opens = typeof parts[0] === 'number' || /^[¿¡]$/.test(parts[0]);
  return { id: id(es), code, lead, parts, gaps, signal, full, en, opens };
}

export const SENTENCES = Object.entries(RAW).flatMap(([code, text]) => text.trim().split('\n').map(l => parse(code, l)));

// Topics in the order they first appear; after that the weakest return first.
// `added` ones arrived later: they come next, however far the learner already is.
// Keep new ones at the end, because a topic’s tile drawing follows its position.
export const FOCUS = [
  { id: 'si2', group: 'unreal', title: 'Si tuviera, haría', codes: ['S1'],
    lead: 'For something that is not real now: si + imperfecto de subjuntivo, then the condicional. Either half can come first.',
    rows: [['Si tuviera tiempo, haría deporte.', 'If I had time, I would exercise.'], ['Viviríamos en el campo si pudiéramos.', 'We would live in the country if we could.']],
    trap: 'In these sentences the condicional never follows si. Not “si tendría”, but “si tuviera”.',
    forms: { t: ['isub', 'cond'], v: ['tener', 'hacer', 'poder', 'ser', 'estar', 'ir', 'decir', 'saber', 'venir', 'querer'] } },
  { id: 'perfpret', group: 'past', title: 'Hoy he ido, ayer fui', codes: ['F1', 'F2', 'P1'],
    lead: 'Time that is still open (hoy, esta semana, este año) takes he + participle. Closed time (ayer, el lunes, en 2019) takes the indefinido.',
    rows: [['Hoy he ido al médico.', 'Today is still open.'], ['Ayer fui al médico.', 'Yesterday is closed.'], ['Nunca he ido al médico.', 'Up to now, no date.']],
    trap: 'This is how Spain speaks. In most of Latin America you will also hear “hoy fui”.',
    forms: { t: ['perf', 'pret'], v: ['ir', 'hacer', 'ver', 'decir', 'tener', 'estar', 'venir', 'dar', 'poner', 'leer'] } },
  { id: 'isubstem', group: 'unreal', title: 'From hicieron to hiciera', codes: ['S2', 'S3', 'S4'],
    lead: 'Take the ellos form of the indefinido, drop -ron, add -ra. Every exception is already inside that form, so there is no new list to learn.',
    rows: [['hicieron, hiciera', 'hacer'], ['dijeron, dijera', 'decir'], ['fueron, fuera', 'ser and ir'], ['durmieron, durmiera', 'dormir']],
    trap: 'Nosotros always carries an accent: hiciéramos, dijéramos, fuéramos.',
    forms: { t: ['isub'], v: ['hacer', 'decir', 'ser', 'ir', 'tener', 'estar', 'poder', 'poner', 'querer', 'saber', 'venir', 'traer', 'dar', 'ver', 'conducir', 'andar', 'dormir', 'pedir', 'leer', 'haber'] } },
  { id: 'part', group: 'past', title: 'Hecho, dicho, visto', codes: ['F1', 'F2', 'L1'],
    lead: 'A dozen common participles break the -ado, -ido pattern. After haber they never change ending: he hecho, ha visto.',
    rows: [['hecho, dicho', 'hacer, decir'], ['visto, puesto', 'ver, poner'], ['vuelto, resuelto, muerto', 'volver, resolver, morir'], ['escrito, roto', 'escribir, romper'], ['abierto, descubierto', 'abrir, descubrir']],
    trap: 'Ido, sido and dado look strange but follow the rule: ir, ser, dar.',
    forms: { t: ['part', 'perf'], v: ['hacer', 'decir', 'ver', 'poner', 'volver', 'escribir', 'abrir', 'romper', 'morir', 'resolver', 'descubrir', 'devolver', 'imprimir', 'ir', 'leer', 'traer', 'oír'] } },
  { id: 'condir', group: 'unreal', title: 'Tendría, haría, diría', codes: ['C2', 'C3', 'S1'],
    lead: 'Twelve verbs change their stem, and the same stem serves the futuro and the condicional. The endings are always regular.',
    rows: [['tendr-, pondr-, vendr-, saldr-, valdr-', 'tener, poner, venir, salir, valer'], ['podr-, sabr-, habr-, cabr-, querr-', 'poder, saber, haber, caber, querer'], ['har-, dir-', 'hacer, decir']],
    trap: 'Compounds follow the base verb: mantener gives mantendría, proponer gives propondría.',
    forms: { t: ['cond', 'cond', 'fut'], v: ['tener', 'poner', 'venir', 'salir', 'valer', 'poder', 'saber', 'haber', 'caber', 'querer', 'hacer', 'decir', 'mantener', 'proponer'] } },
  { id: 'pretimpf', group: 'past', title: 'Fui or iba', codes: ['P2', 'I1', 'I2'],
    lead: 'The indefinido moves the story forward: it happened, done. The imperfecto shows what was already going on, or what used to happen.',
    rows: [['Fui al cine.', 'One evening, finished.'], ['Iba al cine los jueves.', 'A habit.'], ['Iba al cine cuando te vi.', 'In the middle of it.']],
    trap: 'Only three verbs are irregular in the imperfecto: ser (era), ir (iba), ver (veía).',
    forms: { t: ['impf', 'pret'], v: ['ir', 'ser', 'ver', 'tener', 'hacer', 'estar', 'decir', 'poder', 'saber', 'querer'] } },
  { id: 'never', group: 'unreal', title: 'Si tengo or si tuviera', codes: ['R2', 'S1'],
    lead: 'A real chance: si + presente, then futuro. Not real, or unlikely: si + imperfecto de subjuntivo, then condicional.',
    rows: [['Si tengo tiempo, iré.', 'Maybe I will have time.'], ['Si tuviera tiempo, iría.', 'I do not have time.']],
    trap: 'Keep each pair together. “Si tengo, iría” mixes the two.',
    forms: { t: ['pres', 'fut', 'isub', 'cond'], v: ['tener', 'poder', 'ir', 'venir', 'hacer', 'saber', 'querer', 'salir'] } },
  { id: 'strong', group: 'past', title: 'Tuve, hice, dije', codes: ['P1', 'P2'],
    lead: 'These verbs take a new stem and share one set of endings: -e, -iste, -o, -imos, -isteis, -ieron. No accents anywhere.',
    rows: [['tuv-, estuv-, anduv-, hub-', 'tener, estar, andar, haber'], ['pud-, pus-, sup-, cup-', 'poder, poner, saber, caber'], ['hic-, vin-, quis-', 'hacer, venir, querer'], ['dij-, traj-, conduj-', 'decir, traer, conducir']],
    trap: 'After j, ellos loses the i: dijeron, trajeron, condujeron. And hacer writes a z in él hizo.',
    forms: { t: ['pret'], v: ['tener', 'estar', 'andar', 'poder', 'poner', 'saber', 'caber', 'hacer', 'venir', 'querer', 'decir', 'traer', 'conducir', 'traducir', 'mantener', 'proponer'] } },
  { id: 'wish', group: 'unreal', title: 'Ojalá, como si, quería que', codes: ['S2', 'S3', 'S4'],
    lead: 'The -ra form also follows a wish, a comparison with something untrue, and a past request or feeling.',
    rows: [['Ojalá pudiera ir.', 'I wish I could go.'], ['Habla como si lo supiera todo.', 'He talks as if he knew everything.'], ['Quería que vinieras.', 'I wanted you to come.']],
    trap: 'First verb in the past or condicional, second verb in -ra: “me gustaría que vinieras”.',
    forms: { t: ['isub'], v: ['venir', 'saber', 'ser', 'estar', 'tener', 'poder', 'hacer', 'decir', 'traer', 'dar', 'oír', 'empezar', 'llegar', 'hablar', 'vivir'] } },
  { id: 'pressirr', group: 'present', title: 'Hago, puedo, pido', codes: ['R1'],
    lead: 'Two kinds of exception. Some verbs only change yo. Others change the stem in every person except nosotros and vosotros.',
    rows: [['hago, pongo, salgo, traigo', 'yo only'], ['conozco, conduzco, sé, doy', 'yo only'], ['quiero, queremos', 'e to ie'], ['puedo, podemos', 'o to ue'], ['pido, pedimos', 'e to i']],
    trap: 'Tener, venir and decir do both: tengo, tienes, tenemos.',
    forms: { t: ['pres'], v: ['hacer', 'poner', 'salir', 'traer', 'conocer', 'conducir', 'saber', 'caber', 'oír', 'tener', 'venir', 'decir', 'querer', 'poder', 'pedir', 'seguir', 'dormir', 'jugar', 'elegir', 'construir', 'volver', 'entender'] } },
  { id: 'fut', group: 'future', title: 'Haré, haría, hacía', codes: ['U1', 'U2', 'C3'],
    lead: 'Three forms that sound alike and sit in three different times.',
    rows: [['haré', 'I will do'], ['haría', 'I would do'], ['hacía', 'I was doing, I used to do']],
    trap: 'After a past verb the futuro turns into the condicional: “dice que vendrá”, “dijo que vendría”.',
    forms: { t: ['fut', 'cond', 'impf'], v: ['hacer', 'tener', 'decir', 'venir', 'poder', 'salir', 'poner', 'saber', 'querer', 'ir'] } },
  { id: 'stempret', group: 'past', title: 'Pidió, durmió, leyó', codes: ['P1', 'P2', 'S4'],
    lead: '-ir verbs with a stem change slip again in the indefinido, only for él and ellos: e to i, o to u. Leer, oír, caer, creer and construir take a y there.',
    rows: [['pedí, pidió, pidieron', 'pedir'], ['dormí, durmió, durmieron', 'dormir'], ['leí, leyó, leyeron', 'leer']],
    trap: 'The subjunctive inherits it in every person: pidiera, durmiera, leyera.',
    forms: { t: ['pret', 'isub'], p: ['3s', '3p', '3s', '3p', '1s', '2s'], v: ['pedir', 'seguir', 'servir', 'repetir', 'elegir', 'sentir', 'preferir', 'mentir', 'dormir', 'morir', 'conseguir', 'leer', 'oír', 'caer', 'creer', 'construir'] } },
  { id: 'si3', group: 'unreal', title: 'Si hubiera sabido', codes: ['H1', 'H2'],
    lead: 'For a past you can no longer change: si + hubiera + participle, then habría + participle. Hubiera is accepted in both halves.',
    rows: [['Si lo hubiera sabido, no habría venido.', 'If I had known, I would not have come.'], ['Si hubiera estudiado, ahora trabajaría aquí.', 'Past condition, result today.']],
    trap: 'The same irregular participles come back here: hubiera hecho, habría dicho, hubiera visto.',
    forms: { t: ['psub', 'condp'], v: ['hacer', 'decir', 'ver', 'ir', 'saber', 'venir', 'poner', 'volver', 'tener', 'escribir', 'salir', 'abrir'] } },
  { id: 'plup', group: 'past', title: 'Había salido', codes: ['L1'],
    lead: 'The past before the past: había + participle. Look for ya, antes, or a reason that came first.',
    rows: [['Cuando llegué, el tren ya había salido.', 'It left first, I arrived second.'], ['No tenía hambre porque había comido.', 'The meal came first.']],
    trap: 'Keep the two words together: “ya había salido”, “no me había dicho”.',
    forms: { t: ['plup'], v: ['salir', 'hacer', 'decir', 'ver', 'ir', 'escribir', 'volver', 'romper', 'abrir', 'empezar', 'perder', 'poner'] } },
  { id: 'spell', group: 'past', title: 'Busqué, llegué, empecé', codes: ['P1'],
    lead: 'To keep the same sound, yo changes spelling before é: c to qu, g to gu, z to c.',
    rows: [['busqué, buscó', 'buscar'], ['llegué, llegó', 'llegar'], ['empecé, empezó', 'empezar']],
    trap: 'The accent carries the meaning: hablo is “I speak”, habló is “he spoke”.',
    forms: { t: ['pret'], p: ['1s', '1s', '3s'], v: ['buscar', 'llegar', 'pagar', 'jugar', 'empezar', 'hablar', 'trabajar', 'comprar'] } },
  { id: 'para', added: true, group: 'unreal', title: 'Para que seas', codes: ['Q1', 'Q2', 'Q3', 'Q4'],
    lead: 'After para que, quiero que, espero que, es importante que, and cuando about the future, Spanish uses the present subjunctive.',
    rows: [['Te lo digo para que lo sepas.', 'I am telling you so that you know.'], ['Quiero que seas feliz.', 'I want you to be happy.'], ['Cuando llegues, llámame.', 'When you get there, call me.']],
    trap: 'Two different people: quiero que vengas. Only one person: the infinitive, quiero venir.',
    forms: { t: ['prsub'], v: ['hablar', 'comer', 'vivir', 'ser', 'estar', 'ir', 'tener', 'hacer', 'poder', 'venir', 'decir', 'saber'] } },
  { id: 'subirr', added: true, group: 'unreal', title: 'Sea, vaya, tenga', codes: ['Q1', 'Q3'],
    lead: 'Start from yo in the present, drop the -o and swap the endings: tengo gives tenga. A few verbs have to be learned by heart.',
    rows: [['sea, vaya, haya', 'ser, ir, haber'], ['sepa, dé, esté', 'saber, dar, estar'], ['tenga, haga, diga, ponga', 'tener, hacer, decir, poner'], ['pueda, podamos', 'poder'], ['busque, llegue, empiece', 'buscar, llegar, empezar']],
    trap: '-ar verbs take e (hable). -er and -ir verbs take a (coma, viva).',
    forms: { t: ['prsub'], v: ['ser', 'ir', 'haber', 'saber', 'dar', 'estar', 'tener', 'hacer', 'decir', 'poner', 'venir', 'salir', 'conocer', 'poder', 'querer', 'pedir', 'dormir', 'sentir', 'buscar', 'llegar', 'empezar', 'jugar', 'oír', 'ver'] } },
];

// One verb a day through every time, always the same person.
export const WARMUP_VERBS = ['hacer', 'ir', 'tener', 'decir', 'poder', 'venir', 'poner', 'saber', 'querer', 'estar', 'ser', 'salir', 'dar', 'ver', 'traer', 'dormir', 'pedir', 'volver', 'conducir', 'escribir', 'leer', 'oír', 'empezar', 'romper'];
export const WARMUP = [
  ['pres', 'Normalmente'], ['perf', 'Hoy'], ['pret', 'Ayer'], ['impf', 'Antes, siempre'],
  ['fut', 'Algún día'], ['cond', 'En tu lugar'], ['prsub', 'Es posible que'], ['isub', 'Ojalá ahora'],
];
