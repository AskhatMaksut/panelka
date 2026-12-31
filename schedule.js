// Журнал на второй вкладке и график дня, который сам перестраивается.
(()=>{
const PRI={1:['Высокий','#c22a20'],2:['Средний','#b45f00'],3:['Низкий','#4a68c8']};
const pri=p=>PRI[p.pri]?+p.pri:2, len=p=>clamp(Math.round(+p.m)||45,5,720);
const hm=m=>`${pad(Math.floor(m/60))}:${pad(m%60)}`;
const toM=s=>{const [h,m]=String(s).split(':').map(Number);return isFinite(h)&&isFinite(m)?h*60+m:NaN};
const nowM=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const up5=m=>Math.ceil(m/5)*5, today=()=>dkey(Date.now()), tomorrow=()=>dkey(daysAgo(-1));
const byId=id=>P.plans.find(p=>p.id===id);
let draft={pri:2,m:45}, jmode='all';

const st=document.createElement('style');
st.textContent=`
.sl{display:grid;grid-template-columns:64px minmax(0,1fr);padding-bottom:5px}
.sl>time{background:var(--c);color:#fff;margin-bottom:-5px;display:grid;place-content:center;text-align:center;font:700 21px/1.05 var(--px);padding:8px 2px}
.sl>time small{font-size:16px;opacity:.85}
.sl>div{padding:8px 10px}.sl b{display:block;overflow-wrap:anywhere}.sl>div>small{display:block;font-size:14px;color:var(--dim)}
.sl.cur{outline:4px solid var(--vi);outline-offset:-4px}.sl.ok b{text-decoration:line-through;color:var(--dim)}
.sl .acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;align-items:center}
.sl .btn{font-size:18px;padding:6px 12px 10px;min-height:40px}.sl .link{min-height:40px;padding:0 6px}
.pf{display:grid;gap:8px;padding:12px 12px 16px}.pf select{flex:1 1 120px;width:auto}
.pf .chips button{font-size:18px;padding:4px 10px;min-height:40px}
.tag{color:var(--c);font-weight:700}
@media(max-width:480px){#tabs:has(:nth-child(6)){gap:2px;padding:0 2px}#tabs:has(:nth-child(6)) button{font-size:14px;border-width:2px;padding-inline:0}#tabs:has(:nth-child(6)) img{width:24px;height:24px}}`;
document.head.append(st);

// ---- Журнал ----
TABS.splice(1,0,['log','Журнал','book','#1f7fa8']);
$('tabs').innerHTML=TABS.map(([k,n,i,c])=>`<button type="button" data-t="${k}" style="--c:${c}"><img src="${ico(i)}" alt="">${n}</button>`).join('');
const cutJ=h=>{const i=h.indexOf('<h3>Журнал</h3>');return i<0?[h,'']:[h.slice(0,i),h.slice(i)]};
const grow=VIEW.grow, doV=VIEW.do, render0=render;
VIEW.grow=()=>cutJ(grow())[0];
VIEW.log=()=>{const sw=`<div class="chips" style="margin-bottom:12px">${[['all','Вся история'],['day','По дням']].map(([k,n])=>`<button type="button" data-j="${k}" aria-pressed="${jmode===k}">${n}</button>`).join('')}</div>`;
 return sw+(jmode==='day'?dayView().replace('Нажми на первое дело, которое уже сделано.','Отметь сделанное во вкладке «Дела».'):cutJ(grow())[1])};

// ---- Построение графика ----
function S(){const s=P.sch;if(!s||!s.on)return null;
 for(const k of['slots','done','skip','later'])if(!Array.isArray(s[k]))s[k]=[];
 if(!isFinite(s.from))s.from=540;if(!isFinite(s.to))s.to=1320;if(!isFinite(s.gap))s.gap=10;return s}
const startAt=s=>s.day>today()?s.from:Math.max(s.from,up5(nowM()));
function queue(s){const q=P.plans.map((p,i)=>[p,i]).filter(([p])=>!s.skip.includes(p.id));
 const key=([p,i])=>[s.later.includes(p.id)?1:0,s.later.includes(p.id)?s.later.indexOf(p.id):pri(p),i];
 return q.sort((a,b)=>{const x=key(a),y=key(b);return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]}).map(x=>x[0])}
function build(keep){const s=S();if(!s)return;const q=queue(s),out=[];let t=startAt(s),rest=q;
 const c=keep&&s.slots[0];
 if(c&&s.day===today()&&c.s<=nowM()&&c.e>nowM()&&q[0]?.id===c.id&&c.e-c.s===len(q[0])){out.push(c);t=c.e+s.gap;rest=q.slice(1)}
 for(const p of rest){const m=len(p);if(t+m<=s.to){out.push({id:p.id,s:t,e:t+m});t+=m+s.gap}}
 s.slots=out;s.sig=sig(s)}
const sig=s=>JSON.stringify(queue(s).map(p=>[p.id,len(p)]));
const miss=p=>{p.miss=(+p.miss||0)+1};
function tick(){const s=P&&S();if(!s)return false;const d=today();
 if(!(s.day>=d)){s.day=d;s.done=[];s.skip=[];s.later=[];build();return true}
 if(s.day===d){const late=s.slots.filter(x=>x.e<=nowM()).map(x=>byId(x.id)).filter(Boolean);
  if(late.length){late.forEach(miss);build();toast(late.length===1?`Время вышло: «${late[0].t}». График перестроен`:`Не выполнено дел: ${late.length}. График перестроен`);return true}}
 if(s.sig!==sig(s)){build(true);return true}
 return false}
function finishPlan(id){const p=byId(id),s=S();if(!p)return;P.plans=P.plans.filter(x=>x!==p);
 if(s){const x=s.slots.find(x=>x.id===id),n=nowM();
  if(s.day===today())s.done.push({t:p.t,s:x&&x.s<n?x.s:Math.max(0,n-len(p)),e:n});
  build(true)}
 put('profile');record({a:'plan',t:p.t,i:'check',s:'work',xp:10,note:'По плану'})}
function postpone(id,skip){const p=byId(id),s=S();if(!p||!s)return;miss(p);s.later=s.later.filter(x=>x!==id);
 (skip?s.skip:s.later).push(id);build();put('profile');close_();render();toast(skip?'Перенесено на завтра':'График перестроен')}

const durOpts=v=>[...new Set([15,30,45,60,90,120,180,v])].sort((a,b)=>a-b);
const priChips=v=>chips('pri',Object.entries(PRI).map(([k,[n]])=>[k,n]),v);
function planSheet(id){const p=byId(id),s=S();if(!p)return;
 const f=sheet('План',`<label for="fT">Что сделать<input id="fT" maxlength="80" value="${esc(p.t)}" required></label>
 <div class="lab"><span>Приоритет</span>${priChips(pri(p))}</div>
 <label for="fN">Сколько минут нужно<input id="fN" inputmode="numeric" value="${len(p)}" required></label>${chips('q',durOpts(len(p)).map(n=>[n,n]),len(p))}
 <button class="btn cut" style="--c:#2f7d1f">Сохранить</button>
 ${s&&!s.skip.includes(id)?'<button type="button" class="link" id="pSkip">Сегодня не получится, перенести на завтра</button>':''}
 <button type="button" class="link" id="pDel">Убрать план</button>`,f=>{
  const m=Math.round(num(f.fN.value)),t=f.fT.value.trim();if(!t)return;if(!(m>=5&&m<=720)){toast('Укажи минуты от 5 до 720');return}
  Object.assign(p,{t,m,pri:+val(f,'pri')||2});s?.later.splice(0,s.later.length,...s.later.filter(x=>x!==id));build(true);put('profile');close_();render()});
 f.addEventListener('chip',e=>{if(e.target.dataset.chips==='q')f.fN.value=e.detail});
 const k=f.querySelector('#pSkip');if(k)k.onclick=()=>postpone(id,true);
 f.querySelector('#pDel').onclick=()=>{P.plans=P.plans.filter(x=>x!==p);build(true);put('profile');close_();render()}}
function schSheet(){const s=S()||{from:540,to:1320,gap:10},late=up5(nowM())>=s.to-15,day=s.on?(s.day>today()?1:0):late?1:0;
 const f=sheet('График на день',`<div class="lab"><span>На какой день</span>${chips('sd',[[0,'Сегодня'],[1,'Завтра']],day)}</div>
 <div class="two"><label for="fA">Начало<input type="time" id="fA" value="${hm(s.from)}" required></label><label for="fB">Конец<input type="time" id="fB" value="${hm(s.to)}" required></label></div>
 <div class="lab"><span>Перерыв между делами, мин</span>${chips('gap',[0,5,10,15,30].map(n=>[n,n]),s.gap)}</div>
 <p class="note">Важные дела встают первыми. Если время дела прошло, а оно не отмечено, график сам перестроится с текущего момента. Что не поместилось, перейдёт на следующий день.</p>
 <button class="btn cut" style="--c:#5a2fd0">${s.on?'Перестроить':'Составить график'}</button>${s.on?'<button type="button" class="link" id="sOff">Выключить график</button>':''}`,f=>{
  const a=toM(f.fA.value),b=toM(f.fB.value);if(!(b-a>=15)){toast('Конец дня должен быть позже начала');return}
  const d=+val(f,'sd')?tomorrow():today(),same=s.on&&s.day===d;
  P.sch={on:1,day:d,from:a,to:b,gap:+val(f,'gap')||0,slots:[],done:same?s.done:[],skip:same?s.skip:[],later:[]};
  build();put('profile');close_();render();Sound.play('done');$('schT')?.scrollIntoView({block:'start'})});
 const o=f.querySelector('#sOff');if(o)o.onclick=()=>{P.sch=null;put('profile');close_();render()}}

const info=p=>`<span class="tag" style="--c:${PRI[pri(p)][1]}">${PRI[pri(p)][0]}</span> · ${dur(len(p))}${+p.miss?` · переносов: ${+p.miss}`:''}`;
const acts=(p,mid)=>`<div class="acts"><button type="button" class="btn cut" style="--c:#2f7d1f" data-fin="${esc(p.id)}">Готово</button>${mid||''}<button type="button" class="link" data-ed="${esc(p.id)}">Изменить</button></div>`;
const row=(p,why,mid)=>`<div class="sl card" style="--c:${PRI[pri(p)][1]}"><time>${len(p)}<small>мин</small></time><div><b>${esc(p.t)}</b><small>${info(p)}${why?' · '+why:''}</small>${acts(p,mid)}</div></div>`;
function schView(s){const n=nowM(),td=s.day===today(),inn=new Set(s.slots.map(x=>x.id));
 const done=s.done.map(x=>`<div class="sl card ok" style="--c:#2f7d1f"><time>${hm(+x.e||0)}</time><div><b>${esc(x.t)}</b><small>Сделано</small></div></div>`).join('');
 const rows=s.slots.map(x=>{const p=byId(x.id);if(!p)return'';const cur=td&&x.s<=n;
  return`<div class="sl card${cur?' cur':''}" style="--c:${PRI[pri(p)][1]}"><time>${hm(x.s)}<small>${hm(x.e)}</small></time><div><b>${cur?'Сейчас: ':''}${esc(p.t)}</b><small>${info(p)}</small>${acts(p,`<button type="button" class="btn cut" style="--c:#a8402e" data-late="${esc(p.id)}">Не вышло</button>`)}</div></div>`}).join('');
 const over=queue(s).filter(p=>!inn.has(p.id)),sk=P.plans.filter(p=>s.skip.includes(p.id));
 const free=Math.max(0,s.to-startAt(s));
 return`<h3 id="schT">График на ${td?'сегодня':'завтра'}</h3><p class="note" style="margin-bottom:8px">С ${hm(s.from)} до ${hm(s.to)}${td?`, осталось ${dur(free)}`:''}. <button type="button" class="link" style="padding:0;min-height:32px" data-sch="1">Настроить</button></p>
 <div class="list">${done+rows||`<p class="card empty">${!P.plans.length?'Добавь планы ниже, и они сами встанут в график.':over.length?'Сегодня времени уже не осталось. В настройках можно продлить день или составить график на завтра.':'Все планы перенесены на завтра.'}</p>`}</div>
 ${over.length?`<h3>Не помещается</h3><div class="list">${over.map(p=>row(p,'перейдёт на следующий день')).join('')}</div>`:''}
 ${sk.length?`<h3>На завтра</h3><div class="list">${sk.map(p=>row(p,'',`<button type="button" class="link" data-back="${esc(p.id)}">Вернуть</button>`)).join('')}</div>`:''}`}
function plansView(){const s=S();
 return`${s?schView(s):''}<h3>${s?'Новый план':'Планы'}</h3><div class="list">${s?'':[...P.plans].sort((a,b)=>pri(a)-pri(b)).map(p=>row(p)).join('')}
 <form id="pf" class="card pf"><input id="pt" maxlength="80" placeholder="Что нужно сделать" aria-label="Новый план">${priChips(draft.pri)}
 <div class="row"><select id="pm" aria-label="Длительность">${durOpts(draft.m).map(n=>`<option value="${n}" ${n===draft.m?'selected':''}>${dur(n)}</option>`).join('')}</select><button class="btn cut" style="--c:#2f8a6a">Добавить</button></div></form>
 ${!s&&P.plans.length?'<button type="button" class="btn cut" style="--c:#5a2fd0" data-sch="1">Составить график на день</button>':''}</div>`}
VIEW.do=()=>{const h=doV(),i=h.indexOf('<h3>Планы</h3>'),j=h.indexOf('<h3 id="dayT">');return i<0||j<0?h:h.slice(0,i)+plansView()+h.slice(j)};

render=function(){if(tick())put('profile');render0()};
let mark='';
const check=()=>{if(!P||$('app').hidden)return;const s=S();if(!s)return;
 if(tick()){put('profile');render();return}
 const c=s.slots[0],m=c&&s.day===today()&&c.s<=nowM()?c.id:'';if(m!==mark){mark=m;if(tab==='do'&&!document.activeElement?.closest('#pf'))render()}};
setInterval(check,15000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});

$('app').addEventListener('submit',e=>{if(e.target.id!=='pf')return;e.preventDefault();e.stopPropagation();const t=$('pt').value.trim();if(!t)return;
 draft.pri=+val(e.target,'pri')||2;draft.m=+$('pm').value||45;P.plans.push({id:uid(),t,...draft});$('pt').value='';build(true);put('profile');render();$('pt').focus()},true);
$('view').addEventListener('chip',e=>{if(e.target.closest('#pf'))draft.pri=+e.detail});
$('view').addEventListener('change',e=>{if(e.target.id==='pm')draft.m=+e.target.value});
$('view').addEventListener('click',e=>{const d=e.target.closest('button')?.dataset;if(!d)return;
 if(d.fin)finishPlan(d.fin);else if(d.ed)planSheet(d.ed);else if(d.late)postpone(d.late);else if(d.sch)schSheet();
 else if(d.j){jmode=d.j;back=0;render()}
 else if(d.back){const s=S();s.skip=s.skip.filter(x=>x!==d.back);build(true);put('profile');render()}});
})();
