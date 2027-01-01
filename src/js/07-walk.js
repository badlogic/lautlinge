// ---- walking about
let from=null,flying=false,hero=null,goal=null,keys={},hot=[],inWorld=false,last=null,trail=[],grum=null,cam=null,down=null,phase=0,face="d",flip=false,moving=false,stepN=0,bits=[],gone=new Set(),bumped=0,stuck=0,singing={},air=[];
const world=$("#world"),cv=$("#map"),cx=cv.getContext("2d");
const region=y=>Math.max(0,Math.min(NR-1,Math.floor(-y/RH)));
const birth=k=>k===6?{x:130,y:-6*RH-76}:k?{x:GX[k-1],y:-k*RH-30}:{x:130,y:-26};
const team=()=>[...ORDER].filter(n);
for(const id of["#duel","#fight","#spell","#title","#pop","#read","#party","#octo","#drum","#rhyme","#memo","#giant"])$(id).style.backgroundImage=`url(${src("fight")})`;
const mood=()=>{const f=REG[region(hero?.y??0)].fight,u=`url(${src("fight")})`;for(const id of["#duel","#fight","#spell","#pop","#read","#octo","#drum","#rhyme","#memo","#giant"])$(id).style.backgroundImage=f?`linear-gradient(${f},${f}),${u}`:u};
$("#night").style.backgroundImage=`url(${src("bg_night")})`;$("#room").style.backgroundImage=`url(${src("bg_room")})`;for(const i of[6,7,8,9,10,11])$("#hear"+i).innerHTML=EAR;
$("#dexb").innerHTML=`<img src="${src("m")}">`;$("#hear").innerHTML=$("#hear2").innerHTML=$("#hear4").innerHTML=$("#hear5").innerHTML=EAR;
$("#title .cast").innerHTML=[..."masoli"].map(L=>mon(L,false)).join("");
// two sides, left and right of the play button; upright, two rows below it
function heroes(){const half=Math.ceil(HEROES.length/2);$("#heroes").style.setProperty("--k",half);$("#heroes").innerHTML=[HEROES.slice(0,half),HEROES.slice(half)].map(side=>`<div>${side.map(h=>`<button data-h="${h.id}" class="${h===held?"on":""}" aria-label="${h.name}" aria-pressed="${h===held}"><img alt="" src="${src(h.id+"_cheer")}"><span>${h.name}</span></button>`).join("")}</div>`).join("");
 $("#heroes").querySelectorAll("button").forEach(b=>b.onclick=()=>choose(b.dataset.h))}
function choose(id){const h=HEROES.find(x=>x.id===id);if(!h)return;held=h;try{localStorage.setItem(HELD,id)}catch{}heroes()}
{const m=location.hash.match(/held=(\w+)/);if(m)choose(m[1]);if(m&&!location.hash.includes("save="))history.replaceState(null,"",location.pathname)}
heroes();

$("#bush").innerHTML=`<img src="${src("bush")}"><div class="eyes"><i></i><i></i></div>`;
const ready=()=>charge()>=NEED;
const look=f=>{face=f};
function flyBtn(){const b=$("#flyb");b.hidden=!num("dragon");b.classList.toggle("on",flying)}
function hud(){$("#gems").innerHTML=Array.from({length:NEED},(_,i)=>`<i class="gem ${i<charge()?"on":""}"></i>`).join("")+`<span id="coins"><img src="${src("coin")}">${num("coins")}</span>`}
function rehot(){const r=region(hero.y),c=PATCH.filter(p=>p.r===r&&Math.hypot(p.x-hero.x,p.y-hero.y)>24);hot=ready()?[]:shuffle(c).slice(0,5)}
// The Lautlinge follow his footprints. Each has its place a fixed way behind him, measured along the path he took, and
// glides there, so none ever jumps from print to print; it hops by the ground it covers, and comes to rest with him.
const GAP=10.5,LEAD=12;let mates=[];
function fan(){trail=[];for(let i=0;i<230;i++)trail.push({x:hero.x-Math.sin(i*.11)*7,y:hero.y+i*.3});mates=[];follow(0)}
function follow(dt){const N=followers().length;let i=0,run=0,a=hero;const f=dt?1-Math.exp(-dt*14):1;
 const settle=(x,y)=>{const m=mates[i];if(!m)mates[i]={x,y,way:i*2,go:0};else{const dx=(x-m.x)*f,dy=(y-m.y)*f,d=Math.hypot(dx,dy);m.x+=dx;m.y+=dy;m.way+=d;if(dt)m.go+=(Math.min(1,d/dt/40)-m.go)*Math.min(1,dt*10)}i++};
 for(const b of trail){const l=Math.hypot(b.x-a.x,b.y-a.y);while(i<N&&l>0&&run+l>=LEAD+i*GAP){const t=(LEAD+i*GAP-run)/l;settle(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t)}run+=l;a=b;if(i>=N)break}
 while(i<N)settle(a.x,a.y);mates.length=N}
