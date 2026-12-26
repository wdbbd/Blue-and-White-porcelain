/* Shared cutting plan for two leaves. Each small assembly has a local fold
   against the page; only the moving centrepieces bridge the gutter. */
(()=>{
'use strict';
const A=window.FolioArt,T=window.PorcelainTheatres,F=window.PorcelainFolio;
const {rect,path,text,circle,group,photo,scroll,lotus,times,blue,deep,cream,gold,red}=A;
const {stock,art,pull,tween,clamp,ease}=F,{pos,pin,foot,layer,pair}=T;
const range=(v,a,b)=>ease((v-a)/(b-a)),rad=Math.PI/180;
// The final tenth of a turn's folding stroke transfers the ink to the page.
// Opening the cover still uses the original, longer clearance for the board.
const turnPrintAt=.10,printAt=.62;
const cache=new Map(),ids=['intro','process','hall','centenary','studio','motifs','glossary'];
const starts=['拖船靠岸，或点龙珠阁切换昼夜。','下拉纸签，让风箱带动窑门。','推开青花门，点展品换一盏灯。','','左右拨瓶换器形，点颜料碟试色。','横拉红绳移卷，在卷心来回擦拓。','把两侧的瓷片拖回中间，沿金线合瓷。'];
// A brush stroke or a tap does not invalidate the stationary paper folds.
const poses=new WeakMap();
const set=(n,t)=>{if(poses.get(n)!==t){n.style.transform=t;poses.set(n,t);}};
const at=(x=0,y=0,z=0)=>`translate3d(${x}px,${y}px,${z}px)`;
const clip=(x,w,h,ink)=>`<svg width="${w}" height="${h}" viewBox="${x} 0 ${w} ${h}" overflow="hidden">${ink}</svg>`;
const mark=(n,t)=>{if(n.dataset.tip!==t)n.dataset.tip=t;};
const fixed=(w,h,c)=>rect(0,0,w,h,c,gold)+rect(3,3,w-6,h-6,'url(#weft)','#b9955b');
const ellipse=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
function build(id){
 if(cache.has(id))return cache.get(id);
 const i=ids.indexOf(id),motion=[],tools=[],anims=[],reset=[],cancel=[],p=[0,0];
 const holders=[0,1].map(j=>{
  const n=stock(document.createDocumentFragment(),-j*450,0,900,600,'',`spread-bed ${j?'diorama stage-':'mechanism m-'}${id}`);
  n.setAttribute('role','group');n.setAttribute('aria-label',starts[i]);n.hidden=n.inert=true;return n;
 });
 let tick=0,refresh=()=>{},page=0,halfAngle=3.2;
 const move=f=>motion.push(f),say=(s)=>{if(page>.999)holders.forEach(n=>mark(n,s));};
 function anim(f){const a=tween(v=>{f(v);render();});anims.push(a);return a;}
 function drag(n,axis,len,f,init=0){const g=pull(n,axis,len,v=>{f(v);render();},init);tools.push(g);return g;}
 function key(base,x,y,w,h,name,label,ink=''){return stock(base,x,y,w,h,ink,'scene-key '+name,label);}
 // All parts of a box share one bearing, including both halves of a roof.
 // No intervening floor: the glue line is measured on the curved leaf itself.
 const mounts=new Map();let bearing=null;
 function orient(x,y,yaw=0,z,roll,ridge=false){bearing=x==null?null:{x,y,yaw,z,roll,ridge};}
 function root(j,spec=bearing){
  if(!spec)return holders[j];
  const {x,y,yaw,z,roll,ridge}=spec,tag=[j,x,y,yaw,z,roll,ridge].join('/');
  if(mounts.has(tag))return mounts.get(tag);
  const base=stock(holders[j],0,0,0,0,'','paper-joint');mounts.set(tag,base);
  base.style.transformOrigin=`${x}px ${y}px`;
  const d=Math.abs(x-450),P=window.PorcelainPaper;
  const relief=i?P.insertRelief:x>450?P.siteRelief:0;
  const height=z??(d*Math.tan(3.2*rad)+relief*P.height(d)+.42);
  const tilt=roll??(x===450?0:x<450?3.2:-3.2);
  const plane=y<260?[.62,.865]:y<326?[.645,.942]:y<392?[.69,.969]:[.728,.996];
  move(q=>{
   // Vertical strips of scenery can follow the V of the spine without
   // separating at the top. Keep the gap between their two cut edges zero.
   const bank=ridge?` matrix3d(1,0,${(j?1:-1)*.0559*q.rise},0,0,1,0,0,0,0,1,0,0,0,0,1)`:'';
   let press='';
   if(id==='intro'&&q.t<plane[1]){
    const c=1-range(q.t,...plane);
    press=`translateY(${8*c}px) matrix3d(1,0,0,0,0,1,0,0,0,${-.59*c},${1-.95*c},0,0,0,0,1) `;
   }
   set(base,press+at(0,0,(height-23.65)*q.rise)+` rotateY(${tilt*q.rise}deg) rotateZ(${yaw*q.slide}deg)`+bank);
  });
  return base;
 }
 // Split only static silhouettes; a sliding cutout parks on one bank.
 function cut(x,y,w,h,ink,cls,opt={}){
  const split=x<450&&x+w>450&&!opt.slide;
  const spans=split?[[0,x,450-x],[1,450,x+w-450]]:[[+(x>=450),x,w]];
  const centre=x+w/2+(opt.slide||0);
  const support=cls.includes('hills')?{x:450,y,yaw:0,z:4.24,roll:0,ridge:true}:bearing||(split||opt.slide?{x:450,y,yaw:0,z:Math.max(6,Math.max(450-x,x+w-450)*.056+.8)}:{x:centre,y,yaw:0});
  const bits=[];
  for(const [j,l,width] of spans){
   const dx=l-x,trim=body=>split?clip(dx,width,h,body):body;
   const n=stock(root(j,support),l,y,width,h,ink?trim(ink):'',cls);
   bits.push({n,dx,width});
  }
  return bits;
 }
 // Thin scoring stock, not a filter on a 3-D parent. The only full-width
 // parts are split at x=450; the left and right creases meet at the centre.
 function ground(x,y,w,h,ink,cls='land-cut'){
  const z=.12+(++tick)*.012;
  const bits=cut(x,y,w,h,ink,cls);bits.forEach(({n})=>set(n,at(0,0,z)));return bits;
 }
 function shade(x,y,w,h,name='cut-shade'){
  const parts=cut(x,y,w,h,'',name);parts.forEach(({n,dx})=>{n.style.backgroundSize=`${w}px ${h}px`;n.style.backgroundPosition=`${-dx}px 0`;set(n,at(0,0,.38));});return parts[0].n;
 }
 function score(x,y,w,h,ink,cls='',opt={}){
  const parts=cut(x,y-h,w,h,ink,`scored-fin theatre-fin ${cls}`,opt),offset=++tick*.048;
  const angle=opt.angle??84,delay=opt.delay??.13;
  for(const {n} of parts)n.style.transformOrigin='50% 100%';
  // Project the real die on its mounting plane, using one side light. The
  // silhouette is cached with the cut; only the projection changes on a turn.
  if(opt.cast)for(const {n,width} of parts){
   const shade=stock(n.parentNode,parseFloat(n.style.left),y-h,width,h,'','die-shadow');
   shade.style.transformOrigin='50% 100%';
   const mask=stock(shade,0,0,width,h,'','die-shadow-ink');
   mask.style.maskImage=n.style.backgroundImage;
   move(q=>{const v=range(q.t,delay,opt.end??.77);
    set(shade,`translateZ(.3px) matrix(1,0,${-v*opt.cast},${1-.78*v},0,0)`);
    shade.style.opacity=String(.33*v);
   });
  }
  if(!opt.noShadow&&!opt.lift&&!opt.slide&&w<380)shade(x+2,y-5,w,12,'crease-print');
  move(q=>{
   const a=range(q.t,delay,opt.end??.77),z=.64+offset*(1-a)+(opt.lift||0)*Math.sin(range(q.t,.08,.62)*Math.PI/2);
   const dx=opt.slide||0;
   // Leave each reveal above its packed contents until the opening clears.
   const seam=(opt.pack||0)*(1-range(q.t,.21,.53));
   const transform=at(dx,0,z+seam)+` rotateX(${-a*angle}deg)`;
   parts.forEach(({n})=>set(n,transform));
  });
  return {parts,first:parts[0].n,offset};
 }
 function lamina(face,y,h,ink,cls){
  const nodes=face.parts.map(({n,width,dx})=>stock(n,0,y,width,h,face.parts.length>1?clip(dx,width,h,ink):ink,cls));
  return nodes;
 }
 // Equal-height parallel risers carry an inextensible horizontal shelf.
 function shelf(x,back,w,d,h,top,lip,cls='plinth',rearPrint){
  const rear=score(x,back,w,h,rearPrint??rect(0,0,w,h,'#62472e',gold),cls+' rear',{angle:90,delay:.08,end:.62});
  const parts=cut(x,back-h,w,d,top,'fold-shelf '+cls);
  const front=score(x,back+d,w,h,lip,cls+' front',{angle:90,delay:.08,end:.62});
  move(q=>{const a=range(q.t,.08,.62)*Math.PI/2;parts.forEach(({n})=>set(n,at(0,h*(1-Math.cos(a)),.7+h*Math.sin(a))));});
  return {rear,parts,front};
 }
 function rest(){
  tools.forEach(g=>g.reset());anims.forEach(a=>a.stop());reset.forEach(f=>f());
  holders.forEach(n=>delete n.dataset.tip);render();
 }
 // Both ends of the gutter have exactly the same 3-D position, even
 // with the cover partly upright. Use the live angle, not its resting value.
 function seat(j,rise,pack){
  const a=halfAngle*(j?1:-1),clearance=386*Math.sin((halfAngle-3.2)*rad);
  return `rotateY(${a}deg) `+at(0,0,4.45+(19.2+clearance)*rise+7*pack)+` rotateY(${-a*(1-rise)}deg)`;
 }
 let stop=printAt;
 function render(){
  // Once the impression is visible the live folds are fully occluded. Park
  // them in one repeatable pose instead of repainting hundreds of hidden cuts.
  const amount=Math.min(...p);
  if(!amount){page=0;return;}
  const parked=amount<=stop&&page===printAt;
  // Latch doors and shutters first, but let the main fold use the entire
  // remaining stroke instead of waiting with an already flat illustration.
  // Both values derive from the hand position (including a mid-turn reversal).
  page=printAt+(1-printAt)*Math.max(0,amount-stop)/(1-stop);
  const rise=range(page,0,.30),slide=range(page,.29,.72),free=range(amount,.72,1);
  // The centre stays registered with the gutter. Only the free edges fold;
  // the complete impression takes over before the halves separate.
  const q={t:page,rise,slide,free},pack=1-range(page,printAt,.94);
  const slope=id==='process'||id==='hall'?.82:.59;
  const mat=id==='intro'?'':` translateY(${8*pack}px) matrix3d(1,0,0,0,0,1,0,0,0,${-slope*pack},${1-.95*pack},0,0,0,0,1)`;
  for(let j=0;j<2;j++){
   const holder=holders[j];if(holder.style.getPropertyValue('--cast')!==String(rise))holder.style.setProperty('--cast',rise);
   // Keep depth sorting until the very last fraction of the compression.
   // Match the projection of the flat impression along the crease. Opacity
   // on this container would flatten the entire 3-D subtree behind the bed.
   set(holder,seat(j,rise,pack)+mat);
  }
  // The board itself can still be opening; the seats above follow its angle.
  if(!parked)motion.forEach(f=>f(q));
 }
 function attach(panel,s,index,book,j){
  const holder=holders[j],bed=panel.querySelector('.bent-paper')||document.querySelector('.cover-pastedown');
  panel.append(holder);
  window.PorcelainGarden.wash(bed,id);
  let previous=-1;
  function fold(amount,angle=3.2,turning=false){
   halfAngle=angle;p[j]=clamp(amount);stop=turning?turnPrintAt:printAt;
   const raised=p[j]>stop?1:0;
   if(raised!==previous){
    // Only the raised insert moves. The water, paving and foliage stay
    // painted on the page even at zero lift and during reverse scrubs.
    if(!j){if(raised)refresh();else cancel.forEach(f=>f());}
    bed.style.setProperty('--impression',1-raised);
    holder.style.visibility=raised?'visible':'hidden';previous=raised;
   }
   const hidden=p[j]===0,inert=p[j]<.999;
   if(holder.hidden!==hidden)holder.hidden=hidden;
   if(holder.inert!==inert)holder.inert=inert;
   // A frame updates the left bank first, then the right. Scrubbing backwards
   // follows the same samples; no out-of-band animation drives a travelling leaf.
   if(p[0]===p[1])render();
  }
  return {fold,detach(){tools.forEach(g=>g.detach());fold(0);},endVisit:j?undefined:rest};
 }
 const kit={id,holders,orient,root,score,ground,shade,shelf,lamina,move,anim,drag,key,reset,render,say,at,set,range,clip,ellipse,cancel:f=>cancel.push(f),refresh:f=>{refresh=f;}};
 window.PorcelainGarden.install(kit);
 ({intro:window.PorcelainVillage,process,hall,...window.PorcelainCraft})[id](kit);
 orient();kit.surround();
 const spread={attach,refresh:()=>refresh()};cache.set(id,spread);return spread;
}
// The bellows and the concertina share one displacement. Either grip may
// drive the linkage, including when a drag reverses midway through a fold.
function process(k){
 const {score,ground,shade,move,key,drag,say,shelf,lamina}=k;
 const tile=window.PorcelainVillage.tiles;
 score(186,267,563,197,photo('ridge',0,0,563,197),'hills',{angle:70});
 k.orient(450,341,-15,11,0);
 score(311,289,278,261,T.chimney(),'chimney',{angle:90});
 const fire=score(317,309,266,213,path('M0 213V118a133 114 0 1 1 266 0V213Z','#55261c',gold,3)+circle(133,138,112,'url(#glow)')+times(14,j=>{
  const f=26+(j*29)%50;return path(`M${j*16+11} 211q-7 -17 5 -${f}q1 12 9 18q10 12 1 ${f-18}Z`,j%2?'#da632d':'#fa9c3c');}),'fire',{angle:88});
 const flames=lamina(fire,66,147,times(7,j=>group(`translate(${62+21*j} 138) scale(${(j%3+6)/8})`,
  path('M0 0Q-24 -22 -6 -59L0 -44Q11 -66 4 -92Q33 -59 15 -6Z','#ee6d26','#fca83a',1.4)+
  path('M0 0Q-10 -18 3 -46Q16 -24 11 -1Z','#ffdc61'))),'kiln-flame');
 const ember=ground(351,339,198,92,ellipse(99,43,96,42,'url(#glow)'),'fire-pool');
 const glow=lamina(fire,0,213,circle(133,135,120,'url(#glow)'),'fire-glow');

 // The blanks, firing chamber and samples sit on one slotted kiln bench.
 for(const [j,x] of [182,638].entries()){
  const w=j?137:92;k.orient(x+w/2,336,j?17:-16);
  const brick=rect(0,0,w,96,'#955235','#613c2b')+times(6,r=>times(5,b=>rect(b*32-r%2*16,16*r,31,15,(b+r)%3?'#ac6441':'#9f5735','#cd9568')));
  const side=score(x,289,w,144,clip(0,w,144,pos(0,48,brick)+rect(4,50,w-8,88,'#563424','#ebbe87')+times(5,j=>rect(9+j*26,42,6,102,'#89452c',gold))),'drying-rack',{angle:90});
  k.returns(side,36,96,clip(0,36,96,brick),48);
  const roof=stock(side.first,-9,18,w+18,62,tile(w+18,62,16),'roof-pleat');
  move(q=>set(roof,`translateZ(1px) rotateX(${52*q.free}deg)`));
  const stool=shelf(x-7,309,w+14,58,32,fixed(w+14,58,'#c68753'),fixed(w+14,32,'#7e412b')+text((w+14)/2,23,18,j?'出窑':'素坯',cream),'kiln-stool');
  k.returns(stool.front,58,32,fixed(58,32,'#815030'));
  const jar=score(x+(w-83)/2,346,83,144,photo(j?'plum':'plumBlank',0,0,83,125)+rect(1,125,81,19,cedarTone,gold),'firing-test',{angle:90});
  move(q=>set(jar.first,at(0,0,1+31*range(q.t,.08,.62))+` rotateX(${-90*range(q.t,.24,.76)}deg)`));
 }
 k.orient(450,341,-15,11,0);
 const carriage=score(453,357,76,116,photo('plum',6,1,64,98)+rect(0,98,76,18,'#924127',gold),'fired-pot',{slide:-41,angle:88});
 k.returns(carriage,20,18,rect(0,0,20,18,cedarTone,gold),98);
 const door=score(287,382,326,222,T.kiln(),'fin-kiln',{angle:90,pack:4.8});
 for(const [j,{n,width}] of door.parts.entries()){
  const cheek=stock(n,j?width-74:0,150,74,72,rect(0,0,74,72,'#733925')+times(6,r=>rect(0,12*r,74,12,'#854028','#b67551')),'kiln-side');
  cheek.style.transformOrigin=j?'100% 0':'0 0';move(q=>set(cheek,`translateZ(-1px) rotateY(${(j?-1:1)*90*q.free}deg)`));
 }
 k.vault(door,163,164,161,156,75,18);
 const tablet=lamina(door,12,36,rect(123,0,80,34,deep,gold,3)+rect(127,4,72,26,'none','#916f47')+text(163,25,20,'窑 火',cream),'kiln-brand');
 move(q=>tablet.forEach(n=>set(n,at(0,0,1.8+9*q.free))));
 const slats=Array.from({length:6},(_,i)=>stock(door.first,91,46,144,23,T.shutter(i),'kiln-slat'));
 const grip=stock(door.first,89,46,148,43,T.handle(),'kiln-handle');
 const shutter=key(door.parts[1].n,-75,41,150,177,'lift-door','向上推铜环收起窑门，向下拉合拢');
 // A short slotted tongue travels with the kiln carriage. The near end
 // disappears under the brick arch instead of running across the whole leaf.
 const rope=ground(407,352,86,46,rect(6,1,74,44,'#7a5034',gold)+rect(15,1,56,41,'#b98755')+pin(43,32,6),'kiln-rope');
 k.orient(107,220,-1);
 const pocket=stock(k.root(0),2,36,450,600,'','bellows');pocket.style.transform='scaleX(.81)';
 ground(48,136,105,79,group('scale(.81 1)',fixed(130,43,'#efdbb4')+text(65,28,19,'制瓷六折',deep,'middle',700)+pos(0,43,A.tag(130,'向下拉 ↓'))),'bellows-backing');
 const rows=Array.from({length:6},(_,j)=>stock(pocket,56,0,130,43,A.stepPlate(j),'process-step'));
 const cover=stock(rows[5],0,0,130,43,fixed(130,43,'#efdbb4')+text(65,28,19,'制瓷六折',deep,'middle',700),'concertina-cover');
 const tab=key(pocket,56,0,130,35,'process-tab','下拉纸签展开六道工序，同时开启窑门',A.tag(130,'向下拉 ↓'));
 ground(47,135,106,84,fixed(106,84,'#7b3627')+rect(4,5,98,73,'#b57642','#e8c694'));
 let amount=0,changed=false,drivers=[];
 // A detent emits one cue, not a stream of messages at pointer frequency.
 const drive=(v,source)=>{
  if((v>.57)!==(amount>.57))tab.dataset.kiln=v>.57?'hot':'cool';
  amount=v;drivers[1-source]?.sync(v);say(v>.63?'开窑了！拉回铜环，工序纸签也会折好。':starts[1]);};
 move(q=>{
  const t=q.free*amount,bend=1.509*t;let y=0,z=1.6;
  for(const [j,n] of slats.entries()){
   const a=(j%2?-1:1)*bend;set(n,at(0,y,z)+` rotateX(${a}rad)`);y+=23*Math.cos(a);z+=23*Math.sin(a);
  }
  set(grip,at(0,y,z+.6)+` rotateX(${142*range(t,.66,1)}deg)`);
  flames.forEach(n=>{n.style.opacity=range(t,.2,.74);set(n,at(0,0,1.2)+` scaleY(${.32+.68*t})`);});
  glow.forEach(n=>n.style.opacity=.32+.64*t);
  ember.forEach(({n})=>n.style.opacity=.09+.4*t);
  set(carriage.first,at(-41,14*t,1)+` rotateX(${-88*range(q.t,.13,.77)}deg)`);
  rope.forEach(({n})=>set(n,at(0,12*t,.6)));
  const a=(90-82*t)*rad,roll=Math.pow(1-t,4)*Math.PI/2;
  cover.style.opacity=String(1-range(t,.15,.52));y=143;z=3;
  rows.forEach((n,j)=>{const r=roll+(j%2?-a:a);set(n,at(0,y,z)+` rotateX(${r}rad)`);y+=43*Math.cos(r);z+=43*Math.sin(r)+.26;});
  set(tab,at(0,y+1,z));
  if(changed!==(t>.6)){changed=t>.6;art(tab,130,35,A.tag(130,changed?'收起 ↑':'向下拉 ↓'));}
 });
 drivers=[drag(tab,'y',.34,v=>drive(v,0)),drag(shutter,'up',.30,v=>drive(v,1))];
}
const cedarTone='#79412a';
function hall(k){
 const {ground,score,shade,lamina,drag,key,anim,say,move,shelf,reset}=k;
 const tile=window.PorcelainVillage.tiles;

 const lights=[],taps=[],stands=[],sockets=[],pools=[];
 let chosen=1,weights=[0,1,0],from=weights,openness=0;
 const shadeAnim=anim(v=>{weights=from.map((f,j)=>f+(Number(chosen===j)-f)*v);});
 const names=['康熙 · 花鸟纹瓶','乾隆 · 海水红龙纹瓶','康熙 · 花觚'];
 const mark=()=>taps.forEach((n,j)=>n.setAttribute('aria-pressed',String(j===chosen)));
 // The rear wall, floor and ceiling share the width of the door reveal.
 k.orient(450,357,0,10.7,0);
 score(312,247,276,213,rect(0,0,276,213,'#142738',gold)+rect(8,7,260,199,'url(#tiles)'),'gallery-back',{angle:90});
 ground(313,248,274,109,rect(0,0,274,109,'#422b21')+path('M69 0H205L248 109H26Z','#894837',gold),'gallery-runner');
 // A return slope shares the forward ridge with the eave. Its run ends
 // exactly on the rear wall; the two triangular cheeks stow underneath.
 function roofBack(face,width,trim,top,run,drop){
  const slant=Math.atan2(run,drop),length=Math.hypot(run,drop),span=width-2*trim;
  const back=lamina(face,top,length+3,pos(trim,0,tile(span,length+3,0,'vault')),'hall-lid');
  move(q=>back.forEach(n=>set(n,`translateZ(-.35px) rotateX(${-slant*range(q.t,.77,1)}rad)`)));
  const gable=path(`M0 0L${run} ${drop}V${drop+4}H0Z`,'#213e50',gold,1.4)+
   path(`M3 7L${run-7} ${drop}H3Z`,'#183243','#937443',1.4)+
   times(4,i=>{const r=(i+1)/6;return rect(r*run,5+r*drop,2.6,(1-r)*drop-4,'#987443');});
  [face.parts[0],face.parts.at(-1)].forEach(({n,width:w},j)=>{
   const end=stock(n,j?w-trim-run:trim,top,run,drop+4,j?group(`translate(${run} 0) scale(-1 1)`,gable):gable,'hall-gable');
   end.style.transformOrigin=j?'100% 0':'0 0';
   move(q=>set(end,`translateZ(-.48px) rotateY(${(j?-1:1)*90*range(q.t,.69,.94)}deg)`));
  });
 }
 const cased=(j,x,y,main)=>{
  if(!main)k.orient(j?705:195,336,j?17:-17);else k.orient(450,357,0,10.7,0);
  const w=main?176:143,h=main?180:164;
  const shell=score(x,y,w,h,path(`M0 ${h}V51Q${w/2} -43 ${w} 51V${h}Z`,'#18384a',gold,2)+rect(7,59,w-14,h-65,'#1e3440','#9e7746')+rect((w-30)/2,35,30,7,'#edcb89',cream)+pair(w,rect(0,44,9,h-44,'#285065',gold)),'gallery-arch',{angle:90,slide:main?-90:0});
  if(!main)k.returns(shell,48,120,rect(0,0,48,120,'#1e3440',gold)+rect(0,0,48,65,'url(#soffit)'),44);
  const cx=main?450:x+w*.5;
  // Seat each exhibit just inside the doorway/arcade. Keep the original
  // photograph's aspect ratio and provide headroom for the full lift.
  const front=main?339:332,top=h-46;
  const pool=ground(cx-64,front-35,128,69,ellipse(64,34,64,34,'url(#glow)'),'spot-pool');
  pools.push(pool);
  const beam=stock(shell.first,0,39,w,h-39,path(`M${w/2-10} 0h20L${w} ${h-46}H0Z`,'url(#beam)'),'spot-beam');lights.push(beam);
  const ih=[88,100,90][j],iw=ih*[271,255,176][j]/410;
  const plinth=pos((w-100)/2,0,T.plinth(top));
  const stand=score(x,front,w,h,photo(['plum','wave','flower'][j],(w-iw)/2,top-ih+3,iw,ih)+plinth,'fin-display'+j,{angle:90,slide:main?-90:0});
  // The fixed lower sleeve covers the travel of the raised exhibit stand.
  sockets.push(stock(stand.first,(w-92)/2,h-20,92,20,foot(92,20),'case-socket'));
  stands.push(stand.first);const tap=key(stand.first,(w-108)/2,top-ih,108,ih+23,'display-key','点亮展品：'+names[j]);taps.push(tap);
  tap.onclick=()=>{chosen=j;mark();from=weights.slice();say(names[j]+'。点另一件展品，灯光会跟着走。');shadeAnim.run(0,1,460);};
 };
 cased(0,126,283,false);cased(1,452,263,true);cased(2,631,283,false);mark();
 for(let j=0;j<2;j++){
  const x=j?607:98;k.orient(j?705:195,336,j?17:-17);
  // Back and side returns close the gaps between the arcade and its case.
  const alcove=rect(0,0,195,182,'#1e3440','#997340')+rect(0,0,195,96,'url(#soffit)')+
   pair(195,rect(7,14,14,168,'#295163','#a08050')+rect(10,20,8,150,'url(#tiles)'));
  score(x,274,195,182,alcove,'case-lining',{angle:90});
  const col=score(x,336,195,206,pair(195,rect(3,13,18,193,deep,gold)+rect(8,32,7,164,'url(#tiles)',gold)+rect(1,191,24,15,blue,gold))+rect(0,0,195,24,cedarTone,gold)+rect(0,177,195,29,deep,gold)+scroll(98,194,.6,gold),'arcade',{angle:90});
  const plaster=rect(0,0,60,185,'#174057',gold)+rect(4,8,52,160,'#183341','#b5925c')+times(6,i=>rect(9+i*8,9,2,158,'#516764'));
  k.returns(col,60,185,plaster,21);
  roofBack(col,195,9,-10,62,34);
  const lamp=stock(col.first,31,21,134,43,rect(0,0,134,43,'url(#soffit)'),'lintel-shade');
  move(q=>set(lamp,at(0,0,-.8-41*q.free)));
  const cap=stock(col.first,-5,-10,205,46,tile(205,46,21),'roof-pleat');
  move(q=>set(cap,`translateZ(1px) rotateX(${61*q.free}deg)`));
 }
 // The door leaves fold outwards. A third transparent opening is not placed
 // over the cases: once open the middle exhibit is independently selectable.
 k.orient(450,357,0,10.7,0);
 const gate=score(277,357,346,260,A.hall(),'museum-gate',{angle:90,pack:7});
 const crown=score(249,357,402,292,'','gate-crown',{angle:90,noShadow:true});
 const roof=lamina(crown,2,37,tile(402,37,47),'roof-pleat');
 roofBack(crown,402,47,2,110,77);
 lamina(crown,2,74,rect(47,0,308,72,'#1b3743',gold)+rect(51,6,300,62,'url(#tiles)','#cda762')+rect(45,31,312,6,'#8c6032',gold),'gate-beam');
 gate.parts.forEach(({n,width},j)=>{
  const wall=stock(n,j?width-89:0,60,89,191,fixed(89,191,'#1c4052'),'gate-wall');
  wall.style.transformOrigin=j?'100% 0':'0 0';
  const wing=stock(n,j?0:62,62,111,181,A.door(j),'blue-wing wing-'+j);
  wing.style.transformOrigin=j?'100% 0':'0 0';
  const close=key(wing,0,0,111,181,'door-return',j?'合上右扇青花门':'合上左扇青花门');
  close.onclick=()=>push.click();
  move(q=>{
   const v=q.free*openness;close.hidden=v<.94;
   set(wall,`translateZ(-.6px) rotateY(${(j?-1:1)*90*q.free}deg)`);
   set(wing,`translateZ(1.3px) rotateY(${(j?1:-1)*67*v}deg)`);
  });
 });
 const push=key(gate.first,61,60,224,186,'door-touch','推开或合上青花双扉');
 // A separate rail on the lintel keeps the closing gesture within reach.
 const knob=key(gate.first,110,5,126,47,'door-knob','合上或推开展馆大门');knob.onclick=()=>push.click();
 drag(push,'doors',.32,v=>{if((v>.84)!==(openness>.84))push.dataset.gate=v>.84?'inside':'outside';openness=v;say(v>.64?'展托升起来了。点藏品换灯，点门楣合门。':starts[2]);});
 for(let n=0;n<3;n++){const w=234+n*24,h=15-n*5;
  shelf(450-w/2,357+n*17,w,17,h,rect(0,0,w,17,'#d5c7ac','#a6997f')+rect(w/2-57,0,114,17,'#953c2b',gold),rect(0,0,w,h,'#998970','#dcc6a2')+rect(w/2-57,0,114,h,'#723426',gold),'gallery-step');
 }
 move(q=>{
  const v=openness*q.free;
  roof.forEach(n=>set(n,`translateZ(1.5px) rotateX(${64*q.free}deg)`));
  taps[1].hidden=v<.93;push.style.pointerEvents=v>.93?'none':'';
  for(let j=0;j<3;j++){
   // The light travels left to right with the actual throw of the hinge.
   const passing=range(v,.10+j*.18,.39+j*.18)*(1-range(v,.68,1));
   const f=Math.min(1,weights[j]*(.35+.65*v)+passing*.92);
   lights[j].style.opacity=.12+f*.85;
   pools[j].forEach(({n})=>n.style.opacity=q.free*(.08+f*.72));
   const stand=stands[j],lift=(f*6+v*2)*q.free;
   set(stand,at(j===1?-90:0,0,1)+` rotateX(${-90*range(q.t,.13,.77)}deg) translateY(${-lift}px)`);
   set(sockets[j],at(0,lift,-.46));
   stand.style.setProperty('--shade',String(.25*(1-f)*q.free));
  }
 });
 reset.push(()=>{chosen=1;weights=[0,1,0];mark();});
}
// The special edition retains its photograph, actual Z-crease, red pocket and
// reading camera. The full-width time ribbon is driven by that same Z-crease.
const ribbonWidth=111;
function ribbon(j){
 // Leave the central 100 units clear: the two halves of the raised seal cover the fold.
 const word=['1927','建 军','','','一百周年','2027'][j];
 const ears=group(j===2?'translate(6 21)':'translate(105 21) scale(-1 1)',
  path('M2 4 Q16 22 53 28','none',gold,1.7)+path('M10 13Q0 11 0 0Q10 2 10 13Z','#f6d595')+
  times(5,i=>group(`translate(${11+i*8} ${13+4*i-.33*i*i}) rotate(${33-6*i})`,
   path('M0 0 Q-8 -4 -9 -11 Q0 -9 0 0 M0 1 Q-9 -2 -13 4 Q-5 8 0 1','#edc17b'))));
 const bg=['#883128','#a74632','#7c2c26','#852f28','#a74632','#883128'][j];
 return rect(0,0,111,72,bg)+rect(0,2,111,2,'#d6ab71')+rect(0,66,111,2,'#edca8d')+
  rect(0,0,111,72,'url(#weft)')+path('M1 3V68','none','#5d281f',1.5)+path('M3 5V65','none','#f2be7466',1.4)+
  (word?text(55.5,44,j===4?22:24,word,'#ffe6b5','middle',700)+path('M38.5 54h34','none',gold,1.3):ears);
}
function timelinePrint(right){
 const traces=pos(right?-450:0,0,path('M167 99v69Q168 246 282 246H583Q643 246 647 318V327','none','#ac4736',6)+path('M167 99v69Q168 246 282 246H583Q643 246 647 318V327','none','#e2bd81',1.4));
 return traces+(right?text(148,128,17,'建军百年特展 · 预告','#8b3429'):'');
}
const ribbonBanks=[];let ribbonState=[0,0];
function medalType(){
 return text(65,46,17,'建 军',cream,'middle',700)+text(65,79,36,'100','#ffe9b4','middle',700)+text(65,99,15,'周 年',cream,'middle',700);
}
function medal(){
 const rings=times(22,j=>group(`rotate(${j*360/22} 65 66)`,path('M61 18L65 2L69 18Z','#edc77b','#a34a2f',.7)));
 return rect(41,112,48,37,'#a64131',gold)+circle(65,66,61,'#832e23',gold)+rings+circle(65,66,50,'#f9ddb2',gold)+circle(65,66,46,'#902c1e','#b5853f')+
  medalType()+rect(15,143,100,11,'#852c20',gold);
}
// The little commemorative vase and cut plum bough sit behind the mouth
// of the invitation, on the same throw as the photograph and rosette.
function keepsake(panel){
 const pocket=stock(panel,279,125,144,13,'','spring-vase');
 const branch=stock(pocket,49,-115,98,120,photo('plumRed',0,0,98,120),'spring-branch');
 const fan=stock(pocket,16,-96,62,102,photo('plumPearl',0,0,62,102),'spring-branch');
 const base=stock(pocket,15,-19,98,25,rect(0,0,98,25,'#783026',gold)+rect(6,4,86,17,'url(#weft)','#da9c57')+scroll(49,16,.46,'#e6bf76'),'anniversary-foot');
 const board=stock(base,0,-27,98,27,rect(0,0,98,27,'#b87545',gold)+ellipse(49,12,32,9,'#70402a'),'anniversary-seat');
 board.style.transformOrigin='50% 100%';
 const face=stock(pocket,27,-120,73,110,photo('wave',1,0,71,110),'anniversary-pot');
 const shade=stock(pocket,0,-15,143,40,'','cut-shade');
 const tabs=[branch,fan,base,face];tabs.forEach(n=>n.style.transformOrigin='50% 100%');
 return (tilt,v)=>{
  if(pocket.hidden!==(tilt===0))pocket.hidden=tilt===0;
  const a=(52*tilt+38*v)*rad,arm=25*Math.sin(a);
  set(pocket,`translateZ(1.3px) rotateZ(${8*tilt}deg)`);
  set(base,`rotateX(${-a}rad)`);set(board,`rotateX(${a}rad)`);
  // A parallelogram carries the pot; the bottom of the pot stays centred
  // on the hinged top even when the reader holds the photograph half open.
  set(face,at(0,3-25*Math.cos(a)+22*(1-tilt),arm+1)+` rotateX(${-(47*tilt+41*v)}deg)`);
  set(branch,at(0,-22*tilt,.4)+` rotateZ(${-24*v}deg) rotateX(${-(65*tilt+17*v)}deg)`);
  set(fan,at(0,-21*tilt,.58)+` rotateZ(${32*v}deg) rotateX(${-(70*tilt+15*v)}deg)`);
  shade.style.opacity=tilt*.8;
 };
}
function timeline(panel,j){
 const bed=panel.querySelector('.bent-paper');window.PorcelainGarden.wash(bed,'centenary');
 const mount=stock(panel,0,0,450,600,'','time-ribbon');
 const wings=Array.from({length:3},(_,l)=>{
  const n=stock(mount,j?0:450,426,111,72,ribbon(j?3+l:2-l),'time-pleat');
  n.style.transformOrigin='0 100%';return n;
 });
 const disk=stock(mount,j?0:385,358,65,154,clip(j?65:0,65,154,medal()),'century-medal');
 disk.style.transformOrigin=j?'0 100%':'100% 100%';
 // A single operable rosette across the seam, not a pair of half-buttons.
 if(!j)stock(disk,5,5,120,120,'','medal-key','建军一百周年，展开或合上百年长卷与旧址纸景');
 const tie=stock(mount,j?0:397,417,53,95,fixed(53,95,'#a64d39'),'medal-tie');
 const rosette=stock(disk,0,0,65,129,clip(j?65:0,65,129,circle(65,66,52,'#f0c079','#5c251f')+circle(65,66,49,'#942c1b','#efd39b')+
  circle(65,66,45,'none','#c88742')+medalType()),'rosette');
 const leg=stock(mount,j?0:412,511,38,35,
  group(j?'':'translate(38 0) scale(-1 1)',path('M0 1H38L7 34H0Z','#86372a',gold)+path('M0 2L7 31L8 2Z','#b87445')),'medal-fold');
 const lift=j?keepsake(panel):null;
 mount.style.transformOrigin=leg.style.transformOrigin=j?'0 0':'100% 0';
 tie.style.transformOrigin=j?'0 100%':'100% 100%';set(tie,'scale(.67)');
 ribbonBanks[j]={bed,mount,wings,disk,rosette,leg,lift};spreadRibbon(...ribbonState);
}
function spreadRibbon(amount,page,halfAngle=3.2){
 ribbonState=[amount,page,halfAngle];
 const tilt=range(page,0,.74),v=amount*tilt,angle=(6*tilt+10*v)*rad,pitch=(35*tilt+32*v)*rad;
 const length=ribbonWidth*Math.cos(angle),depth=ribbonWidth*Math.sin(angle);
 for(const [j,bank] of ribbonBanks.entries())if(bank){
  // The ribbon is driven by the left insert. Its right half stays printed
  // on the stationary bank when the photographic leaf lifts away.
  if(bank.mount.hidden!==(page===0)){
   bank.mount.hidden=page===0;bank.bed.style.setProperty('--impression',page===0?1:0);
  }
  const a=(j?1:-1)*halfAngle;
  set(bank.mount,`rotateY(${a}deg) `+at(0,0,3+33*tilt)+` rotateY(${-a*(1-tilt)}deg)`);
  const spring=range(v,0,.86);
  bank.lift?.(tilt,spring);
  // A short return under the rosette props the front edge against the gutter.
  set(bank.leg,`rotateX(${-77*tilt}deg) scaleX(.67)`);
  set(bank.rosette,at(0,0,.4+4*tilt+7*spring));
  set(bank.disk,at(0,0,1)+` rotateX(${-(43*tilt+30*spring)}deg) scale(.67)`);
  // Every pleat has the same vertical axis, including while it is rising.
  // These small folds stay in the fore-edge strip, in front of both inserts.
  bank.wings.forEach((n,l)=>{
   const x=j?l*length:-(l+1)*length,d=(j?l:l+1)%2*depth;
   const bend=(j?1:-1)*(l%2?-1:1)*angle;
   set(n,at(x,-d*Math.sin(pitch),-d*Math.cos(pitch))+` rotateX(${-pitch}rad) rotateY(${bend}rad) scaleY(.72)`);
  });
 }
}
// Each cache entry owns both wings, including the single reversible drive.
window.PorcelainSpreads={turnPrintAt,printAt,mount:(panel,s,i,book,j)=>build(s.id).attach(panel,s,i,book,j),refresh(){cache.get('glossary')?.refresh();},timelinePrint,timeline,spreadRibbon};
})();
