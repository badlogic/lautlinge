import re
src=open('build_img2.py').read(); pre=src.split("tot=0\n")[0].replace("js=json.load(open('out/img.json'))","js={}"); exec(pre)
import os
Q={'fight':46,'mama':50}
def putA(n,c,q=52,save=True):
    b=io.BytesIO(); c.save(b,'AVIF',quality=q,speed=2,subsampling='4:2:0'); js[n]=base64.b64encode(b.getvalue()).decode(); save and c.save(f'out/{n}.png')
new={}
def sheet(name,cols,rows,names,sizes):
    for n,s,(c,b) in zip(names,sizes,cells(key(g(name)),cols,rows)):
        if n is None: continue
        c=c.crop(b); c.thumbnail((s,s),Image.LANCZOS); c.save(f'out/{n}.png'); new[n]=c.size
i=key(g('monsters2')); a=np.asarray(i).copy(); lab,_=label(a[...,3]>40); z=np.bincount(lab.ravel()); z[0]=0; bx=[]
for b in np.argsort(z)[::-1][:6]:
    ys,xs=np.where(lab==b); bx.append((ys.mean()>a.shape[0]/2,xs.mean(),b,xs.min(),ys.min(),xs.max()+1,ys.max()+1))
for n,(_,_,b,x0,y0,x1,y1) in zip('nefbru',sorted(bx)):
    c=a[y0:y1,x0:x1].copy(); c[...,3]=np.where((lab[y0:y1,x0:x1]==b)|(c[...,3]<40),c[...,3],0); c=Image.fromarray(c); c.thumbnail((340,340),Image.LANCZOS); c.save(f'out/{n}.png'); new[n]=c.size
sheet('nature2',4,3,['crystal','lolli','ginger','jflower','cloud','rocket','moon','spike','egg','chest','chestopen','sign'],[230,250,270,240,290,250,230,260,240,230,250,240])
sheet('dragon',3,2,['d_idle','d_throw','d_hit','d_out','d_fly','sit'],[330,330,330,330,330,190])
keep=['w00','w01','w02','w10','w11','w12','w13','w20','w21','w22']+list('masoli')+'g_idle g_throw g_hit g_out castle gate gateopen grass bush palm oak fir snowfir snowman flower lava cactus mush sandc spook torch rock coin heart crown slimed cheer back mama'.split()+list(new)
for n in keep: putA(n,Image.open(f'out/{n}.png'),Q.get(n,52),False)
f=g('fight').convert('RGB').resize((1280,720),Image.LANCZOS); putA('fight',f,48,False)
json.dump(js,open('out/img.json','w')); print(len(js),'images',len(json.dumps(js))//1024,'kB'); print(sorted([(len(v)//1024,k) for k,v in js.items()])[-12:])
