"""Makes the sound of each letter (mmmm, ssss, a short k) out of any text-to-speech voice. See README.md.

  python letter_sounds.py lines                     what to have the voice say, and how to name the files
  python letter_sounds.py piper takes/thorsten      has a free voice say it (Piper, German, runs on any CPU)
  python letter_sounds.py cut takes/pipi out/pipi   finds each sound in the takes, cuts and stretches it
  python letter_sounds.py check out/pipi takes/pipi does each one sound like its letter? writes check.png and listen.html
"""
import glob
import json
import os
import re
import sys
import warnings

import numpy as np
import soundfile as sf
from scipy.signal import butter, resample_poly, sosfiltfilt

warnings.filterwarnings("ignore")
SR = 24000
HERE = os.path.dirname(os.path.abspath(__file__))
RECIPES = {k: v for k, v in json.load(open(os.path.join(HERE, "recipes.json"), encoding="utf-8")).items() if k != "_"}
MODEL = "facebook/wav2vec2-lv-60-espeak-cv-ft"


def slug(text):
    for a, b in (("ä", "ae"), ("ö", "oe"), ("ü", "ue"), ("ß", "ss")):
        text = text.lower().replace(a, b)
    return re.sub(r"[^a-z]", "", text)


def texts():
    return list(dict.fromkeys(t for r in RECIPES.values() for t in r["say"]))


# ---- the recogniser: which sound is where


