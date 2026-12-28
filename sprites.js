// Спрайты: всё рисуется прямоугольниками на маленьком холсте.
const cv=document.getElementById('cv'), g0=cv.getContext('2d');
let g=g0,GY=0,OX=0,T=0;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round((x+OX)*2)/2,Math.round((y+GY)*2)/2,w,h)};
const hash=(a,b=0)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5;return v-Math.floor(v)};
const mix=(a,b,t)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
function disc(x,y,r,c){for(let i=-r;i<=r;i++){const w=Math.round(Math.sqrt(r*r-i*i+r*.6));R(x-w,y+i,w*2,1,c)}}
// Персонаж рисуется в буфер с шагом в полклетки (рост 96 точек), затем получает контур.
const PB=document.createElement('canvas'),PC=PB.getContext('2d',{willReadFrequently:true}),SB=document.createElement('canvas'),SC=SB.getContext('2d');PB.width=SB.width=130;PB.height=SB.height=130;
const OUT='#2a1a2e';
// o: hands [[x,y] ближняя, [x,y] дальняя] от стоп вперёд и вверх, eyes:'closed', talk
function sprite(l,walk=0,sit=0,o={}){
 const c=PC,p=l.pants||'#3d4a6b',pd=mix(p,'#15102a',.35),s=l.shirt,sd=mix(s,'#2d1b36',.28),sl=mix(s,'#ffffff',.3),k=l.skin,kd=mix(k,'#8a3a3a',.22),kl=mix(k,'#ffffff',.25),h=l.hair,hd=mix(h,'#150a1a',.35),hl=mix(h,'#ffffff',.28);
 c.clearRect(0,0,130,130);
 const q=(x,y,w,H,f)=>{c.fillStyle=f;c.fillRect(Math.round(x)+60,Math.round(y)+116,w,H)};
 const limb=(x1,y1,x2,y2,w,f)=>{const n=Math.max(1,Math.ceil(Math.max(Math.abs(x2-x1),Math.abs(y2-y1))));for(let i=0;i<=n;i++)q(x1+(x2-x1)*i/n-w/2,y1+(y2-y1)*i/n-w/2,w,w,f)};
 const br=walk||calm?0:Math.round(Math.sin(T*2.2)*.5+.5);let hip=sit?-21:-40,legs;
 if(sit)legs=[[[17,-21],[18,-4]],[[14,-22],[13,-4]]];
 else if(walk){legs=[0,Math.PI].map(f=>{const a=walk*7+f,t=Math.sin(a)*.55,b=Math.max(0,Math.cos(a))*.95,kx=Math.sin(t)*18,ky=hip+Math.cos(t)*18;return[[kx,ky],[kx+Math.sin(t-b)*17,ky+Math.cos(t-b)*17]]});const low=Math.max(...legs.map(a=>a[1][1]));hip-=low+4;for(const a of legs)for(const b of a)b[1]-=low+4}
 else legs=[[[4,-22],[4,-4]],[[-3,-22],[-4,-4]]];
 const sh=hip-27+br,H=hip-32+br;
 const leg=(a,f,d)=>{limb(0,hip+1,a[0][0],a[0][1],9,f);limb(a[0][0],a[0][1],a[1][0],a[1][1]-1,8,f);q(a[1][0]-5,a[1][1]-1,12,5,d);q(a[1][0]-5,a[1][1]+2,13,2,'#e9e2da')};
 const arm=(t,sx,f,sk)=>{let[x,y]=t;const dx=x-sx,dy=y-(sh+3),D=Math.min(27.5,Math.hypot(dx,dy)||1),a=Math.atan2(dy,dx),e=Math.acos(D/28),X=sx+Math.cos(a+e)*14,Y=sh+3+Math.sin(a+e)*14;x=sx+Math.cos(a)*D;y=sh+3+Math.sin(a)*D;limb(X,Y,x,y,5,sk);limb(sx,sh+3,X,Y,8,f);limb(X-.5,Y,X+(x-X)*.15,Y+(y-Y)*.15,8,mix(f,'#2d1b36',.18));q(x-3,y-3,7,7,sk)};
 const sw=walk?Math.sin(walk*7)*13:0,hd2=o.hands||[[3-sw,sh+28],[-1+sw,sh+28]];
 if(l.style===2){q(-13,H-18,9,36,hd);q(-12,H-18,6,34,h)}
 arm(hd2[1],-1,mix(sd,'#2d1b36',.2),kd);
 leg(legs[1],pd,'#1d1426');leg(legs[0],p,'#33233c');
 // туловище
 q(-9,sh-2,18,3,s);q(-10,sh,20,hip-sh+3,s);q(-10,sh,6,hip-sh+3,sd);q(4,sh+1,4,hip-sh-3,sl);q(-10,hip,20,3,sd);q(-10,hip+3,20,2,'#1d1426');q(4,hip+3,4,2,'#e0a020');
 q(-3,sh-2,10,3,kd);q(-4,sh,12,2,sl);q(-1,sh+10,9,2,mix(s,'#ffffff',.55));q(-1,sh+13,9,1,mix(s,'#ffffff',.55));
 if(l.apron){q(0,sh+5,11,hip-sh+12,l.apron);q(0,sh+5,11,2,mix(l.apron,'#ffffff',.3));q(3,sh+18,6,1,mix(l.apron,'#ffffff',.4))}
 // голова
 q(-3,H-2,8,5,kd);q(-9,H-23,20,22,k);q(-11,H-21,23,18,k);q(-11,H-21,5,17,kd);q(-9,H-3,17,2,kd);q(6,H-20,4,3,kl);q(12,H-13,2,4,k);q(12,H-10,2,1,kd);
 q(-5,H-14,5,7,kd);q(-4,H-13,3,4,k);q(5,H-8,5,2,mix(k,'#e8604a',.35));
 const blink=o.eyes==='closed'||(!calm&&(T%3.9)<.13);
 if(blink)q(5,H-12,5,1,OUT);else{q(5,H-15,4,6,'#fff');q(7,H-15,3,6,OUT);q(8,H-14,1,2,'#fff')}
 q(4,H-18,6,1,hd);if(o.talk)q(6,H-6,5,3,'#7a2430');else{q(6,H-5,5,1,'#7a3038');q(5,H-6,1,1,'#7a3038')}
 if(l.glasses){q(3,H-16,9,1,OUT);q(3,H-9,9,1,OUT);q(3,H-16,1,8,OUT);q(11,H-16,1,8,OUT);q(-5,H-13,8,1,OUT)}
 // волосы
 q(-10,H-27,20,6,h);q(-13,H-24,24,5,h);q(-13,H-22,6,12,h);q(-13,H-24,3,13,hd);q(-7,H-26,11,2,hl);q(-3,H-23,6,1,hl);
 if(l.style===0){q(3,H-29,8,5,h);q(8,H-30,5,4,h);q(4,H-29,5,1,hl);q(-12,H-11,3,3,hd)}
 else{q(1,H-22,10,4,h);q(9,H-20,3,4,h);q(-14,H-22,8,l.style===1?21:24,h);q(-14,H-20,3,l.style===1?18:22,hd);q(-10,H-16,1,10,hl);q(-7,H-12,2,l.style===1?10:12,h)}
 arm(hd2[0],-2,s,k);
 // контур
 SC.globalCompositeOperation='source-over';SC.clearRect(0,0,130,130);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])SC.drawImage(PB,a,b);SC.globalCompositeOperation='source-in';SC.fillStyle=OUT;SC.fillRect(0,0,130,130);SC.globalCompositeOperation='source-over';SC.drawImage(PB,0,0);return SB}
