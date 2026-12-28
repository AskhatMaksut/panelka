// Места за пределами комнаты и занятия персонажа в них. Холст 200×126, пол с 96.
const PLACES={home:'Дом',park:'Парк',cafe:'Кафе',office:'Офис',class:'Аудитория',lib:'Библиотека',gym:'Спортзал',shop:'Магазин',road:'В дороге',clinic:'Больница'};
const zzz=(x,y)=>{for(let i=0;i<3;i++){const b=y-i*8-(calm?0:(T*3)%6),a=x+i*6;R(a,b,4,1,'#fff');R(a+2,b+1,1,1,'#fff');R(a+1,b+2,1,1,'#fff');R(a,b+3,4,1,'#fff')}};
const steam=(x,y)=>{for(let i=0;i<3;i++)R(x+i*3,y-(calm?i:(T*4+i*2)%5),1,2,'#fff')};
function lying(l,x,y,sick,cover){ // голова слева, y — верх подушки
 R(x+2,y-6,9,8,l.skin);R(x,y-7,11,3,l.hair);R(x,y-7,3,8,l.hair);
 if(sick){R(x+7,y-4,1,2,'#2d1b36');R(x+4,y-8,8,3,'#7fc4e8');R(x+6,y-10,4,2,'#d8eef8');R(x+10,y-1,5,1,'#fff');R(x+14,y-1,2,1,'#d93a2b');R(x+4,y-1,3,2,'#e88a7a')}else R(x+7,y-2,3,1,'#2d1b36');
 const br=calm?0:Math.round(Math.sin(T*1.6)*.6);R(x+12,y-2-br,40,8+br,cover);R(x+12,y-2-br,40,2,mix(cover,'#ffffff',.3))}
