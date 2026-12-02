# Stand Archive

Illustrated encyclopedia of original Stands and the people behind them. No server: the site is static, and the archive itself is `site/data/` in this repository.

**Visitors** read the newest archive from GitHub. **The owner** presses Owner at the bottom of the page and signs in with a GitHub key (fine-grained token, this repository only, Contents: read and write). Adding, editing, deleting and uploading pictures then become commits here.

**Hosting:** GitHub Pages, https://lordzura.github.io/stand-archive/. `.github/workflows/pages.yml` publishes the `site` folder on every push. New Stands appear without waiting for it, because the page reads the newest archive straight from GitHub.

- `site/data/archive.json`, `site/data/art/`  every Stand, user and picture
- `src/`  the page: `art.js` drawn figures, `model.js` profile format, `store.js` GitHub reading and saving, `users.js` Stand Users, `app.js`, `stage.js` interaction, `fx.js` motion, `snd.js` sound, `style.css`; `phone.css` and `phone.js` are the phone layout, written for 700px and narrower; `build.py` (`phoneq`) also gives it to any screen up to 900px wide that is taller than 520px (a tablet held upright, a narrow window), never to a phone on its side; `menu.js`/`menu.css` the menu (every page, a finder) and the rail down a long profile; `polish.css` small fixes across both layouts
- `src/duel/`  the Stand Duel: a fight between two users and their Stands, explained in `DUEL.md`
- `src/frame.js` finds the head and body in every picture and frames it for each place (`PLACES`); `src/studio.js` is the owner's Framing page, saved as `look.frames`
- `src/live.js` living pictures, `src/demos.js` abilities to play with, `src/cards.js` trading cards, `src/pages.js` compare, relationships, requests, guide, `src/timeline.js` the timeline and records (with seasons), `src/post.js` how anything gets from a visitor to the archive, `src/secrets.js` secrets
- `src/story.js` the story's own little language (`SC` block commands, `SI` effects on words), its contents page and sending; `src/story-fx.js` the reader that plays it; `src/story-edit.js` the writing desk, its templates and the sampler; `src/story.css`. Published chapters are `site/data/story/<id>-<stamp>.json` (`{title, jp, by, mode, sounds, text}`); the contents are `story` in `archive.json` (parts, each with `chapters`). Drafts live in the writer's browser (`story-drafts`), where they read (`story-read`). Friends' chapters arrive sealed, as letters of kind `chapter`
- `tools/post.js`  run every hour by `.github/workflows/post.yml`: checks and counts fights (branch `records`: `record.json` with `seasons` by month, `fights-YYYY-MM.json`, `days.json`, `timeline.json` read from this repository's history), passes on sealed letters (branch `inbox`)
- `python3 build.py`  makes `site/index.html` from `src/`

Unofficial, non-commercial fan project. JoJo audio and music belong to their respective owners.
