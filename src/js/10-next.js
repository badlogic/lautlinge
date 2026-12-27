// ---- which letter: unmet first, then those missed and those caught least, never twice in a row
function next(){const k=known(),fresh=k.find(L=>!n(L));if(fresh)return fresh;const c=k.filter(L=>L!==last).map(L=>[L,1+2*num("due:"+L)+Math.max(0,3-n(L))]);let r=Math.random()*c.reduce((a,x)=>a+x[1],0);for(const[L,w]of c)if((r-=w)<0)return L;return c[0][0]}
