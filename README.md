# andersbrovang.github.io

My CV, in Danish and English, with three areas to explore: finance, open-source intelligence, and "Follow the money", a money laundering simulation where the two meet.

https://andersbrovang.github.io/

Plain HTML, CSS and JavaScript. No framework and no build step. Made with Claude Code.

## Files

| To change | Edit |
|---|---|
| CV, projects, skills | `content.js` |
| Examples on the OSINT page | `osint-content.js` |
| Texts and assumptions in "Follow the money" | `fraud-content.js` |
| Colours and shared layout | `style.css` |
| The date in the footer | `LAST_UPDATED` in `site.js` |

After changing a CSS or JavaScript file, raise the `?v=` number in the HTML files, so browsers fetch the new one.

## Tests

Requires Node 20 or newer, and nothing to install.

```bash
node --test tests/*.test.js
```

The calculations copied from my Python projects are compared with results recorded from the originals. If `fraud-engine.js` changes, measure the rules again:

```bash
node tests/measure-fraud.js > fraud-rates.js
```