function person(x,l,dir=1,walk=0,sit=0,y=0,o){
 const im=sprite(l,walk,sit,o);R(x-(sit?6:8),GY?-.5:0,sit?20*1:16,2,'rgba(25,12,35,.3)');
 g.save();g.imageSmoothingEnabled=false;g.translate(Math.round((x+OX)*2)/2,Math.round((y+GY)*2)/2);g.scale(dir,1);g.drawImage(im,-30,-58,65,65);g.restore()}
function cat(x,dir,walk){const c='#d98a3d',d='#a85c22',q=(a,y,w,h,k)=>R(dir>0?x+a:x-a-w,y,w,h,k),s=walk?Math.floor(T*8)%2:0;
 R(x-7,0,14,1,'rgba(30,15,40,.25)');q(-6,-7,11,5,c);[-4,-1,2].forEach(i=>q(i,-7,1,3,d));q(-6+s,-2,2,2,d);q(3-s,-2,2,2,d);q(3,-11,6,6,c);q(3,-13,2,2,c);q(7,-13,2,2,c);q(7,-9,1,1,'#2d1b36');q(-8,-12,2,6,d)}
const SKY=[[0,'#171a3d','#33305e'],[5,'#2b2c5c','#6d4d78'],[7,'#6fa8d0','#ffc9a0'],[10,'#4aa3d6','#bfe6ea'],[16,'#4a9bd0','#d3e8dc'],[18.5,'#5a6cb0','#ff9d6e'],[20.5,'#38356f','#c25c79'],[22,'#1c1e47','#443768'],[24,'#171a3d','#33305e']];
function sky(h,gray){let i=0;while(SKY[i+1][0]<h)i++;const a=SKY[i],b=SKY[i+1],t=(h-a[0])/(b[0]-a[0]);let u=mix(a[1],b[1],t),v=mix(a[2],b[2],t);if(gray){u=mix(u,'#5d6478',.5);v=mix(v,'#8a8f9c',.5)}return[u,v]}
const LOOK={skin:['#f3c9a5','#dfa678','#a86d45','#6e4430'],hair:['#33232b','#7a4526','#d9a441','#b8452e','#6a7fa8'],shirt:['#f2d33d','#d93a2b','#2f7f86','#6b4a8c','#f0ead8'],style:[0,1,2]};
const lookOf=l=>({skin:LOOK.skin[l.skin],hair:LOOK.hair[l.hair],shirt:LOOK.shirt[l.shirt],style:l.style});

