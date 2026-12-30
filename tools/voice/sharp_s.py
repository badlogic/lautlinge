# standard German voices say a buzzing z at the start of S words; here S is always sharp: python tools/voice/sharp_s.py w_socke
import sys, os; ks = sys.argv[1:]; os.chdir('/home/badlogic/scratch/yann'); exec(open('build_audio2.py').read().split("for f in sorted(glob.glob(Q+'w_*.wav'))")[0])
R = '/home/badlogic/lautlinge.mariozechner.at/'
for k in ks:
    a = trim(sf.read(R + f'voice/takes2/{k}.wav')[0].astype(float)); v = onset(a); s = norm(hiss(.17, .03, .02), .075); b = norm(a[max(0, v - int(.006 * sr)):].copy(), .14); n = int(.012 * sr); b[:n] *= np.linspace(0, 1, n); y = np.zeros(len(s) + len(b) - n); y[:len(s)] += s; y[len(s) - n:] += b
    e = lameenc.Encoder(); e.set_bit_rate(64); e.set_in_sample_rate(sr); e.set_channels(1); e.set_quality(2); open(R + f'assets/sound/{k}.mp3', 'wb').write(bytes(e.encode((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()) + e.flush())); print(k, 'vowel at', round(v / sr, 3), 'length', round(len(y) / sr, 2))
