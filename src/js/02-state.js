// ---- saved state: in this browser. A link ending in #save=… brings a save along (parents' page: copy it there).
let STORE="lautlinge"; // "lautlinge-test" while playtesting: the child's save is never touched then
let S={};try{S=JSON.parse(localStorage.getItem(STORE))||{}}catch{}
const packSave=()=>btoa(JSON.stringify(S)).replaceAll("+","-").replaceAll("/","_").replaceAll("=","");
const unpackSave=t=>{try{const o=JSON.parse(atob(t.replaceAll("-","+").replaceAll("_","/")));return Object.fromEntries(Object.entries(o).filter(([k,v])=>/^[\w:]{1,24}$/.test(k)&&Number.isFinite(v)))}catch{return null}};
const num=k=>Number(S[k])||0;
function save(o){S={...S,...o};try{localStorage.setItem(STORE,JSON.stringify(S))}catch(e){console.warn(e)}}
const lvl=()=>{const l=Math.min(NR-1,num("lvl"));return l===5&&num("king")?6:l===11&&num("dragon")?12:l},charge=()=>Math.min(NEED,num("charge")),n=L=>num("n:"+L),evo=L=>n(L)>=3;
const known=()=>[...ORDER].slice(0,knownAt(lvl()));
const twins=(a,b)=>CLOSE[a]===b&&!(evo(a)&&evo(b));
const pick=a=>a[Math.random()*a.length|0],shuffle=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
