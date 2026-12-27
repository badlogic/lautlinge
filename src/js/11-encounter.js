// ---- encounter
function encounter(L){last=L;scene("fight",async c=>{
 const first=!n(L),opts=first?[L]:shuffle([L,...near_(L).slice(0,lvl()?2:1)]);
 let busy=false,miss=0,poke=Date.now();const wild=$("#wild"),bush=$("#bush"),balls=$("#balls");
 $("#card").className="";bush.className="at";bush.style.display=first?"none":"";wild.className="at hid";wild.innerHTML=mon(L,first?false:evo(L));
 balls.innerHTML=opts.map(o=>`<button class="ball" data-o="${o}" style="--c:${INFO[o].c}" aria-label="Kugel ${o}"><b>${glyph(o,evo(o))}</b></button>`).join("");
 const cry=()=>{poke=Date.now();if(!first){bush.classList.remove("shake");void bush.offsetWidth;bush.classList.add("shake")}return c.say("l_"+L)};
 $("#hear").onclick=()=>{if(!busy)cry()};bush.onclick=wild.onclick=$("#hear").onclick;
 balls.querySelectorAll(".ball").forEach(b=>{let s=null;b.onpointerdown=e=>{if(busy)return;s=[e.clientX,e.clientY];b.setPointerCapture(e.pointerId)};
  b.onpointermove=e=>{if(s&&!busy)b.style.transform=`translate(${e.clientX-s[0]}px,${e.clientY-s[1]}px)`};
  b.onpointerup=b.onpointercancel=e=>{if(!s)return;const d=e.clientY-s[1];s=null;if(e.type==="pointercancel"||d>40){b.style.transform="";return}toss(b)}});
 async function toss(b){if(busy)return;busy=true;hush();const o=b.dataset.o,r=b.getBoundingClientRect(),from=b.style.transform||"translate(0,0)";b.style.transform="";const q=b.getBoundingClientRect(),dx=innerWidth/2-(q.left+q.width/2),dy=innerHeight*.4-(q.top+q.height/2);
  b.classList.remove("hint");sfx.fly();b.style.zIndex=30;
  const hit=`translate(${dx}px,${dy}px) scale(.55) rotate(720deg)`;
  await b.animate([{transform:from},{transform:`translate(${dx*.6}px,${dy-innerHeight*.12}px) scale(.8) rotate(400deg)`,offset:.6},{transform:hit}],{duration:620,easing:"ease-out",fill:"forwards"}).finished;
  if(!c.on())return;
  if(o===L)return got(b,dx,dy);
  miss++;save({["miss:"+L]:num("miss:"+L)+1,["due:"+L]:Math.min(3,num("due:"+L)+1),["mix:"+L+o]:num("mix:"+L+o)+1});sfx.boing();
  await b.animate([{transform:hit},{transform:"translate(0,0)"}],{duration:450,easing:"ease-in"}).finished;b.getAnimations().forEach(a=>a.cancel());b.style.zIndex="";
  if(!c.on())return;b.classList.add("hint");await c.say("l_"+o);b.classList.remove("hint");await c.say(200,"v_again");busy=false;
  if(miss>1)balls.querySelector(`[data-o="${L}"]`).classList.add("hint");await cry()}
 async function got(b,dx,dy){bush.classList.add("open");wild.classList.remove("hid");balls.querySelectorAll(".ball").forEach(x=>x!==b&&(x.style.opacity=0));
  await c.say(first?150:300,"l_"+L);wild.classList.add("suck");sfx.fly();await c.wait(480);
  b.getAnimations().forEach(a=>a.cancel());const y=dy+innerHeight*.12,p=`translate(${dx}px,${y}px) scale(.75)`;b.style.setProperty("--p",p);b.style.transform=p;
  await b.animate([{transform:`translate(${dx}px,${dy}px) scale(.55)`},{transform:p}],{duration:300,easing:"cubic-bezier(.5,0,1,1)"}).finished;
  for(let i=0;i<3;i++){await c.wait(330);b.classList.remove("wob");void b.offsetWidth;b.classList.add("wob");sfx.tick()}
  await c.wait(600);sfx.win();confetti();const was=n(L);
  save({["n:"+L]:was+1,charge:Math.min(NEED,charge()+1),rest:Math.max(0,num("rest")-1),["due:"+L]:miss?num("due:"+L):Math.max(0,num("due:"+L)-1)});
  const ev=was+1===3,card=$("#card"),draw=e=>{card.innerHTML=`<div><div class="row">${mon(L,e)}<div class="letter">${glyph(L,e)}</div></div><div class="stars">${[1,2,3].map(i=>star(i<=was+1,i===was+1)).join("")}</div></div>`};
  draw(was>=3);card.className="on";await c.say(250,was%2?pick(["v_super","v_great"]):"v_caught",150);sing(card.querySelector(".mon"));await c.say("l_"+L,250);
  if(ev){sfx.evo();card.querySelector(".mon").classList.add("flash");card.querySelector(".letter").classList.add("flash");await c.say("v_evo");draw(true);confetti(60);sfx.win();await c.say(200,"v_evo2",200);sing(card.querySelector(".mon"));await c.say("l_"+L,300)}
  goWorld()}
 await c.wait(300);if(first){wild.classList.remove("hid");await c.say("v_new",250);await cry();await c.wait(250);if(busy)return;await cry();if(!busy)balls.firstChild.classList.add("hint");if(!busy)await c.say("v_throw")}
 else{if(Math.random()<.4||num("miss:"+L)+n(L)<2)await c.say("v_who",100);if(!busy)await cry();if(!busy)await c.wait(350);if(!busy)await cry()}
 for(;;){await c.wait(1000);if(!busy&&Date.now()-poke>6500)await cry()}})}
