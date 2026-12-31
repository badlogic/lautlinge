// ---- the gate: build the word from monsters
function spell(o={}){scene("spell",async c=>{const kind=o.kind||"gate",w=o.w||gateWord(lvl())[0],pic=o.w?o.pic:gateWord(lvl())[1],myName=kind==="gate"&&w===held.id,mute=i=>myName&&!!held.mute?.includes(i),gap=o.gap??-1,given=i=>!known().includes(w[i]),snd=kind==="egg"?["s_"+w,300,"s_"+w]:buf["x_"+w]?["x_"+w,250,"w_"+w]:[...w].filter((x,i)=>!mute(i)).map(x=>"l_"+x);let at=Math.max(0,gap),busy=true,miss=0,poke=Date.now();
 const need=[...new Set([...w].filter((x,i)=>!given(i)))],extra=shuffle(known().filter(L=>!need.includes(L)&&n(L))).slice(0,Math.max(0,Math.min(4,need.length+1)-need.length)),opts=gap>=0?[w[gap],...near_(w[gap]).slice(0,2)]:kind==="egg"?[...need,...near_(w[0]).filter(x=>!need.includes(x)).slice(0,2)]:[...need,...extra],G0=kind==="gate"?"gate":kind,G1=kind==="gate"?"gateopen":kind==="chest"?"chestopen":"egg";$("#sgate").className="at "+kind;$("#pic").className=kind
 document.querySelectorAll("#guest,.heart").forEach(e=>e.remove());$("#sgate").innerHTML=`<img src="${src(G0)}">`;$("#pic").innerHTML=pic;$("#pic").style.display=kind==="egg"?"none":"";
 const slots=$("#slots"),tray=$("#tray");slots.innerHTML=[...w].map((x,i)=>gap>=0&&i!==gap||given(i)?`<div class="slot full">${glyph(x,false)}</div>`:'<div class="slot"></div>').join("");tray.innerHTML=shuffle(opts).map(L=>`<button class="tile" data-l="${L}">${mon(L)}</button>`).join("");
 const sound=()=>{poke=Date.now();const s=slots.children[at];s?.classList.remove("ring");void s?.offsetWidth;s?.classList.add("ring");return c.say("l_"+w[at])},ask=sound;
 // Two moments he can tell apart: "that one is right" (chime, green, the monsters rest), then, after a pause, "and the
 // next one?" (a question mark, the monsters wake, "Hör gut zu!", the sound). A tap during the question answers it.
 let turn=0;slots.style.setProperty("--n",w.length);
 const rest=on=>tray.classList.toggle("rest",on),question=async()=>{const me=++turn;waits=0;[...slots.children].forEach((s,i)=>{s.classList.toggle("now",i===at);if(i===at)s.innerHTML="<b>?</b>"});rest(false);tray.querySelectorAll(".tile").forEach((b,i)=>b.animate([{translate:"0 0"},{translate:"0 -3.5vmin",offset:.4},{translate:"0 0"}],{duration:420,delay:i*90,easing:"ease-out"}));sfx.ask();poke=Date.now();busy=false;
  await c.wait(350);if(busy||me!==turn)return;await c.say(me>1&&at>0?"v_next":"v_listen",250);if(busy||me!==turn)return;await sound()};
 // letters he hasn't met stand there already: each lights up and sounds, then the question goes on behind them
 const pass=async()=>{for(;at<w.length&&given(at);at++){const s=slots.children[at];s.classList.add("sing");await c.say("l_"+w[at],250);s.classList.remove("sing")}};
 // hints, everywhere: the next letter's sound at once and again while he waits, then the right monster glows
 let waits=0;const glow=()=>{const g=tray.querySelector(`[data-l="${w[at]}"]`);if(g)g.classList.add("hintt")};
 const hand=()=>{const s=slots.children[at]?.getBoundingClientRect(),t=tray.getBoundingClientRect();if(!s)return;const e=document.createElement("div");e.className="hand";e.textContent="👆";$("#spell").append(e);const x=s.left+s.width/2,y0=t.top+t.height*.45,y1=s.top+s.height*.6;e.animate([{transform:`translate(${innerWidth/2}px,${y0}px)`,opacity:0},{transform:`translate(${innerWidth/2}px,${y0}px)`,opacity:1,offset:.2},{transform:`translate(${innerWidth/2}px,${y0}px) scale(.8)`,opacity:1,offset:.32},{transform:`translate(${x}px,${y1}px)`,opacity:1,offset:.8},{transform:`translate(${x}px,${y1}px)`,opacity:0}],{duration:1900,easing:"ease-in-out"}).onfinish=()=>e.remove()};
 $("#pic").onclick=()=>{if(!busy){poke=Date.now();c.say(...snd)}};$("#sgate").onclick=()=>{if(!busy&&kind!=="gate"){poke=Date.now();c.say(...snd)}};$("#hear2").onclick=()=>{if(!busy)ask()};
 tray.querySelectorAll(".tile").forEach(b=>b.onclick=async()=>{if(busy)return;poke=Date.now();const L=b.dataset.l;
  tray.querySelectorAll(".hintt").forEach(x=>x.classList.remove("hintt"));
  turn++;if(L!==w[at]){miss++;slip(w[at],L);busy=true;sfx.boing();b.classList.add("no");await c.say("l_"+L);b.classList.remove("no");await c.say(150,"v_again");busy=false;waits=0;if(miss>1)glow();await ask();return}
  busy=true;miss=0;const s=slots.children[at],f=b.getBoundingClientRect(),t=s.getBoundingClientRect(),g=b.cloneNode(true);g.style.cssText=`position:fixed;left:${f.left}px;top:${f.top}px;width:${f.width}px;z-index:30`;document.body.append(g);sfx.fly();
  await g.animate([{transform:"none"},{transform:`translate(${(t.left+t.width/2-f.left-f.width/2)}px,${t.top+t.height/2-f.top-f.height/2}px) scale(.6)`}],{duration:380,easing:"ease-in-out"}).finished;g.remove();if(!c.on())return;
  s.innerHTML=glyph(L,false);s.classList.remove("now","ring");s.classList.add("full","good");at=gap>=0?w.length:at+1;sfx.right();rest(true);await c.wait(320);await c.say("l_"+L);
  if(at<w.length){await c.wait(750);s.classList.remove("good");await pass()}
  if(at<w.length)return question();
  await c.wait(600);tray.innerHTML="";slots.querySelectorAll(".good").forEach(x=>x.classList.remove("good"));await c.wait(300);for(let i=0;i<w.length;i++){slots.children[i].classList.add("sing");await c.say(mute(i)?180:"l_"+w[i]);slots.children[i].classList.remove("sing")}
  [...slots.children].forEach((x,i)=>setTimeout(()=>x.classList.add("sing"),i*120));await c.say(150,...snd,250);
  sfx.gate();$("#sgate").classList.add("flash");await c.wait(900);$("#sgate").classList.remove("flash");$("#sgate").innerHTML=`<img src="${src(G1)}">`;$("#pic").style.display="none";confetti(80);
  if(kind==="chest"){did("chest");pay(2);return cheers(c,2,["v_treasure"])}
  if(kind==="egg"){$("#sgate").innerHTML=`<div class="baby">${mon(w[0],false)}${mon(w[1],false)}</div>`;did("egg");save({["egg:"+w]:1});pay(1);return cheers(c,1,["v_hatch",150,"s_"+w])}
  if(w==="mama"||myName){const g=document.createElement("img");g.id="guest";g.src=src(myName?look_("cheer"):w);if(myName)g.classList.add("fab");$("#spell").append(g);g.animate([{transform:"scale(.1)"},{transform:"scale(1.15) rotate(6deg)",offset:.7},{transform:"none"}],{duration:700,easing:"ease-out"});g.animate([{rotate:"-5deg"},{rotate:"5deg"}],{duration:420,iterations:Infinity,direction:"alternate",delay:700});
   for(let i=0;i<14;i++){const k=document.createElement("img");k.className="heart";k.src=src("heart");$("#spell").append(k);const a=i/14*6.28;k.animate([{transform:"scale(0)",opacity:1},{transform:`translate(${Math.cos(a)*38}vmin,${Math.sin(a)*30-8}vmin) scale(1)`,opacity:1,offset:.6},{transform:`translate(${Math.cos(a)*44}vmin,${Math.sin(a)*34-24}vmin) scale(.6)`,opacity:0}],{duration:1900,delay:300+i*70,fill:"both",easing:"ease-out"}).onfinish=()=>k.remove()}
   await c.say(500,myName?praise("v_name"):"w_mama",700)}
  const L0=known().length;save({lvl:lvl()+1,charge:0});const more=known().length>L0;await c.say("v_open");
  await c.wait(300);$("#white").style.transition="opacity .5s";$("#white").style.opacity=1;await c.wait(550);{const k=lvl();hero=birth(k);face="u";cam=null}goWorld(more?["v_new","v_grass"]:["v_grass"]);$("#white").style.opacity=0});
 rest(true);await c.wait(400);await c.say(...(kind==="gate"?[lvl()<1?"v_spell":200]:say1(kind,300)),...snd,500);await pass();await question();
 for(;;){await c.wait(1000);if(!busy&&at<w.length&&Date.now()-poke>6500){poke=Date.now();if(++waits>1)glow();else hand();await ask()}}})}
