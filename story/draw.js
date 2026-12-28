// Пиксельная графика: всё рисуется прямоугольниками на маленьком холсте.
const cv=document.getElementById('cv'), g=cv.getContext('2d');
let VW=320,VH=180,PX=4,GY=138,OX=0,T=0,lights=[];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function resize(){
 const d=window.devicePixelRatio||1,w=innerWidth*d,h=innerHeight*d;
 PX=Math.max(1,Math.round(Math.min(h/185,w/165)));
 VW=Math.ceil(w/PX);VH=Math.ceil(h/PX);cv.width=VW;cv.height=VH;
 cv.style.width=VW*PX/d+'px';cv.style.height=VH*PX/d+'px';
 GY=Math.round(Math.min(VH-42,VH*.55+60));
}
addEventListener('resize',resize);resize();
// x — координата мира, y — от земли (минус = вверх)
let TINT=0; // затемнение людей и машин вечером
const R=(x,y,w,h,c)=>{g.fillStyle=TINT&&c[0]==='#'?tint(c):c;g.fillRect(Math.round(x+OX),Math.round(y+GY),w,h)};
const tints=new Map(),tint=c=>{const k=c+TINT.toFixed(2);if(!tints.has(k)){if(tints.size>3000)tints.clear();tints.set(k,mix(c.length===4?'#'+[...c.slice(1)].map(a=>a+a).join(''):c,'#1c1446',TINT))}return tints.get(k)};
const Lt=(x,y,w,h,c)=>lights.push([Math.round(x+OX),Math.round(y+GY),w,h,c]);
const hash=(a,b=0)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5;return v-Math.floor(v)};
const mix=(a,b,t)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
function disc(x,y,r,c){for(let i=-r;i<=r;i++){const w=Math.round(Math.sqrt(r*r-i*i+r*.6));R(x-w,y+i,w*2,1,c)}}

const GL={А:'0110/1001/1111/1001/1001',Б:'1111/1000/1110/1001/1110',Д:'00110/01010/01010/11111/10001',Е:'111/100/110/100/111',З:'1110/0001/0110/0001/1110',И:'1001/1001/1011/1101/1001',К:'1001/1010/1100/1010/1001',Л:'0111/0101/0101/0101/1001',О:'0110/1001/1001/1001/0110',П:'1111/1001/1001/1001/1001',Р:'1110/1001/1110/1000/1000',С:'0111/1000/1000/1000/0111',Т:'111/010/010/010/010',У:'1001/1001/0111/0001/1110',Ф:'01110/10101/10101/01110/00100',Ы:'10001/10001/11001/10101/11001'};
function word(s,x,y,c,k=1,glow){for(const ch of s){const r=GL[ch].split('/');r.forEach((l,j)=>[...l].forEach((b,i)=>{if(b==='1'){R(x+i*k,y+j*k,k,k,c);if(glow)Lt(x+i*k,y+j*k,k,k,glow)}}));x+=(r[0].length+1)*k}}
const wordW=(s,k=1)=>[...s].reduce((a,c)=>a+(GL[c].indexOf('/')+1)*k,-k);

const ICO={food:'000000000/011000110/111101111/111111111/111111111/011111110/011111110/001111100/000000000',en:'000011100/000111000/001110000/011111100/000111000/001110000/001100000/011000000/010000000',mood:'000000000/011000110/111101111/111111111/111111111/011111110/001111100/000111000/000010000',wash:'000010000/000111000/000111000/001111100/011111110/011111110/011111110/001111100/000000000'};
ICO.food='001010100/001010100/001010100/000000000/011111110/011111110/001111100/001111100/000111000';
const icon=(k,c)=>{const e=document.createElement('canvas');e.width=e.height=9;const q=e.getContext('2d');q.fillStyle=c;ICO[k].split('/').forEach((r,y)=>[...r].forEach((b,x)=>b==='1'&&q.fillRect(x,y,1,1)));return e.toDataURL()};

