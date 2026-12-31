// Вкладка «Топ»: список игроков и окно с тем, чем занят конкретный игрок.
// Наружу уходят только прозвище, внешность, вещи, опыт, серия и, если разрешено, название занятия и место.
// Заметки, деньги, цели, свои названия дел, болезнь, врач и лекарства не отправляются.
const HIDDEN=['doc','pill'], weekNo=()=>Math.floor((Math.round(daysAgo(0)/864e5)+3)/7);
const pubName=e=>{const a=ACTS.find(a=>a.id===e.a);return a?a.n:SK[e.s]?.[0]||'Дело'};
function weekXp(){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return log().filter(e=>e.at>=d.getTime()).reduce((a,e)=>a+(e.xp||0),0)}
function pub(){
 const o={name:Net.state.nick,look:[P.look.skin,P.look.hair,P.look.shirt,P.look.style,P.look.sex||''].join(','),items:P.items.join(','),xp:Math.min(3e6,xpSum()),week:weekNo()*1e6+Math.min(2100,weekXp()),str:Math.min(5000,streak()),act:'',pose:'desk',pl:'home',t0:0,at:0,tz:-new Date().getTimezoneOffset()};
 if(Net.state.show===false)return o;
 const a=P.now&&actOf(P.now.a),last=deeds().find(e=>e.a&&!HIDDEN.includes(e.a));let[p,pl]=doing();
 if(a&&!HIDDEN.includes(a.id)){o.act=pubName({a:a.id,s:a.s});o.t0=P.now.t}else if(last){o.act=pubName(last);o.at=last.at}
 if(P.sick||pl==='clinic'||a&&HIDDEN.includes(a.id)){p='rest';pl='home'}
 return{...o,pose:p,pl}}
let sent='',sentAt=0,syncT=0;
// Восстановить прозвище из профиля или из облака, если localStorage пуст
async function restoreNick(){if(Net.state.nick||!Net.on())return;
 if(P?.nick){Net.state.nick=P.nick;Net.state.show=P.ntShow!==false;Net.save();return}
 const id=Net.me();if(!id)return;
 try{const d=await Net.get(id);if(d?.name&&d.name.length>=2){Net.state.nick=d.name;Net.state.show=d.act!=='';if(P){P.nick=d.name;P.ntShow=Net.state.show;put('profile')}Net.save();if(tab==='top')render()}}catch(e){}}
setTimeout(restoreNick,500);
function sync(wait=2500){if(!Net.on()||!Net.state.nick||!P)return;clearTimeout(syncT);syncT=setTimeout(async()=>{const o=pub(),j=JSON.stringify(o);if(j===sent)return;const gap=8000-(Date.now()-sentAt);if(gap>0){sync(gap);return}sentAt=Date.now();try{const more=await Net.publish(o);sent=more?'':j;Top.t=0;if(more)sync(6e5)}catch(e){sync(60000)}},wait)}

