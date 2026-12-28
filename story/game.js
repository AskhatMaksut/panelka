// Логика игры: время, действия, меню, сохранение.
const $=i=>document.getElementById(i), KEY='panelka-save-1';
const pick=a=>a[Math.random()*a.length|0], clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), rub=n=>Math.round(n).toLocaleString('ru-RU')+' ₽';
const se=s=>Math.floor((s.day-1)/7)%4;
const lvl=(k,s=S)=>Math.min(10,Math.floor(Math.sqrt(s.xp[k])));
const has=k=>S.items.includes(k), tier=k=>S.rel[k]>=7?2:S.rel[k]>=3?1:0;
const HOURS={shop:[8,23],cafe:[8,22],office:[8,20],gym:[8,23],lib:[9,20]};
const isOpen=k=>{const h=S.min/60;return h>=HOURS[k][0]&&h<HOURS[k][1]};

const fresh=(name='Саша',look)=>({v:1,name,look:look||{skin:0,hair:1,shirt:0,style:1},day:1,min:480,money:4000,need:{food:70,en:85,mood:65,wash:70},
 xp:{smart:0,fit:0,talk:0,art:0,cook:0},rel:{nina:0,lena:0,timur:0,asya:0,mark:0},job:'',wasOff:0,rank:0,offDays:0,shifts:0,rents:0,debt:0,mom:0,
 items:[],meals:1,cat:0,love:'',busk:0,race:0,max:4000,loan:0,seen:[],goals:[],today:{},w:'clear',scene:'street',x:168});
let S=fresh(), mode='title', cam=0, dir=1, moving=0, goal=null, keys={}, cur=null, queue=[], menuFn=null, onX=null, catP={x:180,t:180,d:1};
const lookOf=l=>({skin:LOOK.skin[l.skin],hair:LOOK.hair[l.hair],shirt:LOOK.shirt[l.shirt],style:l.style});

