import glob,os,re,json,shutil,numpy as np,soundfile as sf,difflib
from concurrent.futures import ThreadPoolExecutor
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
D='../lautlinge/qwen2all/'
T={'v_balloon':'Lass die Ballons platzen! Such diesen Laut:','v_chest':'Eine Schatztruhe! Welcher Buchstabe fehlt?','v_treasure':'Juhu, ein Schatz!','v_egg':'Ein Ei! Welche zwei Lautlinge brüten es aus?','v_hatch':'Schau, es ist geschlüpft!','v_read':'Ein Schild! Lies das Wort. Welches Bild passt?','v_right':'Richtig gelesen!','v_land':'Das Schloss ist offen! Dahinter liegt ein neues Land!','v_name':'Fabian! Das ist dein Name!','v_dragon':'Achtung, der Drache! Lies das Wort und wirf das richtige Bild!','v_tamed':'Du hast den Drachen gezähmt! Jetzt kannst du auf ihm fliegen!','v_party':'Geschafft, Fabian! Du bist der größte Lautling-Meister der Welt!','v_oops':'Hoppla! Schau noch einmal genau.','v_fly':"Los geht's, wir fliegen!"}
n=lambda s:re.sub(r'[^a-zäöüß]','',s.lower())
m=WhisperModel('medium',compute_type='int8',num_workers=6,cpu_threads=4)
def one(f):
    k=os.path.basename(f).split('__')[0]; want=T.get(k,k[2:]); a,sr=sf.read(f); q=np.flatnonzero(abs(a)>.02*abs(a).max()); L=(q[-1]-q[0])/sr; cut=np.sqrt((a[-int(.02*sr):]**2).mean())/np.sqrt((a**2).mean())
    s,_=m.transcribe(resample_poly(np.r_[np.zeros(9600),a,np.zeros(9600)],2,3).astype(np.float32),language='de',beam_size=3); s=list(s); t=' '.join(x.text for x in s).strip(); lp=np.mean([x.avg_logprob for x in s]) if s else -9
    r=difflib.SequenceMatcher(None,n(want),n(t)).ratio(); return k,f,t,r,lp,L,cut
with ThreadPoolExecutor(6) as ex: R=list(ex.map(one,sorted(glob.glob(D+'*.wav'))))
by={}
for x in R: by.setdefault(x[0],[]).append(x)
for k,v in by.items():
    med=np.median([x[5] for x in v]); b=max(v,key=lambda x:x[3]*3+x[4]*.6-abs(np.log(x[5]/med))*.8-(.6 if x[6]>.25 else 0)); shutil.copy(b[1],f'../lautlinge/qwen2/{k}.wav'); print(k,'|',b[2],'|',round(b[3],2),round(b[4],2),round(b[5],2),'cut' if b[6]>.25 else '',b[1][-6:-4],flush=True)
