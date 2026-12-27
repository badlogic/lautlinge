import re
src=open('build_audio2.py').read().split("out={}")[0]; exec(src)
from scipy.linalg import solve_toeplitz
def form(a,t):
    b=resample_poly(a,5,12); c=int(t*10000); w=b[c-150:c+150]*np.hamming(300); w=np.append(w[0],w[1:]-.95*w[:-1]); r=np.correlate(w,w,'full')[299:312]; q=solve_toeplitz(r[:12]*(1+1e-6*(np.arange(12)==0)),r[1:13]); z=np.roots(np.r_[1,-q]); z=z[z.imag>0]; f=np.angle(z)*10000/2/np.pi; bw=-np.log(abs(z))*10000/np.pi; return [int(v) for v in sorted(f[bw<450])][:4]
def hf(a,t): s=a[int((t-.02)*sr):int((t+.02)*sr)]; S=abs(np.fft.rfft(s*np.hanning(len(s))))**2; F=np.fft.rfftfreq(len(s),1/sr); return round(10*np.log10(S[(F>600)&(F<1200)].sum()/S[F<600].sum()),1)
for n,ts in {'p_l_1':[.2,.5,.8],'p_l_2':[.3,.5,1.05],'p_l_3':[.6,.8,1.1],'c_alle_1':[.1,.15,.17,.19,.21,.23,.25],'c_alle_2':[.1,.14,.18,.2,.22,.24,.26,.28,.46,.5,.54,.58],'c_alle_3':[.08,.12,.14,.16,.18,.2,.22],'w_lama':[.04,.06,.08,.1,.12,.16],'w_lampe':[.04,.06,.08,.1,.12],'w_loewe':[.04,.06,.08,.1,.12],'w_limo':[.04,.06,.08,.1,.12],'w_salami':[.24,.26,.28,.3,.32]}.items():
    a=rd(n); print(n); [print('  ',t,form(a,t),hf(a,t)) for t in ts]
for n in('p_m_2','p_m_3','p_m_1'):
    a=rd(n); f,t=pw.harvest(a,sr,f0_floor=110,f0_ceil=480); print(n,f[::12].round().astype(int).tolist())
print('---- distance to her own L in Lama/Lampe/Limo/Alle')
def envl(a,t0,t1):
    x=np.ascontiguousarray(a[int(t0*sr):int(t1*sr)]); f,t=pw.harvest(x,sr,f0_floor=110,f0_ceil=480); s=np.log(pw.cheaptrick(x,f,t,sr)).mean(0); F=np.linspace(0,sr/2,len(s)); g=np.interp(np.linspace(150,5000,120),F,s); return g-g.mean()
ref={'L lama':('w_lama',.045,.095),'L lampe':('w_lampe',.045,.09),'L alle3':('c_alle_3',.15,.19),'L limo':('w_limo',.045,.1),'M mama':('p_m_1',.2,.6),'O':('p_o_1',.2,.4),'U~':('p_l_2',.95,1.1)}
c={'p_l_1':('p_l_1',.2,.8),'p_l_3':('p_l_3',.6,1.1),**{k:v for k,v in ref.items() if k[0]=='L'}}
for k,v in c.items(): e=envl(rd(v[0]),*v[1:]); print(k,{r:round(float(np.sqrt(((e-envl(rd(q[0]),*q[1:]))**2).mean())),2) for r,q in ref.items()})