function person(x,l,dir=1,walk=0,sit=0,y=0){
 x=Math.round(x);const dk=mix(l.shirt,'#2d1b36',.3),sk2=mix(l.skin,'#8a3a3a',.25),p=l.pants||'#3d4a6b',h2=mix(l.hair,'#ffffff',.22);
 const st=walk?Math.floor(walk*9)%4:0,b=(st%2?1:0),q=(a,yy,w,h,c)=>R(dir>0?x+a:x-a-w,y+yy+(sit?7:0),w,h,c);
 R(x-8,y+0,16,2,'rgba(30,15,40,.28)');
 if(sit){q(-4,-14,9,4,p);q(3,-13,3,6,mix(p,'#000000',.15));q(3,-8,5,2,'#2d1b36')}
 else{const a=[0,3,0,-3][st];q(-4+a,-10,4,8,p);q(0-a,-10,4,8,mix(p,'#000000',.18));q(-4+a,-2,5,2,'#2d1b36');q(0-a,-2,5,2,'#2d1b36')}
 q(-5,-21-b,10,11,l.shirt);q(-5,-21-b,3,11,dk);q(-1,-20-b,3,1,mix(l.shirt,'#ffffff',.35));
 if(l.apron)q(-1,-17-b,6,9,l.apron);
 const s=[0,2,0,-2][st];q(-2-s,-19-b,3,7,dk);q(-2-s,-12-b,3,2,l.skin);
 if(l.style===2){q(-7,-30-b,4,13,l.hair)}
 q(-5,-31-b,10,10,l.skin);q(-5,-31-b,3,10,sk2);q(5,-26-b,1,2,l.skin);
 q(2,-27-b,1,2,'#2d1b36');q(0,-24-b,4,1,sk2);
 if(l.glasses){q(0,-28-b,5,1,'#2d1b36');q(0,-25-b,5,1,'#2d1b36')}
 q(-6,-33-b,11,4,l.hair);q(-6,-31-b,3,6,l.hair);q(-2,-33-b,5,1,h2);
 if(l.style===1){q(-6,-31-b,4,10,l.hair);q(3,-31-b,3,3,l.hair)}
 if(l.style===0)q(3,-34-b,3,2,l.hair);
}
function cat(x,dir,walk){const c='#d98a3d',d='#a85c22',q=(a,y,w,h,k)=>R(dir>0?x+a:x-a-w,y,w,h,k),s=walk?Math.floor(T*8)%2:0;
 R(x-7,0,14,1,'rgba(30,15,40,.25)');q(-6,-7,11,5,c);[-4,-1,2].forEach(i=>q(i,-7,1,3,d));q(-6+s,-2,2,2,d);q(3-s,-2,2,2,d);q(3,-11,6,6,c);q(3,-13,2,2,c);q(7,-13,2,2,c);q(7,-9,1,1,'#2d1b36');q(-8,-12,2,6,d)}

// ---- Улица ----
const SKY=[[0,'#171a3d','#33305e'],[5,'#2b2c5c','#6d4d78'],[7,'#6fa8d0','#ffc9a0'],[10,'#4aa3d6','#bfe6ea'],[16,'#4a9bd0','#d3e8dc'],[18.5,'#5a6cb0','#ff9d6e'],[20.5,'#38356f','#c25c79'],[22,'#1c1e47','#443768'],[24,'#171a3d','#33305e']];
function sky(h,gray){let i=0;while(SKY[i+1][0]<h)i++;const a=SKY[i],b=SKY[i+1],t=(h-a[0])/(b[0]-a[0]);let u=mix(a[1],b[1],t),v=mix(a[2],b[2],t);if(gray){u=mix(u,'#5d6478',.5);v=mix(v,'#8a8f9c',.5)}return[u,v]}
const dark=h=>h<5?.5:h<7?.5*(7-h)/2:h<17.5?0:h<21?.5*(h-17.5)/3.5:.5;
const LEAF=[['#d9712e','#b34a27','#f0a03c'],['#e8eef2','#b9c9d6','#ffffff'],['#8fbf4d','#5f9440','#f5b8cf'],['#4f9a45','#33733c','#7cba4e']];
function tree(x,s,k,big=1){const[c,d,l]=LEAF[s],w=calm?0:Math.round(Math.sin(T*.8+x)*1);
 R(x-14,0,30,2,'rgba(30,15,40,.2)');R(x-3,-34*big,6,34*big,'#6b4636');R(x-3,-34*big,2,34*big,'#4e3029');R(x+3,-24*big,7,2,'#6b4636');
 if(s===1){R(x-9,-40*big,7,2,'#6b4636');R(x-10,-52*big,2,14*big,'#6b4636');R(x-1,-56*big,2,26*big,'#6b4636');R(x+9,-46*big,2,24*big,'#6b4636');R(x-11,-53*big,4,2,l);R(x-2,-58*big,5,2,l);R(x+8,-48*big,4,2,l);R(x-9,-41*big,6,1,l);return}
 disc(x+w,-46*big,14*big|0,d);disc(x-10+w,-38*big,10*big|0,d);disc(x+11+w,-39*big,11*big|0,c);disc(x+3+w,-49*big,11*big|0,c);
 for(let i=0;i<9;i++)R(x-14+hash(x,i)*30+w,(-60+hash(i,x)*28)*big,3,2,l)}
