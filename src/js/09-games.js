// ---- the second land's games. Each is a thing standing in the world; each pays gems for the gate.
const PICS={hase:"🐰",hose:"👖",haus:"🏠",mama:0,oma:"👵",lama:"🦙",limo:"🥤",salami:SALAMI,sofa:"🛋️",nase:"👃",ananas:"🍍",fabian:0,banane:"🍌",rose:"🌹",esel:"🫏",uhu:"🦉",ufo:"🛸",bus:"🚌",ball:"⚽",baum:"🌳",nuss:"🥜",melone:"🍉",sonne:"☀️",affe:"🐵",maus:"🐭",blume:"🌷",boot:"🚤",rabe:0};
delete PICS.rabe;PICS.mama=`<img class="photo" src="${src("mama")}">`;PICS.fabian=heroPic(HEROES[0]);
const spellable=()=>{const k=known().filter(n);return Object.keys(PICS).filter(w=>[...w].every(c=>k.includes(c)))};
const SYL=["ma","mi","mo","la","li","lo","sa","so","na","ne","no","fa","fe","ba","be","bo","ra","ro","ru","nu"];
const NEEDS={balloon:6,chest:7,egg:8,sign:9}; // the region that brings each game in
// the letters he takes for this one come first among the wrong ones
const near_=L=>known().filter(x=>x!==L&&n(x)&&!twins(x,L)).map(x=>[x,num("mix:"+L+x)+num("mix:"+x+L)+Math.random()*2]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
const wanted=()=>{const k=known().filter(n);return pick(k.flatMap(L=>Array(1+2*Math.min(3,num("due:"+L))).fill(L)))};
const pay=k=>save({charge:Math.min(NEED,charge()+k)});
const say1=(key,...more)=>num("did:"+key)>1?more:["v_"+key,...more];
const did=key=>save({["did:"+key]:num("did:"+key)+1});
function slip(L,x){save({["miss:"+L]:num("miss:"+L)+1,["due:"+L]:Math.min(3,num("due:"+L)+1),["mix:"+L+x]:num("mix:"+L+x)+1})}
async function cheers(c,gems,word){sfx.win();save({coins:num("coins")+5});confetti(80);const e=document.createElement("div");e.className="won";e.innerHTML=Array(gems).fill('<i class="gem on"></i>').join("");$(".scene.on").append(e);await c.say(200,...word);await c.wait(500);e.remove();goWorld()}
const PLAY={
 balloon(){scene("pop",async c=>{const L=wanted(),others=near_(L).slice(0,4),box=$("#sky");let got=0,on=true,poke=Date.now();box.innerHTML="";const bar=()=>$("#pops").innerHTML=Array.from({length:6},(_,i)=>star(i<got)).join("");bar();
  $("#hear4").onclick=()=>{poke=Date.now();c.say("l_"+L)};
  function fly(){const good=Math.random()<.45||!others.length,x=good?L:pick(others),low=evo(x)&&Math.random()<.5,b=document.createElement("button"),col=pick(["#ff5a5a","#ffb02e","#35c26b","#2f9bff","#b06cf0","#ff7ac0"]);b.className="balloon";b.style.setProperty("--c",col);b.style.left=16+Math.random()*68+"%";b.innerHTML=glyph(x,low);b.setAttribute("aria-label",x);box.append(b);
   const T=7600+Math.random()*2200,a=b.animate([{transform:"translate(-50%,0)"},{transform:`translate(calc(-50% + ${(Math.random()-.5)*16}vmin),-65vh)`,offset:.5},{transform:"translate(-50%,-135vh)"}],{duration:T,easing:"linear"});a.onfinish=()=>b.remove();
   b.onpointerdown=async()=>{if(!on||b.dead)return;poke=Date.now();if(x===L){b.dead=1;a.pause();got++;bar();tone(700,0,.05,"square",.12);tone(1200,.03,.06,"square",.08);b.classList.add("bang");setTimeout(()=>b.remove(),260);if(got>=6){on=false;did("balloon");save({["due:"+L]:Math.max(0,num("due:"+L)-1)});pay(1);await c.wait(300);box.innerHTML="";return cheers(c,1,[pick(["v_super","v_great"]),"l_"+L])}if(!cur)c.say("l_"+L)}
    else{slip(L,x);b.dead=1;setTimeout(()=>b.dead=0,900);sfx.boing();b.classList.add("no");setTimeout(()=>b.classList.remove("no"),650);await c.say("l_"+x,250,"l_"+L)}}}
  await c.wait(300);(async()=>{await c.wait(500);while(on){fly();await c.wait(820)}})();await c.say(...say1("balloon","l_"+L,300,"l_"+L));
  while(on){await c.wait(1000);if(on&&Date.now()-poke>6000){poke=Date.now();await c.say("l_"+L)}}})},
 chest(){const ws=spellable().filter(w=>w.length>2&&w!==PLAY.w),w=PLAY.w=pick(ws.length?ws:["mama"]);spell({kind:"chest",w,pic:PICS[w],gap:pick([...w].map((x,i)=>i).filter(i=>w[i]!==w[i+1]&&w[i]!==w[i-1]&&!/au/.test(w.slice(Math.max(0,i-1),i+2).replace(/^[^a].?$/,""))))})},
 egg(){const k=known().filter(n),s=SYL.filter(x=>x!==PLAY.s&&buf["s_"+x]&&[...x].every(c=>k.includes(c))),f=s.filter(x=>!num("egg:"+x)),w=PLAY.s=pick(f.length?f:s.length?s:["ma"]);spell({kind:"egg",w,pic:""})},
 // a written word, three pictures: nobody says the word until he has read it
 sign(){scene("read",async c=>{const ws=spellable(),w=pick(ws.filter(x=>x!==PLAY.r&&x.length<7)),near=shuffle(ws.filter(x=>x!==w)).sort((a,b)=>(b[0]===w[0])-(a[0]===w[0])).slice(0,2);PLAY.r=w;let busy=true,miss=0,poke=Date.now();
  const line=$("#line"),row=$("#cards");$("#post").src=src("sign");line.innerHTML=[...w].map((x,i)=>`<button class="rl" data-i="${i}">${glyph(x,false)}</button>`).join("");row.innerHTML=shuffle([w,...near]).map(x=>`<button class="pcard" data-w="${x}">${PICS[x]}</button>`).join("");
  const blend=async()=>{poke=Date.now();for(const b of line.children){b.classList.add("sing");await c.say("l_"+w[b.dataset.i]);b.classList.remove("sing")}};
  $("#hear5").onclick=()=>{if(!busy)blend()};for(const b of line.children)b.onclick=()=>{if(!busy){poke=Date.now();b.classList.add("sing");setTimeout(()=>b.classList.remove("sing"),700);c.say("l_"+w[b.dataset.i])}};
  for(const b of row.children)b.onclick=async()=>{if(busy)return;busy=true;poke=Date.now();const x=b.dataset.w;if(x===w){b.classList.add("yes");did("sign");pay(2);for(const l of line.children)l.classList.add("sing");await c.say((buf["x_"+w]?"x_":"w_")+w,200);return cheers(c,2,["v_right","w_"+w])}
   miss++;sfx.boing();b.classList.add("no");await c.say("w_"+x,150,"v_oops");b.classList.remove("no");b.classList.add("dim");await blend();if(miss>1)row.querySelector(`[data-w="${w}"]`).classList.add("hintc");busy=false};
  await c.wait(300);await c.say(...say1("sign",200));busy=false;await blend();for(;;){await c.wait(1000);if(!busy&&Date.now()-poke>11000)await blend()}})}};
function party(line){scene("party",async c=>{$("#dance").innerHTML=team().map((L,i)=>`<div style="animation-delay:${-i*.13}s">${mon(L)}</div>`).join("");$("#pfab").src=src(look_("cheer"));$("#pdra").src=src("d_out");$("#pma").src=src("mama");const b=$("#pgo");b.hidden=true;b.onclick=()=>goWorld();
 (async()=>{const N=[523,523,784,784,880,880,784,0,698,698,659,659,587,587,523,0];for(let r=0;r<4;r++)for(const f of N){if(f){tone(f,0,.2,"triangle",.07);tone(f/2,0,.18,"square",.02)}await c.wait(230)}})();
 (async()=>{for(let i=0;i<9;i++){confetti(60);await c.wait(1300)}})();await c.wait(600);await c.say(line||praise("v_party"));await c.wait(1500);b.hidden=false})}
