/* One little paper companion. The book supplies her marks and lines. On
   other pages the same performer quietly walks the margin, never the canvas. */
(()=>{
 'use strict';
 if(window.QingPuppet)return;
 const base=new URL('../',document.currentScript.src),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const root=document.getElementById('xq-assistant'),trigger=document.getElementById('xq-fab');
 if(!root||!trigger)return;
 const room=document.body.dataset.page||document.querySelector('[data-room]')?.dataset.room;
 const patterns=room==='library'&&new URLSearchParams(location.search).get('view')==='patterns';
 const page=document.getElementById('book-guide')?'book':patterns?'patterns':room||'timeline';
 const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
 function make(parent){
  const actor=document.createElement('button');actor.id='qing';actor.type='button';actor.setAttribute('aria-controls','xq-panel');actor.setAttribute('aria-expanded','false');
  actor.innerHTML='<span class="qing-shadow"></span><span class="qing-puppet" aria-hidden="true"><i></i><i></i><img alt="" draggable="false"></span><span class="qing-bubble"><b>小青 · 双击我，问 AI</b><span role="status" aria-live="polite"></span><span class="qing-nudge" aria-live="polite" hidden></span></span><span class="qing-ask" aria-hidden="true" title="双击小青唤起 AI，或直接点这里提问">双击问 AI</span>';
  actor.querySelector('img').src=new URL('img/hall/qing.svg',base).href;
  parent.append(actor);
  const tour=document.createElement('script');
  tour.src=new URL('js/qing-guide.js?v=kiln46',base).href;
  tour.dataset.room=page;document.head.append(tour);
  return actor;
 }
 function react(actor){
  if(reduce.matches||actor.hidden||actor.inert)return;
  const puppet=actor.querySelector('.qing-puppet');
  if(puppet.getAnimations().some(a=>a.id==='little-hop'))return;
  const hop=puppet.animate([{transform:'none'},{transform:'translateY(2px)',offset:.16},{transform:'translateY(-10px)',offset:.49},{transform:'translateY(1px)',offset:.82},{transform:'none'}],{duration:475,easing:'ease-in-out'});hop.id='little-hop';
 }
 // A locked guide still captures the gesture: swiping over her must neither
 // turn the leaf nor turn the pointer-up into a chat click.
 function hold(actor,{position,drop,activate,canDrag=()=>true}){
  let hand=null,moved=false,tap=0;
  // Give a second tap time to land on the puppet, not on the newly opened panel.
  function ask(){
   clearTimeout(tap);
   if(actor.inert||root.classList.contains('open'))return;
   react(actor);activate();
  }
  actor.addEventListener('pointerdown',e=>{
   if(e.button||!e.isPrimary||hand)return;
   clearTimeout(tap);const r=actor.getBoundingClientRect();moved=false;
   hand={id:e.pointerId,draggable:canDrag(),x:e.clientX,y:e.clientY,dx:e.clientX-r.x,dy:e.clientY-r.y};
   actor.setPointerCapture(e.pointerId);e.stopPropagation();
  });
  actor.addEventListener('pointermove',e=>{
   if(e.pointerId!==hand?.id)return;
   if(!moved&&Math.hypot(e.clientX-hand.x,e.clientY-hand.y)<6)return;
   moved=true;e.stopPropagation();
   if(!hand.draggable||!canDrag())return;
   actor.classList.remove('at-wheel');actor.classList.add('held');position(e.clientX-hand.dx,e.clientY-hand.dy);
  });
  function finish(e){
   if(e.pointerId!==hand?.id)return;
   hand=null;
   if(actor.classList.contains('held')){
    actor.classList.remove('held');
    if(e.type==='pointerup'&&canDrag())drop();
   }
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])actor.addEventListener(name,finish);
  actor.addEventListener('click',e=>{
   e.stopPropagation();clearTimeout(tap);
   if(moved&&e.detail)return;
   if(e.detail!==1||e.target.closest('.qing-ask'))ask();else tap=setTimeout(ask,290);
  });
  actor.addEventListener('dblclick',e=>{e.preventDefault();e.stopPropagation();if(!moved)ask();});
 }
 // The label moves with her, without changing her size or the drag anchor.
 function labelAt(actor,x,y){
  const cx=x+actor.offsetWidth/2;
  actor.style.setProperty('--ask-x',Math.round(clamp(cx,40,innerWidth-40)-cx)+'px');
  actor.classList.toggle('ask-above',y+actor.offsetHeight+26>innerHeight);
 }
 window.QingPuppet={make,hold,react,labelAt};
 if(page==='book')return;
 const style=document.createElement('link');style.rel='stylesheet';style.href=new URL('css/qing-puppet.css?v=kiln44',base).href;
 style.onload=mount;document.head.append(style);
 function mount(){
  if(document.getElementById('qing'))return;
  const actor=make(document.body),panel=document.getElementById('xq-panel'),hint=actor.querySelector('[role=status]');
  actor.className='qing-roamer';actor.dataset.at=page;
  trigger.hidden=true;trigger.tabIndex=-1;trigger.setAttribute('aria-hidden','true');root.classList.add('has-qing');
  const title=patterns?'纹样库':document.title.split(/[｜·]/)[0].trim();
  root.querySelector('.xq-title small').textContent=title+' · 青花问答';
  actor.title='双击小青唤起 AI，按住可拖动';actor.setAttribute('aria-label',actor.title+'，也可按回车提问');
  let stop=0,quiet=0,wander=0,place=null;
  try{const pos=JSON.parse(localStorage.getItem('qing:rest'));if(pos&&Number.isFinite(pos.x)&&Number.isFinite(pos.y))place=pos;}catch{}
  function say(text,ms=4000){window.QingPuppet.clearNudge?.();hint.textContent=text;actor.classList.add('speaking');clearTimeout(quiet);quiet=setTimeout(()=>actor.classList.remove('speaking'),ms);}
  if(page==='ai')window.QingPuppet.say=say;
  function move(x,y,walk=false){
   const w=actor.offsetWidth,h=actor.offsetHeight;
   x=clamp(x,9,innerWidth-w-9);y=clamp(y,9,innerHeight-h-10);
   labelAt(actor,x,y);const from=actor.getBoundingClientRect().left;
   actor.classList.toggle('speak-left',x+w/2>innerWidth/2);actor.classList.toggle('upward',y>141);
   actor.classList.toggle('look-left',x<from);actor.classList.toggle('walking',walk&&!reduce.matches);
   actor.style.transform=`translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`;
   clearTimeout(stop);stop=setTimeout(()=>actor.classList.remove('walking'),860);
   root.classList.toggle('dock-left',x<innerWidth/2);
  }
  // Beside the clay, not over the brush controls or firing chart. A manual drop still wins.
  const besideClay=()=>page==='gallery'&&innerWidth<=880;
  function home(walk=false){
   const w=innerWidth-actor.offsetWidth,h=innerHeight-actor.offsetHeight;
   if(!place&&page==='ai'&&document.getElementById('atelier')){
    const compact=innerWidth<=860;
    move(w-(compact?10:12),compact?Math.min(190,innerHeight*.34):Math.max(122,innerHeight-actor.offsetHeight-(innerHeight<=700?64:87)),walk);return;
   }
   if(!place&&besideClay()){move(w-10,Math.max(innerHeight*.29,143),walk);return;}
   move(place?w*place.x:w-24,place?h*place.y:h-(innerWidth<720?80:36),walk);
  }
  function wanderSoon(){
   clearTimeout(wander);if(place||reduce.matches||besideClay()||page==='ai')return;
   wander=setTimeout(()=>{
    if(!document.hidden&&!root.classList.contains('open')&&!actor.matches(':hover,:focus-visible,.held,.speaking,.nudging')&&!document.querySelector('dialog[open]')){
     const r=actor.getBoundingClientRect();
     const distance=Math.min(84,innerWidth*.16),left=innerWidth-r.right<52;
     move(left?r.x-distance:innerWidth-r.width-24,r.y,true);
    }
    wanderSoon();
   },12700);
  }
  hold(actor,{position:move,drop:()=>{
   const r=actor.getBoundingClientRect();place={x:r.left/Math.max(1,innerWidth-r.width),y:r.top/Math.max(1,innerHeight-r.height)};
   try{localStorage.setItem('qing:rest',JSON.stringify(place));}catch{}
   clearTimeout(wander);say('好，我就在这里。');
  },activate:()=>trigger.click()});
  const sync=()=>{
   const open=root.classList.contains('open'),wasOpen=actor.getAttribute('aria-expanded')==='true';panel.inert=!open;actor.setAttribute('aria-expanded',String(open));
   actor.classList.toggle('talking',open);
   if(open)actor.classList.remove('speaking');else if(wasOpen&&(panel.contains(document.activeElement)||document.activeElement===document.body))actor.focus({preventScroll:true});
  };
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']});
  actor.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!actor.matches('.walking,.speaking,.nudging,.talking'))say('按住可以拖动。想看全站玩法，点顶部「指南」。');});
  actor.addEventListener('focus',()=>{if(actor.matches(':focus-visible'))say('按回车键，和我聊聊。');});
  addEventListener('resize',()=>home());addEventListener('pageshow',e=>{if(e.persisted)home();});
  addEventListener('visibilitychange',()=>{if(!document.hidden)wanderSoon();});
  if(!place&&!reduce.matches){
   const x=innerWidth-actor.offsetWidth-Math.min(122,innerWidth*.30);
   move(x,innerHeight-actor.offsetHeight-(innerWidth<720?80:36));
  }
  if(page==='ai'&&document.getElementById('atelier')){
   // Give the wheel and its controls priority over the first-visit caption.
   document.getElementById('atelier').addEventListener('pointerdown',()=>actor.classList.remove('speaking'),{passive:true});
   if(!place)actor.classList.add('at-wheel');
  }
  if(page==='gallery')addEventListener('scroll',()=>actor.classList.remove('speaking'),{passive:true});
  home(!place);sync();wanderSoon();
  // The first-visit caption also works in editions without recordings.
  const intro=window.QingLines?.intros[page];
  if(intro){
   const key='qing:shown:'+page,show=()=>say(intro+' 顶部「指南」能看全站玩法。',Math.max(9800,intro.length*300));
   let first=true;
   try{first=!localStorage.getItem(key);if(first)localStorage.setItem(key,'yes');}catch{}
   if(first)show();
   window.QingAudio?.introduce(page,show);
  }
 }
})();
