/* Marginalia only: no book surfaces, camera settings, hit regions or page-turn code. */
(() => {
'use strict';
const notes = {
  intro: [
    ["碗口有多宽？", "碗口直径约 80 米，建筑高约 40 米。看左页的立面图，碗口两端的距离约是整座楼高度的两倍。"],
    ["为什么叫斗笠碗？", "从侧面看，碗口宽，碗底窄，两侧斜斜地往下收。把这样的碗倒扣过来，宽边朝下，就像一顶斗笠。"],
    ["为什么用碗作地标？", "碗是景德镇窑工世代烧制的日用器。如今，人们走进一座碗形的楼看陶瓷展。还没进展厅，就先从楼的外形认出了瓷都的手艺。"],
  ],
  centenary: [
    ["盘心里的旧址", "盘心画的是南昌的江西大旅社。南昌起义时，这座楼曾是起义总指挥部。"],
    ["窗格变成边纹", "楼上并排的窗到了盘上，改成沿圆边排列。仔细看，每一格都比前一格多转了一个角度。"],
    ["这是设计稿", "这只纪念盘是本站为 2027 年建军百年特展所作的设计，不是历史藏品。展馆仍在筹备。"],
  ],
  decoding: [
    ["蓝色在釉下", "“青花”不是花名，而是一种装饰方法：先用钴料在瓷胎上画，再罩透明釉烧成。"],
    ["莲花由枝相连", "看花瓣能认出莲，看枝条才能认出“缠枝”：一根弯曲的枝蔓从这朵花伸向下一朵。"],
    ["拉开看接头", "拉开纸签，找一找纹带两端能接上的枝梢。这是另一幅莲纹小样，不是把眼前的碗壁摊平。"],
  ],
  history: [
    ["蓝笔勾出龙身", "在这只元代云龙纹罐上，顺着蓝色的线走，就能从龙头找到弯转的龙背。"],
    ["海水衬出白龙", "明宣德款扁瓶把海水画蓝，衬出白色的龙身。白处并非空无一物，龙鳞是刻出来的。"],
    ["不能只凭颜色断代", "一件把蓝画在龙身上，一件把蓝画在龙身旁。这是两件器物的差别，不能只凭龙的颜色判断朝代。"],
  ],
  blessings: [
    ["佛手寄福", "先找那枚像手指一样分瓣的果实。它是佛手，在三多纹里寄托多福的心愿。"],
    ["寿桃祝寿", "桃子顶上有尖，身上有一道浅沟。画进祝寿的花果纹里，这颗桃寄托的是长寿。"],
    ["石榴多籽", "果顶带小冠的是石榴。古人借它满腹的籽祝愿多子，和佛手、寿桃一起，合称“三多”。"],
  ],
  motifs: [
    ["找鱼，也看水", "鱼嘴前那片瓷白没有画水波，却让鱼有了游动的余地。找鱼藻纹作参考时，别只截下鱼身。"],
    ["找枝，也看接头", "如果要给杯口围一圈花边，先把两段枝纹并排。前一段的枝梢接得上后一段，花边才连得起来。"],
    ["用纹名去找", "想画游鱼和水草，可以在纹样库里找“鱼藻”；想让一枝花绕满杯壁，就找“缠枝莲”。"],
  ],
  composition: [
    ["盘心，一眼看全", "盘面摊开，花心和叶尖可以同时入眼。画在盘心的莲，适合让花叶向四周舒展。"],
    ["杯壁，转着看", "绕杯而行的花枝总有一段在背面。转过杯子，刚才消失的枝梢才和下一朵花连起来。"],
    ["压手是手感", "压手杯的口沿微微外撇，托起时贴着虎口；杯壁往下渐厚，握着有分量。名字说的不是莲纹。"],
  ],
  studio: [
    ["碗沿还是碗心", "花画在碗沿，端起碗就看得见；若把花藏在内底，就要等饭吃完，它才露出来。"],
    ["给鱼留条去路", "这只碗的鱼嘴前还有一片瓷白。不添水波，也能看出它往哪儿游：那块没画的地方就是水。"],
    ["给自己的碗命名", "书里这只碗叫《半碗清波》。进工坊时不必照着画，换上一枝莲，再给你的碗取个合意的名字。"],
  ],
};
// Exterior-only alternate prompts. Other spreads use their HTML guide copy.
const guides = {
  centenary: {lines:['窗格怎样','变成边纹？'], text:'江西大旅社的窗格，一层层藏在纸山里。掀起纸盖看它的立面，再拆开右页的来信，看窗格怎样走上盘沿。'}
};
const stage=document.querySelector('.paper-theatre');
if (!stage) return; // Leave the non-3-D reading edition alone.
const guide=stage.querySelector(':scope > .stage-caption');
const rail=stage.querySelector(':scope > .field-note');
const cover=stage.querySelector(':scope > .cover-intro');
const folioMark=rail?.querySelector('small');
if (!guide || !folioMark || !cover) return;
const chapters=Array.from(document.querySelectorAll('.chapter-numbers a[data-turn]'),a=>a.hash.slice(1));
const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};

// An out-of-flow annotation: the cover's measured bounds still frame the book
// exactly as before, including on a short phone.
const coverMeaning=make('p','margin-preface','“章”既是书的篇章，也是纹样的章法。在这里，看一枝莲怎样绕上杯壁，再到纹样库找灵感，去工坊画自己的碗。');
cover.insertBefore(coverMeaning,cover.querySelector(':scope > span'));

// The cover contents take titles and descriptions from the spreads, not a
// second chapter list. Native hashes open the selected spread (also on Back,
// reload or Ctrl+click); do not send these links through the page-turn buttons.
const toc=document.querySelector('.cover-toc'),jump=document.querySelector('.cover-toc-jump');
if(toc && jump){
 const title=toc.querySelector('h2'),tocList=toc.querySelector('.toc-list');
 const rows=chapters.map((id,i)=>{
  const spread=document.getElementById(id),row=make('li'),link=make('a');
  link.href='#'+id;link.append(make('span','toc-number',String(i+1).padStart(2,'0')),make('span','toc-name',spread.dataset.title),make('small','toc-note',spread.dataset.tocNote));
  row.append(link);return row;
 });
 tocList.replaceChildren(...rows);
 jump.onclick=()=>{toc.scrollIntoView({block:'start'});title.focus({preventScroll:true});};
 toc.querySelector('.toc-back').onclick=()=>{stage.scrollIntoView({block:'start'});jump.focus({preventScroll:true});};
 toc.addEventListener('click',e=>{
  if(e.target.closest('a[href^="#"]') && !e.defaultPrevented && !e.button && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey){
   stage.scrollIntoView({block:'start',behavior:'instant'});stage.querySelector('.theatre-viewport').focus({preventScroll:true});
  }
 });
}

const head=make('div','margin-notes-head'), count=make('span','margin-count','三则'), instruction=make('span','margin-note-hint','点题展开');
const list=make('ol','margin-entries');list.setAttribute('role','list');
rail.classList.add('margin-trio');head.append(folioMark,count,instruction);
// Keep the stage's original field-note elements for its regular chapter updates.
// Only their on-screen presentation is replaced in the surrounding margin.
rail.prepend(head);rail.append(list);
let renderedId='',fitFrame=0;
function fit(){
 fitFrame=0;
 if(!list.childElementCount)return;
 const wasCompact=rail.hasAttribute('data-compact');
 rail.removeAttribute('data-compact');
 const compact=list.scrollHeight>list.clientHeight+1;
 rail.toggleAttribute('data-compact',compact);
 if(!compact && wasCompact){for(const b of list.querySelectorAll('button[aria-expanded="true"]')){b.setAttribute('aria-expanded','false');b.closest('li').removeAttribute('data-expanded');}}
}
function queueFit(){if(!fitFrame)fitFrame=requestAnimationFrame(fit);}
function render(){
 // The exterior folio marker is written once at the scene change (also when a
 // held leaf is reversed). Follow that marker, not pointermove or the hash.
 const index=Number(folioMark.textContent.match(/\d+\s*$/)?.[0])-1, id=chapters[index];
 if(!notes[id] || id===renderedId)return;
 renderedId=id;
 const g=guides[id];
 if(g){guide.querySelector(':scope > strong').replaceChildren(...g.lines.map(line=>make('span','',line)));guide.querySelector('.margin-copy').textContent=g.text;}
 list.replaceChildren(...notes[id].map(([title,body],i)=>{
  const li=make('li'), h=make('h3','margin-note-title'), label=make('span','margin-note-label',title), b=make('button','margin-note-toggle',title), p=make('p','',body);
  p.id='outer-note-'+id+'-'+(i+1);b.type='button';b.setAttribute('aria-controls',p.id);b.setAttribute('aria-expanded','false');
  h.append(label,b);li.append(h,p);return li;
 }));list.scrollTop=0;queueFit();
}
list.addEventListener('click',e=>{
 const button=e.target.closest('.margin-note-toggle');if(!button||!rail.hasAttribute('data-compact'))return;
 const row=button.closest('li'),expand=!row.hasAttribute('data-expanded');
 for(const li of list.children){const open=expand&&li===row;li.toggleAttribute('data-expanded',open);li.querySelector('button').setAttribute('aria-expanded',String(open));}
 if(expand){const box=list.getBoundingClientRect(),r=row.getBoundingClientRect();
  if(r.height>box.height||r.top<box.top)list.scrollTop+=r.top-box.top;else if(r.bottom>box.bottom)list.scrollTop+=r.bottom-box.bottom;
 }
});
// Some narrow landscape screens have no side margins at all. Move only the
// annotations below the full-height exhibition; never make its parent taller.
const slim=matchMedia('(max-width:619px) and (orientation:landscape)');
const shelf=make('section','margin-shelf');shelf.setAttribute('aria-label','本页的书外导读与笔记');shelf.id='exterior-field-notes';shelf.tabIndex=-1;
const down=make('button','margin-shelf-jump','读页边笔记 ↓'),up=make('button','margin-shelf-back','回到立体书 ↑');
down.type=up.type='button';down.setAttribute('aria-controls',shelf.id);
const guideHome=document.createComment('observation margin'),railHome=document.createComment('notes margin');
const actions=stage.querySelector('.caption-actions'),actionsHome=document.createComment('compact reading controls');
actions.before(actionsHome);
const sideEntry=matchMedia('(min-width:1024px) and (min-height:621px), (min-width:620px) and (orientation:landscape) and (min-height:621px)');
guide.before(guideHome);rail.before(railHome);stage.append(down);shelf.append(up);stage.closest('main').after(shelf);
down.onclick=()=>{shelf.focus({preventScroll:true});shelf.scrollIntoView({block:'start'});};
up.onclick=()=>{down.focus({preventScroll:true});stage.scrollIntoView({block:'start'});};
function placeMargins(){
 if(slim.matches)up.before(guide,rail);else{guideHome.after(guide);railHome.after(rail);}
 // Move the two real controls together, in reading order, never copies.
 if(sideEntry.matches||slim.matches)guide.append(actions);else actionsHome.after(actions);
 queueFit();
}
placeMargins();slim.addEventListener('change',placeMargins);sideEntry.addEventListener('change',placeMargins);
render();new MutationObserver(render).observe(folioMark,{childList:true,characterData:true,subtree:true});
new ResizeObserver(queueFit).observe(rail);document.fonts?.ready.then(queueFit);
})();
