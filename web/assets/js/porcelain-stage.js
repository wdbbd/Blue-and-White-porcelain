(() => {
'use strict';
const main=document.querySelector('.exhibition'), book=document.querySelector('#book');
if(!main || !window.PorcelainPaper || !CSS.supports('transform-style','preserve-3d'))return;
const paper=window.PorcelainPaper;
const motion=matchMedia('(prefers-reduced-motion:reduce)'), H='assets/img/hall/';
const el=(tag,cls,base)=>{const n=document.createElement(tag); if(cls)n.className=cls;if(base)base.append(n);return n;};
// One editorial source: the readable HTML spread also supplies its 3-D page,
// moving print, keyboard label and catalogue entry. No second chapter list.
const previousChapters={history:'hall',decoding:'process',blessings:'motifs',composition:'studio'};
const oldChapter=previousChapters[location.hash.slice(1)];
if(typeof oldChapter==='string')history.replaceState(null,'','#'+oldChapter);
const deckPages=[...book.querySelectorAll('#book-deck > .spread')];
const scenes=deckPages.map(page=>{
 const d=page.dataset, text=sel=>page.querySelector(sel).textContent.trim(), portal=page.querySelector('.spread-portal');
 const sample=page.querySelector('.folio-figure[data-paper-window]')?.dataset;
 const media=new Map([...page.querySelectorAll('.folio-figure img[data-piece]')].map(img=>[img.dataset.piece,
  {key:img.dataset.piece,src:img.getAttribute('src'),alt:img.alt,study:img.dataset.paperStudy}]));
 return {id:page.id,notes:[...page.querySelectorAll(".folio-terms li")].map(li=>[li.querySelector("b").textContent,li.querySelector("p").textContent]),gallery:d.gallery,louver:sample?.paperWindow,pullHint:sample?.pullHint,name:d.title,en:d.en,color:d.color,mark:d.mark,floor:d.floor,role:d.role,status:d.status,
  note:d.prompt,lines:[...page.querySelectorAll('.folio-question span')].map(n=>n.textContent),items:JSON.parse(d.pieces),left:text('.left-copy'),right:text('figcaption span'),
  sideTitle:d.title,figureTitle:text('.folio-figure figcaption b'),media,
  summary:d.tocNote,
  go:portal?.dataset.entryLabel||portal?.firstChild.textContent.trim(),href:portal?.getAttribute('href')};
});
const two=n=>String(n).padStart(2,'0');
const stage=el('section','paper-theatre');stage.setAttribute('aria-label','可转动视角的青花立体书');main.insertBefore(stage,book);
stage.style.setProperty('--folio-h',paper.H+'px');
// The desk is two flat washes below the original light and paper fibres. Only
// the top wash's opacity changes as the hand moves; the book is never tinted.
const coverTone='#d9d2c1', wash=el('div','stage-sky-fade',stage);wash.setAttribute('aria-hidden','true');
let ground='',tint='',weight=0,washTrack=null,restFrame=0;
function mixTone(a,b,t){
 if(t<=0||a===b)return a;if(t>=1)return b;
 const value=s=>parseInt(s.slice(1),16),lo=value(a),hi=value(b);
 const byte=shift=>Math.round(((lo>>shift)&255)*(1-t)+((hi>>shift)&255)*t).toString(16).padStart(2,'0');
 return '#'+byte(16)+byte(8)+byte(0);
}
function washes(a,b,t){
 if(a!==ground){ground=a;stage.style.backgroundColor=a;}
 if(b!==tint){tint=b;wash.style.backgroundColor=b;}
 if(t!==weight){weight=t;wash.style.opacity=String(t);}
}
function restDesk(color,instant=false){
 cancelAnimationFrame(restFrame);restFrame=0;washTrack=null;
 const seen=ground&&mixTone(ground,tint,weight);
 if(!seen||seen===color||instant||motion.matches){washes(color,color,0);return;}
 // A history jump or an interrupted turn can settle in the middle of a wash.
 const start=performance.now();
 const tick=now=>{const p=Math.min(1,(now-start)/420);if(p<1){washes(seen,color,smooth(p));restFrame=requestAnimationFrame(tick);}else{restFrame=0;washes(color,color,0);}};
 tick(start);
}
function followDesk(a,b,progress){
 const p=smooth(progress);
 if(motion.matches){restDesk(p<.5?a:b,true);return;}
 if(!washTrack||washTrack.a!==a||washTrack.b!==b){
  cancelAnimationFrame(restFrame);restFrame=0;
  const seen=ground?mixTone(ground,tint,weight):a;
  // Anchor a new gesture to what is visible, even when it interrupts another.
  washTrack={a,b,seen,at:seen===a?0:seen===b?1:p};
 }
 const {seen,at}=washTrack;
 if(p===at)washes(seen,seen,0);
 else if(p===1)washes(b,b,0);
 else if(p===0)washes(a,a,0);
 else if(p<at)washes(seen,a,(at-p)/at);
 else washes(seen,b,(p-at)/(1-at));
}
const cap=el('aside','stage-caption',stage),folio=el('small','chapter-folio',cap);
const ordinal=el('span','chapter-ordinal',folio),divider=pick('span','chapter-divider',folio,' / '),chapterName=el('span','chapter-name',folio);
divider.setAttribute('aria-hidden','true');
const heading=el('strong','',cap);heading.setAttribute('role','heading');heading.setAttribute('aria-level','2');
const leftCopy=el('p','margin-copy',cap);cap.setAttribute('aria-label','观察提示');
const studyKey=pick('button','study-key',cap,'展开纹带 →');studyKey.type='button';studyKey.hidden=true;
// Book-facing actions and the figure legend are separate: the former can move
// with the guide without changing the camera's measured side rail.
const colophon=el('div','plate-credit',stage),legend=el('div','plate-legend',colophon);
const plateLabel=pick('small','plate-label',legend,'图版'),plateNo=el('i','',plateLabel),credit=el('span','plate-copy',legend);
const actions=el('div','caption-actions',colophon);actions.setAttribute('role','group');actions.setAttribute('aria-label','本页入口');
function mark(symbol,cls){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),use=document.createElementNS(ns,'use');
 svg.setAttribute('class',cls);svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');use.setAttribute('href','#icon-'+symbol);svg.append(use);return svg;
}
// Two margin entries share one text column. The book opens the reader;
// the diagonal arrow marks a link to a different section of the site.
function marginAction(tag,cls,symbol,label){
 const control=el(tag,cls,actions);control.append(mark(symbol,'entry-icon'));
 return {control,text:pick('span','entry-label',control,label)};
}
const {control:read}=marginAction('button','read-chapter','book','展开阅读全文');
read.type='button';read.setAttribute('aria-expanded','false');read.setAttribute('aria-controls','book');
const {control:shortcut,text:entryLabel}=marginAction('a','chapter-portal','out','');shortcut.hidden=true;
const dismiss=pick('button','dismiss-chapter',book,'收起图注 ×');dismiss.type='button';
function showRead(open,restore=false){
 document.documentElement.classList.toggle('reading-chapter',open);read.setAttribute('aria-expanded',String(open));book.inert=!open;
 if(open){
  const page=book.querySelector('.spread.shown');let sources=page?.querySelector('.folio-sources');
  // The original workshop plate has a figure caption but no citation list.
  // Surface that same caption in the flat reader, not on the printed model.
  if(page&&!sources){sources=el('details','folio-sources');pick('summary','',sources,'本页图注');pick('p','',sources,page.querySelector('figcaption span').textContent);page.querySelector('.folio-margin-note,.contents-transcript').after(sources);}
  if(sources)sources.open=true;
  book.scrollTop=0;if(read.closest('.margin-shelf'))stage.scrollIntoView({block:'start',behavior:'instant'});
  dismiss.focus({preventScroll:true});
 }else if(restore){read.focus({preventScroll:!read.closest('.margin-shelf')});}
}
read.onclick=()=>showRead(read.getAttribute('aria-expanded')!=='true',true);dismiss.onclick=()=>showRead(false,true);showRead(false);
// The open desk has one quiet utility area. Reuse the assistant's own button
// and its listeners; the closed cover keeps the original mast in its own slot.
const tools=el('div','plate-tools',stage),tips=el('details','folio-help',tools),tipsKey=pick('summary','',tips,'操作指南');
tools.setAttribute('role','group');tools.setAttribute('aria-label','阅读工具');
const commands=el('dl','gesture-list',tips);
for(const [key,how,mouse] of [['翻页','点拖机关互动，横拖留白翻页'],['转动','按住书外空白处拖动'],['缩放','滚动鼠标滚轮',true],['复位','双击书外空白处',true]]){
 const row=el('div',mouse?'mouse-gesture':'',commands);pick('dt','',row,key);pick('dd','',row,how);
}
const mast=main.querySelector('.book-mast'),mastHome=document.createComment('assistant on the closed desk');mast?.before(mastHome);
document.addEventListener('pointerdown',e=>{if(tips.open&&!tips.contains(e.target))tips.open=false;},{passive:true});
tips.addEventListener('focusout',e=>{if(e.relatedTarget&&!tips.contains(e.relatedTarget))tips.open=false;});
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||document.querySelector('dialog[open]'))return;
 if(tips.open){tips.open=false;tipsKey.focus({preventScroll:true});}
 else if(document.documentElement.classList.contains('reading-chapter'))showRead(false,true);
});
// Keep the original cover hint and the viewport's full accessible description.
const help=el('p','stage-help',stage);help.id='folio-gestures';
pick('span','turn-hint',help,'书页上左右拖动翻页 · ');help.append('拖动书外空白处调整视角');
pick('span','wheel-hint',help,' · 滚轮缩放');pick('span','reset-hint',help,' · 双击空白复位');
const fieldNote=el('aside','field-note',stage),fieldKicker=el('small','',fieldNote),fieldTitle=el('strong','',fieldNote),fieldText=el('p','',fieldNote);fieldNote.setAttribute('aria-label','页边笔记');
const stageArea=el('div','theatre-viewport',stage);stageArea.tabIndex=0;stageArea.setAttribute('role','group');
const keyHelp=pick('span','',stage,'聚焦书本后，按右方向键翻开封面，内页用左右方向键翻页。Shift 加方向键调整视角，+ 和 − 缩放，0 恢复当前默认视角和大小。');keyHelp.hidden=true;keyHelp.id='folio-keys';
const rig=el('div','theatre-rig',stageArea), world=el('div','theatre-world',rig);
// The flying leaf gets its own compositing plane. No stationary ink can
// be depth-sorted in front of it while the upright pieces are folded away.
const curlView=el('div','curl-viewport',stage),curlRig=el('div','curl-rig',curlView),curlWorld=el('div','curl-world',curlRig);curlView.setAttribute('aria-hidden','true');curlView.hidden=true;
const mesh=typeof DOMMatrixReadOnly==='undefined'?null:window.PorcelainSheet?.(curlView,paper);
const pocketQuery=matchMedia('(max-width:760px) and (orientation:portrait)');const pocket=()=>pocketQuery.matches;
// Each end of the hinge has its own home framing and adjustable camera.
// A zoom of 1 means that composition at the current viewport size.
const jacketHome={pitch:29,yaw:10,zoom:1},readingHome={pitch:55,yaw:2,zoom:1},readingScale=.954;
const jacketView={...jacketHome},readingView={...readingHome};
let panels=[], progress=null, scale=1, active=0, opening=0, drag=null;
function pick(tag,cls,parent,txt){const n=el(tag,cls,parent);n.textContent=txt;return n;}
const clamp01=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp01(x);return x*x*(3-2*x)};
let pair=[-1,-1], titleIndex=-1, foldBias=.78;
const topRail=document.querySelector('.site-header'),navRail=document.querySelector('.book-nav');
let lensY=0,lensEye=1860,leafWindow=null,heldLeaf=null;
let jacketScale=1,jacketShift=0,openScale=1,openShift=0,airScale=1,airShift=0,framing=0;
// A temporary detail shot of the actual right leaf. Never change the reader's
// yaw/pitch/zoom: on leaving the letter their exact previous view is restored.
// The index is read nearly face-on. Blend back to the reader's viewing
// angle as the page lifts, using the very same sample for a reversed turn.
let indexMix=0,indexScale=1,indexShift=0;
let detailMix=0, detailTravel=0, detailScale=1, detailY=0;
function paperFocus(mix, travel=0){
 if(mix===detailMix&&travel===detailTravel)return;
 if(!detailMix&&mix&&camFrame){cancelAnimationFrame(camFrame);camFrame=0;aimYaw=readingView.yaw;aimPitch=readingView.pitch;aimZoom=readingView.zoom;}
 if(detailMix!==mix){stage.toggleAttribute('data-envelope-view',mix>0);stage.toggleAttribute('data-envelope-desk',mix>.93);
  if(mix)stage.style.setProperty('--detail-relief',Math.max(.025,1-mix).toFixed(4));else stage.style.removeProperty('--detail-relief');}
 // The invitation close-up has its own completely flattened backing.
 if(!detailMix&&mix&&!bowl){mesh?.end();curlView.hidden=true;}
 detailMix=mix;detailTravel=travel;pose();if(!mix)restPaper();
}
function pose(){
 const closed=1-spreadOpen,arc=Math.sin(Math.PI*spreadOpen);
 const fit=openScale+(airScale-openScale)*framing,shift=openShift+(airShift-openShift)*framing;
 // Use the binding's eased progress for position, size and angles alike.
 // A hand can scrub the hinge backwards without a second camera animation.
 const plate=indexMix*(1-framing);
 const k=(jacketScale*jacketView.zoom*closed+(scale*fit*(1-plate)+indexScale*plate)*readingView.zoom*spreadOpen)*(1-.24*arc);
 const y=jacketShift*closed+scale*67*arc+(shift*(1-plate)+indexShift*plate)*spreadOpen;
 const viewPitch=jacketView.pitch*closed+(readingView.pitch-36*plate)*spreadOpen-7*arc,viewYaw=jacketView.yaw*closed+readingView.yaw*(1-plate)*spreadOpen;
 let xform;
 if(detailMix&&window.PorcelainGalleryPrint){
  const env=window.PorcelainGalleryPrint.env, d=detailMix, mix=(a,b)=>a+(b-a)*d, k1=mix(k,detailScale);
  const cx=env.x+env.w*.62+174*detailTravel,cy=env.y+env.h*.5-paper.H/2;
  xform=`translateY(${mix(y,detailY)}px) scale3d(${k1},${k1},${k1}) rotateX(${mix(viewPitch,14)}deg) rotateZ(${mix(viewYaw,1.8)}deg) translate3d(${-cx*d}px,${-cy*d}px,0)`;
 }else xform=`translateY(${y}px) scale3d(${k},${k},${k}) rotateX(${viewPitch}deg) rotateZ(${viewYaw}deg) translateX(${-225*closed}px)`;
 curlWorld.style.transform=world.style.transform=xform;mesh?.camera(xform);bowl?.camera(xform,lensY,lensEye);
}
function frameTurn(amount,leaf=null){heldLeaf=leaf;if(framing===amount)return;framing=amount;pose();}
// Other leaves reserve room for the full sweep. For the mounted leaf, use
// only the retreat needed by its actual lifted corners. No timer or extra
// layout reads: a held/reversed page keeps the identical framing.
function frameMounted(data){
 const w=leafWindow;if(!w)return;
 let hi=-Infinity,lo=Infinity;
 for(let i=0;i<data.length;i+=6){const across=data[i]*w.sa+data[i+1]*w.ca,z=data[i+2];
  const y=across*w.cp-z*w.sp,depth=across*w.sp+z*w.cp;
  lo=Math.min(lo,y+w.head*depth);hi=Math.max(hi,y+w.foot*depth);}
 // Interpolate between the two camera stops. Each screen-edge constraint
 // is linear in the interpolation amount after perspective division.
 const k=scale*openScale,dk=scale*(airScale-openScale),dy=airShift-openShift;
 const missTop=w.top-(w.rig+openShift+k*lo),missBottom=w.rig+openShift+k*hi-w.bottom;
 // Ease into the constraint over a few pixels rather than kicking the
 // camera the instant a tip touches the safe line.
 const need=(miss,gain)=>gain<=.001||miss<=-8?0:(miss>=8?miss:(miss+8)**2/32)/gain;
 const amount=Math.max(need(missTop,dy+dk*lo),need(missBottom,-dy-dk*hi));
 frameTurn(clamp01(amount),data);
}
function size(){
 const r=stageArea.getBoundingClientRect();if(!r.width||!r.height)return;
 const portrait=pocket(),half=paper.H/2,rigY=rig.offsetTop,origin=portrait?.47:.32;
 detailScale=Math.max(.25,Math.min(1.86,(r.width-30)/411,(r.height-104)/240));detailY=r.height*.51-rigY;
 scale=Math.min(r.width/(portrait?1010:1090),r.height/(portrait?615:675));
 jacketScale=Math.min(r.height*.638/paper.H,r.width*.56/paper.W);jacketShift=-46*scale;
 if(portrait){
  // Keep even a short phone's jacket between the caption and its open button.
  // Their boxes remain measurable during the opening; never reframe mid-hinge.
  const top=coverInfo.getBoundingClientRect().bottom-r.top+10,bottom=opener.getBoundingClientRect().top-r.top-10;
  if(bottom>top){const halfJacket=paper.H*.57;jacketScale=Math.min(jacketScale,(bottom-top)/(2*halfJacket));
   const reach=jacketScale*halfJacket;jacketShift=Math.max(top+reach,Math.min(bottom-reach,rigY+jacketShift))-rigY;}
 }
 const eye=Math.round(scale*1860);lensY=origin*r.height-rigY;lensEye=eye;curlView.style.perspective=stageArea.style.perspective=eye+'px';stage.style.setProperty('--lens-y',origin*100+'%');
 const nav=navRail.getBoundingClientRect(),top=topRail.getBoundingClientRect().bottom-r.top+9;
 const bottom=portrait?r.height*.635-6:(nav.height?nav.top-r.top:r.height-(r.height<=600?48:Math.max(78,r.height*.12)))-9;
 const p=readingHome.pitch*Math.PI/180,c=Math.cos(p),sn=Math.sin(p),a=readingHome.yaw*Math.PI/180;
 // Reserve the two editorial margins only for the default open view. The cover,
 // a reader's manual zoom and the page-turn gestures keep their own framing.
 const rail=cap.getBoundingClientRect();
 const lanes=getComputedStyle(stage).getPropertyValue('--side-notes').trim()==='1';
 const width=lanes?Math.max(250,r.width-2*(rail.right-r.left+14)):r.width-(portrait?16:Math.max(30,r.width*.06));
 indexScale=Math.max(.12,Math.min(width/995,(bottom-top)/675));
 indexShift=(bottom+top)/2-rigY-indexScale*26+(portrait?Math.min(58,r.height*.064):0);
 const halfX=(paper.W+5)*Math.cos(a)+(half+5)*Math.sin(a),halfY=(half+5)*Math.cos(a)+(paper.W+5)*Math.sin(a);
 const widthFit=width/(2*halfX+width*(halfY*sn+28*c)/eye);
 const bound=(y,z,line)=>y*c-z*sn+(line-origin*r.height)*(y*sn+z*c)/eye;
 const lower=bound(halfY+3,-20,bottom),swept=bound(-halfY-25,418,top);
 // Frame the *resting* paper separately. Only when the flying edge needs room
 // does the lens ease out, with the front board pinned above the chapter rail.
 const travel=Math.max(.16,Math.min(widthFit,(bottom-top)/(lower-swept)));
 const restTop=portrait?top:Math.max(top+12,r.height*.235);
 const rest=Math.max(.16,Math.min(widthFit,portrait?travel:scale*readingScale,(bottom-restTop)/(lower-bound(-halfY,25,restTop))));
 const center=portrait?r.height*.46:rigY-(lanes&&r.height>620?32:12)*scale;
 const restY=Math.min(center,bottom-rest*lower);
 openScale=rest/scale;openShift=restY-rigY;airScale=Math.min(rest,travel)/scale;airShift=portrait?openShift:Math.max(top-airScale*scale*swept,Math.min(center,bottom-airScale*scale*lower))-rigY;
 // The middle of the masthead is unprinted on wide spreads. Keep the tip
 // inside the window without reserving the full header height for empty air.
 const head=portrait||r.width<1080?top:Math.max(18,top*.52);
 leafWindow={top:head,bottom,rig:rigY,sa:Math.sin(a),ca:Math.cos(a),sp:sn,cp:c,head:(head-origin*r.height)/eye,foot:(bottom-origin*r.height)/eye};
 if(heldLeaf)frameMounted(heldLeaf);
 mesh?.resize(r.width,r.height,rigY,origin,eye);pose();if(!curlView.hidden)mesh?.reproject();
}
const sizing=new ResizeObserver(size);for(const node of [stageArea,navRail,topRail])sizing.observe(node);
function piece(panel,[key,x,y,w,h,z],side,bundle,scene){const mount=el('div','card-foot',panel);mount.style.left=(x+(side===0?450:0))+'px';mount.style.top=(y*1.16+paper.H*.425)+'px';mount.style.setProperty('--foot-z',paper.height(Math.abs(x)).toFixed(2)+'px');mount.style.setProperty('--cw',w+'px');mount.style.setProperty('--ch',h+'px');mount.style.setProperty('--yaw',z+'deg');const shadow=el('div','card-shadow',mount);const face=el('div','card-face card-'+key,mount);const source=scene.media.get(key);
 if(source?.study==='concertina' && window.PorcelainStudy){
  scene.control=window.PorcelainStudy(face,source,w,h,(isOpen,id)=>{if(scenes[titleIndex]===scene)syncStudyKey(isOpen,id);});
 }else{
  if(source){
   // A photo has a real, wide foot. Seat its nearer corner on the curved
   // ground rather than letting the printed gutter clip the bottom of the bowl.
   const lift=Math.max(0,paper.height(Math.max(0,Math.abs(x)-w*.24))-paper.height(Math.abs(x)))+1.5;
   mount.classList.add('stock-photo');mount.style.setProperty('--cut-lift',lift.toFixed(1)+'px');el('i','print-stay',mount);
  }
  const im=el('img','',face);im.alt=source?.alt||'';im.draggable=false;im.src=source?.src||H+'folio/'+key+'.svg';
 }
 bundle.push({el:face,shadow,delay:clamp01((y+142)/230)*.24});}
