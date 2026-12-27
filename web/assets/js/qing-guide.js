/* The same map and quiet, contextual help on every museum page. No tour overlay on arrival. */
(()=>{
 'use strict';
 const page=document.currentScript.dataset.room,$=s=>document.querySelector(s);
 const actor=$('#qing'),header=$('#nav .header-inner'),chat=$('#xq-assistant');
 if(!actor||!header||$('#qing-map-key'))return;
 const bubble=actor.querySelector('.qing-bubble'),nudge=bubble.querySelector('.qing-nudge');
 const captions={
  home:'翻开立体书，选章节、拉纸签、找机关',
  gallery:'滑过八道工序，试着画一笔青花',
  ai:'捏坯、绘纹、调釉、烧制，收藏自己的作品',
  hall:'走进展厅，逛展柜和用户共创区',
  library:'按朝代和类型找纹样，点开看细节'
 };
 const key=document.createElement('button');key.type='button';key.id='qing-map-key';
 key.setAttribute('aria-label','小青游览指南');key.setAttribute('aria-controls','qing-map');key.setAttribute('aria-expanded','false');
 key.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 5.5 9 3l6 2.5L21.5 3v15.5L15 21l-6-2.5L2.5 21zM9 3v15.5M15 5.5V21"/></svg><span>游览</span>指南`;
 header.insertBefore(key,header.querySelector('.museum-toggle'));
 const map=document.createElement('aside');map.id='qing-map';map.hidden=true;map.setAttribute('aria-label','小青的游览指南');
 map.innerHTML=`<div class="qm-top"><strong>跟小青逛瓷光集</strong><button type="button" aria-label="收起指南">×</button></div>
  <div class="qm-next"><b>这一步怎么玩</b><p></p></div>
  <nav aria-label="选择想体验的栏目"></nav>
  <button type="button" class="qm-chat">双击小青唤起 AI，也可以点这里提问 <span>↗</span></button>
  <label><input type="checkbox" checked> 停留一会儿，提醒我下一步</label>`;
 document.body.append(map);
 const close=map.querySelector('.qm-top button'),toggle=map.querySelector('input');
 for(const link of document.querySelectorAll('#museum-links a')){
  const a=document.createElement('a'),name=document.createElement('strong'),desc=document.createElement('small');
  name.textContent=link.querySelector('span').textContent;desc.textContent=captions[link.dataset.section];
  a.href=link.href;a.append(name,desc);
  if(link.hasAttribute('aria-current'))a.setAttribute('aria-current','page');
  // Choosing the current workshop must not reload an unfinished piece.
  if(link.pathname===location.pathname&&page==='ai')a.addEventListener('click',e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   e.preventDefault();show(false,true);
  });
  map.querySelector('nav').append(a);
 }
 const onCover=()=>page==='book'&&document.documentElement.dataset.binding==='closed';
 // Keep the original spoken cue intact. This small extra line is only for the first cover visit.
 if(onCover()){
  let first=true;
  try{first=!localStorage.getItem('qing:welcome:guide');if(first)localStorage.setItem('qing:welcome:guide','1');}catch{}
  if(first){
   const note=document.createElement('span');note.className='qing-welcome';
   note.textContent='也能点「翻开目录」选一章。顶部「指南」带你做瓷、看展、找纹样。';bubble.append(note);
   const end=()=>{note.remove();observer.disconnect();};
   const observer=new MutationObserver(()=>{if(!onCover()||actor.inert)end();});
   observer.observe(actor,{attributes:true,attributeFilter:['inert','data-at']});
   key.addEventListener('click',end,{once:true});setTimeout(end,18000);
  }
 }
 function bookStep(){
  const {at,sceneAction:beat}=actor.dataset;
  const line=bubble.querySelector('[role=status]').textContent;
  switch(at){
   case 'cover':return '点书本下方「翻开目录」，选第一章。想直接做瓷器？从「指南」进工坊。';
   case 'contents':return '点一个章名直达那一页。想从头看，选第一章，或按住右边书页向左翻。';
   case 'intro':return $('.paper-theatre.river-night')?'点亮着灯的龙珠阁，让天亮起来。':$('.boat-key')?.dataset.leg==='end'?'把帆船往左拖回去，或向左翻到下一页。':'按住江面上的帆船往右拖，送我去点灯。';
   case 'process':return beat==='hot'?'看见青花变蓝了吗？往下拉铜环关窑。':'抓住红纸签往下拉，看看瓶上的青料怎么变色。';
   case 'centenary':return ({arrival:'按住左边的旧址纸景往上拖，看看里面藏着什么。',invite:'点右边的红信封，等镜头靠近再抽信。',open:'按住露出的信纸往右抽，展开特展邀请函。',reading:'读完可以进入特展，或者把信收好，继续翻书。'})[beat]||line;
   case 'studio':return line.includes('下一页')?'向左翻页，把刚选好的瓶子带去拓花。':'左右拨动陶轮换器形，再点颜料碟选颜色。';
   case 'motifs':return beat==='flower'?'拓好了，向左翻书去展馆里找相似的花纹吧。':'横着拉动红绳换纹样，再在卷心来回擦一擦。';
   case 'hall':return beat==='inside'?'点展柜里的瓶子换一件看，或者进入云游展馆。':'按住青花门扇，向两侧推开。';
   case 'glossary':return beat==='repair'?'把瓶肩和瓶足分别拖回缺口，拼完整这只瓶子。':line;
   default:return line;
  }
 }
 function nextStep(){
  switch(page){
   case 'book':return bookStep();
   case 'ai':return window.KilnGuide?.()||'先选一个器形，拖动器身调整轮廓，再试试给它画上青花。';
   case 'gallery':{
    if($('#craft')?.getBoundingClientRect().top<innerHeight*.55)return '看看三幅青花纹样，想找更多图案就去顶部的「青花纹样库」。';
    if($('#final:not([inert])'))return '这只瓶子烧好了。点「进入 AI 制瓷工坊」亲手做一件，或回看这一窑。';
    const active=$('#stageui.on #steps [aria-current=step]');
    if(!active)return '向下滚动，陪我从第一道工序开始。第四道还可以亲手画青花。';
    const index=[...active.parentElement.children].indexOf(active);
    if(index===3)return $('#tpaint')?.textContent==='开始画'?'点「开始画」，用手指在瓶上勾线。画完退出绘画，再向下滑。':'在瓶身上拖动画一笔，再选「分水」晕染。';
    return active.nextElementSibling?'现在是'+active.querySelector('.nm').textContent+'。继续向下滑，或点「'+active.nextElementSibling.querySelector('.nm').textContent+'」看下一道。':'继续向下滑，看出窑的成品，再到工坊试一试。';
   }
   case 'home':return ({tower:'点「昌江水路」，看看一船瓷器怎样出发。',river:'接着点「窑火与瓷土」，看看青花瓷用什么烧成。',kiln:'看过原料了，从顶部「制瓷工艺」走一遍八道工序吧。'})[document.body.dataset.landscape]||'点珠山、昌江或窑火，换一处风景。';
   case 'main':return (matchMedia('(pointer:coarse)').matches?'用方向键移动，滑动转身。':'按方向键走近展柜，拖动转身。')+'点右上角地图换展厅。打开「'+(document.body.dataset.room==='centenary'?'建军百年':'大厅')+'共享展馆」，就能看到用户共创区。';
   case 'special':return '对照旧址的拱窗和盘边的图案，再点「建军百年共享展馆」看看大家创作的纪念瓷。';
   case 'library':case 'patterns':{
    if($('.atab.on[data-mode=ai]'))return '把问题写进提问框，点「提问」。也可切回关键词检索，按朝代找资料。';
    if($('#results:not([hidden])')&&!$('#rGrid')?.children.length)return '没有找到合适的结果？点「清空筛选」，试着只选一个朝代。';
    if($('#results:not([hidden]) #rGrid')?.children.length&&(!$('#fEra .on[data-k=all]')||$('#q')?.value.trim()))return '点一张图看细节，或用「清空筛选」换一批。';
    if($('#q')?.value.trim())return '点「检索」查找相关资料。没找到时，试试缩短关键词。';
    return page==='patterns'?'先选朝代或纹样类别，再点图看细节。':'输入「缠枝莲」试试，再点「检索」或选择朝代。';
   }
   default:return '滚动前进，拖动转头。看见感兴趣的展品，点图片就能细看。';
  }
 }
 function show(open,restore=false){
  key.setAttribute('aria-expanded',String(open));map.hidden=!open;
  if(open){
   if(chat.classList.contains('open'))$('#xq-close').click();
   map.querySelector('p').textContent=nextStep();map.scrollTop=0;close.focus({preventScroll:true});
  }else if(restore)key.focus({preventScroll:true});
  activity();
 }
 key.onclick=()=>show(map.hidden);close.onclick=()=>show(false,true);
 map.querySelector('.qm-chat').onclick=()=>{show(false);if(!actor.inert)actor.click();else $('#xq-fab').click();};
 document.addEventListener('pointerdown',e=>{if(!map.hidden&&!map.contains(e.target)&&!key.contains(e.target))show(false);},true);
 document.addEventListener('focusin',e=>{if(!map.hidden&&!map.contains(e.target)&&e.target!==key)show(false);});
 document.addEventListener('keydown',e=>{
  if(map.hidden)return;
  if(e.key==='Escape'){e.preventDefault();show(false,true);}
  if(map.contains(e.target)||e.key==='Escape')e.stopPropagation();
 },true);
 // A reminder is a temporary, silent layer. It never replaces a recorded line or opens chat.
 const idle=24000,held=new Set(),seen=new Set();let timer,fade,highlight;
 // Mark a real control, never a projected mesh. Only visible, enabled controls receive a ring.
 function target(){
  if(onCover())return $('.open-volume');
  if(page==='book'&&actor.dataset.at==='contents')return $('.contents-page a');
  if(page==='main'||page==='special')return $('#communityOpen');
  if(page==='gallery'){
   if($('#stageui.on #steps .step:nth-child(4)[aria-current=step]'))return $('#tpaint');
   return $('#final:not([inert]) a')||$('#stageui.on [aria-current=step]+button');
  }
  if(page==='patterns'||page==='library'){
   if($('.atab.on[data-mode=ai]'))return $('#aiBtn');
   if($('#results:not([hidden]) #rGrid:empty'))return $('#fClear');
   return $('#q')?.value.trim()?$('#qBtn'):$('#fEra .fg:not(.on)');
  }
  if(page==='ai')return window.KilnGuide?.target?.();
 }
 try{toggle.checked=sessionStorage.getItem('qing:reminders')!=='off';}catch{}
 toggle.onchange=()=>{try{sessionStorage.setItem('qing:reminders',toggle.checked?'on':'off');}catch{}activity();};
 function clear(){
  if(nudge.hidden)return;
  clearTimeout(fade);highlight?.classList.remove('qing-next-action');highlight=null;actor.classList.remove('nudging');nudge.hidden=true;nudge.textContent='';
 }
 function busy(){
  const el=document.activeElement;
  return actor.inert||actor.matches('.walking,.held,.speaking,[aria-expanded=true]')||document.pointerLockElement||
   el?.isContentEditable||el?.matches('input:not([type=range],[type=checkbox],[type=button]),textarea,select,[role=textbox]')||
   $('.paper-theatre[data-phase],.reading-chapter,.folio-help[open],dialog[open],.lb.on,#xq-assistant.open,#nav.menu-open,#qs-menu:not([hidden])')||
   window.KilnGuide?.busy?.();
 }
 function remind(){
  if(document.hidden||held.size||!toggle.checked||!map.hidden)return;
  if(busy()){timer=setTimeout(remind,idle);return;}
  const line=nextStep();if(!line||seen.has(line))return;
  seen.add(line);nudge.textContent=line;nudge.hidden=false;actor.classList.add('nudging');
  const el=target(),r=el?.getBoundingClientRect();
  if(r?.width&&r.top>=0&&r.bottom<=innerHeight&&!el.disabled){
   highlight=el;el.classList.add('qing-next-action');
  }
  fade=setTimeout(clear,10500);
 }
 function activity(e){
  if(e?.type==='pointerdown')held.add(e.pointerId);
  if(e?.type==='pointerup'||e?.type==='pointercancel')held.delete(e.pointerId);
  if(document.hidden||e?.type==='blur'&&e.target===window)held.clear();
  clearTimeout(timer);clear();
  if(!held.size&&!document.hidden&&toggle.checked&&map.hidden)timer=setTimeout(remind,idle);
 }
 window.QingPuppet.clearNudge=clear;
 window.QingPuppet.nextStep=nextStep;
 for(const type of ['pointerdown','pointerup','pointercancel','keydown','input','wheel','scroll','focusin','focusout','visibilitychange','pageshow','blur']){
  window.addEventListener(type,activity,{capture:true,passive:true});
 }
 activity();
})();
