# x_fanni: slow, but the A stays short: only what comes after it (from second N0 of w_fanni) is held longer. N0=.265
import os,sys; ROOT=os.getcwd(); os.chdir('/home/badlogic/scratch/yann'); exec(open('build_audio2.py').read().split("out={}\nx=")[0])
N0=float(sys.argv[1]); a=norm(trim(sf.read(ROOT+'/voice/takes2/w_fanni.wav')[0].astype(float)),.14); c=int(N0*sr); f=int(.012*sr)
x,y=stretch(a[:c+f],1.12),stretch(a[c:],2.1); w=np.linspace(0,1,f); o=np.r_[x[:-f],x[-f:]*(1-w)+y[:f]*w,y[f:]]
e=lameenc.Encoder(); e.set_bit_rate(64); e.set_in_sample_rate(sr); e.set_channels(1); e.set_quality(2); open(ROOT+'/assets/sound/x_fanni.mp3','wb').write(bytes(e.encode((np.clip(norm(o,.14),-1,1)*32767).astype(np.int16).tobytes())+e.flush())); print(round(len(o)/sr,2))
