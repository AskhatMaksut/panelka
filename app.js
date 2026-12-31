// Трекер реальной жизни в виде игры. Все числа считаются из журнала подтверждённых дел.
const $=i=>document.getElementById(i), esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const KEY='my-life-1', uid=()=>'e'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), pad=n=>String(n).padStart(2,'0');
const dkey=t=>{const d=new Date(t);return`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
const daysAgo=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-n);return d.getTime()};
const nf=n=>Math.round(n).toLocaleString('ru-RU'), cash=n=>`${n<0?'−':''}${nf(Math.abs(n))} ${P.cur}`;
const short=n=>{const a=Math.abs(n),s=n<0?'−':'';return a>=1e6?s+(a/1e6).toFixed(1).replace('.0','').replace('.',',')+' млн':a>=1e5?s+Math.round(a/1e3)+' тыс.':s+nf(a)};
const dur=m=>m>=60?`${Math.floor(m/60)} ч${m%60?` ${m%60} мин`:''}`:m+' мин';

const SK={mind:['Ум','#7a4fd0'],tech:['Учёба','#1f7fa8'],body:['Тело','#c2402c'],care:['Забота о себе','#2f8a6a'],home:['Быт','#9a6a1a'],soul:['Творчество','#b8407c'],people:['Люди','#4a68c8'],work:['Дело','#4a7a22']};
// u: min — в минутах, h — в часах, one — просто факт
const ACTS=[
 {id:'read',n:'Чтение',i:'book',s:'mind',u:'min',pose:'read',ask:'Что читаешь?'},
 {id:'study',n:'Учёба',i:'study',s:'tech',u:'min',pose:'desk',ask:'Что учишь?'},
 {id:'eat',n:'Еда',i:'food',s:'care',u:'one',opts:['Завтрак','Обед','Ужин','Перекус'],pose:'eat',ask:'Что на столе?'},
 {id:'sleep',n:'Сон',i:'sleep',s:'care',u:'h',pose:'sleep',ask:'Как спалось?'},
 {id:'gym',n:'Тренировка',i:'gym',s:'body',u:'min',pose:'gym',ask:'Что за тренировка?'},
 {id:'walk',n:'Прогулка',i:'walk',s:'body',u:'min',pose:'walk',ask:'С кем или какой маршрут?'},
 {id:'work',n:'Работа',i:'work',s:'work',u:'min',pose:'desk',ask:'Что сделано?'},
 {id:'wash',n:'Душ',i:'wash',s:'care',u:'one',pose:'wash',ask:'Заметка'},
 {id:'clean',n:'Уборка',i:'clean',s:'home',u:'min',pose:'clean',ask:'Что в порядке?'},
 {id:'people',n:'Друзья и семья',i:'people',s:'people',u:'min',pose:'people',ask:'С кем?'},
 {id:'rest',n:'Отдых',i:'rest',s:'soul',u:'min',pose:'rest',ask:'Чем занимаешься?'},
 {id:'doc',n:'Врач',i:'doc',s:'care',u:'min',pose:'stand',ask:'К какому врачу?'},
 {id:'pill',n:'Лекарства',i:'pill',s:'care',u:'one',pose:'stand',ask:'Заметка'},
 // по умолчанию скрыты, человек отмечает нужное при входе
 {id:'lang',n:'Языки',i:'people',s:'tech',u:'min',pose:'desk',ask:'Какой язык?'},
 {id:'prog',n:'Программирование',i:'code',s:'tech',u:'min',pose:'desk',ask:'Что пишешь?'},
 {id:'art',n:'Рисование',i:'art',s:'soul',u:'min',pose:'desk',ask:'Что рисуешь?'},
 {id:'music',n:'Музыка',i:'music',s:'soul',u:'min',pose:'music',ask:'Что играешь?'},
 {id:'cook',n:'Готовка',i:'food',s:'home',u:'min',pose:'cook',ask:'Что готовишь?'},
 {id:'shop',n:'Покупки',i:'shop',s:'home',u:'min',pose:'stand',ask:'Что нужно было купить?'},
 {id:'water',n:'Стакан воды',i:'water',s:'care',u:'one',pose:'eat',ask:'Заметка'},
 {id:'calm',n:'Медитация',i:'heart',s:'care',u:'min',pose:'rest',ask:'Заметка'},
 {id:'kids',n:'Время с детьми',i:'heart',s:'people',u:'min',pose:'people',ask:'Чем занимались?'},
 {id:'pet',n:'Забота о питомце',i:'paw',s:'home',u:'min',pose:'pet',ask:'Заметка'}];
const EXTRA=['lang','prog','art','music','cook','shop','water','calm','kids','pet'];
const OLD_ML={id:'ml',n:'Машинное обучение',i:'code',s:'tech',u:'min',pose:'desk',ask:'Какая тема?'};
const WHERE={walk:'park',pet:'park',gym:'gym',work:'office',doc:'clinic',shop:'shop',people:'cafe'};
const POSE={mind:'read',tech:'desk',body:'gym',care:'wash',home:'clean',soul:'read',people:'people',work:'desk'};
const SHOP={plant:['Растение',15],rug:['Ковёр',25],poster:['Плакат',30],garland:['Гирлянда',40],pc:['Большой монитор',60],bed:['Новое одеяло',70],guitar:['Гитара',90],fish:['Аквариум',120],tv:['Телевизор',160],cat:['Кот',200]};
const ACH=[
 ['Первое подтверждённое дело',l=>[l.length,1]],['Три дня подряд',()=>[best(),3]],['Неделя подряд',()=>[best(),7]],['Месяц подряд',()=>[best(),30]],
 ['10 часов чтения',l=>[mins(l,'read')/60,10]],['20 часов учёбы',l=>[l.filter(e=>e.s==='tech').reduce((s,e)=>s+(e.m||0),0)/60,20]],['15 тренировок',l=>[l.filter(e=>e.a==='gym').length,15]],
 ['Первый записанный доход',l=>[l.filter(e=>e.k==='in').length,1]],['Уровень 5',()=>[level(xpSum()),5]],['Уровень 10',()=>[level(xpSum()),10]]];

// ---- Данные ----
let P=null, L={}, pend={}, tab='do', poseNow=null, dbp=null, live=false, fresh=false;
const log=()=>Object.values(L).sort((a,b)=>b.at-a.at);
const real=e=>e.k!=='fix'&&e.k!=='sick', deeds=()=>log().filter(real);
const xpSum=()=>log().reduce((a,e)=>a+(e.xp||0),0);
const xpFor=l=>50*l*(l-1), level=x=>Math.floor((1+Math.sqrt(1+x/12.5))/2);
const money=()=>(P.start||0)+log().reduce((a,e)=>a+(e.money||0),0);
const starSum=()=>Math.max(0,Math.floor(xpSum()/5)-P.items.reduce((a,k)=>a+(SHOP[k]?.[1]||0),0));
const mins=(l,a)=>l.filter(e=>e.a===a).reduce((s,e)=>s+(e.m||0),0);
const allActs=()=>[...ACTS,...P.acts], actOf=id=>allActs().find(a=>a.id===id);
const acts=()=>allActs().filter(a=>!P.hide.includes(a.id));
const daySet=()=>new Set(deeds().map(e=>dkey(e.at)));
// Дни болезни не прерывают серию, но и не увеличивают её
function sickSet(){const s=new Set(),R=Object.values(L).filter(e=>e.k==='sick').map(e=>[e.from,e.at]);if(P.sick)R.push([P.sick,Date.now()]);for(const[f,t]of R){const d=new Date(f);d.setHours(12,0,0,0);for(let i=0;i<400&&dkey(d)<=dkey(t);i++){s.add(dkey(d));d.setDate(d.getDate()+1)}}return s}
function streak(){const s=daySet(),k=sickSet();let i=s.has(dkey(Date.now()))?0:1,n=0;for(;;i++){const d=dkey(daysAgo(i));if(s.has(d))n++;else if(!k.has(d))return n}}
function best(){const s=daySet(),k=sickSet(),f=[...s].sort()[0];if(!f)return 0;let b=0,n=0;for(let i=Math.min(4000,daysTo(f));i>=0;i--){const d=dkey(daysAgo(i));if(s.has(d))b=Math.max(b,++n);else if(!k.has(d))n=0}return b}

// Большие цели: сделанное считается по журналу, поэтому удаление записи возвращает дело в цель
const aimDone=a=>Object.values(L).filter(e=>e.aim===a.id).length, aimLeft=a=>Math.max(0,a.total-aimDone(a));
const stepsWord=n=>{const a=n%10,b=n%100;return a===1&&b!==11?'шаг':a>1&&a<5&&(b<12||b>14)?'шага':'шагов'};
const deedsWord=n=>{const a=n%10,b=n%100;return a===1&&b!==11?'дело':a>1&&a<5&&(b<12||b>14)?'дела':'дел'};
const norm=p=>{const r={name:'Игрок',look:{skin:0,hair:1,shirt:0,style:0},cur:'₽',start:0,goal:null,acts:[],hide:[],items:[],plans:[],aims:[],now:null,sick:0,at:null,...p};
 if(r.v!==2){r.v=2;r.acts=[OLD_ML,...r.acts.filter(a=>a.id!=='ml')];r.hide=[...new Set([...r.hide,...EXTRA])]} // профиль первой версии: оставить машинное обучение
 return r};
function saveLocal(){try{localStorage.setItem(KEY,JSON.stringify({P,L,pend}))}catch(e){if(!dbp)toast('Браузер не даёт сохранить данные')}}
function loadLocal(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d?.P){P=norm(d.P);L=d.L||{};pend=d.pend||{}}}catch(e){}}
function put(id){pend[id]=1;saveLocal();flush();window.syncTop?.()}
let busy=false;
async function flush(){if(!dbp||!live||busy)return;busy=true;try{for(let id;id=Object.keys(pend)[0];){const v=id==='profile'?P:L[id],was=JSON.stringify(v),d=dbp.doc(id);v?await d.set(JSON.parse(was)):await d.delete();if(JSON.stringify(id==='profile'?P:L[id])===was)delete pend[id];saveLocal()}}catch(e){if(['invalid_argument','not_granted','revoked','capability_disabled'].includes(e?.code)){dbp=null;live=false;pend={};saveLocal();return} // сюда нельзя писать: храним в браузере
 if(!flush.told){flush.told=1;toast('Облако не отвечает, запись сохранена на этом устройстве')}setTimeout(flush,15000)}finally{busy=false}}
async function cloud(){
 if(!window.claude?.use)return false;
 const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return false;
 const id=await user.id();if(!id)return false;const root='data/users/'+id;
 dbp={doc:x=>db.doc(root+'/'+x)};
 return new Promise(res=>db.collection(root).onSnapshot(s=>{
  if(!dbp||s.metadata?.fromCache)return;
  const n={};let sp=null;for(const d of s.docs){if(d.id==='profile')sp=JSON.parse(JSON.stringify(d.data()));else n[d.id]=JSON.parse(JSON.stringify(d.data()))}
  if(!live&&sp&&fresh)delete pend.profile; // профиль создан до ответа облака: главнее сохранённый
  if(!live&&!sp&&P)pend.profile=1;
  if(!live)for(const k in L)if(!n[k]&&!sp)pend[k]=1;
  for(const k in pend)if(k!=='profile'){if(L[k])n[k]=L[k];else delete n[k]}
  L=n;if(sp&&!pend.profile)P=norm(sp);live=true;saveLocal();if(P&&!$('app').hidden)render();flush();res(true)
 },()=>{dbp=null;live=false;res(false)}))}

// ---- Подтверждение ----
function toast(t){const d=document.createElement('div');d.textContent=t;$('toast').append(d);setTimeout(()=>d.remove(),3800)}
// ---- Защита от накрутки опыта ----
// tm: запись по таймеру; pn: дело из графика. Старые записи не пересчитываются.
const LIM={day:300,man:150,manOne:50,one:5,cool:15,plans:8,aims:10,inc:3,exp:5};
const isMan=e=>!e.tm&&!e.k&&e.a!=='aim'&&e.a!=='sleep';
function limitXp(e,ms){let xp=Math.max(0,Math.round(+e.xp||0)),why='';if(!xp)return{xp:0,why};
 const now=Date.now(),t=e.at||now,k=dkey(t),D=Object.values(L).filter(x=>x.xp>0&&dkey(x.at)===k),sum=f=>D.filter(f).reduce((a,x)=>a+x.xp,0),cnt=f=>D.filter(f).length;
 const cut=(v,w)=>{v=Math.max(0,v);if(xp>v){xp=v;why=w}};
 if(t>now+6e5)cut(0,'Запись из будущего');
 if(e.tm&&ms<6e4)cut(0,'Меньше минуты по таймеру');
 const a=e.a&&actOf(e.a),same=x=>x.a===e.a;
 if(e.k==='in')cut(cnt(x=>x.k==='in')<LIM.inc?10:0,`Опыт даётся за ${LIM.inc} дохода в день`);
 else if(e.k==='out')cut(cnt(x=>x.k==='out')<LIM.exp?2:0,`Опыт даётся за ${LIM.exp} расходов в день`);
 else if(e.a==='aim'){if(xp>10&&cnt(x=>x.a==='aim'&&x.xp>10))cut(10,'Бонус за цель даётся раз в день');if(cnt(same)>=LIM.aims)cut(0,`Опыт даётся за ${LIM.aims} шагов к целям в день`)}
 else if(e.a==='sleep')cut(cnt(same)?0:23,'Опыт за сон даётся раз в день');
 else{if(a?.u==='one'){if(cnt(same)>=LIM.one)cut(0,`«${a.n}»: опыт даётся ${LIM.one} раз в день`);
   else if(k===dkey(now)&&D.some(x=>same(x)&&Math.abs(t-x.at)<LIM.cool*6e4))cut(0,`«${a.n}»: опыт даётся не чаще раза в ${LIM.cool} мин`)}
  cut(e.tm?150:LIM.manOne,`Без таймера не больше ${LIM.manOne} опыта за запись`);
  if(e.pn&&!e.tm&&cnt(x=>x.pn&&!x.tm)>=LIM.plans)cut(0,`Без таймера опыт даётся за ${LIM.plans} дел из графика в день`);
  if(!e.tm)cut(LIM.man-sum(isMan),`Лимит без таймера: ${LIM.man} опыта в день`)}
 cut(LIM.day-sum(()=>true),`Дневной лимит: ${LIM.day} опыта`);
 return{xp,why}}
const limSheet=()=>{const k=dkey(Date.now()),D=Object.values(L).filter(x=>dkey(x.at)===k),s=f=>D.filter(f).reduce((a,x)=>a+(x.xp||0),0);
 sheet('Лимиты опыта',`<p>Сегодня получено <b>${s(()=>true)} из ${LIM.day}</b>, из них без таймера <b>${s(isMan)} из ${LIM.man}</b>.</p>
 <p>Полный опыт даёт таймер. Засчитать можно не больше времени, чем он шёл, а за дело короче минуты опыт не даётся.</p>
 <p>Без таймера: до ${LIM.manOne} опыта за запись и до ${LIM.man} в день, из графика не больше ${LIM.plans} дел в день.</p>
 <p>Дела «сделано или нет»: до ${LIM.one} раз в день каждое, не чаще раза в ${LIM.cool} минут. Сон: раз в день. Цели: до ${LIM.aims} шагов и один бонус за достижение в день. Деньги: до ${LIM.inc} доходов и ${LIM.exp} расходов в день.</p>
 <p class="note">Сверх лимита запись сохраняется без опыта. Раньше заработанный опыт не меняется.</p><button class="btn cut" style="--c:#2f7d1f">Понятно</button>`,()=>close_())};
function record(e,pose,pl,ms){
 const g1=limitXp(e,ms);e={...e,xp:g1.xp};if(g1.why)setTimeout(()=>toast(`${g1.why}. Засчитано: +${g1.xp}`),50);
 const l0=level(xpSum()),id=uid();L[id]={at:Date.now(),...e};put(id);
 const f=$('fly');f.innerHTML=(e.xp||!e.money?`<b>+${e.xp} опыта</b>`:'')+(e.money?`<b>${e.money>0?'+':''}${esc(cash(e.money))}</b>`:'');setTimeout(()=>f.replaceChildren(),1800);
 back=0;close_();render();scrollTo({top:0,behavior:calm?'auto':'smooth'});const l1=level(xpSum());Sound.play(e.money>0?'coin':e.money<0?'spend':'done');if(l1>l0){toast(`Новый уровень: ${l1}!`);Sound.play('level',.45)}}
const xpOf=(a,n)=>a.u==='one'?6:a.u==='h'?Math.round(clamp(n,0,9)*2.5):Math.max(1,Math.round(clamp(n,0,300)/2));

// ---- Окна ----
let back0=null;
function sheet(t,html,on,noClose){$('shT').textContent=t;const o=$('shB'),f=o.cloneNode(false);o.replaceWith(f);f.innerHTML=html;f.onsubmit=e=>{e.preventDefault();on?.(f)};$('shX').hidden=!!noClose;if($('back').hidden)back0=document.activeElement;$('back').hidden=false;$('sheet').scrollTop=0;$('app').inert=$('tabs').inert=true;(noClose?f.querySelector('input'):$('shX'))?.focus();return f}
function close_(){$('back').hidden=true;$('app').inert=$('tabs').inert=false;if(back0?.isConnected)back0.focus({preventScroll:true})}
$('shX').onclick=close_;$('back').onclick=e=>{if(e.target===$('back')&&!$('shX').hidden)close_()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('back').hidden&&!$('shX').hidden)close_()});
const chips=(name,arr,sel)=>`<div class="chips" data-chips="${name}">${arr.map(([v,t,c,im])=>`<button type="button" data-v="${esc(v)}" aria-pressed="${String(v)===String(sel)}" ${c?`class="sw" style="--b:${c}" aria-label="${esc(t)}"`:im?`aria-label="${esc(t)}"`:''}>${im?`<img src="${im}" alt="">`:c?'':esc(t)}</button>`).join('')}</div>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-chips] button');if(!b)return;if(b.parentNode.dataset.chips==='multi'){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');return}for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x===b);b.parentNode.dispatchEvent(new CustomEvent('chip',{bubbles:true,detail:b.dataset.v}))});
const val=(f,n)=>f.querySelector(`[data-chips="${n}"] [aria-pressed=true]`)?.dataset.v;
const num=s=>{const v=parseFloat(String(s).replace(/[\s\u00a0]/g,'').replace(',','.'));return isFinite(v)?v:NaN};
const when=()=>`<div class="lab"><span>Когда</span>${chips('day',[[0,'Сегодня'],[1,'Вчера'],[2,'Позавчера']],0)}</div>`;
const at=f=>{const n=+val(f,'day');return n?daysAgo(n):Date.now()};

