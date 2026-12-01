# Stand Duel

Two Stand Users, each with their Stand behind them, fight on their own in a room full of things. The viewer picks the fighters and the place and watches. No server, no AI, no libraries.

`src/duel/`

| File | What it is |
|---|---|
| `sim.js` | The fight itself. Pure numbers: own random numbers, own sine, no page and no clock, so the same seed is the same fight everywhere. Anything that changes how a fight goes lives here, in `kits`, `users` or `places`. |
| `kits/<stand id>.js` | One Stand: its limits, abilities and instincts, then (after `/*SHOW*/`) how it looks. |
| `users/<user id>.js` | One user's instincts, and where the face is in the picture. |
| `places/<id>.js` | One place: what stands where, and what it does on its own. Its painting is in `draw.js` (`PLACE`). |
| `draw.js` | Cut pictures, things, fists, painted places. |
| `reel.js` | What is worth remembering afterwards (`best`), its pictures (`stills`) and clips (`clip`): the same seed is run again to that moment. |
| `file.js` | The fighter file on the challenge screen: every move in words (`MOVES`) and the numbers a fight uses, read from the fighter. |
| `fx.js`, `show.js`, `pick.js`, `duel-snd.js`, `duel.css` | Particles, the running fight, the challenge screen, sound, style. These only read the fight. |

`python3 build.py` puts it all in the page.

## A new Stand

Add `kits/<id>.js` with `DuelSim.kit(id, {...})`: `init`, `step` (count down, and `check()` every limit the profile states), `struck` (being hit), `release` (extra force for a blow), `after` (once everything has moved), `acts` (things it does over time), `rules` (if this, then that, with a weight). `fists: false` for a Stand that doesn't punch, which also takes its barrage away. Then `DuelLook[id]`: which way the picture faces, where the face is (`[x, y, size]` as parts of the visible cut picture), call-out names, fist colours, `hud` (220×56), `over`, `front`, `world`, `guard` (its guard shape, else plain slabs). A fist drawing goes in `FIST` in `draw.js`. Until a kit exists the Stand is sealed on the challenge screen.

The bottom 38% of the visible picture is cut; a kit can set its own `cut`. Pictures are only ever mirrored, never turned.

## A new user

Users come from the archive by themselves, replacing the stand-in. `users/<id>.js` adds instincts (`adapt`, `feint`, `maker`) and the face. The file name must match the user's id, which follows the name.

## Intent, grades, training

Every number comes from the grades in the archive through `grade()`; nothing about a particular Stand or user is written in. `melee()` is close-range worth (used by clashes, cover, turned fists and intent). `mood()` decides who closes in and who keeps away; a kit adds `temper` and `mood`, a user's quirk may add `mood`, `box`, `step`. `ownGuard` means a blocked blow is not weakened by the 35% rule, because the kit decides (CLAYMORE only takes less of what it stores). `kits/dummy.js` is the training dummy; a kit's `train` list gives it extra buttons. A Stand in separate pieces sets `parts` in its look and keeps `f.k.orbs` (see CROSSFADE).

## Creations and changed walls

EVOLUTION: one entry in `DEF` per creation (`c` near/far/set/wear, `bp` what the parts must be, `put` where it is left, `step`, `can`/`go`), its drawing in `proto`/`grown`/`placed`, its name in `N`, a `RECIPE` for training. CROSSFADE: `S.patch` holds stretches of wall, floor and ceiling whose properties were traded; `onPatch` in `sim.js` hurts whoever touches them, its own user too.

## Music

`Snd.scene(name)` in `src/snd.js` fades from one piece to another: `site`, `menu` (challenge screen and training), `fight`, `end`. The menu piece goes muffled during the opening, the fight piece starts on the gong, the record slows with the last blow. `TR` says which file and how early a piece starts over under itself.

## Links

`#duel/<stand>~<user>/<stand>~<user>/<place>/<seed>.<stamp>`. The stamp covers the rules number and both fighters' grades, so an old link says it is old instead of showing a different fight. Raise `RULES` in `sim.js` whenever a change would make fights go differently.