function goWorld(line){scene("world",async c=>{if(!hero){hero=birth(Math.min(lvl(),NR-1));cam=null}flying=false;flyBtn();hud();rehot();mood();goal=null;keys={};down=null;if(!trail.length||Math.hypot(trail[0].x-hero.x,trail[0].y-hero.y)>4)fan();else follow(0);cv.focus?.();
 from={x:hero.x,y:hero.y}; // nothing starts by itself where he arrives: he has to walk a few steps first
 inWorld=true;wake=Date.now();grum=null;const thieves=!ready()&&!rob&&(lvl()!==12||num("did:land3")>0)&&team().length>=4&&lvl()>=2&&!line&&(num("did:raven")?Math.random()<.3:newPlays()>0||Math.random()<.5),fights=!thieves&&!rob&&team().length>=3&&!ready()&&num("rest")<=0;
 if(rob){const p=pick(PATCH.filter(q=>q.r===region(hero.y)));rob.x=p.x;rob.y=p.y;rob.tx=null}
 if(thieves)(async()=>{await c.wait(2600);if(inWorld&&!flying&&!rob){const L=pick(team()),s=Math.random()<.5?-1:1;rob={x:hero.x+s*95,y:hero.y-70,L,st:"come",flip:s>0}}})();
 if(fights){const r=region(hero.y),s=PATCH.filter(p=>p.r===r&&Math.hypot(p.x-hero.x,p.y-hero.y)>62),p=pick(s.length?s:PATCH.filter(q=>q.r===r));grum={x:p.x,y:p.y+6,tx:p.x,ty:p.y+6,t:0,r}}
 await c.wait(350);if(lvl()===12&&!num("did:land3")){did("land3");await c.say("v_land3",300,"v_new")}else if(ready())await c.say("v_gate");else if(fights&&!num("wins"))await c.say(...(line||[]),"v_grum");else if(line)await c.say(...line);
 for(;;){await c.wait(3000);if(Date.now()-wake>12000){wake=Date.now();await c.say(ready()?"v_gate":"v_grass")}}})}
const U=()=>Math.min(innerWidth,innerHeight)*.0085;
const toWorld=(px,py)=>({x:cam.x+(px-innerWidth/2)/U(),y:cam.y+(py-innerHeight/2)/U()});
cv.addEventListener("pointerdown",e=>{if(!inWorld||!cam)return;wake=Date.now();const p=toWorld(e.clientX,e.clientY);
 if(!flying)for(const[i,L]of followers().entries()){const q=mate(i);if(Math.abs(q.x-p.x)<6&&p.y<q.y+2&&p.y>q.y-14){singing[L]=performance.now();L.length>1?sfx.right():speak(["l_"+L]);return}}
 if(rob?.st==="flee"&&Math.abs(rob.x-p.x)<14&&p.y<rob.y+4&&p.y>rob.y-32){goal={rob:1};return}
 if(Math.abs(p.x-TREE.x)<18&&p.y<TREE.y+2&&p.y>TREE.y-40){goal={x:TREE.x,y:TREE.y+12};return}
 if(grum&&Math.abs(grum.x-p.x)<12&&p.y<grum.y+3&&p.y>grum.y-24){goal={grum:1};return}
 const g=hot.find(h=>Math.abs(h.x-p.x)<14&&p.y<h.y+4&&p.y>h.y-24);if(g){goal={x:g.x,y:g.y+1};return}
 for(const o of STATIONS)if(live(o)&&Math.abs(o.x-p.x)<12&&p.y<o.y+3&&p.y>o.y-24){goal={x:o.x,y:o.y+4};return}
 if(Math.abs(p.x-130)<40&&p.y<CASTLE.y+2&&p.y>CASTLE.y-60&&hero.y>-6*RH){goal={x:130,y:CASTLE.y+7};return}
 for(let k=0;k<NR-1;k++)if(k!==5&&Math.abs(p.x-GX[k])<19&&p.y<-(k+1)*RH+3&&p.y>-(k+1)*RH-36&&hero.y>-(k+1)*RH){goal={x:GX[k],y:-(k+1)*RH+(lvl()>k?-30:6)};return}
 down={x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId)});