const placeFor=a=>log().find(e=>e.a===a.id&&e.pl)?.pl||WHERE[a.id]||'home';
const placeChips=(a,sel)=>`<div class="lab"><span>Где</span>${chips('pl',Object.entries(PLACES).filter(([k])=>a?.id!=='sleep'||k==='home'||k==='clinic'),sel)}</div>`;
const clock=ms=>{const s=Math.max(0,Math.floor(ms/1000));return`${Math.floor(s/3600)}:${pad(Math.floor(s/60)%60)}:${pad(s%60)}`};
function begin(a,pl){if(P.now){toast('Сначала заверши текущее дело');finish();return}P.now={a:a.id,t:Date.now(),pl};poseNow=null;put('profile');close_();render();Sound.play('done');scrollTo({top:0,behavior:calm?'auto':'smooth'})}
function finish(){const a=P.now&&actOf(P.now.a);if(!a){P.now=null;put('profile');render();return}confirmAct(a.id,P.now)}
function confirmAct(id,run){const a=actOf(id);if(!a)return;const last=log().find(e=>e.a===id),h=new Date().getHours(),el=run?Math.max(1,Math.round((Date.now()-run.t)/6e4)):0;
 const def=run?(a.u==='h'?Math.max(.1,Math.round(el/6)/10):Math.min(1440,el)):a.u==='h'?last?.m/60||8:last?.m||30,opt=a.opts?.[h<11?0:h<16?1:h>17?2:3],pl=run?run.pl:placeFor(a),long=run&&el>(a.u==='h'?840:360);
 const f=sheet(run?`Завершить: ${a.n}`:a.n,`${run?`<p>Прошло: <b>${dur(el)}</b>${long?'. Таймер шёл долго, проверь время.':''}</p>`:`${placeChips(a,pl)}<button type="button" class="btn cut" id="go" style="--c:#5a2fd0">${a.id==='sleep'?'Ложусь спать':'Начать сейчас'}</button><h3 style="margin:6px 0 0">Или уже сделано</h3>`}${a.opts?chips('opt',a.opts.map(o=>[o,o]),opt):''}${a.u!=='one'?`<label for="fN">${a.u==='h'?'Сколько часов':'Сколько минут'}<input id="fN" inputmode="decimal" value="${esc(String(def).replace('.',','))}" required></label>${run?'':chips('q',(a.u==='h'?[6,7,8,9]:[15,30,45,60,90,120]).map(n=>[n,n]),def)}`:''}
 <label for="fT">${esc(a.ask||'Заметка')} (необязательно)<input id="fT" maxlength="80" value="${a.id==='read'?esc(last?.note||''):''}"></label>${run?'':when()}<button class="btn cut" id="ok" style="--c:#2f7d1f">Подтвердить</button>${run?'<button type="button" class="link" id="drop">Отменить дело без записи</button>':''}`,f=>{
  const n=a.u==='one'?0:num(f.fN.value);if(a.u!=='one'&&!(n>0&&n<=(a.u==='h'?24:1440))){toast(a.u==='h'?'Укажи часы от 0 до 24':'Укажи минуты от 1 до 1440');return}
  if(run&&n>def){toast(`По таймеру прошло ${a.u==='h'?String(def).replace('.',',')+' ч':def+' мин'}. Больше засчитать нельзя`);return}
  const place=run?run.pl:val(f,'pl'),past=!run&&+val(f,'day');if(run){P.now=null;put('profile')}
  record({a:a.id,t:val(f,'opt')||a.n,i:a.i,s:a.s,m:Math.round(a.u==='h'?n*60:a.u==='one'?(run?Math.min(180,el):0):n),xp:xpOf(a,n),note:f.fT.value.trim(),pl:place,at:run?Date.now():at(f),...(run?{tm:1}:{})},past||run?null:a.pose||POSE[a.s],place,run?Date.now()-run.t:0)});
 const lm=document.createElement('p');lm.className='note';f.querySelector('#ok').before(lm);
 const b=f.querySelector('#ok'),up=()=>{const n=a.u==='one'?0:num(f.fN.value),g1=n>=0?limitXp({a:a.id,xp:xpOf(a,run?Math.min(n,def):n),at:run?Date.now():at(f),tm:run?1:0},run?Date.now()-run.t:0):{xp:0,why:''};b.textContent=`${run?'Завершить':'Подтвердить'}: +${g1.xp} опыта`;lm.textContent=run&&n>def?'Больше, чем шёл таймер, засчитать нельзя':g1.why;lm.hidden=!lm.textContent};up();
 f.addEventListener('chip',e=>{if(e.target.dataset.chips==='q')f.fN.value=e.detail;up()});f.addEventListener('input',up);
 if(run)f.querySelector('#drop').onclick=()=>{P.now=null;put('profile');close_();render()};else f.querySelector('#go').onclick=()=>begin(a,val(f,'pl'))}
