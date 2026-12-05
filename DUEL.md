# Stand Duel

Stand Users, each with their Stand behind them, fight on their own in a room full of things: one against one, or several at once. The viewer picks the fighters and the place and watches. No server, no AI, no libraries.

`src/duel/`

| File | What it is |
|---|---|
| `sim.js` | The fight itself. Pure numbers: own random numbers, own sine, no page and no clock, so the same seed is the same fight everywhere. Anything that changes how a fight goes lives here, in `kits`, `users` or `places`. |
| `kits/<stand id>.js` | One Stand: its limits, abilities and instincts, then (after `/*SHOW*/`) how it looks. |
| `users/<user id>.js` | One user's instincts, and where the face is in the picture. |
| `places/<id>.js` | One place: what stands where, and what it does on its own. |
| `stages/<id>.js` | Its painting: `paint` once, `live` every frame behind the fight, `fore` in front. The first three are in `draw.js` (`PLACE`). |
| `scenes.js` | How the things of the newer places look (`PAINT`). |
| `world.js` | What each place's events look and sound like. |
| `modes.js` | The modes: pure rules on top of `sim.js`. |
| `match.js` | The modes on screen: who is in and out, cards, the bomb, room changes, the tournament. |
| `legends.js` | The originals, with what they can do and what they say: only in the Legends mode, never in `site/data`. Pictures in `site/legends/`. |
| `extra.js` | What is drawn on top: wounds (`worn`), scars on the room (`remember`), full-page pictures (`CUT`, `cutin`), what they say (`bubble`), abilities that meet (`meeting`, `counter`), erased time, presence (`aura`), the dark, the Arrow, Kira's theme, and the legends' events. |
| `road.js` | The Road: the map (`roadMap`), fights with a twist (`TWIST`), gifts and finds, events (`REV`), orders (`ORD`, kept in `cfg.extra.orders` so a fight replays exactly), and the drawings of the Unfiled (`BEASTS`). Its rules are the `road` mode in `modes.js`. |
| `tools.js` | Settings, loop, the legends' book, video of a moment, manga page. |
| `draw.js` | Cut pictures, things, fists, painted places. |
| `reel.js` | What is worth remembering afterwards (`best`), its pictures (`stills`) and clips (`clip`): the same seed is run again to that moment. |
| `file.js` | The fighter file on the challenge screen: every move in words (`MOVES`) and the numbers a fight uses, read from the fighter. |
| `fx.js`, `show.js`, `pick.js`, `duel-snd.js`, `duel.css` | Particles, the running fight, the challenge screen, sound, style. These only read the fight. |

`python3 build.py` puts it all in the page.

## A new Stand

Add `kits/<id>.js` with `DuelSim.kit(id, {...})`: `init`, `step` (count down, and `check()` every limit the profile states), `struck` (being hit), `release` (extra force for a blow), `after` (once everything has moved), `acts` (things it does over time), `rules` (if this, then that, with a weight). `fists: false` for a Stand that doesn't punch, which also takes its barrage away. Then `DuelLook[id]`: which way the picture faces, where the face is (`[x, y, size]` as parts of the visible cut picture), call-out names, fist colours, `hud` (220×56), `over`, `front`, `world`, `guard` (its guard shape, else plain slabs). A fist drawing goes in `FIST` in `draw.js`. Until a kit exists the Stand is sealed on the challenge screen.

The bottom 38% of the visible picture is cut; a kit can set its own `cut`. Pictures are only ever mirrored, never turned.

## A new place

Add `places/<id>.js` (`setup`, `step`, anything it needs in `S.pd`) and `stages/<id>.js`; new things go in `T` (`sim.js`), `PAINT`/`EXT` (`scenes.js`) and `WORDS` (`show.js`). It then appears on the page of places by itself. A place may use gravity (`S.gx/gy` for things, `S.ux/uy` for users), `S.slick`, `S.belt`, `S.water`, `S.clouds`, `D.layPatch`, things with `kick` (bumpers) and fixed things that turn (`w`). `D.warn(S,x0,y0,x1,y1,t)` marks somewhere dangerous: sharp users get out. Read last step's events from `S.old` (this step's are not complete yet).

## Own ground

A place with `home: '<stand id>'` belongs to that Stand: built for the way it fights, with `why` saying so in a line. Home places are never drawn at random (`D.open()` leaves them out, `D.homes()` lists them); they are picked by hand under *Somebody's own ground*, from **Fight here** on the profile, or met on the Road when a rival is at home. Keep the advantage small and give it to the way the Stand works, never to its numbers (CLAYMORE: an empty ring, half the room, `S.l0`; the rest in `places/`). **Every new Stand gets one with its kit.**

## A new mode

`D.mode(id, {start, step, down, late, hit, mood})`. `down` is asked before a fighter is beaten and returns true if that is not the end (a relay). `D.enter` brings somebody in, `D.move` changes the room at once, `D.through` goes through a wall into the next one (the room behind is kept as it was; `f.pass` while they are on their way; the view follows with `g.pan`), `S.lull` is a pause nobody can be hurt in, `S.stop` is stopped time (`kit.still` while it lasts, `kit.resume` when it ends). Add its card to `MODES` in `match.js` and its events to `MATCH`. Links: `#duel/@<mode>/<a~u,a~u>/<b~u>/<place>/<seed>.<stamp>`.

## A new legend

One entry in `legends.js` (grades as printed in the story), a kit, a user file, two pictures in `site/legends/`. `kit.brink` is asked at 10% health. `vox` in its look says which clip belongs to what (`site/sounds`), recordings from the anime only.

