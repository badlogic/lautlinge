from PIL import Image; import numpy as np,glob,base64,io,json
from scipy.ndimage import label
U="/home/badlogic/.local/share/pi/uploads/01a2b757-681b-7729-a42b-8ebbdbc3ad4b/"; g=lambda n:Image.open(glob.glob(U+f"*lautlinge-{n}.png")[0])
def key(i):
    a=np.asarray(i.convert('RGB')).astype(float); d=np.minimum(a[...,0],a[...,2])-a[...,1]; al=np.clip(1-(d-60)/120,0,1)
    m=al<1; a[m,0]=np.minimum(a[m,0],a[m,1]+40); a[m,2]=np.minimum(a[m,2],a[m,1]+40); return Image.fromarray(np.dstack([a,al*255]).astype(np.uint8))
js={}
def cells(im,names,size):
    a=np.asarray(im).copy(); lab,n=label(a[...,3]>40); W,H=im.size
    # whole connected creatures, not cells: some reach over the grid's lines
    sz=np.bincount(lab.ravel()); sz[0]=0; big=np.argsort(sz)[::-1][:6]; bx=[]
    for b in big:
        ys,xs=np.where(lab==b); bx.append((round(ys.mean()/H*2-.5),xs.mean(),b,xs.min(),ys.min(),xs.max()+1,ys.max()+1))
    bx.sort(key=lambda t:(t[0],t[1]))
    for n,(r,_,b,x0,y0,x1,y1),s in zip(names,bx,size):
        c=a[y0:y1,x0:x1].copy(); c[...,3]=np.where((lab[y0:y1,x0:x1]==b)|(c[...,3]<40),c[...,3],0); c=Image.fromarray(c); c.thumbnail((s,s),Image.LANCZOS); put(n,c,86); c.save(f'out/{n}.png')
def put(n,c,q): b=io.BytesIO(); c.save(b,'WEBP',quality=q,method=6); js[n]=base64.b64encode(b.getvalue()).decode(); print(n,c.size,len(b.getvalue())//1024,'kB')
cells(g('monsters'),['m','a','s','o','l','i'],[360]*6)
cells(key(g('props')),['hero','grass','bush','gate','gateopen','crown'],[260,320,400,400,400,200])
def grid(im,names,size):
    # by cell: these have loose parts (stars, drops, a crown in the air)
    im=im.convert('RGBA') if im.getpixel((3,3))[-1]==0 and im.mode=='RGBA' else key(im); W,H=im.size
    for k,(n,s) in enumerate(zip(names,size)):
        c=im.crop((k%3*W//3,k//3*H//2,(k%3+1)*W//3,(k//3+1)*H//2)); b=c.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox(); c=c.crop(b); c.thumbnail((s,s),Image.LANCZOS); put(n,c,84); c.save(f'out/{n}.png')
grid(g('boss'),['g_idle','g_throw','g_hit','g_out','back','heart'],[380,380,380,380,260,120])
for n in('world','fight'): put(n,g(n).convert('RGB').resize((1280,720),Image.LANCZOS),72)
json.dump(js,open('out/img.json','w')); print(len(json.dumps(js))//1024,'kB')
sh=Image.new('RGB',(1600,810),(120,140,90)); x=0
for k,n in enumerate(['m','a','s','o','l','i','hero','grass','bush','gate','gateopen','crown','g_idle','g_throw','g_hit','g_out','back','heart']): c=Image.open(f'out/{n}.png'); c.thumbnail((250,250)); sh.paste(c,(k%6*265+5,k//6*268+5),c)
sh.save('out/sheet.png')
from PIL import ImageEnhance
i=Image.open('/home/badlogic/mariozechner.at/html/uploads/mama-game/mama.png').convert('RGB').crop((5,150,815,960)).resize((340,340),Image.LANCZOS)
i=i.point(lambda v:round(255*(v/255)**.72)); i=ImageEnhance.Color(i).enhance(1.1); js=json.load(open('out/img.json')); put('mama',i,84); i.save('out/mama.png'); json.dump(js,open('out/img.json','w'))