function pickAct(){const f=sheet('Какое дело начать?',`<div class="tiles">${acts().map(a=>`<button type="button" class="tile cut" style="--c:${SK[a.s]?.[1]||'#6b5f70'}" data-s="${esc(a.id)}"><img src="${ico(a.i)}" alt="">${esc(a.n)}</button>`).join('')}</div>`);f.onclick=e=>{const b=e.target.closest('[data-s]');if(b)confirmAct(b.dataset.s)}}
function placeSheet(){const cur=scenePlace();const f=sheet('Где ты сейчас?',`${chips('pl',Object.entries(PLACES),cur)}<p class="note">Персонаж перейдёт туда. ${P.now?'Текущее дело продолжится на новом месте.':'Через три часа без дел он вернётся домой.'}</p>`);f.addEventListener('chip',e=>{const p=e.detail;poseNow=null;if(P.now)P.now={...P.now,pl:p};else P.at=p==='home'?null:{p,t:Date.now()};put('profile');close_();render();Sound.play('tap')})}
function sickOn(){P.sick=Date.now();P.at=null;poseNow=null;put('profile');render();toast('Отдыхай. Серия дней не прервётся')}
function sickOff(){const n=Math.max(1,Math.round((new Date().setHours(12,0,0,0)-new Date(P.sick).setHours(12,0,0,0))/864e5)+1),id=uid();L[id]={k:'sick',t:'Болезнь',i:'pill',s:'care',from:P.sick,at:Date.now(),xp:0,note:`${n} ${n%10===1&&n%100!==11?'день':n%10>1&&n%10<5&&(n%100<12||n%100>14)?'дня':'дней'}, теперь лучше`};P.sick=0;put(id);put('profile');render();Sound.play('level')}
function nowView(){const a=P.now&&actOf(P.now.a),o=[];
 if(a)o.push(`<div class="run card"><span class="ic" style="--c:${SK[a.s]?.[1]||'#6b5f70'}"><img src="${ico(a.i)}" alt=""></span><div><b>${a.id==='sleep'?'Спишь':esc(a.n)}</b><small>${PLACES[P.now.pl]||'Дом'}, с ${new Date(P.now.t).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})}</small></div><strong id="timer">${clock(Date.now()-P.now.t)}</strong><button type="button" class="btn cut" style="--c:#c22a20" data-n="finish">${a.id==='sleep'?'Подъём':'Завершить'}</button></div>`);
 if(P.sick)o.push(`<div class="run card"><span class="ic" style="--c:#c2402c"><img src="${ico('pill')}" alt=""></span><div><b>Болеешь</b><small>Отдыхай, серия дней сохранится</small></div><span></span><button type="button" class="btn cut" style="--c:#2f7d1f" data-n="well">Мне лучше</button></div>`);
 if(!a)o.push(`<div class="row quick"><button type="button" class="btn cut" style="--c:#5a2fd0" data-n="pick">Начать дело</button><button type="button" class="btn cut" style="--c:#33467a" data-n="sleep">Ложусь спать</button>${P.sick?'':'<button type="button" class="btn cut" style="--c:#a8402e" data-n="sick">Болею</button>'}</div>`);
 $('now').innerHTML=o.join('');$('place').innerHTML=`<img src="${ico('pin')}" alt="">${PLACES[scenePlace()]}`}

