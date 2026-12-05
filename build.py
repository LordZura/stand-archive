#!/usr/bin/env python3
"""Build site/index.html from src/. The Stands and users themselves live in site/data and are never touched here."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent
read = lambda p: (R / p).read_text(encoding="utf-8")

def duel():
    """The fight: its core, one file per Stand, user and place, then everything that draws and sounds it."""
    d, o = R / "src/duel", [read("src/duel/sim.js")]
    for k in ("kits", "users", "places"):
        o += [f.read_text(encoding="utf-8") for f in sorted((d / k).glob("*.js"))]
    o += [read("src/duel/modes.js"), read("src/duel/pilot.js")] + [f.read_text(encoding="utf-8") for f in sorted((d / "pilots").glob("*.js"))] + [read("src/duel/net.js")]
    # both screens of an online fight must run the very same fight code: this names it
    o += ["const DUEL_V='%s';" % __import__("hashlib").sha1("".join(o).encode()).hexdigest()[:12]]
    o += [read("src/duel/" + f) for f in ("draw.js", "scenes.js")]
    o += [f.read_text(encoding="utf-8") for f in sorted((d / "stages").glob("*.js"))]
    o += [read("src/duel/" + f) for f in ("fx.js", "duel-snd.js")]
    return "".join(o) + read("src/duel/show.js").replace("/*LEGENDS*/", read("src/duel/legends.js")).replace("/*PICK*/", read("src/duel/pick.js") + read("src/duel/road.js") + read("src/duel/tools.js") + read("src/duel/file.js")).replace("/*REEL*/", read("src/duel/reel.js")).replace("/*WORLD*/", read("src/duel/world.js")).replace("/*MATCH*/", read("src/duel/match.js")).replace("/*EXTRA*/", read("src/duel/extra.js") + read("src/duel/announce.js") + read("src/duel/royale.js") + read("src/duel/pad.js") + read("src/duel/online.js"))

import re
PH_WIDE = "(min-width:701px) and (max-width:900px) and (min-height:521px)"
def phoneq(css):
    """The phone layout is written for (max-width:700px). It also serves tall narrow screens up to 900px (a tablet held upright,
    a narrow window), but never a phone on its side, which keeps the wide layout. Every media query is widened to match."""
    def one(m):
        out = []
        for q in (x.strip() for x in m.group(1).split(",")):
            if "(max-width:700px)" in q: out += [q, q.replace("(max-width:700px)", PH_WIDE)]
            elif "(min-width:701px)" in q: out += [q.replace("(min-width:701px)", "(min-width:901px)"), q.replace("(min-width:701px)", "(min-width:701px) and (max-height:520px)")]
            else: out.append(q)
        return "@media " + ",".join(out) + "{"
    return re.sub(r"@media ([^{]+)\{", one, css)

data = json.dumps(json.loads(read("site/data/archive.json")), ensure_ascii=False).replace("<", "\\u003c").replace("\u2028", "").replace("\u2029", "")
FONTS = ("https://fonts.googleapis.com/css2?family=Alegreya+Sans:wght@500;700;800&family=Bodoni+Moda:ital,opsz,wght@0,6..96,500..900;1,6..96,500..900"
         "&family=Dela+Gothic+One&family=Grenze+Gotisch:wght@600..900&family=League+Gothic&family=Limelight&family=New+Rocker&family=Rubik+Glitch"
         "&family=Saira+Stencil+One&family=Shrikhand&display=swap")
CSS = phoneq("".join(read(f) for f in ("src/style.css", "src/phone.css", "src/duel/duel.css", "src/duel/modes.css", "src/duel/more.css", "src/duel/play.css", "src/duel/online.css", "src/more.css", "src/frame.css", "src/story.css", "src/menu.css", "src/polish.css")))
body = f"""<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{FONTS}">
<style>
{CSS}</style>
<div id="bgs" aria-hidden="true"><canvas></canvas><canvas></canvas></div>
<div id="app"></div><div id="boot" aria-hidden="true"><svg viewBox="0 0 100 94"><path d="M50 0L61 36L98 35L68 57L79 93L50 71L21 93L32 57L2 35L39 36Z" fill="#ff2e88" stroke="#120a18" stroke-width="3"/></svg></div>
{read('src/parts.html')}<div id="toast" role="status"></div>
<script>{read('src/carry.js')}</script>
<script>window.SHIPPED={data};</script>
<script>
{read('src/art.js')}{read('src/model.js')}{read('src/frame.js').replace('/*RUN*/','')}{read('src/fx.js')}{read('src/snd.js')}{read('src/app.js').replace('//STORE//', read('src/store.js')).replace('//USERS//', read('src/users.js')).replace('//STAGE//', read('src/stage.js')).replace('//PHONE//', read('src/phone.js')).replace('//DUEL//', duel()).replace('//MORE//', ''.join(read('src/'+f) for f in ('live.js', 'demos.js', 'cards.js', 'pages.js', 'timeline.js', 'studio.js', 'story.js', 'story-fx.js', 'story-edit.js', 'menu.js', 'post.js', 'secrets.js', 'sense.js')))}</script>
"""
head = ('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
        '<title>Stand Archive</title><meta name="description" content="An illustrated record of original Stands and the people behind them."><meta name="theme-color" content="#120a18">'
        '<meta property="og:type" content="website"><meta property="og:site_name" content="Stand Archive"><meta property="og:title" content="Stand Archive"><meta property="og:description" content="Original Stands and the people behind them, and a place where they fight."><meta property="og:url" content="https://lordzura.github.io/stand-archive/"><meta property="og:image" content="https://lordzura.github.io/stand-archive/cover.jpg?v=2"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">'
        '<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 100 100%27%3E%3Cpath d=%27M50 2L64 36L98 38L70 60L80 96L50 76L20 96L30 60L2 38L36 36Z%27 fill=%27%23ff2e88%27/%3E%3C/svg%3E">'
        '<style>body{margin:0}[hidden]{display:none!important}</style></head><body>\n')
(R / "site/index.html").write_text(head + body + "</body></html>\n", encoding="utf-8")
print(f"built site/index.html, {len(body)//1024} KB")
