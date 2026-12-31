// Встроенная музыка и звуки создаются на лету. Свою мелодию можно выбрать из файла: она хранится только на устройстве.
const Sound=(()=>{
 const KEY='my-life-sound';let on={music:true,fx:true,tr:'calm',vol:50},own=null,ownName='',def=null,defName='Основная',defId='',hid=false,woke=false,ac=null,mus,fx,next=0,step=0,timer=0;
 try{Object.assign(on,JSON.parse(localStorage.getItem(KEY)))}catch(e){}
 const hz=n=>440*2**((n-69)/12), BEAT=60/76/2; // восьмые
 function note(c,out,n,t,d,v,type){const o=c.createOscillator(),a=c.createGain();o.type=type;o.frequency.value=hz(n);a.gain.setValueAtTime(0.0001,t);a.gain.linearRampToValueAtTime(v,t+Math.min(.03,d/4));a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(out);o.start(t);o.stop(t+d+.02)}
 // Фа мажор: F, Dm, Bb, C и вариант с Am, Gm
 const CH=[[53,57,60,64],[50,57,60,65],[46,53,58,62],[48,55,58,64],[53,57,60,64],[45,52,57,60],[43,50,58,62],[48,55,60,64]];
 const MEL=['72.. 74 72 69 ..','69.. 72 69 65 ..','70 72 74.. 77 74','72.... 67 69 70','72.. 77 76 72 ..','69 72 76.. 72 ..','74 72 70 67.. 70','72........'].map(b=>{const r=[];for(const w of b.match(/\d+\.*|\.+/g)){if(w[0]!=='.')r.push(+w.slice(0,2));for(const _ of w.replace(/\d/g,''))r.push(0)}while(r.length<8)r.push(0);return r.slice(0,8)});
 function bar8(c,out,s,t){ // одна восьмая
  const bar=(s>>3)%8,i=s%8,round=(s>>6)%3,h=CH[bar];
  if(i===0){note(c,out,h[0],t,BEAT*7,.1,'triangle');for(const n of h.slice(1))note(c,out,n,t,BEAT*7.5,.035,'sine')}
  if(i===4)note(c,out,h[0]+7,t,BEAT*3,.05,'triangle');
  if(i%2)note(c,out,h[1+(i>>1)%3]+12,t,BEAT*1.6,.035,'triangle');
  const m=MEL[bar][i];if(m&&round)note(c,out,m,t,BEAT*2.4,round===2?.05:.065,round===2?'sine':'triangle')}
 // Бодрая мелодия: до мажор, прыгающий бас
 const B2=60/118/2,C2=[[48,60,64,67],[45,60,64,69],[41,60,65,69],[43,59,62,67],[48,60,64,67],[52,59,64,67],[41,60,65,69],[43,62,65,71]];
 const M2=[[76,0,79,76,84,0,79,0],[81,0,79,76,0,72,76,0],[77,0,81,0,84,81,77,0],[79,0,0,74,79,81,83,0],[84,0,83,84,79,0,76,79],[83,0,79,0,76,0,79,0],[81,79,77,0,72,0,77,81],[79,0,74,0,71,0,74,0]];
 function fun8(c,out,s,t){const bar=(s>>3)%8,i=s%8,round=(s>>6)%3,h=C2[bar];
  note(c,out,h[0]+(i%2?12:0),t,B2*.8,.09,'triangle');
  if(i%2)for(const n of h.slice(1))note(c,out,n,t,B2*.7,.012,'square');
  if(i===0||i===4)note(c,out,36,t,.12,.12,'sine');if(i===2||i===6)note(c,out,96,t,.03,.012,'square');
  const m=M2[bar][i];if(m&&round!==2)note(c,out,m,t,B2*1.5,round?.018:.022,'square');if(round===2)note(c,out,h[1+i%3]+12,t,B2,.03,'triangle')}
 const cur=()=>on.tr==='own'&&own?'own':on.tr==='def'&&def?'def':on.tr==='fun'?'fun':'calm',trk=()=>cur()==='own'?own:cur()==='def'?def:null,isOwn=()=>!!trk(),vol=()=>Math.max(0,Math.min(100,+on.vol||0))/50;
 const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(on))}catch(e){}};
 function tick(){if(!ac||ac.state!=='running'||!on.music||isOwn())return;const f=on.tr==='fun';if(next<ac.currentTime)next=ac.currentTime+.08;while(next<ac.currentTime+.6){(f?fun8:bar8)(ac,mus,step++,next);next+=f?B2:BEAT}}
 function sync(){if(ac)mus.gain.setTargetAtTime(on.music&&!isOwn()?2*vol():0,ac.currentTime,.05);
  for(const a of[own,def]){if(!a)continue;a.volume=Math.min(1,.35*vol());
  if(on.music&&a===trk()&&woke&&!hid&&!document.hidden){if(a.paused)a.play().catch(()=>{})}else a.pause()}}
 // Хранилище своей мелодии
 const db=()=>new Promise((ok,no)=>{const r=indexedDB.open('my-life-music',1);r.onupgradeneeded=()=>r.result.createObjectStore('m');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
 const io=async(mode,fn)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction('m',mode),r=fn(t.objectStore('m'));t.oncomplete=()=>{d.close();ok(r.result)};t.onerror=t.onabort=()=>{d.close();no(t.error)}})};
 const mk=rec=>mkA(URL.createObjectURL(new Blob([rec.b],{type:rec.type||'audio/mpeg'})));
 const mkA=(u,ms=10000)=>new Promise((ok,no)=>{const a=new Audio();a.loop=true;a.preload='auto';
  const to=setTimeout(()=>fin(false),ms),fin=g=>{clearTimeout(to);a.onloadedmetadata=a.onerror=null;if(g)ok(a);else{if(u.startsWith('blob:'))URL.revokeObjectURL(u);no(Error('audio'))}};
  a.onloadedmetadata=()=>fin(true);a.onerror=()=>fin(false);a.src=u;a.load()});
 const drop=()=>{if(own){own.pause();URL.revokeObjectURL(own.src);own=null;ownName=''}};
 const put1=(a,rec)=>{drop();own=a;ownName=rec.n};
 // Музыка по умолчанию для всех: файл default-music.mp3 в корне проекта, подпись в default-music.txt
 const get=(u,type)=>new Promise((ok,no)=>{const x=new XMLHttpRequest();x.open('GET',u);x.responseType=type;x.onload=()=>(x.status===200||x.status===0)&&x.response?ok(x.response):no(Error(u));x.onerror=()=>no(Error(u));x.send()});
 const loadDef=async()=>{try{
  if(location.protocol==='file:'){def=await mkA('default-music.mp3',5000);defId='d'+Math.round(def.duration*10)}
  else{const b=await get('default-music.mp3','arraybuffer');def=await mk({b,type:'audio/mpeg'});defId='d'+b.byteLength}
  try{const t=String(await get('default-music.txt','text')).trim();if(t&&t[0]!=='<')defName=t.slice(0,200)}catch(e){}
  if(on.dv!==defId){on.dv=defId;on.tr='def';keep()}}catch(e){def=null}};
 const ready=Promise.all([loadDef(),io('readonly',s=>s.get('own')).then(async rec=>{if(rec&&!own)put1(await mk(rec),rec);sync()}).catch(()=>{})]).then(sync);
 function wake(){woke=true;sync();if(document.hidden||!(on.music||on.fx))return;try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();mus=ac.createGain();fx=ac.createGain();mus.gain.value=on.music&&!isOwn()?2*vol():0;fx.gain.value=1.5;mus.connect(ac.destination);fx.connect(ac.destination)}if(ac.state!=='running')ac.resume().catch(()=>{});if(!timer)timer=setInterval(tick,150)}catch(e){ac=null}}
 for(const ev of['pointerup','keydown','click'])addEventListener(ev,wake,true); // браузер разрешает звук только после касания
 document.addEventListener('visibilitychange',()=>{sync();if(!ac)return;if(document.hidden)ac.suspend().catch(()=>{});else wake()});
 const FX={tap:[[72,0,.07,.05]],done:[[72,0,.12,.09],[76,.08,.12,.09],[79,.16,.28,.09]],coin:[[83,0,.08,.08],[88,.08,.35,.08]],spend:[[67,0,.12,.08],[62,.11,.22,.08]],buy:[[67,0,.1,.08],[72,.09,.1,.08],[76,.18,.1,.08],[84,.27,.35,.08]],level:[[65,0,.14,.1],[69,.13,.14,.1],[72,.26,.14,.1],[77,.39,.6,.1],[81,.39,.6,.07],[84,.39,.6,.06]],del:[[60,0,.1,.06],[55,.09,.16,.06]]};
 return{on,bar8,BEAT,ready,own:()=>ownName,playing:()=>!!trk()&&!trk().paused,
  track:cur,def:()=>def?defName:'',home:()=>def?'def':'calm',
  set(tr){on.tr=tr;on.music=true;step=0;keep();wake();sync()},
  volume(v){on.vol=v;keep();sync()},
  bg(h){hid=h;sync()},
  async load(file){const rec={n:String(file.name||'Моя мелодия').replace(/\.[^.]+$/,'').slice(0,60),type:file.type,b:await file.arrayBuffer()};const a=await mk(rec);put1(a,rec);this.set('own');
   try{await io('readwrite',s=>s.put(rec,'own'));return true}catch(e){return false}},
  async forget(){drop();if(on.tr==='own')on.tr=def?'def':'calm';keep();sync();try{await io('readwrite',s=>s.delete('own'))}catch(e){}},play(k,wait=0){if(!on.fx||!ac||document.hidden)return;for(const[n,t,d,v]of FX[k])note(ac,fx,n,ac.currentTime+.01+wait+t,d,v,'square')},
  toggle(k){on[k]=!on[k];keep();wake();sync();if(k==='fx')this.play('tap')},state:()=>ac?.state}
})();
window.sndBg=h=>Sound.bg(h);