function moneySheet(k){const inn=k==='in',tags=inn?['Зарплата','Подработка','Подарок','Продажа']:['Еда','Транспорт','Жильё','Учёба','Развлечения','Покупки'];
 sheet(inn?'Доход':'Расход',`<label for="fM">Сумма, ${esc(P.cur)}<input id="fM" inputmode="decimal" autocomplete="off" required></label>${chips('tag',tags.map(t=>[t,t]),tags[0])}<label for="fT">Заметка (необязательно)<input id="fT" maxlength="80"></label>${when()}<button class="btn cut" style="--c:${inn?'#2f7d1f':'#c22a20'}">${inn?'Деньги получены':'Записать трату'}</button>`,f=>{
  const n=num(f.fM.value);if(!(n>0&&n<1e12)){toast('Укажи сумму больше нуля');return}
  record({k,t:val(f,'tag'),i:'money',s:'work',xp:inn?10:2,money:Math.round(inn?n:-n),note:f.fT.value.trim(),at:at(f)})}).fM.focus()}
function balance(){sheet('Сколько денег сейчас',`<label for="fM">В наличии и на картах, ${esc(P.cur)}<input id="fM" inputmode="decimal" value="${Math.round(money())}" required></label><p class="note">Разница попадёт в журнал как сверка. Опыт за неё не даётся.</p><button class="btn cut" style="--c:#2f7d1f">Сохранить</button>`,f=>{const n=num(f.fM.value);if(isNaN(n)){toast('Нужно число');return}const d=Math.round(n)-money();if(d){const id=uid();L[id]={k:'fix',t:'Сверка денег',i:'money',money:d,xp:0,at:Date.now()};put(id)}close_();render()}).fM.select()}
function goalSheet(){sheet("Копилка: на что накопить",`<label for="fG">На что копишь<input id="fG" maxlength="24" value="${esc(P.goal?.n||'')}" placeholder="Ноутбук" required></label><label for="fM">Сколько нужно, ${esc(P.cur)}<input id="fM" inputmode="decimal" value="${P.goal?.sum||''}" required></label><button class="btn cut" style="--c:#2f7d1f">Сохранить цель</button>${P.goal?'<button type="button" class="link" id="gDel">Убрать цель</button>':''}`,f=>{const n=num(f.fM.value);if(!(n>0)||!f.fG.value.trim()){toast('Укажи название и сумму');return}P.goal={n:f.fG.value.trim(),sum:Math.round(n)};put('profile');close_();render()});if($('gDel'))$('gDel').onclick=()=>{P.goal=null;put('profile');close_();render()}}
function aimSheet(a){
 const f=sheet(a?'Изменить цель':'Новая цель',`<label for="fG">Кем стать или чего достичь<input id="fG" maxlength="60" value="${esc(a?.n||'')}" placeholder="Стать программистом" required></label><label for="fN">Сколько шагов осталось до цели</label><div class="step"><button type="button" class="btn cut" data-d="-1" aria-label="Убавить">−</button><input id="fN" inputmode="numeric" value="${a?aimLeft(a):20}" required><button type="button" class="btn cut" data-d="1" aria-label="Прибавить">+</button></div>${a?`<p class="note">Уже сделано: ${aimDone(a)}. Здесь можно убавить или прибавить оставшиеся шаги без записи в журнал.</p>`:''}<button class="btn cut" style="--c:#2f7d1f">Сохранить</button>${a?'<button type="button" class="link" id="aDel">Убрать цель</button>':''}`,f=>{
  const n=f.fG.value.trim(),k=num(f.fN.value);if(!n||!Number.isInteger(k)||k<(a?0:1)||k>9999){toast('Укажи название и число шагов до 9999');return}
  if(a&&P.aims.find(x=>x.id===a.id))Object.assign(P.aims.find(x=>x.id===a.id),{n,total:aimDone(a)+k});else P.aims.push({id:uid(),n,total:k});put('profile');close_();render()});
 f.querySelector('.step').onclick=e=>{const b=e.target.closest('button');if(b)f.fN.value=clamp((Math.round(num(f.fN.value))||0)+ +b.dataset.d,a?0:1,9999)};
 if(a)$('aDel').onclick=()=>{P.aims=P.aims.filter(x=>x.id!==a.id);put('profile');close_();render();toast('Цель убрана, сделанное осталось в журнале')}}
