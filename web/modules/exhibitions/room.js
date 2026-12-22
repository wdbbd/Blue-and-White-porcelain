/* The two galleries share a viewer, but have different collections. The
   centenary pieces are design studies, never labelled as historical stock. */
(() => {
'use strict';
const root=document.querySelector('[data-room]'),special=root.dataset.room==='special',T=window.THREE,A=window.FolioArt;
const names=special?['百年纪念瓶 · 设计稿','窗格纹盘 · 设计稿']:['缠枝莲 · 梅瓶','水波 · 玉壶春瓶','莲瓣 · 长颈瓶'];
const info=document.createElement('div'),controls=document.createElement('div'),name=document.createElement('strong');
info.className='room-instruction';controls.className='room-caption';name.setAttribute('aria-live','polite');
function arrow(d){const n=document.createElement('button');n.type='button';n.textContent=d<0?'←':'→';n.setAttribute('aria-label',d<0?'上一件':'下一件');n.onclick=()=>select((index+d+names.length)%names.length);return n;}
controls.append(arrow(-1),name,arrow(1));root.append(info,controls);
const poster=new Image();poster.alt=names[0];
let index=0,renderer;
try{if(T)renderer=new T.WebGLRenderer({antialias:true,alpha:true});}catch{/* Display the same plates without a graphics context. */}
function select(n){
 index=n;name.textContent=names[n];root.dataset.piece=n;
 if(!renderer){poster.alt=names[n];poster.src=special?'../../assets/img/hall/folio/'+(n?'anniversary-dish.svg':'jiangxi-hotel-cut.webp'):'data:image/svg+xml,'+encodeURIComponent(A.svg(120,180,A.vase(0,0,1,n)));return;}
 objects.forEach((o,i)=>o.visible=i===n);angle=special&&!n?Math.PI/4:0;draw();
}
if(!renderer){root.prepend(poster);info.textContent='图稿预览 · 用箭头换件';select(0);return;}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.1,60),canvas=renderer.domElement;
root.prepend(canvas);canvas.tabIndex=0;canvas.setAttribute('aria-label','转动展品，左右拖动或按方向键');info.textContent='左右拖动或用方向键转动 · 下方箭头换件';
renderer.setPixelRatio(Math.min(2,devicePixelRatio));
if(T.SRGBColorSpace)renderer.outputColorSpace=T.SRGBColorSpace;else renderer.outputEncoding=T.sRGBEncoding;
const mat=(color,shine=0)=>new T.MeshStandardMaterial({color,roughness:shine?.23:.85,metalness:shine});
function mesh(geo,material,x,y,z){const m=new T.Mesh(geo,material);m.position.set(x,y,z);scene.add(m);return m;}
const pool=special?0x652f2a:0x244457,brass=mat(0xcaa86a,.5),wood=mat(special?0x472322:0x132f41);
mesh(new T.BoxGeometry(24,14,.12),mat(pool),0,2,-3.3);
mesh(new T.BoxGeometry(24,.24,19),wood,0,-.95,-2);
for(const x of [-4,-2.4,2.4,4]){
 mesh(new T.BoxGeometry(.09,10,.18),brass,x,3,-3.15);
 mesh(new T.BoxGeometry(.22,10,.26),wood,x+Math.sign(x)*.19,3,-3.1);
}
for(const r of [2.02,2.1])mesh(new T.TorusGeometry(r,.013,8,120),brass,0,1.45,-3.1);
for(const [y,r,h,material] of [[-.68,1.46,.38,wood],[-.48,1.4,.04,brass],[-.28,1.29,.36,wood],[-.08,1.33,.05,brass],[-.03,1.31,.05,mat(0xcbb893)]])mesh(new T.CylinderGeometry(r,r,h,96),material,0,y,0);

// Radial contact print: no shadow-map redraw is needed on a drag.
const map=document.createElement('canvas');map.width=map.height=128;const ctx=map.getContext('2d'),g=ctx.createRadialGradient(64,64,10,64,64,64);g.addColorStop(0,'#1d140fee');g.addColorStop(.54,'#29201688');g.addColorStop(1,'#291a1100');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
const shadow=mesh(new T.PlaneGeometry(2.3,1.45),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(map),depthWrite:false}),0,.001,0);shadow.rotation.x=-Math.PI/2;
scene.add(new T.HemisphereLight(0xfff4da,0x8198a1,.60));
const key=new T.SpotLight(0xffedcc,1.16,16,.57,.74,1);key.position.set(-2,5.8,3);key.target.position.y=1;scene.add(key,key.target);
const rim=new T.DirectionalLight(0xc8ebff,.55);rim.position.set(3,4,-2);scene.add(rim);
const profiles=[[[.48,0],[.5,.09],[.43,.45],[.62,1.09],[.76,1.72],[.7,1.94],[.3,2.19],[.19,2.27],[.24,2.41]],[[.4,0],[.41,.08],[.6,.25],[.78,.71],[.67,1.12],[.35,1.54],[.18,1.98],[.21,2.26],[.35,2.41]],[[.43,0],[.48,.12],[.69,.34],[.73,1.07],[.48,1.4],[.22,1.57],[.21,2.32],[.24,2.41]]];
function glaze(geo,n){
 const texture=new T.Texture(),paint=new Image();texture.image=paint;
 if(T.SRGBColorSpace)texture.colorSpace=T.SRGBColorSpace;else texture.encoding=T.sRGBEncoding;
 paint.onload=()=>{texture.needsUpdate=true;draw();};
 const line=(y,width)=>A.rect(0,y,1536,width,'#143f83');
 const border=A.times(12,i=>A.lotus(i*128+64,295,2.1));
 const motif=special?A.times(4,i=>A.group(`translate(${i*384} 0)`,A.rect(42,411,300,172,'#e7d6b1','#183f75')+A.rect(24,383,336,28,'#183f75')+A.times(7,j=>A.path(`M${56+40*j} 555v-97a15 15 0 0 1 30 0v97Z`,'#183f75'))+A.text(192,656,46,'1927 · 2027','#94352d'))):A.times(6,i=>A.group(`translate(${i*256} 0)`,n===1?A.wave(0,628,2.2)+A.wave(0,702,2.2):A.scroll(128,493,2)));
 paint.src='data:image/svg+xml,'+encodeURIComponent(A.svg(1536,896,A.rect(0,0,1536,896,'#f9f8eb')+line(8,10)+line(35,4)+line(214,4)+border+line(304,11)+line(332,4)+motif+line(782,6)+line(814,10)+line(869,7)));
 const m=mat(0xffffff,.06);m.map=texture;m.side=T.DoubleSide;return mesh(geo,m,0,0,0);
}
const objects=names.map((name,n)=>{
 if(special&&n===1){
  const dish=new T.Group();scene.add(dish);const m=mat(0xfffceb,.05);
  // The print has only a viewBox. Give it an explicit, square firing surface
  // before upload: WebGL cannot sample a dimensionless SVG directly.
  const faceMap=document.createElement('canvas');faceMap.width=faceMap.height=1024;
  const surface=faceMap.getContext('2d'),drawing=new Image();
  surface.fillStyle='#faf5e5';surface.fillRect(0,0,1024,1024);m.map=new T.CanvasTexture(faceMap);
  drawing.onload=()=>{surface.drawImage(drawing,0,0,1024,1024);m.map.needsUpdate=true;draw();};
  drawing.src='../../assets/img/hall/folio/anniversary-dish.svg';
  if(T.SRGBColorSpace)m.map.colorSpace=T.SRGBColorSpace;else m.map.encoding=T.sRGBEncoding;
  const face=new T.Mesh(new T.CircleGeometry(1.17,96),m),body=new T.Mesh(new T.CylinderGeometry(1.18,.99,.19,96),mat(0xebeacf,.07));body.rotation.x=Math.PI/2;body.position.z=-.098;dish.add(body,face);dish.position.y=1.17;dish.rotation.x=-.16;return dish;
 }
 const curve=new T.SplineCurve(profiles[n].map(p=>new T.Vector2(...p))),points=curve.getPoints(75),lip=points.at(-1).x;
 points.push(new T.Vector2(lip-.036,2.41),new T.Vector2(lip-.06,2.27),new T.Vector2(.02,2.13));
 const geo=new T.LatheGeometry(points,112),{uv,position}=geo.attributes;
 for(let i=0;i<uv.count;i++)uv.setY(i,position.getY(i)/2.41);
 return glaze(geo,n);
});
let angle=0,held=null;
function draw(){objects[index].rotation.y=angle;renderer.render(scene,camera);}
function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.position.set(0,2.25,Math.max(6.5,5.12/camera.aspect));camera.lookAt(0,1.05,0);camera.updateProjectionMatrix();renderer.setSize(w,h,false);draw();}
canvas.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;held={id:e.pointerId,x:e.clientX,a:angle};canvas.setPointerCapture(e.pointerId);};
canvas.onpointermove=e=>{if(held?.id===e.pointerId){angle=held.a+(e.clientX-held.x)*.014;draw();}};
canvas.onpointercancel=canvas.onlostpointercapture=canvas.onpointerup=()=>{held=null;};
canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();angle+=e.key==='ArrowLeft'?-.32:.32;draw();}};
new ResizeObserver(resize).observe(canvas);resize();select(0);
})();