const roots=el('div','theatre-pages',world);
// Two bounded shadow receivers share the leaf's compositing pass. Their cached
// gradients move with transforms: the stationary text never repaints for a shadow.
const shadowSkins=['left','right'].map(side=>el('i','sweep-veil',el('div','sweep-bank '+side,world)));
const turning=el('div','turn-strips',curlWorld);curlView.hidden=turning.hidden=true;
// The front board carries its own pastedown. Only leaves already turned can sit on it.
const tilt=3.2;
const bowl=window.PorcelainBowl?.mount(world,curlWorld,paper,tilt,mesh);
let bowlReceiver=null,shadowLining=null,lastSiteShade=-1,lastCastX=-1;
function siteShade(v,reach=0){
 const x=paper.W-2*Math.round(reach/2);
 if(x!==lastCastX&&shadowLining){lastCastX=x;shadowLining.style.setProperty('--site-x',x+'px');}
 const k=Math.round(v*32)/32;if(k===lastSiteShade)return;lastSiteShade=k;
 for(const receiver of [shadowLining,bowlReceiver])if(receiver){
  receiver.style.setProperty('--cnl-shadow',String(k));receiver.style.setProperty('--cnl-footprint',`${Math.round(24+65*k)}px`);}
}
function boundBowl(first){
 const gpu=!!(bowl&&first&&spreadOpen>0&&!motion.matches&&mesh?.beginBound(caseAngle,tilt,paperGrowth));
 if(!gpu)mesh?.endBound();curlView.hidden=!gpu;turning.hidden=true;
 bowl?.binding(spreadOpen,paperGrowth,first,gpu);siteShade(bowl&&first?spreadOpen:0);
}
// Leave the two already painted banks under the live controls after landing.
// Rebuilding the entire HTML backing here made the first interaction stall.
function restPaper(){
 if(!mesh||bowl||progress!==null||coverMode!=='open'||detailMix||bundles[0].lastAmount<.999)return;
 const raised=scenes[active].gallery&&panels[0].hasAttribute('data-gallery-raised');
 const cached=mesh.base(scenes,active,active,active*leafGauge,fullDepth,tilt,false,false,raised);
 curlView.hidden=!cached;
}
mesh?.onStockChange(()=>{
 if(bowl){if(progress===null&&active===0)boundBowl(true);}
 else restPaper();
});
new MutationObserver(restPaper).observe(roots,{subtree:true,attributes:true,attributeFilter:['data-gallery-raised']});
let spreadOpen=location.hash&&[...document.querySelectorAll('.spread')].some(n=>'#'+n.id===location.hash)?1:0;
let coverMode=spreadOpen?'open':'closed',coverFrame=0;
// Keep the back below the printed leaves in paint order too. Some renderers
// flatten intersecting 3-D stacking contexts (including during print/preview).
const backCase=el('div','bound-case');world.insertBefore(backCase,roots);
const casework=el('div','bound-case',world);
for(const n of [backCase,casework])n.setAttribute('aria-hidden','true');
const rightBank=el('div','page-bank right',backCase),leftBank=el('div','page-bank left',casework);
// Cut the boards short of the fold. A real cloth joint, not a strip floating
// beside a page, will span the gap between their two outer faces.
const joint=6,gauge=5,overhang=4,facetCount=8;
for(const [name,v] of Object.entries({joint,gauge,overhang}))world.style.setProperty('--case-'+name,v+'px');
function caseBoard(bank,front){
 const board=el('div','case-board '+(front?'front-board':'back-board'),bank);
 const lining=el('div','inside-cloth',board),face=el('div','underboard',board);
 for(const edge of ['fore','head','tail','joint'])el('i','board-rim '+edge,board);
 if(!front)return;
 shadowLining=el('div','cover-pastedown',lining);paper.setPrint(shadowLining,'',scenes[0],0,false);
 // A tipped-on paper label sits just proud of the woven cover, not in its ink.
 const ticket=el('div','binding-ticket',face);
 window.PorcelainFolio.clasp(face);
 for(const char of '青花有章')pick('span','',ticket,char);
}
caseBoard(leftBank,true);caseBoard(rightBank,false);
const spine=el('div','case-spine');casework.prepend(spine);
const shades=['#2c5261','#355a67','#3b5d67','#375963','#2b4d59','#22434f','#1b3946','#173543','#1c3b49'];
const facets=Array.from({length:facetCount},(_,i)=>{
 const strip=el('i','spine-strip',spine);strip.style.setProperty('--warp-a',shades[i]);strip.style.setProperty('--warp-b',shades[i+1]);return strip;
});
const svgNS='http://www.w3.org/2000/svg';
const caps=['head','tail'].map(side=>{
 // The cap is in the same x/z section as the spine. Its edge cannot separate
 // from the cloth even if an opening gesture reverses halfway through.
 const cap=document.createElementNS(svgNS,'svg');cap.setAttribute('class','spine-cap '+side);cap.setAttribute('viewBox','-32 -32 64 64');
 const path=document.createElementNS(svgNS,'path');cap.append(path);spine.append(cap);return path;
});
// Project the lifted board onto the desk. The resting boards leave a short
// contact print; neither print is a drop-shadow attached to a moving lid.
const receiver=el('div','table-receiver');receiver.setAttribute('aria-hidden','true');world.prepend(receiver);
const desk=el('div','case-ground',receiver),cast=el('i','lid-cast',desk),contact=el('i','board-contact',desk);
const leftRest=el('div','table-receiver left-rest');leftRest.setAttribute('aria-hidden','true');
leftRest.style.transform=`rotateY(${tilt}deg)`;world.prepend(leftRest);
const leftGround=el('div','case-ground',leftRest);el('i','board-contact',leftGround);leftGround.hidden=true;
const readStack=el('div','read-stack',leftBank);readStack.hidden=true;
for(const stack of [readStack,rightBank])for(const edge of ['front','fore','rear'])el('div','page-edge '+edge,stack);
const leafGauge=3,fullDepth=leafGauge*scenes.length;
const leftProfile=paper.profile(readStack,false,leafGauge,scenes.length),rightProfile=paper.profile(rightBank,true,leafGauge,scenes.length);
const deg=Math.PI/180,beta=-tilt*deg,sb=Math.sin(beta),cb=Math.cos(beta),fixed=n=>n.toFixed(3);
let lastCaseAngle,lastCaseDepth,lidOverPages=true;
function fitCase(angle,depth){
 if(angle===lastCaseAngle&&depth===lastCaseDepth)return;
 lastCaseAngle=angle;lastCaseDepth=depth;
 // Once the lid crosses the gutter it supports, rather than covers, the paper.
 // Move only decoration, and only at the crossing, never the links or capture target.
 const over=angle>90;
 if(over!==lidOverPages){if(over)world.append(casework);else world.insertBefore(casework,roots);lidOverPages=over;}
 // At the stops only one face can be seen at any allowed camera angle. Leave
 // the intermediate poses to geometric backface culling as the hand scrubs.
 const side=angle<12?'lining':angle>168?'outside':'edge';
 if(casework.dataset.side!==side)casework.dataset.side=side;
 const a=angle*deg,sa=Math.sin(a),ca=Math.cos(a),front=depth+gauge,back=fullDepth-depth+gauge;
 // Cross-section in spine space (x across the spread, z toward the reader).
 const fx=-joint*ca-front*sa,fz=joint*sa-front*ca,bx=joint*cb-back*sb,bz=-joint*sb-back*cb;
 const reach=4+(fullDepth/2+5)*(1-spreadOpen),c1x=fx+reach*ca,c1z=fz-reach*sa,c2x=bx-reach*cb,c2z=bz+reach*sb;
 let x=fx,z=fz,path=`M${fixed(x)} ${fixed(-z)}`;
 for(let i=0;i<facetCount;i++){
  const t=(i+1)/facetCount,u=1-t,m=3*u*t;
  const nx=u*u*u*fx+m*(u*c1x+t*c2x)+t*t*t*bx,nz=u*u*u*fz+m*(u*c1z+t*c2z)+t*t*t*bz;
  const dx=nx-x,dz=nz-z,len=Math.hypot(dx,dz)||1,ux=dx/len,uz=dz/len;
  // Each 4px-wide strip spans two shared samples. Tiny underlaps close only
  // subpixel raster seams; the end vertices and end caps use the true curve.
  facets[i].style.transform=`matrix3d(${fixed((dx+.16*ux)/4)},0,${fixed((dz+.16*uz)/4)},0,0,1,0,0,${fixed(-uz)},0,${fixed(ux)},0,${fixed(x-.08*ux)},0,${fixed(z-.08*uz)},1)`;
  x=nx;z=nz;path+=`L${fixed(x)} ${fixed(-z)}`;
 }
 path+=`L${fixed(bx+gauge*sb)} ${fixed(-bz-gauge*cb)} L0 0 L${fixed(fx+gauge*sa)} ${fixed(-fz-gauge*ca)}Z`;
 for(const cap of caps)cap.setAttribute('d',path);
 // Project the front board's hinge and fore-edge into the rear board's frame.
 // The desk follows the lower board; neither case can sink into its shadow.
 const sn=Math.sin(a-beta),cs=Math.cos(a-beta),near=joint*sn-front*cs,far=(paper.W+overhang)*sn-front*cs;
 const floor=Math.min(-back,near,far)-.65,h0=near-floor,h1=far-floor,backGap=-back-floor;
 const lx=.37,ly=.46,span=paper.W+overhang-joint;
 desk.style.transform=`translateZ(${fixed(floor)}px)`;
 contact.style.transform=`translate(${fixed(lx*backGap)}px,${fixed(ly*backGap)}px)`;
 contact.style.opacity=fixed(1-.30*Math.min(1,backGap/15));
 const x0=-joint*cs-front*sn+lx*h0,x1=-(paper.W+overhang)*cs-front*sn+lx*h1;
 cast.style.transform=`matrix(${fixed((x1-x0)/span)},${fixed(ly*(h1-h0)/span)},0,1,${fixed(x0)},${fixed(ly*h0)})`;
 // As the left board lands, its soft, distant shadow gives way to a tight
 // contact print at the fixed reading angle. No empty halo under the first page.
 const landed=smooth((18-angle)/(18-tilt));
 leftGround.hidden=landed===0;
 if(landed){leftGround.style.transform=`translateZ(${fixed(-front-.65)}px)`;leftGround.style.opacity=fixed(.94*landed);}
 cast.style.opacity=fixed((.27+.055*(1-spreadOpen)-.16*Math.min(1,Math.max(h0,h1)/140))*(1-.87*landed));
}
let readLeaves=0,lastDepth=-1,paperGrowth=spreadOpen,caseAngle=tilt+(180-2*tilt)*(1-spreadOpen);
function relief(index,left){
 if(left)return scenes[index].gallery?1:paper.insertRelief;
 return scenes[index].id==='intro'?paper.siteRelief:scenes[index].gallery?paper.envelopeRelief:paper.insertRelief;
}
function stackPose(leaves=readLeaves,from=active,to=active,turn=0){
 readLeaves=leaves;
 // When closing a later chapter the read leaves settle back into the book under the lid.
 const depth=Math.round(4*leafGauge*readLeaves*smooth(spreadOpen/.18))/4;
 if(depth!==lastDepth){lastDepth=depth;leftBank.style.setProperty('--stack-depth',depth+'px');rightBank.style.setProperty('--stack-depth',(fullDepth-depth)+'px');readStack.hidden=depth===0;}
 // Match the signature edge to the same stock relief as the top surface.
 // Interpolate only between the two relevant profiles during a long jump.
 const blend=left=>paperGrowth*((1-turn)*relief(from,left)+turn*relief(to,left));
 if(depth>0)leftProfile(blend(true),depth);
 rightProfile(blend(false),fullDepth-depth);fitCase(caseAngle,depth);
}
const coverInfo=el('div','cover-intro',stage);pick('small','',coverInfo,'纹样立体书　/　卷首');pick('h1','',coverInfo,'青花有章');pick('span','',coverInfo,'一卷瓷都，七章青花。');
const coverHint=pick('small','open-hint',coverInfo,'点瓷瓶书扣，或向左翻开目录。');coverHint.id='folio-open-hint';
const opener=pick('button','open-volume',stage,'翻开目录　→');opener.type='button';opener.setAttribute('aria-describedby',coverHint.id);
sizing.observe(coverInfo);sizing.observe(opener);
function bindingPose(){
 caseAngle=tilt+(180-tilt*2)*(1-spreadOpen);
 world.style.setProperty('--left-angle',caseAngle+'deg');world.style.setProperty('--right-angle',-tilt+'deg');
 paperGrowth=smooth((spreadOpen-.54)/.46);world.style.setProperty('--paper-spring',Math.max(.003,paperGrowth).toFixed(4));
 stackPose();pose();boundBowl(active===0);
}
function restView(){return coverMode==='closed'?jacketView:coverMode==='open'?readingView:null;}
function coverState(state){
 coverMode=state;const view=restView(),closed=state==='closed',blocked=state!=='open';
 if(view)restDesk(closed?coverTone:scenes[active].color);
 if(!bowl&&state!=='open'){mesh?.end();curlView.hidden=true;}
 else if(state==='open')restPaper();
 window.PorcelainFolio.holdInserts(blocked);
 parkCamera(view);document.documentElement.dataset.binding=state;
 if(state==='open'&&active>0)window.PorcelainFolio.visit(active-1);opener.inert=!closed;
 if(mast&&!blocked&&mast.parentNode!==tools)tools.append(mast);
 if(blocked){tips.open=false;if(mast?.parentNode===tools)mastHome.after(mast);}
 tools.inert=blocked;navRail.inert=blocked;roots.inert=blocked;cap.inert=blocked;colophon.inert=blocked;fieldNote.inert=blocked;stageArea.tabIndex=view?0:-1;
 stageArea.setAttribute('aria-describedby',(closed?'folio-open-hint ':'')+'folio-gestures folio-keys');
 stageArea.setAttribute('aria-label',closed?'青花立体书封面':blocked?'青花立体书':'青花立体书：'+scenes[active].name+'。'+scenes[active].note);
}
let bindT=spreadOpen;
function paintBinding(t){
 bindT=clamp01(t);followDesk(coverTone,scenes[active].color,bindT);const u=bindT*(1.20-.20*bindT);
 // The leaves pull the platform up on their shared bisector. Finish the
 // lid travel before the tall cross-folds and the moving carriages unlock.
 const gallery=scenes[active].gallery;
 spreadOpen=gallery?u*u*u*(10-15*u+6*u*u):smooth(clamp01(bindT/.72));
 const seated=!bowl&&!gallery&&spreadOpen===1;
 if(!seated&&stage.hasAttribute('data-bed'))mesh?.end();
 bindingPose();
 const rise=bindT===1?1:clamp01(gallery?(bindT-.52)/.48:(bindT-.56)/.44);
 unfold(0,rise);unfold(1,rise);
 // Once the boards meet the table only the paper cutouts are still rising.
 if(seated&&mesh?.base(scenes,active,active,active*leafGauge,fullDepth,tilt,false,rise<=window.PorcelainSpreads.printAt)){
  curlView.hidden=false;
 }
}
function animateBinding(open,goHome=false){
 cancelAnimationFrame(coverFrame);cancelAnimationFrame(opening);
 const start=performance.now(),from=bindT,to=open?1:0,duration=motion.matches?0:Math.abs(to-from)*(open?1430:active===0?1320:1060);
 const keyboardOpen=document.activeElement===opener,view=open?readingView:jacketView,home=open?readingHome:jacketHome;
 // A history reversal can head back to the adjusted camera before the hinge
 // has landed. Ease that destination home too, but never reframe a cancelled drag.
 const rewind=goHome&&(view.pitch!==home.pitch||view.yaw!==home.yaw||view.zoom!==home.zoom)?{...view}:null;
 coverState(open?'opening':'closing');
 const tick=now=>{
  const p=duration?clamp01((now-start)/duration):1;
  if(rewind){const w=1-smooth(p);for(const key of ['pitch','yaw','zoom'])view[key]=home[key]+(rewind[key]-home[key])*w;}
  paintBinding(from+(to-from)*p);
  if(p<1){coverFrame=requestAnimationFrame(tick);return;}
  coverFrame=0;coverState(open?'open':'closed');
  if(!open&&goHome){window.inkReader?.show(0);opener.focus({preventScroll:true});}
  else if(open&&keyboardOpen)(stage.querySelector('.contents-page a')||read).focus({preventScroll:true});
 };
 tick(start);
}
function openVolume(fromHistory=false){if(coverMode==='open'||coverMode==='opening')return;clearGesture();if(!fromHistory&&!location.hash)history.pushState(null,'','#contents');animateBinding(true,true);}
function closeVolume(fromHistory=false){if(scenes[active].id==='intro'&&stage.classList.contains('river-night'))bundles[0]?.insert?.endVisit?.();if(!fromHistory&&location.hash)history.pushState(null,'',location.href.split('#')[0]);if(coverMode==='closed'||coverMode==='closing')return;clearGesture();window.inkReader?.stop();showRead(false);animateBinding(false,true);}
opener.onclick=()=>openVolume();
const homeButton=navRail.querySelector('.return-cover');homeButton.hidden=false;homeButton.addEventListener('click',()=>closeVolume());
const curl=paper.curl(turning,mesh);
const bundles=[[],[]],panelCache=[new Map(),new Map()];
// Construct each leaf once, off stage. Warming a leaf does not visit the
// chapter, start any movement, or detach the reader's current inserts.
function preparePanel(k,i){
 const cache=panelCache[k];if(cache.has(i))return cache.get(i);
 const s=scenes[i],p=el('div','floor-panel '+(k?'right':'left')),bundle=[];
 if(!k&&!i)p.classList.add('on-pastedown');else paper.skin(p,k,s,i);
 if(k&&s.id==='intro')p.classList.add('cnl-leaf');
 if(s.id==='contents')bundle.insert=window.PorcelainContents.mount(p,k);
 else if(s.gallery&&window.PorcelainInvitation)bundle.insert=window.PorcelainInvitation.mount(p,k,paper);
 else if(window.PorcelainSpreads)bundle.insert=window.PorcelainSpreads.mount(p,s,i,paper,k);
 else for(const item of s.items)if((item[1]<0?0:1)===k){
  if(k&&item[0]===s.louver&&window.PorcelainLouver)bundle.louver=window.PorcelainLouver.mount(p,paper);
  else piece(p,item,k,bundle,s);
 }
 const entry={panel:p,bundle};cache.set(i,entry);return entry;
}
function makePanel(k,i){
 if(pair[k]===i)return;
 const {panel,bundle}=preparePanel(k,i);
 bundles[k].insert?.detach();bundles[k].lastAmount=undefined;
 if(panels[k])panels[k].replaceWith(panel);else roots.append(panel);
 panels[k]=panel;bundles[k]=bundle;pair[k]=i;
 if(k&&scenes[i].id==='intro'){
  bowlReceiver=panel;panel.style.setProperty('--cnl-shadow',String(Math.max(0,lastSiteShade)));
 }
}
// One panel per idle slice. A new destination supersedes the old queue, so
// a fast reversal cannot build unrelated artwork while a sheet is in flight.
let warmJob=0;
function warmLeaves(i,targets){
 const job=++warmJob,queue=[];
 for(const n of new Set(targets))if(scenes[n]&&n!==i){
  for(const k of n>i?[1,0]:[0,1])if(!panelCache[k].has(n))queue.push([k,n]);
 }
 const next=()=>{
  if(!queue.length)return;
  const run=()=>{
   if(job!==warmJob||active!==i||progress!==null)return;
   preparePanel(...queue.shift());next();
  };
  if(window.requestIdleCallback)requestIdleCallback(run,{timeout:450});else setTimeout(run,48);
 };
 next();
}
// From the contents the reader can jump past both warmed neighbours.
function anticipate(e){
 const link=e.target.closest('a[data-turn]');if(!link||progress!==null||coverMode!=='open')return;
 const i=active,to=Number(link.dataset.turn);if(!scenes[to]||to===i)return;
 if(e.relatedTarget instanceof Node&&link.contains(e.relatedTarget))return;
 mesh?.primeTurn(scenes,i,to);warmLeaves(i,[to,i+1,i-1]);
}
for(const event of ['pointerover','focusin']){
 roots.addEventListener(event,anticipate);navRail.addEventListener(event,anticipate);
}
function syncStudyKey(open,id){studyKey.hidden=false;studyKey.textContent=open?'收拢纹带 ←':'展开纹带 →';studyKey.setAttribute('aria-expanded',String(open));studyKey.setAttribute('aria-controls',id);}
studyKey.addEventListener('click',()=>{if(progress===null&&coverMode==='open')scenes[active].control?.toggle();});
function caption(i){
 if(titleIndex===i)return;titleIndex=i;const s=scenes[i];stage.dataset.chapter=s.id;document.documentElement.toggleAttribute('data-gallery-spread',Boolean(s.gallery));
 ordinal.textContent=i?`第${'一二三四五六七'[i-1]}章`:'卷首';chapterName.textContent=s.role.replace(/　/g,' ');
 heading.replaceChildren(...(s.lines.length?s.lines:[s.note]).map(line=>pick('span','',null,line)));leftCopy.textContent=(s.louver&&window.PorcelainLouver&&s.pullHint)||s.left;plateLabel.hidden=!i;plateNo.textContent=i?two(i):'';credit.textContent=s.figureTitle;tips.open=false;
 if(s.control)syncStudyKey(s.control.open,s.control.id);else{studyKey.hidden=true;studyKey.removeAttribute('aria-controls');}
 fieldKicker.textContent='页边笔记　/　'+two(i);fieldTitle.textContent=s.sideTitle;fieldText.textContent=s.right;
 // The last spread uses the existing cover control in the navigation rail.
 shortcut.hidden=!s.href||s.href==='#';
 if(!shortcut.hidden){entryLabel.textContent=s.go;shortcut.setAttribute('href',s.href);shortcut.title=s.status?s.status+' · '+s.go:s.go;}
 else{shortcut.removeAttribute('href');entryLabel.textContent='';shortcut.removeAttribute('title');}
 if(coverMode==='open')stageArea.setAttribute('aria-label','青花立体书：'+s.name+'。'+s.note+(window.PorcelainTheatres.guide[s.id]?.[1]||''));
}
function unfold(p,a){const base=bundles[p];if(base.lastAmount===a)return;base.lastAmount=a;base.louver?.fold(a);base.insert?.fold(a,(caseAngle+tilt)/2,progress!==null);for(const f of base){const t=smooth((a-f.delay)/(1-f.delay));f.el.style.setProperty('--rise',((pocket()?87:77)*t).toFixed(2)+'deg');const alpha=smooth((t-.035)/.34);f.el.style.opacity=alpha.toFixed(3);f.shadow.style.opacity=(.28*alpha).toFixed(3);f.el.parentElement.style.visibility=alpha<.002?'hidden':'visible';}}
// Project the flying sheet's span onto the two printed banks. A lifted sheet
// has a wide penumbra; at contact its shadow draws back against the paper.
function castShadow({lt,lb,rt,rb,peak},air){
 const softness=Math.min(58,5+.115*peak);
 function shade(veil,top,bottom){
  // In outward-facing coordinates x=top+(bottom-top)*y/H is the projected
  // edge. Keep its cached 16px penumbra on that line, stretching with height.
  const m=(bottom-top)/paper.H,k=softness/16;
  veil.style.transform=`matrix(${k.toFixed(4)},0,${m.toFixed(4)},1,${(top-2048*k).toFixed(3)},0)`;
  veil.style.opacity=(air*.21).toFixed(3);
 }
 shade(shadowSkins[0],-lt,-lb);shade(shadowSkins[1],rt,rb);
}
function ready(i,initial=false){
 // Only a committed departure primes a fresh visit. A curled bank may have
 // already been detached or reattached several times while scrubbing.
 if(active!==i)for(const bank of panelCache)bank.get(active)?.bundle.insert?.endVisit?.();
 const arriving=initial&&i>0&&coverMode==='open'&&!motion.matches&&!scenes[i].gallery;
 actions.inert=false;restDesk(mixTone(coverTone,scenes[i].color,smooth(bindT)),initial);progress=null;active=i;indexMix=+(i===0);heldLeaf=null;framing=0;pose();mesh?.end(!bowl&&coverMode==='open');
 if(mesh){
  const warmInk=()=>{if(active===i&&progress===null)mesh.warm(scenes,i);};
  if(initial)warmInk();else if('requestIdleCallback' in window)requestIdleCallback(warmInk,{timeout:400});else setTimeout(warmInk,80);
 }
 warmLeaves(i,[i+1,i-1]);
 stackPose(i);foldBias=.78;cancelAnimationFrame(opening);curlView.hidden=turning.hidden=true;
 for(let k=0;k<2;k++){makePanel(k,i);unfold(k,arriving?0:1);}
 roots.inert=coverMode!=='open';boundBowl(i===0);caption(i);
 if(coverMode==='open'&&i>0)window.PorcelainFolio.visit(i-1);
 stage.removeAttribute('data-phase');
 window.PorcelainFolio.holdInserts(coverMode!=='open');
 if(!i)window.PorcelainContents.refresh();
 if(coverMode!=='open'){unfold(0,0);unfold(1,0);}
 else if(arriving){
  const start=performance.now();const enter=now=>{
   if(progress!==null||coverMode!=='open')return;
   const t=clamp01((now-start)/850);unfold(0,t);unfold(1,t);
   if(t<1)opening=requestAnimationFrame(enter);else{restPaper();stage.dispatchEvent(new Event('paper-settled'));}
  };opening=requestAnimationFrame(enter);
 }else restPaper();
}
function draw(from,to,p){
 if(progress===null){
  window.PorcelainFolio.holdInserts(true);
  actions.inert=true;roots.inert=true;tips.open=false;
  cancelAnimationFrame(opening);mesh?.primeTurn(scenes,from,to);
 }
 progress=p;const fw=to>from,shared=!!bowl&&(from===0||to===0);
 // The invitation needs a little more clearance than the other pop-ups.
 // A legacy binding-mounted landmark, if loaded, follows the flying sheet.
 const liftAt=scenes[from].gallery ? .25 : shared ? (from===0 ? 0 : .08) :  .23,
       landAt=scenes[to].gallery ? .75 : shared ? (to===0 ? 1 : .92) :  .77;
 const v=clamp01((p-liftAt)/(landAt-liftAt)),t=.74*v+.26*smooth(v);
 // The desk changes with the moving sheet only. Its colour is constant while
 // the cuts fold and rise, so neither end needs a full-screen crossfade.
 followDesk(scenes[from].color,scenes[to].color,t);
 const mix=from===0?1-smooth(t):to===0?smooth(t):0;
 const changed=indexMix!==mix;indexMix=mix;
 if(!shared||p<=liftAt||p>=landAt){
  const retreat=Math.sin(Math.PI*t),frame=shared?0:retreat*retreat;
  if(framing!==frame||changed){heldLeaf=null;framing=frame;pose();}
 }else if(changed)pose();
 let captionPage=p<.51?from:to;
 const transfer=shared?(from===0?smooth((p-landAt)/(1-landAt)):smooth(p/liftAt)):t;
 const leaves=from+(to-from)*transfer;
 const base=(l,r,flying,pressed)=>!bowl&&mesh?.base(scenes,l,r,leaves*leafGauge,fullDepth,tilt,flying,pressed);
 if(p<=liftAt||p>=landAt){
  const starting=p<=liftAt,id=starting?from:to,phase=starting?'fold':'rise';
  if(stage.dataset.phase!==phase){stage.dataset.phase=phase;turning.hidden=true;}
  const amount=shared&&id===0?1:starting?1-p/liftAt:(p-landAt)/(1-landAt);
  for(let k=0;k<2;k++){makePanel(k,id);unfold(k,amount);}
  if(base(id,id,false,scenes[id].gallery?amount===0:amount<=window.PorcelainSpreads.turnPrintAt))curlView.hidden=false;
  else{stackPose(leaves,from,to,transfer);boundBowl(id===0);}
 }else{
  if(stage.dataset.phase!=='turn'){stage.dataset.phase='turn';mesh?.endBound();curlView.hidden=turning.hidden=false;}
  const l=fw?from:to,r=fw?to:from;
  makePanel(0,l);makePanel(1,r);for(let k=0;k<2;k++)unfold(k,0);
  base(l,r,true,true);
 // The first model and the flying leaf use the same glue sample and the same
 // depth buffer (or the same CSS 3D space). Other spreads draw only the leaf.
 const sweep=Math.sin(Math.PI*t);
 const sheet=curl(scenes,from,to,t,tilt,foldBias,shared?window.PorcelainBowl.shoe:0,shared?frameMounted:null);
 if(shared){const reach=bowl.sheet(sheet.crease,sheet.glue);siteShade(1-sheet.crease*sheet.crease,reach);
  // Keep the landmark's label with the visible fold, in either direction.
  captionPage=sheet.crease<.80?0:(fw?to:from);
 }else{bowl?.hide();siteShade(0);}
 if(!stage.hasAttribute('data-bed')){stackPose(leaves,from,to,transfer);castShadow(sheet,sweep);}
 }
 caption(captionPage);}