function aimStep(a){const left=aimLeft(a);if(!left)return;const last=left===1;record({a:'aim',aim:a.id,t:'Сделано',i:'check',s:'work',xp:last?60:10,note:'Цель: '+a.n},'desk');if(last){toast(`Цель достигнута: ${a.n}!`);Sound.play('level',.45)}}
function newAct(){const ic=['star','heart','art','music','code','book','work','clean','water','gym'];
 sheet('Новое дело',`<label for="fT">Название<input id="fT" maxlength="28" placeholder="Английский" required></label><div class="lab"><span>Что растёт</span>${chips('s',Object.entries(SK).map(([k,v])=>[k,v[0]]),'mind')}</div><div class="lab"><span>Значок</span>${chips('i',ic.map(i=>[i,i,'',ico(i,'#8a7a90')]),'star')}</div><div class="lab"><span>Как считать</span>${chips('u',[['min','В минутах'],['one','Сделано или нет']],'min')}</div><button class="btn cut" style="--c:#2f7d1f">Добавить дело</button>`,f=>{const n=f.fT.value.trim();if(!n)return;P.acts.push({id:'c'+uid(),n,i:val(f,'i'),s:val(f,'s'),u:val(f,'u')});put('profile');close_();render()})}
function editActs(){const all=[...ACTS,...P.acts];const f=sheet('Какие дела показывать',`${all.map(a=>`<label class="chk"><input type="checkbox" data-id="${esc(a.id)}" ${P.hide.includes(a.id)?'':'checked'}>${esc(a.n)}</label>`).join('')}<p class="note">Скрытые дела остаются в журнале.</p><button class="btn cut" style="--c:#2f7d1f">Готово</button>`,f=>{P.hide=[...f.querySelectorAll('[data-id]')].filter(c=>!c.checked).map(c=>c.dataset.id);put('profile');close_();render()})}

function lookChips(l){const N={skin:'Кожа',hair:'Волосы',shirt:'Одежда',style:'Причёска'},st=['Короткая','Каре','Длинная','Хвост'];return`<div class="lab"><span>Пол</span>${chips('sex',[['m','Мужской'],['f','Женский']],l.sex)}</div>`+Object.keys(N).map(k=>`<div class="lab"><span>${N[k]}</span>${chips(k,LOOK[k].map((c,i)=>[i,k==='style'?st[i]:`${N[k]} ${i+1}`,k==='style'?'':c]),l[k])}</div>`).join('')}
const curChips=c=>`<div class="lab"><span>Валюта</span>${chips('cur',['₽','₸','$','€'].map(x=>[x,x]),c)}</div>`;
const lookVal=f=>Object.fromEntries(['skin','hair','shirt','style'].map(k=>[k,+val(f,k)]).concat([['sex',val(f,'sex')||'']]));
function start(){P=null;const f=sheet('Новая игра: твоя жизнь',`<p>Сначала выбери пол персонажа.</p><div class="who2">${[['m','Мужской',{skin:0,hair:1,shirt:2,style:0,sex:'m'}],['f','Женский',{skin:0,hair:1,shirt:1,style:2,sex:'f'}]].map(([k,n])=>`<button type="button" class="card" data-sex="${k}"><canvas width="88" height="124"></canvas>${n}</button>`).join('')}</div><button type="button" class="link" id="res">Восстановить из копии</button>`,null,true);
 for(const b of f.querySelectorAll('[data-sex]')){const l={skin:0,hair:1,shirt:b.dataset.sex==='f'?1:2,style:b.dataset.sex==='f'?2:0,sex:b.dataset.sex},q=b.firstChild.getContext('2d'),o=[g,GY,OX];g=q;q.scale(2,2);GY=57;OX=0;person(22,lookOf(l),1);[g,GY,OX]=o;b.onclick=()=>create(l)}
 f.querySelector('[data-sex]').focus();$('res').onclick=()=>restore(true)}
function create(look){sheet('Новая игра: твоя жизнь',`<p>Делай дела в реальной жизни и подтверждай их здесь. Персонаж растёт вместе с тобой.</p><label for="fName">Как тебя зовут<input id="fName" maxlength="14" required></label>${lookChips(look)}<div class="lab"><span>Что есть в твоей жизни</span>${chips('multi',ACTS.map(a=>[a.id,a.n]))}<span class="note">Потом можно изменить и добавить свои дела.</span></div>${curChips('₽')}<label for="fM">Сколько у тебя сейчас денег (необязательно)<input id="fM" inputmode="decimal" placeholder="0"></label><div class="two"><label for="fG">На что копишь<input id="fG" maxlength="24" placeholder="Можно позже"></label><label for="fS">Сколько нужно<input id="fS" inputmode="decimal"></label></div><button class="btn cut" style="--c:#2f7d1f">Начать</button><button type="button" class="link" id="res">Назад</button>`,f=>{const n=f.fName.value.trim();if(!n)return;const s=num(f.fS.value);P=norm({v:2,hide:[...f.querySelectorAll('[data-chips=multi] [aria-pressed=false]')].map(b=>b.dataset.v),name:n,look:lookVal(f),cur:val(f,'cur'),start:Math.round(num(f.fM.value)||0),goal:f.fG.value.trim()&&s>0?{n:f.fG.value.trim(),sum:Math.round(s)}:null});fresh=!live;put('profile');close_();show()},true);for(const b of $('shB').querySelectorAll('[data-chips=multi] button'))b.setAttribute('aria-pressed',!EXTRA.includes(b.dataset.v));$('res').onclick=start}
function settings(){const f=sheet('Персонаж и настройки',`<label for="fName">Имя<input id="fName" maxlength="14" value="${esc(P.name)}" required></label>${lookChips(P.look)}${curChips(P.cur)}<button class="btn cut" style="--c:#2f7d1f">Сохранить</button><p class="note">${live?'Записи хранятся в твоём личном облаке этой страницы и видны только тебе.':`Записи хранятся только ${window.Droid?'на этом телефоне':'в этом браузере'}. Время от времени делай копию.`}</p><div class="row"><button type="button" class="btn cut" id="cp">Скопировать копию</button><button type="button" class="btn cut" id="rs">Восстановить</button></div>`,f=>{P.name=f.fName.value.trim()||P.name;P.look=lookVal(f);P.cur=val(f,'cur');put('profile');close_();render()});
 $('cp').onclick=async()=>{const t=JSON.stringify({P,L});try{if(window.Droid){if(!Droid.copy(t))throw 0}else await navigator.clipboard.writeText(t);toast('Копия в буфере обмена. Вставь её в заметки')}catch(e){sheet('Копия данных',`<p>Выдели текст и сохрани его в заметках.</p><textarea id="fC" readonly></textarea>`);$('fC').value=t;$('fC').select()}};$('rs').onclick=()=>restore(false)}
