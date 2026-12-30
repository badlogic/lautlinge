# the breath of "Hallo" held a little: the sound of H
import os; os.chdir('/home/badlogic/scratch/yann')
exec(open('build_audio2.py').read().split("out={}\nx=")[0])
a=trim(sf.read('../lautlinge/qwen/v_start.wav')[0].astype(float),.004); s=sosfiltfilt(butter(3,350,'hp',fs=sr,output='sos'),a)[int(.026*sr):int(.07*sr)]
g=int(.024*sr); n=int(.5*sr); y=np.zeros(n+g); w=np.hanning(g)
for i in range(0,n,g//2): k=rng.integers(0,len(s)-g); q=s[k:k+g]; y[i:i+g]+=q/np.sqrt((q**2).mean())*w
t=np.linspace(0,1,n); y=norm(y[:n]*env(n,.05,.2)*(1-.6*t),.075)
S=abs(np.fft.rfft(y))**2; F=np.fft.rfftfreq(n,1/sr); print('centroid',round((S*F).sum()/S.sum()),'Hz, peak',round(abs(y).max(),2))
e=lameenc.Encoder(); e.set_bit_rate(64); e.set_in_sample_rate(sr); e.set_channels(1); e.set_quality(2)
open('/home/badlogic/lautlinge.mariozechner.at/assets/sound/l_h.mp3','wb').write(bytes(e.encode((y*32767).astype(np.int16).tobytes())+e.flush()))
