# Stand Archive

Illustrated encyclopedia of original Stands and the people behind them. No server: the site is static, and the archive itself is `site/data/` in this repository.

**Visitors** read the newest archive from GitHub. **The owner** presses Owner at the bottom of the page and signs in with a GitHub key (fine-grained token, this repository only, Contents: read and write). Adding, editing, deleting and uploading pictures then become commits here.

**Hosting:** GitHub Pages, https://lordzura.github.io/stand-archive/. `.github/workflows/pages.yml` publishes the `site` folder on every push. New Stands appear without waiting for it, because the page reads the newest archive straight from GitHub.

- `site/data/archive.json`, `site/data/art/`  every Stand, user and picture
- `src/`  the page: `art.js` drawn figures, `model.js` profile format, `store.js` GitHub reading and saving, `users.js` Stand Users, `app.js`, `stage.js` interaction, `fx.js` motion, `snd.js` sound, `style.css`; `phone.css` and `phone.js` are the phone layout, used at 700px and narrower
- `src/duel/`  the Stand Duel: a fight between two users and their Stands, explained in `DUEL.md`
- `python3 build.py`  makes `site/index.html` from `src/`

Unofficial, non-commercial fan project. JoJo audio and music belong to their respective owners.