function restore(first){sheet('Восстановить из копии',`<label for="fC">Вставь сохранённый текст<textarea id="fC" required></textarea></label><p class="note">Записи из копии добавятся к тем, что уже есть.</p><button class="btn cut" style="--c:#2f7d1f">Восстановить</button>${first?'<button type="button" class="link" id="bk">Назад</button>':''}`,f=>{try{const d=JSON.parse(f.fC.value);if(!d.P||typeof d.P.name!=='string'||!d.L||typeof d.L!=='object')throw 0;P=norm(d.P);pend.profile=1;for(const[k,e]of Object.entries(d.L))if(/^e\w+$/.test(k)&&isFinite(e?.at)&&isFinite(e.xp||0)&&isFinite(e.money||0)&&isFinite(e.m||0)){L[k]=e;pend[k]=1}saveLocal();flush();close_();show();toast('Записи восстановлены')}catch(e){toast('Это не похоже на копию игры')}},first);if(first)$('bk').onclick=start}

// ---- Экраны ----
const TABS=[['do','Дела','check','#2f8a6a'],['cash','Деньги','money','#9a7400'],['grow','Рост','chart','#c0582a'],['shop','Магазин','shop','#c23c44'],...(Net.on()?[['top','Топ','cup','#5a4bb0']]:[])];
const item=(id,e)=>`<div class="it card"><span class="ic" style="--c:${e.k?'#3f7d2a':SK[e.s]?.[1]||'#6b5f70'}"><img src="${ico(ICO[e.i]?e.i:'star')}" alt=""></span><div><b>${esc(e.t)}</b><small>${[e.m?dur(+e.m):'',e.pl?PLACES[e.pl]:'',e.note,real(e)?`+${+e.xp||0} опыта`:'',new Date(e.at).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})].filter(Boolean).map(esc).join(' · ')}</small></div><span class="r">${e.money?`<span class="${e.money>0?'plus':'minus'}">${e.money>0?'+':''}${esc(short(+e.money))}</span>`:''}<button class="link" type="button" data-del="${esc(id)}" aria-label="Удалить запись: ${esc(e.t)}">Удалить</button></span></div>`;
const entries=f=>Object.entries(L).filter(([,e])=>f(e)).sort((a,b)=>b[1].at-a[1].at);
let shown=30, back=0; // back: сколько дней назад смотрим
const daysTo=k=>Math.round((daysAgo(0)-new Date(k+'T12:00').getTime())/864e5);
function dayView(){const t=daysAgo(back),k=dkey(t),E=entries(e=>dkey(e.at)===k),d=E.map(x=>x[1]).filter(real),xp=d.reduce((a,e)=>a+(e.xp||0),0),name=back===0?'Сегодня':back===1?'Вчера':new Date(t).toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'});
 return`<h3 id="dayT">${name[0].toUpperCase()+name.slice(1)}</h3><div class="days"><button type="button" class="btn cut" data-day="1">Раньше</button><input type="date" id="dp" value="${k}" max="${dkey(Date.now())}" aria-label="Выбрать день"><button type="button" class="btn cut" data-day="-1" ${back?'':'disabled'}>Позже</button></div>${back?`<p class="note" style="margin:8px 0">${d.length?`${d.length} ${deedsWord(d.length)}, +${xp} опыта`:'Нет записей'} · <button type="button" class="link" data-day="0" style="padding:0">Вернуться к сегодня</button></p>`:''}<div class="list" style="margin-top:8px">${E.length?E.map(([i,e])=>item(i,e)).join(''):`<p class="card empty">${back?'В этот день ничего не записано.':'Пока пусто. Нажми на первое дело, которое уже сделано.'}</p>`}</div>`}
