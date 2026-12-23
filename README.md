# Diez

Ten minutes of Spanish verbs a day. An installable web app: plain HTML, CSS and JavaScript, no accounts, works offline.

## A session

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
- `tile.js`, `app.js`, `style.css` are the screens
- `sw.js` keeps the app offline. Run `npm run stamp` after any change, or phones keep the old copy. A test fails if you forget.

## Check it

    npm test

Serve the folder with any static web server. Installing on a phone needs an https address.
