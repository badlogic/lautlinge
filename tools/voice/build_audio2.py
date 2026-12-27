import numpy as np,soundfile as sf,pyworld as pw,json,os,glob,base64,lameenc,sys
from scipy.signal import butter,sosfiltfilt,resample_poly
Q='../lautlinge/qwen/'; rng=np.random.default_rng(5); sr=24000
rd=lambda n:sf.read(Q+n+'.wav')[0].astype(np.float64)
def trim(a,th=.012): q=np.flatnonzero(np.abs(a)>th*np.abs(a).max()); return a[max(0,q[0]-int(.02*sr)):q[-1]+int(.05*sr)]
def norm(a,r): act=np.abs(a)>.03*np.abs(a).max(); a=a*r/np.sqrt((a[act]**2).mean()); return np.tanh(a*1.05)*.95
def env(n,at,rl):
    e=np.ones(n); A=int(at*sr); R=int(rl*sr); e[:A]*=.5-.5*np.cos(np.linspace(0,np.pi,A)); e[-R:]*=.5+.5*np.cos(np.linspace(0,np.pi,R)); return e
def stretch(a,k=None,dur=None,wander=False,flat=False):
    a=np.ascontiguousarray(a); f0,t=pw.harvest(a,sr,f0_floor=110,f0_ceil=480); sp=pw.cheaptrick(a,f0,t,sr); ap=pw.d4c(a,f0,t,sr); m=len(t); N=int((dur/.005) if dur else m*k)
    pos=(m-1)*(.5-.5*np.cos(np.linspace(0,3*np.pi,N))) if wander else np.linspace(0,m-1,N); i=np.floor(pos).astype(int); j=np.minimum(i+1,m-1); z=(pos-i)
    v=(f0[i]>0)&(f0[j]>0); F=np.where(v,(1-z)*f0[i]+z*f0[j],0*z)
    if flat: b=np.median(f0[f0>0]); x=np.linspace(0,1,N); F=b*(1+.06*np.sin(np.pi*x**.7)-.09*x)
    L=np.log(sp); 
    if flat: L=L-L.mean(1,keepdims=True)+L.mean()
    Z=z[:,None]; return pw.synthesize(np.ascontiguousarray(F),np.ascontiguousarray(np.exp((1-Z)*L[i]+Z*L[j])),np.ascontiguousarray((1-Z)*ap[i]+Z*ap[j]),sr)
def hiss(d,at,rl):
    s=sf.read('../lautlinge/qwen/c_tasse_2.wav')[0].astype(np.float64)[int(.255*sr):int(.425*sr)]; s=sosfiltfilt(butter(4,2500,'hp',fs=sr,output='sos'),s); g=int(.05*sr); n=int(d*sr); y=np.zeros(n+g); w=np.hanning(g)
    for i in range(0,n,g//2): k=rng.integers(0,len(s)-g); y[i:i+g]+=s[k:k+g]*w
    return y[:n]*env(n,at,rl)
cut=lambda n,a,b:rd(n)[int(a*sr):int(b*sr)]
out={}
x=stretch(cut('p_m_1',.06,.86),dur=1.2,flat=True); out['l_m']=norm(x*env(len(x),.07,.25),.13)
x=cut('p_a_2',.03,.46); out['l_a']=norm(x*env(len(x),.01,.16),.14)
x=trim(rd('p_o_1')); out['l_o']=norm(x*env(len(x),.01,.12),.14)
x=trim(rd('p_i_2')); out['l_i']=norm(x*env(len(x),.01,.12),.13)
x=cut('p_l_1',.04,1.0); out['l_l']=norm(x*env(len(x),.05,.2),.13)
out['l_s']=norm(hiss(1.3,.07,.22),.085)
def onset(a): # where the voiced z at the start gives way to the vowel: energy below 1 kHz jumps
    lo=sosfiltfilt(butter(4,[300,1200],'bp',fs=sr,output='sos'),a); e=np.array([np.sqrt((lo[i:i+240]**2).mean()) for i in range(0,int(.4*sr),120)]); return int(np.argmax(e>.45*e.max())*120)
for f in sorted(glob.glob(Q+'w_*.wav'))+sorted(glob.glob(Q+'v_*.wav')):
    k=os.path.basename(f)[:-4]; a=trim(rd(k))
    if k in('w_sonne','w_sofa','w_salat','w_salami'):
        v=onset(a); s=norm(hiss(.17,.03,.02),.075)/1.0; b=norm(a[max(0,v-int(.006*sr)):].copy(),.14); f1=int(.012*sr); b[:f1]*=np.linspace(0,1,f1); y=np.zeros(len(s)+len(b)-f1); y[:len(s)]+=s; y[len(s)-f1:]+=b; print(k,'vowel at',round(v/sr,3)); a=y
        out[k]=a
    else: out[k]=norm(a,.14)
for k in('mama','oma','lama','limo','salami'):
    if k=='salami':
        y=out['w_'+k]; h=int(.155*sr); x=stretch(y[h:],1.6); s=norm(hiss(.5,.05,.02),.075); f1=int(.012*sr); x[:f1]*=np.linspace(0,1,f1); z=np.zeros(len(s)+len(x)-f1); z[:len(s)]+=s; z[len(s)-f1:]+=norm(x,.14); out['x_'+k]=z
    else: out['x_'+k]=norm(stretch(out['w_'+k],1.65),.14)
js={}
for k,a in out.items():
    sf.write(f'out/{k}.wav',a,sr); e=lameenc.Encoder(); e.set_bit_rate(48); e.set_in_sample_rate(sr); e.set_channels(1); e.set_quality(2); js[k]=base64.b64encode(bytes(e.encode((np.clip(a,-1,1)*32767).astype(np.int16).tobytes())+e.flush())).decode()
old=set(json.load(open('out/audio.piper.json'))); print('missing',sorted(old-set(js)),'kB',len(json.dumps(js))//1024); json.dump(js,open('out/audio.json','w'))
import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as p
ks=['l_m','l_a','l_s','l_o','l_l','l_i','w_sonne','w_sofa','w_salat','w_salami','x_salami','x_mama']; fig,ax=p.subplots(3,4,figsize=(24,15))
for k,x in zip(ks,ax.flat): a=out[k]; x.specgram(a+1e-5*rng.standard_normal(len(a)),NFFT=512,Fs=sr,noverlap=400); x.set_title(f'{k} {len(a)/sr:.2f}s'); x.set_ylim(0,11000)
p.tight_layout(); p.savefig('ph/final2.png',dpi=50)
from faster_whisper import WhisperModel
m=WhisperModel("small",compute_type="int8")
for k,a in out.items():
    s,_=m.transcribe(resample_poly(a,2,3).astype(np.float32),language='de'); print(k,round(len(a)/sr,2),'|',''.join(y.text for y in s))