const Top={list:[],t:0,by:'week',err:'',busy:false};
const okLook=s=>{const a=String(s||'').split(','),n=(k,i)=>LOOK[k][+a[i]]!==undefined?+a[i]:0;return{skin:n('skin',0),hair:n('hair',1),shirt:n('shirt',2),style:n('style',3),sex:a[4]==='f'?'f':a[4]==='m'?'m':''}};
const agoT=t=>{const m=Math.max(0,Math.floor((Date.now()-t)/6e4));return m<2?'только что':m<60?`${m} мин назад`:m<1440?`${Math.floor(m/60)} ч назад`:`${Math.floor(m/1440)} дн. назад`};
const running=p=>p.t0>0&&p.t0<=Date.now()+3e5&&Date.now()-p.t0<16*36e5;
const what=p=>!p.act?'Не показывает, чем занимается':running(p)?`Сейчас: ${p.act}${PLACES[p.pl]?`, ${PLACES[p.pl].toLowerCase()}`:''}`:p.at||p.t0?`${p.act}, ${agoT(p.at||p.t0)}`:'';
const hiddenP=()=>Net.state.hide||[];
const score=p=>Top.by==='week'?Math.max(0,p.week-weekNo()*1e6):p.xp;
async function loadTop(force){if(Top.busy||!force&&Date.now()-Top.t<45000)return;Top.busy=true;const by=Top.by;try{const l=await Net.top(by==='week'?'week':'xp',by==='week'?weekNo()*1e6+1:1);if(by===Top.by){Top.list=l;Top.err=''}}catch(e){Top.err='Не получилось загрузить топ. Проверь интернет и попробуй ещё раз.'}Top.t=by===Top.by?Date.now():0;Top.busy=false;if(tab==='top')render();if(by!==Top.by)loadTop()}
VIEW.top=()=>{setTimeout(loadTop);const me=Net.me(),l=Top.list.filter(p=>!hiddenP().includes(p.id)),i=l.findIndex(p=>p.id===me);
 return`<h3>Топ игроков</h3>${Net.state.nick?`<p>Ты в топе как <b>${esc(Net.state.nick)}</b>${i>=0?`, место: <b>${i+1}</b>`:''}. <button type="button" class="link" data-top="join" style="padding:0">Изменить или выйти</button></p>`:`<div class="card big"><p>Смотреть топ можно всем. Чтобы попасть в него, выбери прозвище.</p><button type="button" class="btn cut" style="--c:#2f7d1f;margin-top:8px" data-top="join">Участвовать</button></div>`}
 <div class="chips" style="margin:10px 0">${[['week','За неделю'],['xp','За всё время']].map(([k,n])=>`<button type="button" data-top="by" data-by="${k}" aria-pressed="${Top.by===k}">${n}</button>`).join('')}<button type="button" data-top="re">Обновить</button></div>
 ${Top.err?`<p class="card empty">${Top.err}</p>`:''}<div class="list">${l.map((p,n)=>`<button type="button" class="pl card ${p.id===me?'me':''}" data-p="${esc(p.id)}"><strong>${n+1}</strong><canvas data-l="${esc(p.look)}" aria-hidden="true"></canvas><span><b>${esc(p.name)}</b><small>${esc(what(p))}</small></span><em>${nf(score(p))}<small>опыта</small></em></button>`).join('')||(Top.err?'':`<p class="card empty">${Top.t?'Пока никого. Можно стать первым участником.':'Загружаю…'}</p>`)}</div>`};
const facesTop=()=>{for(const c of document.querySelectorAll('canvas[data-l]'))face(c,okLook(c.dataset.l))};
function joinSheet(){const was=Net.state.nick,f=sheet(was?'Моё участие':'Участвовать в топе',`<label for="fN">Прозвище<input id="fN" minlength="2" maxlength="14" required value="${esc(was||'')}" autocomplete="off"></label><p class="note">Не пиши настоящее имя и фамилию: прозвище увидят все.</p>
 <div class="lab"><span>Показывать, чем я занимаюсь</span>${chips('show',[[1,'Да'],[0,'Нет']],Net.state.show===false?0:1)}</div>
 <p class="note">Все увидят прозвище, внешность, вещи в комнате, опыт и серию дней. Если выбрать «Да», ещё занятие, его время и место в игре. Часовой пояс передаётся, чтобы в комнате было верное время суток. Заметки, деньги, цели, болезнь, врач и лекарства никому не показываются. Опыт в топе растёт примерно на 400 в сутки, лишнее добавляется позже.</p>
 <button class="btn cut" style="--c:#2f7d1f">${was?'Сохранить':'Участвовать'}</button>${was?'<button type="button" class="link" id="leave">Выйти из топа и удалить карточку</button>':''}`,async f=>{const n=f.fN.value.trim().replace(/\s+/g,' ');if(n.length<2){toast('Прозвище от 2 до 14 символов');return}const b=f.querySelector('.btn'),old={...Net.state};b.disabled=true;Net.state.nick=n;Net.state.show=val(f,'show')!=='0';if(P){P.nick=n;P.ntShow=Net.state.show;put('profile')}try{const o=pub(),more=await Net.publish(o);sent=more?'':JSON.stringify(o);if(more)sync(6e5);sentAt=Date.now();Net.save();if(f.isConnected)close_();Top.t=0;render();Sound.play('level')}catch(e){Net.state.nick=old.nick;Net.state.show=old.show;b.disabled=false;toast('Не получилось. Проверь интернет')}});
 if(was)f.querySelector('#leave').onclick=async e=>{e.target.disabled=true;clearTimeout(syncT);try{await Net.remove();delete Net.state.nick;if(P){delete P.nick;delete P.ntShow;put('profile')}Net.save();sent='';close_();Top.t=0;Top.list=Top.list.filter(p=>p.id!==Net.me());render();toast('Карточка удалена')}catch(x){e.target.disabled=false;toast('Не получилось. Проверь интернет')}}}
