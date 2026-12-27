/* The same archive as the pattern library, opened without leaving the wheel. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id),dialog=$('patternLibrary'),list=$('patternList');
 const search=$('patternSearch'),eras=$('patternEras'),apply=$('applyPattern'),note=$('patternNote');
 const proof=$('patternPreview').getContext('2d'),local=location.protocol==='file:';
 // A few scans have only an import hash for a title. Identify them by their visible motif.
 const captions={
  '6bf41bbd344315a8aebf41b78bae6b50':'蕉叶纹', '8ff94e8b9ca9917b41da8255d7667ad3':'海水云纹',
  '2336b9ff3ae952ec2168684ea1c0598e':'云龙纹', '48f9b9dc73481f3acd742a9fe752ed6b':'折枝花卉纹',
  '695ddcffba99cb8d232b9e09826e8716':'花鸟纹', 'b75afceec7876274089739305d107dcb':'团花纹',
  'b0bbe6abcc2df1a1f9c8faa0c796d913':'牡丹飞鸟纹', '613d8879313fb3347d1b1b8e2d10565e':'折枝花鸟纹'
 };
 const order=['唐','宋','元','明','清','民国','现代'];
 let catalog,loading=false,era='',active,art,revision=0,onApply;
 function script(file){
  return new Promise((resolve,reject)=>{
   const el=document.createElement('script');el.onload=resolve;el.onerror=reject;
   el.src='../../assets/data/'+file;document.head.append(el);
  });
 }
 async function load(){
  let records;
  if(!local){
   try{
    const res=await fetch('../../assets/data/manifest.json');
    if(res.ok)records=(await res.json()).patterns;
   }catch{ /* The archive also ships a script snapshot. */ }
  }
  if(!records){
   if(!window.LIB_MANIFEST)await script('manifest.js');
   records=window.LIB_MANIFEST.patterns;
  }
  // Local files cannot be read back from a canvas. Load the offline copy only on double-click launch.
  if(local&&!window.KilnLocalPatterns)await script('pattern-local.js');
  if(!records?.length)throw Error('No patterns');
  const items=records.map(p=>{
   const title=captions[p.name]||p.name,period=p.era.split(/[（｜]/)[0];
   const dynasty=order.find(d=>p.era.includes(d))||period;
   const terms=[p.era,period,dynasty,dynasty+'代',...p.era.split(/[·（）｜、]/)];
   return {...p,title,period,dynasty,terms:terms.map(t=>t+title).join(' ').replace(/[·（）｜、]/g,'').toLowerCase()};
  });
  return items.sort((a,b)=>order.indexOf(a.dynasty)-order.indexOf(b.dynasty)||a.title.localeCompare(b.title,'zh'));
 }
 function button(label,run){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=run;return b;
 }
 function message(text,action,run){
  const box=document.createElement('div');box.className='pattern-empty';
  box.textContent=text;if(action)box.append(button(action,run));list.replaceChildren(box);
 }
 async function preview(item){
  const id=++revision;active=item;art=null;apply.disabled=true;
  for(const card of list.querySelectorAll('[data-pattern]'))card.setAttribute('aria-pressed',card.dataset.pattern===item?.img);
  $('patternName').textContent=item?.title||'';$('patternEra').textContent=item?.period||'';
  proof.clearRect(0,0,384,384);note.textContent=item?'正在提取青花…':'请选择纹样';
  if(!item)return;
  try{
   const img=new Image();
   const source=local?window.KilnLocalPatterns[item.img]:'../../assets/'+item.img;
   if(!source)throw Error('Missing pattern');
   img.src=source;
   await img.decode();
   if(id!==revision||!dialog.open)return;
   const result=KilnInk.imageMask(img,`${item.period}·${item.title}`,true);
   proof.drawImage(KilnInk.bitmap(result),0,0,384,384);
   art=result;apply.disabled=false;note.textContent='贴好后可拖动、缩放和旋转';
  }catch{
   if(id===revision)note.textContent='未能读取这张纹样，点选重试或换一张。';
  }
 }
 function filter(){
  const words=search.value.toLowerCase().split(/[\s·、，,]+/).filter(Boolean);
  const items=catalog.filter(p=>(!era||p.dynasty===era)&&words.every(w=>p.terms.includes(w)));
  for(const b of eras.children)b.setAttribute('aria-pressed',b.dataset.era===era);
  $('patternCount').textContent=`${items.length} 款`;
  list.replaceChildren();list.scrollTop=0;
  for(const p of items){
   const card=button('',()=>preview(p)),image=new Image();
   image.alt='';image.loading='lazy';image.decoding='async';image.src='../../assets/'+p.thumb;
   const name=document.createElement('span'),date=document.createElement('small');
   name.textContent=p.title;date.textContent=p.period;card.dataset.pattern=p.img;
   card.title=`${p.title} · ${p.era}`;card.append(image,name,date);list.append(card);
  }
  if(!items.length)message('没有匹配的纹样','清空筛选',()=>{search.value=era='';filter();});
  preview(items[0]);
 }
 async function init(){
  if(loading)return;
  loading=search.disabled=true;message('正在翻阅馆藏…');
  try{
   catalog=await load();
   for(const d of new Set(['',...catalog.map(p=>p.dynasty)])){
    const b=button(d||'全部',()=>{era=d;filter()});b.dataset.era=d;eras.append(b);
   }
   search.disabled=false;filter();
  }catch{message('暂时无法打开纹样库','重新载入',init);}
  finally{loading=false;}
 }
 search.oninput=filter;
 // A native search field normally consumes Escape to clear itself instead of dismissing the dialog.
 search.onkeydown=e=>{
  if(e.key==='Escape'&&!e.isComposing){e.preventDefault();dialog.close();}
 };
 $('closePatterns').onclick=()=>dialog.close();
 dialog.onclose=()=>{if(!dialog.open){revision++;onApply=null;}};
 apply.onclick=()=>{
  if(!art||!onApply)return;
  const insert=onApply;dialog.close();insert(art);
 };
 window.KilnPatterns=function open(insert){
  onApply=insert;dialog.showModal();
  if(!catalog)init();
  else if(!active){search.value=era='';filter();}
  else if(!art)preview(active);
 };
})();