function win(x,y,w,h,on){R(x-1,y-1,w+2,h+2,'#fff1dc');R(x,y,w,h,'#4b7f96');R(x,y,w,2,'#8cc0cc');R(x+(w>>1),y,1,h,'#fff1dc');if(on)Lt(x,y,w,h,on)}
const WARM=['#ffd27a','#ffb765','#ffe3a0','#ffc0b0'];
function snowcap(x,y,w,s){if(s===1){R(x,y-2,w,4,'#fff');for(let i=3;i<w-4;i+=9)R(x+i,y+2,4,1+hash(x,i)*3|0,'#fff')}}
function block(x,s,dk){ // панельный дом
 const w=270,fl=4,fh=25,top=-(fl*fh+15);
 R(x+w,top+10,10,-top-10,'rgba(30,15,40,.18)');R(x,top,w,-top,'#e6cfae');R(x+w-34,top,34,-top,'#cfae8c');R(x-3,top-3,w+6,4,'#8a5f55');
 for(let f=0;f<fl;f++){const y=top+5+f*fh;R(x,y+fh-4,w,1,'#b8946f');
  for(let i=0;i<9;i++){const wx=x+9+i*29;R(wx+23,top,1,-top-12,'#c5a37e');
   if(i===4){win(wx+3,y+4,9,11,dk>.15?'#ffe3a0':0);continue}
   const on=dk>.12&&hash(i+3,f+7)<.62?WARM[(i*3+f)%4]:0;win(wx,y+2,14,13,on);
   if(hash(i,f)<.45)R(wx+1,y+3,4,9,['#c2478a','#d9712e','#5a86b8'][(i+f)%3]);
   if((i===1||i===6||i===7)){R(wx-3,y+11,21,9,i===7?'#d9553f':'#2f7f86');R(wx-3,y+11,21,1,'#fff1dc');for(let k=0;k<5;k++)R(wx-1+k*4,y+13,1,6,i===7?'#a83a2b':'#22616a')}
  }}
 R(x,-12,w,12,'#8a6a5f');R(x,-12,w,1,'#6e4e48');snowcap(x-3,top-3,w+6,s);
 const d=x+128;R(d-6,-33,32,33,'#a87d64');R(d-10,-37,40,5,'#8a3f3a');R(d-10,-37,40,1,'#c96353');R(d,-28,20,28,'#4a3040');R(d+2,-26,16,26,'#7c4a3a');R(d+4,-23,5,9,'#4b7f96');R(d+15,-13,1,4,'#ffd27a');R(d-4,-2,28,2,'#8d8f98');snowcap(d-10,-37,40,s);
 Lt(d+6,-32,8,2,'#fff0b8')}
function shop(x,w,h,c,sign,o,s,dk,kind){
 const c2=mix(c,'#2d1b36',.28);R(x+w,-h+8,8,h-8,'rgba(30,15,40,.18)');R(x,-h,w,h,c);R(x+w-16,-h,16,h,mix(c,'#2d1b36',.13));R(x-2,-h-3,w+4,4,c2);R(x,-7,w,7,c2);
 const sw=wordW(sign,2);R(x+w/2-sw/2-6,-h+6,sw+12,16,'#2d1b36');word(sign,Math.round(x+w/2-sw/2),-h+9,'#fff1dc',2,o&&dk>.1?'#ffd27a':0);
 const wy=-h+30,wh=h-40,dx=x+w-34;
 for(const[a,b]of[[x+8,w-54]]){R(a-2,wy-2,b+4,wh+4,'#fff1dc');R(a,wy,b,wh,'#578ea0');R(a,wy,b,4,'#8cc0cc');if(o)Lt(a,wy,b,wh,dk>.1?'#f7c98a':'rgba(255,220,160,.25)');kind(a,wy,b,wh)}
 R(dx-2,-29,24,29,'#fff1dc');R(dx,-27,20,27,c2);R(dx+3,-24,14,14,'#8cc0cc');if(o)Lt(dx+3,-24,14,14,'#ffd9a0');R(dx+16,-9,1,4,'#ffd27a');
 snowcap(x-2,-h-3,w+4,s)}
