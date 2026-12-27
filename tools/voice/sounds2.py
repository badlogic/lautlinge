Q='../lautlinge/qwen2/'
x=stretch(cut('p_n_2',.05,.57),dur=1.15,flat=True); out['l_n']=norm(x*env(len(x),.06,.25),.13)
x=trim(cut('p_e_4',0,.75)); out['l_e']=norm(x*env(len(x),.015,.12),.14)
x=trim(rd('p_r_1')); out['l_r']=norm(x*env(len(x),.04,.12),.13)
x=stretch(cut('p_u_4',.03,.6),1.4); out['l_u']=norm(x*env(len(x),.02,.2),.14)
x=cut('c_ebbe_2',.135,.29); out['l_b']=norm(x*env(len(x),.012,.06),.15)
def ofhiss(name,a,b,d,at,rl,hp=900,n_=.05):
    s=cut(name,a,b); s=sosfiltfilt(butter(4,hp,'hp',fs=sr,output='sos'),s); g=int(n_*sr); n=int(d*sr); y=np.zeros(n+g); w=np.hanning(g)
    for i in range(0,n,g//2): k=rng.integers(0,len(s)-g); y[i:i+g]+=s[k:k+g]*w
    return y[:n]*env(n,at,rl)
Q='../lautlinge/qwen/'; out['l_f']=norm(ofhiss('c_affe_2',.2,.38,1.15,.07,.22),.085); Q='../lautlinge/qwen2/'
for s,t in {'ma':2,'mi':2,'mo':1,'la':2,'li':2,'lo':2,'na':2,'ne':2,'no':2,'fa':2,'fe':1,'ba':2,'be':2,'bo':2,'ra':1,'nu':2}.items(): out['s_'+s]=norm(trim(rd(f's_{s}_{t}')),.14)
for s,t in {'sa':1,'so':1}.items():
    a=trim(rd(f's_{s}_{t}')); v=onset(a); h=norm(hiss(.3,.04,.02),.075); b=norm(a[max(0,v-int(.006*sr)):].copy(),.14); f1=int(.012*sr); b[:f1]*=np.linspace(0,1,f1); y=np.zeros(len(h)+len(b)-f1); y[:len(h)]+=h; y[len(h)-f1:]+=b; out['s_'+s]=y; print(s,'vowel at',round(v/sr,3))
r_=trim(rd('p_r_1'))[int(.12*sr):int(.40*sr)]; r_=norm(r_*env(len(r_),.03,.03),.10)
for s,f,t0 in [('ro','s_ro_1',.05),('ru','s_ru_1',.08)]:
    b=norm(trim(rd(f))[int(t0*sr):],.14); n=int(.03*sr); b[:n]*=np.linspace(0,1,n); y=np.zeros(len(r_)+len(b)-n); y[:len(r_)]+=r_; y[len(r_)-n:]+=b; out['s_'+s]=y
