// ---- saved state: in this browser. A link ending in #save=… brings a save along (parents' page: copy it there).
const STORE="lautlinge";
let S={};try{S=JSON.parse(localStorage.getItem(STORE))||{}}catch{}
const packSave=()=>btoa(JSON.stringify(S)).replaceAll("+","-").replaceAll("/","_").replaceAll("=","");
const unpackSave=t=>{try{const o=JSON.parse(atob(t.replaceAll("-","+").replaceAll("_","/")));return Object.fromEntries(Object.entries(o).filter(([k,v])=>/^[\w:]{1,24}$/.test(k)&&Number.isFinite(v)))}catch{return null}};
const num=k=>Number(S[k])||0;
function save(o){S={...S,...o};try{localStorage.setItem(STORE,JSON.stringify(S))}catch(e){console.warn(e)}}
const lvl=()=>{const l=Math.min(NR-1,num("lvl"));return l===5&&num("king")?6:l},charge=()=>Math.min(NEED,num("charge")),n=L=>num("n:"+L),evo=L=>n(L)>=3;
const known=()=>[...ORDER.slice(0,knownAt(lvl())),...(held.extra&&lvl()>=9?held.extra:"")];
const shown=()=>[...ORDER].filter(L=>!EXTRA.includes(L)||held.extra===L||n(L)); // the letters this hero has or may still meet
const pick=a=>a[Math.random()*a.length|0],shuffle=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