function awn(x,y,w,a,b){for(let i=0;i<w;i+=8){R(x+i,y,Math.min(8,w-i),7,i/8%2?a:b);R(x+i+1,y+7,Math.min(6,w-i),2,i/8%2?a:b)}}
function lamp(x,dk){R(x,-54,2,54,'#3a2b45');R(x-1,-4,4,4,'#3a2b45');R(x-8,-55,10,2,'#3a2b45');R(x-10,-54,6,3,'#fff1dc');if(dk>.12){Lt(x-10,-54,6,3,'#fff3c0');lights.push(['cone',Math.round(x-7+OX),GY-51])}}
function bench(x,c='#a8623d'){R(x-18,-2,38,3,'rgba(30,15,40,.2)');R(x-18,-18,36,3,c);R(x-18,-13,36,2,c);R(x-19,-8,38,3,mix(c,'#ffffff',.2));R(x-15,-6,3,6,'#3a2b45');R(x+13,-6,3,6,'#3a2b45')}
const WALK=[0,1,2].map(i=>({k:i,v:[14,-18,22][i],l:{skin:LOOK.skin[i],hair:LOOK.hair[(i*2+1)%5],shirt:['#4f7a5a','#b85a7a','#5a6fa8'][i],pants:'#4a3a55',style:i}}));
const STREET=1960;
function street(S,cam){
 const h=(S.min/60)%24,s=se(S),dk=dark(h),wet=S.w!=='clear',[u,v]=sky(h,wet);
 for(let i=0,n=Math.ceil(GY/7);i<=n;i++){g.fillStyle=mix(u,v,Math.min(1,i/n));g.fillRect(0,i*7,VW,7)}
 if(dk>.3&&!wet)for(let i=0;i<50;i++){g.fillStyle=(calm||hash(i)>.2||Math.sin(T*2+i)>0)?'#fff6e6':'#8a80b0';g.fillRect(hash(i,1)*VW|0,hash(i,2)*GY*.6|0,1,1)}
 OX=0;if(!wet){const t=h>6&&h<20.5?(h-6)/14.5:((h+24-20.5)%24)/9.5,sx=VW*(.12+.76*t),sy=-GY+24+Math.abs(t-.5)*70;if(h>6&&h<20.5){disc(sx,sy,10,mix('#fff3c0','#ff9d6e',Math.abs(t-.5)*1.6>1?1:Math.abs(t-.5)*1.6))}else{disc(sx,sy,8,'#fff6e6');disc(sx+4,sy-2,7,u)}}
 for(let i=0;i<5;i++){const cx=((hash(i,9)*600+(calm?0:T*2)-cam*.08)%(VW+90)+VW+90)%(VW+90)-60,cy=-GY+20+hash(i,4)*50,c=mix(v,'#ffffff',dk>.3?.08:.55);R(cx,cy,42,6,c);R(cx+8,cy-4,22,4,c);R(cx+4,cy+6,30,2,mix(c,u,.3))}
 for(const[k,col,H,W]of[[.2,mix(v,u,.35),70,38],[.4,mix(v,'#4a4470',.5),50,46]]){OX=-cam*k;for(let i=-1;i<34;i++){const x=i*W,bh=H*(.5+hash(i,k*10));if(x+OX<-W||x+OX>VW)continue;R(x,-bh,W-6,bh,col);if(k===.4)for(let a=0;a<4;a++)for(let b=0;b<bh/9-1;b++)R(x+5+a*8,-bh+5+b*9,3,4,dk>.15&&hash(i*9+a,b)<.4?'#f2b46e':mix(col,'#ffffff',.12))}}
 OX=-cam;const gr=['#a88a4a','#eef3f5','#86ad54','#5f9a4c'][s];
 R(cam,-6,VW,8,gr);
 const see=(x,w)=>x+w>cam-20&&x<cam+VW+20;
 if(see(20,300))block(24,s,dk);
 if(see(430,160))shop(430,150,68,'#d9a441','ПРОДУКТЫ',isOpen('shop'),s,dk,(a,y,b,h)=>{for(let j=0;j<2;j++){R(a+4,y+13+j*12,b-8,1,'#7c4a3a');for(let i=0;i<b/6-2;i++)R(a+6+i*6,y+8+j*12,4,5,['#d93a2b','#5f9a4c','#fff1dc','#d9712e'][(i+j)%4])}});
 if(see(618,150)){shop(618,140,70,'#c9604a','КАФЕ',isOpen('cafe'),s,dk,(a,y,b,h)=>{R(a+10,y+16,12,2,'#5a3a30');R(a+15,y+18,2,10,'#5a3a30');R(a+44,y+16,12,2,'#5a3a30');R(a+49,y+18,2,10,'#5a3a30');R(a+20,y+2,1,6,'#2d1b36');R(a+17,y+8,7,3,'#2d1b36')});awn(622,-44,92,'#fff1dc','#2f7f86')}
 if(see(800,200)){const x=800,w=170,H=122;R(x+w,-H+10,10,H-10,'rgba(30,15,40,.18)');R(x,-H,w,H,'#4f7d96');R(x-2,-H-3,w+4,4,'#33404f');for(let f=0;f<5;f++)for(let i=0;i<9;i++){const wx=x+5+i*18,y=-H+8+f*16;R(wx,y,15,12,(i+f)%4===0?'#a9d3dc':'#78aebf');R(wx,y,4,12,'#94c6d2');if(dk>.12&&hash(i,f+20)<.4)Lt(wx,y,15,12,'#dff0d8')}R(x,-36,w,36,'#33404f');R(x+58,-32,52,32,'#1f2a38');R(x+61,-29,22,29,'#78aebf');R(x+85,-29,22,29,'#94c6d2');if(isOpen('office'))Lt(x+61,-29,46,29,'rgba(223,240,216,.55)');word('ОФИС',x+12,-26,'#fff1dc',2,dk>.1?'#dff0d8':0);snowcap(x-2,-H-3,w+4,s)}
 if(see(1030,170))shop(1030,150,66,'#6b4a8c','СПОРТЗАЛ',isOpen('gym'),s,dk,(a,y,b,h)=>{for(let i=0;i<3;i++){R(a+8+i*30,y+17,18,2,'#2d1b36');R(a+7+i*30,y+13,4,10,'#2d1b36');R(a+23+i*30,y+13,4,10,'#2d1b36')}});
 if(see(1225,190)){shop(1225,178,76,'#b9b08c','БИБЛИОТЕКА',isOpen('lib'),s,dk,(a,y,b,h)=>{for(let j=0;j<3;j++)for(let i=0;i<b/4-1;i++)R(a+2+i*4,y+4+j*11,3,8,['#8a3f3a','#2f7f86','#d9a441','#6b4a8c'][(i*7+j)%4])});}
 [350,600,782,1014,1210,1440,1640,1860].forEach(x=>lamp(x,dk));
 [408,776,1000,1202].forEach(x=>tree(x,s,0,.8));
 if(see(1450,520)){R(1440,-8,520,9,gr);[1470,1530,1660,1745,1890,1935].forEach((x,i)=>tree(x,s,i,1.15));
  R(1790,-7,84,7,s===1?'#cfe3ee':'#4f9fbf');R(1796,-7,60,1,'#fff6e6');if(s!==1)for(let i=0;i<4;i++)R(1798+i*19+(calm?0:Math.sin(T+i)*3),-4,9,1,'#a9dbe6');R(1786,-2,92,3,mix(gr,'#2d1b36',.3));bench(1600,'#2f7f86')}
 bench(334);
 R(374,-30,24,20,'#7c4a3a');R(376,-28,20,16,'#e9d3b4');R(378,-26,7,6,'#fff');R(387,-25,7,8,'#ffc94d');R(379,-18,6,5,'#f2a8a0');R(377,-10,2,10,'#5a3a30');R(393,-10,2,10,'#5a3a30');
 // тротуар, дорога, передний газон
 const sn=s===1;R(cam,0,VW,14,sn?'#e4ebef':'#b9aca6');for(let x=Math.floor(cam/22)*22;x<cam+VW;x+=22)R(x,0,1,14,sn?'#cfdae2':'#9d8f8c');R(cam,14,VW,3,'#857880');R(cam,17,VW,28,'#4b4356');for(let x=Math.floor(cam/36)*36;x<cam+VW;x+=36)R(x,30,18,2,'#d8cbb0');R(cam,45,VW,3,'#857880');R(cam,48,VW,VH,gr);
 for(let i=Math.floor(cam/13);i<(cam+VW)/13;i++)R(i*13+hash(i)*9,52+hash(i,5)*(VH-GY-52),3,2,mix(gr,s===3?'#f5d36b':'#2d1b36',.25));
}
function walkers(S,cam){const h=(S.min/60)%24,wet=S.w!=='clear',see=(x,w)=>x+w>cam-20&&x<cam+VW+20;
 for(const w of WALK){if(wet&&w.k===2||h<7&&w.k)continue;const x=((w.k*700+300+T*w.v)%STREET+STREET)%STREET;if(see(x,10))person(x,w.l,w.v>0?1:-1,calm?0:T,0,-1)}
}
function car(S,cam){const dk=dark((S.min/60)%24),p=(T*70)%2600-200,x=STREET-p;if(x<cam-60||x>cam+VW+10)return;const y=22,c='#d9553f';R(x,y+12,46,3,'rgba(20,10,30,.4)');R(x,y,46,10,c);R(x+9,y-7,26,8,mix(c,'#2d1b36',.2));R(x+12,y-5,9,6,'#a9d3dc');R(x+23,y-5,9,6,'#a9d3dc');R(x,y,46,2,mix(c,'#ffffff',.3));for(const a of[7,32]){R(x+a,y+7,8,7,'#2d1b36');R(x+a+2,y+9,4,3,'#b9aca6')}if(dk>.1){const t=TINT;TINT=0;R(x-1,y+3,3,3,'#fff3c0');R(x+44,y+3,2,3,'#ff5a47');TINT=t}}