const ICO={
pill:'0000001110/0000011111/0000110011/0001100011/0011110110/0111111100/1111111000/1111110000/0111100000/0000000000',
doc:'0001111000/0001111000/0001111000/1111111111/1111111111/1111111111/1111111111/0001111000/0001111000/0001111000',
pin:'0011111100/0111111110/1111001111/1110000111/1111001111/0111111110/0011111100/0001111000/0000110000/0000000000',
play:'0110000000/0111100000/0111111000/0111111110/0111111110/0111111000/0111100000/0110000000/0000000000/0000000000',
sound:'0000100000/0001100010/0011101001/1111100101/1111100101/1111100101/1111100101/0011101001/0001100010/0000100000',
study:'0000110000/0011111100/1111111111/0111111110/0001111001/0010110101/0011001101/0011111101/0001111001/0000000000',
paw:'0010000100/0110110110/0110110110/1000110001/1101111011/0011111100/0111111110/0111111110/0011001100/0000000000',
book:'0000000000/1111001111/1001111001/1011111101/1001111001/1011111101/1001111001/1111111111/0000110000/0000000000',
code:'1111111111/1000000001/1010000001/1001000001/1010011101/1000000001/1111111111/0000110000/0011111100/0000000000',
food:'0010100100/0010010010/0100100100/0000000000/1111111111/1111111111/0111111110/0111111110/0011111100/0111111110',
sleep:'0011110000/0111000011/1110000001/1110000010/1110000011/1110000000/1111000001/0111111110/0011111100/0000000000',
gym:'0000000000/0110000110/0110000110/1110000111/1111111111/1111111111/1110000111/0110000110/0110000110/0000000000',
walk:'0000110000/0000110000/0001111000/0011110100/0101110010/0001110000/0001010000/0011001000/0110001100/0000000000',
water:'0000110000/0000110000/0001111000/0011111100/0111111110/0111111110/0110111110/0111011110/0011111100/0000000000',
clean:'0000000110/0000001100/0000011000/0000110000/0011100000/0111110000/1111111000/1101010000/1010100000/0000000000',
wash:'0011110000/0110011000/0100001000/0001111110/0000000000/0001010100/0010101000/0001010100/0010101000/0000000000',
people:'0110000110/1111001111/1111001111/0110000110/0000000000/1111001111/1111001111/1111001111/1111001111/0000000000',
work:'0001111000/0001001000/1111111111/1111111111/1111001111/1000000001/1111111111/1111111111/1111111111/0000000000',
rest:'0000000000/0111111110/1100110011/1010011011/1100110011/1111111111/1110000111/1100000011/0000000000/0000000000',
star:'0000110000/0000110000/0001111000/1111111111/0111111110/0011111100/0011111100/0111001110/0100000010/0000000000',
money:'0000000000/1111111111/1000110001/1001111001/1001001001/1001111001/1000110001/1111111111/0000000000/0000000000',
shop:'1111111111/1011011011/1011011011/1111111111/0100000010/0101111010/0101101010/0101101010/0111101110/0000000000',
chart:'0000000011/0000000011/0000011011/0000011011/0011011011/0011011011/1011011011/1011011011/1111111111/0000000000',
check:'0000000000/0000000011/0000000111/0000001110/1100011100/1110111000/0111110000/0011100000/0001000000/0000000000',
art:'0000000110/0000001111/0000011110/0000111100/0001111000/0011110000/0111100000/0110000000/1100000000/0000000000',
music:'0001111111/0001111111/0001000001/0001000001/0001000001/0001000001/0111000111/1111001111/0110000110/0000000000',
heart:'0000000000/0110000110/1111001111/1111111111/1111111111/0111111110/0011111100/0001111000/0000110000/0000000000'};
const icoCache={};
function ico(k,c='#fff'){const id=k+c;if(icoCache[id])return icoCache[id];const e=document.createElement('canvas');e.width=e.height=10;const q=e.getContext('2d');q.fillStyle=c;(ICO[k]||ICO.star).split('/').forEach((r,y)=>[...r].forEach((b,x)=>b==='1'&&q.fillRect(x,y,1,1)));return icoCache[id]=e.toDataURL()}

