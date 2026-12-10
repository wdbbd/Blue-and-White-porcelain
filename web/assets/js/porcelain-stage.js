(() => {
'use strict';
const main=document.querySelector('.exhibition'), book=document.querySelector('#book');
if(!main || !window.PorcelainPaper || !CSS.supports('transform-style','preserve-3d'))return;
const paper=window.PorcelainPaper;
const motion=matchMedia('(prefers-reduced-motion:reduce)'), H='assets/img/hall/';
const el=(tag,cls,base)=>{const n=document.createElement(tag); if(cls)n.className=cls;if(base)base.append(n);return n;};
const scenes=[
 {name:'一器见青蓝',en:'PORCELAIN LANDSCAPE',color:'#87aeb2',mark:'青花入卷',note:'山水为景，花盘与胆瓶立于水岸。',floor:'mountain',items:[['mount',-170,-132,425,186,-7],['mount',157,-119,315,156,8],['plate',-109,-18,181,181,-15],['bottle',104,-8,118,226,13],['bloom',-258,35,95,79,14],['wave',-35,60,270,79,8],['wave',205,55,151,52,-14]],label:['釉下钴蓝','从花盘读到胆瓶'],href:'modules/gallery/index.html',go:'看制瓷工序'},
 {name:'瓷胎上的三层',en:'INSIDE THE GLAZE',color:'#9bbaa9',mark:'胎料釉',note:'从陶土、钴料到透明釉，逐层读懂蓝色。',floor:'wares',items:[['shelf',-208,-96,215,145,-15],['jar',-230,6,80,85,0],['jar',-157,12,55,62,12],['slab',-53,-8,145,110,-9],['cobalt',76,-29,112,109,12],['glaze',195,-65,133,151,18],['bottle',245,36,65,111,8]],label:['素坯 · 钴料 · 透明釉','青花的三个层次'],href:'modules/gallery/index.html',go:'认识制瓷工序'},
 {name:'同一抹蓝的来路',en:'A JOURNEY IN COBALT',color:'#8fa7bf',mark:'千年青史',note:'沿着商路与时间，看元、明、清的器物。',floor:'mountain',items:[['mount',-143,-126,380,159,-6],['mount',187,-124,296,132,8],['sail',-203,-34,144,139,-18],['gate',159,-75,143,112,9],['yuan',-113,28,128,124,-14],['ming',39,6,145,141,5],['qing',194,36,110,109,14],['wave',-251,58,134,46,-11]],label:['元 / 明 / 清','沿时间走廊前行'],href:'modules/timeline/immersive/walk/index.html',go:'走进时间长廊'},
 {name:'瓷上的莲池',en:'A GARDEN OF MOTIFS',color:'#91b7a6',mark:'纹以载意',note:'花、鱼、山水，各有一层寓意。',floor:'fish',items:[['mount',146,-120,338,159,7],['lotus',-135,-102,257,208,-10],['leaf',-234,-19,126,109,-20],['bloom',-71,6,132,121,4],['fish',100,43,141,78,12],['leaf',233,-12,101,120,22],['wave',22,62,180,45,9]],label:['莲叶与游鱼','读出纹样里的祝愿'],href:'modules/library/index.html#all',go:'去资料库看纹样'},
 {name:'窑火初开',en:'INSIDE THE KILN YARD',color:'#c49e85',mark:'入火成瓷',note:'窑炉、作坊与匣钵，合成一座小小窑场。',floor:'mountain',items:[['mount',-136,-139,400,156,-7],['workshop',-196,-36,176,127,-14],['sidewall',95,-66,112,133,58],['kiln',74,-23,272,185,5],['jar',-180,37,81,75,-5],['jar',-111,46,48,56,9],['logs',210,52,96,48,16],['jar',233,13,55,73,12]],label:['窑火与匣钵','八道工序中的最后一关'],href:'modules/gallery/index.html#craft',go:'动手体验制瓷'},
 {name:'下一笔，交给你',en:'THE PORCELAIN STUDIO',color:'#a9a7bc',mark:'续写青花',note:'把器型、纹样与留白，带进自己的创作。',floor:'lotus',items:[['screen',-162,-104,191,157,-19],['screen2',21,-107,165,147,9],['shelf',208,-82,133,135,19],['vase',-162,11,113,159,-10],['bottle',40,10,110,191,7],['jar',192,37,76,83,14],['brush',-262,46,106,40,-18]],label:['器型 × 纹样 × 留白','写下你的第一笔'],href:'modules/ai/index.html',go:'去 AI 工坊创作'}
];
const vec=(vb,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${body}</svg>`;
const ink='#294d68', mid='#698ba1', cream='#efe3c8', dark='#2a4761', gold='#b99360';
const drawings={
 shelf:vec('0 0 180 145',`<path fill="#835c40" d="M5 135V8L172 2v134l-8 4V13L15 18v116z"/><path fill="#b49371" d="m15 48 149-4v9L15 58zm0 42 149-4v9l-149 4z"/>${[20,50,85,117].map((x,i)=>`<path fill="${i%2?mid:cream}" stroke="${ink}" stroke-width="2" d="M${x} 46v-5q-5-9 2-15v-6h9v6q7 7 2 15v5zM${x+6} 85q-9-13-3-20h18q4 10-4 20z"/>`).join('')}`),
 jar:vec('0 0 84 86',`<path fill="${cream}" stroke="${ink}" stroke-width="2" d="M19 11q22-7 46 0v7q15 11 11 35T61 79q-19 7-38 0Q0 52 9 29l10-12z"/><ellipse cx="42" cy="12" rx="24" ry="6" fill="#748c9a" stroke="${ink}"/><path fill="none" stroke="${ink}" stroke-width="4" d="M12 34q29 13 60 0M14 62q25 12 55 1"/><path fill="none" stroke="${mid}" stroke-width="3" d="M13 48q8-14 16 0t16 0 16 0 11-2"/>`),
 slab:vec('0 0 144 100',`<path fill="#a48064" d="M4 60 99 11l42 24v37l-95 25L4 78z"/><path fill="#e0c6a0" d="m4 60 96-46 41 22-93 40z"/><path fill="#c8a987" d="m48 76 93-40v13L48 89z"/><path d="m18 59 76-35m-54 26 22 7" stroke="#a38666" fill="none"/>`),
 cobalt:vec('0 0 120 100',`<path fill="#1d456b" stroke="${ink}" stroke-width="2" d="M1 82 24 36l23-10 19 10L86 3l17 10 15 53-10 29-85 3z"/><path fill="#7395a7" d="m24 36 23-10-7 45-24 11zM86 3l17 10-3 46-23 12z"/><path fill="#426a8d" d="m40 71 26-35 11 35-15 20zm60-12 18 7-10 29-23-12z"/>`),
 glaze:vec('0 0 130 147',`<path fill="#b9d4d3" stroke="#618796" stroke-width="2" d="m11 24 92-21 17 113-93 28z"/><path fill="none" stroke="#eff4da" stroke-width="3" d="m29 44 52-16m-45 28 40-12m-37 69 47-14"/><path fill="#789eac" d="m103 3 5 3 17 112-5-2z"/>`),
 sail:vec('0 0 154 134',`<path fill="#836247" d="m5 96 142 2-21 25-85 5z"/><path stroke="#9a704b" stroke-width="4" d="M77 6v98m27-69v66"/><path fill="#e0ba82" stroke="#967555" d="M74 7Q35 22 18 78l56 14zm9 10q22 8 43 59l-43 14z"/><path fill="none" stroke="#a18560" d="m34 49 39 9m-47 8 47 10m11-31 29 9"/>`),
 gate:vec('0 0 152 118',`<path fill="#aa765b" d="M20 55h112v61h-26V78H49v38H22z"/><path fill="${dark}" d="M3 61q45-7 71-46 28 36 76 41l-10 10H14z"/><path fill="${mid}" d="M20 56q34-11 54-35 21 23 52 32z"/><path fill="#d7ae7d" d="M19 66h118v9H19z"/>`),
 leaf:vec('0 0 135 124',`<path fill="none" stroke="#516f64" stroke-width="4" d="m73 123-9-56"/><path fill="#819c8d" stroke="#4f736c" stroke-width="2" d="M3 42Q12 17 39 13q21-23 43-6 32-3 44 23 21 33-10 54-29 13-48-14l3-23q-12 31-38 27Q4 71 3 42z"/><path fill="none" stroke="#bcd0b1" stroke-width="2" d="m68 48-49-2m49 2L34 23m34 25 11-35m-11 35 43-21m-43 21 44 13"/>`),
 fish:vec('0 0 150 74',`<path fill="#b8cfd1" stroke="${ink}" stroke-width="2" d="M5 25q23-6 31 9 43-44 106-3-31 45-101 17Q24 69 3 63l14-23z"/><path fill="${mid}" d="m50 27 27-23 27 12-22 11zm22 25 13 17 17-17z"/><path fill="none" stroke="${ink}" stroke-width="2" d="m51 36 10 9 10-11 10 11 11-12m-26 12 11 7 9-10m24-17q-11 13 0 25"/><circle cx="122" cy="31" r="3" fill="${dark}"/>`),
 workshop:vec('0 0 185 130',`<path fill="#e0ccaa" stroke="#7f7567" d="M14 53h148v75H14z"/><path fill="#b19777" d="m162 53 19-16v75l-19 16z"/><path fill="#547484" d="M1 53 37 8l134-6 13 33-21 21z"/><path d="m14 47 31-34m-8 35 31-37m-4 37 34-39m1 37 34-39" stroke="#8c9e9f" stroke-width="3"/><path fill="#64594e" d="M28 72h29v54H28zm66-2h48v35H94z"/><path d="M118 71v33m-22-17h43" stroke="#ddbb90" stroke-width="2"/>`),
 sidewall:vec('0 0 140 130',`<path fill="#ab8462" d="M1 16 67 2l70 24v100H1z"/><path fill="none" stroke="#c5a27b" d="M2 41h133M2 61h133M2 82h133M2 103h133m-94-81v20m34 0v20m-34 0v20m34 0v21"/>`),
 logs:vec('0 0 99 55',`<g fill="#a46f49" stroke="#694b39" stroke-width="2">${[0,1,2,3,4].map((_,i)=>`<path d="m${3+i*12} ${34-(i%2)*12} 30-15 16 6-30 18z"/><ellipse cx="${12+i*12}" cy="${39-(i%2)*12}" rx="10" ry="7" fill="#d1ac76"/>`).join('')}</g>`),
 brush:vec('0 0 105 42',`<path d="m4 33 77-23 3 6-77 24z" fill="#a98155"/><path d="m79 10 20-8-5 11-12 4z" fill="#344e62"/>`)
};
const images={mount:'stage-ridge.webp',wave:'book-waves-front.svg',bloom:'stage-bloom.webp',lotus:'book-ink-lotus.webp',plate:'rotation-plate.webp',bottle:'book-bottle.webp',vase:'book-vase.svg',kiln:'book-kiln.svg',yuan:'05-yuan.webp',ming:'02-xuande.webp',qing:'03-qing.webp',screen:'motifs/motif-13-t.jpg',screen2:'motifs/motif-3-t.jpg'};
const stage=el('section','paper-theatre');stage.setAttribute('aria-label','可转动视角的青花立体书');main.insertBefore(stage,book);
stage.style.setProperty('--folio-h',paper.H+'px');
const skyFade=el('div','stage-sky-fade',stage);skyFade.setAttribute('aria-hidden','true');let lastSky='',skyAnimation;
function colorSky(color){if(color===lastSky)return;skyAnimation?.cancel();stage.style.backgroundColor=color;if(lastSky&&!motion.matches){skyFade.style.backgroundColor=lastSky;skyAnimation=skyFade.animate?.([{opacity:1},{opacity:0}],{duration:450,easing:'ease-out'});}lastSky=color;}
const cap=el('div','stage-caption',stage);const folio=el('small','',cap),heading=el('strong','',cap);
const chapterSummaries=['白瓷上的一笔蓝，为什么摸不到笔痕？','白胎托住笔墨，钴料画出青蓝，透明釉护住纹样。','从元到明清，比较盘沿的留白与笔墨。','鱼、莲与牡丹，让祝愿藏进日常器物。','从素坯到成瓷，最后一关在窑火。','选一只器型，为它画下属于你的青花。'];const sceneNote=pick('p','scene-note',cap,'');
const actions=el('div','caption-actions',cap);const read=pick('button','read-chapter',actions,'读本页');const shortcut=el('a','chapter-portal',actions);read.type='button';read.setAttribute('aria-expanded','false');read.setAttribute('aria-controls','book');const dismiss=pick('button','dismiss-chapter',book,'收起导读 ×');dismiss.type='button';const showRead=(v,focus=false)=>{document.documentElement.classList.toggle('reading-chapter',v);read.setAttribute('aria-expanded',String(v));book.inert=!v;if(v)dismiss.focus({preventScroll:true});else if(focus)read.focus({preventScroll:true});};read.onclick=()=>showRead(read.getAttribute('aria-expanded')!=='true',true);dismiss.onclick=()=>showRead(false,true);showRead(false);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.documentElement.classList.contains('reading-chapter')&&!document.querySelector('dialog[open]'))showRead(false,true);});
const help=pick('p','stage-help',stage,'书页上左右拖动翻页 · 书外拖动调整视角');help.id='folio-gestures';
pick('span','wheel-hint',help,' · 滚轮缩放');pick('span','reset-hint',help,' · 双击空白复位');
const fieldNote=el('aside','field-note',stage);pick('small','',fieldNote,'看瓷笔记');const fieldText=el('p','',fieldNote);
const stageArea=el('div','theatre-viewport',stage);stageArea.tabIndex=0;stageArea.setAttribute('role','group');
const keyHelp=pick('span','',stage,'聚焦书本后，左右方向键翻页，Shift 加方向键转动，+ 和 − 缩放，0 恢复默认视角和大小。');keyHelp.hidden=true;keyHelp.id='folio-keys';
stageArea.setAttribute('aria-describedby','folio-gestures folio-keys');
const rig=el('div','theatre-rig',stageArea), world=el('div','theatre-world',rig);
// The flying leaf gets its own compositing plane. No stationary ink can
// be depth-sorted in front of it while the upright pieces are folded away.
const curlView=el('div','curl-viewport',stage),curlRig=el('div','curl-rig',curlView),curlWorld=el('div','curl-world',curlRig);curlView.setAttribute('aria-hidden','true');curlView.hidden=true;
const mesh=motion.matches||typeof DOMMatrixReadOnly==='undefined'?null:window.PorcelainSheet?.(curlView,paper);
const ground=el('div','stage-contact',world); const cover=el('div','stage-cover',world);
const pocketQuery=matchMedia('(max-width:760px) and (orientation:portrait)');const pocket=()=>pocketQuery.matches;
const homePitch=()=>pocket()?38:39;
let panels=[], progress=null, yaw=0, pitch=homePitch(), scale=1, zoom=1, active=0, opening=0, drag=null;
function pick(tag,cls,parent,txt){const n=el(tag,cls,parent);n.textContent=txt;return n;}
const clamp01=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp01(x);return x*x*(3-2*x)};
let pair=[-1,-1], titleIndex=-1, foldBias=.78;
const topRail=document.querySelector('.site-header'),navRail=document.querySelector('.book-nav');
let openScale=1,openShift=0,airScale=1,airShift=0,framing=0;
function pose(){
 const closed=1-spreadOpen,arc=Math.sin(Math.PI*spreadOpen);
 const fit=openScale+(airScale-openScale)*framing,shift=openShift+(airShift-openShift)*framing;
 const k=scale*(1+(fit-1)*spreadOpen)*zoom*(1+(pocket()?.30:-.10)*closed)*(1-.24*arc);
 const y=scale*(-46*closed+67*arc)+shift*spreadOpen;
 const xform=`translateY(${y}px) scale3d(${k},${k},${k}) rotateX(${pitch-closed*(pocket()?19:9)-arc*7}deg) rotateZ(${yaw-closed*8}deg) translateX(${-225*closed}px)`;
 curlWorld.style.transform=world.style.transform=xform;mesh?.camera(xform);
}
function frameTurn(amount){if(framing===amount)return;framing=amount;pose();}
function size(){
 const r=stageArea.getBoundingClientRect();if(!r.width||!r.height)return;
 const portrait=pocket(),half=paper.H/2,rigY=rig.offsetTop,origin=portrait?.47:.32;
 scale=Math.min(r.width/(portrait?1010:1090),r.height/(portrait?615:675));
 const eye=Math.round(scale*1860);curlView.style.perspective=stageArea.style.perspective=eye+'px';stage.style.setProperty('--lens-y',origin*100+'%');
 const nav=navRail.getBoundingClientRect(),top=topRail.getBoundingClientRect().bottom-r.top+9;
 const bottom=portrait?r.height*.635-6:(nav.height?nav.top-r.top:r.height-(r.height<=600?48:Math.max(78,r.height*.12)))-9;
 const p=homePitch()*Math.PI/180,c=Math.cos(p),sn=Math.sin(p),width=r.width-(portrait?16:Math.max(30,r.width*.06));
 const widthFit=width/(2*(paper.W+5)+width*((half+5)*sn+28*c)/eye);
 const bound=(y,z,line)=>y*c-z*sn+(line-origin*r.height)*(y*sn+z*c)/eye;
 const lower=bound(half+8,-20,bottom),swept=bound(-half-30,418,top);
 // Frame the *resting* paper separately. Only when the flying edge needs room
 // does the lens ease out, with the front board pinned above the chapter rail.
 const travel=Math.max(.16,Math.min(widthFit,(bottom-top)/(lower-swept)));
 const restTop=portrait?top:Math.max(top+12,r.height*.235);
 const rest=Math.max(.16,Math.min(widthFit,travel*(portrait?1:1.18),(bottom-restTop)/(lower-bound(-half,25,restTop))));
 const center=portrait?r.height*.46:Math.max(rigY,top+(bottom-top)*.54);
 const restY=Math.min(center,bottom-rest*lower);
 openScale=rest/scale;openShift=restY-rigY;airScale=Math.min(rest,travel)/scale;airShift=portrait?openShift:Math.max(top-airScale*scale*swept,Math.min(center,bottom-airScale*scale*lower))-rigY;
 mesh?.resize(r.width,r.height,rigY,origin,eye);pose();
}
const sizing=new ResizeObserver(size);for(const node of [stageArea,navRail,topRail])sizing.observe(node);
function piece(panel,[key,x,y,w,h,z],side,bundle){const mount=el('div','card-foot',panel);mount.style.left=(x+(side===0?450:0))+'px';mount.style.top=(y*1.16+paper.H*.425)+'px';mount.style.setProperty('--foot-z',paper.height(Math.abs(x)).toFixed(2)+'px');mount.style.setProperty('--cw',w+'px');mount.style.setProperty('--ch',h+'px');mount.style.setProperty('--yaw',z+'deg');const shadow=el('div','card-shadow',mount);const face=el('div','card-face card-'+key,mount);if(images[key]){const im=el('img','',face);im.alt='';im.draggable=false;im.src=H+images[key];}else face.innerHTML=drawings[key]||'';bundle.push({el:face,shadow,delay:clamp01((y+142)/230)*.24});}
const roots=el('div','theatre-pages',world);
// Two bounded shadow receivers share the leaf's compositing pass. Their cached
// gradients move with transforms: the stationary text never repaints for a shadow.
const shadowSkins=['left','right'].map(side=>el('i','sweep-veil',el('div','sweep-bank '+side,curlWorld)));
const turning=el('div','turn-strips',curlWorld);curlView.hidden=turning.hidden=true;
// The front board carries its own pastedown. Only leaves already turned can sit on it.
const tilt=3.2;
let spreadOpen=location.hash&&[...document.querySelectorAll('.spread')].some(n=>'#'+n.id===location.hash)?1:0;
let coverMode=spreadOpen?'open':'closed',coverFrame=0;
const casework=el('div','bound-case',world);
const leftBank=el('div','page-bank left',casework),rightBank=el('div','page-bank right',casework);
casework.setAttribute('aria-hidden','true');
const board=el('div','front-board',leftBank),cloth=el('div','inside-cloth',board);
const pastedown=el('div','cover-pastedown',cloth);
paper.setPrint(pastedown,'',scenes[0],0,false,false);
el('div','underboard',board);
for(const edge of ['fore','head','tail','joint'])el('i','board-rim '+edge,board);
const readStack=el('div','read-stack',leftBank);readStack.hidden=true;
for(const stack of [readStack,rightBank])for(const edge of ['front','fore','rear'])el('div','page-edge '+edge,stack);
el('div','endboard',rightBank);el('div','underboard',rightBank);
const leafGauge=3,fullDepth=leafGauge*scenes.length;
const leftProfile=paper.profile(readStack,false,leafGauge,scenes.length),rightProfile=paper.profile(rightBank,true,leafGauge,scenes.length);
let readLeaves=0,lastDepth=-1,paperGrowth=spreadOpen;
function stackPose(leaves=readLeaves){
 readLeaves=leaves;
 // When closing a later chapter the read leaves settle back into the book under the lid.
 const depth=Math.round(4*leafGauge*readLeaves*smooth(spreadOpen/.18))/4;
 if(depth!==lastDepth){lastDepth=depth;leftBank.style.setProperty('--stack-depth',depth+'px');rightBank.style.setProperty('--stack-depth',(fullDepth-depth)+'px');readStack.hidden=depth===0;}
 if(depth>0)leftProfile(paperGrowth,depth);
 rightProfile(paperGrowth,fullDepth-depth);
}
const bookShadow=el('div','binding-shadow',world);
const coverInfo=el('div','cover-intro',stage);pick('small','',coverInfo,'青花瓷数字展厅　/　卷首');pick('h1','',coverInfo,'一册读青花');pick('span','',coverInfo,'从胎土到窑火，六个纸上故事。');
const coverHint=pick('small','open-hint',coverInfo,'轻点或向左拖开封面 · 书外拖动调整视角');pick('span','wheel-hint',coverHint,' · 滚轮缩放');
const opener=pick('button','open-volume',stage,'翻开立体书　→');opener.type='button';
function bindingPose(){const q=1-spreadOpen;const a=tilt+(180-tilt*2)*q;world.style.setProperty('--left-angle',a+'deg');world.style.setProperty('--right-angle',-tilt+'deg');paperGrowth=smooth((spreadOpen-.54)/.46);world.style.setProperty('--paper-spring',Math.max(.003,paperGrowth).toFixed(4));stackPose();bookShadow.style.transform=`translate3d(${225*q}px,12px,-32px) scaleX(${1-q*.5})`;pose();}
function coverState(state){coverMode=state;document.documentElement.dataset.binding=state;opener.inert=state!=='closed';const blocked=state!=='open';document.querySelector('.book-nav').inert=blocked;roots.inert=blocked;cap.inert=blocked;}
let bindT=spreadOpen;
function paintBinding(t){bindT=clamp01(t);const u=bindT*(1.20-.20*bindT);spreadOpen=u*u*u*(10-15*u+6*u*u);bindingPose();const rise=smooth((bindT-.63)/.37);unfold(0,rise);unfold(1,smooth((bindT-.60)/.40));}
function animateBinding(open){cancelAnimationFrame(coverFrame);cancelAnimationFrame(opening);const start=performance.now(),from=bindT,to=open?1:0,duration=motion.matches?0:Math.abs(to-from)*(open?1430:1060);const keyboardOpen=document.activeElement===opener;coverState(open?'opening':'closing');const tick=now=>{const p=duration?clamp01((now-start)/duration):1;paintBinding(from+(to-from)*p);if(p<1){coverFrame=requestAnimationFrame(tick);return}coverFrame=0;coverState(open?'open':'closed');if(!open){window.inkReader?.show(0);opener.focus({preventScroll:true})}else if(keyboardOpen)read.focus({preventScroll:true});};tick(start);}
function openVolume(fromHistory=false){if(coverMode==='open'||coverMode==='opening')return;if(!fromHistory&&!location.hash)history.pushState(null,'','#intro');animateBinding(true);}
function closeVolume(fromHistory=false){if(!fromHistory&&location.hash)history.pushState(null,'',location.href.split('#')[0]);if(coverMode==='closed'||coverMode==='closing')return;clearGesture();window.inkReader?.stop();showRead(false);resetView();animateBinding(false);}
opener.onclick=()=>openVolume();
const homeButton=navRail.querySelector('.return-cover');homeButton.hidden=false;homeButton.addEventListener('click',()=>closeVolume());
const curl=paper.curl(turning,mesh);
const bundles=[[],[]],panelCache=[new Map(),new Map()];
function makePanel(k,i){if(pair[k]===i)return;pair[k]=i;const cached=panelCache[k].get(i);if(cached){panels[k].replaceWith(cached.panel);panels[k]=cached.panel;bundles[k]=cached.bundle;return;}const s=scenes[i];const p=el('div','floor-panel '+(k?'right':'left'));if(panels[k])panels[k].replaceWith(p);else roots.append(p);panels[k]=p;bundles[k]=[];
// The first left-hand print is glued to the board, not another curved sheet.
 if(k===0&&i===0)p.classList.add('on-pastedown');else paper.skin(p,k,s,i);
 if(k){const l=pick('a','floor-portal',p,s.go+' ↗');l.href=s.href;l.setAttribute('aria-label','从立体书进入：'+s.go);}
for(const item of s.items)if((item[1]<0?0:1)===k)piece(p,item,k,bundles[k]);panelCache[k].set(i,{panel:p,bundle:bundles[k]});}
function caption(i){if(titleIndex===i)return;titleIndex=i;const s=scenes[i];colorSky(s.color);folio.textContent=`青花瓷数字展厅   /   ${String(i+1).padStart(2,'0')} — 06`;heading.textContent=s.name;sceneNote.textContent=chapterSummaries[i];shortcut.textContent=s.go+' ↗';shortcut.href=s.href;fieldText.textContent=document.querySelectorAll('.reader-note p')[i].textContent;stageArea.setAttribute('aria-label','青花立体书：'+s.note);}
function unfold(p,a){const base=bundles[p];if(base.lastAmount===a)return;base.lastAmount=a;for(const f of base){const t=smooth((a-f.delay)/(1-f.delay));f.el.style.setProperty('--rise',((pocket()?87:77)*t).toFixed(2)+'deg');const alpha=smooth((t-.035)/.34);f.el.style.opacity=alpha.toFixed(3);f.shadow.style.opacity=(.28*alpha).toFixed(3);f.el.parentElement.style.visibility=alpha<.002?'hidden':'visible';}}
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
function ready(i,initial=false){progress=null;active=i;frameTurn(0);mesh?.end();
 if(mesh&&!motion.matches){const warmInk=()=>{if(active===i)mesh.warm(scenes,i)};if('requestIdleCallback' in window)requestIdleCallback(warmInk,{timeout:400});else setTimeout(warmInk,80);}
 stackPose(i);foldBias=.78;cancelAnimationFrame(opening);curlView.hidden=turning.hidden=true;for(let k=0;k<2;k++){makePanel(k,i);unfold(k,1);}roots.inert=coverMode!=='open';caption(i);stage.removeAttribute('data-phase');if(coverMode!=='open'){unfold(0,0);unfold(1,0);}if(initial&&coverMode==='open'&&!motion.matches){const start=performance.now();const enter=now=>{if(progress!==null)return;const t=clamp01((now-start)/850);unfold(0,.35+.65*t);unfold(1,.35+.65*t);if(t<1)opening=requestAnimationFrame(enter)};opening=requestAnimationFrame(enter);}}
function draw(from,to,p){cancelAnimationFrame(opening);progress=p;roots.inert=true;const fw=to>from;const liftAt=.065,landAt=.92;const v=clamp01((p-liftAt)/(landAt-liftAt));const t=.74*v+.26*smooth(v);
 // Under the first flying leaf there is still bare cover. Build the first
 // read edge as it lands; in reverse, remove it as that same leaf lifts.
 frameTurn(smooth(Math.min(1,Math.sin(Math.PI*t)/.79)));
 const transfer=from===0?smooth((p-landAt)/(1-landAt)):to===0?smooth(p/liftAt):t;
 stackPose(from+(to-from)*transfer);
 if(p<=liftAt||p>=landAt){const starting=p<=liftAt,id=starting?from:to;const phase=starting?'fold':'rise';if(stage.dataset.phase!==phase){stage.dataset.phase=phase;curlView.hidden=turning.hidden=true;}for(let k=0;k<2;k++){makePanel(k,id);unfold(k,starting?1-p/liftAt:(p-landAt)/(1-landAt));}}
 else{if(stage.dataset.phase!=='turn'){stage.dataset.phase='turn';curlView.hidden=turning.hidden=false;}makePanel(0,fw?from:to);makePanel(1,fw?to:from);for(let k=0;k<2;k++)unfold(k,0);
 const sweep=Math.sin(Math.PI*t);const sheet=curl(scenes,from,to,t,tilt,foldBias);castShadow(sheet,sweep);}
 caption(p<.51?from:to);}

// Pointer events only update targets. One paint per animation frame, even on
// high-rate mice; the same time constant feels consistent on 60/120 Hz screens.
const minZoom=.80,maxZoom=1.35;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
let aimYaw=yaw,aimPitch=pitch,aimZoom=zoom,camFrame=0,camTime=0,returning=false;
function aim(y,p,z=aimZoom,home=false){
 const ny=clamp(y,-30,30),np=clamp(p,30,63),nz=clamp(z,minZoom,maxZoom);
 if(ny===aimYaw&&np===aimPitch&&nz===aimZoom)return;
 aimYaw=ny;aimPitch=np;aimZoom=nz;returning=home;
 if(!camFrame){camTime=performance.now();camFrame=requestAnimationFrame(cameraTick);}
}
function cameraTick(now){
 camFrame=0;const dt=clamp(now-camTime,1,64);camTime=now;
 const k=motion.matches?1:1-Math.exp(-dt/(returning?86:32));
 yaw+=(aimYaw-yaw)*k;pitch+=(aimPitch-pitch)*k;zoom+=(aimZoom-zoom)*k;
 const moving=Math.abs(yaw-aimYaw)>.025||Math.abs(pitch-aimPitch)>.025||Math.abs(zoom-aimZoom)>.001;
 if(!moving){yaw=aimYaw;pitch=aimPitch;zoom=aimZoom;}
 pose();if(!curlView.hidden)mesh?.reproject();if(moving)camFrame=requestAnimationFrame(cameraTick);
}
function resetView(){aim(0,homePitch(),1,true);}
pocketQuery.addEventListener('change',()=>{resetView();size();});
// Only the exhibition receives the wheel. Leave browser pinch/Ctrl+wheel,
// horizontal scrolling and the separate reading panel to their native owners.
stageArea.addEventListener('wheel',e=>{
 if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY)||document.documentElement.classList.contains('reading-chapter'))return;
 e.preventDefault();const unit=e.deltaMode===1?16:e.deltaMode===2?stageArea.clientHeight:1;
 aim(aimYaw,aimPitch,aimZoom*Math.exp(-clamp(e.deltaY*unit,-180,180)*.0015));
},{passive:false});
stageArea.addEventListener('keydown',e=>{
 if(e.target!==stageArea||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||drag)return;
 if(e.key==='0')resetView();
 else if(e.key==='+'||e.key==='=')aim(aimYaw,aimPitch,aimZoom*1.10);
 else if(e.key==='-')aim(aimYaw,aimPitch,aimZoom/1.10);
 else if(e.shiftKey&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
  aim(aimYaw+(e.key==='ArrowLeft'?-6:e.key==='ArrowRight'?6:0),aimPitch+(e.key==='ArrowUp'?5:e.key==='ArrowDown'?-5:0));
 }else return;
 e.preventDefault();
});
window.inkStage={ready,draw,get binding(){return coverMode},openVolume,closeVolume,clearGesture};document.documentElement.classList.add('scene-edition');
let ignoreDragClick=false,pageFrame=0;
// The browser picks the transformed paper facets or binding itself. The world,
// cast shadow and upright artwork are not a rectangular hit box for the book.
const paperAt=target=>target.closest('.floor-panel,.page-bank');
stageArea.addEventListener('click',e=>{
 if(e.detail&&ignoreDragClick){e.preventDefault();e.stopImmediatePropagation();return;}
 if(coverMode==='closed'&&paperAt(e.target))openVolume();
},true);
stageArea.addEventListener('dblclick',e=>{if(!ignoreDragClick&&!paperAt(e.target)){e.preventDefault();resetView();}});
function clearGesture(){
 const d=drag;drag=null;delete stageArea.dataset.drag;cancelAnimationFrame(pageFrame);pageFrame=0;
 if(d&&stageArea.hasPointerCapture(d.id))stageArea.releasePointerCapture(d.id);
 return d;
}
function paintDrag(){pageFrame=0;const d=drag;if(!d?.moved)return;
 if(d.mode==='unseal'){if(!motion.matches)paintBinding(d.p);}
 else if(d.kind==='turn')window.inkReader?.drag(d.held?.to??(active+d.dir),d.p);
 else if(d.kind==='cover'&&!motion.matches)paintBinding(1-d.p);
}
function track(d,dx,dy){
 if(d.mode==='orbit'){
  // Incremental deltas let a hand reverse immediately, even at a rotation limit.
  aim(aimYaw+(dx-d.dx)*.14,aimPitch-(dy-d.dy)*.12);d.dx=dx;d.dy=dy;return;
 }
 if(d.mode==='unseal'){d.distance=Math.max(0,-dx);d.p=Math.pow(clamp01(d.distance/d.span),.78);}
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
 if(!e.isPrimary||e.button!==0||drag||!['closed','open'].includes(coverMode)||e.target.closest('button'))return;
 ignoreDragClick=false;const surface=paperAt(e.target);
 const mode=!surface?'orbit':coverMode==='closed'?'unseal':'page';
 // offsetY is in the hit face's local, unprojected coordinates, including at a
 // slanted viewing angle. The chapter link sits near the bottom of that face.
 const localY=e.offsetY+(e.target.closest('.floor-portal')?.offsetTop||0);
 const g=clamp(2*localY/paper.H-1,-1,1),grip=Math.sign(g)*Math.max(0,(Math.abs(g)-.12)/.88);
 drag={id:e.pointerId,mode,x:e.clientX,y:e.clientY,dx:0,dy:0,slop:e.pointerType==='touch'?8:5,
  grip,span:clamp(stageArea.clientWidth*.43,110,610),
  dir:0,kind:null,moved:false,noTap:false,p:0,lastX:e.clientX,lastT:performance.now(),vx:0};
 // Delay capture so a genuine tap still goes to the cover or original link.
});
window.addEventListener('pointermove',e=>{
 const d=drag;if(!d||e.pointerId!==d.id)return;
 if(!e.buttons&&e.pointerType==='mouse'){endDrag(e,true);return;}
 const dx=e.clientX-d.x,dy=e.clientY-d.y,now=performance.now();
 if(!d.moved){
  if(Math.hypot(dx,dy)<d.slop)return;
  d.noTap=true;
  if(d.mode!=='orbit'&&(Math.abs(dx)<d.slop||Math.abs(dx)<Math.abs(dy)*.75||(d.mode==='unseal'&&dx>=0)))return;
  d.moved=true;stageArea.dataset.drag=d.mode==='orbit'?'orbit':'page';
  if(d.mode==='unseal')coverState('unsealing');else if(d.mode==='page')d.held=window.inkReader?.catchTurn();
  stageArea.setPointerCapture(e.pointerId);
 }
 track(d,dx,dy);const dt=now-d.lastT;
 if(dt>=2){d.vx=.6*(e.clientX-d.lastX)/dt+.4*d.vx;d.lastX=e.clientX;d.lastT=now;}
},true);
function endDrag(e,cancel=false){
 const d=drag;if(!d||(e.pointerId!=null&&d.id!==e.pointerId))return;
 if(d.moved&&!cancel)track(d,e.clientX-d.x,e.clientY-d.y);
 cancelAnimationFrame(pageFrame);if(d.moved&&d.mode!=='orbit')paintDrag();
 ignoreDragClick=d.noTap||cancel;clearGesture();
 if(!d.moved||d.mode==='orbit')return; // keep the released view, including on the cover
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

const keys=el('div','motif-keys',document.querySelector('#motifs .leaf-body'));for(const b of document.querySelectorAll('#motifs .motif-set button')){const txt=b.querySelector('b').textContent;b.textContent=txt;b.className='';keys.append(b);}
document.querySelectorAll('#book-deck > .spread .leaf--left').forEach((leaf,i)=>{const box=el('section','printed-notes',leaf),n=paper.notes[i];pick('small','',box,'本页印记');for(const j of [0,3]){pick('b','',box,n[j]);pick('p','',box,n[j+1]+n[j+2]);}});
const ix=Math.max(0,[...document.querySelectorAll('#book-deck>.spread')].findIndex(n=>'#'+n.id===location.hash));window.inkStage.ready(ix,true);coverState(coverMode);size();bindingPose();
// Warm the local illustrations without blocking the cover's first paint.
const warm=()=>Object.values(images).forEach(file=>{const image=new Image();image.src=H+file;image.decode?.().catch(()=>{});});if('requestIdleCallback' in window)requestIdleCallback(warm,{timeout:1600});else setTimeout(warm,500);
})();
