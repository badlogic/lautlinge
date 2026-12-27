from PIL import Image,ImageDraw; import numpy as np,glob,base64,io,json
from scipy.ndimage import binary_dilation,label
U="/home/badlogic/.local/share/pi/uploads/01a2b757-681b-7729-a42b-8ebbdbc3ad4b/"; g=lambda n:Image.open(glob.glob(U+f"*lautlinge-{n}.png")[0])
js=json.load(open('out/img.json'))
def put(n,c,q): b=io.BytesIO(); c.save(b,'WEBP',quality=q,method=6); js[n]=base64.b64encode(b.getvalue()).decode(); c.save(f'out/{n}.png'); return len(b.getvalue())
def key(i):
    if i.mode=='RGBA' and np.asarray(i)[...,3].min()==0: return i
    a=np.asarray(i.convert('RGB')).astype(float); dist=abs(a[...,0]-255)+a[...,1]+abs(a[...,2]-255); bg=dist<90; L_,n_=label(bg); z_=np.bincount(L_.ravel()); md_=np.bincount(L_.ravel(),dist.ravel())/z_; bg=bg&((z_[L_]>300)|((md_[L_]<45)&(z_[L_]>12)))
    # purple things stay: only the few pixels next to the background are unmixed from it
    edge=binary_dilation(bg,iterations=3)&~bg; m=np.minimum(a[...,0],a[...,2])-a[...,1]; al=np.where(bg,0,1.0); al=np.where(edge,np.clip(1-(m-40)/170,0,1),al)
    for c in(0,2): a[...,c]=np.where(edge,np.minimum(a[...,c],a[...,1]+30),a[...,c])
    return Image.fromarray(np.dstack([a,al*255]).astype(np.uint8))
def cells(im,cols,rows):
    W,H=im.size; out=[]
    for k in range(cols*rows):
        c=im.crop((k%cols*W//cols,k//cols*H//rows,(k%cols+1)*W//cols,(k//cols+1)*H//rows)); a=np.asarray(c).copy(); lab,n=label(a[...,3]>40); sz=np.bincount(lab.ravel()); sz[0]=0
        a[...,3]=np.where((lab>0)&(sz[lab]<60),0,a[...,3]); c=Image.fromarray(a); out.append((c,c.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox()))
    return out
tot=0
# the walk: one scale for all, each frame centred on the head and standing on its feet
W=cells(key(g('walk')),4,3); FH=230; w=170
for k,(c,b) in enumerate(W):
    if k in(3,11): continue
    a=np.asarray(c)[...,3]; head=a[b[1]:b[1]+(b[3]-b[1])//3]; xs=np.where(head.max(0)>40)[0]; cx=(xs.min()+xs.max())/2; s=.6
    f=c.resize((round(c.width*s),round(c.height*s)),Image.LANCZOS); o=Image.new('RGBA',(w,FH)); o.alpha_composite(f.crop((0,0,f.width,round(b[3]*s))),(max(0,round(w/2-cx*s)),FH-round(b[3]*s))) if round(w/2-cx*s)>=0 else o.alpha_composite(f.crop((-round(w/2-cx*s),0,f.width,round(b[3]*s))),(0,FH-round(b[3]*s)))
    tot+=put('w%d%d'%(k//4,k%4),o,84)
P=key(g('nature'))
for n,s,(c,b) in zip(['oak','flower','fir','mush','palm','sandc','snowfir','snowman','cactus','lava','spook','torch'],[330,200,320,200,320,220,320,210,210,260,320,220],cells(P,4,3)): c=c.crop(b); c.thumbnail((s,s),Image.LANCZOS); tot+=put(n,c,80)
Q=key(g('poses')); d=ImageDraw.Draw(Q)
d.ellipse((112,180,174,242),fill=(47,155,255,255),outline=(20,24,40,255),width=6); d.rectangle((117,206,169,216),fill=(255,210,31,255)); d.ellipse((132,200,154,222),fill=(255,253,243,255),outline=(20,24,40,255),width=4)
for n,s,(c,b) in zip(['back','cheer','slimed','castle','coin','rock'],[300,300,300,480,110,190],cells(Q,3,2)): c=c.crop(b); c.thumbnail((s,s),Image.LANCZOS); tot+=put(n,c,82)
for n in('world','hero'): js.pop(n,None)
json.dump(js,open('out/img.json','w')); print(tot//1024,'kB new',len(json.dumps(js))//1024,'kB all')
sh=Image.new('RGB',(1700,980),(150,190,120)); x=y=0
for n in ['w00','w01','w02','w10','w11','w12','w13','w20','w21','w22']: i=Image.open(f'out/{n}.png'); sh.paste(i,(x,0),i); x+=170
x=0; y=235
for n in ['oak','flower','fir','mush','palm','sandc','snowfir','snowman','cactus','lava','spook','torch','back','cheer','slimed','castle','coin','rock']:
    i=Image.open(f'out/{n}.png'); i.thumbnail((240,240)); sh.paste(i,(x,y),i); x+=242
    if x>1500: x=0;y+=245
sh.save('out/sheet2.png')