const aimsView=()=>`<h3>Цели</h3><div class="list">${P.aims.map(a=>{const l=aimLeft(a),d=aimDone(a);return`<div class="card aim"><div>${l?`<span>До цели «<b>${esc(a.n)}</b>» ${stepsWord(l)==='шаг'?'остался':'осталось'}</span><strong>${l} ${stepsWord(l)}</strong>`:`<span>Цель «<b>${esc(a.n)}</b>»</span><strong>достигнута</strong>`}<i class="bar g"><i style="width:${a.total?Math.min(100,d/a.total*100):100}%"></i></i></div><div>${l?`<button type="button" class="btn cut" style="--c:#2f7d1f" data-aim="${esc(a.id)}">Сделано</button>`:''}<button type="button" class="link" data-aedit="${esc(a.id)}">Изменить</button></div></div>`}).join('')}<button type="button" class="btn cut" style="--c:#7d4300" data-go="newAim">${P.aims.length?'Ещё одна цель':'Поставить цель'}</button></div>`;
const VIEW={
 do(){const k=dkey(Date.now()),E=entries(e=>dkey(e.at)===k),d=E.map(x=>x[1]).filter(real),xp=d.reduce((a,e)=>a+e.xp,0),m=d.filter(e=>e.a!=='sleep').reduce((a,e)=>a+(e.m||0),0),cnt={};d.forEach(e=>cnt[e.a]=(cnt[e.a]||0)+1);const st=streak();
  return`${aimsView()}<div class="panel card" style="margin-top:14px"><div>Мой<br>день</div><div><i class="bar"><i style="width:${Math.min(100,xp)}%"></i><em>${xp} из 100 опыта</em></i><div class="nums"><span style="--c:#1f7fa8"><b>${d.length}</b>сделано</span><span style="--c:#b45f00"><b>${m>=60?(m/60).toFixed(1).replace('.0','').replace('.',','):m}</b>${m>=60?'часов':'минут'}</span><span style="--c:#c22a20"><b>${st}</b>дней подряд</span></div></div></div>
  <h3>Что сделано?</h3><div class="tiles">${acts().map((a,n)=>[a,n]).sort((x,y)=>(cnt[y[0].id]?1:0)-(cnt[x[0].id]?1:0)||x[1]-y[1]).map(([a])=>`<button type="button" class="tile cut" style="--c:${SK[a.s]?.[1]||'#6b5f70'}" data-act="${esc(a.id)}"><img src="${ico(a.i)}" alt="">${esc(a.n)}${cnt[a.id]?`<u>${cnt[a.id]}</u>`:''}</button>`).join('')}<button type="button" class="tile cut" style="--c:#3a2f42" data-go="newAct"><img src="${ico('star')}" alt="">Своё дело</button></div><button type="button" class="link" data-go="editActs">Настроить список</button>
  <h3>Планы</h3><div class="list">${P.plans.map(p=>`<div class="it card"><button type="button" class="ic" style="--c:#2f7d1f" data-plan="${esc(p.id)}" aria-label="Подтвердить: ${esc(p.t)}"><img src="${ico('check')}" alt=""></button><div><b>${esc(p.t)}</b><small>+10 опыта</small></div><span class="r"><button type="button" class="link" data-pdel="${esc(p.id)}">Убрать</button></span></div>`).join('')}<form id="pf" class="row"><input id="pt" maxlength="80" placeholder="Что нужно сделать" aria-label="Новый план" style="flex:3 1 180px;width:auto"><button class="btn cut" style="--c:#2f8a6a">Добавить</button></form></div>
  ${dayView()}`},
 cash(){const mk=dkey(Date.now()).slice(0,7),E=entries(e=>e.money),M=E.map(x=>x[1]).filter(e=>real(e)&&dkey(e.at).startsWith(mk)),inn=M.filter(e=>e.money>0).reduce((a,e)=>a+e.money,0),ex=-M.filter(e=>e.money<0).reduce((a,e)=>a+e.money,0),by={};M.filter(e=>e.money<0).forEach(e=>by[e.t]=(by[e.t]||0)-e.money);const top=Object.entries(by).sort((a,b)=>b[1]-a[1]);
  return`<div class="card big"><span>В наличии</span><br><b>${esc(cash(money()))}</b><p>За этот месяц: <span class="plus">+${esc(cash(inn))}</span>, <span class="minus">−${esc(cash(ex))}</span></p></div><div class="row" style="margin-top:8px"><button type="button" class="btn cut" style="--c:#2f7d1f" data-go="inc">Доход</button><button type="button" class="btn cut" style="--c:#c22a20" data-go="exp">Расход</button><button type="button" class="btn cut" data-go="balance">Сверить</button></div>
  ${top.length?`<h3>Куда ушло за месяц</h3><div class="card big">${top.map(([t,v])=>`<div class="sk" style="grid-template-columns:108px 1fr auto;--c:#c22a20"><span>${esc(t)}</span><i class="bar"><i style="width:${v/top[0][1]*100}%"></i></i><span>${esc(short(v))}</span></div>`).join('')}</div>`:''}
  <h3>Движение денег</h3><div class="list">${E.length?E.slice(0,40).map(([i,e])=>item(i,e)).join(''):'<p class="card empty">Запиши первый доход или трату.</p>'}</div>`},
 grow(){const l=deeds(),sx={};l.forEach(e=>sx[e.s]=(sx[e.s]||0)+e.xp);const W=[6,5,4,3,2,1,0].map(n=>{const t=daysAgo(n),k=dkey(t);return[new Date(t).toLocaleDateString('ru-RU',{weekday:'short'}),l.filter(e=>dkey(e.at)===k).reduce((a,e)=>a+e.xp,0)]}),mx=Math.max(1,...W.map(w=>w[1]));
  const all=entries(()=>true);let pd='';
  return`<h3>Опыт за неделю</h3><div class="card week">${W.map(([d,v])=>`<div><span>${v||''}</span><s style="height:${v/mx*100}%"></s><span>${d}</span></div>`).join('')}</div>
  <button type="button" class="link" data-go="lim">Лимиты опыта</button>
  <h3>Навыки</h3><div class="card big">${Object.entries(SK).map(([k,[n,c]])=>{const x=sx[k]||0,v=level(x),a=xpFor(v);return`<div class="sk" style="--c:${c}"><span>${n}</span><i class="bar"><i style="width:${(x-a)/(xpFor(v+1)-a)*100}%"></i></i><span>ур. ${v}</span></div>`}).join('')}</div>
  <h3>Достижения</h3><div class="card big">${ACH.map(([n,f])=>{const[v,t]=f(l),ok=v>=t;return`<div class="sk" style="grid-template-columns:minmax(0,1fr) 64px 72px;--c:${ok?'#54b030':'#b45f00'}"><span>${n}</span><i class="bar"><i style="width:${Math.min(100,v/t*100)}%"></i></i><span>${ok?'готово':`${Math.floor(v)} из ${t}`}</span></div>`}).join('')}</div>
  <h3>Журнал</h3><div class="list">${all.slice(0,shown).map(([i,e])=>{const d=dkey(e.at),h=d!==pd?`<b class="px" style="font-size:20px;margin-top:6px">${new Date(e.at).toLocaleDateString('ru-RU',{day:'numeric',month:'long',weekday:'short'})}</b>`:'';pd=d;return h+item(i,e)}).join('')||'<p class="card empty">Здесь появится твоя история.</p>'}${all.length>shown?'<button type="button" class="btn cut" data-go="more">Показать ещё</button>':''}</div>`},
 shop(){const s=starSum();return`<h3>Вещи для комнаты</h3><p>Звёзды дают за опыт: одна за каждые 5. Настоящие деньги не тратятся. Сейчас у тебя звёзд: <b>${s}</b>.</p><div class="list" style="margin-top:10px">${Object.entries(SHOP).map(([k,[n,c]])=>{const h=P.items.includes(k);return`<div class="card row" style="padding:9px 12px 14px"><b style="flex:1">${n}</b><button type="button" class="btn cut" style="flex:none;--c:#c23c44" data-buy="${k}" ${h||s<c?'disabled':''}>${h?'В комнате':s<c?`Ещё ${c-s} зв.`:`Взять за ${c}`}</button></div>`}).join('')}</div>`}};
$('now').onclick=e=>{const n=e.target.closest('[data-n]')?.dataset.n;if(n)({finish,pick:pickAct,sleep:()=>begin(actOf('sleep'),scenePlace()==='clinic'?'clinic':'home'),sick:sickOn,well:sickOff})[n]()};
$('place').onclick=placeSheet;
const GO={lim:limSheet,newAim:()=>aimSheet(),newAct,editActs,balance,inc:()=>moneySheet('in'),exp:()=>moneySheet('out'),more:()=>{shown+=50;render()}};
$('view').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.act)confirmAct(d.act);else if(d.aim){const a=P.aims.find(a=>a.id===d.aim);if(a)aimStep(a)}else if(d.aedit){const a=P.aims.find(a=>a.id===d.aedit);if(a)aimSheet(a)}
 else if(d.day){const y=scrollY;back=+d.day?Math.max(0,back+ +d.day):0;render();scrollTo(0,y);$('view').querySelector(`[data-day="${d.day}"]:not(:disabled)`)?.focus({preventScroll:true})}else if(d.go)GO[d.go]?.();
 else if(d.del){const x=L[d.del];if(b.dataset.sure){delete L[d.del];put(d.del);poseNow=null;render();Sound.play('del');toast('Запись удалена')}else if(x){b.dataset.sure=1;b.textContent='Точно?';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='Удалить'}},3000)}}
 else if(d.plan){const p=P.plans.find(p=>p.id===d.plan);if(p){P.plans=P.plans.filter(x=>x!==p);put('profile');record({a:'plan',t:p.t,i:'check',s:'work',xp:10,note:'По плану'})}}
 else if(d.pdel){P.plans=P.plans.filter(p=>p.id!==d.pdel);put('profile');render()}
 else if(d.buy&&!P.items.includes(d.buy)&&starSum()>=SHOP[d.buy][1]){P.items.push(d.buy);put('profile');render();Sound.play('buy');toast(SHOP[d.buy][0]+': теперь в комнате')}};
