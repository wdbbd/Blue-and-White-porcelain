/* The community wing is shared by visitors of the same museum service, not localStorage. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id),dialog=$('community');
 // The host exhibition chooses the collection, never the visitor's URL fragment.
 const touring=!!$('stage');
 let gallery,special;
 dialog.innerHTML=`
  <header>
   <div><small id="collectionName"></small><h2 id="communityTitle"></h2></div>
   <button id="communityClose" autofocus></button>
  </header>
  <div id="communityStatus" role="status"></div>
  <div id="communityBody" hidden>
   <div class="community-view"><div id="communityStage" aria-label="可拖动环视的展品"></div><div id="measure" hidden><span></span></div><button id="zoomRead" title="重置视角">100%</button></div>
   <article><small id="artist"></small><h3 id="pieceName"></h3><p id="pieceDetails"></p><p id="pieceComment"></p>
    <div class="piece-downloads"><button id="pieceSvg">剖面图纸 · SVG</button><button id="pieceGlb">带纹样模型 · GLB</button></div>
    <small>拖动看四周，滚轮看细节。GLB 可导入 Blender。</small>
   </article>
  </div>
  <div id="communityList" role="group" aria-label="本馆作品"></div><button id="loadMore" hidden>更多作品</button>
  <footer><span id="communityRule"></span><a href="../ai/index.html?v=kiln46">去制瓷工坊 ↗</a><a id="otherGallery"></a></footer>`;
 const stage=$('communityStage');
 let ready,viewerReady,wheel,work,base,active,serial=0,session=0;
 const status=t=>$('communityStatus').textContent=t;
 function script(src){
  return new Promise((resolve,reject)=>{
   const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s);
  });
 }
 async function setup(){
  for(const id of ['prints','ink','glaze','design'])await script(`../ai/atelier-${id}.js?v=kiln46`);
 }
 function selectGallery(room){
  const next=room==='centenary'?'centenary':'hall';
  if(next===gallery)return; // initial 3D load must not dismiss a deep-linked exhibit
  ++session;++serial;
  if(dialog.open)dialog.close();
  gallery=dialog.dataset.gallery=next;special=gallery==='centenary';
  const name=special?'建军百年共享展馆':'大厅共享展馆';
  if(touring)$('communityOpen').textContent=name;
  $('communityTitle').textContent=name;
  $('collectionName').textContent='用户共创区　/　'+(special?'建军一百周年 · 1927 — 2027':'云游展馆 · 大厅');
  $('communityClose').textContent=(special?'返回特展':'返回展厅')+'　×';
  $('otherGallery').hidden=true;
 }
 // The 3D scene can finish loading later than the workshop's #community link.
 const initial=new URLSearchParams(location.search).get('room');
 selectGallery(touring?(document.body.dataset.room||initial):dialog.dataset.gallery);
 if(touring)window.addEventListener('museum-room',e=>selectGallery(e.detail.id));
 function describe(){
  const other=KilnDesign.galleries[special?'hall':'centenary'];
  $('communityTitle').textContent=KilnDesign.galleries[gallery].title;
  $('communityRule').textContent=`开窑成功，AI 评分满 ${KilnDesign.exhibitScore} 分即可申请入展。`;
  $('otherGallery').textContent=`去${other.title} ↗`;$('otherGallery').href=other.page+'#community';$('otherGallery').hidden=false;
 }
 async function setupViewer(){
  // The main hall already supplies Three. The preview only needs it for a real exhibit.
  if(!window.THREE)await script('../../assets/js/vendor/three.min.js');
  for(const id of ['guides','wheel','export'])await script(`../ai/atelier-${id}.js?v=kiln46`);
  wheel=KilnWheel(stage);
  stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);active={id:e.pointerId,x:e.clientX,y:e.clientY,angle:wheel.angle(),pitch:wheel.pitch()}};
  stage.onpointermove=e=>{if(active?.id!==e.pointerId)return;wheel.rotate(active.angle+(e.clientX-active.x)*.014);wheel.view(active.pitch+(e.clientY-active.y)*.008)};
  stage.onlostpointercapture=stage.onpointerup=stage.onpointercancel=()=>active=null;
  stage.onwheel=e=>{e.preventDefault();const r=stage.getBoundingClientRect();wheel.view(wheel.pitch(),wheel.zoom()*Math.exp(-Math.sign(e.deltaY)*.18),e.clientX-r.left,e.clientY-r.top)};
  $('zoomRead').onclick=()=>wheel.homeView(true);
  $('pieceGlb').onclick=()=>KilnExport.download(work,'glb',wheel.textureImage());$('pieceSvg').onclick=()=>KilnExport.download(work,'svg');
 }
 async function load(params){
  const target=gallery,query=new URLSearchParams({gallery:target,...params});
  const r=await fetch(base+'/works?'+query,{cache:'no-store',signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw Error();
  const data=await r.json();
  if((data.gallery??'hall')!==target)throw Error();
  return data;
 }
 async function view(id){
  const job=++serial;
  try{
   status('正在布展…');const {work:m,review,author,created}=await load({id});
   if(job!==serial||!dialog.open)return;
   if(!KilnDesign.isWork(m))throw Error();
   work=KilnDesign.restore(m);$('communityBody').hidden=false;status('');
   $('artist').textContent=author+'　·　'+created.slice(0,10)+'　·　'+review.total+' 分';
   $('pieceName').textContent=m.name;
   const types=[...new Set([m.motif,...m.strokes.filter(l=>l.kind==='stamp').map(l=>typeof l.art==='string'?l.art:l.art.name)].filter(Boolean))];
   $('pieceDetails').textContent=`${KilnDesign.formTitle(m)}　·　${m.sample?'AI 试样':'手作烧成'}\n${KilnDesign.hasParts(m)?'主体高':'器高'} ${m.height} cm　最大径 ${KilnDesign.round(Math.max(...m.radii)*2)} cm\n壁厚 ${Math.min(...m.walls)}–${Math.max(...m.walls)} mm　口径 ${KilnDesign.round(m.radii.at(-1)*2)} cm\n${types.join('、')||KilnDesign.artTitle(m)}　·　${KilnDesign.glazeTitle(m)}\n釉厚 ${m.dose} mm　·　封窑 ${m.firedAt} ℃`;
   $('pieceComment').textContent='小青评语　'+review.comment;
   for(const b of $('communityList').children)b.setAttribute('aria-pressed',b.dataset.id===id);
   wheel.set(work,4);wheel.tool('turn');wheel.homeView(true);dialog.scrollTop=0;
  }catch{if(job===serial)status('暂时无法打开这件展品，请选择其他作品。');}
 }
 async function list(start=0,id=''){
  const current=session,{items,count}=await load({start});
  if(current!==session||!dialog.open)return;
  if(!count){status(special?'还没有展出的纪念瓷。来工坊，为建军百年创作第一件作品吧。':'这里还没有作品，来工坊烧出第一件吧。');return;}
  viewerReady||=setupViewer().catch(e=>{viewerReady=null;throw e});await viewerReady;
  if(current!==session||!dialog.open)return;
  for(const item of items){
   const b=document.createElement('button');b.textContent=item.name+' · '+item.author;b.dataset.id=item.id;b.onclick=()=>view(item.id);$('communityList').append(b);
  }
  $('loadMore').hidden=start+items.length>=count;
  if(!start)await view(id||items[0].id);
 }
 async function open(id){
  if(dialog.open)return;
  const current=++session;++serial;$('loadMore').disabled=false;
  document.exitPointerLock?.();$('communityBody').hidden=$('loadMore').hidden=true;$('communityList').replaceChildren();status('正在连接共享展馆…');
  dialog.showModal();dialog.scrollTop=0;
  try{
   ready||=setup().catch(e=>{ready=null;throw e});await ready;
   if(current!==session||!dialog.open)return;
   describe();
   const {url}=await KilnDesign.probe();if(current!==session||!dialog.open)return;
   base=url.replace(/\/chat\/?$/,'');await list(0,id);
  }catch{if(current===session)status('暂时无法连接展馆服务，请稍后再试。')}
 }
 $('loadMore').onclick=async()=>{
  const current=session;$('loadMore').disabled=true;
  try{await list($('communityList').children.length)}catch{if(current===session)status('读取作品失败')}finally{if(current===session)$('loadMore').disabled=false}
 };
 dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  ++session;++serial;
  if(location.hash.startsWith('#community')){
   try{const u=new URL(location.href);u.hash='';history.replaceState(history.state,'',u);}catch{}
  }
 });
 $('communityOpen').onclick=()=>open();$('communityClose').onclick=()=>dialog.close();
 window.addEventListener('keydown',e=>{if(dialog.open)e.stopImmediatePropagation()},true);
 if(location.hash.startsWith('#community'))open(location.hash.split('/')[1]);
})();