// ---- Сохранение ----
const good=s=>s&&s.v===1&&s.need&&s.xp&&s.rel;
const save=()=>{if(mode!=='title')try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const load=()=>{try{const s=JSON.parse(localStorage.getItem(KEY));return good(s)?{...fresh(),...s}:null}catch(e){return null}};
window.claude?.hot?.snapshot?.(()=>mode==='title'?{}:{S});

// ---- Звук ----
let AC=null,vol=null,sound=true,step=0;
try{sound=localStorage.getItem('panelka-sound')!=='0'}catch(e){}
function audio(){if(AC){if(AC.state==='suspended')AC.resume().catch(()=>{});return}try{AC=new(window.AudioContext||window.webkitAudioContext)();vol=AC.createGain();vol.gain.value=sound?.5:0;vol.connect(AC.destination);setInterval(music,340)}catch(e){AC=null}}
function note(f,d=.2,v=.08,type='square',when=0){if(!AC||!sound||document.hidden)return;const o=AC.createOscillator(),a=AC.createGain(),t=AC.currentTime+when;o.type=type;o.frequency.value=f;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(vol);o.start(t);o.stop(t+d)}
const hz=n=>220*2**(n/12);
const CH=[[0,3,7,10],[-4,0,3,7],[3,7,10,14],[-2,2,5,9]];
function music(){const c=CH[(step>>4)%4],i=step%16;if(i%8===0)note(hz(c[0]-12),2.4,.1,'triangle');if([0,3,6,10,12].includes(i)&&Math.random()<.8)note(hz(pick(c)+12),1.1,.035,'triangle');if(i%4===2)note(hz(c[i>>2]),.7,.025,'sine');step++}
const beep=(...n)=>n.forEach((k,i)=>note(hz(k),.13,.05,'square',i*.08));

// ---- Подсказки ----
function toast(t,cls=''){const d=document.createElement('div');d.textContent=t;d.className=cls;$('toasts').append(d);while($('toasts').children.length>4)$('toasts').firstChild.remove();setTimeout(()=>d.remove(),cls?6000:3800)}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function fade(text,fn,ms=450){$('fadeT').textContent=text;$('fade').classList.add('on');await wait(260);fn();draw();await wait(ms);$('fade').classList.remove('on')}

// ---- Правила мира ----
const DRAIN={food:3.6,en:3.4,mood:1.3,wash:2.6};
function pass(m){S.min+=m;const k=m/60;for(const n in DRAIN)add(n,-DRAIN[n]*k*(n==='mood'&&S.need.wash<20?2.5:1))}
const add=(n,v)=>S.need[n]=clamp(S.need[n]+v,0,100);
function gain(k,v){const a=lvl(k);S.xp[k]+=v;if(lvl(k)>a){toast(`${SKILL[k]}: уровень ${lvl(k)}`,'goal');beep(3,7,10,15)}}
function like(k,v){const a=S.rel[k];S.rel[k]=clamp(a+v*(1+lvl('talk')*.08),0,10);if(a<5&&S.rel[k]>=5)toast(`${NPC[k].n}: теперь вы друзья`,'goal')}
function goals(){S.max=Math.max(S.max,S.money);for(const[k,t,f]of GOALS)if(!S.goals.includes(k)&&f(S)){S.goals.push(k);toast('Цель выполнена: '+t,'goal');beep(0,4,7,12)}}

function chips(o){const a=[];if(o.m)a.push(o.m>=60?`${Math.floor(o.m/60)} ч${o.m%60?` ${o.m%60} мин`:''}`:o.m+' мин');if(o.c)a.push('−'+rub(o.c));if(o.pay)a.push('около +'+rub(o.pay));
 for(const k in o.n||{})a.push(`${NEED[k][0].toLowerCase()} ${o.n[k]>0?'+':'−'}${Math.abs(o.n[k])}`);
 for(const k in o.x||{})a.push('растёт '+SKILL[k].toLowerCase());if(o.info)a.push(o.info);return a.join(' · ')}
const block_=o=>o.need?.(S)||((o.c||0)>S.money?'Не хватает '+rub(o.c-S.money):'')||(-(o.n?.en||0)>=S.need.en?'Слишком мало сил: нужно поспать или поесть':'');

function show(title,body,opts,close,wide){mode='menu';keys={};goal=null;$('shT').textContent=title;const B=$('shB');B.className=wide?'wide':'';if(wide)B.innerHTML=body;else B.textContent=body;
 onX=close===undefined?hide:close;$('shX').hidden=!onX;const O=$('shO');O.replaceChildren();
 (opts||[]).filter(o=>!o.if||o.if(S)).forEach(o=>{const b=document.createElement('button');b.type='button';b.className='opt';const why=block_(o);b.disabled=!!why;b.append(o.t);const c=[why,chips(o)].filter(Boolean).join(' · ');if(c){const s=document.createElement('small');s.textContent=c;b.append(s)}b.onclick=()=>{beep(7);o.go?o.go():act(o)};O.append(b)});
 $('sheet').hidden=false;$('sheet').scrollTop=0;(O.querySelector('button:not(:disabled)')||$('shX')).focus({preventScroll:true});hud()}
function hide(){$('sheet').hidden=true;$('mini').hidden=true;menuFn=null;if(queue.length)return queue.shift()();mode='play';save()}
function open_(fn,say){menuFn=fn;const m=fn();show(m.t,say||m.b||'',m.o,undefined,!say&&m.wide)}
const say=(t,b,next=hide)=>show(t,b,[{t:'Дальше',go:next}],null);
const next=fn=>queue.push(fn);

let busy=false;
async function act(o,event){
 if(busy||block_(o))return;busy=true;
 try{let q=.5;if(o.game){$('sheet').hidden=true;q=await mini(o.game);$('mini').hidden=true}
 const run=()=>{if(o.c)S.money-=o.c;if(o.m)pass(o.m);const k=o.game?.6+q*.8:1;
  for(const n in o.n||{})add(n,o.n[n]>0?o.n[n]*k:o.n[n]);for(const n in o.x||{})gain(n,o.x[n]*k);for(const n in o.r||{})like(n,o.r[n]);
  let extra='';if(o.pay){const p=Math.round(o.pay*(.8+q*.5)/10)*10;S.money+=p;extra=`\n\nЗаработано: ${rub(p)}.`}
  const r=o.f?.(S,q);return(typeof r==='string'?r:o.say||'')+extra};
 let text;if((o.m||0)>=60)await fade(o.t,()=>text=run());else text=run();
 goals();const fn=menuFn;
 if(collapse())return;
 if(o.end)return;
 if(o.leave||event||!fn){say(o.t,text)}else open_(fn,text)
 }finally{busy=false;hud()}}

function collapse(){
 const lim=S.need.en<=0?'Ноги становятся ватными, двор плывёт. Последняя мысль: «Надо было лечь пораньше».':S.need.food<=0?'В глазах темнеет от голода. Кто-то поддерживает за локоть и ведёт домой.':S.min>=1560?'Глубокая ночь. Засыпаешь почти на ходу, хорошо хоть дома.':'';
 if(!lim)return false;const hard=S.min<1560;queue=[];
 say(hard?'Силы кончились':'Слишком поздно',lim,()=>{$('sheet').hidden=true;if(hard){const f=Math.min(500,Math.max(0,S.money));S.money-=f;add('food',45);add('mood',-15);next(()=>say('Наутро',`Баба Нина оставила у двери кастрюлю супа. На лекарства ушло ${rub(f)}.`))}else add('mood',-8);sleep(true)});return true}

async function sleep(bad){
 await fade('Ночь…',()=>{const late=Math.max(0,S.min-1440),hrs=clamp((1440+420-S.min)/60,5,9);add('food',-hrs*1.6);add('wash',-8);add('en',hrs*(has('bed')?13.5:11)*(bad?.75:1));S.min=late?420+Math.min(late,120)+(bad?60:0):420;S.day++;S.scene='home';S.x=180;morning()},900);
 hide();hud();
 function morning(){
  S.today={};const s=se(S);S.w=Math.random()<(s===3?.12:.3)?(s===1?'snow':'rain'):'clear';
  if(has('plant'))add('mood',4);if(S.cat){add('mood',5);S.money=Math.max(0,S.money-50)}if(S.love)add('mood',7);
  if(S.need.mood<=8){next(()=>say('Не хочется ничего','Лежишь и смотришь в потолок. Потом приходит сообщение: «Ты как?» — и становится чуть легче. Сегодня стоит сделать что-нибудь приятное.'));add('mood',25)}
  if((S.day-1)%7===0)rent();
  if(S.loan&&S.day>=S.loan){S.loan=0;const ok=Math.random()<.65;if(ok)S.money+=1200;next(()=>say(ok?'Долг вернулся':'Пятница прошла',ok?'Одноклассник переводит 1200 ₽: «Там с процентами, ты меня выручил».':'Одноклассник не отвечает. Тысяча рублей — недорогая цена за это знание.'))}
  if((S.day-1)%28===0)next(ending);
  else if(S.day%7===1)next(()=>say(SEASON[s],['','Утром двор уже белый. Батарея греет через раз, зато чай вкуснее. День короткий, трать его с умом.','Лужи, воробьи и очень громкое солнце. Кажется, можно начать что-то заново.','Окна открыты, в парке до ночи голоса. Осталась последняя неделя первого года.'][s]||'Снова жёлтые листья. Круг замкнулся, а ты уже не тот человек.'));
  const E=EVENTS.filter(e=>!S.seen.includes(e.id)&&(!e.if||e.if(S)));const f=E.find(e=>e.force?.(S))||(S.day>2&&Math.random()<.62?pick(E):null);
  if(f)next(()=>{S.seen.push(f.id);menuFn=null;show(f.t,f.b,f.o.map(o=>({...o,go:()=>act(o,true)})),null)});
  else if(S.day===2)next(()=>say('День второй','Деньги не бесконечные: аренда — 3000 ₽ каждый понедельник. На доске у подъезда ищут курьеров, а в кафе — людей, которые умеют разговаривать.'));
 }}
function rent(){
 const need=RENT+S.debt;
 if(S.money>=need){S.money-=need;S.debt=0;S.rents++;next(()=>say('Понедельник, аренда',`Хозяйка квартиры получила ${rub(need)}. Ещё неделя твоя.`))}
 else{S.debt=need;if(S.debt>=RENT*2){if(!S.mom){S.mom=1;S.debt=0;next(()=>say('Мама всё поняла','Ты ничего не говоришь, но она слышит по голосу. Долг за квартиру закрыт. «Один раз, — говорит она. — И приезжай летом».'))}
  else{queue=[()=>finale('Дорога домой','Хозяйка разводит руками: две недели уговоров — её предел. Ты собираешь рюкзак. В электричке пахнет мандаринами, и город за окном становится маленьким. Это не провал, это первая попытка.')]}}
  else next(()=>say('Понедельник, аренда',`Денег не хватает. Хозяйка ждёт ещё неделю, долг — ${rub(S.debt)}. Второй раз она так не сделает.`))}}
function finale(t,b){mode='menu';show(t,b+`\n\nПрожито дней: ${S.day-1}. Целей выполнено: ${S.goals.length} из ${GOALS.length}.`,[{t:'Начать новую жизнь',go:()=>{try{localStorage.removeItem(KEY)}catch(e){}toTitle()}}],null)}
function ending(){
 const p=[`Год назад у тебя был рюкзак и ${rub(4000)}. Сейчас — ${rub(S.money)} и ключ, который не нужно искать на ощупь.`];
 p.push(S.love?`${NPC[S.love].n} держит твою кружку, как свою. Ты не против.`:S.goals.includes('friend')?'В телефоне есть люди, которым можно позвонить без повода.':'Соседей ты пока знаешь в основном по шагам. Ничего, впереди ещё год.');
 p.push(S.job==='off'?`На работе ты — ${RANK[S.rank][0].toLowerCase()}. Фикус Марка тебя признаёт.`:S.job?`${JOB[S.job].n} — честная работа, и двор знает тебя в лицо.`:'С работой пока туманно, зато свободных утр хватает.');
 const b=Object.keys(SKILL).sort((a,c)=>S.xp[c]-S.xp[a])[0];p.push(`Лучше всего у тебя выросло: ${SKILL[b].toLowerCase()}, уровень ${lvl(b)}.`);if(S.cat)p.push('Кот спит на твоей подушке. Подушка давно его.');
 const n=S.goals.length;p.push(`Целей выполнено: ${n} из ${GOALS.length}. ${n>=10?'Это был большой год.':n>=6?'Это был хороший год.':'Это был тихий год, и такие тоже нужны.'}`);
 show('Год в панельке',p.join('\n\n'),[{t:'Жить дальше',go:hide},{t:'Начать новую жизнь',go:toTitle}],null)}

// ---- Мини-игра ----
let M=null;
function mini(t){return new Promise(res=>{mode='mini';M={i:0,hit:0,p:0,t0:performance.now(),res};$('miT').textContent=t;$('hits').innerHTML='<i></i><i></i><i></i>';$('mini').hidden=false;zone();$('miHit').focus()})}
function zone(){M.w=22-M.i*4;M.z=8+Math.random()*(84-M.w);$('zone').style.cssText=`left:${M.z}%;width:${M.w}%`;M.t0=performance.now()}
function hit(){if(!M||M.done)return;const ok=M.p>=M.z-1&&M.p<=M.z+M.w+1;$('hits').children[M.i].className=ok?'y':'n';if(ok){M.hit++;beep(12)}else beep(-5);if(++M.i>2){M.done=1;const m=M;setTimeout(()=>{M=null;m.res(m.hit/3)},420)}else zone()}
$('miHit').onpointerdown=e=>{e.preventDefault();hit()};$('miHit').onclick=e=>{if(e.detail===0)hit()};
$('miSkip').onclick=()=>{if(M&&!M.done){const m=M;M=null;m.res(.25)}};

// ---- Меню мест ----
const once=k=>S.today[k]?'Уже было сегодня':'';
function shift(k){const j=JOB[k],pay=k==='off'?RANK[S.rank][1]:j.pay+lvl(k==='bar'?'talk':'fit')*40;
 return{t:'Отработать смену',m:j.m,pay,n:{en:j.en,mood:-9,wash:-8},x:j.x,game:'Смена: '+j.n.toLowerCase(),leave:1,need:()=>once('work')||(S.min<480||S.min>=1020?'Смены начинаются с 8:00 до 17:00':'')||(k==='off'&&(S.day-1)%7>4?'В выходные офис отдыхает':'')||(S.need.mood<10?'Нет настроения работать, сначала отвлекись':''),
 f:(s,q)=>{S.today.work=1;S.shifts++;if(k==='off')S.offDays++;if(k==='bar')like('lena',.5);if(k==='off')like('mark',.5);return q>.9?'Идеальная смена. Всё получалось с первого раза, и это заметили.':q>.5?'Хорошая смена. Ноги гудят, но день прошёл не зря.':'Смена как смена. Часы шли медленно, но дошли.'}}}
const hire=(k,need)=>({t:'Устроиться: '+JOB[k].n.toLowerCase(),if:()=>S.job!==k,need,info:'смена от '+rub(k==='off'?RANK[0][1]:JOB[k].pay),f:()=>{S.job=k;if(k==='off')S.wasOff=1;return'Есть работа. Одна смена в день, начинать с 8:00 до 17:00. Место: '+JOB[k].where+'.'}});

const MENU={
 board:()=>({t:'Доска объявлений',b:S.job==='cour'?'Заказы на сегодня: пицца, цветы и один очень тяжёлый аквариум.':'«Нужны курьеры. Опыт не нужен, нужны ноги». Ниже кто-то ищет черепаху.',o:[...(S.job==='cour'?[shift('cour')]:[]),hire('cour')]}),
 bed:()=>({t:'Кровать',b:S.min>=1200?'За окном темно. Можно ложиться.':'Подушка смотрит с пониманием.',o:[
  {t:'Лечь спать до утра',need:()=>S.min<1140&&S.need.en>35?'Рано: ложиться можно после 19:00 или когда совсем нет сил':'',info:'новый день',go:()=>{$('sheet').hidden=true;mode='sleep';sleep()}},
  {t:'Вздремнуть',m:90,n:{en:22},need:()=>once('nap'),f:()=>{S.today.nap=1},say:'Полтора часа тишины. На щеке отпечатался шов подушки.'},
  {t:'Погладить кота',if:()=>S.cat,m:10,n:{mood:10},need:()=>once('cat'),f:()=>{S.today.cat=1},say:'Кот включает мотор. Соседи снизу, наверное, думают, что это холодильник.'}]}),
 kitchen:()=>({t:'Кухня',b:S.meals?`Порций еды: ${S.meals}.`:'В холодильнике свет и половинка лимона. Продукты есть в магазине через дорогу.',o:[
  {t:'Приготовить нормальный ужин',m:45,n:{food:48,mood:6,en:4},x:{cook:1.4},game:'Не дай пригореть',need:()=>S.meals?'':'Нет продуктов',f:(s,q)=>{S.meals--;return q>.6?'Пахнет так, что за стеной кто-то вздыхает. Вкусно получилось.':'Чуть пригорело снизу, но если есть сверху — отлично.'}},
  {t:'Перекусить на скорую руку',m:10,n:{food:28},need:()=>S.meals?'':'Нет продуктов',f:()=>{S.meals--},say:'Бутерброд стоя у окна. Классика.'},
  {t:'Выпить чаю',m:10,n:{mood:4,en:3},need:()=>once('tea'),f:()=>{S.today.tea=1},say:'Чай горячий, кружка с отбитым краем. Всё правильно.'}]}),
 shower:()=>({t:'Душ',b:'Горячая вода есть. Это уже хороший день.',o:[{t:'Принять душ',m:20,n:{wash:70,mood:4,en:4},say:'Акустика такая, что пора записывать альбом.'},{t:'Быстро умыться',m:5,n:{wash:20},say:'Холодная вода в лицо. Мир стал резче.'}]}),
 desk:()=>({t:'Письменный стол',b:'Ноутбук гудит, как маленький самолёт.',o:[
  {t:'Онлайн-курс',m:90,n:{en:-11,mood:-3},x:{smart:1.8},say:'Половина понятна сразу, вторая — после чая. Конспект на четыре страницы.'},
  {t:'Рисовать в блокноте',m:60,n:{mood:10,en:-5},x:{art:1.6},say:'Вид из окна, в третий раз. С каждым разом дом всё живее.'},
  {t:'Играть на гитаре',if:()=>has('guitar'),m:60,n:{mood:16,en:-4},x:{art:2},game:'Попади в ритм',say:'Аккорд F всё ещё враг, но уже знакомый.'},
  {t:'Взять подработку',m:180,pay:750+lvl('smart')*110+(has('pc')?500:0),n:{en:-17,mood:-6},x:{smart:.8},need:()=>lvl('smart')<2?'Нужен ум 2':once('free'),f:()=>{S.today.free=1},say:'Заказчик просит «поиграть со шрифтами». Поиграли, сдали.'},
  {t:'Смотреть сериал',m:90,n:{mood:14,en:3},say:'«Ещё одну серию» — и так три раза.'},
  {t:'Купить вещи в комнату',go:()=>open_(MENU.market)}]}),
 market:()=>({t:'Барахолка онлайн',b:'Доставка до двери. Дверь хлопает, предупреди курьера.',o:[...Object.entries(ITEMS).filter(([k])=>!has(k)).map(([k,i])=>({t:i[0],c:i[1],n:{mood:10},info:i[2],f:()=>{S.items.push(k);return`${i[0]}: теперь это часть твоей комнаты.`}})),{t:'Назад к столу',go:()=>open_(MENU.desk)}]}),
 shop:()=>({t:'Касса',b:`«Пакет нужен?» — вечный вопрос.\nДома порций еды: ${S.meals}.`,o:[
  {t:'Продукты на три порции',c:360,m:10,f:()=>{S.meals+=3;return'Крупа, овощи, что-то к чаю. Дома порций еды: '+S.meals+'.'}},
  {t:'Лапша и сок',c:110,m:10,n:{food:22,mood:-1},say:'Съедено прямо у входа. Баба Нина всё видит.'},
  {t:'Мороженое',c:90,m:5,n:{mood:8,food:5},need:()=>once('ice'),f:()=>{S.today.ice=1},say:'Пломбир в стаканчике. Стаканчик, как всегда, вкуснее.'}]}),
 cafe:()=>({t:'Барная стойка',b:S.job==='bar'?'Фартук висит на своём месте.':'Пахнет кофе и корицей. На доске мелом: «Ищем бариста».',o:[
  ...(S.job==='bar'?[shift('bar')]:[]),{t:'Кофе и круассан',c:260,m:20,n:{food:24,en:14,mood:6},say:'Крошки повсюду, день спасён.'},{t:'Горячий обед',c:420,m:35,n:{food:58,mood:8},say:'Суп, второе и компот. Как в детстве, но на керамике.'},hire('bar',()=>lvl('talk')<2?'Нужно общение 2: чаще разговаривай с людьми':'')]}),
 office:()=>({t:'Рабочее место',b:S.job==='off'?`Должность: ${RANK[S.rank][0].toLowerCase()}. Отработано смен: ${S.offDays}.`:'На ресепшен висит листок: «Ищем стажёра. Скрепки свои».',o:[
  ...(S.job==='off'?[shift('off'),{t:'Попросить повышение',if:()=>S.rank<2,m:20,need:()=>S.rank===0?(S.offDays<4||lvl('smart')<5?'Нужны 4 смены и ум 5':''):(S.offDays<10||lvl('smart')<6||lvl('talk')<4?'Нужны 10 смен, ум 6 и общение 4':''),n:{mood:25},f:()=>{S.rank++;return`Новая должность: ${RANK[S.rank][0].toLowerCase()}. Ставка — ${rub(RANK[S.rank][1])} за смену.`}}]:[]),
  hire('off',()=>lvl('smart')<3?'Нужен ум 3: учись дома или в библиотеке':'')]}),
 gym:()=>({t:'Зал',b:'Музыка из девяностых, гантели оттуда же.',o:[
  {t:'Силовая тренировка',c:200,m:75,n:{en:-20,mood:9,wash:-22},x:{fit:2},game:'Держи темп',need:()=>once('gym'),f:()=>{S.today.gym=1},say:'Руки дрожат, лицо красное, внутри оркестр.'},
  {t:'Растяжка',c:100,m:40,n:{en:6,mood:7},x:{fit:.6},need:()=>once('str'),f:()=>{S.today.str=1},say:'До пальцев ног осталось пять сантиметров. Вчера было шесть.'}]}),
 lib:()=>({t:'Читальный стол',b:'Лампа, тишина и чья-то закладка на 112-й странице.',o:[
  {t:'Заниматься',m:90,n:{en:-9},x:{smart:2.3},say:'Здесь мысли идут ровнее, чем дома.'},{t:'Читать роман',m:75,n:{mood:14,en:-2},x:{art:.8,smart:.4},say:'Семьдесят страниц как одна. Герой так и не позвонил.'},{t:'Кулинарная книга',m:45,n:{en:-3},x:{cook:1.3},say:'Оказывается, лук надо было томить, а не пугать.'}]}),
 park:()=>({t:'Скамейка у пруда',b:['Листья падают так, будто репетировали.','Пруд замёрз, утки переехали в тёплую лужу у трубы.','Кто-то выцарапал на скамейке: «Всё будет». Без уточнений.','Вода блестит, кто-то смеётся на том берегу.'][se(S)],o:[
  {t:'Посидеть и посмотреть на воду',m:30,n:{mood:12,en:3},need:()=>once('sit'),f:()=>{S.today.sit=1},say:'Полчаса ничего не происходит. Очень хорошо.'},
  {t:'Пробежка вокруг пруда',m:45,n:{en:-15,mood:8,wash:-15},x:{fit:1.4},need:()=>once('jog'),f:()=>{S.today.jog=1},say:'Три круга. На третьем утка смотрит с уважением.'},
  {t:'Рисовать с натуры',m:75,n:{mood:12,en:-6},x:{art:1.9},say:'Деревья не двигаются — идеальные модели.'},
  {t:'Сыграть для прохожих',if:()=>has('guitar'),m:90,pay:350+lvl('art')*140,n:{mood:18,en:-12},x:{art:1.6,talk:.5},game:'Попади в ритм',need:()=>lvl('art')<3?'Нужно творчество 3':once('busk')||(S.w!=='clear'?'В такую погоду струны не звучат':''),f:()=>{S.today.busk=1;S.busk++},say:'Девочка в жёлтой куртке танцует. Потом останавливаются ещё пятеро.'}]}),
 npc:k=>()=>{const p=NPC[k],r=S.rel[k];return{t:p.n,b:pick(p.lines[tier(k)]),o:[
  {t:'Поболтать',m:30,n:{mood:7},x:{talk:.9},need:()=>once('t'+k),f:()=>{S.today['t'+k]=1;like(k,1);return pick(p.lines[tier(k)])}},
  {t:'Подарить: '+p.gift.toLowerCase(),c:350,need:()=>once('g'+k)||(r<1?'Сначала стоит познакомиться':''),f:()=>{S.today['g'+k]=1;like(k,1.2);return`${p.n} смотрит на подарок, потом на тебя. «Ну зачем… Спасибо. Правда».`}},
  {t:k==='nina'?'Помочь с сумками и выпить чаю':'Погулять вместе',m:90,n:{mood:22,en:-5,...(k==='nina'?{food:20}:{})},x:{talk:.8},leave:1,need:()=>r<3?'Нужно узнать друг друга ближе (отношения 3)':once('w'+k),f:()=>{S.today['w'+k]=1;like(k,1.4);return k==='nina'?'Чай с чабрецом, пирог и сорок лет трамвайных историй. Уходишь с банкой варенья.':'Вы обходите двор, потом парк, потом снова двор. Никто не предлагает расходиться.'}},
  {t:'Признаться в чувствах',if:()=>p.love&&!S.love,m:20,n:{mood:40},need:()=>r<8?'Пока рано (отношения 8)':'',f:()=>{S.love=k;S.rel[k]=10;return`Пауза длиной в целый двор. Потом ${p.n} улыбается: «Я уж думала, это придётся делать мне».`.replace('думала',k==='timur'?'думал':'думала')}}]}}
};
const talk=k=>({n:NPC[k].n,who:k,if:()=>S.min>=NPC[k].from*60&&S.min<NPC[k].to*60,f:()=>open_(MENU.npc(k))});
const door=(k,n,x)=>({x,n,f:()=>isOpen(k)?go(k,54):toast(`Закрыто. Часы работы: ${HOURS[k][0]}:00–${HOURS[k][1]}:00`)});
const out=x=>({x:21,n:'Выйти на улицу',f:()=>go('street',x)});
const m=(x,n,k)=>({x,n,f:()=>open_(MENU[k])});
const SPOTS={
 street:[{x:162,n:'Домой',f:()=>go('home',50)},{x:330,sit:1,...talk('nina')},m(386,'Доска объявлений','board'),door('shop','Магазин',556),door('cafe','Кафе',734),door('office','Офис',884),door('gym','Спортзал',1156),door('lib','Библиотека',1379),m(1600,'Скамейка у пруда','park')],
 home:[out(162),m(82,'Кухня','kitchen'),m(180,'Кровать','bed'),m(264,'Письменный стол','desk'),m(340,'Душ','shower')],
 shop:[out(556),m(282,'Касса','shop')], cafe:[out(734),m(196,'Барная стойка','cafe'),{x:262,behind:1,...talk('lena')}],
 office:[out(884),m(102,'Рабочее место','office'),{x:205,...talk('mark')}], gym:[out(1156),m(112,'Тренировка','gym'),{x:240,...talk('timur')}],
 lib:[out(1379),m(240,'Читальный стол','lib'),{x:320,behind:1,...talk('asya')}]};
const spots=()=>SPOTS[S.scene].filter(s=>!s.if||s.if());
const width=()=>S.scene==='street'?STREET:ROOM[S.scene].w;
function go(sc,x){beep(0,5);busy=true;mode='fade';fade('',()=>{S.scene=sc;S.x=x;goal=null;cam=camTo()},60).then(()=>{busy=false;if(mode==='fade')mode='play';save()})}

function phone(){
 const pips=(v,c)=>`<span class="pips" style="--c:${c}" aria-label="${Math.floor(v)} из 10">${Array.from({length:10},(_,i)=>`<i class="${i<Math.floor(v)?'on':''}"></i>`).join('')}</span>`;
 const job=S.job?(S.job==='off'?RANK[S.rank][0]:JOB[S.job].n):'пока нет';
 menuFn=null;show('Телефон',`<div class="cols"><div><h3>Цели на год: ${S.goals.length} из ${GOALS.length}</h3><ul class="goals">${GOALS.map(([k,t])=>`<li class="${S.goals.includes(k)?'ok':''}">${t}</li>`).join('')}</ul></div>
 <div><h3>Навыки</h3><ul>${Object.keys(SKILL).map(k=>`<li>${SKILL[k]}${pips(lvl(k),'#2f7f86')}</li>`).join('')}</ul><br><h3>Люди</h3><ul>${Object.keys(NPC).map(k=>`<li>${NPC[k].n}${pips(S.rel[k],'#c2478a')}</li>`).join('')}</ul></div>
 <div><h3>Дела</h3><ul><li>Работа<b>${job}</b></li><li>Порций еды дома<b>${S.meals}</b></li><li>Аренда через<b>${7-(S.day-1)%7} дн.</b></li><li>К оплате<b>${rub(RENT+S.debt)}</b></li></ul></div></div>`,
 [{t:'Как играть',go:()=>help(phone)},{t:'Сохранить и выйти в меню',go:()=>{save();toTitle()}}],undefined,true)}
function help(back){show('Как играть','Ходи стрелками или клавишами A и D. Чтобы что-то сделать, нажми E, пробел или кнопку над предметом. На телефоне просто касайся места, куда идти.\n\nСледи за сытостью, энергией, настроением и чистотой. Если еда или силы кончатся, день оборвётся. Ложиться спать нужно до двух ночи.\n\nКаждый понедельник аренда: 3000 ₽. Год длится 28 дней, по неделе на время года. Игра сохраняется сама в этом браузере.',[{t:'Понятно',go:back}],back)}

// ---- Экран ----
const needEl={};
for(const k in NEED){const d=document.createElement('div');d.className='need';d.innerHTML=`<img src="${icon(k,NEED[k][1])}" alt=""><div class="track" role="meter" aria-label="${NEED[k][0]}" title="${NEED[k][0]}" aria-valuemin="0" aria-valuemax="100"><i style="--c:${NEED[k][1]}"></i></div>`;$('needs').append(d);needEl[k]=d}
function hud(){for(const k in NEED){const v=Math.round(S.need[k]),d=needEl[k];d.classList.toggle('low',v<22);const t=d.lastChild;t.firstChild.style.width=v+'%';t.setAttribute('aria-valuenow',v)}
 const h=Math.floor(S.min/60)%24;$('time').textContent=`${h}:${String(Math.floor(S.min%60)).padStart(2,'0')}`;$('date').textContent=`${WD[(S.day-1)%7]}, день ${S.day}, ${SEASON[se(S)].toLowerCase()}`;$('money').textContent=rub(S.money)}

function camTo(){const w=width();return w<=VW?-(VW-w)/2:clamp(S.x-VW/2,0,w-VW)}
function draw(){
 const st=S.scene==='street';g.imageSmoothingEnabled=false;const c=Math.round(cam);
 if(st)street(S,c);else{OX=-c;ROOM[S.scene].draw(S)}
 finish(S,!st);TINT=dark((S.min/60)%24)*(st?.8:.4);OX=-c;const L=spots();if(st)walkers(S,c);
 for(const s of L)if(s.who&&s.behind){const p=NPC[s.who];g.save();person(s.x,p.look,S.x>s.x?1:-1,0,0,0);g.restore();const cc=S.scene==='cafe'?['#d9a066','#4a3040','#b57c48']:['#8a5238','#6b4030','#7a4630'];R(s.x-12,-17,24,17,cc[0]);R(s.x-12,-19,24,3,cc[1]);R(s.x-10,-15,1,14,cc[2])}
  else if(s.who)person(s.x,NPC[s.who].look,S.x>s.x?1:-1,0,s.sit,0);
 if(S.scene==='home'&&S.cat)cat(catP.x,catP.d,Math.abs(catP.t-catP.x)>1);
 if(mode==='title'||mode==='make'){person(S.x,lookOf(S.look),1)}else person(S.x,lookOf(S.look),dir,moving?T:0,0,4);
 if(st)car(S,c);
 TINT=0;weather(S,!st);
 if(mode==='play')for(const s of L)if(s!==cur){const y=-(s.who?46:44)+(calm?0:Math.round(Math.sin(T*3+s.x)));R(s.x-3,y,6,2,'#2d1b36');R(s.x-2,y,4,1,'#fff6e6');R(s.x-1,y+1,2,1,'#fff6e6')}
}
let last=0,acc=0;
function frame(t){
 const dt=Math.min(.05,(t-last)/1000||0);last=t;T+=dt;
 if(mode==='play'){
  let v=(keys.r?1:0)-(keys.l?1:0);if(v)goal=null;else if(goal){v=Math.sign(goal.x-S.x);if(Math.abs(goal.x-S.x)<2){v=0;const a=goal.s;goal=null;if(a)a.f()}}
  moving=v;if(v){dir=v;S.x=clamp(S.x+v*(S.scene==='street'?105:80)*dt,10,width()-10)}
  if(mode==='play'){pass(dt*.8);acc+=dt;if(acc>1){acc=0;hud();goals();save();
   if(S.scene!=='street'&&S.scene!=='home'&&!isOpen(S.scene)){const b=SPOTS[S.scene][0];toast('Закрываемся, до завтра!');b.f()}else collapse()}}
  const d=Math.abs(catP.t-catP.x);if(d>1){catP.d=Math.sign(catP.t-catP.x);catP.x+=catP.d*22*dt}else if(Math.random()<.003)catP.t=60+Math.random()*250;
 }else moving=0;
 if(mode==='title'||mode==='make'){cam=VH>VW*1.2?S.x-VW*.5:24-VW*.5}else{const c=camTo();cam+=(c-cam)*Math.min(1,dt*8)}
 cur=null;if(mode==='play'){let b=22;for(const s of spots()){const d=Math.abs(s.x-S.x);if(d<b){b=d;cur=s}}}
 const tag=$('tag');if(cur){if(tag.dataset.n!==cur.n){tag.dataset.n=cur.n;tag.innerHTML=matchMedia('(hover:hover)').matches?'<kbd>E</kbd>':'';tag.append(cur.n)}tag.hidden=false;const k=PX/(window.devicePixelRatio||1),w=tag.offsetWidth;tag.style.transform=`translate(${clamp((cur.x-cam)*k-w/2,8,innerWidth-w-8)|0}px,${Math.max(8,(GY-50)*k-46)|0}px)`}else tag.hidden=true;
 if(M&&!M.done){const p=((t-M.t0)/1000*(.55+M.i*.16))%2;M.p=(p<1?p:2-p)*100;$('run').style.left=M.p+'%'}
 draw();requestAnimationFrame(frame)}

// ---- Ввод ----
const K={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.ctrlKey||e.metaKey||e.altKey)return;
 if(mode==='mini'){if((e.code==='Space'||e.code==='Enter'||e.code==='KeyE')&&document.activeElement!==$('miSkip')){e.preventDefault();if(!e.repeat)hit()}return}
 if(mode==='menu'){const b=[...$('shO').children];if(e.code==='Escape'&&onX&&!busy)onX();else if(/^Digit[1-9]$/.test(e.code))b[e.code[5]-1]?.click();else if(e.code==='ArrowDown'||e.code==='ArrowUp'){e.preventDefault();const a=b.filter(x=>!x.disabled);if(a.length)a[(a.indexOf(document.activeElement)+(e.code==='ArrowDown'?1:a.length-1))%a.length].focus()}return}
 if(mode!=='play')return;
 if(K[e.code]){keys[K[e.code]]=1;e.preventDefault()}
 else if(!e.repeat&&(e.code==='KeyE'||(e.code==='Space'||e.code==='Enter')&&!['bPhone','bSound'].includes(document.activeElement.id))){e.preventDefault();cur?.f()}
 else if(e.code==='KeyP')phone()});
