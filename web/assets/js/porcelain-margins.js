/* Marginalia only: no book surfaces, camera settings, hit regions or page-turn code. */
(() => {
'use strict';
const notes=Object.fromEntries([...document.querySelectorAll('#book-deck > .spread')].map(page=>[
 page.id,[...page.querySelectorAll('.folio-terms li')].map(li=>[li.querySelector('b').textContent,li.querySelector('p').textContent])
]));
const stage=document.querySelector('.paper-theatre');
if (!stage) return; // Leave the non-3-D reading edition alone.
const guide=stage.querySelector(':scope > .stage-caption');
const rail=stage.querySelector(':scope > .field-note');
const cover=stage.querySelector(':scope > .cover-intro');
const folioMark=rail?.querySelector('small');
if (!guide || !folioMark || !cover) return;
const chapters=Array.from(document.querySelectorAll('.chapter-numbers a[data-turn]:not(.contents-link)'),a=>a.hash.slice(1));
const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};

// An out-of-flow annotation: the cover's measured bounds still frame the book
// exactly as before, including on a short phone.
const coverMeaning=make('p','margin-preface');
for(const line of ['缠枝莲绕过碗沿，回到起笔处。','景德镇的师父把这一笔教给徒弟，','花枝便又往前长了一代。']){
 coverMeaning.append(make('span','',line));
}
cover.insertBefore(coverMeaning,cover.querySelector(':scope > span'));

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