// Pointer events only update targets. One paint per animation frame, even on
// high-rate mice; the same time constant feels consistent on 60/120 Hz screens.
const minZoom=.80,maxZoom=1.35;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
let aimYaw,aimPitch,aimZoom,camFrame=0,camTime=0,returning=false;
function aim(y,p,z=aimZoom,home=false){
 const view=restView();if(!view)return;
 const ny=clamp(y,-42,42),np=clamp(p,view===jacketView?0:30,75),nz=clamp(z,minZoom,maxZoom);
 if(ny===aimYaw&&np===aimPitch&&nz===aimZoom)return;
 aimYaw=ny;aimPitch=np;aimZoom=nz;returning=home;
 if(!camFrame){camTime=performance.now();camFrame=requestAnimationFrame(cameraTick);}
}
// Screen-space inputs: decreasing yaw carries the near edge to the right.
// Use the near edge on both sides of the hinge: pull down to stand the book
// up; push up to lay it flatter. The mapping must not flip on the first page.
function orbitBy(right,down){
 aim(aimYaw-right,aimPitch-down);
}
function cameraTick(now){
 camFrame=0;const view=restView();if(!view)return;
 const dt=clamp(now-camTime,1,64);camTime=now;
 const k=motion.matches?1:1-Math.exp(-dt/(returning?86:32));
 view.yaw+=(aimYaw-view.yaw)*k;view.pitch+=(aimPitch-view.pitch)*k;view.zoom+=(aimZoom-view.zoom)*k;
 const moving=Math.abs(view.yaw-aimYaw)>.025||Math.abs(view.pitch-aimPitch)>.025||Math.abs(view.zoom-aimZoom)>.001;
 if(!moving){view.yaw=aimYaw;view.pitch=aimPitch;view.zoom=aimZoom;}
 pose();if(!curlView.hidden)mesh?.reproject();if(moving)camFrame=requestAnimationFrame(cameraTick);
}
function resetView(){
 const view=restView();if(!view)return;
 const home=view===jacketView?jacketHome:readingHome;aim(home.yaw,home.pitch,home.zoom,true);
}
function parkCamera(view){
 // Freeze the last displayed pose when the hinge takes over. At rest only the
 // hidden endpoint is reset, so scrubbing back cannot erase the starting view.
 cancelAnimationFrame(camFrame);camFrame=0;if(!view)return;
 aimYaw=view.yaw;aimPitch=view.pitch;aimZoom=view.zoom;
 if(view===jacketView)Object.assign(readingView,readingHome);else Object.assign(jacketView,jacketHome);
}
pocketQuery.addEventListener('change',size);
// Only the exhibition receives the wheel. Leave browser pinch/Ctrl+wheel,
// horizontal scrolling and the separate reading panel to their native owners.
stageArea.addEventListener('wheel',e=>{
 if(detailMix||!restView()||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY)||document.documentElement.classList.contains('reading-chapter'))return;
 e.preventDefault();const unit=e.deltaMode===1?16:e.deltaMode===2?stageArea.clientHeight:1;
 aim(aimYaw,aimPitch,aimZoom*Math.exp(-clamp(e.deltaY*unit,-180,180)*.0015));
},{passive:false});
stageArea.addEventListener('keydown',e=>{
 if(detailMix||!restView()||e.target!==stageArea||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||drag)return;
 if(e.key==='0')resetView();
 else if(e.key==='+'||e.key==='=')aim(aimYaw,aimPitch,aimZoom*1.10);
 else if(e.key==='-')aim(aimYaw,aimPitch,aimZoom/1.10);
 else if(e.shiftKey&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
  orbitBy(e.key==='ArrowLeft'?-6:e.key==='ArrowRight'?6:0,e.key==='ArrowUp'?-5:e.key==='ArrowDown'?5:0);
 }else return;
 e.preventDefault();
});
window.inkStage={ready,draw,get binding(){return coverMode},openVolume,closeVolume,clearGesture,paperFocus};document.documentElement.classList.add('scene-edition');
let ignoreDragClick=false,pageFrame=0;
// The browser picks the transformed paper facets or binding itself. The world,
// cast shadow and upright artwork are not a rectangular hit box for the book.
const paperAt=target=>target?.closest('.floor-panel,.page-bank');
stageArea.addEventListener('click',e=>{
 if(detailMix&&!e.target.closest('.gallery-envelope-key')){e.preventDefault();e.stopImmediatePropagation();window.PorcelainInvitation?.leaveFocus();return;}
 if(e.target.closest('[data-paper-control]'))return;
 if(e.detail&&ignoreDragClick){e.preventDefault();e.stopImmediatePropagation();return;}
 if(coverMode==='closed'&&paperAt(e.target))openVolume();
},true);
stageArea.addEventListener('dblclick',e=>{if(restView()&&!ignoreDragClick&&!paperAt(e.target)){e.preventDefault();resetView();}});
function clearGesture(cancelCard=true){
 const d=drag;drag=null;if(cancelCard&&d?.mode==='gallery')d.gallery.finish(true,d.card);delete stageArea.dataset.drag;cancelAnimationFrame(pageFrame);pageFrame=0;
 if(d&&stageArea.hasPointerCapture(d.id))stageArea.releasePointerCapture(d.id);
 return d;
}
function paintDrag(){pageFrame=0;const d=drag;if(!d?.moved)return;
 if(d.mode==='gallery')d.gallery.scrub(d.p);
 else if(d.mode==='unseal'||d.mode==='hinge'){if(!motion.matches)paintBinding(d.p);}
 else if(d.kind==='turn')window.inkReader?.drag(d.held?.to??(active+d.dir),d.p);
 else if(d.kind==='cover'&&!motion.matches)paintBinding(1-d.p);
}
function track(d,dx,dy){
 if(d.mode==='orbit'){
  // Incremental deltas let a hand reverse immediately, even at a rotation limit.
  orbitBy((dx-d.dx)*.14,(dy-d.dy)*.12);d.dx=dx;d.dy=dy;return;
 }
 if(d.mode==='gallery'){d.p=clamp01(d.p-(dy-d.dy)/d.card.span);d.dy=dy;}
 else if(d.mode==='hinge'){d.p=clamp01(d.start-dx/d.span);}
 else if(d.mode==='unseal'){d.distance=Math.max(0,-dx);d.p=Math.pow(clamp01(d.distance/d.span),.78);}
 else if(d.held){d.dir=d.held.dir;d.kind='turn';d.p=clamp01(d.held.p-dx*d.dir/d.span);}
 else{
  const dir=dx<0?1:-1;
  if(!d.dir||(Math.abs(dx)>7&&dir!==d.dir)){
   if(d.kind==='cover'){paintBinding(1);coverState('open');}else if(d.kind==='turn')window.inkReader?.stop();
   d.dir=dir;const to=active+dir;d.kind=to<0?'cover':to>=scenes.length?'limit':'turn';
   if(d.kind==='cover')coverState('scrubbing');else if(d.kind==='turn')foldBias=d.grip;
  }
  d.p=clamp01(Math.max(0,-dx*d.dir)/d.span);
 }
 if(!pageFrame)pageFrame=requestAnimationFrame(paintDrag);
}
stageArea.addEventListener('pointerdown',e=>{
 if(detailMix||!e.isPrimary||e.button!==0||drag||e.target.closest('button,[data-paper-control]'))return;
 const surface=paperAt(e.target),moving=active===0&&surface&&(coverMode==='opening'||coverMode==='closing')&&!motion.matches;
 if(!restView()&&!moving)return;
 ignoreDragClick=false;const mode=moving?'hinge':!surface?'orbit':coverMode==='closed'?'unseal':'page';
 // The drag starts on the actual paper, in its unprojected local coordinates.
 const localY=e.offsetY;
 const g=clamp(2*localY/paper.H-1,-1,1),grip=Math.sign(g)*Math.max(0,(Math.abs(g)-.12)/.88);
 drag={id:e.pointerId,mode,gallery:mode==='page'&&e.target.closest('.gallery-box')?bundles[0]?.insert?.gesture:null,resumeOpen:coverMode==='opening',x:e.clientX,y:e.clientY,dx:0,dy:0,slop:e.pointerType==='touch'?8:5,
  grip,span:clamp(stageArea.clientWidth*.43,110,610),
  dir:0,kind:null,moved:false,noTap:false,p:0,lastX:e.clientX,lastT:performance.now(),vx:0};
 // Delay capture so a genuine tap still reaches the cover.
});
window.addEventListener('pointermove',e=>{
 const d=drag;if(!d||e.pointerId!==d.id)return;
 if(!e.buttons&&e.pointerType==='mouse'){endDrag(e,true);return;}
 const dx=e.clientX-d.x,dy=e.clientY-d.y,now=performance.now();
 if(!d.moved){
  if(Math.hypot(dx,dy)<d.slop)return;
  d.noTap=true;
  if(d.gallery&&d.mode==='page'){const x=Math.abs(dx),y=Math.abs(dy);if(Math.max(x,y)<Math.min(x,y)*1.16&&Math.max(x,y)<2*d.slop)return;
   if(y>x){d.card=d.gallery.begin();if(!d.card){clearGesture();return;}d.p=d.card.start;d.mode='gallery';}else d.gallery=null;}
  if(d.mode!=='orbit'&&d.mode!=='gallery'&&(Math.abs(dx)<d.slop||Math.abs(dx)<Math.abs(dy)*.75||(d.mode==='unseal'&&dx>=0)))return;
  d.moved=true;stageArea.dataset.drag=d.mode==='gallery'?'gallery':d.mode==='orbit'?'orbit':'page';
  if(d.mode==='hinge'){cancelAnimationFrame(coverFrame);coverFrame=0;d.start=bindT;coverState('scrubbing');}
  else if(d.mode==='unseal')coverState('unsealing');else if(d.mode==='page')d.held=window.inkReader?.catchTurn();
  stageArea.setPointerCapture(e.pointerId);
 }
 track(d,dx,dy);const dt=now-d.lastT;
 if(dt>=2){d.vx=.6*(e.clientX-d.lastX)/dt+.4*d.vx;d.lastX=e.clientX;d.lastT=now;}
},true);
function endDrag(e,cancel=false){
 const d=drag;if(!d||(e.pointerId!=null&&d.id!==e.pointerId))return;
 if(d.moved&&!cancel)track(d,e.clientX-d.x,e.clientY-d.y);
 cancelAnimationFrame(pageFrame);if(d.moved&&d.mode!=='orbit')paintDrag();
 ignoreDragClick=d.noTap||cancel;clearGesture(false);
 // Touch browsers may suppress the synthetic click immediately after an orbit.
 // Handle a stationary cover tap here; consume any later compatibility click.
 if(!ignoreDragClick&&d.mode==='unseal'&&e.pointerType==='touch'&&coverMode==='closed'&&paperAt(document.elementFromPoint(e.clientX,e.clientY))){
  ignoreDragClick=true;openVolume();return;
 }
 if(d.mode==='gallery'){d.gallery.finish(cancel,d.card);return;}
 if(!d.moved||d.mode==='orbit')return; // keep the released camera angle
 if(d.mode==='hinge'){
  const speed=performance.now()-d.lastT<110?d.vx:0;
  const reopen=cancel?d.resumeOpen:d.p-clamp(speed*125/d.span,-.23,.23)>.5;
  if(reopen)openVolume();else closeVolume();return;
 }
 if(d.mode==='unseal'){if(!cancel&&d.distance>Math.min(72,d.span*.26))openVolume();else animateBinding(false);return;}
 const speed=performance.now()-d.lastT<110?-d.dir*d.vx:0,len=d.p*d.span;
 const projected=d.p+clamp(speed*125/d.span,-.23,.23);
 const commit=!cancel&&(d.kind==='cover'?len>=Math.min(76,d.span*.26)||len>22&&speed>.28:
  d.p>.035&&(projected>=.40||len>28&&speed>.70));
 if(d.kind==='turn')window.inkReader?.release(commit,speed/d.span);
 else if(d.kind==='cover'){if(commit)closeVolume();else animateBinding(true);}
}
window.addEventListener('pointerup',e=>endDrag(e),true);window.addEventListener('pointercancel',e=>endDrag(e,true),true);
stageArea.addEventListener('lostpointercapture',e=>{if(e.target===stageArea)endDrag(e,true);});
window.addEventListener('blur',()=>endDrag({},true));document.addEventListener('visibilitychange',()=>{if(document.hidden)endDrag({},true);});
stageArea.addEventListener('dragstart',e=>e.preventDefault());

const ix=Math.max(0,[...document.querySelectorAll('#book-deck>.spread')].findIndex(n=>'#'+n.id===location.hash));window.inkStage.ready(ix,true);coverState(coverMode);size();bindingPose();
})();
