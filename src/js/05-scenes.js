// ---- scenes: each owns its waits; a later scene drops the earlier one's
let run=0;const never=new Promise(()=>{});
function scene(id,fn){const me=++run,on=()=>me===run;hush();document.querySelectorAll(".scene").forEach(s=>s.classList.toggle("on",s.id===id));
 fn({on,wait:ms=>new Promise(r=>setTimeout(()=>on()&&r(),ms)),say:async(...k)=>{await speak(k);return on()?undefined:never}})}
