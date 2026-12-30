// ---- playtesting, hidden: three quick taps on the start screen's top left corner. It has a save of its own.
const PLACES=["Wiese","Wald","Strand","Schnee","Vulkan","Schloss","Kristalle","Süßigkeiten","Dschungel","Wolken","Mond","Drachenberg","Meer","Ritterburg","Pilzwald","Steinriese"];
const GAMES=[["raven","Rabe"],["octo","Krake"],["ghost","Gespenst"],["giant","Steinriese"],["drum","Silben-Trommel"],["rhyme","Reime"],["memory","Paare"],["race","Ringe fliegen"],["house","Baumhaus"],["grummel","Grummel"],["king","König"],["dragon","Drache"],["balloon","Ballons"],["chest","Truhe"],["egg","Ei"],["sign","Schild"],["party","Fest"]];
let testing=false,corner=[];
$("#corner").onpointerdown=()=>{const t=Date.now();corner=corner.filter(x=>t-x<1500);corner.push(t);if(corner.length>2){corner=[];lab()}};
function testSave(k,full){const o={lvl:k,charge:full?NEED:0,coins:250,wins:3,rest:9,king:k>5?1:0,dragon:k>11?1:0};[...ORDER].slice(0,k?knownAt(k-1):0).forEach(L=>o["n:"+L]=3);if(k>11)o["did:land3"]=1;for(const g of ["balloon","chest","egg","sign"])if(k>=NEEDS[g])o["did:"+g]=2;return o}
function begin(o){if(!testing){testing=true;STORE="lautlinge-test";$("#test").hidden=false}S={};save(o);hero=null;trail=[];rob=null;grum=null;last=null;gone.clear();used.clear()}
async function wakeUp(){if(!SPR.grass5||!ac)await Promise.all([initAudio(),loadSprites()])}
function lab(){inWorld=false;scene("lab",()=>{let full=false,news=false;const box=$("#labbox");
 box.innerHTML=`<h2>Testen</h2><p>Eigener Spielstand: Fabians Fortschritt bleibt, wie er ist. Zurück zum echten Spiel mit „Test beenden“.</p><h3>Gebiet</h3><div>${PLACES.map((p,k)=>`<button class="b" data-r="${k}">${k+1} ${p}</button>`).join("")}</div><label><input type="checkbox" id="labfull"> Tor sofort wach (5 Edelsteine)</label><label><input type="checkbox" id="laball"> Alle neuen Spiele schon freigeschaltet</label><h3>Direkt spielen</h3><div>${GAMES.map(([k,t])=>`<button class="b" data-g="${k}">${t}</button>`).join("")}</div><button class="b" id="labend" style="background:#ffdcd6">Test beenden</button>`;
 const opened=()=>$("#laball").checked?Object.fromEntries([...NEWER.map(k=>["did:"+k,2]),["did:raven",1]]):{};
 box.querySelectorAll("[data-r]").forEach(b=>b.onclick=async()=>{b.textContent="…";await wakeUp();begin({...testSave(+b.dataset.r,$("#labfull").checked),...opened()});goWorld()});
 box.querySelectorAll("[data-g]").forEach(b=>b.onclick=async()=>{const g=b.dataset.g;b.textContent="…";await wakeUp();if(!testing||!num("lvl"))begin({...testSave(14),...opened()});if(!hero)hero=birth(lvl());mood();if(g==="raven")rob={x:hero.x,y:hero.y,L:pick(team()),st:"flee",rest:9};
  g==="giant"?giant():g==="house"?house():g==="party"?party():g==="grummel"?duel():["raven","king","dragon"].includes(g)?duel(g):PLAY[g]()});
 $("#labend").onclick=()=>location.reload()})}
$("#test").onclick=lab;
