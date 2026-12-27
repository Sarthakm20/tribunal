"""Operator tooling: make the character voices (decision: owner approved the samples on Dec 27).

Writes, from the Kokoro v1.0 model files (kokoro-onnx release "model-files-v1.0"):
  public/voices/<key>.bin        each character's blended voice, for the browser (510 x 256 float32)
  public/audio/intro/NN-<key>.mp3 each intro line, read in its character's voice

Usage: python make_voices.py <kokoro-v1.0.onnx> <voices-v1.0.bin> <intro.json> <repo root>
intro.json is INTRO from src/lib/view/intro.ts as [{speaker, lines}], for example:
  node --experimental-strip-types -e "import('./src/lib/view/intro.ts').then(m=>console.log(JSON.stringify(m.INTRO)))"
Needs: kokoro-onnx, soundfile, numpy, and ffmpeg with the rubberband filter.
"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

model, voices, intro_path, root = sys.argv[1:5]
k = Kokoro(model, voices)

def blend(*pairs):
    return sum(w * k.get_voice_style(v) for v, w in pairs)

HALL = "aecho=0.8:0.75:55|110|190|290:0.32|0.22|0.14|0.08"
LOW = "lowshelf=g=5:f=140,equalizer=f=3200:t=q:w=1:g=-2,acompressor=threshold=0.12:ratio=3:attack=10:release=200"
CLEAR = "highpass=f=110,equalizer=f=4200:t=q:w=1:g=3,equalizer=f=250:t=q:w=1:g=-2,acompressor=threshold=0.15:ratio=2.5:attack=8:release=150"

# key: (blend, speed, pitch, formant, eq) -- the same settings as the approved samples.
CAST = {
    "herald": (blend(("bm_george", .6), ("am_onyx", .4)), 0.85, 0.86, "shifted", LOW),
    "jon-snow": (blend(("bm_lewis", .7), ("am_fenrir", .3)), 0.88, 0.87, "shifted", LOW),
    "tyrion-lannister": (blend(("bm_daniel", .6), ("bm_fable", .4)), 0.95, 0.90, "shifted", LOW),
    "grey-worm": (blend(("am_onyx", .7), ("am_michael", .3)), 0.82, 0.84, "shifted", LOW),
    "daenerys-targaryen": (blend(("bf_emma", .7), ("bf_isabella", .3)), 0.92, 1.02, "preserved", CLEAR),
    "judge-a": (blend(("am_michael", .5), ("bm_george", .5)), 0.84, 0.83, "shifted", LOW),
    "judge-b": (blend(("am_fenrir", .5), ("am_onyx", .5)), 0.82, 0.82, "shifted", LOW),
    "judge-c": (blend(("bf_isabella", .6), ("bf_alice", .4)), 0.90, 0.98, "preserved", CLEAR),
}

os.makedirs(f"{root}/public/voices", exist_ok=True)
os.makedirs(f"{root}/public/audio/intro", exist_ok=True)
for key, (style, *_rest) in CAST.items():
    np.asarray(style, dtype=np.float32).reshape(510, 256).tofile(f"{root}/public/voices/{key}.bin")
    print("voice", key)

intro = json.load(open(intro_path))
for i, entry in enumerate(intro):
    key = entry["speaker"]
    style, speed, pitch, formant, eq = CAST[key]
    audio, sr = k.create(" ".join(entry["lines"]), voice=style, speed=speed, lang="en-gb")
    raw = f"/tmp/intro-{i}.wav"
    sf.write(raw, audio, sr)
    af = f"rubberband=pitch={pitch}:formant={formant}:pitchq=quality,{eq},{HALL},loudnorm=I=-16:TP=-1.5"
    out = f"{root}/public/audio/intro/{i:02d}-{key}.mp3"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", af, "-ac", "1", "-ar", "44100",
                    "-c:a", "libmp3lame", "-q:a", "5", out], check=True)
    print("intro", out)
