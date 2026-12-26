/* The community wing is shared by visitors of the same museum service, not localStorage. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id),dialog=$('community'),stage=$('communityStage');
 let ready,wheel,work,base,active,serial=0;
 const status=t=>$('communityStatus').textContent=t;
 async function setup(){
  for(const id of ['prints','ink','glaze','design','guides','wheel','export']){
   await new Promise((resolve,reject)=>{
    const s=document.createElement('script');s.src=`../ai/atelier-${id}.js?v=kiln43`;s.onload=resolve;s.onerror=reject;document.head.append(s);
   });
  }
  wheel=KilnWheel(stage);
  stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);active={id:e.pointerId,x:e.clientX,y:e.clientY,angle:wheel.angle(),pitch:wheel.pitch()}};
  stage.onpointermove=e=>{if(active?.id!==e.pointerId)return;wheel.rotate(active.angle+(e.clientX-active.x)*.014);wheel.view(active.pitch+(e.clientY-active.y)*.008)};
  stage.onlostpointercapture=stage.onpointerup=stage.onpointercancel=()=>active=null;
  stage.onwheel=e=>{e.preventDefault();const r=stage.getBoundingClientRect();wheel.view(wheel.pitch(),wheel.zoom()*Math.exp(-Math.sign(e.deltaY)*.18),e.clientX-r.left,e.clientY-r.top)};
  $('zoomRead').onclick=()=>wheel.homeView(true);
  $('pieceGlb').onclick=()=>KilnExport.download(work,'glb',wheel.textureImage());$('pieceSvg').onclick=()=>KilnExport.download(work,'svg');
 }
 async function load(suffix){
  const r=await fetch(base+'/works'+suffix,{cache:'no-store',signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error();return r.json();
 }
 async function view(id){
  const job=++serial;
  try{
   status('正在布展…');const {work:m,review,author,created}=await load('?id='+encodeURIComponent(id));
   if(job!==serial||!dialog.open)return;
   if(!KilnDesign.isWork(m))throw Error();
   work=KilnDesign.restore(m);$('communityBody').hidden=false;status('');
   $('artist').textContent=author+'　·　'+created.slice(0,10)+'　·　'+review.total+' 分';
   $('pieceName').textContent=m.name;
   const types=[...new Set([m.motif,...m.strokes.filter(l=>l.kind==='stamp').map(l=>typeof l.art==='string'?l.art:l.art.name)].filter(Boolean))];
   $('pieceDetails').textContent=`${KilnDesign.formTitle(m)}　·　${m.sample?'AI 试样':'手作烧成'}\n${KilnDesign.hasParts(m)?'主体高':'器高'} ${m.height} cm　最大径 ${KilnDesign.round(Math.max(...m.radii)*2)} cm\n壁厚 ${Math.min(...m.walls)}–${Math.max(...m.walls)} mm　口径 ${KilnDesign.round(m.radii.at(-1)*2)} cm\n${types.join('、')||KilnDesign.artTitle(m)}　·　${m.glaze}\n釉厚 ${m.dose} mm　·　封窑 ${m.firedAt} ℃`;
   $('pieceComment').textContent='小青评语　'+review.comment;
   for(const b of $('communityList').children)b.setAttribute('aria-pressed',b.dataset.id===id);
   wheel.set(work,4);wheel.tool('turn');wheel.homeView(true);dialog.scrollTop=0;
  }catch{if(job===serial)status('暂时无法打开这件展品，请选择其他作品。');}
 }
 async function list(start=0,id=''){
  const {items,count}=await load('?start='+start);if(!dialog.open)return;
  for(const item of items){
   const b=document.createElement('button');b.textContent=item.name+' · '+item.author;b.dataset.id=item.id;b.onclick=()=>view(item.id);$('communityList').append(b);
  }
  $('loadMore').hidden=start+items.length>=count;
  if(!start){if(count)await view(id||items[0].id);else status('首件展品，等你来窑里烧成。');}
 }
 async function open(id){
  if(dialog.open)return;
  document.exitPointerLock?.();dialog.showModal();$('communityBody').hidden=$('loadMore').hidden=true;$('communityList').replaceChildren();status('正在连接共创区…');
  try{
   ready||=setup();await ready;const {url}=await KilnDesign.probe();base=url.replace(/\/chat\/?$/,'');await list(0,id);
  }catch{status('暂时无法连接展馆服务，请稍后再试。')}
 }
 $('loadMore').onclick=()=>list($('communityList').children.length).catch(()=>status('读取作品失败'));
 $('communityOpen').onclick=()=>open();$('communityClose').onclick=()=>dialog.close();
 window.addEventListener('keydown',e=>{if(dialog.open)e.stopImmediatePropagation()},true);
 if(location.hash.startsWith('#community'))open(location.hash.split('/')[1]);
})();