// Портрет для карточки
function face(c,look){const q=c.getContext('2d');c.width=44;c.height=53;q.scale(2,2);const o=[g,GY,OX];g=q;GY=49;OX=0;person(10.5,lookOf(look),1);[g,GY,OX]=o}

// ---- Свет и материалы ----
const RW=200,RH=126;
const glow=(x,y,r,c,a)=>{const q=g.createRadialGradient(x,y,1,x,y,r);q.addColorStop(0,`rgba(${c},${a})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
const fadeV=(x,y,w,h,c,a,b)=>{const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,`rgba(${c},${a})`);q.addColorStop(1,`rgba(${c},${b})`);g.fillStyle=q;g.fillRect(x,y,w,h)};
// предмет с бликом сверху, тенью справа и контуром
const box=(x,y,w,h,c,o=OUT)=>{if(o)R(x-.5,y-.5,w+1,h+1,o);R(x,y,w,h,c);R(x,y,w,.5,mix(c,'#ffffff',.4));R(x,y+.5,.5,h-.5,mix(c,'#ffffff',.22));R(x+w-1,y+.5,1,h-.5,mix(c,'#2d1b36',.25));R(x,y+h-.5,w,.5,mix(c,'#2d1b36',.35))};
const shade=(x,y,w)=>{R(x,y,w,1.5,'rgba(25,12,35,.32)');R(x+2,y+1.5,w-2,1,'rgba(25,12,35,.16)')};
function boards(y0,h,c){R(0,y0,RW,h,c);for(let j=0;j*6<h;j++){const y=y0+j*6;for(let i=-1;i<6;i++){const x=i*38+(j%2)*19,t=hash(i+9,j+3);R(x,y,38,6,mix(c,t>.5?'#ffffff':'#2d1b36',Math.abs(t-.5)*.22));R(x,y+.5,37.5,.5,mix(c,'#ffffff',.18));R(x+37.5,y,.5,6,mix(c,'#2d1b36',.45));R(x+5+t*18,y+2.5,8,.5,mix(c,'#2d1b36',.16));R(x+3+t*9,y+4,5,.5,mix(c,'#2d1b36',.12))}R(0,y+5.5,RW,.5,mix(c,'#2d1b36',.45))}fadeV(0,y0,RW,h,'20,8,30',.22,0)}
function paper(c){R(0,0,RW,96,c);for(let x=0;x<RW;x+=10){R(x,0,5,96,mix(c,'#ffffff',.05));for(let y=6+(x%20?5:0);y<92;y+=11){R(x+2,y,1,1,mix(c,'#ffffff',.2));R(x+2.5,y+1,.5,.5,mix(c,'#2d1b36',.2))}}fadeV(0,0,RW,40,'20,12,40',.28,0)}
function skirting(c='#fff1dc'){R(0,90.5,RW,.5,OUT);R(0,91,RW,5,c);R(0,91,RW,1,'#fff');R(0,94,RW,.5,mix(c,'#2d1b36',.25));R(0,95.5,RW,.5,OUT)}
function book(x,y,h,c){R(x,y,3.5,h,c);R(x,y,.5,h,mix(c,'#ffffff',.4));R(x+3,y,.5,h,mix(c,'#2d1b36',.45));R(x,y+2,3.5,.5,mix(c,'#ffffff',.5));R(x,y+h-2.5,3.5,.5,mix(c,'#2d1b36',.3))}
function city(x,y,w,h,u,v,night,snow){for(let i=0;i<h;i++)R(x,y+i,w,1,mix(u,v,i/h));const cl=(a,b,W,H,c)=>{const l=Math.max(a,x),r=Math.min(a+W,x+w);if(r>l)R(l,b,r-l,H,c)};
 for(let k=0;k<2;k++)for(let i=0;i<w/6+1;i++){const b=(k?6:12)+hash(i,3+k)*h*.42,c=mix(v,'#3a3565',k?.72:.4),X=x+i*(k?9:7)-k*4;cl(X,y+h-b,k?8:7,b,c);if(k){cl(X,y+h-b,8,.5,mix(c,'#ffffff',.25));for(let j=0;j<b/4-1;j++)for(let m=0;m<3;m++)if(hash(i*3+m,j)<(night?.55:.3))cl(X+1+m*2.5,y+h-b+2+j*4,1.5,2,night?['#ffd27a','#ffb765','#ffe9b0'][(i+j)%3]:mix(c,'#ffffff',.3))}}
 if(snow)for(let i=0;i<22;i++)R(x+(hash(i)*w+(calm?0:Math.sin(T+i)*2)+w)%w,y+(hash(i,2)*h+(calm?0:T*(5+hash(i,7)*5)))%(h-1),hash(i,4)>.6?1:.5,hash(i,4)>.6?1:.5,'#fff')}
function sunbeam(x,y,w,h){g.save();g.globalAlpha=.13;g.fillStyle='#fff2c0';for(const a of[0,w/2+1]){g.beginPath();g.moveTo(x+a,y);g.lineTo(x+a+w/2-1,y);g.lineTo(x+a+w/2+44,126);g.lineTo(x+a+34,126);g.closePath();g.fill()}g.restore();if(!calm)for(let i=0;i<9;i++)R(x+20+hash(i)*60+Math.sin(T*.4+i)*4,y+20+(hash(i,2)*60+T*1.5)%60,.5,.5,'rgba(255,250,220,.7)')}
function vignette(){const q=g.createRadialGradient(RW/2,RH*.52,60,RW/2,RH*.52,125);q.addColorStop(0,'rgba(20,8,35,0)');q.addColorStop(1,'rgba(20,8,35,.38)');g.fillStyle=q;g.fillRect(0,0,RW,RH)}

// Комната 200×126, пол начинается с 96
function room(p,has,pose,now){
 const h=now.getHours()+now.getMinutes()/60,mo=now.getMonth(),da=now.getDate(),xmas=(mo===11&&da>=10)||(mo===0&&da<=14),winter=mo===11||mo<2,night=h>=19||h<6.5,sleep=pose==='sleep',L=lookOf(p.look),B2=has('bed')?'#d93a2b':'#5d4a8a';
 GY=0;OX=0;const[u,v]=sky(h,false);
 paper('#76869a');skirting();boards(96,30,'#96553a');
 // окно
 R(8.5,12.5,63,50,OUT);R(9,13,62,49,'#fff1dc');R(9,13,62,1,'#fff');city(13,17,54,41,u,v,night,winter);R(12.5,16.5,55,.5,OUT);R(39,17,2,41,'#fff1dc');R(41,17,.5,41,'#c9b79e');R(13,38,54,1.5,'#fff1dc');
 g.globalAlpha=.18;for(let i=0;i<3;i++)R(18+i*4,20+i*2,1.5,14,'#fff');g.globalAlpha=1;
 for(let i=0;i<5;i++){R(12,15.5+i*2.5,56,1.5,'#dfe5ea');R(12,17+i*2.5,56,.5,'#9aa5b1')}R(64,15,.5,22,'#dfe5ea');R(63,37,2,2.5,'#c9b79e');
 box(6,62,68,3,'#fff1dc');R(10,65.5,60,1.5,'rgba(25,12,35,.25)');
 // шторы
 for(const[x,w]of[[2,9],[69,9]]){R(x-.5,9,w+1,67,OUT);for(let i=0;i<w;i+=3){R(x+i,9.5,3,66,'#c9503a');R(x+i,9.5,1,66,'#e8785a');R(x+i+2,9.5,1,66,'#96362a')}R(x,52,w,2,'#f2d33d')}R(0,7,81,2,'#5a3a30');R(0,7,81,.5,'#a8765a');
 // полка с книгами
 shade(84,96,42);box(82,26,40,70,'#8a4c2c');R(84.5,28.5,35,65.5,OUT);for(let j=0;j<5;j++){const y=28.5+j*13;R(85,y,34,12,'#5c2c38');R(85,y,34,2,'#3c1a28');for(let i=0;i<9;i++){const a=hash(j,i)*3|0;if(hash(i,j+4)>.22)book(85+i*3.8,y+2+a,10-a,['#f2d33d','#2f7f86','#fff1dc','#8a5ab8','#5f9a4c','#e8743b'][(i*5+j*2)%6])}R(84,y+12,36,1.5,'#a8623d');R(84,y+12,36,.5,'#d08a58')}
 box(107,45,9,8,'#2f7f86');R(109,47,5,4,'#f2d33d');R(94,71,5,7,'#c9604a');R(95,67,1,4,'#4f9a45');R(97,66,1,5,'#6fba5a');
 // лампа, часы
 R(128,0,.5,11,OUT);R(124,11,9,1.5,OUT);R(125,8.5,7,3,'#f2d33d');R(125,8.5,7,.5,'#fff3b0');R(126.5,12.5,4,2,'#fffbe0');
 disc(172,22,9,OUT);disc(172,22,8,'#c9503a');disc(172,22,7,'#fffaf0');for(let i=0;i<12;i++){const a=i*Math.PI/6;R(171.75+Math.sin(a)*6,21.75-Math.cos(a)*6,.5,i%3?.5:1,OUT)}const ah=(h%12)/6*Math.PI,am=now.getMinutes()/30*Math.PI;for(let i=0;i<10;i++)R(171.75+Math.sin(am)*i*.55,21.75-Math.cos(am)*i*.55,.5,.5,OUT);for(let i=0;i<7;i++)R(171.5+Math.sin(ah)*i*.5,21.5-Math.cos(ah)*i*.5,1,1,'#d93a2b');
 if(has('poster')){box(138,16,18,24,'#fff1dc');R(139.5,17.5,15,21,'#2f7f86');fadeV(139.5,17.5,15,21,'255,200,120',0,.6);disc(147,25,4,'#f2d33d');R(139.5,33,15,5.5,'#d93a2b');R(143,30,3,4,'#8a2a30');R(148,28,3,6,'#8a2a30')}
 if(has('tv')){box(136,45,38,22,'#231a2c');R(138,47,34,18,'#58b4d8');fadeV(138,47,34,18,'255,255,255',0,.35);R(138,59,34,6,'#5f9a4c');R(138,59,34,.5,'#9fd06a');const q=calm?4:(T*7)%28;R(139+q,55-Math.abs(Math.sin(T*4))*3*!calm,4,4,'#d93a2b');for(let i=0;i<3;i++)R(145+i*9,51,3,1,'#fff');glow(155,56,26,'120,200,230',.18)}
 if(has('fish')){box(90,13,24,13,'#8ed4e8');R(90.5,13.5,23,2,'#d8f4fa');R(90.5,23,23,2.5,'#d9a441');R(108,17,1,6,'#4f9a45');R(106,19,1,4,'#6fba5a');const f=calm?8:Math.abs((T*3)%34-17);R(92+f,18,4,2.5,'#e8743b');R(91+f,18.5,1,1.5,'#c2552a');R(95+f,18.5,.5,.5,OUT);for(let i=0;i<3;i++)R(100+i*2,22-(calm?i:(T*3+i*3)%7),.5,.5,'#fff')}
 // кровать
 shade(134,97,62);box(132,62,4,35,'#a8623d');box(191,72,4,25,'#a8623d');box(135,86,57,8,'#c9d3dc');for(let i=0;i<9;i++)R(139+i*6,88,.5,5,'#a5b2be');box(135,93,57,3,'#8a4c2c');
 const cover=(x,y,w,H)=>{box(x,y,w,H,B2);R(x,y,w,2.5,mix(B2,'#ffffff',.35));for(let i=0;i<w/7-1;i++)for(let j=0;j<(H-7)/5;j++)R(x+3+i*7+(j%2)*3,y+5+j*5,2,2,has('bed')?'#ffd27a':mix(B2,'#ffffff',.3));R(x+w*.4,y+3,.5,H-3,mix(B2,'#2d1b36',.3));R(x+w*.7,y+3,.5,H-3,mix(B2,'#2d1b36',.3))};
 box(137,79,14,7,'#fff');R(139,84,10,.5,'#c9d3dc');
 if(sleep||pose==='sick'){lying(L,139,81,pose==='sick',cover)}else cover(151,80,41,13);
 if(pose==='sick'){shade(120,97,14);box(120,82,11,2,'#a8623d');R(121,84,1,13,'#7c4326');R(129,84,1,13,'#7c4326');box(122,76,5,6,'#fff');R(127,77.5,1.5,3,'#c9d3dc');steam(123,73);box(128,79,2,3,'#e8743b')}
 // стол
 shade(10,97,62);R(11,80,2.5,17,'#a88a70');box(50,80,18,15,'#e0c8a4');R(51,87,16,.5,'#a88a70');R(57,83,4,1,'#7c4326');R(57,90.5,4,1,'#7c4326');box(8,76,64,4,'#f0dcc0');
 if(has('pc')){box(40,53,30,18,'#2a2036');R(42,55,26,14,'#16222e');box(52,71,6,3,'#2a2036');box(47,74,16,2,'#2a2036')}else{box(47,58,19,15,'#e2d5bd');R(49,60,15,10.5,'#16222e');R(61,71,2,1,'#5f9a4c');box(50,73,13,3,'#cdbfa5')}
 const mx=has('pc')?43:50,my=has('pc')?56:61,n=has('pc')?7:5;for(let i=0;i<n;i++){const ln=3+hash(i+(calm?0:Math.floor(T*1.5)),7)*(has('pc')?20:10);R(mx+(i%3)*1.5,my+i*1.75,ln*.4,1,'#ff9d6e');R(mx+(i%3)*1.5+ln*.4+1,my+i*1.75,ln*.5,1,i%2?'#6fdc8c':'#8ecbf0')}
 glow(56,64,26,'120,220,210',night?.3:.1);box(66,70,4,6,'#d93a2b');R(70,71.5,1,3,'#a32a1e');R(66,71,4,1,'#ff8a70');box(34,74.5,12,1.5,'#4a4458');
 if(has('garland')||xmas)for(let i=0;i<27;i++){const y=3+Math.abs(Math.sin(i*.45))*5;R(i*7.5,y,7.5,.5,'#2f4a3a');const c=['#f2d33d','#ff5a47','#6fdc6c','#6a9aff','#ff7ac0'][i%5],on=calm||Math.floor(T*1.5+i)%3;R(i*7.5+3,y+.5,1,1,OUT);R(i*7.5+2.5,y+1.5,2,2.5,on?c:mix(c,'#2d1b36',.5));if(on)glow(i*7.5+3.5,y+3,6,i%5===0?'255,220,90':i%5===1?'255,110,90':i%5===2?'130,240,120':i%5===3?'120,160,255':'255,140,200',.35)}
 if(has('plant')){shade(72,97,12);box(73,86,9,10,'#c9604a');box(72,84,11,3,'#d9785a');for(const[a,b,w]of[[70,66,8],[77,59,9],[79,69,8],[71,75,8],[74,63,7]]){R(76.5,b+3,.5,84-b-3,'#33733c');R(a,b+1,w,5,'#4f9a45');R(a+1,b,w-2,7,'#4f9a45');R(a+1,b+1,w-3,1,'#8acb62');R(a+w/2,b+1,.5,5,'#2a5f34')}}
 if(has('guitar')){shade(121,97,13);R(126,58,2,22,'#4a2c24');R(125,54,4,5,OUT);for(let i=0;i<3;i++)R(126.5,62+i*4,1,.5,'#c3cbd2');box(123,76,8,7,'#d9712e');box(121,83,12,12,'#d9712e');R(123.5,82,7,2,'#d9712e');disc(127,85,2,'#3a1c1a');R(124,91,6,1,'#4a2c24');R(122,84,1,6,'#f2a060')}
 if(has('rug')){R(59.5,102.5,87,19,OUT);R(60,103,86,18,'#8a3f3a');R(63,105,80,14,'#c9604a');R(64,106,78,12,'#a84a3c');for(let i=0;i<9;i++){R(68+i*8.5,109,4,6,i%2?'#f2d33d':'#fff1dc');R(69+i*8.5,108,2,8,i%2?'#f2d33d':'#fff1dc')}for(let i=0;i<9;i++){R(58,104+i*2,1.5,1,'#fff1dc');R(146.5,104+i*2,1.5,1,'#fff1dc')}}
 const chair=()=>{shade(19,100,18);box(17,68,4,22,'#3a2f48');R(18,70,1,16,'#6a5a80');box(18,87,18,4,'#3a2f48');R(26,91.5,2.5,7,'#8d99a6');box(20,98,15,1.5,'#2a2036');for(const x of[20,26,33])R(x,99.5,2,1.5,OUT)};
 if(!night&&h>7.5&&!sleep)sunbeam(13,17,54,41);glow(128,18,night?100:46,'255,214,120',night?.34:.12);
 chair();const t=calm?0:T;
 if(pose==='desk'){GY=99;const b=Math.floor(t*7)%2;person(28,L,1,0,1,0,{hands:[[25,-48-b*2],[21,-50+b*2]]});GY=0}
 else if(pose==='eat'){box(38,74,12,2,'#fff');R(39.5,72,9,2.5,'#e8743b');R(41,71,3,1.5,'#6fba5a');steam(41,68);const e=calm?0:Math.max(0,Math.sin(t*2));GY=99;const hx=22-e*9,hy=-52-e*8;person(28,L,1,0,1,0,{hands:[[hx,hy],[18,-48]],talk:e>.8});GY=0;R(28+hx/2+1,99+hy/2-4,.75,5,'#e6e8ea')}
 else if(['read','rest','music'].includes(pose)){seated(pose,L,162,96,-1)}
 else if(!sleep&&pose!=='sick')acting(pose,L,'home',p);
 if(xmas){shade(176,120,24);R(186,111,5,8,'#5a3a30');[[9,24,99],[8,19,90],[6,13,81]].forEach(([a,w,y])=>{for(let j=0;j<24;j++){const d=w/2*(j+4)/26;R(188.5-d-.5,y+j*.5,d*2+1,.5,OUT);R(188.5-d,y+j*.5,d*2,.5,j%6<2?'#4f9a58':'#33733c')}});[[180,108],[195,109],[186,101],[192,95],[184,93],[189,86],[190,106]].forEach((a,i)=>{const c=['#ff5a47','#f2d33d','#6a9aff'][i%3];R(a[0],a[1],2,2,c);R(a[0],a[1],.5,.5,'#fff')});R(187,76,3,6,'#f2d33d');R(185.5,78,6,2,'#f2d33d');glow(188.5,79,14,'255,230,120',.4);box(166,110,12,10,'#5a86ff');R(171,110,2,10,'#f2d33d');R(168,108,8,2,'#f2d33d');box(178,114,8,6,'#d93a2b');R(181.5,114,1,6,'#fff')}
 if(has('cat')){GY=122;const c=calm?20:(T*9)%180;cat(c<90?40+c:220-c,c<90?1:-1,!calm);GY=0}
 if(night||sleep){g.fillStyle=`rgba(24,16,70,${sleep?.42:.12})`;g.fillRect(0,0,RW,RH);if(sleep)zzz(150,66)}
}
