// Топ игроков: Firebase (анонимный вход + Firestore) через обычные запросы, без библиотек.
// Оба значения не секретные: доступ ограничивают правила из firebase/firestore.rules.
// Если их убрать, вкладка «Топ» исчезнет и приложение не будет обращаться к сети.
const FIREBASE={project:'panelka-9fb41',key:'AIzaSyAzC84_NGZL6pTUkUJF_OhLO8AapqgruKQ'};
const Net=(()=>{
 const K='my-life-net',c=FIREBASE,on=()=>!!(c.project&&c.key&&!window.claude);
 let s={};try{s=JSON.parse(localStorage.getItem(K))||{}}catch(e){}
 const save=()=>{try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}};
 const db=()=>`projects/${c.project}/databases/(default)/documents`,FS='https://firestore.googleapis.com/v1/';
 async function req(url,o={}){const a=new AbortController(),t=setTimeout(()=>a.abort(),12000);try{const r=await fetch(url,{...o,signal:a.signal}),j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(j.error?.message||r.status);e.status=r.status;throw e}return j}finally{clearTimeout(t)}}
 const post=(u,b,h={})=>req(u,{method:'POST',headers:{'content-type':'application/json',...h},body:JSON.stringify(b)});
 let legacy=false,tok='',exp=0,auth=null;
 // Один вход на устройство: повторный запуск узнаёт того же игрока
 const token=()=>tok&&Date.now()<exp?Promise.resolve(tok):auth||=(async()=>{try{
  if(s.refresh)try{const r=await req(`https://securetoken.googleapis.com/v1/token?key=${c.key}`,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:`grant_type=refresh_token&refresh_token=${encodeURIComponent(s.refresh)}`});tok=r.id_token;s.refresh=r.refresh_token;s.id=r.user_id;exp=Date.now()+(r.expires_in-120)*1000;save();return tok}catch(e){if(e.status!==400)throw e}
  const r=await post(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${c.key}`,{returnSecureToken:true});tok=r.idToken;s.refresh=r.refreshToken;s.id=r.localId;exp=Date.now()+(r.expiresIn-120)*1000;save();return tok}finally{auth=null}})();
 const enc=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,typeof v==='number'?{integerValue:String(Math.round(v))}:{stringValue:String(v)}]));
 const dec=d=>{const o={id:d.name.split('/').pop()};for(const[k,v]of Object.entries(d.fields||{}))o[k]='integerValue'in v?+v.integerValue:'timestampValue'in v?Date.parse(v.timestampValue):v.stringValue;return o};
 const me=()=>s.id||null;
 return{on,me,state:s,save,
  async publish(o){const t=await token(),name=`${db()}/players/${s.id}`,send=v=>post(`${FS}${db()}:commit`,{writes:[{update:{name,fields:enc(v)},updateTransforms:[{fieldPath:'upd',setToServerValue:'REQUEST_TIME'}]}]},{authorization:'Bearer '+t});
   if(legacy){await send(o);return false}
   // Подстраиваемся под лимиты из firebase/firestore.rules
   let old=null;try{old=dec(await req(`${FS}${name}`))}catch(e){if(e.status!==404)throw e}
   const v={...o},W=1e6;let wk=Math.floor(o.week/W),wx=Math.min(2100,o.week%W);
   if(!old){v.xp=Math.min(3000,o.xp);v.str=Math.min(60,o.str);v.bk=400}
   else{const dt=Math.max(0,Date.now()-old.upd-12e4),av=Math.floor(Math.min(800,(old.bk??800)+dt/216000)),ow=Math.floor(old.week/W),ox=old.week%W;
    v.xp=Math.min(o.xp,old.xp+av);v.bk=Math.max(0,av-Math.max(0,v.xp-old.xp)-2);
    if(wk<ow){wk=ow;wx=Math.min(2100,ox)}else if(wk===ow)wx=Math.min(wx,ox+av);
    v.str=Math.min(o.str,(old.str||0)+1+Math.floor(dt/864e5))}
   v.week=wk*W+wx;
   try{await send(v);return v.xp<o.xp}catch(e){if(e.status!==403)throw e;await send(o);legacy=true;return false}}, // старые правила в Firebase
  async remove(){if(!s.id)return;const t=await token();await post(`${FS}${db()}:commit`,{writes:[{delete:`${db()}/players/${s.id}`}]},{authorization:'Bearer '+t})},
  async top(field,min){const r=await post(`${FS}${db()}:runQuery?key=${c.key}`,{structuredQuery:{from:[{collectionId:'players'}],where:{fieldFilter:{field:{fieldPath:field},op:'GREATER_THAN_OR_EQUAL',value:{integerValue:String(min)}}},orderBy:[{field:{fieldPath:field},direction:'DESCENDING'}],limit:50}});return r.filter(x=>x.document).map(x=>dec(x.document))},
  async get(id){return dec(await req(`${FS}${db()}/players/${encodeURIComponent(id)}?key=${c.key}`))}}})();
