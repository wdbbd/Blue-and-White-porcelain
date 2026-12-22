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
const title=()=>page()?.dataset.title||'青花有章 · 封面';
const notes=p=>[...p.querySelectorAll('.folio-terms li')].map(li=>({title:li.firstElementChild.textContent,meta:li.lastElementChild.textContent,desc:p.dataset.title}));
const terms=[...document.querySelectorAll('#book-deck>.spread')].flatMap(notes);
const guide=()=>page()?.dataset.prompt||'我是小青！点瓷瓶书扣，陪我去找一抹蓝。';
const otherGuide=()=>window.PorcelainTheatres.guide[page()?.id]?.[1]||'';
function instruction(){
 if(!page())return guide();
 if(page().id==='intro')return stage.classList.contains('river-night')?'我提灯，你点龙珠阁看日出。':$('.boat-key')?.dataset.leg==='end'?'到岸了！向左拖船返航。':'向右拖船，陪我去点灯。';
 return story.line()||guide();
}
const speak='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
let sound=false,voice;
function announce(){if(!sound||!speak)return;if(voice)speechSynthesis.cancel();voice=new SpeechSynthesisUtterance(hint.textContent);voice.lang='zh-CN';voice.rate=1;speechSynthesis.speak(voice);}
if(speak){
 const key=document.createElement('button');key.type='button';key.className='read-hints';key.textContent='小青语音提示：关';key.setAttribute('aria-pressed','false');
 key.onclick=()=>{sound=!sound;key.setAttribute('aria-pressed',String(sound));key.textContent='小青语音提示：'+(sound?'开':'关');if(sound)announce();else if(voice)speechSynthesis.cancel();};$('.folio-help').append(key);
}
// Only the settled spread supplies prompts. Half-turned leaves can reverse
// without changing the conversation, awarding a stamp or speaking twice.
let parked=null,last='',raf=0,end=0,walkTimer=0;
function position(){
 raf=0;if(actor.hidden||actor.inert)return;
 const w=stage.clientWidth,h=stage.clientHeight,sw=actor.offsetWidth,sh=actor.offsetHeight;
 const compact=w<=760&&w<h,cover=!page();
 if(!w||!sw)return;
 if(page()?.id==='intro'&&river.place(parked,compact))return;
 if(parked){park(parked.x,parked.y);return;}
 if(!cover){story.place(compact);return;}
 const origin=stage.getBoundingClientRect(),f=$('.front-board .underboard').getBoundingClientRect();
 const top=$('.site-header').getBoundingClientRect().bottom-origin.top;
 const x=compact?12:f.left-origin.left-sw*.28,y=compact?h*.61:f.bottom-origin.top-sh*.97;
 const px=Math.round(Math.max(9,Math.min(w-sw-8,x))),py=Math.round(Math.max(top+4,Math.min(h-sh-62,y)));
 actor.classList.toggle('speak-left',!compact);actor.classList.add('on-cover');actor.style.transform=`translate3d(${px}px,${py}px,0)`;
}
function queue(){if(!raf&&!actor.inert)raf=requestAnimationFrame(position);}
function update(){
 const closed=binding.dataset.binding==='closed';
 const busy=!!stage.dataset.phase||(!closed&&binding.dataset.binding!=='open');
 if(busy){
  if(!actor.inert){river.stop();story.leave();clearTimeout(walkTimer);clearTimeout(end);
   actor.classList.remove('walking');actor.classList.add('departing');actor.inert=true;}
  return;
 }
 const scene=closed?'cover':stage.dataset.chapter,changed=last!==scene;
 if(changed){river.stop();story.leave();parked=null;}
 const step=story.sync(scene,!!parked);
 if(changed||actor.inert||step){
  clearTimeout(walkTimer);const walk=step&&!motion.matches&&!parked;
  actor.classList.toggle('walking',walk);actor.classList.remove('departing');actor.inert=false;
  if(walk)walkTimer=setTimeout(()=>actor.classList.remove('walking'),740);
  last=scene;actor.dataset.at=scene;
 }
 const current=instruction();
 if(changed||hint.textContent!==current){
  hint.textContent=current;actor.setAttribute('aria-label','问小青。'+current);
  const list=page()?notes(page()).map(n=>n.title):['青花瓷','景德镇'];
  quick.replaceChildren(...['这一页怎么玩？',...list.slice(0,2)].map((s,i)=>{const b=document.createElement('button');b.type='button';b.dataset.q=i?`请讲讲${s}`:s;b.textContent=s;return b;}));
  $('.xq-title small').textContent=title();clearTimeout(end);end=setTimeout(announce,750);
 }
 queue();
}
function talk(){original.click();}
function park(x,y){
 const w=stage.clientWidth,h=stage.clientHeight;
 x=Math.max(5,Math.min(x,w-actor.offsetWidth-5));y=Math.max(5,Math.min(y,h-actor.offsetHeight-6));
 parked={x,y};actor.classList.toggle('speak-left',x+actor.offsetWidth/2>w/2);
 actor.style.transform=`translate3d(${x}px,${y}px,0)`;
}
window.QingPuppet.hold(actor,{
 position(x,y){river.detach();story.park();actor.classList.remove('walking');const box=stage.getBoundingClientRect();park(x-box.x,y-box.y);},
 drop(){queue();},activate:talk
});
const monitor=new MutationObserver(update);
monitor.observe(stage,{attributes:true,attributeFilter:['data-phase','data-chapter','data-tip','data-leg','data-kiln','data-gate','data-joined','data-done','data-pose','data-state','data-envelope-view'],subtree:true});
monitor.observe(binding,{attributes:true,attributeFilter:['data-binding']});
new MutationObserver(queue).observe($('.theatre-world'),{attributes:true,attributeFilter:['style']});
new ResizeObserver(queue).observe(stage);
stage.addEventListener('paper-settled',queue);
new MutationObserver(()=>{
 const open=assistant.classList.contains('open');actor.setAttribute('aria-expanded',String(open));
 if(!open&&document.activeElement===document.body)actor.focus({preventScroll:true});
}).observe(assistant,{attributes:true,attributeFilter:['class']});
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
 if(/怎么玩|这[个一]?[页章]|怎么(操作|打开|玩|翻|拉|推|触发|用)|如何(操作|打开|翻|使用)|机关|提示/.test(q))return `${title()}。${[...new Set([guide(),otherGuide(),instruction()])].join(' ')}`;
 if(/百年|邀请函|特展|信封/.test(q))return '第 03 跨页是《山河入瓷》预告。点红色信封，等封口打开后向右抽出邀请函，信末可以直达百年特展厅。';
 if(/展馆|主厅/.test(q))return '第 06 跨页是主展馆，推开青花门就能看到展柜。第 03 跨页的邀请函则通往百年特展厅。';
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
