# W held from the start of "Wwww", K and P as the bare burst out of "Ecke" and "Puppe": no vowel behind them
import os,glob; os.chdir('/home/badlogic/scratch/yann')
exec(open('build_audio2.py').read().split("out={}\nx=")[0])
D='../lautlinge/qwen3all/'; O='/home/badlogic/lautlinge.mariozechner.at/assets/sound/'
g=lambda n:trim(sf.read(D+n+'.wav')[0].astype(float))
def write(k,a): e=lameenc.Encoder(); e.set_bit_rate(64); e.set_in_sample_rate(sr); e.set_channels(1); e.set_quality(2); open(O+k+'.mp3','wb').write(bytes(e.encode((np.clip(a,-1,1)*32767).astype(np.int16).tobytes())+e.flush())); print(k,round(len(a)/sr,2),'peak',round(abs(a).max(),2))
w=stretch(g('p_w__1')[int(.022*sr):int(.105*sr)],dur=1.1,wander=True,flat=True); write('l_w',norm(w*env(len(w),.07,.22),.13))
def burst(a,t0,t1): # from just before the loudest rise in the window to the vowel
    s=a[int(t0*sr):int(t1*sr)]; e=np.array([np.sqrt((s[i:i+48]**2).mean()) for i in range(0,len(s)-48,24)]); m=np.diff(np.log(e+1e-5)); i=int(np.argmax(m[:int(len(m)*.55)]))*24; n=len(s)-max(0,i-60); b=s[max(0,i-60):]; return np.r_[np.zeros(int(.03*sr)),b*env(len(b),.001,min(.022,len(b)/sr*.6)),np.zeros(int(.05*sr))]
for k,n,t0,t1 in(('l_k','c_ecke__0',.17,.245),('l_p','c_puppe__0',.17,.232)): b=burst(g(n),t0,t1); write(k,np.tanh(b/abs(b).max()*.75))
