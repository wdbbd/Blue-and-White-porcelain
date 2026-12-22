/* A single reader-made piece passes through the last three paper inserts.
   A visit changes the hinges, never the clay, the rubbed ink or the repair. */
(()=>{
'use strict';
const A=window.FolioArt,F=window.PorcelainFolio,T=window.PorcelainTheatres;
const {path,rect,text,photo,group,circle,times,scroll,lotus,blue,cream,deep,red,gold}=A;
const {pos,pair,pin,layer}=T,{stock,clamp,tween}=F;
const limit=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const colour='#174653',brass='#efc986',umber='#703821';
const plate=(w,h,c)=>rect(.5,.5,w-1,h-1,c,gold,2)+rect(4,4,w-8,h-8,'url(#weft)','#c8a267',1.5);
function canvas(w,h,parent,cls){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 if(parent){c.className='craft-ink '+cls;c.ariaHidden='true';parent.append(c);}
 return c;
}
// Project four real corners only on pickup. Invert the plane, including its
// perspective term, so the nib stays on the print even at an oblique angle.
function ruler(plane){
 const points=[[0,0],[1,0],[0,1],[1,1]].map(([x,y])=>{
  const n=document.createElement('i');n.style.cssText=`position:absolute;pointer-events:none;left:${x*100}%;top:${y*100}%;width:0;height:0`;
  n.ariaHidden='true';plane.append(n);return n;
 });
 return ()=>{
  const [a,b,c,d]=points.map(n=>n.getBoundingClientRect()),w=plane.offsetWidth,h=plane.offsetHeight;
  const x1=b.x-d.x,y1=b.y-d.y,x2=c.x-d.x,y2=c.y-d.y;
  const sx=a.x-b.x-c.x+d.x,sy=a.y-b.y-c.y+d.y,det=x1*y2-x2*y1;
  if(Math.abs(det)<1)return;
  const g=(sx*y2-sy*x2)/det,k=(sy*x1-sx*y1)/det;
  return e=>{
   const x=e.clientX,y=e.clientY,dx=x-a.x,dy=y-a.y;
   const u=b.x-a.x+g*(b.x-x),v=b.y-a.y+g*(b.y-y),s=c.x-a.x+k*(c.x-x),t=c.y-a.y+k*(c.y-y);
   const z=u*t-v*s;return {x:w*(dx*t-dy*s)/z,y:h*(dy*u-dx*v)/z};
  };
 };
}
// A stationary click never substitutes for the gesture. One pointer owns a
// tool until release; a cancelled drag cannot be handed off to the page curl.
function gesture(k,key,measure,ops){
 let held;
 key.onpointerdown=e=>{
  if(held||e.button||!e.isPrimary||key.closest('[inert]'))return;
  const project=measure();if(!project)return;
  const p=project(e),data=ops.start(p);if(!data)return;
  held={id:e.pointerId,x:e.clientX,y:e.clientY,p,project,data,moved:false};
  key.setPointerCapture(e.pointerId);
 };
 function follow(e){
  if(!held||held.id!==e.pointerId)return;
  if(!held.moved&&Math.hypot(e.clientX-held.x,e.clientY-held.y)<3)return;
  held.moved=true;key.dataset.dragging='';ops.move(held.data,held.project(e),held.p);
 }
 function finish(cancel){
  if(!held)return;const {id,data,moved}=held;held=null;
  if(key.hasPointerCapture(id))key.releasePointerCapture(id);
  delete key.dataset.dragging;ops.end(data,cancel,moved);
 }
 key.onpointermove=follow;
 key.onpointerup=e=>{if(e.pointerId===held?.id){follow(e);finish(false);}};
 key.onpointercancel=key.onlostpointercapture=e=>{if(e.pointerId===held?.id)finish(true);};
 key.onkeydown=e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!ops.keys.includes(e.key))return;
  e.preventDefault();e.stopPropagation();if(!held)ops.keyboard(e.key);
 };
 k.cancel(()=>finish(true));
}
const vessel=canvas(382,410),ink=vessel.getContext('2d');
const model={type:0,tone:0,print:null,edition:0};
const pattern=(j,c)=>{
 const w=[166,166,136][j],ink=photo(['plum','cloud','wave'][j],(180-w)/2,0,w,257);
 if(!c)return ink;
 const hue=c===1?'1.14 0 -.14 0 0   -.32 .48 .84 0 0   0 .34 .66 0 0':
  '.76 0 .24 0 .05   .02 .56 .42 0 .065   .05 0 .93 0 .085';
 return `<defs><filter id="cobalt" color-interpolation-filters="sRGB"><feColorMatrix values="${hue}  0 0 0 1 0"/></filter></defs><g filter="url(#cobalt)">${ink}</g>`;
};
// Decode the chosen workshop plate once, not on every frame of a repair.
let clay,clayKey;
function loadClay(){
 const key=model.type+':'+model.tone;
 if(key!==clayKey){
  clayKey=key;clay=new Image();
  clay.src='data:image/svg+xml,'+encodeURIComponent(A.svg(360,514,group('scale(2)',pattern(model.type,model.tone))));
 }
 return clay;
}
function paintVessel(){
 ink.clearRect(0,0,382,410);
 ink.drawImage(clay,47,0,288,410);
 if(model.print){
  // Centre the medallion on the belly of the chosen silhouette, not the neck.
  const y=[190,266,155][model.type],r=[85,76,64][model.type];
  ink.save();ink.beginPath();ink.arc(191,y,r,0,Math.PI*2);ink.clip();
  ink.drawImage(model.print.image,191-r,y-r,2*r,2*r);
  const sheen=ink.createLinearGradient(191-r,0,191+r,0);
  sheen.addColorStop(0,'#12386752');sheen.addColorStop(.32,'#fffdf234');sheen.addColorStop(.6,'#fffffa00');sheen.addColorStop(1,'#12386766');
  ink.fillStyle=sheen;ink.fillRect(0,0,382,410);ink.lineWidth=10;ink.strokeStyle='#143963';ink.stroke();ink.lineWidth=5;ink.strokeStyle='#f7e7be';ink.stroke();ink.restore();
 }
}
// One pot on the central carriage. A new profile is exposed edge-on;
// changing the pigment recolours that same, continuous curved print.
function studio(k){
 const {score,key,move,say,anim,set,at,range,clip}=k;
 k.pigments=[{name:'靛青',colour:'#173e86'},{name:'青碧',colour:'#008478'},{name:'浅青',colour:'#759fbe'}];
 let type=model.type,tone=model.tone,turn=0;
 const screen=(j,w,h)=>plate(w,h,'#3d5754')+rect(5,6,w-10,h-12,'#f5e6c2',gold)+
   clip(j*w,w,h,pos(0,46,photo('ridge',0,0,6*w,124)))+rect(8,11,w-16,h-23,'none',gold)+
   path(`M2 7H${w-2}M2 ${h-7}H${w-2}`,'none','#cc9b62',2)+lotus(w/2,39,.65,'#477064','#ede6ce');
 for(let j=0;j<6;j++){
  const w=111,h=188,off=j-3;
  k.orient(450,239,0,3.8,0,true);
  const wing=score(450+off*w,239,w,h,screen(j,w,h),'folding-screen',{angle:90});
  wing.first.style.transformOrigin='0 100%';
  move(q=>{
   // As the silhouette turns edge-on the screen opens wider behind it.
   const a=34*Math.PI/180*q.free*(1-.8*Math.abs(turn)),s=w*Math.sin(a),dx=off*w*(Math.cos(a)-1),y=j%2?s:0;
   set(wing.first,at(dx,y,.7)+` rotateZ(${j%2?-a:a}rad) rotateX(${-90*range(q.t,.13,.77)}deg)`);
  });
 }

 k.orient(450,359,-6,8.5,0);
 k.wheel();
 // The wheel carries three two-sided paper silhouettes. Change the cut
 // only when it is edge-on, and tint the print before wrapping its gores.
 const names=['梅瓶','玉壶春瓶','海水龙纹瓶'];
 const pot=score(453,362,180,257,'','fin-sample',{angle:83,slide:-93});
 const paper=pot.first,vessel=k.roundPot(paper);
 const rotate=key(paper,3,0,174,257,'pot-turn','轻点或横拨瓶身换器形');
 const wheel=key(k.root(1),332,321,236,85,'wheel-grip','左右拨动陶轮换器形');
 k.orient(450,448,0,7,0);
 const label=score(324,456,252,42,'','shape-label',{angle:67});
 const grip=key(label.first,0,0,252,42,'shape-grip','切换陶轮上的器形');
 const repaint=(paint=false)=>{
  if(type!==model.type||tone!==model.tone){
   model.type=type;model.tone=tone;model.edition++;
  }
  vessel.print(pattern(type,tone),paint);k.pickColour?.(tone);
  const caption=names[type]+' · '+k.pigments[tone].name;
  const plaque=plate(252,42,deep)+text(126,28,20,caption,cream)+path('M24 13L16 21L24 29M228 13L236 21L228 29','none',gold,2.8);
  label.parts.forEach(({n,dx,width})=>F.art(n,width,42,clip(dx,width,42,plaque)));
  rotate.setAttribute('aria-label','轻点或横拨换器形，当前为'+caption);
 };
 k.tint=j=>{
  tone=j;repaint(true);
  paper.dispatchEvent(new CustomEvent('qing-paint',{bubbles:true,detail:{index:j,ink:k.pigments[j].colour}}));
  say(names[type]+'换上了'+k.pigments[j].name+'。再拨一下陶轮，比较器形。');};
 const flip=anim(v=>{turn=v;});let busy=false,hand=null,queued=0;
 const settle=()=>{
  busy=false;
  if(queued){const direction=queued;queued=0;change(direction);}
  else rotate.removeAttribute('aria-busy');
 };
 function change(d){
  if(busy){queued=d;return;}
  busy=true;rotate.setAttribute('aria-busy','true');
  flip.run(turn,d,Math.max(55,205*Math.abs(d-turn)),()=>{
   type=(type+d+3)%3;repaint();say('这是'+names[type]+'。点右边的颜料碟给它换色。');
   flip.run(-d,0,255,settle);
  });
 }
 for(const n of [rotate,wheel,grip]){
  let moved=false;
  n.onpointerdown=e=>{
   if(e.button||!e.isPrimary||hand||n.closest('[inert]'))return;
   if(!busy)flip.stop();
   moved=false;hand={id:e.pointerId,x:e.clientX,len:Math.max(42,n.closest('.floor-panel').getBoundingClientRect().width*.24)};
   n.setPointerCapture(e.pointerId);
  };
  n.onpointermove=e=>{
   if(hand?.id!==e.pointerId)return;const dx=e.clientX-hand.x;
   if(!moved&&Math.abs(dx)<4)return;
   moved=true;if(busy)return;
   turn=Math.max(-.88,Math.min(.88,dx/hand.len));k.render();
  };
  n.onpointerup=n.onpointercancel=n.onlostpointercapture=e=>{
   if(hand?.id!==e.pointerId)return;
   // The final displacement can arrive with pointerup when frames coalesce.
   const dx=e.clientX-hand.x,d=dx/hand.len;hand=null;
   if(e.type==='pointerup'&&Math.abs(dx)>=4)moved=true;
   if(!moved)return;
   if(e.type==='pointerup'&&Math.abs(d)>.16)change(Math.sign(d));
   else if(!busy)flip.run(turn,0,170);
  };
  n.onclick=e=>{if(moved&&e.detail){moved=false;return;}change(n===grip&&e.detail&&e.clientX<n.getBoundingClientRect().left+n.getBoundingClientRect().width/2?-1:1);};
  n.onkeydown=e=>{if(e.shiftKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();e.stopPropagation();change(e.key==='ArrowRight'?1:-1);};
 }
 move(q=>{
  const swivel=turn*q.free;
  const axis=at(-93,0,1+29*range(q.t,.08,.62))+` rotateX(${-(83+7*Math.abs(swivel))*range(q.t,.22,.76)}deg)`;
  set(paper,axis+` rotateY(${swivel*90}deg)`);vessel.bend(q.free*(1-Math.abs(swivel)));
  set(wheel,at(0,0,32*range(q.t,.08,.62)));
 });
 // Park only the hinges for a page turn. Keep the chosen shape and pigment.
 k.cancel(()=>{
  vessel.dry();flip.stop();turn=queued=0;busy=false;hand=null;rotate.removeAttribute('aria-busy');
 });
 repaint();
}
// Each rubbing is a separate ink mask. It stays with its portion of the silk
// as the two rollers pass the four designs back and forth across the gutter.
function motifs(k){
 const {score,key,move,set,at,say}=k;
 const W=438,H=250,R=99,X=W/2,Y=H/2;
 let index=0,position=0,busy=false;
 k.orient(450,323,0,16,0);
 const fabric=score(451,318,W,H,rect(0,0,W,H,'#efe4c6'),'silk-scroll',{slide:-220,angle:86,lift:22}).first;
 const display=canvas(W*2,H*2,fabric,'silk-face'),view=display.getContext('2d');view.scale(2,2);
 const lath=plate(W,12,colour)+path(`M6 6H${W-6}`,'none',brass);
 for(const y of [0,H-12]){const n=stock(fabric,0,y,W,12,lath,'scroll-selvedge');set(n,at(0,0,.45));}
 const batons=[0,W].map((x,i)=>{
  const rod=stock(fabric,x-16,-15,32,H+30,'','silk-roller');
  const shaft=rect(0,0,32,H+30,'url(#bamboo)','#663c1f',5)+times(2,j=>pos(0,j*(H+3),
   rect(0,2,32,23,colour,'#52301f',4)+rect(0,7,32,3,brass)+rect(0,19,32,2,gold)+pin(16,14,3)));
  F.art(rod,32,H+30,'<defs><linearGradient id="bamboo"><stop stop-color="#783a22"/><stop offset=".22" stop-color="#c1864a"/><stop offset=".42" stop-color="#f1c98b"/><stop offset=".78" stop-color="#b36c39"/><stop offset="1" stop-color="#754328"/></linearGradient></defs>'+shaft);
  const returnTab=stock(rod,i?8:0,3,24,H+24,rect(0,0,24,H+24,umber,gold,3),'scroll-return');
  returnTab.style.transformOrigin=i?'100% 0':'0 0';
  const string=stock(rod,5,30,22,H-30,times(9,j=>path(`M0 ${j*24+6}q11 5 22 -2`,'none','#85401f77',1.7)),'roller-thread');
  move(q=>{set(rod,at(0,0,1+12*q.free));set(returnTab,`rotateY(${(i?-1:1)*83*q.free}deg)`);});
  return string;
 });
 k.shelf(194,295,512,56,22,plate(512,56,'#8a5631'),plate(512,22,colour)+scroll(256,16,.38,brass),'scroll-cradle');
 k.shade(182,300,542,68);
 const thread=path('M14 19H398','none',umber,8)+path('M14 18H398','none','#b8462c',5)+
  times(63,i=>path(`M${16+i*6} 16l3 4`,'none','#fcc273',1.7))+times(4,j=>pin(32+j*116,19,6));
 // The wide printed braid occupies its own flat layer: keep it intact even
 // when the renderer splits the 3D rail and its two cords across tiles.
 const rail=score(451,445,412,41,'','reel-guide',{angle:65,slide:-207});
 stock(rail.first,0,0,412,41,thread+pair(412,rect(1,6,15,33,umber,gold,4)+circle(9,19,8,colour,brass)+pin(9,19,4)),'fold-print reel-thread');
 // A braided line returns around the two upright end pins.
 for(const j of [0,1]){
  const line=stock(rail.first,j?401:5,-88,6,112,rect(0,0,6,112,'#a53e26',umber,2)+times(16,i=>path(`M0 ${4+i*7}l6 -3`,'none',brass,1.3)),'reel-cord');
  line.style.transformOrigin='50% 100%';
  move(q=>set(line,`rotateX(${69*q.free}deg) rotateZ(${(j?1:-1)*9*q.free}deg)`));
 }
 const tassel=stock(rail.first,4,-8,56,87,
  path('M23 43L18 83L28 78L38 83L33 43Z','#a23824',gold)+times(4,j=>path(`M${24+j*3} 47l${j*2-3} 29`,'none','#e17241',1.2))+
  circle(28,28,24,umber,gold)+circle(28,27,21,'#ad3c2a',brass)+circle(28,27,17,'none',gold)+
  path('M13 27H43M19 21L13 27L19 33M37 21L43 27L37 33','none',cream,2.4)+circle(28,27,3,brass),'silk-knot');
 tassel.style.transformOrigin='50% 28px';
 const carriage=key(rail.first,-12,-20,436,88,'reel-grip','横拉红绳选择纹样，左右键移卷。');
 carriage.setAttribute('role','slider');carriage.setAttribute('aria-valuemin','1');carriage.setAttribute('aria-valuemax','4');
 const palm=key(fabric,X-R-3,Y-R-3,2*R+6,2*R+6,'ink-rub','按住卷心来回擦拓，或用方向键移动拓包。');
 const dab=stock(fabric,0,0,58,58,circle(29,29,25,'#542e2670')+circle(28,26,23,'#a55a38',umber)+circle(28,24,20,red,brass)+
  times(8,j=>group(`rotate(${j*45} 28 24)`,path('M28 4V16','none','#f8c483',1.6)))+circle(28,24,10,umber,brass)+circle(28,23,6,red,brass),'rubbing-pad');
 dab.hidden=true;
 const samples=A.patterns.map(([era,name,meaning,cut],j)=>{
  const block=canvas(W*2,H*2),image=canvas(396,396),mask=canvas(396,396),revealed=canvas(396,396);
  const sample={block,image,mask,revealed,name,meaning,n:j,covered:new Set(),done:false};
  const paper=new Image(),piece=new Image();
  const inscription=(str,x,y,sz,c)=>Array.from(str,(char,i)=>text(x,y+i*(sz+5),sz,char,c,'middle',600)).join('');
  const brocade=rect(0,0,W,H,'#f7ebca')+rect(0,0,W,H,'url(#weft)')+
   pair(W,rect(12,0,22,H,'#446a68')+rect(16,0,14,H,'url(#weft)',gold)+times(9,r=>pos(23,r*28+12,lotus(0,8,.34,brass,'#547875')))+
    rect(38,16,60,H-32,'none','#cead75')+path('M42 36V21H58M42 214V229H58','none',gold,1.6))+
   layer(.2,photo('ridge',0,139,W,92))+circle(X,Y,R+12,'#b07b45','#704625')+circle(X,Y,R+9,deep,brass)+circle(X,Y,R+5,cream,gold)+circle(X,Y,R,'#efe9d6',gold)+
   inscription(name,68,104-(name.length-2)*15,25,deep)+rect(56,183,24,26,red,umber,2)+text(68,202,16,era,cream)+
   inscription(meaning.split(' · ')[1],370,98,20,colour)+scroll(370,54,.39,gold)+scroll(370,209,.36,gold);
  paper.src='data:image/svg+xml,'+encodeURIComponent(A.svg(W,H,brocade));
  piece.src='data:image/webp;base64,'+window.FolioCuts[cut];
  sample.ready=Promise.all([paper.decode(),piece.decode()]).then(()=>{
   const bg=block.getContext('2d');bg.drawImage(paper,0,0,W*2,H*2);
   image.getContext('2d').drawImage(piece,0,0,396,396);
   // A pale key line and a short proof stroke invite the first rubbing.
   bg.beginPath();bg.arc(X*2,Y*2,R*2,0,Math.PI*2);bg.clip();bg.globalAlpha=.32;
   bg.drawImage(image,2*(X-R),2*(Y-R));
   const m=mask.getContext('2d');m.scale(2,2);
   stroke(sample,51,134,104,73,false);transfer(sample);sample.loaded=true;
  });return sample;
 });
 function transfer(s){
  const c=s.revealed.getContext('2d');c.globalCompositeOperation='copy';c.drawImage(s.image,0,0);
  c.globalCompositeOperation='destination-in';c.drawImage(s.mask,0,0);
 }
 function stroke(s,x0,y0,x,y,count=true){
  const m=s.mask.getContext('2d'),steps=1+Math.floor(Math.hypot(x-x0,y-y0)/8);
  for(let i=0;i<=steps;i++){
   const u=x0+(x-x0)*i/steps,v=y0+(y-y0)*i/steps;
   const fade=m.createRadialGradient(u,v,14,u,v,30);fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000');
   m.fillStyle=fade;m.fillRect(u-30,v-30,60,60);
   if(count)for(let a=Math.floor(u/10)-2;a<=u/10+2;a++)for(let b=Math.floor(v/10)-2;b<=v/10+2;b++){
    if(Math.hypot(a*10-99,b*10-99)<96&&Math.hypot(a*10-u,b*10-v)<24)s.covered.add(a*32+b);
   }
  }
 }
 function draw(){
  view.clearRect(0,0,W,H);
  for(const s of samples){
   const x=Math.round((s.n-position)*W);if(Math.abs(x)>=W||!s.loaded)continue;
   view.drawImage(s.block,x,0,W,H);view.save();view.beginPath();view.arc(x+X,Y,R,0,Math.PI*2);view.clip();
   view.drawImage(s.done?s.image:s.revealed,x+X-R,Y-R,2*R,2*R);view.restore();
  }
  set(tassel,at(116*position,0,5));
  batons.forEach(n=>set(n,at(0,((position*5)%1)*-14,1)));
 }
 function select(n){
  index=n;const s=samples[index];carriage.setAttribute('aria-valuenow',index+1);carriage.setAttribute('aria-valuetext',s.name);
  palm.setAttribute('aria-label',s.name+'：按住卷心来回擦拓，或用方向键移动拓包。');
  unfurl(s);palm.dataset.done=String(s.done);palm.dataset.coverage=Math.round(100*clamp(s.covered.size/145));
  if(s.done)imprint(s);else say(s.name+'，在淡蓝的卷心来回擦，拓出花纹。');
 }
 const roll=tween(v=>{position=v;draw();});
 function settle(n){
  const dest=limit(n,0,3);busy=true;
  roll.run(position,dest,140+110*Math.abs(dest-position),()=>{busy=false;select(dest);});
 }
 gesture(k,carriage,ruler(rail.first),{
  start(){roll.stop();busy=true;dab.hidden=true;return {from:position};},
  move(d,p,a){position=limit(d.from+(p.x-a.x)/116,0,3);draw();},
  end(d,cancel,moved){if(cancel||!moved){position=index;busy=false;draw();}else settle(Math.round(position));},
  keys:['ArrowLeft','ArrowRight','Home','End'],keyboard(code){settle(code==='Home'?0:code==='End'?3:index+(code==='ArrowLeft'?-1:1));}
 });
 function imprint(s){
  if(model.print!==s){model.print=s;model.edition++;}
  say(s.name+'已拓好，翻到尾页拼瓷。');
 }
 const point=p=>({x:limit(p.x-X+R,0,198),y:limit(p.y-Y+R,0,198)});
 function rub(d,p){
  const s=samples[index];if(!s.loaded||s.done)return;
  stroke(s,d.last.x,d.last.y,p.x,p.y);d.last=p;transfer(s);
  set(dab,at(p.x+X-R-29,p.y+Y-R-29,6));dab.hidden=false;
  const progress=clamp(s.covered.size/145);palm.dataset.coverage=Math.round(progress*100);
  unfurl(s);
  if(progress===1){
   s.done=true;dab.hidden=true;palm.dataset.done='true';imprint(s);k.render();
  }else if(!d.prompted){say('顺着浅色的地方多擦几笔，让青花显出来。');d.prompted=true;}
  draw();
 }
 const keyboard={last:{x:R,y:R}};
 gesture(k,palm,ruler(fabric),{
  start(p){if(!busy)return {last:point(p)};},move(d,p){rub(d,point(p));},end(){dab.hidden=true;},
  keys:['ArrowUp','ArrowDown','ArrowRight','ArrowLeft'],keyboard(code){
   if(!busy)rub(keyboard,{x:limit(keyboard.last.x+(code==='ArrowLeft'?-30:code==='ArrowRight'?30:0),6,192),y:limit(keyboard.last.y+(code==='ArrowUp'?-30:code==='ArrowDown'?30:0),6,192)});
  }
 });
 palm.onblur=()=>{dab.hidden=true;};
 k.cancel(()=>{roll.stop();busy=false;position=index;dab.hidden=true;draw();});
 // The scored petals open in rings. A partial rubbing keeps its exact pose
 // when changing motifs, and reversing a page still folds the whole pond.
 let bloom=0;
 const flower=k.anim(v=>{bloom=v;});
 k.lotusPond(()=>bloom);
 function unfurl(s){
  const goal=clamp(s.covered.size/145);
  if(goal===1)flower.run(bloom,1,670);
  else {flower.stop();bloom=goal*.65;k.render();}
 }
 Promise.all(samples.map(s=>s.ready)).then(()=>{draw();select(index);});
}
// The mouth and foot are loose paper cuts. They share the same two scored
// fracture paths as the fixed belly, including after a change in profile.
function glossary(k){
 const {score,shade,shelf,move,key,at,set,say}=k;
 const W=246,H=264,cx=371,offset=cx-W/2;
 const cracks=['M-2 96L51 105L77 94L120 112L152 93L170 101L188 93L249 106',
  'M-2 180L47 172L73 181L98 165L133 177L156 167L178 181L204 175L249 190'];
 const top=new Path2D(cracks[0]+'V-1H-2Z'),bottom=new Path2D(cracks[1]+'V266H-2Z');
 const middle=new Path2D();middle.rect(0,0,W,H);middle.addPath(top);middle.addPath(bottom);
 k.orient(450,315,0,11,0);
 const arch='M1 305V132Q1 77 40 61H46Q72 2 151 2T256 61H262Q301 77 301 132V305Z';
 const backdrop=path(arch,'#142e45','#92542d',3)+group('translate(5 6) scale(.966 .978)',path(arch,'#205167',brass,2))+
  group('translate(10 12) scale(.934 .96)',path(arch,'url(#weft)',gold,1.4))+
  circle(151,154,127,'#143f56',gold)+circle(151,154,119,'#1a435c','#d1ab72')+
  times(59,j=>group(`rotate(${j*360/59} 151 154)`,path('M151 30V34','none',brass,1.3)))+
  scroll(151,22,.54,brass)+pair(302,scroll(37,135,.44,brass)+rect(10,136,5,151,'#b27643',brass))+
  layer(.84,photo('ridge',5,199,292,101))+rect(1,294,300,10,umber,gold);
 const screen=score(299,308,302,306,backdrop,'repair-arch',{angle:88,lift:15,cast:.22});
 k.returns(screen,28,169,plate(28,169,umber),135);
 const glow=k.lamina(screen,11,280,'','repair-halo');
 for(const n of glow)set(n,at(0,0,.6));glow[1].classList.add('halo-right');
 const centre=shelf(299,289,302,84,28,plate(302,84,'#ab7040'),plate(302,28,'#773a2e')+
  pair(302,scroll(56,18,.62,brass))+text(151,20,16,'合  瓷',cream),'repair-plinth');
 k.returns(centre.front,84,28,plate(84,28,umber));shade(282,306,346,95);
 // Twin easels rise out of separate leaves behind the loose fragments.
 for(const j of [0,1]){
  const x=j?704:196;
  k.orient(x,290,j?12:-12);
  const hill=score(x-105,292,210,148,photo('peaks',0,0,210,148),'repair-cliff',{angle:82,cast:.23});
  const trees=stock(hill.first,j?84:0,22,126,126,photo('pines',0,0,126,126),'repair-pines');
  trees.style.transformOrigin='0 100%';move(q=>set(trees,at(0,0,.65)+` rotateX(${13*q.free}deg)`));
  k.orient(x,353,0,20,0);
  const top=rect(0,0,202,65,'#9f6139',umber,4)+rect(5,4,192,57,'#b77f4a',gold,4)+k.ellipse(101,35,81,19,'#4d241fb3');
  const apron=rect(0,0,202,12,umber,gold,2)+pair(202,path('M9 10H54L29 17L20 36H10Z','#823e2b',gold)+rect(6,31,19,5,umber,gold));
  const base=shelf(x-101,321,202,65,36,top,apron,'shard-stand',apron);k.returns(base.front,65,36,plate(65,36,umber));shade(x-113,344,226,67);
 }
 k.orient(450,347,0,12,0);
 const easel=score(451,347,742,H,'','repair-field',{slide:-372,angle:86,lift:28}).first;
 const silhouette=stock(easel,offset,0,W,H,'','repair-ghost');
 const outline=canvas(492,528,silhouette,'vessel-outline');
 const part=stock(easel,offset,0,W,H,'','repair-centre');set(part,at(0,0,1.5));
 const belly=canvas(492,528,part,'fixed-sherd');
 const plane=ruler(easel);
 const seams=cracks.map((d,j)=>{
  const cut=stock(easel,offset,0,W,H,'','gold-line');cut.hidden=true;set(cut,at(0,0,5));
  const c=canvas(492,528,cut,'seam-art');return {cut,c,path:new Path2D(d)};
 });
 // Each loose fragment holds down one flower fold. It lifts from the
 // vacant easel, and folds flat along its own hinge before a page turns.
 const bloom=[0,1].map(j=>{
  const x=j?704:196;k.orient(x,350,0,20,0);
  const base=score(x-76,355,152,89,photo(j?'daisy':'azalea',0,0,152,89),'paper-bloom',{angle:84,lift:36}).first;
  const spray=stock(base,28,-12,102,101,photo(j?'plumPearl':'plumRed',0,0,102,101),'paper-bloom');
  const state={value:0};state.tween=k.anim(v=>{state.value=v;});
  move(q=>{
   const t=state.value*k.range(q.free,.65,1);
   base.hidden=t<.002;
   set(base,at(0,0,37)+` rotateX(${-81*t}deg)`);
   set(spray,at(0,0,-.4)+` rotateX(${-16*t}deg) rotateZ(${(j?-19:19)*t}deg)`);
  });return state;
 });
 let version=-1;
 const pieces=[0,1].map(j=>{
  const x=j?254:-254,y=j?-16:136,box=stock(easel,offset,0,W,H,'','loose-cut');
  set(box,at(x,y,2.8));
  const face=canvas(492,528,box,'shard-art');
  const grip=key(box,17,j?158:0,212,j?112:119,'shard-grip '+(j?'foot-grip':'neck-grip'),
    `把${j?'右侧瓶足':'左侧瓶肩'}拖回中间亮起的轮廓。键盘用方向键移动，松到轮廓附近即可拼合。`);
  const hint=stock(easel,cx+x-25,H-163,50,34,group(j?'translate(50 0) scale(-1 1)':'',
   path('M6 17H42M30 7L42 17L30 27','none',cream,7)+path('M6 17H42M30 7L42 17L30 27','none',red,3)),'repair-arrow');
  set(hint,at(0,0,3));
  return {box,face,grip,hint,origin:{x,y},x,y,j,placed:false,clip:j?bottom:top};
 });
 move(q=>{
  // Unfold the table before lifting the loose cuts off it. The first part
  // of the mechanism's return stroke parks them on their two paper easels.
  pieces.forEach(p=>{
   if(!p.placed&&!p.nudged)return;
   const t=k.range(q.free,.05,.68),flight=Math.sin(Math.PI*t);
   set(p.box,at(p.origin.x*(1-t)+p.x*t,p.origin.y*(1-t)+p.y*t-18*flight,2.8+12*flight+(p.nudged?6*t:0)));
   seams[p.j].cut.hidden=!p.placed||t<.999;
  });
 });
 // The reading marks are printed, not menus. The single action here is mending the vase.
 const sealLabels=F.chapters.map(page=>page.dataset.short);
 k.orient(450,449,0,17,0);
 const album=score(451,466,494,54,pair(494,scroll(42,33,.63,'#a17943'))+
  path('M86 13Q174 4 247 11T408 13M86 45Q174 39 247 46T408 45','none','#b49969',1.3),
  'collector-leaf',{slide:-248,angle:30,noShadow:true}).first;
 const seals=sealLabels.map((label,j)=>{
  const tile=stock(album,88+46*j,6,42,44,'','collector-seal');
  set(tile,at(0,0,1)+` rotateZ(${[1,-5,3,-4,2,-3,4][j]}deg)`);return tile;
 });
 let stamps=-1;
 function markSeals(){
  if(stamps===F.seals)return;stamps=F.seals;
  const visited=[];
  seals.forEach((n,j)=>{
   const on=stamps&(1<<j),tone=on?'#a53c2c':'#ccb78d',fill=on&&j%2?tone:'#f3e4bf';
   const label=sealLabels[j];if(on)visited.push(label);
   F.art(n,42,44,rect(7,1,28,42,fill,tone,2)+rect(9,3,24,38,'url(#weft)',on&&j%2?cream:tone,1)+
    times(2,i=>text(21,19+17*i,16,label[i],on&&j%2?cream:tone,'middle',700)));
  });
  album.setAttribute('role','img');album.setAttribute('aria-label','已读印记：'+visited.join('、'));
 }
 function position(p,lift=0){set(p.box,at(p.x,p.y,2.8+lift));}
 function showState(){
  const count=pieces.filter(p=>p.placed).length,complete=count===2;
  easel.dataset.joined=String(count);
  pieces.forEach(p=>{
   p.grip.dataset.fitted=String(p.placed);p.hint.hidden=p.placed;
   seams[p.j].cut.hidden=!p.placed;
   const b=bloom[p.j],goal=Number(p.placed);
   if(b.target!==goal){b.target=goal;b.tween.stop();if(b.value!==goal)b.tween.run(b.value,goal,goal?450:175);}
  });
  glow.forEach(n=>n.classList.toggle('lit',complete));
  explain();
 }
 function explain(){
  if(pieces.every(p=>p.placed))say((model.print?.name||'青花')+'瓶拼好了！两侧的纸花也开了。');
  else if(pieces.some(p=>p.placed))say('合上了一片！再把'+(pieces[0].placed?'右边的瓶足拖到下方。':'左边的瓶肩拖到上方。'));
  else say('把左边的瓶肩、右边的瓶足拖回中间的浅色轮廓。');
 }
 function drawPart(c,cut){
  const g=c.getContext('2d');g.save();g.clearRect(0,0,492,528);g.scale(2,2);
  if(cut)g.clip(cut,'evenodd');g.drawImage(vessel,0,0,W,H);g.restore();return g;
 }
 function repaint(){
  markSeals();const source=loadClay();
  if(!source.complete){source.onload=repaint;return;}
  if(version===model.edition){explain();return;}
  version=model.edition;paintVessel();
  const ctx=drawPart(outline);ctx.save();ctx.globalCompositeOperation='source-atop';ctx.fillStyle='#fcf1d8c9';ctx.fillRect(0,0,492,528);ctx.restore();
  drawPart(belly,middle);
  pieces.forEach(p=>{
   p.motion.stop();p.nudged=p.placed=false;Object.assign(p,p.origin);position(p);drawPart(p.face,p.clip);
   const seam=seams[p.j],ctx=seam.c.getContext('2d');ctx.save();ctx.clearRect(0,0,492,528);ctx.scale(2,2);
   ctx.lineJoin='round';ctx.lineWidth=5;ctx.strokeStyle='#864e17';ctx.stroke(seam.path);
   ctx.lineWidth=3.2;ctx.strokeStyle='#fdca57';ctx.stroke(seam.path);
   ctx.lineWidth=1.2;ctx.strokeStyle='#fff5ae';ctx.stroke(seam.path);
   ctx.globalCompositeOperation='destination-in';ctx.drawImage(vessel,0,0,W,H);ctx.restore();
  });showState();
 }
 function settle(p,join){
  const start={x:p.x,y:p.y},target=join?{x:0,y:0}:p.origin;
  p.nudged=false;p.motion.stop();p.motion=tween(v=>{
   p.x=start.x+(target.x-start.x)*v;p.y=start.y+(target.y-start.y)*v;position(p,9*(1-v));
  });
  p.motion.run(0,1,join?165:265,()=>{
   p.placed=join;showState();if(!join&&!pieces.some(piece=>piece.placed))say('把瓷片拖到中间，贴近浅色轮廓再松手。');
  });
 }
 for(const p of pieces){
  p.motion=tween(()=>{});
  gesture(k,p.grip,plane,{
   start(){p.motion.stop();return {x:p.x,y:p.y,placed:p.placed,nudged:p.nudged};},
   move(d,b,a){
    p.nudged=false;if(p.placed){p.placed=false;showState();}p.hint.hidden=true;
    p.x=limit(d.x+b.x-a.x,-278,278);p.y=limit(d.y+b.y-a.y,p.j?-158:-9,p.j?0:151);
    silhouette.classList.toggle('aligned',Math.hypot(p.x,p.y)<74);position(p,9);
   },
   end(d,cancel,moved){
    silhouette.classList.remove('aligned');
    if(!moved||cancel){
     p.placed=d.placed;p.nudged=d.nudged;
     Object.assign(p,p.placed?{x:0,y:0}:p.nudged?d:p.origin);position(p,p.nudged?6:0);showState();return;
    }
    settle(p,Math.hypot(p.x,p.y)<74);
   },
   keys:['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Escape'],keyboard(code){
    p.motion.stop();if(code==='Escape'){settle(p,false);return;}
    if(p.placed){p.placed=false;showState();}
    p.nudged=true;
    p.x=limit(p.x+(code==='ArrowRight'?42:code==='ArrowLeft'?-42:0),-254,254);
    p.y=limit(p.y+(code==='ArrowDown'?40:code==='ArrowUp'?-40:0),p.j?-158:0,p.j?0:154);
    position(p,6);if(Math.hypot(p.x,p.y)<50)settle(p,true);
   }
  });
  k.cancel(()=>{
   p.motion.stop();
   if(!p.nudged){Object.assign(p,p.placed?{x:0,y:0}:p.origin);position(p);}
   showState();
   const b=bloom[p.j];b.tween.stop();b.value=Number(p.placed);
  });
 }
 k.refresh(repaint);repaint();
}
window.PorcelainCraft={studio,motifs,glossary,get choice(){
 return {shape:['梅瓶','玉壶春瓶','海水龙纹瓶'][model.type],colour:['靛青','青碧','浅青'][model.tone],motif:model.print?.name};
}};
})();
