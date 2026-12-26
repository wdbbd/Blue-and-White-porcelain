/* Shared paper stock, binding, edition marks and gestures. All articulation is sampled at the binding's
   progress, including when a reader reverses a turn or grabs it mid-flight. */
(() => {
'use strict';
const A=window.FolioArt;
const {blue,deep,cream,gold,red,group,rect,path,circle,text,times,svg,url}=A;
const clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v);};
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const pos=(x,y,body)=>group(`translate(${x} ${y})`,body);
const num=i=>String(i+1).padStart(2,'0');

// Persist by identity. The original bit positions belong to the reader's
// saved stamps, not to the current order of the leaves.
const chapters=[...document.querySelectorAll('#book-deck>.spread:not(#contents)')];
const savedIds=['intro','process','hall','centenary','studio','motifs','glossary'];
const slots=chapters.map(p=>1<<savedIds.indexOf(p.id));
let saved=0;
try{saved=Number(localStorage.getItem('qinghua:seals'))&127;}catch{}
let seals=slots.reduce((bits,slot,i)=>bits|((saved&slot)?1<<i:0),0);
const visit=i=>{
 if(!slots[i]||(seals&1<<i))return;
 seals|=1<<i;saved|=slots[i];
 try{localStorage.setItem('qinghua:seals',String(saved));}catch{}
 window.PorcelainSpreads?.refresh();
};
// Only a short name and a gesture belong on the leaf. The three entries
// stay in the outside rail and the accessible reading edition.
const cues={
 contents:'一卷瓷都 · 七章青花',
 intro:'拖船靠岸 · 点灯入夜',
 process:'下拉纸签 · 开窑见青',
 hall:'推开双扉 · 点选藏品',
 centenary:'上掀纸景 · 抽出邀函',
 studio:'横拨换瓶 · 点碟试色',
 motifs:'横拉红绳 · 擦拓卷心',
 glossary:'拖回瓷片 · 金线合瓷'
};
function print(s,leaf,right,{sleeve,raised}){
 const i=leaf-1; // The frontispiece is a physical leaf, never a numbered chapter.
 const accent=s.gallery?'#8f382e':'#984432',ink=s.gallery?'#743331':'#143d5e';
 const g=window.PorcelainGalleryPrint,half=right?450:0;
 let body=s.gallery?g.impression(right):rect(0,0,450,600,'url(#vellum)');
 // One continuous border and one caption, with the seam left free of type.
 body+=pos(-half,0,rect(16,16,868,568,'none','#b6a581')+rect(20,20,860,560,'none','#ded1b6'));
 if(s.gallery){
  body+=window.PorcelainSpreads.timelinePrint(right);
  if(right){if(sleeve)body+=g.plate(true);}
  else body+=g.dragCue(raised);
 }
 // Keep the paths off the other half of the sheet: only one copy of each impression.
 const lettering=window.PaperTitle;
 const caption=right?
  lettering(497,535,20,cues[s.id],accent,'start','note')+
  (leaf?text(845,s.gallery?541:566,13,num(i)+'  /  07',ink,'end'):''):
  lettering(403,539,s.gallery?23:35,leaf?s.lines[0]:document.querySelector('#book').dataset.bookTitle,ink,'end')+
  rect(221,504,27,47,'none',accent,2)+rect(224,507,21,41,'none',accent)+
  lettering(235,523,15,s.mark[0],accent,'middle','note')+lettering(235,542,15,s.mark[1],accent,'middle','note');
 body+=pos(-half,s.gallery?25:0,path('M72 527H202M698 527H828','none','#a68a5d',1.3)+A.scroll(139,530,.56,'#8d7654')+A.scroll(760,530,.56,'#8d7654')+caption);
 return svg(450,600,body);
}
function clasp(face){
 const clip=document.createElement('i');clip.className='jar-clasp';clip.title='点瓷瓶书扣翻开';
 clip.style.backgroundImage=url(svg(64,110,rect(28,37,45,44,'#9e703d',cream,3)+rect(26,41,45,36,deep,gold,2)+A.vase(0,6,.52)));face.append(clip);
 const vines=document.createElement('i');vines.className='binding-vines';vines.style.backgroundImage=url(svg(360,528,[0,1].map(i=>group(i?'translate(360 515) rotate(180)':'',(i?'':A.scroll(170,46,1.4,'#acbdbe'))+times(2,j=>group(`translate(${j?307:33} 50) rotate(${j?45:-45})`,A.lotus(0,0,1.1,'#e2c690','#375675'))))).join('')));face.append(vines);
}
function el(parent,cls,tag='div') {const n=document.createElement(tag);n.className=cls;parent.append(n);return n;}
// Keep the small surface map on the individual paper part. Its transform
// changes on a drag; its print does not. Never rebuild it in the frame loop.
// A single offline print of each die avoids parsing a new SVG document for
// every roof, tree and label when its chapter first lands. Include size and
// ink in the key: an edited plate automatically uses its live SVG instead.
function dieKey(w,h,ink){
 let key=2166136261;
 for(let j=0;j<ink.length;j++)key=Math.imul(key^ink.charCodeAt(j),16777619);
 return `${w}:${h}:${ink.length}:${(key>>>0).toString(36)}`;
}
function art(node,w,h,ink){
 // Put the tiny cut edge *inside* the print, never flatten a hinge with a CSS filter.
 if(node.matches('.scored-fin,.theatre-fin,.canvas-sail,.wheel-disc,.brush-stick,.pattern-fan,.roof-pleat,.fold-print')){
  ink=`<defs><filter id="edge" color-interpolation-filters="sRGB"><feDropShadow dx=".8" dy="1.6" stdDeviation=".65" flood-color="#693e19" flood-opacity=".64"/></filter></defs><g filter="url(#edge)">${ink}</g>`;
 }
 const key=dieKey(w,h,ink),print=window.PorcelainDies?.[key];
 node.style.backgroundImage=print?`url("data:image/webp;base64,${print}")`:url(svg(w,h,ink));
}
function stock(base,x,y,w,h,ink,cls='',label=''){
 const node=el(base,'cut-stock '+cls,label?'button':'div');
 Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
 if(ink)art(node,w,h,ink);
 if(label){node.type='button';node.dataset.paperControl='';node.setAttribute('aria-label',label);}
 return node;
}
// Only one clock owns the paper at a time. A half-open shutter, boat or
// flower stays where the hand left it while the leaf supplies its fold.
// Cancelling the turn resumes the remaining travel, not the elapsed wall time.
const drives=new Set();let held=false,frame=0;
function wake(){if(!held&&!frame&&drives.size)frame=requestAnimationFrame(step);}
function step(now){
 frame=0;
 // A completed flip can enqueue its return stroke; start it on the next frame.
 for(const drive of [...drives])if(drives.has(drive))drive.tick(now);
 wake();
}
function holdInserts(value){
 if(value===held)return;
 held=value;
 if(held){cancelAnimationFrame(frame);frame=0;return;}
 const now=performance.now();for(const drive of drives)drive.last=now;
 wake();
}
function tween(paint){
 let drive;
 function stop(){drives.delete(drive);drive=null;}
 function run(a,b,ms,end){
  stop();
  if(ms<=0||reduce.matches){paint(b);end?.();return;}
  let elapsed=0;
  drive={last:performance.now(),tick(now){
   elapsed+=Math.max(0,now-this.last);this.last=now;
   const v=reduce.matches?1:clamp(elapsed/ms);
   if(v===1)stop();
   paint(a+(b-a)*ease(v));if(v===1)end?.();
  }};
  drives.add(drive);paint(a);wake();
 }
 return {run,stop};
}
// Drag targets have their own capture. Normal taps and keyboard activation use
// the same state; no synthetic click is allowed to undo a completed pull.
function pull(key,axis,distance,paint,initial=0){
 let value=initial,goal=initial,hand=null,swallow=false;
 const apply=t=>{value=t;paint(t);key.setAttribute('aria-expanded',String(t>.5));};
 const anim=tween(apply);
 function go(t){goal=t;anim.run(value,t,155+415*Math.abs(t-value));}
 key.onpointerdown=e=>{if(e.button||hand||!e.isPrimary)return;
  anim.stop();swallow=false;const span=key.closest('.floor-panel').getBoundingClientRect().width;
  hand={id:e.pointerId,x:e.clientX,y:e.clientY,from:value,len:Math.max(40,span*distance)};
  key.setPointerCapture(e.pointerId);
 };
 key.onpointermove=e=>{if(!hand||hand.id!==e.pointerId)return;
  const dx=e.clientX-hand.x,dy=e.clientY-hand.y;
  if(Math.max(Math.abs(dx),Math.abs(dy))<=4&&!swallow)return;
  swallow=true;const d=(axis==='doors'||axis==='flip')?(hand.from>.5?-1:1)*Math.abs(dx):axis==='y'?dy:axis==='up'?-dy:dx;
  apply(clamp(hand.from+d/hand.len));
 };
 function drop(e,cancel){if(!hand||e.pointerId!==hand.id)return;const f=hand.from;hand=null;
  if(cancel)go(goal);else if(swallow)go(Math.abs(value-f)>.18?+(value>f):+(value>=.5));}
 key.onpointerup=e=>drop(e,false);key.onpointercancel=key.onlostpointercapture=e=>drop(e,true);
 key.onclick=e=>{if(swallow&&e.detail){swallow=false;return;}go(+(goal<.5));};
 key.onkeydown=e=>{if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();e.stopPropagation();go(+[axis==='up'?'ArrowUp':'ArrowDown','ArrowRight'].includes(e.key));};
 apply(initial);return {sync(v){if(!hand){anim.stop();goal=value=v;key.setAttribute('aria-expanded',String(v>.5));}},detach(){hand=null;},reset(){anim.stop();hand=null;goal=initial;apply(initial);}};
}
window.PorcelainFolio={chapters,clasp,visit,print,stock,pull,art,tween,holdInserts,ease,clamp,get seals(){return seals;}};
})();
