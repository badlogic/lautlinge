// ---- the gate: build the word from monsters
function spell(o={}){scene("spell",async c=>{const kind=o.kind||"gate",w=o.w||WORDS[lvl()][0],pic=o.w?o.pic:WORDS[lvl()][1],help=kind==="gate"?lvl()<3:kind==="egg"&&num("did:egg")<3,gap=o.gap??-1,snd=kind==="egg"?["s_"+w,300,"s_"+w]:["x_"+w,250,"w_"+w];let at=Math.max(0,gap),busy=true,miss=0,poke=Date.now();
 const need=[...new Set(w)],extra=shuffle(known().filter(L=>!need.includes(L)&&n(L))).slice(0,Math.max(0,Math.min(4,need.length+1)-need.length)),opts=gap>=0?[w[gap],...near_(w[gap]).slice(0,2)]:kind==="egg"?[...need,...near_(w[0]).filter(x=>!need.includes(x)).slice(0,2)]:[...need,...extra],G0=kind==="gate"?"gate":kind,G1=kind==="gate"?"gateopen":kind==="chest"?"chestopen":"egg";$("#sgate").className="at "+kind;$("#pic").className=kind
 document.querySelectorAll("#guest,.heart").forEach(e=>e.remove());$("#sgate").innerHTML=`<img src="${src(G0)}">`;$("#pic").innerHTML=pic;$("#pic").style.display=kind==="egg"?"none":"";
 const slots=$("#slots"),tray=$("#tray");slots.innerHTML=[...w].map((x,i)=>gap>=0&&i!==gap?`<div class="slot full">${glyph(x,false)}</div>`:'<div class="slot"></div>').join("");tray.innerHTML=shuffle(opts).map(L=>`<button class="tile" data-l="${L}">${mon(L)}</button>`).join("");
 const mark=()=>[...slots.children].forEach((s,i)=>s.classList.toggle("now",i===at)),ask=()=>{poke=Date.now();return c.say("l_"+w[at])};
 $("#pic").onclick=()=>{if(!busy){poke=Date.now();c.say(...snd)}};$("#sgate").onclick=()=>{if(!busy&&kind!=="gate"){poke=Date.now();c.say(...snd)}};$("#hear2").onclick=()=>{if(!busy)(kind==="gate"||miss?ask():c.say(...snd))};
 tray.querySelectorAll(".tile").forEach(b=>b.onclick=async()=>{if(busy)return;poke=Date.now();const L=b.dataset.l;
  tray.querySelectorAll(".hintt").forEach(x=>{x.classList.remove("hintt");x.style.filter=""});
  if(L!==w[at]){miss++;slip(w[at],L);busy=true;sfx.boing();b.classList.add("no");await c.say("l_"+L);b.classList.remove("no");await c.say(150,"v_again");busy=false;if(miss>1){const g=tray.querySelector(`[data-l="${w[at]}"]`);g.classList.add("hintt");g.style.filter="drop-shadow(0 0 3vmin #ffef3a) brightness(1.15)"}await ask();return}
  busy=true;miss=0;const s=slots.children[at],f=b.getBoundingClientRect(),t=s.getBoundingClientRect(),g=b.cloneNode(true);g.style.cssText=`position:fixed;left:${f.left}px;top:${f.top}px;width:${f.width}px;z-index:30`;document.body.append(g);sfx.fly();
  await g.animate([{transform:"none"},{transform:`translate(${(t.left+t.width/2-f.left-f.width/2)}px,${t.top+t.height/2-f.top-f.height/2}px) scale(.6)`}],{duration:380,easing:"ease-in-out"}).finished;g.remove();if(!c.on())return;
  s.innerHTML=glyph(L,false);s.classList.add("full");at=gap>=0?w.length:at+1;mark();sing(b.firstChild);await c.say("l_"+L);
  if(at<w.length){busy=false;if(help){await c.wait(150);if(!busy)await ask()}return}
  tray.innerHTML="";await c.wait(300);for(let i=0;i<w.length;i++){slots.children[i].classList.add("sing");await c.say("l_"+w[i]);slots.children[i].classList.remove("sing")}
  [...slots.children].forEach((x,i)=>setTimeout(()=>x.classList.add("sing"),i*120));await c.say(150,...snd,250);
  sfx.gate();$("#sgate").classList.add("flash");await c.wait(900);$("#sgate").classList.remove("flash");$("#sgate").innerHTML=`<img src="${src(G1)}">`;$("#pic").style.display="none";confetti(80);
  if(kind==="chest"){did("chest");pay(2);return cheers(c,2,["v_treasure"])}
  if(kind==="egg"){$("#sgate").innerHTML=`<div class="baby">${mon(w[0],false)}${mon(w[1],false)}</div>`;did("egg");save({["egg:"+w]:1});pay(1);return cheers(c,1,["v_hatch",150,"s_"+w])}
  if(w==="mama"||w==="fabian"){const g=document.createElement("img");g.id="guest";g.src=src(w==="mama"?w:"cheer");if(w==="fabian")g.classList.add("fab");$("#spell").append(g);g.animate([{transform:"scale(.1)"},{transform:"scale(1.15) rotate(6deg)",offset:.7},{transform:"none"}],{duration:700,easing:"ease-out"});g.animate([{rotate:"-5deg"},{rotate:"5deg"}],{duration:420,iterations:Infinity,direction:"alternate",delay:700});
   for(let i=0;i<14;i++){const k=document.createElement("img");k.className="heart";k.src=src("heart");$("#spell").append(k);const a=i/14*6.28;k.animate([{transform:"scale(0)",opacity:1},{transform:`translate(${Math.cos(a)*38}vmin,${Math.sin(a)*30-8}vmin) scale(1)`,opacity:1,offset:.6},{transform:`translate(${Math.cos(a)*44}vmin,${Math.sin(a)*34-24}vmin) scale(.6)`,opacity:0}],{duration:1900,delay:300+i*70,fill:"both",easing:"ease-out"}).onfinish=()=>k.remove()}
   await c.say(500,w==="mama"?"w_mama":"v_name",700)}
  const L0=known().length;save({lvl:lvl()+1,charge:0});const more=known().length>L0;await c.say("v_open");
  await c.wait(300);$("#white").style.transition="opacity .5s";$("#white").style.opacity=1;await c.wait(550);{const k=lvl();hero=birth(k);face="u";cam=null}goWorld(more?["v_new","v_grass"]:["v_grass"]);$("#white").style.opacity=0});
 mark();await c.wait(400);await c.say(...(kind==="gate"?[lvl()<2?"v_spell":300]:say1(kind,300)),...snd,350);busy=false;if(help)await ask();
 for(;;){await c.wait(1000);if(!busy&&at<w.length&&Date.now()-poke>8000){if(help)await ask();else{poke=Date.now();await c.say(snd[0])}}}})}
