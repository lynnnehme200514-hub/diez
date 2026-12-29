# Diez

A small Spanish library for the phone. The books on the shelf open: vocabulary, writing, grammar, a game, progress. The open diary starts ten minutes of verbs. An installable web app: plain HTML, CSS and JavaScript, no accounts, works offline.

## The daily ten minutes

| Minutes | Block |
| --- | --- |
| 0 to 2 | One verb in seven tenses, same person |
| 2 to 3:30 | Items due from earlier days |
| 3:30 to 6:30 | Topic of the day: one rule and its exceptions |
| 6:30 to 8:30 | Mixed sentences, the tense changes every time |
| 8:30 to 10 | *Si* sentences |

Missed items return a few questions later and again the next day. Right answers return after 1, 3, 7, 15, 30 and 60 days.

## Files

- `engine.js` builds and grades every verb form
- `data.js` holds the sentences and the seventeen topics
- `lessons.js` holds the lessons; their verb forms come from `engine.js`
- `session.js` plans each session and stores progress
- `explain.js` writes the explanation after a mistake
- `library.js`, `library.css` are the shelf and the books that open
- `vocab.js` holds the words, `vocabulary.js` decides what is asked and when, `vocabview.js` shows it
- `game.js` holds the rules of the game, `gameview.js` and `game.css` draw it, `zzfx.js` makes its sounds
- `escritura/` is the writing book: theme cards, corrections, error cards. `puente.js` reads a correction pasted from a chat with Claude
- `backup.js` copies and restores everything the library keeps
- `tile.js`, `app.js`, `style.css` are the other screens
- `sw.js` keeps the app offline. Run `npm run stamp` after any change, or phones keep the old copy. A test fails if you forget.

## Check it

    npm test

Serve the folder with any static web server. Installing on a phone needs an https address.

## Credits

- Fonts, all under the SIL Open Font License 1.1 (https://openfontlicense.org): Young Serif by Bastien Sozeau, Alfa Slab One by JM Solé, Figtree by Erik Kennedy
- Sounds made with ZzFX by Frank Force, MIT License
- Pictures generated with Higgsfield