A legend that can move in stopped time gives `wakes`, `limit` and `land` (see `_time.js`); while `S.stop.both` is true both of them fight in there and nothing else moves. Time that is taken away: `f.void` (the fighter is untouchable and steps through `kit.voided`), everybody else faces `D.phantom`, and `S.erase` says how long; short ones are skipped on screen (`skipped` in `extra.js`).

## More than two

`S.F` holds everybody at a fixed index (`f.i`), `S.U` whoever is still in, `f.side` is 0 or 1, `f.o` who they are facing (`face` picks again when they are free). `S.over.win` is a side. Loops over fighters in kits, places and modes use `S.U`; per-fighter arrays have eight places (`D.HT()`). A mode with `on` puts several on the floor (`squad` in `modes.js`): `more` says the fight is not over yet, `fallen` queues the next one, `D.join` brings them in. Friends cannot hurt each other. On screen `g.N`, `g.sides`, `g.L2` (first index of each side), `lead(g, side)`, `many(g)`.

## A tenth left

`corner` in `sim.js`: ten seconds of `CORNER[style]`, chosen by the user (`corner` in the archive), their file, or their grades. Each costs about what it gives.

## Requiem

`REQ` in `modes.js`, one entry per Stand id (`struck`, `hit`, `step`, `start`), `any` for the rest; `REQSAY` in `extra.js` for the words.

## Creatures

`kits/zz-unfiled.js`, kits with `beast: true`. Only on the Road.

## A new user

Users come from the archive by themselves, replacing the stand-in. `users/<id>.js` adds instincts (`adapt`, `feint`, `maker`) and the face. The file name must match the user's id, which follows the name.

## Intent, grades, training

Every number comes from the grades in the archive through `grade()`; nothing about a particular Stand or user is written in. `melee()` is close-range worth (used by clashes, cover, turned fists and intent). `mood()` decides who closes in and who keeps away; a kit adds `temper` and `mood`, a user's quirk may add `mood`, `box`, `step`. `ownGuard` means a blocked blow is not weakened by the 35% rule, because the kit decides (CLAYMORE only takes less of what it stores). `kits/dummy.js` is the training dummy; a kit's `train` list gives it extra buttons. A Stand in separate pieces sets `parts` in its look and keeps `f.k.orbs` (see CROSSFADE).

## Creations and changed walls

Every creation can be broken: `dent` (and `target`, where it is), `THORN` says how sharp each is to the hand that strikes it. `leave` lets go of everything when its user goes or the room changes.

EVOLUTION: one entry in `DEF` per creation (`c` near/far/set/wear, `bp` what the parts must be, `put` where it is left, `step`, `can`/`go`), its drawing in `proto`/`grown`/`placed`, its name in `N`, a `RECIPE` for training. CROSSFADE: `S.patch` holds stretches of wall, floor and ceiling whose properties were traded; `onPatch` in `sim.js` hurts whoever touches them, its own user too.

## Music

`Snd.scene(name)` in `src/snd.js` fades from one piece to another: `site`, `menu` (challenge screen and training), `fight`, `end`. The menu piece goes muffled during the opening, the fight piece starts on the gong, the record slows with the last blow. `TR` says which file and how early a piece starts over under itself.

## Records

`src/post.js` sends what a fair duel was (who, where, seed) to a public line (ntfy.sh); `tools/post.js`, run hourly by `.github/workflows/post.yml`, fights it again with today's grades, counts it, and writes `record.json` to the branch `records`. It also fights every pair once an hour. Each month is a season (`record.json` `seasons`), and the champion of each finished month stays in the hall. Letters from the assessment arrive the same way, sealed with the key in `site/data/mailbox.json`, and go to the branch `inbox`.

## The Road's levels

`RLV` in `road.js`: each finished road opens the next (`ROAD.best().lv`). A level raises `cfg.hard`, sends rivals home (`roadPlace`), and from level 8 brings a second boss.

## Playing it yourself
`pilot.js` lets a person steer a fighter (`cfg.ctl` lists them). Hands go on a tape, `cfg.tape[i][t] = {mx,my,ax,ay,b,sel}` (rounded), read once per step, so a played fight replays exactly like any other. A human fighter's acts use the same names as the AI's (punch, barrage, guard, throw, clash) so the AI reads them as usual. Every hook in `sim.js` is behind `f.ctl`, `S.ctl` or `PILOT`: AI fights never change (check with `.work/duel/hs.js`).
Each Stand's own controls are `pilots/<id>.js` (keys, slot bar, wheels, guides). Legends, the dummy, creatures and mode-only fighters are not playable (`canPlay`). Screen side: `pad.js` (keys, mouse, phone thumbs, guides), `play.css`. Practice: `#duel/play/<me>/<foe>/<place>/<seed>`. Played fights never go into Records.

## Online
Two screens, one fight: both run the same seed, only hands travel (`online.js`), through one Durable Object per room code (`server/room.js`, `/api/room/ABCD`). Each screen guesses the other's hands and goes back when they turn out different (`net.js`: `DuelNet.copy`, `DuelNet.sum`). Anything that changes during a fight must live in the fight state (no closures over fight objects kept in it; random numbers only from `S.rand`), or the two screens drift apart. `DUEL_V` (made by build.py from the fight code) must match for two people to share a room. Results go only to the per-Stand board (`/api/board`, table `pvp`).

## Links

`#duel/<stand>~<user>/<stand>~<user>/<place>/<seed>.<stamp>`. The stamp covers the rules number and both fighters' grades, so an old link says it is old instead of showing a different fight. Raise `RULES` in `sim.js` whenever a change would make fights go differently.
