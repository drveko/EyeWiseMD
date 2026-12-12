"""Generate local narrator audio and caption timing for the educational films."""
import argparse
import hashlib
import json
import re
import wave
from pathlib import Path

import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro

args = argparse.ArgumentParser()
args.add_argument("models", type=Path)
args.add_argument("ids", nargs="*")
options = args.parse_args()
base = options.models
cache = base / "audio"
cache.mkdir(exist_ok=True)
config = ort.SessionOptions()
config.intra_op_num_threads = 5
config.inter_op_num_threads = 1
session = ort.InferenceSession(str(base / "kokoro-v1.0.onnx"), config, providers=["CPUExecutionProvider"])
voice = Kokoro.from_session(session, str(base / "voices-v1.0.bin"))
rate = 24000
pronunciation = {"ptosis": "toe sis", "dermatochalasis": "dermato kuh lay sis", "Doctor V": "Doctor Vee", "DCR": "D C R",
                 "Mohs": "Moes", "chalazion": "kuh lay zee un", "prism": "prizm", "Ziplyft": "zip lift", "oculoplastic": "ock you loh plastic"}

def speech(phrase):
    for k, v in pronunciation.items():
        phrase = re.sub(r"\b" + k + r"\b", v, phrase, flags=re.I)
    key = hashlib.sha256(("af_heart-0.97/" + phrase).encode()).hexdigest()
    file = cache / (key + ".pcm")
    if not file.exists():
        samples, sr = voice.create(phrase, voice="af_heart", speed=0.97, lang="en-us")
        assert rate == sr
        pcm = (np.clip(samples, -1, 1)*32000).astype("<i2")
        file.write_bytes(pcm.tobytes())
    return file.read_bytes()

for film in json.loads(Path("content/films.json").read_text(encoding="utf-8-sig")):
    name = film["id"]
    if options.ids and name not in options.ids:
        continue
    timeline = []
    audio = bytearray()
    def time():
        return round(len(audio)/(rate*2),3)
    def pause(seconds):
        audio.extend(bytes(round(seconds*rate)*2))
    for title, subtitle, first, second in film["scenes"]:
        scene = dict(start=time(), cues=[])
        pause(.48)
        for sentence in (first, second):
            start = time()
            audio.extend(speech(sentence))
            scene["cues"].append([start, time(), sentence.replace("Doctor V", "Dr. V")])
            pause(.28)
        pause(.32)
        scene["end"] = time()
        timeline.append(scene)
    with wave.open(str(cache / (name+".wav")), "wb") as out:
        out.setparams((1, 2, rate, 0, "NONE", "uncompressed"))
        out.writeframes(audio)
    (cache / (name+".json")).write_text(json.dumps(timeline), encoding="utf-8")
    print(name, time(), flush=True)