const wall=(c,f,s)=>{R(0,0,RW,96,c);for(let x=0;x<RW;x+=10)R(x,0,1,96,mix(c,'#ffffff',.1));R(0,0,RW,3,mix(c,'#2d1b36',.3));R(0,92,RW,4,s||'#fff1dc');R(0,96,RW,30,f);for(let j=0;j<5;j++)R(0,96+j*6,RW,1,mix(f,'#2d1b36',.2))};
const glass=(x,y,w,h,u,v)=>{R(x-2,y-2,w+4,h+4,'#fff1dc');for(let i=0;i<h;i++)R(x,y+i,w,1,mix(u,v,i/h));for(let i=0;i<w/8;i++){const b=6+hash(i,x)*h*.4|0;R(x+i*8,y+h-b,Math.min(7,w-i*8),b,mix(v,'#4a4470',.55))}R(x+(w>>1),y,1,h,'#fff1dc')};
const BG={
 park(o,go){for(let i=0;i<96;i+=2)R(0,i,RW,2,mix(o.u,o.v,i/96));
  if(o.night)for(let i=0;i<26;i++)R(hash(i)*RW,hash(i,2)*50,1,1,'#fff6e6');disc(o.night?160:40,20,7,o.night?'#fff6e6':'#fff3c0');
  for(const[k,y,c,w]of[[4,62,mix(o.v,'#4a4470',.35),24],[9,78,mix(o.v,'#33733c',.55),18]])for(let i=0;i<14;i++){const x=((i*w-go*k)%(14*w)+14*w)%(14*w)-w;if(k===4)R(x,y-hash(i,1)*22,w-4,40,c);else disc(x+9,y+8,11+hash(i)*5|0,c)}
  const gr=o.m>10||o.m<2?'#eef3f5':o.m>7?'#b0904a':'#6fa24a',lf=o.m>10||o.m<2?0:o.m>7?['#d9712e','#b34a27']:['#4f9a45','#33733c'];R(0,84,RW,42,gr);R(0,104,RW,14,'#c9b79e');R(0,104,RW,1,'#a8967c');
  for(let i=0;i<5;i++){const x=((i*56+20-go*22)%280+280)%280-40;if(i%2){R(x,58,2,44,'#3a2b45');R(x-3,55,8,4,'#fff1dc');if(o.night)for(let j=0;j<22;j++)R(x+1-j/2,59+j*2,j+1,2,'rgba(255,220,140,.12)')}else{R(x-2,66,5,34,'#6b4636');if(lf){disc(x,54,14,lf[1]);disc(x+4,50,11,lf[0])}else{R(x-9,56,9,2,'#6b4636');R(x+1,44,2,24,'#6b4636');R(x+3,60,8,2,'#6b4636');R(x-9,55,9,1,'#fff');R(x+3,59,8,1,'#fff')}}}
  for(let i=0;i<9;i++)R(((i*31-go*22)%279+279)%279-30,108+(i%3)*3,4,1,'#a8967c')},
 cafe(o){wall('#8f4438','#7a4a38');glass(12,22,56,38,o.u,o.v);R(84,14,44,24,'#2d1b36');for(let j=0;j<4;j++){R(89,19+j*5,16+j*7%9,1,'#fff1dc');R(118,19+j*5,5,1,'#f2d33d')}
  for(let i=0;i<4;i++){R(26+i*48,0,1,8,'#2d1b36');R(22+i*48,8,9,4,'#2f7f86');R(24+i*48,12,5,2,'#fff3c0')}
  GY=96;person(166,{skin:'#f3c9a5',hair:'#b8452e',shirt:'#2d1b36',style:2,apron:'#2f7f86'},-1);GY=0;R(142,72,58,26,'#d9a066');for(let i=0;i<8;i++)R(142+i*8,75,1,23,'#b57c48');R(140,69,60,4,'#4a3040');R(178,54,18,15,'#c3cbd2');R(178,54,18,3,'#fff');R(181,60,5,4,'#2d1b36');R(145,62,12,7,'#a9d3dc');R(147,65,4,3,'#d9a441')},
 office(o){wall('#b9ccc8','#6f7f8c');glass(14,14,86,40,o.u,o.v);R(122,16,46,28,'#fff');[6,10,8,14,18].forEach((h,i)=>R(127+i*8,41-h,5,h,i===4?'#d93a2b':'#5a86b8'));R(150,72,46,3,'#fff');R(153,75,2,22,'#4a5866');R(191,75,2,22,'#4a5866');R(166,58,18,12,'#2d1b36');R(168,60,14,8,'#7fb8d0');R(174,70,2,2,'#2d1b36');R(14,86,9,10,'#c9604a');[[8,74],[16,70],[15,78]].forEach(a=>R(a[0],a[1],9,6,'#4f9a45'))},
 class(o){wall('#d9c79a','#9a6a48');R(46,14,96,42,'#7c4a3a');R(48,16,92,38,'#2f5a4a');for(let j=0;j<4;j++)R(54,22+j*8,30+hash(j)*40|0,1,'#e8f0e4');R(116,40,16,1,'#e8f0e4');R(116,28,1,12,'#e8f0e4');glass(160,18,30,36,o.u,o.v);GY=98;person(28,{skin:'#dfa678',hair:'#d8d4d8',shirt:'#5a6fa8',style:0,glasses:1},1);GY=0;for(let i=0;i<2;i++){R(152,84+i*9,44,3,'#c17a4d')}},
 lib(o){wall('#7a8f6a','#9a6a48');for(let k=0;k<3;k++){const x=8+k*46;R(x,12,42,84,'#6b4030');for(let j=0;j<6;j++){R(x+2,15+j*13,38,11,'#3f2530');for(let i=0;i<9;i++)if(hash(i+k*9,j)>.1)R(x+3+i*4,16+j*13+(hash(i,j+k)*3|0),3,10-(hash(i,j+k)*3|0),['#b8452e','#2f7f86','#d9a441','#6b4a8c','#e9d3b4'][(i*5+j*3+k)%5])}}glass(152,20,38,40,o.u,o.v)},
 gym(){wall('#54407a','#4a4355');R(0,10,RW,3,'#e0a81c');R(14,20,70,50,'#a9c6d2');for(let i=0;i<4;i++)R(22+i*15,22,3,44,'#d3e5ea');for(let j=0;j<2;j++){R(12,80+j*9,64,2,'#c3cbd2');for(let i=0;i<4;i++){R(16+i*15,75+j*9,2,5,'#2d1b36');R(18+i*15,77+j*9,5,1,'#fff');R(23+i*15,75+j*9,2,5,'#2d1b36')}}R(176,3,1,30,'#c3cbd2');R(170,33,14,34,'#c94434');R(170,33,4,34,'#96291f');R(170,42,14,3,'#fff1dc');R(136,62,3,36,'#c3cbd2');R(132,62,30,2,'#fff');R(130,57,4,12,'#2d1b36');R(160,57,4,12,'#2d1b36')},
 shop(){wall('#e0c27a','#c9bba6');for(let k=0;k<3;k++){const x=6+k*64;R(x,20,58,76,'#8d99a6');R(x+2,22,54,72,'#4a4355');for(let j=0;j<4;j++){R(x+2,38+j*18,54,2,'#c3cbd2');for(let i=0;i<7;i++)R(x+4+i*7,29+j*18+(i+j)%2*2,5,9-(i+j)%2*2,['#d93a2b','#5f9a4c','#fff1dc','#d9712e','#5a86b8','#ffc94d'][(i*(j+2)+k)%6])}}for(let i=0;i<4;i++)R(16+i*48,4,28,2,'#fffbe8')},
 road(o){wall('#c9d3d6','#5a6470','#8d99a6');const g1=calm?0:T*30;for(let k=0;k<3;k++){const x=10+k*62;R(x-2,16,58,42,'#4a5866');for(let i=0;i<38;i++)R(x,18+i,54,1,mix(o.u,o.v,i/38));for(let i=0;i<9;i++){const a=((i*26-g1)%234+234)%234-20,h=10+hash(i,5)*18|0,l=Math.max(x,a),r=Math.min(x+54,a+20);if(r>l)R(l,56-h,r-l,h,mix(o.v,'#4a4470',.5))}}R(0,8,RW,2,'#e0a81c');for(let i=0;i<6;i++)R(18+i*34+(calm?0:Math.sin(T*3)*1.5),10,2,7,'#e0a81c');for(let i=0;i<4;i++){R(20+i*50,72,20,24,'#2f7f86');R(20+i*50,70,20,5,'#246068')}},
 clinic(o,go,bed){wall('#cfe6df','#a9bdb8');glass(12,16,40,36,o.u,o.v);R(86,14,26,26,'#fff');R(96,18,6,18,'#d93a2b');R(90,24,18,6,'#d93a2b');GY=98;person(170,{skin:'#dfa678',hair:'#33232b',shirt:'#fff',pants:'#7fb8d0',style:1,glasses:1},-1);GY=0;
  if(bed){R(70,60,3,40,'#c3cbd2');R(138,72,3,28,'#c3cbd2');R(72,84,68,8,'#fff');R(72,92,68,2,'#8d99a6');R(75,79,14,6,'#e6f0f4');R(60,44,2,56,'#8d99a6');R(56,44,10,1,'#8d99a6');R(55,46,6,11,'#bfe3f0');R(57,57,1,22,'#8d99a6')}else{R(20,82,50,4,'#5aa39a');R(20,68,50,14,'#6fbab0');R(24,86,3,12,'#8d99a6');R(63,86,3,12,'#8d99a6')}}};
