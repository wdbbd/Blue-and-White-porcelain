/* 小青 is a screen-facing character. Only her feet are attached to the scene:
   pitch, perspective and zoom project the anchor, never distort the face or hint. */
(() => {
'use strict';
const $=selector=>document.querySelector(selector), stage=$('.paper-theatre'), assistant=$('#xq-assistant');
if(!stage||!assistant)return;
const motion=matchMedia('(prefers-reduced-motion:reduce)'), binding=document.documentElement;
const actor=window.QingPuppet.make(stage);
const hint=actor.querySelector('[role=status]'),quick=$('#xq-quick'),chat=$('#xq-body'),input=$('#xq-input');
const page=()=>binding.dataset.binding==='closed'?null:document.getElementById(stage.dataset.chapter);
const original=document.querySelector('#book-guide');
const river=window.RiverPilot(stage,actor,queue,'assets/img/hall/qing-light.svg?v=paper-story27');
const story=window.QingStory(stage,actor);
const title=()=>page()?.dataset.title||$('#book').dataset.bookTitle+' · 封面';
const notes=p=>[...p.querySelectorAll('.folio-terms li')].map(li=>({title:li.firstElementChild.textContent,meta:li.lastElementChild.textContent,desc:p.dataset.title}));
const terms=[...document.querySelectorAll('#book-deck>.spread')].flatMap(notes);
const guide=()=>page()?.dataset.prompt||'我是小青！点瓷瓶书扣，陪我去找一抹蓝。';
const otherGuide=()=>window.PorcelainTheatres.guide[page()?.id]?.[1]||'';
function instruction(){
 if(!page())return guide();
 if(page().id==='intro')return stage.classList.contains('river-night')?'我提灯，你点龙珠阁看日出。':$('.boat-key')?.dataset.leg==='end'?'到岸了！向左拖船返航。':'向右拖船，陪我去点灯。';
 return story.line()||guide();
}
const sound=window.QingAudio;
const chatting=()=>assistant.classList.contains('open');
function announce(){
 if(actor.inert||chatting())return;
 // The camera, flap and card move faster than a sentence. Let the adjacent
 // lines of that gesture finish, but never carry a cue to another leaf.
 const follow=['opening','open','reading'].includes(actor.dataset.sceneAction);
 sound?.say(hint.textContent,{follow});
}
// Only the settled spread supplies prompts. Half-turned leaves can reverse
// without changing the conversation, awarding a stamp or speaking twice.
let coverSpot=null,last='',raf=0,walkTimer=0;
// The balloon lives inside the moving button, never in the page mesh. Only
// choose its local side here; the existing walk/boat transforms carry both.
const balloon=hint.parentElement,header=$('.site-header'),nav=$('.book-nav');
const caption=$('.stage-caption'),notesRail=$('.field-note'),log=$('.contents-log');
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const canDrag=()=>binding.dataset.binding==='closed'&&!actor.inert;
function speakAt({x,y}){
 const w=stage.clientWidth,h=stage.clientHeight,origin=stage.getBoundingClientRect();
 const sw=actor.offsetWidth,sh=actor.offsetHeight,bw=balloon.offsetWidth,bh=balloon.offsetHeight;
 const scene=actor.dataset.at,compact=w<=760&&w<h,gap=compact?8:10;
 // Only a long walk needs the intermediate anchor. Reuse the existing frame
 // queue until the step ends; no polling when she stands still or turns a page.
 const walking=actor.classList.contains('walking');
 if(walking){const r=actor.getBoundingClientRect();x=r.x-origin.x;y=r.y-origin.y;queue();}
 window.QingPuppet.labelAt(actor,origin.left+x,origin.top+y);
 const head=x+sw*.5,mouth=y+sh*.42;
 const cap=caption.getBoundingClientRect(),rail=(scene==='contents'?log:notesRail).getBoundingClientRect();
 const sides=scene!=='cover'&&scene!=='contents'&&!compact&&cap.width<w*.4;
 const left=sides&&cap.width?cap.right-origin.left+8:8;
 const right=sides&&rail.width?rail.left-origin.left-8:w-8;
 const top=header.getBoundingClientRect().bottom-origin.top+4;
 const foot=nav.getBoundingClientRect();
 const bottom=compact&&rail.height&&scene!=='cover'?rail.top-origin.top-5:
  foot.height&&scene!=='cover'?foot.top-origin.top-6:h-7;
 const closeUp=stage.hasAttribute('data-envelope-view');
 const toLeft=(scene==='cover'&&coverSpot)||scene==='glossary'?head>w/2:
  scene==='cover'?!compact:['process','motifs','hall','intro'].includes(scene);
 const room=toLeft?x-left:right-x-sw;
 // Put the text below both faces of the exhibition insert, never on the
 // printed pull direction, and below the tools on a narrow portrait screen.
 const low=!closeUp&&scene!=='contents'&&scene!=='cover'&&
  (compact||scene==='centenary'||walking&&['motifs','glossary'].includes(scene));
 let direction,tx,ty,pin;
 if(low||room<bw+gap){
  const distance=scene==='intro'?Math.max(gap,sh*.43):gap;
  const below=(low&&compact)||y+sh+distance+bh<=bottom||y-bh-gap<top;
  direction=below?'below':'above';
  const start=scene==='contents'&&h<580?x:head-bw/2;
  const inset=clamp(start,left,right-bw);
  tx=clamp(inset,Math.max(6,head-bw+16),Math.min(w-bw-6,head-16));
  ty=below?Math.max(y+sh+4,Math.min(y+sh+distance,bottom-bh)):y-bh-gap;
  pin=head-tx;
 }else{
  direction=toLeft?'left':'right';tx=toLeft?x-bw-gap:x+sw+gap;
  const lineY=scene==='contents'?y+sh*(compact?.46:.81)-bh*.5:scene==='intro'?y+sh*(h<520?.85:.75):mouth-bh*.55;
  ty=clamp(lineY,top,Math.max(top,bottom-bh));
  pin=clamp(mouth-ty,13,bh-13);
 }
 if(balloon.dataset.side!==direction)balloon.dataset.side=direction;
 balloon.style.left=Math.round(tx-x)+'px';balloon.style.top=Math.round(ty-y)+'px';
 balloon.style.setProperty('--pin',Math.round(pin)+'px');
}
function position(){
 raf=0;if(actor.hidden||actor.inert)return;
 const w=stage.clientWidth,h=stage.clientHeight,sw=actor.offsetWidth,sh=actor.offsetHeight;
 const compact=w<=760&&w<h,scene=page();
 if(!w||!sw)return;
 // Only the cover has a user-selected spot. An open spread always owns her feet.
 if(scene){
  const anchor=scene.id==='intro'?river.place():story.place(compact);
  if(anchor)speakAt(anchor);
  return;
 }
 if(coverSpot){placeOnCover(coverSpot.x,coverSpot.y);return;}
 const origin=stage.getBoundingClientRect(),f=$('.front-board .underboard').getBoundingClientRect();
 const top=header.getBoundingClientRect().bottom-origin.top;
 const x=compact?12:f.left-origin.left-sw*.28,y=compact?f.bottom-origin.top-sh*.3:f.bottom-origin.top-sh*.97;
 const px=Math.round(clamp(x,9,w-sw-8)),py=Math.round(clamp(y,top+4,h-sh-62));
 actor.style.transform=`translate3d(${px}px,${py}px,0)`;
 speakAt({x:px,y:py});
}
function queue(){if(!raf&&!actor.inert)raf=requestAnimationFrame(position);}
function update(){
 const closed=binding.dataset.binding==='closed';
 const busy=!!stage.dataset.phase||(!closed&&binding.dataset.binding!=='open');
 if(busy){
  if(!actor.inert){window.QingPuppet.clearNudge?.();river.stop();story.leave();clearTimeout(walkTimer);sound?.stop();
   actor.classList.remove('walking');actor.classList.add('departing');actor.inert=true;}
  return;
 }
 const scene=closed?'cover':stage.dataset.chapter,changed=last!==scene;
 if(changed){river.stop();story.leave();}
 const step=story.sync(scene);
 if(changed||actor.inert||step){
  clearTimeout(walkTimer);const walk=step&&!motion.matches;
  actor.classList.toggle('on-cover',closed);
  actor.title='双击小青唤起 AI'+(closed?'，按住可以拖动':'');
  actor.classList.toggle('walking',walk);actor.classList.remove('departing');actor.inert=false;
  if(walk)walkTimer=setTimeout(()=>{actor.classList.remove('walking');queue();},740);
  last=scene;actor.dataset.at=scene;
 }
 const current=instruction();
 if(changed||hint.textContent!==current){
  window.QingPuppet.clearNudge?.();
  // Break at punctuation without adding whitespace to the live region or voice cue.
  const parts=current.split(/(?<=[，。！？])/);
  hint.replaceChildren(...parts.flatMap((part,i)=>i?[document.createElement('wbr'),part]:[part]));
  if(!motion.matches)balloon.animate([{opacity:0,scale:'.94'},{opacity:1,scale:'1'}],{duration:195,easing:'ease-out'});
  actor.setAttribute('aria-label',actor.title+'。'+current);
  const list=page()?notes(page()).map(n=>n.title):['青花瓷','景德镇'];
  quick.replaceChildren(...['这一页怎么玩？',...list.slice(0,2)].map((s,i)=>{const b=document.createElement('button');b.type='button';b.dataset.q=i?`请讲讲${s}`:s;b.textContent=s;return b;}));
  $('.xq-title small').textContent=title();announce();
 }
 queue();
}
// Pass only a paper selection on a same-tab visit. It is consumed once by the clay wheel.
document.addEventListener('click',e=>{
 if(page()?.id!=='studio'||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||!e.target.closest('.chapter-portal,#studio .spread-portal'))return;
 try{sessionStorage.setItem('porcelain:from-book',JSON.stringify(window.PorcelainCraft.choice));}catch{}
});
function talk(){original.click();}
function placeOnCover(x,y){
 const top=header.getBoundingClientRect().bottom-stage.getBoundingClientRect().top;
 x=clamp(x,6,stage.clientWidth-actor.offsetWidth-6);
 y=clamp(y,top+4,stage.clientHeight-actor.offsetHeight-8);
 coverSpot={x,y};
 actor.style.transform=`translate3d(${x}px,${y}px,0)`;speakAt(coverSpot);
}
window.QingPuppet.hold(actor,{
 canDrag,activate:talk,drop:queue,
 position(x,y){const box=stage.getBoundingClientRect();placeOnCover(x-box.x,y-box.y);}
});
const monitor=new MutationObserver(update);
monitor.observe(stage,{attributes:true,attributeFilter:['data-phase','data-chapter','data-tip','data-leg','data-kiln','data-gate','data-joined','data-done','data-pose','data-state','data-envelope-view'],subtree:true});
monitor.observe(binding,{attributes:true,attributeFilter:['data-binding']});
new MutationObserver(update).observe(stage,{attributes:true,attributeFilter:['class']});
new MutationObserver(queue).observe($('.theatre-world'),{attributes:true,attributeFilter:['style']});
const layout=new ResizeObserver(queue);layout.observe(stage);layout.observe(balloon);
stage.addEventListener('paper-settled',queue);
new MutationObserver(()=>{
 const open=chatting();
 if(open===(actor.getAttribute('aria-expanded')==='true'))return;
 actor.setAttribute('aria-expanded',String(open));sound?.stop();
 if(open&&chat.childElementCount===1)sound?.say(chat.firstElementChild.textContent);
 if(!open&&!actor.inert)sound?.remember(hint.textContent);
 if(!open&&document.activeElement===document.body)actor.focus({preventScroll:true});
}).observe(assistant,{attributes:true,attributeFilter:['class']});
// The shared chat, fallback search and the book's own local answers all
// insert one completed node. Never narrate the question, typing dots or source.
if(sound)new MutationObserver(records=>{
 if(!chatting())return;
 for(const record of records)for(const node of record.addedNodes){
  if(node.nodeType!==1)continue;
  if(node.matches('.xq-msg.me'))sound?.stop();
  if(node.matches('.xq-msg.ai')&&!node.querySelector('.xq-typing')){
   const reply=node.cloneNode(true);reply.querySelector('.xq-src')?.remove();
   sound?.say(reply.textContent.trim());
  }
 }
}).observe(chat,{childList:true});
update();
// Use the site's existing chat panel, model configuration and transport. Give
// the model the currently visible controls, not future or hidden chapters.
const api=window.LIB_AI;
if(api){
 const ask=api.ask.bind(api);
 api.ask=(q,corpus=[])=>{
  const p=page(),choice=window.PorcelainCraft.choice,context=[{title:'小青的寻瓷记',meta:`我和读者一起画一件青花瓷，当前器形：${choice.shape}，青料：${choice.colour}，拓印：${choice.motif||'还未拓印'}。`},{title:title(),meta:(p?.querySelector('.left-copy').textContent||'翻开青花立体书')},
   {title:'当前机关操作',meta:[...new Set([guide(),otherGuide(),instruction()])].join(' ')},...(p?notes(p):[])];
  return ask(q,[...context,...corpus]);
 };
}
function localAnswer(q){
 if(/我(们)?(选|画|做|拓)|哪种青料|什么瓶型/.test(q)){
  const c=window.PorcelainCraft.choice;return `我们的${c.shape}用的是${c.colour}。`+(c.motif?`卷心拓下了${c.motif}。`:'还可以去第五章，拓一幅喜欢的纹样。');
 }
 if(/目录|从哪开始|怎么选章/.test(q))return '从封面翻开就是目录。点章名直达，也可以用书下方的「目录」随时翻回来。';
 if(/怎么玩|这[个一]?[页章]|怎么(操作|打开|玩|翻|拉|推|触发|用)|如何(操作|打开|翻|使用)|机关|提示/.test(q))return `${title()}。${[...new Set([guide(),otherGuide(),instruction()].filter(Boolean))].join(' ')}`;
 if(/建军|百年|邀请函|特展|信封/.test(q))return '第 03 跨页是建军百年特展《山河入瓷》。2027 年 8 月 1 日是中国人民解放军建军一百周年纪念日。点开红信封，向右抽出邀请函，就能从信末进入预展厅。';
 if(/展馆|主厅/.test(q))return '第 06 跨页是主展馆，推开青花门就能看到展柜。第 03 跨页的邀请函则通往建军百年特展厅。';
 const found=terms.map(n=>{let score=q.includes(n.title)?100:0;for(let i=1;i<q.length;i++){const pair=q.slice(i-1,i+1);if(n.title.includes(pair))score+=4;else if(n.meta.includes(pair))score++;}return {...n,score};}).sort((a,b)=>b.score-a.score)[0];
 if(found.score>=2||/景德镇|龙珠阁/.test(q))return `${found.title} · ${found.meta}`;
}
function reply(e){
 if(api?.online())return;
 const q=(e.type==='submit'?input.value:e.target.closest('button')?.dataset.q)?.trim();if(!q)return;
 const answer=localAnswer(q);if(!answer)return;
 e.preventDefault();e.stopImmediatePropagation();input.value='';
 for(const [role,content] of [['me',q],['ai',answer]]){
  const n=document.createElement('div');n.className='xq-msg '+role;n.textContent=content;chat.append(n);
  if(role==='ai'){const label=document.createElement('span');label.className='xq-src';label.textContent='— 立体书 · 本地讲解';n.append(label);}
 }
 chat.scrollTop=chat.scrollHeight;input.focus({preventScroll:true});
}
$('#xq-form').addEventListener('submit',reply,true);quick.addEventListener('click',reply,true);
})();
