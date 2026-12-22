/* Small, hinged pieces in the same model coordinates as the book. Each is
   fastened to one leaf or to the moving object it belongs to. */
(()=>{
'use strict';
const A=window.FolioArt,T=window.PorcelainTheatres,{stock}=window.PorcelainFolio;
const {group,rect,path,circle,photo,times,text,cream,deep,gold,red,scroll}=A;
const {pair,pos,pin}=T;
const brown='#754028',oak='#ad7041',slate='#233f4d';
const wood=(w,h,base=oak)=>rect(0,0,w,h,base,'#57311e')+
 times(Math.floor(h/5),i=>path(`M2 ${4+i*5}q${w*.28} -2 ${w*.48} -.4T${w-2} ${4+i*5}`,'none',i%2?'#62391d77':'#ffe7b253',1.1))+
 rect(0,0,w,h,'url(#weft)')+path(`M1 ${h-1}H${w-1}`,'none','#59301e',2);
// One 900 x 600 print space for the live banks, the CSS fallback and the
// textured mesh. The anniversary insert carries its own moving photograph.
function papers(id){
 // The index is typeset in its entirety in the base impression.
 if(id==='contents')return Array(2).fill('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%221%22 height=%221%22/%3E');
 const root='assets/img/hall/folio/';
 return [root+`wash-${id}.webp`+(['centenary','glossary'].includes(id)?'?v=craft24':''),root+`press-${id}.webp`+(['hall','centenary','studio','motifs','glossary'].includes(id)?'?v=craft25':'')];
}
function wash(bed,id,prefix='site-'){
 if(prefix==='site-')bed.classList.add('painted-leaf');
 const [ground,cut]=papers(id).map(path=>`url("${new URL(path,document.baseURI)}")`);
 bed.style.setProperty('--'+prefix+'wash',ground);
 bed.style.setProperty('--'+prefix+'print',cut||'none');
}
function install(k){
 const {orient,score,shade,shelf,move,set,at,range,ellipse,ground,lamina}=k;
 // A perpendicular half cut opens into each tall crown. Its fold runs along
 // the trunk, leaving a different outline from each side of the book.
 function tree(x,y,w,h,name='pine',yaw=0){
  orient(x,y,yaw);
  const f=score(x-w/2,y,w,h,photo(name,0,0,w,h),'grove tree-'+name,{delay:.21,angle:88,noShadow:true,cast:Math.min(.36,(869-x-w*.5)/h)});
  shade(x-w*.23,y-h*.13,w*.86,h*.24);
  const branch=stock(f.first,w*.49,h*.09,w*.45,h*.91,photo(name,0,0,w*.45,h*.91),'bough');
  branch.style.transformOrigin='0 100%';
  move(q=>set(branch,at(0,0,.7)+` rotateY(${-66*range(q.t,.69,.99)}deg)`));
  orient();
 }
 function shrub(x,y,w,h,kind='daisy',yaw=0){
  orient(x,y,yaw);score(x-w/2,y,w,h,photo(kind,0,0,w,h),'low-garden',{angle:70,delay:.37,end:.94});orient();
 }
 // Right-angle returns turn only once the parallel stock has come upright.
 function returns(face,d,h,ink,top=0,cls='paper-return'){
  const bits=[face.parts[0],face.parts.at(-1)];
  bits.forEach(({n,width},j)=>{
   const inner=stock(n,j?width-d:0,top,d,h,ink,cls);
   inner.style.transformOrigin=j?'100% 0':'0 0';
   move(q=>set(inner,`translateZ(-.44px) rotateY(${(j?-1:1)*90*range(q.t,.69,.93)}deg)`));
  });
 }
 function bench(x,y,w,d,h,color=brown){
  const braces=(w,c)=>pair(w,path(`M4 6H${w/2}V10H28L14 ${h*.65}V${h}H5V12Z`,c,'#5a3320',1.4)+
    path(`M7 10V${h-2}M14 12H23L14 ${h*.54}Z`,'none','#e0ad71',1.8)+rect(4,h-6,11,5,'#563226'))+
    wood(w,9,c)+rect(0,1,w,2,'#e2b37d');
  const top=wood(w,d,'#bc8855')+times(3,j=>path(`M1 ${d*(j+1)/4}h${w-2}`,'none','#764323',1.4))+
   pair(w,pin(8,7,2)+pin(8,d-8,2));
  const v=shelf(x-w/2,y-d,w,d,h,top,braces(w,color),'joinery',braces(w,'#542f21'));
  returns(v.front,d,h,braces(d,'#79462b'));shade(x-w*.55,y-d-4,w*1.18,d+20);return v;
 }
 function pier(){
  orient(164,401,-24);bench(164,428,102,59,19);
  for(const x of [111,207])score(x,428,12,40,wood(12,40,'#825037')+times(3,j=>rect(0,5+j*4,12,3,'#d7b572','#674125')),'mooring',{angle:90});
  const cargo=wood(47,30,'#af7339')+path('M2 2L44 28M2 28L45 2M1 1H46V29H1Z','none','#e4b576',3);
  const box=score(147,411,47,30,cargo,'tea-chest',{lift:19,angle:90});
  returns(box,26,30,wood(26,30,'#79492f'));lid(box,26,wood(47,26));
  orient();
 }
 function lid(f,d,ink,cls='overleaf'){
  const top=lamina(f,0,d,ink,cls);
  move(q=>top.forEach(n=>set(n,`translateZ(.3px) rotateX(${-90*range(q.t,.76,1)}deg)`)));
 }
 function fence(x,y,w,h,yaw){
  orient(x,y,yaw);
  const rails=times(2,j=>pos(0,5+j*h*.47,wood(w,6,'#93653e')));
  const posts=times(4,j=>pos(j*(w-8)/3,0,wood(8,h,'#6c432b')+rect(0,0,8,3,'#d5aa78')+circle(4,9,1.6,'#d5aa78')));
  const face=score(x-w/2,y,w,h,rails,'palisade',{angle:89,delay:.28,cast:.42});
  const uprights=lamina(face,0,h,posts,'uprights');move(q=>uprights.forEach(n=>set(n,at(0,0,.5+3*q.free))));orient();
 }
 function kindling(x,y,w,n,yaw){
  orient(x,y,yaw);
  const h=12*n+6;
  const logs=times(n,j=>times(7-j,i=>{const a=w/2+(i-3+j/2)*15,b=h-8-j*12;
   return circle(a,b,8,'#65351e','#4f2c18')+circle(a-.5,b-.4,6.7,i%2?'#d0965b':'#e5b175')+circle(a,b,4.4,'none','#935831')+circle(a,b,1.84,'#ad6939')+path(`M${a-5} ${b-4}l4 4`,'none','#834622',1.1);}));
  const row=score(x-w/2,y,w,h,logs,'logs',{angle:90});
  const top=times(7,j=>pos(j*15,0,rect(0,0,14,42,j%2?'#754029':'#9a603a','#48291a',4)+path('M4 3l2 33M9 1l1 37','none','#d39657',1.3)));
  // The pile tapers in tiers. Each successive strip starts one log higher.
  for(let j=0;j<n;j++){
   const [r]=lamina(row,h-15-j*12,42,k.clip(0,w,42,pos((w-105+j*15)/2,0,k.clip(0,105-j*15,42,top))),'log-top');
   move(q=>set(r,`rotateX(${-90*q.free}deg)`));
  }
  shade(x-w/2,y-32,w+23,52);orient();
 }
 function lightPost(x,y,h,angle){
  orient(x,y,angle);const w=52;
  const foot=pair(w,path(`M3 ${h}L6 ${h-10}L19 ${h-17}V46H26V${h}Z`,'#9c9078','#655e4d',1.4))+rect(7,42,38,7,'#b8ae96','#62554b')+rect(9,h-12,34,6,'#d7c7a9','#867863');
  const light=rect(12,14,28,28,'#ffcc75','#714322')+rect(13,14,26,30,'url(#glow)')+pair(w,rect(11,16,4,27,brown)+rect(19,16,1.5,26,'#a96639'));
  const frame=score(x-26,y,52,h,foot+light,'stone-lamp',{angle:90,cast:.48});
  const [roof]=lamina(frame,0,22,window.PorcelainVillage.tiles(52,22,18),'little-eaves');
  move(q=>set(roof,`translateZ(.8px) rotateX(${40*q.free}deg)`));
  const [bulb]=lamina(frame,10,39,circle(26,19,21,'url(#glow)'),'garden-glow');
  move(q=>set(bulb,at(0,0,.4+6*q.free)));orient();
 }
 function studioTools(){
  // A brush rack, a low board of pigment dishes, and a small stack of blanks.
  const tools=A.brushes();
  orient(196,383,-17);bench(196,378,138,65,46);
  const jar=score(142,369,105,191,group('scale(.89 .85)',k.clip(0,104,225,tools)),'paint-tools',{angle:88,lift:46});
  const extra=stock(jar.first,37,12,12,139,rect(2,25,8,114,'#8a4025',gold)+rect(1,21,10,11,deep,gold)+path('M1 21Q-1 12 8 0L11 21Z',cream,deep,1.4),'quill');
  extra.style.transformOrigin='50% 100%';move(q=>set(extra,`translateZ(-1px) rotateX(${-15*q.free}deg) rotateZ(${23*q.free}deg)`));
  for(const x of [149,222])score(x,376,28,35,photo('cloudBlank',0,0,27,35),'slip-pot',{angle:90,lift:46});
  orient(718,358,16);bench(718,389,149,68,49);
  const bowl=score(664,371,111,62,group('translate(0 -166) scale(1.13 1.02)',k.clip(247,97,225,tools)),'pigment-bowl',{angle:88,lift:49});
  const [rim]=lamina(bowl,12,34,'','well');
  rim.style.transformOrigin='50% 50%';move(q=>set(rim,`rotateX(${-78*q.free}deg)`));
  const pans=k.pigments.map(({name,colour},j)=>{
   const disc=score(632+58*j,350,58,57,circle(29,28,26,cream,slate)+circle(29,28,21,colour,'#c1a470')+
    path('M14 25Q17 13 30 13','none','#fff7d9',2.4)+circle(36,14,1.5,cream),'mixing-pan',{angle:69,lift:95});
   const tab=stock(disc.first,25,56,8,46,wood(8,46),'pan-holder');tab.style.transformOrigin='50% 0';
   move(q=>set(tab,`rotateX(${-21*q.free}deg)`));
   const button=k.key(disc.first,0,0,58,57,'swatch','整瓶试色：'+name);
   button.onclick=()=>k.tint(j);return button;
  });
  k.pickColour=tone=>{
   pans.forEach((n,j)=>n.setAttribute('aria-pressed',String(j===tone)));
   window.PorcelainFolio.art(rim,111,34,ellipse(54,17,49,16,'#efe8d2')+ellipse(54,17,44,12,k.pigments[tone].colour)+path('M25 17Q33 10 50 11','none','#dddac6',1.8));
  };k.pickColour(0);
  orient(748,421,8);
  for(let i=0;i<3;i++)ground(686+i*3,410+i*8,102,7,rect(0,0,84,6,i===2?red:brown,gold,2)+path('M84 0Q93 0 101 5L84 7Z',i?slate:cream,brown));
  orient();
 }
 function wheel(){
  const wheel=ellipse(118,42,117,41,'#613823')+ellipse(118,40,115,39,'#a6683c')+ellipse(118,38,103,33,'#d19b5d')+ellipse(118,38,90,29,'#c18b57')+ellipse(118,38,69,21,'#865636')+ellipse(113,40,52,12,'#493123');
  const rest=shelf(332,320,236,83,30,wheel,rect(108,0,20,29,brown),'turntable',rect(108,0,20,29,brown));
  rest.parts.forEach(({n})=>n.classList.add('round-stock'));
  // Pairs of short tangent tabs return under the circular worktop.
  for(const {n,dx} of rest.parts){
   for(let j=0;j<8;j++){
    const a=j*Math.PI/8,b=a+Math.PI/8;
    const x=118+(dx?1:-1)*116*Math.cos(a/2),Y=42+40*Math.sin(a/2);
    const u=118+(dx?1:-1)*116*Math.cos(b/2)-x,v=42+40*Math.sin(b/2)-Y;
    const width=Math.hypot(u,v)+.6,lip=stock(n,x-dx,Y,width,29,wood(width,29,j<3?'#865231':'#9f6034')+rect(0,4,width,2,gold),'wheel-apron');
    move(q=>set(lip,`rotateZ(${Math.atan2(v,u)}rad) rotateX(${(dx?-90:90)*range(q.t,.64,.96)+(dx?0:-180)}deg)`));
   }
  }
  shade(319,344,267,78);
 }
 function leaf(x,y,w,h,yaw,s,open){
  orient(x,y,yaw);const mid=w*.5,ry=w*.32;
  const c=s?'#54745a':'#426e60';
  const ink=ellipse(mid,ry,w*.48,ry*.93,c)+ellipse(mid,ry-2,w*.47,ry*.88,s?'#92a36c':'#729770')+
   times(17,j=>{const a=j*Math.PI*2/17;return path(`M${mid} ${ry}Q${mid+w*.27*Math.cos(a+.25)} ${ry*(1+.54*Math.sin(a+.25))} ${mid+w*.456*Math.cos(a)} ${ry*(1+.86*Math.sin(a))}`,'none','#c0c38c',.97);})+
   path(`M${mid} ${ry}L${mid*.58} 2L${mid*1.14} 0Z`,c)+circle(mid,ry,3,'#ddcb83');
  const stem=score(x-w/2,y,w,h,path(`M${mid} ${h}Q${mid+(s?-10:9)} ${h*.55} ${mid} 0`,'none','#495a3d',3.6),'reed-stem',{delay:.2,angle:84,noShadow:true});
  const [blade]=lamina(stem,-ry,ry*2,ink,'lily-pad');blade.style.transformOrigin='50% 50%';
  move(q=>set(blade,at(0,0,.32)+` rotateZ(${s?16:-15}deg) rotateX(${(57+13*open())*q.free}deg)`));orient();
 }
 function flower(x,y,h,w,yaw,open){
  orient(x,y,yaw);
  const stem=score(x-w/2,y,w,h,path(`M${w/2} ${h}q-8 -${h*.4} 0 -${h-1}`,'none','#465f48',4),'reed-stem',{angle:87,delay:.22,noShadow:true});
  const shape='M0 0Q-26 -19 0 -54Q25 -18 0 0Z';
  for(let j=0;j<8;j++){
   const s=j<5?w/94:w/120;
   const petal=group(`translate(29 56) scale(${s})`,path(shape,j<5?'#e5a08c':'#ba6257','#f8ddbc',1.6)+path('M0 0Q-16 -16 0 -52Q3 -28 0 0Z','#f9dfc2')+path('M1 -5Q17 -24 0 -51','none','#a44742',1.3));
   const n=stock(stem.first,w/2-29,-56,58,56,petal,'lotus-petal');n.style.transformOrigin='50% 100%';
   move(q=>{const unfurl=range(open(),j<5?0:.27,j<5?.72:1),a=q.free*(.57+.78*unfurl);set(n,at(0,0,.35*j)+` rotateZ(${(j<5?j-2:j-6)*(j<5?31:41)*a}deg) rotateX(${(j<5?-15:43)*a}deg)`);});
  }
  orient();
 }
 function lotusPond(open){
  orient();
  for(const row of [[128,331,92,122,9,0],[195,396,87,56,12,1],[121,425,65,39,-24,0],[260,395,78,44,31,1],[750,419,81,49,14,0],[744,408,113,89,-24,1],[795,356,70,122,8,0],[789,424,61,38,29,1]])leaf(...row,open);
  flower(156,387,99,94,-12,open);flower(719,416,117,85,13,open);flower(200,390,56,55,-16,open);
 }
 function books(x,y,yaw){
  orient(x,y,yaw);const w=120,h=35,d=68;
  const paper=rect(0,0,w,h,'#d8be8b')+times(13,j=>path(`M1 ${j*2.6}h118`,'none','#967346',.9))+
   times(3,j=>rect(0,j*15,w,5,j===1?red:'#284453','#563521'));
  const cover=rect(0,0,w,d,'#284756',gold)+rect(4,4,w-8,d-8,'url(#weft)','#ae9878')+rect(73,8,32,50,cream,gold)+text(89,28,15,'瓷',deep)+text(89,46,15,'录',deep)+times(4,i=>rect(7,9+15*i,11,2,'#dac49c'));
  const volume=shelf(x-w/2,y-d,w,d,h,cover,paper,'slipcases');returns(volume.front,d,h,k.clip(0,d,h,paper));
  orient();
 }
 // A row of paper gores runs from the front arch to the rear wall. Each
 // tangent folds backwards around its own edge; there is no stretched mesh.
 function vault(portal,cx,cy,rx,ry,depth,count){
  const point=i=>[cx-rx*Math.cos(i*Math.PI/count),cy-ry*Math.sin(i*Math.PI/count)];
  for(let i=0;i<count;i++){
   const [x,y]=point(i),[x2,y2]=point(i+1),len=Math.hypot(x2-x,y2-y),a=Math.atan2(y2-y,x2-x);
   const host=portal.parts.length===1?portal.parts[0]:portal.parts[+(i>=count/2)];
   const brick=['#663829','#79432c','#8e4a31','#a85b36','#b36c46','#c07c53'][Math.round(2.5+2.5*Math.sin(i*Math.PI/count+.69))];
   const body=rect(0,0,len+.6,depth,brick,'#74472f')+rect(0,0,len+.6,depth,'url(#weft)')+
    times(4,j=>path(`M0 ${j*depth/4+i%2*depth/8}h${len}`,'none','#deb98f',1.1))+
    path(`M1 0V${depth}M${len-1} 0V${depth}`,'none','#602f2059',1.6);
   const strip=stock(host.n,x-host.dx,y,len+.6,depth,body,'kiln-vault');
   move(q=>set(strip,`translateZ(${-1-(1-q.free)*(i%2)*.45}px) rotateZ(${a}rad) rotateX(${-90*q.free}deg)`));
  }
 }
 // Bend one printed stock in strips of fixed width around a vertical axis.
 // All nine strips share one impression: no hard vertical reveal edge.
 function roundPot(mount){
  const W=180,H=257,n=9,step=W/n;
  const strips=Array.from({length:n},(_,j)=>{
   const field=stock(mount,0,0,step+1.1,H,'','body-strip');
   field.style.backgroundSize=`${W}px ${H}px`;field.style.backgroundPosition=`${-j*step}px 0`;return field;
  });
  // Lay the dry print over the wet one on the existing curved gores. Each
  // edge of the wash is clipped in the same local coordinates as the bottle.
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  let previous='',timer=0;
  function dry(){clearTimeout(timer);mount.classList.remove('taking-ink');mount.style.removeProperty('--dry-ink');}
  function print(ink,paint=false){
   dry();const impression=A.url(A.svg(W,H,ink));
   if(paint&&previous&&!reduce.matches){
    mount.style.setProperty('--dry-ink',previous);mount.classList.add('taking-ink');
    timer=setTimeout(dry,1510);
   }
   for(const field of strips)field.style.backgroundImage=impression;
   previous=impression;
  }
  function bend(t){
   const arc=.176*t;
   let x=W/2,z=18*t;
   for(let i=0;i<n/2;i++){
    const a=(i-4)*arc,len=i===4?step/2:step;
    x-=len*Math.cos(a);z+=len*Math.sin(a);
   }
   strips.forEach((field,i)=>{
    const a=(i-4)*arc;set(field,at(x,0,z)+` rotateY(${a}rad)`);
    x+=step*Math.cos(a);z-=step*Math.sin(a);
   });
  }
  return {print,bend,dry};
 }
 function surround(){
  switch(k.id){
   case 'intro':
    pier();shrub(100,359,68,43);shrub(286,380,49,26,'azalea');shrub(575,365,65,41);shrub(775,361,72,41,'azalea');
    fence(123,323,99,27,-54);fence(770,339,87,33,38);break;
   case 'process':
    tree(775,284,122,193,'rust',12);tree(211,241,115,169,'willow',-12);
    fence(762,347,118,39,34);kindling(703,427,107,4,17);shrub(799,398,82,56);shrub(581,430,69,36,'azalea');
    orient(213,427,-17);bench(213,450,92,46,24);
    for(let i=0;i<3;i++)score(177+i*25,444,25,31-i*5,photo(i===1?'cloudBlank':'plumBlank',0,0,25,31-i*5),'bisque',{lift:24,angle:90});
    orient();shrub(264,429,52,25);break;
   case 'hall':
    tree(110,225,143,212,'rust',-25);tree(786,223,158,205,'cedar',18);
    fence(170,411,132,33,-15);fence(727,402,138,28,16);
    for(const args of [[106,393,86,95,'pine'],[211,401,105,49,'azalea'],[120,436,70,36,'daisy'],[685,402,83,45,'daisy'],[781,384,104,92,'willow'],[763,435,77,34,'azalea']])shrub(...args);
    lightPost(266,425,101,-16);lightPost(636,425,101,19);break;
   case 'studio':
    tree(123,270,117,198,'bamboo',-25);tree(762,256,140,211,'plumRed',-12);studioTools();
    books(164,464,-13);shrub(807,352,54,38);break;
   case 'motifs':
    tree(126,272,118,161,'bamboo',5);tree(770,258,124,157,'willow',12);shrub(760,363,100,47,'azalea');shrub(104,356,74,42);break;
   case 'glossary':
    tree(134,222,176,204,'plumRed',-12);tree(749,223,147,211,'bamboo',21);
    shrub(100,340,79,41,'azalea');shrub(778,356,70,43);break;
  }
 }
 Object.assign(k,{vault,roundPot,tree,surround,returns,lid,wheel,lotusPond});
}
window.PorcelainGarden={wash,papers,install};
})();
