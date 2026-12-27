import re
src=open('build_audio2.py').read(); exec(src.split("js={}\nfor k,a in out.items()")[0])   # everything from the first batch
Q='../lautlinge/qwen2/'
import glob,os
for f in sorted(glob.glob(Q+'w_*.wav'))+sorted(glob.glob(Q+'v_*.wav')): k=os.path.basename(f)[:-4]; out[k]=norm(trim(rd(k)),.14)
exec(open('sounds2.py').read())   # single sounds and syllables, chosen after a look
for k in('ananas','nase','sofa','fabian','rose'): out['x_'+k]=norm(stretch(out['w_'+k],1.65),.14)
js={}
for k,a in out.items():
    sf.write(f'out/{k}.wav',a,sr); e=lameenc.Encoder(); e.set_bit_rate(64); e.set_in_sample_rate(sr); e.set_channels(1); e.set_quality(2); M=bytes(e.encode((np.clip(a,-1,1)*32767).astype(np.int16).tobytes())+e.flush()); open('/home/badlogic/lautlinge.mariozechner.at/assets/sound/'+k+'.mp3','wb').write(M); js[k]=base64.b64encode(M).decode()
json.dump(js,open('out/audio.json','w')); print(len(js),'clips',len(json.dumps(js))//1024,'kB')

from scipy.linalg import solve_toeplitz
exec(open('lfind.py').read().split("src=open")[0]); L=open('lfind.py').read(); exec(L[L.index('def envl'):L.index("ref={")])
E={k:envl(out['l_'+k],.12,min(.45,len(out['l_'+k])/sr-.1)) for k in 'mnlaeoiur'}
print('nearest sounds:',{k:sorted((round(float(np.sqrt(((v-w)**2).mean())),2),j) for j,w in E.items() if j!=k)[:2] for k,v in E.items()})
from faster_whisper import WhisperModel
m=WhisperModel('medium',compute_type='int8',cpu_threads=16)
for k in [x for x in out if x[:2] in('l_','s_','x_')]:
    g,_=m.transcribe(resample_poly(np.r_[np.zeros(9600),out[k],np.zeros(9600)],2,3).astype(np.float32),language='de'); print(k,round(len(out[k])/sr,2),''.join(y.text for y in g),end=' | ')
