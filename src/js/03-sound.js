// ---- sound
let ac,buf={},cur,vid=0,wake=0;
// the files come down as soon as the page opens; only decoding needs the first tap
const RAW=Promise.all(SOUNDS.map(k=>fetch(`${ASSETS}/sound/${k}.mp3`).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>[k,b]).catch(e=>{console.error("sound "+k,e);return null})));
for(const k of IMAGES){const i=new Image();i.src=src(k)}
async function initAudio(){ac=new(window.AudioContext||webkitAudioContext)();ac.resume();await Promise.all((await RAW).filter(Boolean).map(([k,b])=>new Promise(r=>ac.decodeAudioData(b,x=>{buf[k]=x;r()},()=>{console.error("decode "+k);r()}))))}
function hush(){vid++;if(cur){try{cur.stop()}catch{}cur=null}}
async function speak(keys){hush();const me=vid;for(const k of keys){if(typeof k==="number"){await new Promise(r=>setTimeout(r,k));if(me!==vid)return;continue}
 if(!buf[k])continue;const s=ac.createBufferSource();s.buffer=buf[k];s.connect(ac.destination);cur=s;s.start();if(k[1]==="_"&&k[0]==="l")wave();
 await new Promise(r=>setTimeout(r,buf[k].duration*1000+90));if(me!==vid)return}}
// a line with the hero's name in it, or without the name when it isn't recorded
const praise=k=>buf[`${k}_${held.id}`]?`${k}_${held.id}`:k+"_any";
function tone(f,t=0,d=.12,type="triangle",g=.12,to){if(!ac)return;const o=ac.createOscillator(),v=ac.createGain(),a=ac.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,a);if(to)o.frequency.exponentialRampToValueAtTime(to,a+d);v.gain.setValueAtTime(g,a);v.gain.exponentialRampToValueAtTime(.001,a+d);o.connect(v).connect(ac.destination);o.start(a);o.stop(a+d)}
const sfx={right:()=>{tone(784,0,.12,"triangle",.14);tone(1175,.09,.3,"triangle",.14)},ask:()=>{tone(440,0,.12,"sine",.1);tone(587,.12,.2,"sine",.1)},coin:()=>{tone(988,0,.08,"square",.05);tone(1319,.07,.2,"square",.05)},hit:()=>{tone(150,0,.28,"sawtooth",.2,45);tone(900,0,.08,"square",.08,200)},power:()=>{[330,440,554,659,880].forEach((f,i)=>tone(f,i*.05,.15,"square",.06));tone(120,.3,.6,"sawtooth",.22,35)},splat:()=>tone(260,0,.5,"sawtooth",.14,50),grr:()=>{tone(95,0,.35,"sawtooth",.13,70);tone(80,.3,.4,"sawtooth",.13,55)},step:()=>tone(190,0,.05,"sine",.05),alert:()=>[660,880,660,880].forEach((f,i)=>tone(f,i*.08,.09,"square",.05)),fly:()=>tone(300,0,.4,"sine",.12,900),boing:()=>tone(420,0,.35,"sine",.18,120),tick:()=>tone(520,0,.07,"square",.06),
 win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.1,.22,"triangle",.14)),evo:()=>[392,440,494,523,587,659,784,1047].forEach((f,i)=>tone(f,i*.13,.2,"square",.05)),gate:()=>{tone(70,0,1.200,"sawtooth",.08,140);[523,784,1047,1319].forEach((f,i)=>tone(f,.5+i*.12,.4,"triangle",.12))}};