cv.addEventListener("pointermove",e=>{if(down){down.x=e.clientX;down.y=e.clientY}});
for(const t of["pointerup","pointercancel"])cv.addEventListener(t,()=>{if(down&&cam)goal=toWorld(down.x,down.y),goal.y+=3;down=null});
const DIR={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],a:[-1,0],d:[1,0],w:[0,-1],s:[0,1]};
addEventListener("keydown",e=>{if(DIR[e.key]&&inWorld){keys[e.key]=1;goal=null;wake=Date.now();e.preventDefault()}});addEventListener("keyup",e=>delete keys[e.key]);addEventListener("blur",()=>keys={});
const mate=i=>mates[i]||hero;
// keeps a walker out of walls, water and things; answers whether it had to
function keep(o,big){const x=o.x,y=o.y;o.x=Math.max(11,Math.min(RW-11,o.x));o.y=Math.min(-7,Math.max(-NR*RH+9,o.y));
 {const e=-6*RH;if(Math.abs(o.x-130)<47&&o.y<e+34&&o.y>e-66){if(o.fx!=null&&Math.abs(o.fx-130)>=46.5)o.x=130+Math.sign(o.fx-130)*47;else o.y=o.from>e-16?e+34:e-66}}
 for(let k=0;k<NR-1;k++){const e=-(k+1)*RH,open=!big&&k!==5&&lvl()>k&&Math.abs(x-GX[k])<11;if(o.y<e+5&&o.y>e-26){if(open){o.x=Math.max(GX[k]-8,Math.min(GX[k]+8,o.x))}else o.y=o.from>e-10?e+5:e-26}}
 if(o.y<-2*RH&&o.y>-3*RH)o.x=Math.min(o.x,seaX(o.y)-3);
 for(const w of WATER){const dx=(o.x-w.x)/(w.rx+3),dy=(o.y-w.y)/(w.ry+2),l=Math.hypot(dx,dy);if(l<1){const s=1/(l||1);o.x=w.x+dx*s*(w.rx+3);o.y=w.y+dy*s*(w.ry+2)}}
 for(const t of THINGS){if(!t.solid)continue;const dx=o.x-t.x,dy=(o.y-t.y)*1.5,l=Math.hypot(dx,dy),r=t.solid+3;if(l<r){const s=r/(l||1);o.x=t.x+(dx||.1)*s;o.y=t.y+dy*s/1.5}}
 return Math.hypot(o.x-x,o.y-y)>.02}