// занятие вне комнаты
function acting(pose,L,place,p){
 const t=calm?0:T,X=96,F=114,bob=Math.floor(t*5)%2;
 if(pose==='sleep'||pose==='sick'){lying(L,76,80,pose==='sick','#7fb8d0');if(pose==='sleep')zzz(92,64);return}
 if(pose==='walk'||pose==='pet'){GY=F;const run=place==='park';person(X,L,1,calm?0:run?T:0);if(pose==='pet')cat(X-26,1,!calm);GY=0;return}
 if(pose==='stand'||pose==='clean'||pose==='wash'||pose==='cook'){GY=F;person(X,L,1,0,0,bob&&pose!=='stand'?-1:0);GY=0;const s=Math.round(Math.sin(t*4)*4);
  if(pose==='clean'){R(107+s/2,86,2,24,'#d9a441');R(104+s,109,9,5,'#e8743b')}
  if(pose==='cook'){R(103,95,8,2,'#2d1b36');R(110,93,14,4,'#3a2b45');steam(112,86)}
  if(pose==='wash')for(let i=0;i<7;i++)R(86+hash(i,2)*22,100+(hash(i)*30-t*9)%30,3,3,'#d8f0f8');return}
 if(pose==='people'){GY=F;person(X-12,L,1);person(X+16,{skin:'#dfa678',hair:'#33232b',shirt:'#c2478a',style:2},-1);GY=0;const a=Math.floor(t/1.6)%2?X+10:X-20;R(a,64,24,11,'#fff');R(a+10,75,3,2,'#fff');for(let i=0;i<3;i++)if(calm||Math.floor(t*4)%4>=i)R(a+5+i*6,68,2,2,'#2d1b36');return}
 if(pose==='gym'){const up=calm?0:bob*9;GY=F;person(X,L,1);GY=0;for(const x of[82,105]){R(x,93-up,8,2,'#e6e8ea');R(x-1,91-up,3,6,'#2d1b36');R(x+6,91-up,3,6,'#2d1b36')}return}
 // сидя за столиком
 R(80,92,3,20,'#5a3a30');R(80,106,16,3,'#5a3a30');R(93,109,2,6,'#5a3a30');GY=F;person(X-6,L,1,0,1);GY=0;
 if(pose==='music'){guitar(X+1,99,bob);return}
 R(104,96,38,3,'#fff1dc');R(108,99,2,16,'#5a3a30');R(136,99,2,16,'#5a3a30');
 if(pose==='eat'){R(112,93,14,3,'#fff');R(114,90,10,3,'#e8743b');steam(115,86);R(131,89,6,7,'#d93a2b');fork(L,X+1,99,bob)}
 else if(pose==='read'){R(110,90,8,6,'#d93a2b');R(118,90,8,6,'#d93a2b');R(111,89,7,5,'#fff1dc');R(118,89,7,5,'#fff');if(!calm&&T%4<.5)R(116,86,2,6,'#fff');R(X+1,98,9,3,L.skin)}
 else if(pose==='rest'){R(114,89,7,7,'#fff');R(121,91,2,3,'#fff');steam(115,85);R(X+1,98,9,3,L.skin)}
 else{R(116,84,2,12,'#2d1b36');R(106,95,12,1,'#8d99a6');R(X+1,96-bob,9,3,L.skin);R(X+1,99+bob-1,8,2,L.skin);R(113,86,3,8,'rgba(120,220,220,.5)')}}