$('view').addEventListener('submit',e=>{e.preventDefault();const t=$('pt').value.trim();if(!t)return;P.plans.push({id:uid(),t});$('pt').value='';put('profile');render();$('pt').focus()});
const sndUi=()=>{for(const b of $('snd').children){const k=b.dataset.k,n=k==='music'?'Музыка':'Звуки';b.setAttribute('aria-pressed',Sound.on[k]);b.setAttribute('aria-label',n);b.title=`${n}: ${Sound.on[k]?'включено':'выключено'}`;b.innerHTML=`<img src="${ico(k==='music'?'music':'sound')}" alt="">`}};sndUi();
async function musicSheet(){await Promise.race([Sound.ready,new Promise(r=>setTimeout(r,4000))]);const o=Sound.own(),d=Sound.def(),cur=Sound.on.music?Sound.track():'off';
 const f=sheet('Музыка',`<div class="lab"><span>Мелодия</span>${chips('tr',[...(d?[['def','♪ '+d.split('\n')[0].slice(0,40)]]:[]),['calm','Спокойная'],['fun','Бодрая'],...(o?[['own','♪ '+o]]:[]),['off','Выключить']],cur)}</div>
 <p class="note">Выбранная мелодия запоминается и будет играть при каждом запуске.${d?' '+esc(d):''}</p>
 <label for="mV">Громкость<input type="range" id="mV" min="5" max="100" step="5" value="${+Sound.on.vol||50}"></label>
 <input type="file" id="mF" accept="audio/*,.mp3,.m4a,.ogg,.wav" hidden>
 <button type="button" class="btn cut" style="--c:#5a2fd0" id="mL">${o?'Выбрать другой файл':'Выбрать свою мелодию'}</button>
 <p class="note">Подойдёт MP3 или другой аудиофайл до 30 МБ. Он хранится только на этом устройстве и играет по кругу.</p>
 ${o?'<button type="button" class="link" id="mD">Убрать свою мелодию</button>':''}<button class="btn cut" style="--c:#2f7d1f">Готово</button>`,()=>close_());
 f.addEventListener('chip',e=>{if(e.detail==='off'){if(Sound.on.music)Sound.toggle('music')}else Sound.set(e.detail);sndUi()});
 f.mV.oninput=()=>Sound.volume(+f.mV.value);
 $('mL').onclick=()=>f.mF.click();
 f.mF.onchange=async()=>{const x=f.mF.files[0];if(!x)return;if(x.size>30*1048576){toast('Файл больше 30 МБ');return}
  try{const kept=await Sound.load(x);sndUi();musicSheet();toast(kept?'Мелодия добавлена':'Мелодия играет, но сохранить её не удалось')}catch(e){toast('Не получилось открыть этот файл')}};
 if($('mD'))$('mD').onclick=async()=>{await Sound.forget();musicSheet()}}
$('snd').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.k==='music'){musicSheet();return}Sound.toggle(b.dataset.k);sndUi()};
$('view').addEventListener('change',e=>{if(e.target.id==='dp'&&e.target.value){const y=scrollY;back=Math.max(0,daysTo(e.target.value));render();scrollTo(0,y)}});
$('who').onclick=settings;$('goal').onclick=goalSheet;
$('tabs').innerHTML=TABS.map(([k,n,i,c])=>`<button type="button" data-t="${k}" style="--c:${c}"><img src="${ico(i)}" alt="">${n}</button>`).join('');
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b){tab=b.dataset.t;shown=30;back=0;Sound.play('tap');render();if(innerWidth<900)$('view').scrollIntoView({block:'start'});else scrollTo(0,0)}};

function render(){
 const x=xpSum(),l=level(x),a=xpFor(l),b=xpFor(l+1),m=money();
 $('name').textContent=P.name;$('lvl').textContent=`Уровень ${l}`;$('xpBar').style.width=(x-a)/(b-a)*100+'%';$('who').title=`${x-a} из ${b-a} опыта до уровня ${l+1}`;face($('face'),P.look);
 $('gName').textContent=P.goal?.n||"Копилка";$('gSum').textContent=P.goal?`${short(m)} / ${short(P.goal.sum)}`:'Выбрать, на что копить';$('gBar').style.width=P.goal?clamp(m/P.goal.sum*100,0,100)+'%':0;
 $('cash').textContent=`${short(m)} ${P.cur}`;$('stars').textContent=starSum();$('i1').src=ico('money','#2f7d1f');$('i2').src=ico('star','#b45f00');
 $('date').textContent=new Date().toLocaleDateString('ru-RU',{day:'2-digit',month:'2-digit',year:'2-digit'});
 for(const t of $('tabs').children)t.dataset.t===tab?t.setAttribute('aria-current','page'):t.removeAttribute('aria-current');
 nowView();
 const draft=$('pt')?.value,foc=document.activeElement?.id==='pt';$('view').innerHTML=VIEW[tab]();if(tab==='top')facesTop();if($('pt')&&draft){$('pt').value=draft}if(foc)$('pt')?.focus();
 const E=log(),eat=E.find(e=>e.a==='eat'),sl=E.find(e=>e.a==='sleep'),ago=e=>(Date.now()-e.at)/36e5,t=[];
 if(sl&&ago(sl)<24)t.push('Сон '+dur(+sl.m));if(eat&&ago(eat)<24){const h=Math.floor(ago(eat));t.push(h<1?'Еда недавно':`Еда ${h} ч назад`)}$('mood').innerHTML=t.map(s=>`<span>${esc(s)}</span>`).join('')}

// Что и где делает персонаж: текущее дело, болезнь или просто стоит на выбранном месте
function doing(){if(P.now){const a=actOf(P.now.a);if(a)return[a.pose||POSE[a.s]||'desk',P.now.pl||'home']}
 const at=P.at&&Date.now()-P.at.t<108e5?P.at.p:'home';if(P.sick)return['sick',at==='clinic'?at:'home'];
 return['idle',PLACES[at]?at:'home']}
// Пузырьки очков, пока за текущее дело ещё можно получить опыт
function earning(){const r=P.sch?.run,a=P.now&&actOf(P.now.a);if(!a&&!r)return false;
 const ms=Math.max(6e4,Date.now()-(a?P.now.t:r.at)),m=Math.max(1,Math.round(ms/6e4));
 return limitXp(a?{a:a.id,tm:1,xp:xpOf(a,a.u==='h'?m/60:m)}:{a:'plan',tm:1,pn:1,xp:10},ms).xp>0}
const scenePlace=()=>doing()[1];
let lastT=0,cp=['idle','home'],earn=false,cpT=-1e9,day=dkey(Date.now());
function frame(t){requestAnimationFrame(frame);if(!P||$('app').hidden||t-lastT<66)return;T+=Math.min(.2,(t-lastT)/1000);lastT=t;if(t-cpT>=990||poseNow?.t!==frame.p||frame.n!==P.now){cp=doing();earn=earning();cpT=t;frame.p=poseNow?.t;frame.n=P.now;const pn=PLACES[cp[1]];if($('place').textContent!==pn)nowView();if(P.now&&$('timer'))$('timer').textContent=clock(Date.now()-P.now.t);if(day!==dkey(Date.now())){day=dkey(Date.now());back=0;if($('back').hidden)render()}}
 const k=2*Math.max(1,Math.ceil(cv.clientWidth*(devicePixelRatio||1)/RW/2));if(cv.width!==RW*k){cv.width=RW*k;cv.height=RH*k}g=g0;g.setTransform(k,0,0,k,0,0);scene(P,i=>P.items.includes(i),cp[0],new Date(),cp[1],earn)}
function show(){window.syncTop?.();$('load').hidden=true;$('app').hidden=$('tabs').hidden=false;render()}
// Кнопка «Назад» в приложении Android: true, если есть что закрыть
window.goBack=()=>{if(!$('back').hidden){if($('shX').hidden)return false;close_();return true}if(P&&tab!=='do'){tab='do';render();scrollTo(0,0);return true}return false};
addEventListener('storage',e=>{if(e.key===KEY&&P&&!dbp){loadLocal();render()}});
async function boot(d){tab=TABS.some(t=>t[0]===d?.tab)?d.tab:'do';loadLocal();requestAnimationFrame(frame);if(P)show();const c=cloud().catch(()=>false);if(!P){await Promise.race([c,new Promise(r=>setTimeout(r,window.claude?.use?6000:0))]);if(P)show();else{$('load').hidden=true;start();c.then(()=>{if(P&&$('app').hidden){close_();show()}})}}}
