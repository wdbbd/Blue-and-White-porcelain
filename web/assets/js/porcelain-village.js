/* Jingdezhen: one pop-up landscape, with a wharf, a sliding junk and a
   lantern circuit. Units are millimetre-like page points, not screen pixels. */
(()=>{
'use strict';
const A=window.FolioArt,T=window.PorcelainTheatres,F=window.PorcelainFolio;
const {path,rect,circle,times,group,text,photo,cream,gold,deep}=A;
const {pos,layer,pair}=T;
const cedar='#733727',iron='#263d49',pale='#f6dfb0';
// Repeatable woodblock marks. The miniature does not flicker on a reprint.
function random(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);}
function wall(w,h,side=false,lit=false){
 const n=Math.max(2,Math.round(w/24)),bay=(w-8)/n;
 const wood=side?'#482c23':cedar;
 return rect(0,0,w,h,side?'#bd9366':'#ead1a1','#573a2c')+
  times(n,i=>{
   const x=4+i*bay,k=i%3===0;
   return rect(x,8,bay,h-13,wood)+rect(x+2,11,bay-4,h-20,lit?'#ffb339':side?'#856346':k?'#e7bc79':'#ffdf9d')+
    times(3,j=>rect(x+3+(bay-6)*(j+1)/4,9,1.55,h-17,wood))+
    path(`M${x} 18h${bay}M${x} ${h-17}h${bay} M${x} ${h-13}h${bay}`,'none',wood,2)+
    rect(x-1,0,3.8,h,'#823c26')+rect(x,0,1.3,h,'#c87848');
  })+rect(0,0,w,8,'#4c2c24')+rect(0,5,w,1.6,'#d4a35e')+rect(0,h-8,w,8,wood)+rect(0,h-8,w,1.8,'#edad6b')+
  layer(.38,path(`M0 0H${w}V17L0 10Z`,'#37281e'))+rect(0,0,w,h,'url(#weft)');
}
function tiles(w,h,shoulder=0,slope='front'){
 const rand=random(Math.floor(w)),rows=Math.max(3,Math.round(h/8)),cols=Math.ceil(w/9);
 const shape=`M${shoulder} 1H${w-shoulder}Q${w-shoulder*.15} ${h-4} ${w-1} ${h-9}Q${w-8} ${h} ${w*.72} ${h-2}H${w*.28}Q9 ${h} 1 ${h-9}Q${shoulder*.15} ${h-4} ${shoulder} 1Z`;
 const tile=times(rows,r=>{
  const v=r/rows,y=v*(h-4),nx=shoulder*(1-v),s=(w-2*nx)/cols;
  return times(cols,j=>{const x=nx+s*j;const c=['#3c6274','#234459','#315369','#466879','#304c5a','#4b6974'][Math.floor(rand()*6)];
   return path(`M${x} ${y}l${s+.6} 0l1 ${h/rows+1}l-${s+1.6} .3Z`,c,'#172d3e',.65)+path(`M${x+1} ${y+1}l0 ${h/rows-1}h${s*.63}`,'none','#a4b8ae',.88);
  });
 });
 return `<defs><clipPath id="hip${slope}${w}"><path d="${shape}"/></clipPath></defs>`+path(shape,'#233e4e','#4b3525',3)+`<g clip-path="url(#hip${slope}${w})">${tile}</g>`+
  path(`M2 ${h-9}Q11 ${h-2} ${w*.28} ${h-3}H${w*.72}Q${w-10} ${h-2} ${w-2} ${h-9}`,'none','#213947',5)+
  path(`M2 ${h-11}Q14 ${h-4} ${w*.28} ${h-5}H${w*.72}Q${w-14} ${h-4} ${w-2} ${h-11}M${shoulder} 2H${w-shoulder}`,'none','#dbac69',2.1)+
  path(`M${shoulder} 1L7 ${h-10}M${w-shoulder} 1L${w-7} ${h-10}`,'none','#cca363',2.4);
}
function railing(w,h){
 const n=Math.ceil(w/19);
 return times(n+1,j=>{const x=3+(w-6)*j/n;return rect(x-1.6,1,3.2,h-1,'#c8b79d','#8f8067')+circle(x,2,2,'#fbecd0','#927b62');})+
 times(2,j=>rect(0,5+j*(h-10),w,2.8,'#f4e4cb','#a99573'));
}
function village(k){
 const {holders,ground,score,lamina,shade,shelf,move,drag,key,say,reset,set,at,range}=k;
 const {stock}=F;
 // Dawn and moonlight occupy the same die and fold with the distant ridge.
 const sky=score(601,218,181,206,photo('ridge',0,114,180,82),'morning-disc',{angle:90,delay:.17,end:.8});
 lamina(sky,0,146,circle(75,77,66,'#c85939','#f6d49c')+circle(75,77,62,'none','#ef9972')+
  path('M115 22q11 0 17 8q5-11 15-13M147 38q9 1 13 7q3-9 12-11M95 14q5 0 9 5q4-6 10-7','none','#294652',2.3)+
  path('M19 75H79M4 83H49M92 113H175','none','#f4e4c7',3),'daylight');
 lamina(sky,0,150,circle(75,77,61,'#fff2c6','#ffe5a0')+circle(75,77,57,'none','#d8bd83')+
  circle(75,77,59,'url(#weft)')+path('M7 91H65M29 98H79M104 65H166M123 72H173','none','#fff7d9',2.4)+
  times(6,j=>{const x=[12,24,143,167,110,154][j],y=[45,20,32,51,9,91][j];return path(`M${x} ${y-5}l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z`,'#fff7d9');}),'autumn-moon');
 score(101,210,674,147,photo('ridge',1,2,672,145),'hills',{angle:73,delay:.18,end:.82});
 score(504,239,265,119,photo('pines',0,1,265,118),'hills',{angle:82,delay:.17,end:.8});
 function pine(x,y,w,h,s){k.tree(x+w/2,y,w,h,s%3===0?'pine':s%3===1?'willow':'cedar',s%2?-15:14);}
 k.tree(210,226,79,109,'willow',-18);k.tree(564,254,72,99,'pine',17);
 pine(62,293,119,162,6);pine(727,314,123,169,83);pine(478,278,106,146,43);
 const glows=[];
 // Printed amber pools are hinged to the same landing as the lanterns.
 ground(281,294,204,89,k.ellipse(103,44,101,43,'url(#glow)'),'lamp-reflection');
 function box(x,y,w,h,d,ink,returnInk,cls){
  const back=score(x,y-d,w,h,cls==='village-kiln'?path('M1 99V87a54 48 0 0 1 108 0V99Z','#7e422a'):wall(w,h,true),'house-back',{angle:90});
  const front=score(x,y,w,h,ink,cls,{angle:90,cast:cls==='longzhu'?.24:.31});
  const outer=[front.parts[0],front.parts.at(-1)];
  outer.forEach(({n,width},j)=>{
   const tab=stock(n,j?width-d:0,0,d,h,returnInk||wall(d,h,true),'house-end');
   tab.style.transformOrigin=j?'100% 0':'0 0';
   move(q=>set(tab,`translateZ(-.33px) rotateY(${(j?-1:1)*90*range(q.t,.75,.92)}deg)`));
  });
  shade(x-18,y-d-14,w+65,d+41);return {back,front};
 }
 // Cap made of two equal sheets meeting at a ridge. The vertical travel of
 // the ridge follows the cosine of the fold; lengths are never interpolated.
 function roof(x,y,w,z,d,pitch,over,shoulder=0){
  const slope=Math.atan2(pitch,d/2),length=Math.hypot(d/2,pitch)+over;
  // A gable folds back onto each end wall before the roof drops.
  const margin=shoulder>20?38:13;
  const gable=score(x+margin,y,w-2*margin,z,'','gable-hinge',{angle:90,noShadow:true});
  for(const [j,part] of [gable.parts[0],gable.parts.at(-1)].entries()){
   const skin=path(`M0 ${pitch}L${d/2} 0L${d} ${pitch}Z`,'#c28d56','#6c3929',2)+path(`M${d/2} 1V${pitch}`,'none','#713520',4);
   const flap=stock(part.n,j?part.width-d:0,-pitch,d,pitch,skin,'house-gable');
   flap.style.transformOrigin=j?'100% 100%':'0 100%';
   move(q=>set(flap,`rotateY(${(j?-1:1)*90*range(q.t,.74,.9)}deg) rotateX(${179*(1-range(q.t,.72,.94))}deg)`));
  }
  const r=y-d/2;
  for(const dir of [-1,1]){
   // The rear sheet terminates at the gable instead of projecting little
   // upturned triangles past the front slope in a low, frontal view.
   const rear=dir<0,trim=rear?shoulder:0,span=w-2*trim;
   const height=Math.ceil(length-(rear?over*.7:0));
   const ink=tiles(span,height,shoulder-trim,rear?'r':'f');
   const printed=dir===1?ink:group(`translate(0 ${height}) scale(1 -1)`,ink);
   const bits=ground(x+trim,r-z+(dir===1?0:-height),span,height,printed,'roof-pleat roof-cap');
   for(const {n} of bits){
    n.style.transformOrigin=dir===1?'0 0':'0 100%';
    move(q=>{
     const a=range(q.t,.13,.77)*Math.PI/2,b=range(q.t,.78,1)*slope;
     const lift=z*Math.sin(a)+d*.5*Math.tan(b),off=z*(1-Math.cos(a));
     set(n,at(0,off,1.1+3.3*(1-Math.sin(a))+lift)+` rotateX(${-dir*b}rad)`);
    });
   }
  }
 }
 function cottage(x,y,w,h,d){
  k.orient(x+w/2,y,x<640?17:-10);
  const ink=rect(0,0,w,h,'#e6d3af','#633925',2)+rect(0,1,w,9,'#5c3624')+rect(0,h-6,w,6,'#7a432b')+
   pair(w,rect(3,4,5,h-5,cedar)+pos(12,14,wall(w*.24,h*.53)))+rect(w*.41,h*.31,w*.18,h*.68,cedar,gold);
  box(x,y,w,h,d,ink,rect(0,0,d,h,'#bf9b79','#774e31')+rect(4,5,d-8,h-11,'url(#weft)',cedar),'village-house');
  roof(x-13,y,w+26,h,d,19,14,7);
 }
 cottage(574,313,112,76,46);cottage(676,338,86,57,39);
 // Pavilions are folded boxes rather than pictures of a pagoda. The eaves
 // articulate from their lintels, then the freestanding balustrades lift.
 const x=298,y=325,w=164,d=68,h=220;
 const facade=lit=>times(3,j=>pos(0,8+j*69,wall(w,69,false,lit)))+
  rect(0,0,w,10,cedar)+rect(0,h-6,w,6,'#b6a684',iron)+rect(52,158,60,56,cedar,'#cf8f49')+
  pair(w,rect(55,161,26,51,'#78412b',gold)+times(3,j=>rect(58+7*j,166,4,26,lit?'#ffad3e':'#32281f'))+circle(76,195,2.5,gold))+
  rect(44,151,76,8,cedar,gold,1);
 k.orient(380,302,-23,9.4,1.8);
 const hall=box(x,y,w,h,d,facade(false),times(3,j=>pos(0,j*73,wall(d,74,true))),'longzhu');
 glows.push(...lamina(hall.front,0,h,facade(true),'window-glow'));
 roof(x-38,y,w+76,h,d,32,21,38);
 score(x+w/2-29,y-d/2,58,283,path('M29 2V36M9 34H49','none','#9f6a37',4)+circle(29,11,5,gold,cedar)+path('M14 23L29 11L44 23Z',iron,gold,1.5)+rect(27,23,4,258,cedar),'spire',{angle:90,noShadow:true});
 for(let j=0;j<2;j++){
  const len=27+j*2,shoulder=38+j*5,ww=w+2*shoulder;
  const iy=65+j*69,print=tiles(ww,len,shoulder);
  const face=score(x-shoulder,y,ww,h, '', 'eave-hinge',{angle:90,noShadow:true});
  const pieces=lamina(face,iy,len,print,'roof-pleat');
  const balcony=lamina(face,iy,17,rect(shoulder-9,0,w+18,17,'#ac7043','#753e2b')+times(9,n=>rect(shoulder+18*n,1,2,17,'#734529')),'bracket-deck');
  move(q=>balcony.forEach(n=>set(n,`translateZ(.7px) rotateX(${90*q.free}deg)`)));
  const sh=lamina(hall.front,iy,40,rect(0,0,w,40,'url(#soffit)'),'eave-haze');
  const rails=lamina(face,iy-15,15,pos(shoulder-9,0,railing(w+18,15)),'balustrade');
  move(q=>{
   pieces.forEach(n=>set(n,`translateZ(1.4px) rotateX(${62*range(q.t,.74+j*.04,.98+j*.02)}deg)`));
   sh.forEach(n=>n.style.opacity=String(.6*q.free));rails.forEach(n=>set(n,at(0,0,1+q.free*16)));
  });
 }
 // Brackets, hanging lanterns and the porcelain name plaque sit in front of
 // the window lattice. The paper lamps turn in under the projecting eaves.
 const carved=score(x-24,y,212,218,'','timber-trim',{angle:90,noShadow:true});
 const plaque=lamina(carved,144,20,rect(72,0,68,20,'#183547','#dfb671',2)+text(106,16,15,'龙珠阁','#ffe6a5','middle',700),'wood-sign');
 const lantern=path('M12 0V6M12 27V38','none',cedar,2)+rect(7,6,10,23,'#6c321b',gold,2)+rect(3,9,18,17,'#b23623','#7e281b',6)+rect(6,9,12,17,'#e0672c',gold,5)+rect(10,9,4,17,'#f3b657',gold,2);
 const lamps=lamina(carved,150,40,rect(10,0,192,4,'#783923',gold)+pos(0,2,lantern)+pos(188,2,lantern),'eave-lamps');
 move(q=>{lamps.forEach(n=>set(n,at(0,0,1+22*q.free)));plaque.forEach(n=>set(n,at(0,0,1+27*q.free)));});
 // Recessed light behind the doors; nothing protrudes through the steps.
 const facadePanel=hall.front.first;
 const room=stock(facadePanel,55,164,54,39,rect(0,0,54,39,'#38261c',gold)+circle(27,20,26,'url(#glow)'),'kiln-vestibule');
 stock(room,2,1,50,37,rect(6,0,38,37,'#c45c23')+rect(10,2,30,35,'#ffce6e')+
  rect(14,4,22,33,'#ffecab')+times(4,i=>rect(10+i*9,2,1.5,35,'#c77b38'))+rect(4,28,42,2,cedar)+rect(5,7,40,1,cedar),'hall-lantern');
 const shutters=[0,1].map(j=>{
  const door=stock(room,j*27,0,27,39,rect(0,0,27,39,cedar,gold)+rect(3,3,21,21,'#493024',gold)+
   times(3,i=>rect(6+i*6,4,2,19,'#d19150'))+rect(4,27,19,8,'#692f21','#c78b4e')+circle(j?4:23,24,2.1,gold),'kiln-shutter');
  door.style.transformOrigin=j?'100% 0':'0 0';return door;
 });
 let reveal=0;
 const latch=k.anim(v=>{reveal=v;});
 move(q=>{
  const t=q.free*reveal;
  set(room,at(0,0,1.2));
  shutters.forEach((door,j)=>set(door,`translateZ(1.3px) rotateY(${(j?1:-1)*97*range(t,0,.56)}deg)`));
 });
 const touch=key(facadePanel,-2,5,w,211,'kiln-touch','点亮龙珠阁，切换昌江昼夜');
 // Stone stair with three score lines and two freestanding garden rails.
 for(let j=0;j<3;j++)shelf(335-j*8,326+12*j,90+16*j,12,16-5*j,rect(0,0,90+16*j,12,'#e3d5b8'),rect(0,0,90+16*j,16-5*j,'#a39b83','#e9dfc5'),'stone-step');
 k.orient();
 for(const [x,w,y,a] of [[240,74,370,-12],[449,74,348,14],[597,122,357,-4]]){
  k.orient(x+w/2,y,a);score(x,y,w,27,railing(w,27),'garden-rail',{angle:87,delay:.29,cast:.42});
 }
 k.orient();
 // Loose cargo and wild reeds occupy separate scores in the foreground.
 const crate=rect(0,9,35,20,'#985a31','#624325')+rect(1,12,33,14,'url(#weft)','#e8b06c')+path('M2 10L33 28M2 28L33 10','none','#daa773',2);
 score(595,378,106,48,pos(70,19,crate)+pos(35,0,crate)+pos(35,19,crate)+pos(0,18,crate),'cargo',{angle:82,delay:.23});
 for(const [i,l] of [102,261,709,773].entries()){
  const blades=times(15,j=>path(`M${j*2+2} 21l${j%2?6:-5} -${6+(7*j+i*2)%14}l${j%2?-3:7} 15Z`,['#677447','#547661','#a19854'][j%3]));
  score(l,372+i%2*8,39,22,blades,'reeds',{angle:75,delay:.36});
 }
 const fire=lit=>path('M2 99V78Q5 40 40 38L47 2H67L69 40Q104 49 109 86V99Z','#9c5030','#582f1c',2)+
  times(6,j=>path(`M${46-j*.74} ${7+5*j}h21`,'none','#d49a69',1.7))+
  times(6,j=>path(`M${22-Math.min(19,5*j)} ${51+8*j}H${83+Math.min(20,5*j)}`,'none','#d3976e',1.4))+
  path('M24 99V80a27 26 0 0 1 54 0V99Z','#322d29','#edb67d',4)+
  (lit?circle(52,79,39,'url(#glow)'):'')+path('M34 96Q26 82 42 74Q49 84 54 61Q73 78 66 96Z',lit?'#ffde72':'#d5733d');
 k.orient(176,341,15);
 ground(97,321,152,82,k.ellipse(76,41,75,41,'url(#glow)'),'lamp-reflection');
 const kiln=box(119,352,111,102,45,fire(false),rect(0,41,45,61,'#88442b',gold)+times(6,j=>rect(1,42+j*10,43,9,'#8f452a','#c68155')),'village-kiln');
 k.vault(kiln.front,55,83,53,45,45,10);
 glows.push(...lamina(kiln.front,0,102,fire(true),'window-glow'));
 key(kiln.front.first,0,10,109,91,'kiln-door','点窑火，点亮两岸').onclick=()=>touch.click();
 k.orient();pine(200,363,82,104,31);pine(521,358,68,87,9);
 // The reflection is laid along the water on the two leaves, not on the screen.
 const gleam=(x,y,w,h,c)=>ground(x,y,w,h,k.ellipse(w/2,h/2,w*.5,h*.5,'url(#glow)')+
  times(16,j=>{const length=w*(.17+.46*(1-j/16))*(.55+.45*Math.sin(j*8.2)**2);
   const a=(w-length)/2+w*.12*Math.sin(j*2.4),b=j*h/17+2;
   return path(`M${a} ${b}q${length*.25} -2 ${length*.47} 0t${length*.53} 0`,'none',j%3?c:'#fff1b7',j%2?1.4:2.4);
  }),'water-glint');
 gleam(312,376,125,87,'#ffbd62');gleam(197,390,72,42,'#ffab59');gleam(587,376,88,69,'#ffeac4');
 const stage=document.querySelector('.paper-theatre');
 const light=value=>{
  if(holders[0].classList.contains('night')!==value){
   stage.classList.toggle('river-night',value);
   holders.forEach(n=>n.classList.toggle('night',value));
   latch.run(reveal,+value,value?810:540);
  }
  touch.setAttribute('aria-pressed',String(value));
  touch.setAttribute('aria-label',value?'熄灯，让昌江回到白天':'点亮龙珠阁，切换到昌江月夜');
 };
 glows.forEach(n=>set(n,at(0,0,.56)));
 let u=0;light(false);
 touch.onclick=()=>{
  const on=!holders[0].classList.contains('night');light(on);
  say(on?'月亮升起来了。再点龙珠阁，回到白天。':'天亮了。拖船靠岸，或点龙珠阁看夜景。');
 };
 // Sliding cargo boat is stored to the right of the spine. The two sails
 // open from the mast only after its keel has slid onto the river track.
 const ink=T.hull()+times(11,i=>path(`M${26+i*9} ${150+i%2*3}l4 11`,'none','#e6a05a',.8));
 k.orient(575,420,0,9,-3.2);
 const boat=score(493,421,154,172,ink,'fin-junk',{angle:83,noShadow:true});
 const hull=boat.first,main=stock(hull,15,16,68,109,T.sail(68,109),'canvas-sail'),fore=stock(hull,88,42,47,78,T.sail(47,78),'canvas-sail');
 main.style.transformOrigin='100% 0';
 // Contact marks ride on the actual die, not fixed viewport percentages.
 const anchor=(host,x,y,cls)=>stock(host,x,y,0,0,'',cls);
 anchor(hull,29,132,'pilot-feet');anchor(hull,83,2,'mast-rest');
 anchor(holders[0].querySelector('.spire'),29,8,'spire-rest');
 const handle=key(hull,0,4,154,167,'boat-key','沿江拖动帆船，靠岸点灯');
 const wake=shade(488,407,161,29,'boat-shadow');
 const waveInk=times(6,j=>path(`M${16+j*13} ${3+j*6}q24 -3 43 0t${58-j*6} 0`,'none',j%2?'#afdad5':'#fff7d8',2.2-j*.18));
 const wash=stock(wake.parentNode,380,401,155,42,waveInk,'silk-wake');
 const lamp=stock(hull,119,87,23,50,path('M3 47V1H15V13','none','#693e26',2.6)+rect(10,10,10,24,'#713329','#fcd486',2)+rect(6,13,17,18,'#be4226','#7b2e1d',6)+rect(10,13,9,18,'#f78432','#fbd55e',5)+path('M15 14V30M15 34v9','none','#ffea88',2.2),'skiff-lantern');
 set(lamp,at(0,0,5));
 let before=0;
 const noMovement=matchMedia('(prefers-reduced-motion: reduce)');
 k.orient();
 const wave=(dx,dy,w)=>score(dx,dy,w,15,`<svg width="${w}" height="15">`+times(3,j=>A.wave(110*j,6,.96,'#c5e0d3'))+'</svg>','foam',{angle:42,noShadow:true});
 wave(251,423,129);wave(533,438,163);
 move(q=>{
  const shift=q.slide*(-51+185*u*q.free);
  set(hull,at(shift,0,1.7)+` rotateX(${-83*range(q.t,.16,.76)}deg)`);
  set(wake,at(shift,0,.61));
  set(wash,at(shift+(u<before?187:0),0,1.01)+` scaleX(${u<before?-1:1})`);
  set(main,`translateZ(1px) rotateY(${q.free*(29+12*Math.sin(u*Math.PI))}deg)`);
  set(fore,`translateZ(1px) rotateY(${-26*q.free}deg)`);
  if(reveal)holders.forEach(n=>n.style.setProperty('--lit',q.free));
 });
 drag(handle,'x',.46,v=>{
  // Change the light at the landing, not on every pointer move. Tapping
  // the tower while moored can still bring the morning back.
  if(v>.71&&u<=.71)light(true);
  if(v<.58&&u>=.58)light(false);
  before=u;u=v;
  if(v!==before&&!holders[1].inert){
   const leg=v<.004?'start':v>.996?'end':'crossing';
   if(handle.dataset.leg!==leg)handle.dataset.leg=leg;
   const state=leg==='crossing'&&!noMovement.matches;
   if(wash.classList.contains('moving')!==state)wash.classList.toggle('moving',state);
  }
  say(u>.71?'船靠岸了。点龙珠阁切换昼夜，向左拖船返航。':'沿江向右拖帆船，靠岸点灯。');
 });
 reset.push(()=>{reveal=u=before=0;light(false);latch.stop();wash.classList.remove('moving');delete handle.dataset.leg;});
}
window.PorcelainVillage=village;
window.PorcelainVillage.tiles=tiles;
})();