const guitar=(x,y,b)=>{R(x-2,y-6,12,9,'#d9712e');R(x+2,y-4,3,3,'#4a3040');R(x+9,y-9,12,2,'#5a3a30');R(x+1,y-3-b*2,3,4,'#f3c9a5');if(!calm){const k=(T*8)%22;R(x+14,y-14-k,2,4,'#fff');R(x+12,y-11-k,3,2,'#fff')}};
const fork=(L,x,y,b)=>{if(b){R(x+1,y-14,3,8,L.skin);R(x+4,y-17,1,5,'#c3cbd2')}else{R(x+1,y-2,10,3,L.skin);R(x+11,y-5,1,4,'#c3cbd2')}};
function scene(p,has,pose,now,place){
 if(place==='home'||!BG[place]){room(p,has,pose,now);return}
 const h=now.getHours()+now.getMinutes()/60,[u,v]=sky(h,false),night=h>=19||h<6.5;GY=OX=0;
 if((pose==='sleep'||pose==='sick')&&place!=='clinic'){room(p,has,pose,now);return}
 const go=calm?0:pose==='walk'||pose==='pet'?T:0;BG[place]({u,v,night,m:now.getMonth()},go,pose==='sleep'||pose==='sick');
 acting(pose==='desk'&&place==='shop'?'stand':pose,lookOf(p.look),place,p);
 if(night||pose==='sleep'){g.fillStyle=`rgba(28,20,70,${pose==='sleep'?.4:place==='park'?.28:.08})`;g.fillRect(0,0,RW,RH)}}