function puff(x,y,c,k=3){for(let i=0;i<k;i++)bits.push({x,y,vx:(Math.random()-.5)*16,vy:-4-Math.random()*9,t:0,c,s:1.3+Math.random()*1.3})}
function step(dt){let dx=0,dy=0;for(const k in keys){dx+=DIR[k][0];dy+=DIR[k][1]}
 if(down&&cam){const p=toWorld(down.x,down.y);goal={x:p.x,y:p.y+3,held:1}}
 if(goal?.rob)goal=rob?{x:rob.x,y:rob.y,rob:1}:null;
 if(goal?.grum)goal=grum?{x:grum.x,y:grum.y,grum:1}:null;
 const v=(flying?105:54)*dt;if(goal){dx=goal.x-hero.x;dy=goal.y-hero.y;if(Math.hypot(dx,dy)<(goal.held?5:v+.3)){if(!goal.held)goal=null;dx=dy=0}}
 const l=Math.hypot(dx,dy);moving=l>0;
 if(moving){const ox=hero.x,oy=hero.y;hero.from=oy;hero.fx=ox;hero.x+=dx/l*v;hero.y+=dy/l*v;if(flying){hero.x=Math.max(8,Math.min(RW-8,hero.x));hero.y=Math.max(-(lvl()+1)*RH+30,Math.min(-8,hero.y))}else keep(hero);const m=Math.hypot(hero.x-ox,hero.y-oy);
  if(m<v*.25){if((stuck+=dt)>.5){goal=null;stuck=0}}else stuck=0;
  if(Math.abs(dx)>Math.abs(dy)*.75){face="r";flip=dx<0}else face=dy<0?"u":"d";
  phase+=m/7.5;const q=Math.floor(phase);if(q!==stepN){stepN=q;if(q%2===0&&!flying){sfx.step();puff(hero.x,hero.y,REG[region(hero.y)].e,2)}}
  const t=trail[0];if(!t||Math.hypot(t.x-hero.x,t.y-hero.y)>1.3){trail.unshift({x:hero.x,y:hero.y});trail.length=Math.min(trail.length,230)}}
 else{phase=1;stepN=1}
 const near=(x,y,r)=>Math.hypot(hero.x-x,hero.y-y)<r;
 if(flying){const k=region(hero.y);if(k!==step.r){step.r=k;mood()}}
 if(grum&&!flying){const d=Math.hypot(grum.x-hero.x,grum.y-hero.y);grum.t-=dt;const chase=d<58;if(chase){if(!grum.mad){grum.mad=1;sfx.grr()}grum.tx=hero.x;grum.ty=hero.y}else{grum.mad=0;if(grum.t<0){const p=pick(PATCH.filter(q=>q.r===grum.r));grum.tx=p.x;grum.ty=p.y+7;grum.t=6}}
  const a=grum.tx-grum.x,b=grum.ty-grum.y,m=Math.hypot(a,b);if(m>1){const s=(chase?19:11)*dt;grum.from=grum.y;grum.fx=grum.x;grum.x+=a/m*s;grum.y+=b/m*s;keep(grum,1)}
  if(region(hero.y)!==grum.r)grum=null;else if(d<13)return enter(duel)}
 if(rob&&!flying&&thief(dt))return;
 if(from&&Math.hypot(hero.x-from.x,hero.y-from.y)>7)from=null;
 if(!from&&!flying&&near(TREE.x,TREE.y+9,7)&&(goal==null||Math.hypot(goal.x-TREE.x,goal.y-TREE.y-12)<14))return enter(house);
 if(!from&&!flying&&!ready())for(const o of STATIONS)if(live(o)&&near(o.x,o.y+2,9)){const kind=kindOf(o);used.add(o.i);const a=STATIONS.filter(q=>q.r===o.r);if(a.every(q=>used.has(q.i)))a.forEach(q=>q!==o&&used.delete(q.i));return enter(PLAY[kind])}
 if(!from&&!flying)for(const h of hot)if(near(h.x,h.y,7))return enter(()=>encounter(next()));
 const r=region(hero.y);if(!ready()&&hot.length&&hot[0].r!==r)rehot(),mood();
 for(const c of COINS)if(c.r===r&&!gone.has(c.i)&&near(c.x,c.y,pal()==="raven"?17:7)){gone.add(c.i);if(COINS.every(o=>o.r!==r||gone.has(o.i)))COINS.forEach(o=>o.r===r&&Math.hypot(o.x-hero.x,o.y-hero.y)>40&&gone.delete(o.i));const L=coinL(c);sfx.coin();puff(c.x,c.y-6,"#ffd21f",8);if(!cur)speak(["l_"+L]);
  const k=num("coins")+1;if(k%10===0&&!ready()){save({coins:k,charge:Math.min(NEED,charge()+1)});sfx.win();if(ready()){rehot();grum=null;speak(["v_gate"])}}else save({coins:k});hud()}
 if(flying)return;
 const no=()=>{if(Date.now()-bumped>5000){bumped=Date.now();sfx.boing();speak(["v_grass"])}};
 for(let k=0;k<NR-1;k++)if(k!==5&&lvl()<=k&&near(GX[k],-(k+1)*RH+5,9)){if(ready()&&lvl()===k&&k!==11)return enter(()=>spell());no()}
 if(near(130,CASTLE.y+4,15)&&hero.y<CASTLE.y+13){if(lvl()>=6)return through({x:130,y:-6*RH-78},"u");if(ready())return enter(()=>duel("king"));no()}
 if(near(130,-6*RH-66,7)&&face==="d"&&moving)return through({x:130,y:CASTLE.y+20},"d");
 if(lvl()===11&&near(LAIR.x,LAIR.y+8,20)){if(ready())return enter(()=>duel("dragon"));no()}
 if(lvl()===NR-1&&near(PEAK.x,PEAK.y+8,22)){if(ready())return enter(giant);no()}}
async function through(p,f){inWorld=false;moving=false;sfx.gate();const w=$("#white");w.style.transition="opacity .3s";w.style.opacity=1;await new Promise(r=>setTimeout(r,350));hero=p;face=f;cam=null;goWorld();w.style.opacity=0}
const coinL=c=>{const k=ORDER.slice(0,knownAt(c.r));return k[(c.i*7+3)%k.length]};