addEventListener('keyup',e=>{if(K[e.code])keys[K[e.code]]=0});
addEventListener('blur',()=>keys={});
cv.addEventListener('pointerdown',e=>{audio();if(mode!=='play')return;document.activeElement?.blur?.();const x=e.clientX*(window.devicePixelRatio||1)/PX+cam;const s=spots().filter(s=>Math.abs(s.x-x)<18).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];goal={x:clamp(s?s.x:x,10,width()-10),s}});
$('tag').onclick=()=>{if(mode==='play')cur?.f()};
$('shX').onclick=()=>{if(!busy)onX?.()};
$('bPhone').onclick=()=>{if(mode==='play')phone()};
const snd=()=>{$('bSound').textContent='Звук: '+(sound?'вкл':'выкл');$('bSound').setAttribute('aria-pressed',sound)};snd();
$('bSound').onclick=()=>{sound=!sound;audio();if(vol)vol.gain.value=sound?.5:0;try{localStorage.setItem('panelka-sound',sound?'1':'0')}catch(e){}snd();$('bSound').blur()};
addEventListener('pagehide',save);

// ---- Титул ----
function toTitle(){queue=[];M=null;$('sheet').hidden=$('mini').hidden=true;$('hud').hidden=true;$('title').hidden=false;$('make').hidden=true;$('menu').hidden=false;const s=load();$('bCont').hidden=!s;$('bNew').className=s?'':'main';mode='title';S=fresh(undefined,s?.look);S.min=1170;S.x=VH>VW*1.2?205:112;}
function begin(s){S=s;mode='play';$('title').hidden=true;$('hud').hidden=false;$('hud').inert=false;cam=camTo();hud();save();document.activeElement?.blur?.()}
$('bCont').onclick=()=>{audio();const s=load();if(s)begin(s)};
$('bHelp').onclick=()=>{const b=()=>{$('sheet').hidden=true;mode='title'};help(b)};
$('bNew').onclick=()=>{audio();mode='make';$('menu').hidden=true;$('make').hidden=false;$('warn').hidden=!load();looks()};
$('bBack').onclick=toTitle;
$('bRand').onclick=()=>{for(const k in LOOK)S.look[k]=Math.random()*LOOK[k].length|0;if(!$('pname').value)$('pname').value=pick(['Саша','Женя','Валя','Слава','Никита','Мира','Алия','Тая']);looks()};
function looks(){const N={skin:'Кожа',hair:'Волосы',shirt:'Одежда',style:'Причёска'},ST=['Короткая','Каре','Длинная'];$('looks').innerHTML=Object.keys(N).map(k=>`<div class="lk"><span>${N[k]}</span><div>${LOOK[k].map((c,i)=>`<button type="button" data-k="${k}" data-i="${i}" aria-pressed="${S.look[k]===i}" aria-label="${N[k]}: ${k==='style'?ST[i]:'вариант '+(i+1)}" ${k==='style'?'style="width:auto;padding:0 10px"':`style="background:${c}"`}>${k==='style'?ST[i]:''}</button>`).join('')}</div></div>`).join('')}
$('looks').onclick=e=>{const b=e.target.closest('button');if(b){S.look[b.dataset.k]=+b.dataset.i;looks();$('looks').querySelector(`[data-k=${b.dataset.k}][data-i="${b.dataset.i}"]`).focus()}};
$('make').onsubmit=e=>{e.preventDefault();const s=fresh($('pname').value.trim()||'Саша',S.look);s.x=205;begin(s);
 show(`Привет, ${s.name}`,'Вот он, твой дом: четыре этажа, скрипучая дверь и комната с видом на всё сразу. Ключ холодный, рюкзак тяжёлый.\n\nДля начала осмотрись: зайди домой, поздоровайся с соседкой на скамейке, загляни в парк справа. А ещё понадобится работа: аренда каждый понедельник.',[{t:'Начать день',go:hide}],null)};

const boot=d=>{toTitle();if(good(d?.S))begin({...fresh(),...d.S});requestAnimationFrame(frame)};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot({});