function playerSheet(id){let p=Top.list.find(p=>p.id===id);if(!p)return;const f=sheet(p.name,`<canvas id="pc" role="img" aria-label="Персонаж игрока"></canvas><p id="pw" class="pw"></p><div class="card big" id="ps"></div>${id===Net.me()?'':'<button type="button" class="link" id="ph">Скрыть этого игрока у меня</button>'}`),c=f.querySelector('#pc'),q=c.getContext('2d');let last=0,poll=Date.now();
 const text=()=>{const run=running(p);f.querySelector('#pw').textContent=what(p)+(run?`, ${clock(Date.now()-p.t0)}`:'')},stats=()=>{f.querySelector('#ps').innerHTML=[['Уровень',level(p.xp)],['Опыт всего',nf(p.xp)],['Опыт за неделю',nf(Math.max(0,p.week-weekNo()*1e6))],['Дней подряд',p.str||0]].map(([a,b])=>`<div class="ln"><span>${a}</span><b>${esc(b)}</b></div>`).join('')};stats();
 const draw=t=>{if(!c.isConnected||$('back').hidden)return;requestAnimationFrame(draw);if(t-last<66)return;last=t;text();const k=2*Math.max(1,Math.ceil(c.clientWidth*(devicePixelRatio||1)/RW/2));if(c.width!==RW*k){c.width=RW*k;c.height=RH*k}
  const its=String(p.items||'').split(','),live=running(p)||Date.now()-(p.at||0)<36e5,d=new Date(Date.now()+((+p.tz||0)+new Date().getTimezoneOffset())*6e4),h=d.getHours(),pose=running(p)&&POSES.includes(p.pose)?p.pose:'idle',pl=live&&PLACES[p.pl]?p.pl:'home',o=[g,GY,OX];g=q;g.setTransform(k,0,0,k,0,0);try{scene({look:okLook(p.look)},i=>its.includes(i),pose,d,pl,running(p))}finally{[g,GY,OX]=o}
  if(Date.now()-poll>20000&&!document.hidden){poll=Date.now();Net.get(id).then(n=>{p=n;stats()}).catch(()=>{})}};requestAnimationFrame(draw);
 const h=f.querySelector('#ph');if(h)h.onclick=()=>{Net.state.hide=[...hiddenP(),id];Net.save();close_();render();toast('Игрок скрыт')}}
const POSES=['desk','read','eat','gym','sleep','walk','clean','people','wash','rest','music','cook','pet','stand'];
$('view').addEventListener('click',e=>{const b=e.target.closest('[data-top],[data-p]');if(!b)return;if(b.dataset.p)playerSheet(b.dataset.p);else if(b.dataset.top==='join')joinSheet();else if(b.dataset.top==='re')loadTop(true);else{Top.by=b.dataset.by;Top.list=[];Top.t=0;render()}});
window.syncTop=()=>sync();

// Запуск игры
window.claude?.hot?.snapshot?.(()=>({tab}));
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot({});
