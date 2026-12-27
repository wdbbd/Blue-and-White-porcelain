/* Cloud museum: coordinates match the source building plan, in metres.
   Blender (x,y,z) maps to Three (x,z,-y). Each JS package holds one gzipped
   GLB so that it can be loaded on demand even from a local file:// copy. */
(() => {
  'use strict';
  const T = window.THREE, $ = id => document.getElementById(id);
  const canvas = $('stage'), overlay = $('loading');
  const {eye, floor, roomAt, canWalk, advance} = window.MuseumWalk;
  // [label, eye x, eye y, look-at x, look-at y, look-at elevation]
  const views = {
    hall: ['大厅 · 中庭', 80, 34, 80, 48, 4.1],
    tsy: ['唐宋元厅', 43.6, 28, 27.5, 28, 3.4],
    ming: ['明代厅', 27.2, 50.6, 27.2, 62, 3.1],
    qing: ['清代厅', 138, 29.2, 125, 34.5, 3.1],
    republic: ['民国厅', 142, 56, 131.5, 62, 2.8],
    modern: ['现代厅', 132.7, 71.6, 133, 80, 3.8],
    centenary: ['建军百年特展厅', 74, 101, 80, 109, 3.1],
    corridor: ['连接走廊', 80, 84, 80, 96, 3.4],
    shared: ['建军百年 · 共创作品', 77.4, 116.8, 77.4, 121.86, 2.94],
  };
  const params = new URLSearchParams(location.search);
  const requested = params.get('room');
  const entry = requested === 'centenary' && params.get('spot') === 'shared' ? 'shared'
    : requested !== 'shared' && Object.hasOwn(views, requested) ? requested : 'hall';
  const startFov = 68;
  const keys = new Set(), rooms = new Map(), jobs = new Map(), pending = new Map();
  const doors = [
    ['hall','tsy',54.4,27.2], ['tsy','ming',12.8,40], ['ming','hall',54.4,84],
    ['hall','qing',105.6,27.2], ['qing','republic',147.2,51.2],
    ['republic','modern',115.2,68.8], ['modern','hall',105.6,84],
    ['hall','centenary',80,88], ['hall','centenary',94.4,88],
  ];
  let x=80, y=34, yaw=0, pitch=0, current='', nearby='', loading=false, drag, frame=0, last=0;
  let renderer, sun, ambient, scene, camera, retryRoom=entry;
  const loaded = id => rooms.has(id);
  const updateMap = window.MuseumMap({jump, views, release() { clearInput(); unlock(); }});
  function unlock() { if(document.pointerLockElement === canvas) document.exitPointerLock?.(); }
  function clearInput() { keys.clear(); drag=null; }
  function fail(room) {
    retryRoom=room; loading=false; overlay.hidden=true;
    $('err').hidden=false;
    $('errorText').textContent=views[room][0]+'暂时未能载入。请确认展馆的 rooms 文件夹完整，或稍后重试。';
  }
  function init() {
    renderer = new T.WebGLRenderer({canvas, antialias:true, powerPreference:'high-performance'});
    renderer.outputColorSpace=T.SRGBColorSpace;
    renderer.toneMapping=T.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.08;
    scene=new T.Scene(); scene.background=new T.Color(0x142538);
    scene.fog=new T.Fog(0x172737,38,100);
    camera=new T.PerspectiveCamera(startFov,1,.06,190);camera.rotation.order='YXZ';
    ambient=new T.HemisphereLight(0xfff9ed,0xbac6df,1.64);scene.add(ambient);
    sun=new T.DirectionalLight(0xffebc9,1.4);sun.position.set(18,32,23);scene.add(sun);
    const fill=new T.DirectionalLight(0xd6e6ff,.85);fill.position.set(-21,20,-17);scene.add(fill);
    const glow=new T.PointLight(0xffedcb,9,9,1.75);camera.add(glow);scene.add(camera);
    resize(); bind(); jump(entry);
  }
  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6,Math.sqrt(3400000/(innerWidth*innerHeight))));
    renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;
    camera.updateProjectionMatrix();dirty();
  }
  // A package registers just once. Remove the script node and release its encoded payload.
  window.PorcelainRoom=(id,b64)=>pending.get(id)?.(b64);
  function fetchPackage(id) {
    return new Promise((resolve,reject)=>{
      const tag=document.createElement('script');
      const clean=()=>{clearTimeout(timer);pending.delete(id);tag.remove()};
      const error=()=>{clean();reject(Error('Missing gallery package: '+id))};
      const timer=setTimeout(error,60000);
      pending.set(id,bytes=>{clean();resolve(bytes)});
      tag.src='rooms/'+id+'.js?v=museum1';tag.onerror=error;
      tag.onload=()=>{if(pending.has(id))error()};document.head.append(tag);
    });
  }
  async function decode(id) {
    const b64=await fetchPackage(id);
    let bytes;
    if (Uint8Array.fromBase64) bytes=Uint8Array.fromBase64(b64);
    else {
      const text=atob(b64);bytes=new Uint8Array(text.length);
      for(let i=0;i<text.length;i++)bytes[i]=text.charCodeAt(i);
    }
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const buffer=await new Response(stream).arrayBuffer();
    const {scene:group}=await new window.GLTFLoader().parseAsync(buffer,'');
    const aniso=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    // Align the finished surfaces to y=0 instead of raising the visitor at door seams.
    group.position.y=-floor[id];
    group.traverse(o=>{
      if (!o.isMesh) return;
      const m=o.material;
      // The continuous subfloor also covers doorways. Bias it behind the room tiles.
      if(id==='shell' && m.name==='MUSEUM_Mat_Floor'){
        m.polygonOffset=true; m.polygonOffsetFactor=1; m.polygonOffsetUnits=2;
      }
      if(m.transparent){m.depthWrite=false;m.forceSinglePass=true}
      if(m.map)m.map.anisotropy=aniso;
    });
    group.visible=false;group.name=id;scene.add(group);rooms.set(id,group);
    updateVisibility();dirty();return group;
  }
  function load(id) {
    if(rooms.has(id))return Promise.resolve(rooms.get(id));
    if(!jobs.has(id))jobs.set(id,decode(id).finally(()=>jobs.delete(id)));
    return jobs.get(id);
  }
  function dispose(group) {
    const maps=new Set();group.removeFromParent();
    group.traverse(o=>{
      if(!o.isMesh)return;
      o.geometry.dispose();if(o.material.map)maps.add(o.material.map);o.material.dispose();
    });
    for(const map of maps){map.dispose();map.image?.close?.()}
  }
  function updateVisibility() {
    for(const [id,group] of rooms)group.visible=id==='shell'||id===current||id===nearby;
    // Keep the last room in memory for quick turnarounds, not the whole museum.
    if(loading)return;
    for(const [id,group] of rooms){
      if(rooms.size<=3)break;
      if(!group.visible){dispose(group);rooms.delete(id)}
    }
  }
  function changeRoom(id) {
    // Keep a room switch distinct from following a same-document #community link.
    // On arrival preserve the workshop's original deep link until the visitor closes it.
    if(current){
      const url=new URL(location.href);
      url.searchParams.delete('spot');
      if(id==='hall' && y<80)url.searchParams.delete('room');
      else url.searchParams.set('room',id==='hall'?'corridor':id);
      if(url.hash.startsWith('#community'))url.hash='';
      try{history.replaceState(history.state,'',url)}catch{} // file:// may forbid changing the query
    }
    current=id;document.body.dataset.room=id;
    // Select the neighbouring room before evicting an old package, including at a doorway.
    approachDoor();
    for(const b of document.querySelectorAll('#rooms button')){
      if (b.dataset.jump===id) b.setAttribute('aria-current','location');else b.removeAttribute('aria-current');
    }
    const link=$('returnBook');link.href='../../index.html#'+(id==='centenary'?'centenary':'hall');
    $('specialText').hidden=id!=='centenary';
    const title=id==='centenary'?'建军一百周年 · 纪念展厅':views[id][0];document.title=title+'｜瓷光集·数字瓷意馆';
    ambient.intensity=id==='modern'?1.32:1.74;sun.intensity=id==='centenary'?1.16:1.38;
    const group=rooms.get(id);rooms.delete(id);rooms.set(id,group);
    updateVisibility();
    window.dispatchEvent(new CustomEvent('museum-room',{detail:{id}}));
  }
  async function jump(id) {
    if(id==='full'){
      try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}return;
    }
    if(loading||!Object.hasOwn(views,id))return;
    const [label,tx,ty,lookX,lookY,lookZ]=views[id], room=roomAt(tx,ty);
    if(!canWalk(tx,ty))return;
    clearInput();unlock();$('err').hidden=true;
    if(!rooms.has(room)||!rooms.has('shell')){
      loading=true;$('loadRoom').textContent=label;overlay.hidden=false;
      try {await Promise.all([load('shell'),load(room)])}
      catch(e){console.warn('展厅加载失败',e);fail(id);return}
      loading=false;
    }
    x=tx;y=ty;yaw=Math.atan2(x-lookX,lookY-y);pitch=Math.atan2(lookZ-floor[room]-eye,Math.hypot(x-lookX,y-lookY));
    camera.fov=startFov;camera.updateProjectionMatrix();changeRoom(room);overlay.hidden=true;dirty();
  }
  function approachDoor() {
    let next='',distance=12;
    for(const [a,b,dx,dy] of doors){
      if(current!==a&&current!==b)continue;
      const d=Math.hypot(dx-x,dy-y);if(d<distance){distance=d;next=current===a?b:a}
    }
    if(next===nearby)return;
    nearby=next;updateVisibility();
    if(next&&!rooms.has(next))load(next).catch(()=>{
      if(next===nearby&&!loading){
        retryRoom=next;$('err').hidden=false;
        $('errorText').textContent=views[next][0]+'加载失败。可以重试或沿原路返回。';
      }
    });
  }
  // The navy-and-gold board behind the central case is a real part of the GLB.
  // Only its front face can be picked, from the free aisle in front of the board.
  const sign=$('signHint'), hit=new T.Raycaster(), pointer=new T.Vector2(), anchor=new T.Vector3();
  function nearBoard() {
    return current==='centenary' && y<121.85 && y>112 && x>74 && x<81 && Math.hypot(x-77.4,y-121.86)<9.5;
  }
  function pickSign(event) {
    if(!nearBoard())return false;
    if(document.pointerLockElement===canvas)pointer.set(0,0);
    else pointer.set(2*event.clientX/innerWidth-1,1-2*event.clientY/innerHeight);
    hit.setFromCamera(pointer,camera);
    const ray=hit.ray;
    if(ray.direction.z>=0)return false;
    const p=ray.at((-121.86-ray.origin.z)/ray.direction.z,anchor);
    return p.x>=75.32 && p.x<=79.48 && p.y>=1.74-floor.centenary && p.y<=4.14-floor.centenary;
  }
  function positionSign() {
    if(!nearBoard()){sign.hidden=true;return;}
    const p=anchor.set(77.4,4.3-floor.centenary,-121.86).project(camera);
    sign.hidden=p.z>1 || p.z<0 || Math.abs(p.x)>.75 || Math.abs(p.y)>.66;
    if(!sign.hidden){sign.style.left=(1+p.x)*50+'%';sign.style.top=(1-p.y)*50+'%'}
  }
  function openWorks(){clearInput();unlock();$('communityOpen').click()}
  function dirty(){ if(!frame)frame=requestAnimationFrame(draw); }
  function draw(time) {
    frame=0;const dt=Math.min(.055,Math.max(0,(time-last)/1000));last=time;
    if(!current||loading||document.hidden)return;
    if(keys.size&&!document.querySelector('dialog[open]')){
      const f=Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'));
      const r=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
      if(f||r){
        const dist=(keys.has('shift')?8:4.4)*dt/Math.hypot(f,r);
        const dx=dist*(-Math.sin(yaw)*f+Math.cos(yaw)*r);
        const dy=dist*(Math.cos(yaw)*f+Math.sin(yaw)*r);
        ({x,y}=advance(x,y,dx,dy,loaded));
        const id=roomAt(x,y);
        if(id!==current)changeRoom(id);else approachDoor();
        dirty();
      }
    }
    camera.position.set(x,eye,-y);camera.rotation.set(pitch,yaw,0);renderer.render(scene,camera);
    updateMap(x,y,yaw,current);positionSign();
  }
  function turn(dx,dy,s) {
    yaw-=dx*s;pitch=T.MathUtils.clamp(pitch-dy*s,-1.38,1.38);dirty();
  }
  function bind() {
    window.addEventListener('resize',resize);window.addEventListener('blur',clearInput);
    document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement)clearInput()});
    document.addEventListener('visibilitychange',()=>{clearInput();dirty()});
    document.addEventListener('focusin',e=>{if(e.target.closest('input,textarea,dialog')){clearInput();unlock()}});
    sign.onclick=openWorks;
    canvas.onpointerdown=e=>{
      if(e.button!==0||!e.isPrimary)return;
      if(!document.pointerLockElement)canvas.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0};
    };
    canvas.onpointermove=e=>{
      if(document.pointerLockElement===canvas||drag?.id!==e.pointerId)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.moved+=Math.hypot(dx,dy);
      turn(dx,dy,e.pointerType==='touch'?.005:.0035);
    };
    canvas.onpointerup=e=>{
      if(drag?.id!==e.pointerId)return;
      if(drag.moved<4&&pickSign(e)){openWorks();return;}
      if(drag.moved<4&&e.pointerType==='mouse'&&!document.pointerLockElement){
        try{canvas.requestPointerLock?.()?.catch(()=>{})}catch{}
      }
      drag=null;
    };
    canvas.onpointercancel=()=>drag=null;
    document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas)turn(e.movementX,e.movementY,.0024)});
    canvas.addEventListener('wheel',e=>{e.preventDefault();camera.fov=T.MathUtils.clamp(camera.fov+Math.sign(e.deltaY)*4,31,80);camera.updateProjectionMatrix();dirty()},{passive:false});
    window.addEventListener('keydown',e=>{
      if(e.defaultPrevented||e.target.closest('input,textarea,select,[contenteditable=true],dialog,#xq-panel')||e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]'))return;
      const k=e.key.toLowerCase();if(k==='r')jump('hall');
      if(!['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift'].includes(k))return;
      if(k!=='shift')e.preventDefault();keys.add(k);dirty();
    });
    window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
    for(const b of document.querySelectorAll('[data-jump]'))b.onclick=()=>jump(b.dataset.jump);
    for(const b of document.querySelectorAll('[data-move]')){
      const k=b.dataset.move;
      b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(k);dirty()};
      b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>keys.delete(k);
    }
    $('retryRoom').onclick=()=>{
      if(current && retryRoom===nearby){$('err').hidden=true;nearby='';approachDoor()}
      else jump(retryRoom);
    };
    $('closeError').onclick=()=>$('err').hidden=true;
    if(!document.fullscreenEnabled)$('fullscreen').hidden=true;
  }
  try{init()}catch(e){
    overlay.hidden=true;$('err').hidden=false;$('retryRoom').hidden=true;
    $('errorText').textContent='此浏览器暂时无法启动三维展馆，请使用支持 WebGL 的浏览器并开启硬件加速。';
    console.warn(e);
  }
})();
