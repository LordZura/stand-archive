#!/usr/bin/env python3
"""The duel announcer's voice: every line he can say, recorded once with a free speech model (Kokoro, Apache-2.0),
then given an arena sound with ffmpeg. Run it again whenever a Stand is added, so he can call its name.

  setup, once:   python3 -m venv .work/tts && .work/tts/bin/pip install kokoro-onnx soundfile
                 model files from github.com/thewh1teagle/kokoro-onnx/releases (model-files-v1.0) into .work/tts/model
  record:        .work/tts/bin/python tools/announcer.py [--voice am_michael:.6,am_fenrir:.4] [--only key]
  try voices:    .work/tts/bin/python tools/announcer.py --try   (a few lines in several voices, into .work/tts/try)

Writes site/sounds/ann/<key>.mp3 and site/sounds/ann/index.json (which lines exist, and whose names he knows)."""
import argparse, json, os, re, subprocess, sys, tempfile
from pathlib import Path

R = Path(__file__).resolve().parent.parent
OUT = R / 'site/sounds/ann'
MODEL = R / '.work/tts/model'

# what he can say, by moment; several takes of each so it does not repeat itself
LINES = {
    'fight': ['Fight!', 'Let it begin!'],
    'vs': ['Versus!'],
    'first': ['First blood!', 'First hit!'],
    'big': ['What a hit!', 'Devastating!', 'That one hurt!', 'Massive damage!'],
    'combo': ['Combo!', 'Relentless!', 'No escape!', 'Keep it coming!'],
    'clash': ['Clash!', 'Fists collide!'],
    'dodge': ['What a dodge!', 'Close call!', 'Too slow!'],
    'ropes': ['On the ropes!', 'One more hit!', 'Do or die!'],
    'comeback': ['What a comeback!', 'The tables have turned!', 'Back from the brink!'],
    'awaken': ['Awakening!', 'A new power awakens!'],
    'requiem': ['Requiem!'],
    'stop': ['Time has stopped!'],
    'resume': ['And time flows again!'],
    'barrage': ['Barrage!', 'Here it comes!'],
    'streak': ['Unstoppable!', "Can't be touched!"],
    'ko': ['Knockout!'],
    'double': ['Double knockout!'],
    'perfect': ['Perfect!'],
    'close': ['By a hair!', 'That was close!'],
    'time': ["Time's up!"],
    'winner': ['Winner!'],
    'royale': ['Battle royale! Last one standing wins!'],
    'out': ['Eliminated!', 'Out of the fight!', "And they're gone!"],
    'final': ['Final two!', 'It comes down to this!'],
    'zone': ['The arena is closing in!'],
}


def stands():
    """every Stand he should know by name: the archive's own and the legends"""
    d = json.loads((R / 'site/data/archive.json').read_text())
    out = {s['id']: s['name'] for s in d['stands'] if s.get('name')}
    for i, n in re.findall(r"id:'([a-z0-9-]+)',name:'([^']+)'", (R / 'src/duel/legends.js').read_text()):
        out[i] = n
    return out


def said(name):
    """CAPITALS would be spelled out letter by letter; say it as a word"""
    return ' '.join(w.capitalize() if w.isupper() else w for w in name.split())


def voice_of(k, spec):
    parts = [p.split(':') for p in spec.split(',')]
    if len(parts) == 1:
        return parts[0][0]
    import numpy as np
    v = sum(k.get_voice_style(n) * float(w) for n, w in parts)
    return v.astype(np.float32)


ARENA = ('silenceremove=start_periods=1:start_threshold=-48dB,highpass=f=85,'
         'acompressor=threshold=-20dB:ratio=4:attack=4:release=80:makeup=2,'
         'aecho=0.85:0.55:48|96:0.16|0.08,apad=pad_dur=0.2,loudnorm=I=-15:TP=-1.5:LRA=6')


def record(k, voice, text, dest, speed):
    import soundfile as sf
    samples, sr = k.create(text, voice=voice, speed=speed, lang='en-us')
    with tempfile.NamedTemporaryFile(suffix='.wav', dir=R / '.work') as w:
        sf.write(w.name, samples, sr)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w.name, '-af', ARENA, '-ac', '1', '-ar', '24000',
                        '-c:a', 'libmp3lame', '-b:a', '56k', str(dest)], check=True)
    return len(samples) / sr


def main():
    a = argparse.ArgumentParser()
    a.add_argument('--voice', default='am_michael:.6,am_fenrir:.4')
    a.add_argument('--speed', type=float, default=1.06)
    a.add_argument('--only', default='')
    a.add_argument('--try', dest='trial', action='store_true')
    o = a.parse_args()
    from kokoro_onnx import Kokoro
    k = Kokoro(str(MODEL / 'kokoro-v1.0.int8.onnx'), str(MODEL / 'voices-v1.0.bin'))
    if o.trial:
        d = R / '.work/tts/try'
        d.mkdir(parents=True, exist_ok=True)
        for v in ['am_michael:.6,am_fenrir:.4', 'am_michael', 'am_fenrir', 'am_puck', 'am_onyx', 'bm_george', 'bm_fable']:
            record(k, voice_of(k, v), 'Parallax wins! What a comeback!', d / (re.sub(r'[^a-z_]+', '-', v) + '.mp3'), o.speed)
        print('listen in', d)
        return
    OUT.mkdir(parents=True, exist_ok=True)
    voice = voice_of(k, o.voice)
    idx = {'voice': o.voice, 'lines': {}, 'names': []}
    for key, takes in LINES.items():
        idx['lines'][key] = takes
        for n, text in enumerate(takes):
            if o.only and o.only != key:
                continue
            record(k, voice, text, OUT / f'{key}{n}.mp3', o.speed)
    for sid, name in stands().items():
        idx['names'].append(sid)
        if o.only and o.only != sid:
            continue
        record(k, voice, said(name) + '!', OUT / f'n-{sid}.mp3', o.speed)
        record(k, voice, said(name) + ' wins!', OUT / f'w-{sid}.mp3', o.speed)
    (OUT / 'index.json').write_text(json.dumps(idx))
    print('recorded', sum(idx['lines'].values()), 'lines and', len(idx['names']), 'names into', OUT)


if __name__ == '__main__':
    main()
