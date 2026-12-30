"""Picks the best take of each clip in a folder of <key>__<n>.wav and writes assets/sound/<key>.mp3 (and x_<key>, slow, for
the words given): python tools/voice/batch.py <folder> <texts.json> [word ...]. texts.json: {key: what is said}."""
import sys, os, json, glob, re, difflib
src, texts, slow = os.path.abspath(sys.argv[1]) + '/', json.load(open(sys.argv[2])), sys.argv[3:]
OUT = '/home/badlogic/lautlinge.mariozechner.at/assets/sound/'; KEEP = '/home/badlogic/lautlinge.mariozechner.at/voice/takes2/'
os.chdir('/home/badlogic/scratch/yann'); exec(open('build_audio2.py').read().split("out={}\nx=")[0])
from concurrent.futures import ThreadPoolExecutor
from faster_whisper import WhisperModel
m = WhisperModel('medium', compute_type='int8', num_workers=6, cpu_threads=4); let = lambda s: re.sub(r'[^a-zäöüß]', '', s.lower())
hint = 'Einzelne Wörter: ' + ', '.join(t.strip('.') for k, t in texts.items() if k[:2] == 'w_') + '.'
def one(f):
    k = os.path.basename(f).split('__')[0]; a = sf.read(f)[0].astype(float); q = np.flatnonzero(abs(a) > .02 * abs(a).max()); L = (q[-1] - q[0]) / sr; cut = np.sqrt((a[-480:] ** 2).mean()) / np.sqrt((a ** 2).mean())
    s, _ = m.transcribe(resample_poly(np.r_[np.zeros(9600), a, np.zeros(9600)], 2, 3).astype(np.float32), language='de', beam_size=3, initial_prompt=hint if k[:2] == 'w_' else None); s = list(s)
    t = ' '.join(x.text for x in s).strip(); return k, f, t, difflib.SequenceMatcher(None, let(texts[k]), let(t)).ratio(), np.mean([x.avg_logprob for x in s]) if s else -9, L, cut
def write(k, a):
    e = lameenc.Encoder(); e.set_bit_rate(64); e.set_in_sample_rate(sr); e.set_channels(1); e.set_quality(2); open(OUT + k + '.mp3', 'wb').write(bytes(e.encode((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes()) + e.flush()))
by = {}
with ThreadPoolExecutor(6) as ex:
    for r in ex.map(one, [f for k in texts for f in sorted(glob.glob(src + k + '__*.wav'))]): by.setdefault(r[0], []).append(r)
for k, v in by.items():
    med = np.median([x[5] for x in v]); b = max(v, key=lambda x: x[3] * 3 + x[4] * .6 - abs(np.log(x[5] / med)) * .8 - (.6 if x[6] > .25 else 0))
    a = norm(trim(sf.read(b[1])[0].astype(float)), .14); write(k, a); os.system(f'cp {b[1]} {KEEP}{k}.wav')
    if k[2:] in slow: write('x_' + k[2:], norm(stretch(a, 1.65), .14))
    print(k, '|', b[2], '|', round(b[3], 2), round(b[4], 2), round(b[5], 2), 'cut' if b[6] > .25 else '', b[1][-6:-4], '' if b[3] > .95 else [x[2] for x in v])
for k in texts:
    if k not in by: print('MISSING', k)
