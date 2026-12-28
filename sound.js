// Музыка и звуки создаются на лету, без аудиофайлов.
const Sound=(()=>{
 const KEY='my-life-sound';let on={music:true,fx:true},ac=null,mus,fx,next=0,step=0,timer=0;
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
 function tick(){if(!ac||ac.state!=='running'||!on.music)return;if(next<ac.currentTime)next=ac.currentTime+.08;while(next<ac.currentTime+.6){bar8(ac,mus,step++,next);next+=BEAT}}
 function wake(){if(document.hidden||!(on.music||on.fx))return;try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();mus=ac.createGain();fx=ac.createGain();mus.gain.value=on.music?2:0;fx.gain.value=1.5;mus.connect(ac.destination);fx.connect(ac.destination)}if(ac.state!=='running')ac.resume().catch(()=>{});if(!timer)timer=setInterval(tick,150)}catch(e){ac=null}}
 for(const ev of['pointerup','keydown','click'])addEventListener(ev,wake,true); // браузер разрешает звук только после касания
 document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend().catch(()=>{});else wake()});
 const FX={tap:[[72,0,.07,.05]],done:[[72,0,.12,.09],[76,.08,.12,.09],[79,.16,.28,.09]],coin:[[83,0,.08,.08],[88,.08,.35,.08]],spend:[[67,0,.12,.08],[62,.11,.22,.08]],buy:[[67,0,.1,.08],[72,.09,.1,.08],[76,.18,.1,.08],[84,.27,.35,.08]],level:[[65,0,.14,.1],[69,.13,.14,.1],[72,.26,.14,.1],[77,.39,.6,.1],[81,.39,.6,.07],[84,.39,.6,.06]],del:[[60,0,.1,.06],[55,.09,.16,.06]]};
 return{on,bar8,BEAT,play(k,wait=0){if(!on.fx||!ac||document.hidden)return;for(const[n,t,d,v]of FX[k])note(ac,fx,n,ac.currentTime+.01+wait+t,d,v,'square')},
  toggle(k){on[k]=!on[k];try{localStorage.setItem(KEY,JSON.stringify(on))}catch(e){}wake();if(ac&&k==='music')mus.gain.setTargetAtTime(on.music?2:0,ac.currentTime,.05);if(k==='fx')this.play('tap')},state:()=>ac?.state}
})();