class Ear:
    """A phoneme recogniser (wav2vec 2.0, trained on many languages): for every 20 ms, how likely each sound is."""

    def __init__(self):
        import torch
        from huggingface_hub import hf_hub_download
        from transformers import AutoModelForCTC
        from transformers.utils import logging

        logging.set_verbosity_error()
        self.torch = torch
        self.vocab = json.load(open(hf_hub_download(MODEL, "vocab.json"), encoding="utf-8"))
        self.names = {v: k for k, v in self.vocab.items()}
        self.model = AutoModelForCTC.from_pretrained(MODEL).eval()
        self.heard = {}  # by length and sum: every take is listened to once, however many letters it serves

    def frames(self, a):
        key = (len(a), float(np.abs(a).sum()))
        if key in self.heard:
            return self.heard[key]
        x = np.r_[np.zeros(SR // 5), a, np.zeros(SR // 5)]  # it needs a little silence around
        x = resample_poly(x, 2, 3).astype(np.float32)
        x = (x - x.mean()) / (x.std() + 1e-7)
        with self.torch.no_grad():
            self.heard[key] = self.torch.softmax(self.model(self.torch.tensor(x)[None]).logits[0], -1).numpy()[10:]
        return self.heard[key]

    def score(self, p, ipa):
        return p[:, [self.vocab[i] for i in ipa if i in self.vocab]].sum(1)


# ---- small tools


def load(path):
    a, rate = sf.read(path)
    a = a.mean(1) if a.ndim > 1 else a
    if rate != SR:
        g = np.gcd(rate, SR)
        a = resample_poly(a, SR // g, rate // g)
    return a.astype(np.float64)


def fade(a, attack, release):
    a = a.copy()
    n, m = max(1, min(int(attack * SR), len(a) // 2)), max(1, min(int(release * SR), len(a) // 2))
    a[:n] *= 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, n))
    a[-m:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, m))
    return a


def level(a, rms):
    loud = np.abs(a) > 0.03 * np.abs(a).max()
    return np.tanh(a * rms / np.sqrt((a[loud] ** 2).mean()) * 1.05) * 0.95


def trim(a, threshold=0.012):
    loud = np.flatnonzero(np.abs(a) > threshold * np.abs(a).max())
    return a[loud[0] : loud[-1] + 1]


def band(a, low, high):
    return sosfiltfilt(butter(3, [low, high], "bp", fs=SR, output="sos"), a)


def energy(a, size=120):
    return np.array([np.sqrt((a[i : i + size] ** 2).mean()) for i in range(0, max(1, len(a) - size), size // 2)])


def bands(a):
    """How the sound is coloured, every 5 ms: 36 bands from 100 Hz to 10 kHz, loudness taken out."""
    size, hop = 720, 120
    a = np.r_[np.zeros(size // 2), a, np.zeros(size // 2)]
    f = np.fft.rfftfreq(size, 1 / SR)
    edges = np.geomspace(100, 10000, 38)
    w = np.array([np.clip(np.minimum((f - lo) / (mid - lo), (hi - f) / (hi - mid)), 0, None) + 1e-9 for lo, mid, hi in zip(edges, edges[1:], edges[2:])])
    s = np.array([np.log(w @ (np.abs(np.fft.rfft(a[i : i + size] * np.hanning(size))) ** 2) + 1e-9) for i in range(0, len(a) - size, hop)])
    s = np.apply_along_axis(lambda c: np.convolve(c, np.ones(3) / 3, "same"), 1, s)
    return s - s.mean(1, keepdims=True)


# ---- finding a sound in a word


def steady(a, t, before=-1, after=99):
    """The stretch around time t (seconds) where the colour of the sound doesn't change: (start, end) in seconds. It stays
    between the sounds before and after."""
    c = bands(a)
    here = [i for i in range(int(max(t - 0.05, before + 0.02) / 0.005), int(min(t + 0.09, after - 0.015) / 0.005) + 1) if 4 <= i < len(c) - 4]
    if not here:
        return None
    flux = lambda i: np.sqrt(((c[i - 4 : i + 5] - c[i - 4 : i + 5].mean(0)) ** 2).mean())
    mid = min(here, key=flux)
    ref = c[mid - 3 : mid + 4].mean(0)
    d = np.sqrt(((c - ref) ** 2).mean(1))
    near = d[max(0, mid - 40) : mid + 41]
    limit = d[mid] + 0.42 * (np.percentile(near, 92) - d[mid])  # the neighbours tell how far away "another sound" is
    lo = hi = mid
    while lo > 0 and d[lo - 1] < limit:
        lo -= 1
    while hi < len(d) - 1 and d[hi + 1] < limit:
        hi += 1
    return max(lo * 0.005, before), min(hi * 0.005, after)


def find(ear, a, recipe):
    p = ear.frames(a)
    q = ear.score(p, recipe["ipa"])
    i = int(q.argmax())
    # the recogniser marks each sound with a peak or two: the nearest peaks of other sounds are its limits
    mine = {ear.vocab[x] for x in recipe["ipa"] if x in ear.vocab}
    others = [j for j, k in enumerate(p.argmax(1)) if not ear.names[k].startswith("<") and k not in mine]
    before, after = [j for j in others if j < i], [j for j in others if j > i]
    return float(q[i]), i * 0.02, before[-1] * 0.02 if before else -1, after[0] * 0.02 if after else 99


# ---- turning it into a letter's sound


def hold(a, seconds):
    """Voiced sounds: taken apart by the WORLD vocoder, then walked slowly back and forth, so nothing loops audibly."""
    import pyworld as pw

    a = np.ascontiguousarray(a)
    f0, t = pw.harvest(a, SR, f0_floor=70, f0_ceil=480)
    sp, ap = pw.cheaptrick(a, f0, t, SR), pw.d4c(a, f0, t, SR)
    m, n = len(t), int(seconds / 0.005)
    pos = (m - 1) * (0.5 - 0.5 * np.cos(np.linspace(0, np.pi * (1 if seconds < 0.6 else 3), n)))
    i = np.floor(pos).astype(int)
    j = np.minimum(i + 1, m - 1)
    z = (pos - i)[:, None]
    log = np.log(sp)
    log = log - log.mean(1, keepdims=True) + log.mean()
    voiced = f0[f0 > 0]
    x = np.linspace(0, 1, n)
    pitch = (np.median(voiced) if len(voiced) else 200) * (1 + 0.06 * np.sin(np.pi * x**0.7) - 0.09 * x)
    y = pw.synthesize(pitch, np.ascontiguousarray(np.exp((1 - z) * log[i] + z * log[j])), np.ascontiguousarray((1 - z) * ap[i] + z * ap[j]), SR)
    return level(fade(y, 0.05 if seconds > 0.6 else 0.015, 0.2 if seconds > 0.6 else 0.14), 0.13)


def hiss(a, seconds, low):
    """Noises: many short grains from the word, laid over each other in random order."""
    rng = np.random.default_rng(5)
    a = sosfiltfilt(butter(3, low, "hp", fs=SR, output="sos"), a)
    g = min(int(0.05 * SR), int(len(a) * 0.6))
    n = int(seconds * SR)
    y, w = np.zeros(n + g), np.hanning(g)
    for i in range(0, n, g // 2):
        k = rng.integers(0, max(1, len(a) - g))
        grain = a[k : k + g]
        y[i : i + g] += grain / (np.sqrt((grain**2).mean()) + 1e-9) * w
    return level(fade(y[:n], 0.06, 0.2), 0.085)


def burst(a, t, voiced):
    """Stops: from the moment the lips or the tongue let go to just before the vowel, so no "beh", only the "b"."""
    lo = max(0, int((t - 0.09) * SR))
    s = a[lo : int((t + 0.14) * SR)]
    high, low = energy(band(s, 1500, 9000)), energy(band(s, 200, 1000))
    rise = np.diff(np.log(high + 1e-4))
    go = int(rise[2:-8].argmax()) + 2
    after = low[go:]
    vowel = go + int(np.argmax(after > 0.45 * after.max()))
    start, end = go * 60, max(vowel * 60, go * 60 + int(0.018 * SR))
    if voiced:  # a b hums before it opens, and needs a trace of vowel to be heard at all
        start, end = max(0, start - int(0.055 * SR)), end + int(0.05 * SR)
    cut = fade(s[max(0, start - 60) : end], 0.001 if not voiced else 0.01, 0.02 if not voiced else 0.045)
    return np.r_[np.zeros(int(0.03 * SR)), np.tanh(cut / np.abs(cut).max() * 0.75), np.zeros(int(0.05 * SR))]


def candidates(ear, takes, letter):
    """Every take's try at a letter: (how good, the finished sound's raw part, a note, the file)."""
    r = RECIPES[letter]
    for text in r["say"]:
        for path in sorted(glob.glob(os.path.join(takes, slug(text) + "__*.wav"))):
            a, name = trim(load(path)), os.path.basename(path)
            if r["how"] == "take":  # the voice can hold this one by itself
                end = min(len(a) / SR, r["seconds"])
                yield end, a[: int(end * SR)], name, path
                continue
            sure, t, before, after = find(ear, a, r)
            part = steady(a, t, before, after)
            if part is None or sure < 0.05:
                continue
            if r["how"] == "burst":
                yield sure, burst(a, t, letter in "bdg"), f"{name} at {t:.2f} s", path
                continue
            lo, hi = part
            edge = min(0.012, (hi - lo) / 6)  # stay clear of the neighbours
            if hi - lo > 0.03:
                yield sure * (0.3 + min(hi - lo, 0.15) / 0.15), a[int((lo + edge) * SR) : int((hi - edge) * SR)], f"{name} {lo:.2f}-{hi:.2f} s", path


def finish(letter, part):
    r = RECIPES[letter]
    if r["how"] == "hold":
        return hold(part, r["seconds"])
    if r["how"] == "hiss":
        return hiss(part, r["seconds"], {"h": 350, "f": 900}.get(letter, 2500))
    return part if r["how"] == "burst" else level(fade(part, 0.04, 0.12), 0.13)


def cut(takes, out):
    import lameenc

    os.makedirs(out, exist_ok=True)
    ear, sources = Ear(), {}
    for letter in RECIPES:
        best = max(candidates(ear, takes, letter), key=lambda c: c[0], default=None)
        if best is None:
            print(f"{letter}: not found. Record {', '.join(RECIPES[letter]['say'])} again, or add other words to recipes.json")
            continue
        y = finish(letter, best[1])
        sources[letter] = os.path.basename(best[3])
        sf.write(os.path.join(out, letter + ".wav"), y, SR)
        e = lameenc.Encoder()
        e.set_bit_rate(64), e.set_in_sample_rate(SR), e.set_channels(1), e.set_quality(2)
        open(os.path.join(out, letter + ".mp3"), "wb").write(bytes(e.encode((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()) + e.flush()))
        print(f"{letter}: {len(y) / SR:.2f} s from {best[2]}")
    json.dump(sources, open(os.path.join(out, "sources.json"), "w"), indent=1)


# ---- checking


def colour(a):
    c, loud = bands(a), energy(np.r_[np.zeros(120), a, np.zeros(240)], 240)  # both every 5 ms
    n = min(len(c), len(loud))
    return c[:n][loud[:n] > 0.25 * loud[:n].max()].mean(0)


def check(out, takes):
    """Compares each finished sound with every take of every letter, and names the letters it is closest to."""
    import matplotlib

    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    ear = Ear()
    files = {k: load(os.path.join(out, k + ".wav")) for k in RECIPES if os.path.exists(os.path.join(out, k + ".wav"))}
    real = {k: {os.path.basename(c[3]): colour(c[1]) for c in candidates(ear, takes, k)} for k in files}
    known = os.path.join(out, "sources.json")
    sources = json.load(open(known)) if os.path.exists(known) else {}
    good = near_ties = alone = 0
    print("The letters each sound is closest to, best first (distance to that letter in this voice's own words):")
    for k, a in files.items():
        c = colour(a)
        others = [n for n in real[k] if n != sources.get(k)]  # not the take it was cut from: that would flatter it
        if not others:
            alone += 1
            print(f"  {k}  -   only one take to compare with")
            continue
        away = lambda j: float(np.median([np.sqrt(((c - x) ** 2).mean()) for n, x in real[j].items() if n != sources.get(j) or len(real[j]) == 1]))
        near = sorted((away(j), j) for j in files if real[j])
        own = dict((j, d) for d, j in near)[k]
        first, close = near[0][1] == k, own < near[0][0] * 1.15
        good, near_ties = good + first, near_ties + (close and not first)
        print(f"  {k}  {'ok' if first else '~ ' if close else '? '}  " + "  ".join(f"{j} {d:.2f}" for d, j in near[:3]))
    print(f"{good} of {len(files) - alone} are closest to their own letter, {near_ties} nearly ('~'). A '?' is a reason to listen there first. Your ears decide.")
    listen(out, files)
    fig, axes = plt.subplots(4, 4, figsize=(18, 13))
    for (k, a), x in zip(files.items(), axes.flat):
        x.specgram(a + 1e-6 * np.random.randn(len(a)), NFFT=400, Fs=SR, noverlap=320)
        x.set_ylim(0, 9000), x.set_title(k, fontsize=18)
    plt.tight_layout()
    plt.savefig(os.path.join(out, "check.png"), dpi=60)


def listen(out, files):
    """A page to hear them all, one tap each: <out>/listen.html."""
    import base64

    rows = "".join(f'<button onclick="this.firstElementChild.play()">{k.upper()} {k}<audio src="data:audio/mpeg;base64,{base64.b64encode(open(os.path.join(out, k + ".mp3"), "rb").read()).decode()}"></audio></button>' for k in files if os.path.exists(os.path.join(out, k + ".mp3")))
    open(os.path.join(out, "listen.html"), "w", encoding="utf-8").write(f'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Letter sounds</title><style>body{{font:600 28px sans-serif;display:flex;flex-wrap:wrap;gap:12px;padding:16px}}button{{font:inherit;min-width:110px;padding:20px;border-radius:14px;border:2px solid #23304a;background:#fff3c4}}</style>{rows}')


def piper(folder, name="de_DE-thorsten-high"):
    """The takes from Piper's free German voice (Thorsten Müller, CC0). Five of each: they differ a little."""
    import urllib.request
    import wave

    from piper import PiperVoice
    from piper.config import SynthesisConfig

    os.makedirs(folder, exist_ok=True)
    model = os.path.join(HERE, "models", name + ".onnx")
    os.makedirs(os.path.dirname(model), exist_ok=True)
    lang, voice, size = name.split("-")
    for end in ("", ".json"):
        if not os.path.exists(model + end):
            urllib.request.urlretrieve(f"https://huggingface.co/rhasspy/piper-voices/resolve/main/{lang[:2]}/{lang}/{voice}/{size}/{name}.onnx{end}", model + end)
    v = PiperVoice.load(model)
    for text in texts():
        for i in range(5):
            with wave.open(os.path.join(folder, f"{slug(text)}__{i}.wav"), "wb") as f:
                v.synthesize_wav(text, f, SynthesisConfig(length_scale=1.7))  # slowly: longer sounds to cut from


if __name__ == "__main__":
    args = sys.argv[1:]
    if args[:1] == ["lines"]:
        for t in texts():
            print(f"{slug(t)}__0.wav  {t}")
    elif args[:1] == ["piper"] and len(args) > 1:
        piper(*args[1:3])
    elif args[:1] == ["cut"] and len(args) == 3:
        cut(args[1], args[2])
    elif args[:1] == ["check"] and len(args) == 3:
        check(args[1], args[2])
    else:
        sys.exit(__doc__)