// ---- Комнаты ----
function room(w,wall,floor,o={}){
 g.fillStyle='#2d1b36';g.fillRect(0,0,VW,VH);const H=126;
 R(-6,-H-6,w+12,H+44,'#4a3040');R(0,-H,w,H,wall);R(0,-H,w,5,mix(wall,'#2d1b36',.25));
 for(let x=8;x<w;x+=16)R(x,-H+5,o.st||1,H-5,mix(wall,'#ffffff',.12));
 R(0,-6,w,6,mix(floor,'#2d1b36',.45));R(0,0,w,34,floor);for(let j=0;j<4;j++){R(0,j*9,w,1,mix(floor,'#2d1b36',.2));for(let x=(j%2)*26;x<w;x+=52)R(x,j*9,1,9,mix(floor,'#2d1b36',.2))}
 R(6,-46,30,46,'#4a3040');R(9,-43,24,43,'#a8623d');R(12,-39,18,14,'#c17a4d');R(12,-21,18,16,'#c17a4d');R(28,-21,2,4,'#ffc94d');}
function rwin(x,y,w,h,S){const hh=(S.min/60)%24,[u,v]=sky(hh,S.w!=='clear');R(x-3,y-3,w+6,h+6,'#fff1dc');for(let i=0;i<h;i+=4)R(x,y+i,w,Math.min(4,h-i),mix(u,v,i/h));for(let i=0;i<w/9;i++){const b=8+hash(i,x)*16|0;R(x+i*9,y+h-b,Math.min(8,w-i*9),b,mix(v,'#4a4470',.6));if(dark(hh)>.15)R(x+i*9+2,y+h-b+4,2,3,'#ffd27a')}R(x+w/2-1,y,2,h,'#fff1dc');R(x-5,y+h+3,w+10,3,'#e2cfb6')}
const ROOM={
 home:{w:372,draw(S){const it=k=>S.items.includes(k);room(372,'#5f9a96','#b07a4f');rwin(150,-92,54,40,S);
  R(140,-100,74,3,'#7c4a3a');R(140,-98,9,54,'#e8743b');R(140,-98,3,54,'#c2552a');R(205,-98,9,54,'#e8743b');
  if(it('rug')){R(116,8,120,18,'#8a3f3a');R(120,10,112,14,'#c9604a');for(let i=0;i<9;i++)R(126+i*12,14,6,6,i%2?'#ffc94d':'#fff1dc')}
  R(46,-60,34,60,'#e6e8ea');R(46,-60,5,60,'#c3cbd2');R(46,-38,34,1,'#8d99a6');R(75,-54,2,12,'#8d99a6');R(75,-34,2,14,'#8d99a6');R(56,-54,6,6,'#ffc94d');R(64,-51,6,7,'#f2a8a0');
  R(84,-28,44,28,'#d9c0a0');R(82,-31,48,4,'#6b4a4a');R(88,-23,16,20,'#4a3040');R(90,-20,12,11,'#1f1626');R(108,-23,16,20,'#c4a585');R(92,-40,13,9,'#d93a2b');R(90,-41,17,2,'#a32a1e');R(84,-78,44,20,'#d9c0a0');R(105,-78,2,20,'#a88a70');
  R(142,-6,72,6,'#6b4636');R(142,-20,72,15,it('bed')?'#fff1dc':'#cdbfae');R(139,-32,5,32,'#6b4636');R(212,-24,5,24,'#6b4636');R(145,-25,18,7,'#fff');R(164,-22,50,15,it('bed')?'#6b4a8c':'#8a94a6');R(164,-22,50,2,it('bed')?'#9a78bd':'#aab3c2');for(let i=0;i<5;i++)R(168+i*9,-16,4,4,it('bed')?'#ffc94d':'#74809a');
  R(236,-26,62,4,'#a8623d');R(239,-22,4,22,'#7c4a3a');R(291,-22,4,22,'#7c4a3a');R(276,-22,15,14,'#8f5236');
  if(it('pc')){R(248,-52,32,21,'#2d1b36');R(250,-50,28,16,'#78c5c0');R(262,-31,4,5,'#2d1b36');R(253,-47,14,2,'#fff');R(253,-43,20,2,'#fff1dc');Lt(250,-50,28,16,'#78c5c0')}else{R(254,-38,20,12,'#3a2b45');R(256,-36,16,8,'#78aebf');R(251,-27,27,2,'#8d99a6');Lt(256,-36,16,8,'#78aebf')}
  R(284,-34,7,8,'#d93a2b');R(222,-14,14,3,'#2f7f86');R(222,-30,3,17,'#2f7f86');R(227,-11,3,11,'#3a2b45');
  R(240,-86,46,3,'#7c4a3a');for(let i=0;i<9;i++)R(242+i*4,-98+(i%3)*2,3,12-(i%3)*2,['#d93a2b','#2f7f86','#ffc94d','#6b4a8c'][i%4]);
  R(316,-96,50,96,'#d7ecee');for(let j=0;j<8;j++)R(316,-96+j*12,50,1,'#a9cdd2');for(let i=1;i<4;i++)R(316+i*12,-96,1,96,'#a9cdd2');R(313,-100,3,100,'#fff1dc');R(345,-88,2,40,'#8d99a6');R(334,-88,13,2,'#8d99a6');R(331,-87,7,4,'#8d99a6');R(322,-6,42,6,'#fff');R(350,-74,16,68,'rgba(255,255,255,.45)');
  if(it('plant')){R(302,-12,10,12,'#c9604a');R(300,-13,14,3,'#a8452f');R(306,-34,2,22,'#33733c');[[297,-34],[307,-40],[309,-28],[298,-24]].forEach(p=>{R(p[0],p[1],10,8,'#4f9a45');R(p[0]+4,p[1]+2,2,6,'#33733c')})}
  if(it('guitar')){R(222,-36,2,20,'#5a3a30');R(217,-20,12,8,'#d9712e');R(218,-13,10,2,'#d9712e');R(215,-12,16,11,'#d9712e');R(221,-12,4,4,'#4a3040')}
  if(it('lamp')){for(let i=0;i<21;i++){const x=40+i*13,y=-112+Math.round(Math.sin(i*.9)*3);R(x,y,2,2,'#ffc94d');Lt(x,y,2,3,['#ffd27a','#ff9d8a','#a9e0d0'][i%3])}}
 }},
 shop:{w:340,draw(S){room(340,'#e0c27a','#c9bba6');for(let k=0;k<2;k++){const x=62+k*92;R(x,-78,80,78,'#8d99a6');R(x+3,-75,74,72,'#4a4355');for(let j=0;j<4;j++){R(x+2,-58+j*18,76,3,'#c3cbd2');for(let i=0;i<9;i++)R(x+5+i*8,-68+j*18+(i+j)%2*2,6,10-(i+j)%2*2,['#d93a2b','#5f9a4c','#fff1dc','#d9712e','#5a86b8','#ffc94d'][(i*(j+2)+k)%6])}}
  R(248,-30,74,30,'#2f7f86');R(246,-33,78,4,'#fff1dc');R(256,-46,18,13,'#3a2b45');R(258,-44,14,6,'#a9e0d0');R(284,-37,14,4,'#ffc94d');R(302,-39,10,6,'#d93a2b');for(let i=0;i<3;i++)R(80+i*90,-122,40,3,'#fffbe8');word('ПРОДУКТЫ',258,-100,'#d93a2b')}},
 cafe:{w:350,draw(S){room(350,'#8f4438','#7a4a38',{st:3});rwin(56,-90,74,46,S);[[62],[112]].forEach(([x])=>{R(x,-22,30,3,'#e9d3b4');R(x+14,-19,3,19,'#3a2b45');R(x+8,-2,15,2,'#3a2b45');R(x+10,-27,6,5,'#fff')});
  R(160,-104,74,34,'#2d1b36');R(158,-106,78,2,'#a8623d');for(let j=0;j<4;j++){R(166,-98+j*7,24+j*5%12,2,'#fff1dc');R(218,-98+j*7,9,2,'#ffc94d')}
  R(176,-34,140,34,'#d9a066');for(let i=0;i<14;i++)R(176+i*10,-30,1,30,'#b57c48');R(173,-37,146,4,'#4a3040');R(186,-56,34,19,'#c3cbd2');R(186,-56,34,4,'#fff');R(191,-48,8,6,'#2d1b36');R(207,-48,8,6,'#2d1b36');R(290,-49,24,12,'#a9d3dc');R(293,-43,6,4,'#d9a441');R(302,-43,7,4,'#c2478a');
  for(let i=0;i<4;i++){const x=70+i*72;R(x,-121,1,18,'#2d1b36');R(x-4,-104,9,5,'#2f7f86');Lt(x-3,-99,7,2,'#fff3c0')}R(250,-92,62,3,'#4a3040');for(let i=0;i<6;i++)R(254+i*10,-99,6,7,i%2?'#fff':'#2f7f86')}},
 office:{w:350,draw(S){room(350,'#b9ccc8','#6f7f8c');rwin(60,-96,120,50,S);for(let k=0;k<2;k++){const x=70+k*78;R(x,-26,60,4,'#fff');R(x+3,-22,3,22,'#4a5866');R(x+54,-22,3,22,'#4a5866');R(x+18,-48,28,18,'#2d1b36');R(x+20,-46,24,13,'#7fb8d0');R(x+23,-43,12,2,'#fff');R(x+23,-39,17,2,'#fff');R(x+30,-30,4,4,'#2d1b36');R(x+6,-31,6,5,'#ffc94d')}
  R(228,-104,72,38,'#fff');R(228,-104,72,2,'#8d99a6');[8,14,11,20,25].forEach((h,i)=>R(236+i*12,-72-h,8,h,i===4?'#d93a2b':'#5a86b8'));R(244,-28,46,28,'#e6e8ea');R(250,-36,26,9,'#c3cbd2');R(254,-40,16,5,'#fff');R(318,-14,14,14,'#c9604a');R(324,-44,2,30,'#5a3a30');[[314,-48],[325,-54],[327,-40],[313,-36]].forEach(p=>R(p[0],p[1],11,7,'#4f9a45'))}},
 gym:{w:350,draw(S){room(350,'#54407a','#4a4355');R(50,-100,250,4,'#e0a81c');R(64,-92,96,58,'#a9c6d2');for(let i=0;i<4;i++)R(74+i*22,-90+i*4,5,40,'#d3e5ea');R(70,-22,74,3,'#c3cbd2');R(70,-9,74,3,'#c3cbd2');R(72,-24,3,24,'#c3cbd2');R(140,-24,3,24,'#c3cbd2');for(let j=0;j<2;j++)for(let i=0;i<4;i++){R(78+i*16,-28+j*13,3,6,'#2d1b36');R(81+i*16,-26+j*13,5,2,'#fff');R(86+i*16,-28+j*13,3,6,'#2d1b36')}
  R(176,-14,40,4,'#d93a2b');R(180,-10,3,10,'#c3cbd2');R(209,-10,3,10,'#c3cbd2');R(172,-44,3,44,'#c3cbd2');R(164,-42,60,2,'#fff');R(162,-51,6,20,'#2d1b36');R(220,-51,6,20,'#2d1b36');R(266,-120,2,46,'#c3cbd2');R(258,-74,18,46,'#c94434');R(258,-74,5,46,'#96291f');R(258,-62,18,3,'#fff1dc')}},
 lib:{w:360,draw(S){room(360,'#7a8f6a','#9a6a48');for(let k=0;k<2;k++){const x=52+k*76;R(x,-108,68,108,'#6b4030');for(let j=0;j<5;j++){R(x+3,-104+j*21,62,18,'#3f2530');for(let i=0;i<12;i++)if(hash(i+k*20,j)>.08)R(x+4+i*5,-103+j*21+(hash(i,j+k)*5|0),4,17-(hash(i,j+k)*5|0),['#b8452e','#2f7f86','#d9a441','#6b4a8c','#e9d3b4','#4f7a5a'][(i*5+j*3+k)%6])}}
  rwin(214,-94,34,44,S);R(210,-25,62,4,'#a8623d');R(214,-21,4,21,'#6b4030');R(264,-21,4,21,'#6b4030');R(228,-28,12,3,'#fff');R(241,-28,12,3,'#fff1dc');R(258,-39,2,14,'#ffc94d');R(253,-44,12,6,'#2f7f86');Lt(254,-38,10,2,'#fff3c0');R(292,-32,56,32,'#8a5238');R(290,-35,60,4,'#6b4030');R(298,-43,12,8,'#d93a2b');R(300,-46,11,3,'#ffc94d')}}
};
function finish(S,inside){
 const h=(S.min/60)%24,dk=dark(h)*(inside?.45:1);
 if(dk>0){g.fillStyle=`rgba(28,20,70,${dk})`;g.fillRect(0,0,VW,VH)}
 for(const l of lights){if(l[0]==='cone'){for(let i=0;i<30;i++){g.fillStyle=`rgba(255,220,140,${.3-i*.007})`;const w=6+(i>>1)*2;g.fillRect(l[1]-(w>>1),l[2]+i*2,w,2)}}else{g.fillStyle=l[4];g.fillRect(l[0],l[1],l[2],l[3])}}
 lights=[];
}
function weather(S,inside){
 if(!inside&&S.w!=='clear'){const sn=S.w==='snow';g.fillStyle=sn?'#fff':'rgba(200,225,240,.6)';for(let i=0;i<(sn?90:110);i++){const t=calm?0:T,x=((hash(i)*VW+(sn?Math.sin(t+i)*6:-t*40)-OX*-.3)%VW+VW)%VW,y=(hash(i,3)*VH+t*(sn?18+hash(i)*14:260))%VH;g.fillRect(x|0,y|0,sn?1+i%2:1,sn?1+i%2:5)}}
 else if(!inside&&se(S)===0){for(let i=0;i<12;i++){const t=calm?0:T;g.fillStyle=LEAF[0][i%3];g.fillRect((hash(i)*VW+Math.sin(t+i)*14+VW)%VW|0,(hash(i,3)*VH+t*13)%GY|0,2,2)}}
}
