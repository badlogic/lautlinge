# v_name and v_party without the name, for heroes whose name isn't recorded
import os; os.chdir('/home/badlogic/scratch/yann')
exec(open('build_audio2.py').read().split("out={}\nx=")[0])
Q='../lautlinge/qwen2/'
from faster_whisper import WhisperModel
m=WhisperModel('medium',compute_type='int8',cpu_threads=16)
def words(a): s,_=m.transcribe(resample_poly(a,2,3).astype(np.float32),language='de',word_timestamps=True); return [(w.word.strip(),w.start,w.end) for x in s for w in x.words]
def quiet(a,t0,t1): # the quietest moment between two times
    e=np.array([np.sqrt((a[i:i+480]**2).mean()) for i in range(int(t0*sr),int(t1*sr),60)]); return int(t0*sr)+int(np.argmin(e))*60+240
def fade(b): return b*env(len(b),.006,.012)
def write(k,a):
    a=norm(a,.14); e=lameenc.Encoder(); e.set_bit_rate(64); e.set_in_sample_rate(sr); e.set_channels(1); e.set_quality(2); open('/home/badlogic/lautlinge.mariozechner.at/assets/sound/'+k+'.mp3','wb').write(bytes(e.encode((np.clip(a,-1,1)*32767).astype(np.int16).tobytes())+e.flush())); print(k,round(len(a)/sr,2),' '.join(w for w,_,_ in words(np.r_[np.zeros(4800),a,np.zeros(4800)])))
a=trim(rd('v_name')); W=words(a); print(W); i=[k for k,w in enumerate(W) if w[0].lower().startswith('das')][0]; write('v_name_any',fade(a[quiet(a,W[i-1][2]-.12,W[i][1]+.12):]))
a=trim(rd('v_party')); W=words(a); print(W); f=[k for k,w in enumerate(W) if 'fabian' in w[0].lower()][0]
c0=quiet(a,W[f-1][2]-.1,W[f][1]+.1); c1=quiet(a,W[f][2]-.1,W[f+1][1]+.12); write('v_party_any',np.r_[fade(a[:c0]),np.zeros(int(.28*sr)),fade(a[c1:])])
