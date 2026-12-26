/* The folds and the travelling impression use one set of paper dies. */
(()=>{
'use strict';
const A=window.FolioArt;
const {group,rect,circle,svg}=A;
const chapters=window.PorcelainFolio.chapters;
const index=document.querySelector('.contents-transcript');
const serial=i=>String(i+1).padStart(2,'0');
const titles=chapters.map(p=>({studio:'创作工坊',motifs:'青花纹样',hall:'青花展馆'})[p.id]||p.dataset.title.split('·')[1]);
function label(i,seen=false){
 const {title,tocNote}=chapters[i].dataset;
 return serial(i)+' '+(title.includes(titles[i])?'':titles[i]+'，')+title+'。'+tocNote+(seen?' 已读。':'');
}
function link(i){
 const page=chapters[i],a=document.createElement('a');a.href='#'+page.id;a.dataset.turn=i+1;
 a.setAttribute('aria-label',label(i));
 a.draggable=false;return a;
}
chapters.forEach((p,i)=>{const a=link(i);a.textContent=serial(i)+'　'+p.dataset.title;index.append(a);});
// A round window on the Chang River, assembled from the book's own dies.
function windowCut(){
 return svg(300,300,circle(150,150,141,'#efe3c9','#ac8b5b')+circle(150,150,136,'#fbf2d9','#415c68')+
  '<clipPath id="sill"><circle cx="150" cy="150" r="130"/></clipPath><g clip-path="url(#sill)">'+
  group('translate(-23 29)',A.mountains())+group('translate(49 36) scale(.72)',A.pavilion())+
  group('translate(-29 161) scale(1.12)',A.river())+rect(0,272,300,20,'#265785')+'</g>'+
  circle(150,150,130,'none','#987848')+A.lotus(150,282,.75,'#265376','#e8c584'));
}
const F=window.PorcelainFolio,T=window.PorcelainTheatres;
const {path,photo,times,cream,gold,lotus,scroll}=A;
const {ring,pos,pair,layer}=T;
const brush=window.PaperTitle,blue='#193f55',teal='#1c4656',verm='#a7442f',brass='#d8ac67';
const row=46,first=65,rollWidth=384,rollHeight=417,baseY=455,slant=39;
const oval=(x,y,rx,ry,fill)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const bird=(x,y,s)=>group(`translate(${x} ${y}) scale(${s})`,path('M0 0Q10 -3 17 6Q24 -5 37 -3Q23 0 17 12Q12 3 0 0',blue));
// The round cut in the cover becomes the window behind the first vase.
function windowFrame(){
 const disk=circle(165,165,163,teal,cream)+ring(165,165,159,brass,2)+ring(165,165,149,brass,1.4)+
  times(52,j=>group(`rotate(${j*360/52} 165 165)`,path('M165 7l3 5-3 3-3-3Z',j%2?'#be955b':'#f9df99')))+
  circle(165,165,143,'#f7ecd2',gold)+ring(165,165,144,'#dab779',3);
 const hills='<clipPath id="moon"><circle cx="165" cy="165" r="142"/></clipPath><g clip-path="url(#moon)">'+
  rect(20,20,290,290,'url(#weft)')+circle(222,85,36,'#c95f3c')+ring(222,85,33,'#ed9e6e',1)+
  path('M182 80h40m-19-6h-48m-31 6h44m57 33h59m-33-5h41m-119-8h21','none','#fff0cc',2)+
  layer(.86,photo('ridge',-21,99,408,112))+photo('ridge',-182,128,533,152)+
  photo('pines',139,148,176,178)+path('M0 240Q155 197 330 236V322H0Z','#568586')+
  times(3,i=>A.wave(70+107*i,245,.91,'#c4dbcb'))+'</g>';
 return disk+hills+bird(103,69,.8)+bird(139,81,.53)+bird(147,55,.44)+
  pair(330,path('M16 326L36 310L44 260L58 274L67 311L80 326Z','#763d29',brass)+
   path('M30 324L45 305L49 278L56 306L69 324Z','#b67144',gold)+rect(15,322,69,7,teal,brass));
}
function plinth(){
 return path('M1 2H215V11L208 14L203 42H182V34L161 23H55L34 34V42H13L8 14L1 11Z','#58291f','#f1cc89',2)+
  path('M2 2H214V10H2Z','#ab6139',gold)+path('M12 13H204V22H12Z',teal,brass)+
  pair(216,path('M13 25h30l-13 6v8H17Z','#8f4b2e',brass)+path('M21 27h9l-5 3v5h-4Z','#462219'))+
  scroll(108,19,.43,brass)+rect(3,2,210,2,'#f7cf80');
}
// A separate fold for the deck, with a paper apron along its leading edge.
function tabletop(){
 const shade='<defs><radialGradient id="foot-ring"><stop stop-color="#361707"/><stop offset=".5" stop-color="#4d1d0a" stop-opacity=".87"/><stop offset="1" stop-color="#673017" stop-opacity="0"/></radialGradient></defs>';
 return shade+rect(0,0,216,69,'#7c3d25',gold,5)+pos(4,4,window.PorcelainGarden.wood(208,61,'#bb7749'))+
  rect(5,5,206,59,'none','#f3be77',3)+oval(109,40,72,24,'url(#foot-ring)');
}
function pad(w,h,colour){
 const mid=w*.5,y=w*.31;
 return path(`M${mid} ${h}Q${mid-8} ${h*.6} ${mid} ${y}`,'none','#405635',3.5)+
  oval(mid,y+1,w*.49,y,cream)+oval(mid,y+1,w*.47,.94*y,'#365649')+oval(mid,y-1,w*.46,.86*y,colour)+
  times(16,j=>{const a=j*Math.PI/8;return path(`M${mid} ${y}q${.28*w*Math.cos(a+.18)} ${.5*y*Math.sin(a+.18)} ${.45*w*Math.cos(a)} ${.85*y*Math.sin(a)}`,'none','#d3d199',.85);})+
  path(`M${mid} ${y}L${mid*.78} 1L${mid*1.32} 2Z`,'#47644d')+circle(mid,y,2,'#edcc77');
}
function bloom(){
 return path('M44 97Q48 62 43 45','none','#415638',3.6)+
  times(7,j=>group(`translate(44 47) rotate(${(j-3)*22})`,path('M0 0Q-19-16 0-44Q19-15 0 0Z','#cd7667','#ffefce',1.4)+
   path('M0 0Q-11-15 0-41Q-1-24 6-10Z','#ffd8b8')))+oval(44,47,7,3,'#edbd66');
}
// Repeat the wood, dark binding and gold caps of the two pattern rollers.
function stave(){
 return rect(1,4,382,12,'#543328','#fbdfa1',2)+rect(5,5,374,9,teal)+rect(10,7,364,2,brass)+
  rect(20,1,344,18,'url(#woodcut)','#5c361d',3)+rect(23,4,338,1,'#ffe3a4')+
  pair(384,rect(4,4,5,12,brass,'#774423',1)+rect(18,0,15,20,teal,brass,2)+
   rect(21,1,2,18,'#c29254')+rect(30,1,2,18,'#f9d38d')+rect(41,1,2,18,'#814122'));
}
function register(){
 const grain='<defs><linearGradient id="turn-in" x2="0" y2="1"><stop stop-color="#532912" stop-opacity=".48"/><stop offset=".08" stop-color="#c1834d" stop-opacity=".03"/><stop offset=".88" stop-color="#edc489" stop-opacity=".05"/><stop offset="1" stop-color="#764823" stop-opacity=".35"/></linearGradient><linearGradient id="woodcut" x2="0" y2="1"><stop stop-color="#703716"/><stop offset=".31" stop-color="#dc985a"/><stop offset=".57" stop-color="#af6939"/><stop offset="1" stop-color="#69371f"/></linearGradient></defs>';
 const stock=rect(31,5,322,407,teal,cream,2)+rect(34,5,316,406,'url(#weft)',brass)+rect(46,6,292,402,'#f9efd5','#caa26c')+
  rect(47,10,290,394,'url(#weft)')+rect(52,23,280,369,'none','#b69a68')+
  pair(384,times(15,j=>pos(40,31+25.32*j,lotus(0,0,.19,brass,teal))));
 const heading=brush(192,56,35,'目录',blue,'middle')+pair(384,path('M72 47H142','none','#ad8557',1)+scroll(107,49,.45,'#9e7343'));
 let rows='';
 titles.forEach((title,i)=>{
  const y=first+i*row;
  // Center longer captions between the numeral and the diamond on the scroll.
  const count=Array.from(title).length, pitch=Math.min(39,162/count), size=Math.min(34,pitch);
  rows+=pos(0,y,path('M68 0H316','none','#c4a875',.92)+brush(89,31,21,'壹贰叁肆伍陆柒'[i],verm,'middle')+
    Array.from(title,(c,j)=>brush(193.5+(j-(count-1)/2)*pitch,35-(34-size)*.35,size,c,blue,'middle')).join('')+
    path('M295 19l4 4-4 4-4-4Z','#b7925d'));
 });
 return grain+stock+rect(46,19,292,378,'url(#turn-in)')+heading+rows+stave()+pos(0,rollHeight-20,stave());
}
// Each measurement is in page coordinates. y is the fixed crease, not a
// bounding-box centre. The same order describes the laminate when pressed.
let dies,impressions;
function plan(){
 if(dies)return dies;
 dies=[];
 const add=(side,name,x,y,w,h,angle,ink)=>dies.push({side,name,x,y,w,h,angle,ink});
 const cut=(name,x,y,w,h,angle,ink)=>add(0,name,x,y,w,h,angle,ink);
 cut('window',78,344,330,330,70,windowFrame());
 cut('blossoms',28,368,152,214,76,photo('plumRed',0,0,152,214));
 cut('bamboo',327,366,113,178,77,photo('bamboo',0,0,113,178));
 cut('table',132,410,216,69,0,tabletop());
 cut('vessel',163,388,153,231,85,photo('plum',0,0,153,231));
 cut('apron',132,410,216,43,90,plinth());
 cut('shrub',28,400,108,64,81,photo('azalea',0,0,108,64));
 cut('iris',343,388,91,55,80,photo('daisy',0,0,91,55));
 cut('lotus-leaf',360,401,80,130,84,pad(80,130,'#698a65'));
 cut('lotus',335,437,88,97,85,bloom());
 cut('small-leaf',302,448,70,66,85,pad(70,66,'#8c9a65'));
 add(1,'roll',26,baseY,rollWidth,rollHeight,slant,register());
 return dies;
}
// The actual flying leaf, fixed board and fallback renderer all use the
// same closed pattern. Build the texture once, never on a drag frame.
const offset=name=>(name==='vessel'||name==='table')?43:0;
function papers(){
 if(!impressions){
  const flat=plan().map(({x,y,w,h,ink,side,name})=>`<svg x="${x+450*side}" y="${y-h-offset(name)}" width="${w}" height="${h}" overflow="hidden">${ink}</svg>`).join('');
  impressions=[window.ContentsWash,'data:image/svg+xml,'+encodeURIComponent(svg(900,600,flat))];
 }
 return impressions;
}
function registerLinks(host){
 const flag=path('M1 3H58L49 16L58 29H1Z','#a43d2d',cream,1.4)+path('M3 6H51L45 16L51 26H3Z','none',brass,1)+
  path('M11 16h21m-6-6 7 6-7 6','none','#fff0be',2.3);
 const nav=document.createElement('nav');nav.className='contents-page';nav.setAttribute('aria-label','卷首目录 · 七章');
 chapters.forEach((_,i)=>{
  const a=link(i);a.style.top=first+i*row+'px';a.style.height=row+'px';
  a.addEventListener('pointerenter',()=>preview(i));a.addEventListener('focus',()=>preview(i));nav.append(a);
 });
 nav.addEventListener('pointerleave',()=>preview(nav.contains(document.activeElement)?Number(document.activeElement.dataset.turn)-1:null));
 nav.addEventListener('focusout',e=>{if(!nav.contains(e.relatedTarget))preview();});
 bookmark=F.stock(nav,312,first+(row-32)/2,60,32,flag,'silk-flag');bookmark.setAttribute('aria-hidden','true');
 host.append(nav);preview();
}
const printAt=.26;
function mount(panel,k){
 const bed=panel.querySelector('.bent-paper')||document.querySelector('.cover-pastedown');
 window.PorcelainGarden.wash(bed,'contents');
 const stage=F.stock(panel,0,0,450,600,'','flyleaf');
 const shade=F.stock(stage,k?38:35,k?156:340,k?398:385,k?303:115,'','cut-shade');
 // The trestle behind the scroll shares its top crease. Both legs are
 // 184 points long: the rear foot slides on the paper, it never stretches.
 let brace,contact;
 if(k){
  const leg=rect(2,0,23,184,'#794630','#deb878',2)+rect(5,0,17,184,teal,gold)+rect(7,0,13,184,'url(#weft)')+rect(2,163,23,8,brass);
  brace=F.stock(stage,65,baseY-184,306,184,pair(306,leg),'scroll-brace');
  brace.style.transformOrigin='50% 0';
  contact=F.stock(stage,26,baseY-15,384,30,'','cut-shade');
 }
 let vessel;
 const parts=plan().filter(p=>p.side===k).map(d=>{
  const {x,y,w,h,name,ink}=d;
  const n=F.stock(stage,x,y-h,w,h,name==='vessel'||name==='roll'?'':ink,'scored-fin fly-'+name);
  if(name==='vessel'){
   vessel=window.PorcelainGarden.roundPot(n,w,h);vessel.print(ink);
  }
  n.style.transformOrigin='50% 100%';
  if(name==='roll'){
   // A high-resolution impression stays sharp when the reader leans in.
   const paper=F.stock(n,0,0,2*w,2*h,group('scale(2)',ink),'scored-fin roll-ink');
   paper.style.transformOrigin='0 0';paper.style.transform='scale(.5)';paper.setAttribute('aria-hidden','true');
   registerLinks(n);
  }else n.setAttribute('aria-hidden','true');
  return {n,name,angle:d.angle};
 });
 let raised=null;
 function fold(amount,_angle,turning){
  const stop=turning?window.PorcelainSpreads.turnPrintAt:printAt,up=amount>stop;
  if(up!==raised){
   stage.hidden=!up;bed.style.setProperty('--impression',up?0:1);raised=up;
  }
  if(stage.inert!==(amount<.999))stage.inert=amount<.999;
  if(!up)return;
  const t=F.clamp((amount-stop)/(1-stop)),v=F.ease(t),tilt=v*Math.PI/2;
  shade.style.opacity=v;
  const bow=vessel?.bend(F.ease((t-.31)/.69));
  if(brace){
   bookmark.parentNode.style.opacity=F.ease((t-.08)/.47);
   const a=slant*v*Math.PI/180;
   brace.style.transform=`translate3d(0,${184*(1-Math.cos(a))}px,${.2+184*Math.sin(a)}px) rotateX(${a+Math.PI}rad)`;
   contact.style.opacity=v;
  }
  parts.forEach(({n,name,angle},i)=>{
   const table=offset(name);
   // The table rides the upper edge of its folding apron. Its foot and
   // the vessel travel the same arc in either direction, without scaling.
   // Keep the front of the foot on its print mark as the bottle bows out.
   const toe=name==='vessel'?bow*Math.sin(angle*v*Math.PI/180):0;
   const shift=-table*Math.cos(tilt)-toe,height=(k?2:.45)+i*.12+table*Math.sin(tilt);
   n.style.transform=`translate3d(0,${shift}px,${height}px) rotateX(${-angle*v}deg)`;
  });
 }
 return {fold,detach(){fold(0);}};
}
let log,bookmark;
const tokens={
 process:()=>pos(-6,21,photo('ridge',7,11,368,116)+group('translate(40 60) scale(.72)',T.chimney())+group('translate(18 100) scale(.84)',T.kiln())+path('M119 235Q90 206 122 189L127 168Q176 218 150 241Z','#dc7633',gold)),
 centenary:()=>photo('plumRed',92,9,194,197)+group('translate(26 80) rotate(-7 120 68)',rect(0,0,245,150,'#942f22',gold,5)+rect(5,5,235,140,'none',brass)+path('M3 2L123 91L242 2Z','#bc4b32','#e8c079',3)+circle(123,88,28,'#913722',brass)+lotus(123,98,.85,brass,cream)),
 studio:()=>group('translate(31 31)',A.brushes())+photo('cloud',133,59,118,194),
 motifs:()=>photo('lotus',21,21,258,258),
 hall:()=>group('translate(-8 41) scale(.91)',pos(62,61,A.door(0))+pos(173,61,A.door(1))+A.hall()),
 glossary:()=>photo('peaks',10,113,280,182)+photo('plum',80,29,141,214)+group('translate(41 233)',plinth())
};
function vignette(id){
 if(id==='intro')return windowCut();
 return svg(300,300,circle(150,150,141,'#efe3c9','#ac8b5b')+circle(150,150,136,'#fbf2d9','#415c68')+
  '<clipPath id="sill"><circle cx="150" cy="150" r="130"/></clipPath><g clip-path="url(#sill)">'+
   tokens[id]()+'</g>'+circle(150,150,130,'none','#987848')+lotus(150,282,.75,'#265376','#e8c584'));
}
const previews=new Map();
function preview(i){
 if(i==null){const next=chapters.findIndex((p,j)=>!(F.seals&1<<j));i=next<0?chapters.length-1:next;}
 if(bookmark)bookmark.style.transform=`translate3d(0,${row*i}px,2px)`;
 if(!log)return;
 const page=chapters[i];
 if(log.dataset.preview===page.id)return;
 log.dataset.preview=page.id;
 if(!previews.has(page.id))previews.set(page.id,A.url(vignette(page.id)));
 log.querySelector('i').style.backgroundImage=previews.get(page.id);
 log.querySelector('b').textContent='第'+'一二三四五六七'[i]+'章';
 log.querySelector('strong').textContent=titles[i];
 log.querySelector('p').textContent=page.dataset.tocNote;
}
function refresh(){
 const seals=F.seals;
 for(const a of document.querySelectorAll('.contents-page a')){
  const i=Number(a.dataset.turn)-1,seen=!!(seals&1<<i);a.toggleAttribute('data-seen',seen);
  a.setAttribute('aria-label',label(i,seen));
 }
 if(!log)return;
 const count=chapters.filter((p,i)=>seals&1<<i).length;
 log.querySelector('small span').textContent=count?'已读'+'零一二三四五六七'[count]+'章':'共七章';
 preview();
}
function margins(stage){
 const cameo=document.createElement('div');cameo.className='cover-cameo';cameo.setAttribute('aria-hidden','true');
 cameo.style.backgroundImage=A.url(windowCut());stage.append(cameo);
 log=document.createElement('aside');log.className='contents-log';log.setAttribute('aria-label','篇章小引');
 log.innerHTML='<small>篇章小引<span></span></small><i aria-hidden="true"></i><div><b></b><strong></strong></div><p></p>';
 stage.append(log);refresh();
}
window.PorcelainContents={mount,papers,printAt,refresh,margins};
})();
