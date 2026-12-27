# "Hör gut zu!", the second sentence of v_who, as a clip of its own: the cue before a sound to find
import os; os.chdir('/home/badlogic/scratch/yann')
exec(open('build_audio2.py').read().split("out={}\nx=")[0])
a=trim(rd('v_who')); e=np.array([np.sqrt((a[i:i+240]**2).mean()) for i in range(0,len(a)-240,120)]); q=e<.03*e.max()
runs=[];s=None
for i,v in enumerate(q):
    if v and s is None: s=i
    if not v and s is not None: runs.append((i-s,s,i)); s=None
n,s,t=max(r for r in runs if len(q)*.3<r[1]<len(q)*.85); b=norm(trim(a[int((s+t)/2)*120:]),.14); print('pause',round(n*120/sr,2),'at',round(s*120/sr,2),'clip',round(len(b)/sr,2))
e=lameenc.Encoder(); e.set_bit_rate(64); e.set_in_sample_rate(sr); e.set_channels(1); e.set_quality(2)
open('/home/badlogic/lautlinge.mariozechner.at/assets/sound/v_listen.mp3','wb').write(bytes(e.encode((b*32767).astype(np.int16).tobytes())+e.flush()))
from faster_whisper import WhisperModel
g,_=WhisperModel('small',compute_type='int8').transcribe(resample_poly(np.r_[np.zeros(4800),b,np.zeros(4800)],2,3).astype(np.float32),language='de'); print(''.join(x.text for x in g))
