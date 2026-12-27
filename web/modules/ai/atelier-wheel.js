/* One cross-section drives the lathed mesh, brush coordinates and the non-WebGL renderer. */
(()=>{
 'use strict';
 const {clamp,radius,glazeColor,sample,wall}=KilnDesign;
 const G=KilnGlaze,tau=2*Math.PI,cols=112,rows=92,W=1280,H=G.bodyHeight;
 const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});

 function surface(clay,raw=false){
  const c=canvas(W,H),ctx=c.getContext('2d'),pixels=ctx.createImageData(W,H);
  let seed=327;const rand=()=>((seed=seed*16807%2147483647)/2147483647-.5);
  for(let y=0;y<H;y++){
   const ridge=raw?0:clay?Math.sin(y*.274+Math.sin(y*.049)*2)*2.8+Math.cos(y*.82)*1.65+Math.sin(y*.067)*2+rand()*5:rand()*1.5;
   for(let x=0;x<W;x++){
    const i=(y*W+x)*4,d=ridge+rand()*(clay?21:6);
    const extra=raw?3*Math.sin(x*.089+Math.sin(y*.043)*2)*Math.cos(y*.07)+4*Math.cos(x*.017+y*.021):clay?Math.sin(y*.273+Math.cos(x*.0147)*.45)*2.5+Math.sin(x*.025+y*.11)*.6:0;
    const n=d+extra;
    pixels.data[i]=(raw?161:clay?186:207)+n;pixels.data[i+1]=(raw?102:clay?129:193)+n;pixels.data[i+2]=(raw?72:clay?92:172)+n;pixels.data[i+3]=255;
   }
  }
  ctx.putImageData(pixels,0,0);return c;
 }
 const clay=surface(true),earth=surface(true,true),biscuit=surface(false);
 function wheel(host){
  const T=window.THREE,flat=canvas(W,G.atlasHeight),decals=canvas(W,H),ink=decals.getContext('2d'),surfaceCtx=flat.getContext('2d');
  const glazed=canvas(W,H),g=glazed.getContext('2d'),images=new Map();
  let canvasPick=null,tintDirty=false;
  let model,step=0,angle=0,heat=0,frame=0,dirty=true,partsDirty=false,paint=true,spin=false,when=0;
  let w=0,h=0,scale=0,benchY=0,viewHeight=46,centerY=15;
  let renderer,camera,scene,vessel,turntable,map,mat,sun,ambient,shape,bump,ctx2,display;
  const maxHeight=36,baseDepth=4.35,plateRadius=16.08;
  const home=.163,mask=KilnGlaze.mask(),guide=canvas(1,1),brush=guide.getContext('2d');
  const wet=canvas(W,G.atlasHeight),wetCtx=wet.getContext('2d'),rag=canvas(W,H),dry=rag.getContext('2d');
  let pitch=home,cos=Math.cos(pitch),sin=Math.sin(pitch),zoom=1,panX=0,panY=0,cx=0,cy=0;
  let tool='shape',selected=null,station=7,hover=null,strokeBefore=null,coatDirty=false,glint,ground,ray,parts,accessories;
  const chart=()=>tool==='wall'||tool==='outline';
  const measure=document.getElementById('measure'),readout=measure.firstElementChild;
  for(const [key,p] of Object.entries(KilnPrints)){
   const img=new Image();img.onload=()=>{images.set(key,KilnInk.transfer(img));if(model?.motif===key||model?.strokes.some(s=>s.art===key))update('print')};img.src=p.src;
  }
  function texture(){
   if(step===0){
    // Fade both the colour ridges and the normal relief under the same finger stroke.
    const p=model.solid?model.opening:1;
    if(p<1)surfaceCtx.drawImage(earth,0,0);
    if(p>0){surfaceCtx.globalAlpha=p;surfaceCtx.drawImage(clay,0,0);surfaceCtx.globalAlpha=1;}
    if(model.smooth.some(Boolean)){
     const finish=surfaceCtx.createLinearGradient(0,H,0,0);
     for(const [i,f] of model.smooth.entries())finish.addColorStop(i/14,`rgba(${169+17*p},${109+20*p},${77+15*p},${f*.986})`);
     surfaceCtx.fillStyle=finish;surfaceCtx.fillRect(0,0,W,H);
    }
   }
   else{
    KilnInk.paint(ink,model,images);
    const alpha=clamp(model.ink/100*(step>=3?.94+((model.firedAt??model.target)-1230)*.002:1),0,1);
    dry.drawImage(biscuit,0,0);dry.globalAlpha=alpha*.74;dry.drawImage(decals,0,0);dry.globalAlpha=1;
    tintDirty=step>=2;
   }
   coatDirty=true;
  }
  // Reuse the finished ink layer while adjusting the glaze thickness. Never paint the coverage mask here.
  function tint(){
   g.fillStyle=glazeColor(model);g.fillRect(0,0,W,H);
   g.globalAlpha=clamp(model.ink/100*(step>=3?.94+((model.firedAt??model.target)-1230)*.002:1),0,1);
   g.drawImage(decals,0,0);g.globalAlpha=1;
   if(model.dose!==.65){g.fillStyle=model.dose>.65?'#547d8b':'#ac9277';g.globalAlpha=Math.abs(model.dose-.65)*.5;g.fillRect(0,0,W,H);g.globalAlpha=1;}
   if(step===4&&model.result&&!model.result.passed)KilnGlaze.blemishes(g,model,W,H);
   if(step>=3&&(model.firedAt??model.target)>1290){g.fillStyle='#15396a0c';g.fillRect(0,0,W,H);}
  }
  function composite(){
   if(tintDirty&&step>=2)tint();tintDirty=false;
   const partial=step===2||step>=3&&model.coated<1;
   const matt=step===4&&model.result?.issues.some(i=>i.type==='thin'||i.type==='cold');
   if(step>0)surfaceCtx.drawImage(step>=2&&!partial?glazed:rag,0,0);
   wetCtx.clearRect(0,0,W,H);
   if(partial&&model.coated>0){
    wetCtx.drawImage(mask(model),0,0,W,H);
    wetCtx.globalCompositeOperation='source-in';wetCtx.drawImage(glazed,0,0);wetCtx.globalCompositeOperation='source-over';
    surfaceCtx.drawImage(wet,0,0);
   }
   if(matt){surfaceCtx.globalAlpha=.67;surfaceCtx.drawImage(rag,0,0);surfaceCtx.globalAlpha=1;}
   // Pad the body texture before the separate fitting ramp to prevent colour
   // bleeding into the foot. Its horizontal coordinate is per-vertex wetness.
   for(const ctx of [surfaceCtx,wetCtx]){
    ctx.drawImage(ctx.canvas,0,H-1,W,1,0,H,W,16);
    if(step<2||!accessories)continue;
    const ramp=ctx.createLinearGradient(W*.25,0,W*.75,0);
    ramp.addColorStop(0,ctx===wetCtx?'#000':'#cfc1ac');
    ramp.addColorStop(1,ctx===wetCtx?'#fff':glazeColor(model));
    ctx.fillStyle=ramp;ctx.fillRect(0,H+16,W,16);
   }
   if(accessories&&step>=2){
    G.fitUV(model,accessories.uv);
    if(renderer){const uv=parts.geometry.attributes.uv;uv.array.set(accessories.uv);uv.needsUpdate=true;}
   }
   if(map){map.needsUpdate=true;glint.needsUpdate=true;}
  }
  function init3D(){
   if(!T)return false;
   const cv=canvas(1,1);const gl=cv.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true})||cv.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true});
   if(!gl)return false;
   renderer=new T.WebGLRenderer({canvas:cv,context:gl,alpha:true,antialias:true,preserveDrawingBuffer:true});
   renderer.setClearColor(0,0);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));display=cv;
   scene=new T.Scene();camera=new T.OrthographicCamera(-20,20,23,-23,.1,260);
   camera.position.set(0,centerY+sin*110,cos*110);camera.lookAt(0,centerY,0);
   ambient=new T.HemisphereLight(0xfffcf8,0xc4cde0,.405);scene.add(ambient);
   function directional(color,power,x,y,z){const light=new T.DirectionalLight(color,power);light.position.set(x,y,z);scene.add(light);return light;}
   sun=directional(0xfff6ea,.50,-45,55,50);directional(0xbbdafa,.17,45,8,20);directional(0xfff5e2,.32,7,25,-37);
   const tex=c=>{const t=new T.CanvasTexture(c);t.wrapS=T.RepeatWrapping;t.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4);return t};
   map=tex(flat);bump=tex(clay);glint=tex(wet);ray=new T.Raycaster();
   for(const t of [map,glint]){t.repeat.y=G.ratio;t.offset.y=1-G.ratio;}
   mat=new T.MeshPhongMaterial({map,vertexColors:true,side:T.DoubleSide,bumpMap:bump});
   vessel=new T.Mesh(new T.BufferGeometry(),mat);scene.add(vessel);
   parts=new T.Mesh(new T.BufferGeometry(),mat);vessel.add(parts);
   turntable=new T.Group();scene.add(turntable);
   function drum(rt,rb,height,y,color,shine=10){
    const piece=new T.Mesh(new T.CylinderGeometry(rt,rb,height,128),new T.MeshPhongMaterial({color,shininess:shine,specular:0x524736}));
    piece.position.y=y;turntable.add(piece);return piece;
   }
   drum(12.35,13.75,1.75,-3.3,0x203339);drum(13.75,13.72,.27,-4.2,0x152931);
   drum(13.8,14.05,.19,-3.95,0xad8052);drum(13.45,13.78,.16,-3.5,0x78532e);
   drum(14.92,13.8,.88,-2.45,0x182b30);drum(15.74,14.92,.46,-1.92,0x9b7342);
   drum(16.05,15.83,1.4,-1.08,0x26424b);drum(16.08,16.07,.09,-1.32,0xd5ad70);drum(16.08,16.07,.09,-1.55,0xa17b4e);
   drum(15.9,16.08,.27,-.34,0xdbb582);drum(15.73,15.85,.22,-.15,0x606259);
   const plate=canvas(1024,1024),c=plate.getContext('2d');
   c.fillStyle='#434e49';c.fillRect(0,0,1024,1024);
   for(let i=500;i>0;i--){c.beginPath();c.arc(512,512,i,0,tau);c.strokeStyle=`rgba(185,164,126,${.26+.12*Math.sin(i*.6)+.2*Math.random()})`;c.lineWidth=1;c.stroke()}
   for(const i of [122,196,282,354,421,455,463,472,496]){c.strokeStyle=i>450?'#ceb687':'#3c433c';c.lineWidth=i>450?2:3;c.beginPath();c.arc(512,512,i,0,tau);c.stroke()}
   for(let i=0;i<120;i++){c.save();c.translate(512,512);c.rotate(tau*i/120);c.fillStyle='#edd5a8a6';c.fillRect(0,473,2,i%5?8:18);c.restore()}
   const disc=new T.Mesh(new T.CircleGeometry(15.74,128),new T.MeshPhongMaterial({map:tex(plate),specular:0x666258,shininess:26}));disc.rotation.x=-Math.PI/2;disc.position.y=-.01;turntable.add(disc);
   function shadow(size,y,alpha){
    const c=canvas(256,256),ctx=c.getContext('2d'),rad=ctx.createRadialGradient(128,128,0,128,128,128);
    rad.addColorStop(0,'#1f190fcf');rad.addColorStop(.54,'#1f190fb8');rad.addColorStop(.74,'#1f190f5a');rad.addColorStop(1,'#1f190f00');ctx.fillStyle=rad;ctx.fillRect(0,0,256,256);
    const shade=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false,opacity:alpha}));shade.rotation.x=-Math.PI/2;shade.position.y=y;scene.add(shade);return shade;
   }
   ground=shadow(42,-4.36,.66);ground.position.x=1.3;ground.scale.y=.88;
   vessel.contact=shadow(2,.015,.86);return true;
  }
  const section=()=>KilnDesign.section(model,step);
  // Off-centre mass, absorbed pressure and diagonal folds on a closed ball of clay.
  function lump(pt,a){
   const {r,level:v,y}=pt,dx=Math.sin(a),dz=Math.cos(a),p=r*dx,q=r*dz;
   const t=(1-sample(model.smooth,v))*(1-model.opening),dent=(x,z,k)=>Math.exp(-((p-x)**2+(q-z)**2)/k);
   const crease=(b,f)=>Math.exp(-(((v-b-.085*Math.sin(a*2+f)-.035*Math.sin(a*5+f))/.031)**2));
   const n=(.045*Math.cos(3*a+.8+4*v)+.065*Math.sin(2*a-1.8*v)+.02*Math.sin(5*a-.8*v)+.012*Math.cos(9*a+13*v));
   const fold=crease(.25,1)*(.5+.46*Math.cos(a*2.4)) + crease(.62,2)*(.46+.44*Math.sin(3*a));
   const R=r*(1+t*(n-.062*fold-.02*Math.cos(5*a+v*24)*Math.sin(2*a-v*4)));
   const top=.32*Math.sin(p*.83+q*.48)+.25*Math.cos(q*.94-p*.32)-1.04*dent(2.7,1.2,4)-.58*dent(-3,4.4,3.3);
   const relief=t*Math.min(1,model.height/10)*(1-model.opening)**3;
   return [R*dx-t*v*v*1.65,y+relief*v**3*(top+p*.093),R*dz+t*.64*v*v];
  }
  function fitParts(){
   accessories=KilnDesign.fittings(model);
   if(!renderer)return;
   parts.visible=!!accessories;
   if(!accessories)return;
   const {pos,uv,index,normal}=accessories;
   const geo=parts.geometry;
   const layout=accessories.outlines.map(line=>line.length).join('/');
   if(geo.userData.layout!==layout){
    geo.dispose();parts.geometry=new T.BufferGeometry();parts.geometry.userData.layout=layout;
    for(const [name,arr,n] of [['position',pos,3],['normal',normal,3],['uv',uv,2],['color',new Float32Array(pos.length).fill(1),3]])
     parts.geometry.setAttribute(name,new T.Float32BufferAttribute(arr,n));
    parts.geometry.setIndex(index);
   }else{
    geo.attributes.position.array.set(pos);geo.attributes.position.needsUpdate=true;
    geo.attributes.uv.array.set(uv);geo.attributes.uv.needsUpdate=true;
    geo.attributes.normal.array.set(normal);geo.attributes.normal.needsUpdate=true;
   }
   parts.geometry.computeBoundingSphere();
  }
  function lathe(){
   const rings=section(),points=rings.map(({r,y})=>new T.Vector2(r,y));
   if(!shape||shape.userData.open!==KilnDesign.openForm(model)||shape.attributes.position.count!==(cols+1)*points.length){
    shape=new T.LatheGeometry(points,cols,-Math.PI,tau);shape.userData.open=KilnDesign.openForm(model);vessel.geometry.dispose();vessel.geometry=shape;
    const color=[];const uv=shape.attributes.uv;
    for(let i=0;i<=cols;i++)for(let j=0;j<points.length;j++){
     const {k,v}=rings[j];color.push(k,k,k);uv.setXY(i*points.length+j,i/cols,v);
    }
    shape.setAttribute('color',new T.Float32BufferAttribute(color,3));
   }
   const {position:pos,uv,color}=shape.attributes;
   // The inner floor slides; update its physical height, UV and shade even when the vertex count is unchanged.
   const relevel=shape.userData.step!==step||step===0&&(shape.userData.floor!==rings.at(-1).level||shape.userData.solid!==model.solid);
   shape.userData.step=step;shape.userData.floor=rings.at(-1).level;shape.userData.solid=model.solid;
   for(let i=0;i<=cols;i++){
    const t=i/cols*tau-Math.PI,x=Math.sin(t),z=Math.cos(t);
    for(let j=0;j<points.length;j++){const pt=points[j],index=i*points.length+j;
     if(relevel){const {k,v}=rings[j];uv.setY(index,v);color.setXYZ(index,k,k,k);}
     if(model.solid)pos.setXYZ(index,...lump(rings[j],t));else pos.setXYZ(index,x*pt.x,pt.y,z*pt.x);}
   }
   if(relevel){uv.needsUpdate=color.needsUpdate=true;}
   pos.needsUpdate=true;shape.computeVertexNormals();shape.computeBoundingSphere();
   const normal=shape.attributes.normal;
   for(let j=0;j<points.length;j++){
    const last=cols*points.length+j;
    const x=(normal.getX(j)+normal.getX(last))/2,z=(normal.getZ(j)+normal.getZ(last))/2;
    for(const i of [j,last])normal.setXYZ(i,x,normal.getY(i),z);
   }

  }
  function metrics(){
   const mh=model.height;
   // Frame the whole throwing bench, not the changing clay bounds. The foot is
   // always at world y=0; leave room for the full 36 cm pull and the drum below.
   if(step===0){
    centerY=(maxHeight-baseDepth)/2;
    const extent=(maxHeight-centerY)*cos+plateRadius*Math.abs(sin);
    viewHeight=Math.max(35,2*extent+1.5,35*h/w);
   }else{
    const span=accessories?Math.max(...accessories.outlines.flat().map(p=>Math.abs(p[0])))*2+3:0;
    const height=accessories?Math.max(mh,...accessories.outlines.flat().map(p=>p[1])):mh;
    centerY=height*.48;
    viewHeight=Math.max(30,height+14,Math.max(35,span)*h/w);
   }
   // Magnify the whole scene about the foot. Camera, guides, picking and the
   // Canvas renderer all share the same world-to-screen transform.
   scale=h/viewHeight*zoom;benchY=h/2+centerY*cos*h/viewHeight;
   cx=w/2+panX;
   const bottom=benchY+panY,high=mh*scale*cos;
   cy=bottom-centerY*cos*scale;
   if(renderer){
    camera.position.set(0,centerY+sin*110,cos*110);camera.lookAt(0,centerY,0);
    camera.left=-cx/scale;camera.right=(w-cx)/scale;camera.top=cy/scale;camera.bottom=(cy-h)/scale;
    vessel.contact.scale.setScalar(model.radii[0]*1.68);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
   }
   measure.hidden=Math.abs(pitch-home)>.12||zoom>1.12||chart();
   const factor=step===4?KilnGlaze.heightFactor(model):1;
   measure.style.bottom=(host.parentElement.clientHeight-host.offsetTop-bottom)+'px';measure.style.top='auto';measure.style.height=high*factor+'px';
   readout.textContent=(model.height*factor).toFixed(1)+' cm';return {bottom,high};
  }
  function project(u,v){
   const t=1-v,a=(u-.5)*tau+angle,r=radius(model.radii,t);
   return {x:cx+Math.sin(a)*r*scale,y:cy+((centerY-t*model.height)*cos+r*Math.cos(a)*sin)*scale,front:Math.cos(a)>0};
  }
  function crown(bottom){
   if(!model.solid||tool!=='shape'||pitch<-.05)return null;
   const [x,y,z]=lump({r:0,y:model.height+.035,level:1},0);
   return {x:cx+(x*Math.cos(angle)+z*Math.sin(angle))*scale,
    y:bottom+(sin*(z*Math.cos(angle)-x*Math.sin(angle))-y*cos)*scale,
    rx:clamp(scale*2.65,22,56),ry:clamp(scale*1.65,16,38)};
  }
  function hit(x,y){
   const {bottom,high}=metrics(),dx=(x-cx)/scale,axial=(bottom-y)/high;
   let t=clamp(axial,0,1);
   for(let i=0;i<4;i++){
    const r=radius(model.radii,t),z=Math.sqrt(Math.max(0,r*r-dx*dx));
    t=clamp((bottom-y+z*sin*scale)/high,0,1);
   }
   const r=radius(model.radii,t);
   let u=KilnInk.wrap(.5+(Math.asin(clamp(dx/r,-1,1))-angle)/tau);
   let inside=Math.abs(dx)<=r+Math.max(.42,5/scale)&&y>=bottom-high-scale*(1+sin*model.radii.at(-1))&&y<=bottom+scale*(1+sin*model.radii[0]);
   // Exclude the top and stepped sides of the stand from background orbit drags.
   const bx=dx,by=(y-bottom)/scale;
   const edge=sin*Math.sqrt(Math.max(0,plateRadius**2-bx*bx));
   const onStand=step===0&&pitch>=0&&Math.abs(bx)<=plateRadius&&by>=-edge&&by<=edge+(Math.abs(bx)<14?baseDepth:2.45)*cos;
   if(!renderer&&onStand&&(y-bottom)/scale>sin*Math.sqrt(Math.max(0,model.radii[0]**2-dx*dx)))inside=false;
   let bodyHit=false,partHit=null,surface=null;
   const glazing=step===2&&tool==='glaze'&&accessories;
   const joints=step===0&&tool==='shape'&&accessories;
   if(renderer&&shape&&!chart()){
    ray.setFromCamera({x:2*x/w-1,y:1-2*y/h},camera);
    const match=ray.intersectObject(vessel,false)[0];
    bodyHit=!!match;
    if(joints||glazing){
     const part=ray.intersectObject(parts,false)[0];
     if(part&&(!match||part.distance<match.distance))partHit=part;
    }
    if(match){
     inside=step===0||KilnDesign.openForm(model)||match.face.a%(shape.attributes.position.count/(cols+1))<=rows+2;
     u=KilnInk.wrap(match.uv.x);t=clamp(match.uv.y,0,1);
    }else if(step!==0||onStand)inside=false;
   }
   if(glazing){
    // The lid, knob, spout and handle share a mesh. Intersect the nearest
    // visible triangle before deciding whether this gesture is an orbit.
    if(partHit){
     const vertex=partHit.face.a,{x,y,z}=parts.worldToLocal(partHit.point);
     surface={vertex,x,y,z};
    }else if(!renderer)surface=canvasPick?.(x-cx,y-bottom);
    if(surface){
     surface.name=accessories.regions.find(r=>surface.vertex>=r.start&&surface.vertex<r.end).name;
     inside=true;
    }
   }
   const top=crown(bottom),onTop=!!top&&((x-top.x)/top.rx)**2+((y-top.y)/top.ry)**2<=1;
   if(onTop){inside=true;t=1;}
   let fitting=null,ring=null;
   if(joints){
    const stride=joints.cols;
    let best=Infinity;
    for(const name of ['handle','spout']){
     const path=joints[name+'Path'];if(!path)continue;
     const last=path.length-1,limit=name==='handle'?last-1:last;
     if(partHit){
      // Interpolate the actual triangle's material row. This selects the front
      // surface even when two lengths overlap in a foreshortened view.
      const [start,end]=joints[name+'Range'],index=partHit.faceIndex*3;
      if(index<start||index>=end)continue;
      const {a,b,c}=partHit.face,pos=parts.geometry.attributes.position;
      const vertex=i=>new T.Vector3().fromBufferAttribute(pos,i);
      const bary=T.Triangle.getBarycoord(parts.worldToLocal(partHit.point),vertex(a),vertex(b),vertex(c),new T.Vector3());
      const row=i=>Math.floor((i-joints.index[start])/stride);
      const j=Math.round(row(a)*bary.x+row(b)*bary.y+row(c)*bary.z);
      // The hollow mouth returns along the inside after a single rounded lip.
      ring=clamp(j>last?2*last+2-j:j,1,limit);fitting=name;break;
     }
     // Canvas and the small hit margin on empty pixels use projected centres.
     if(renderer?bodyHit:inside)continue;
     for(let i=1;i<=limit;i++){
      const [px,py,,,r]=path[i],sx=cx+px*Math.cos(angle)*scale,sy=bottom-(py*cos+px*Math.sin(angle)*sin)*scale;
      const d=Math.hypot(x-sx,y-sy);
      if(d>=best||d>Math.max(11,r*scale+4))continue;
      best=d;fitting=name;ring=i;
     }
    }
   }
   return {t,u,v:1-t,inside,surface,fitting,ring,onStand,onTop,side:dx<0?-1:1,scale,level:clamp(axial,0,1)*14,radial:dx,onGrid:axial>=0&&axial<=1.06&&Math.abs(dx)<13.6};
  }
  function view(tilt,newZoom=zoom,x,y,dx=0,dy=0){
   pitch=clamp(tilt,-1.48,1.54);cos=Math.cos(pitch);sin=Math.sin(pitch);
   const next=clamp(newZoom,.8,4);
   // During the initial approach keep the throwing wheel centred. Closer in,
   // track the pointed detail. Painting always follows the brush from 100%.
   const fixed=step===0?1.33:1,ratio=Math.max(fixed,next)/Math.max(fixed,zoom);
   const move=(v,p,anchor,delta,limit)=>next<=1?0:clamp(v*ratio+(p-anchor)*(1-ratio)+delta,-limit,limit);
   let focusX=x??w/2,focusY=y??h/2;
   if(step===0&&next>zoom&&model){
    // A wheel event in the large area above a low cup should not send the
    // entire cup out of view. Keep the target on or near the actual clay.
    const radius=Math.max(...model.radii),side=radius+(model.spout?.length||0);
    const top=benchY+panY-(model.height*cos+radius*Math.abs(sin))*scale;
    focusX=clamp(focusX,cx-side*scale,cx+side*scale);
    focusY=clamp(y??(top+benchY+panY)/2,top,benchY+panY);
   }
   panX=move(panX,focusX,w/2,dx,w*(next-1)*.52);
   panY=move(panY,focusY,benchY,dy,h*(next-1)*.83);
   zoom=next;
   document.getElementById('zoomRead').textContent=Math.round(zoom*100)+'%';
   host.dataset.pitch=String(Math.round(pitch*180/Math.PI));host.dataset.zoom=zoom.toFixed(2);
   if(model)metrics();queue();
  }
  function homeView(resetAngle=false){
   if(resetAngle)angle=0;
   const open=step!==0&&model&&KilnDesign.openForm(model);
   view(open?(model.height<5?.91:.48):home,1);
  }
  function fallback(){
   const c=ctx2,{bottom,high}=metrics();c.setTransform(display.width/w,0,0,display.height/h,0,0);c.clearRect(0,0,w,h);c.translate(cx,bottom);
   function roundel(r,y,fill){c.beginPath();c.ellipse(0,y*scale,r*scale,Math.max(.01,r*scale*Math.abs(sin)),0,0,tau);c.fillStyle=fill;c.fill()}
   if(pitch>=0)for(const [r,y,t] of [[14,4,'#213236'],[14,3.6,'#bfa06d'],[14,3.25,'#294049'],[16,1.9,'#132e39'],[16,1.4,'#ad8458'],[16,1.15,'#2d4349'],[16,.17,'#b18f62'],[15.8,0,'#766a55'],[14.9,0,'#a78d67'],[14.75,0,'#80735d']])roundel(r,y,t);
   if(chart())return;
   if(step===0||accessories||step===4&&model.result?.passed===false||Math.abs(pitch-home)>.14){canvasPick=KilnGuides.projected(c,{model,scale,flat,angle,cos,sin,section:section(),lump,accessories,sy:step===4?KilnGlaze.heightFactor(model):1});return;}
   roundel(model.radii[0],0,step?'#c2bcb1':'#965d41');
   const a=(((angle/tau)%1)+1)%1;
   for(let y=0;y<high;y++){
    const v=y/high,r=radius(model.radii,1-v)*scale,Y=y-high;
    const u=(1.25-a)%1;
    c.save();c.beginPath();c.rect(-r,Y,r*2,1.25);c.clip();
    for(const shift of [-1,0,1])c.drawImage(flat,0,Math.floor(v*(H-1)),W,1,-r+4*r*(shift-u),Y,4*r,1.4);
    c.restore();
    const shade=c.createLinearGradient(-r,0,r,0);for(const [stop,color] of [[0,'#23150483'],[.22,'#fff6df3d'],[.6,'#fffefa0a'],[.94,'#29170682'],[1,'#38251b76']])shade.addColorStop(stop,color);c.fillStyle=shade;c.fillRect(-r,Y,r*2,1);
   }
   if(heat>0){c.fillStyle=`rgba(248,112,39,${heat*.4})`;c.globalCompositeOperation='source-atop';c.fillRect(-w,-h,w*2,h*2);c.globalCompositeOperation='source-over';}
   roundel(model.radii.at(-1),-model.height*cos,step?'#f8f4e8':'#d39b70');roundel(model.radii.at(-1)-wall(model,1),-model.height*cos,step?'#827c70':'#6f432f');
  }
  function render(time){
   frame=0;if(!model||!w||!h)return;
   if(spin){angle+=Math.min(48,time-(when||time))*.00065;when=time;queue()}
   if(paint){texture();paint=false}
   if(partsDirty||dirty){fitParts();partsDirty=false;}
   if(coatDirty){composite();coatDirty=false;}
   if(dirty){if(renderer)lathe();dirty=false;}
   const {bottom,high}=metrics();
   if(!renderer)fallback();
   else{
    const flaws=step===4&&model.result?.issues;
    const shine=flaws&&flaws.some(i=>i.type==='thin'||i.type==='cold')?0:(step>=2?model.gloss/100:0);
    vessel.scale.y=step===4?KilnGlaze.heightFactor(model):1;
    const spec=step===2||step>2&&model.coated<1?glint:null;
    if(mat.specularMap!==spec){mat.specularMap=spec;mat.needsUpdate=true;}
    mat.specular.setScalar(step===0?.062:.012+.32*shine);mat.shininess=step===0?12:22+78*shine;
    mat.bumpMap=step===0?map:bump;mat.bumpScale=step===0?.065+.215*(1-model.opening):.008;
    mat.emissive.setRGB(heat*.39,heat*.09,heat*.009);sun.color.setRGB(1,.95-heat*.46,.9-heat*.68);
    vessel.visible=!chart();turntable.visible=ground.visible=pitch>=0;vessel.contact.visible=pitch>=0&&!chart();
    vessel.rotation.y=angle;turntable.rotation.y=step===0?0:angle;renderer.render(scene,camera);
   }
   brush.setTransform(guide.width/w,0,0,guide.height/h,0,0);brush.clearRect(0,0,w,h);
   KilnGuides.draw(brush,{model,tool,crown:crown(bottom),selected,station,hover,strokeBefore,cx,bottom,high,scale,w,h,sin,cos,angle,accessories,project});
  }
  function queue(){if(!frame)frame=requestAnimationFrame(render)}
  function update(kind){if(kind==='parts')partsDirty=true;if(kind==='all'||kind==='form')dirty=true;if(kind==='all'||kind==='print')paint=true;if(kind==='tint')tintDirty=coatDirty=true;if(kind==='coat')coatDirty=true;queue()}
  function resize(){
   w=host.clientWidth;h=host.clientHeight;if(!w||!h)return;
   guide.width=w*2;guide.height=h*2;
   if(renderer)renderer.setSize(w,h,false);
   else {display.width=w*1.6;display.height=h*1.6}
   if(model)metrics();queue();
  }
  // Capture only the vessel, never a screenshot of the user's page. A text
  // reviewer gets small tonal grids; a configured vision reviewer also gets
  // the corresponding four views, independent of zoom, highlights and orbit.
  function reviewEvidence(vision){
   if(dirty||paint||coatDirty||partsDirty){cancelAnimationFrame(frame);render(performance.now());}
   const side=320,sheet=canvas(2*side,2*side),ctx=sheet.getContext('2d');
   const sample=canvas(56,24).getContext('2d',{willReadFrequently:true});
   const grid=(img,width,isInk=false)=>{
    sample.clearRect(0,0,width,24);sample.imageSmoothingQuality='high';sample.drawImage(img,0,0,width,24);
    const p=sample.getImageData(0,0,width,24).data;
    let str='';
    for(let i=0;i<p.length;i+=4){
     const value=isInk?(255-p[i])*p[i+3]/255:255-p[i];
     str+=p[i+3]<8?' ':isInk?(value<5?' ':value<22?'.':value<55?'+':value<110?'*':'#'):
      (value<70?'.':value<110?'+':value<160?'*':'#');
    }
    return str;
   };
   const views=[],plate=canvas(side,side),view=plate.getContext('2d');
   const pts=accessories?.outlines.flat()||[],extent=Math.max(...model.radii,...pts.map(p=>Math.abs(p[0])));
   const height=Math.max(model.height+.4,...pts.map(p=>p[1]));
   const tops=KilnDesign.openForm(model),tilt=tops?.43:.14;
   ctx.fillStyle='#fcf9f0';ctx.fillRect(0,0,sheet.width,sheet.height);
   const hidden=renderer?[turntable,ground,vessel.contact]:[],states=hidden.map(n=>n.visible);
   try{
    hidden.forEach(n=>n.visible=false);
    for(const [yaw,pitch] of [[0,tilt],[Math.PI,tilt],[-Math.PI/2,tilt],[Math.PI/2,tops?1.29:.58]]){
     const cos=Math.cos(pitch),sin=Math.sin(pitch),framing=1.09*Math.max(2*extent,height*cos+2*extent*sin);
     view.clearRect(0,0,side,side);
     if(renderer){
      const size=Math.min(w,h),dx=w*framing/(2*size),dy=h*framing/(2*size);
      const camera=new T.OrthographicCamera(-dx,dx,dy,-dy,.1,260);
      camera.position.set(0,height/2+sin*110,cos*110);camera.lookAt(0,height/2,0);
      vessel.rotation.y=yaw;renderer.render(scene,camera);
      const edge=Math.min(display.width,display.height);
      view.drawImage(display,(display.width-edge)/2,(display.height-edge)/2,edge,edge,0,0,side,side);
     }else{
      const scale=side/framing;
      view.save();view.translate(side/2,side/2+height/2*cos*scale);
      KilnGuides.projected(view,{model,scale,flat,angle:yaw,cos,sin,section:section(),lump,accessories});view.restore();
     }
     ctx.drawImage(plate,views.length%2*side,Math.floor(views.length/2)*side);
     views.push(grid(plate,24));
    }
   }finally{
    hidden.forEach((n,i)=>n.visible=states[i]);
    if(renderer){vessel.rotation.y=angle;renderer.render(scene,camera);}
   }
   return {views,ink:grid(decals,56,true),image:vision?sheet.toDataURL('image/jpeg',.9):undefined};
  }
  function image(){
   const save={pitch,zoom,panX,panY};homeView();cancelAnimationFrame(frame);render(performance.now());const c=canvas(1000,1100),p=c.getContext('2d');
   const paper=p.createRadialGradient(400,200,50,500,540,810);paper.addColorStop(0,'#fffdf6');paper.addColorStop(1,'#e9e1d1');p.fillStyle=paper;p.fillRect(0,0,c.width,c.height);
   const reach=accessories?Math.max(...accessories.outlines.flat().map(([x])=>Math.abs(x))):0;
   const size=viewHeight*Math.min(920/46,866/Math.max(33,reach*2),855/viewHeight);p.drawImage(display,(1000-size*w/h)/2,470-size/2,size*w/h,size);
   p.strokeStyle='#a3926f';p.strokeRect(27,27,946,1046);p.textAlign='center';p.fillStyle='#1a4057';p.font='45px MuseumKai,serif';p.fillText(model.name||'青花习作',500,974,900);p.font='24px MuseumKai,serif';p.fillText(`瓷光集  ·  ${KilnDesign.artTitle(model)}  /  ${KilnDesign.glazeTitle(model)}  /  ${model.height.toFixed(1)} cm`,500,1025);view(save.pitch,save.zoom);panX=save.panX;panY=save.panY;return c;
  }
  try{init3D()}catch{renderer=null;}
  if(!renderer){display=canvas(1,1);ctx2=display.getContext('2d')}
  guide.id="wheelGuide";guide.setAttribute("aria-hidden","true");host.append(display,guide);host.dataset.renderer=renderer?'webgl':'canvas';new ResizeObserver(resize).observe(host);resize();
  return {hit,section,update,image,reviewEvidence,textureImage(){if(paint)texture();composite();return flat.toDataURL('image/jpeg',.94)},view,homeView,zoom:()=>zoom,pitch:()=>pitch,
   fill(p,tone){if(paint){texture();paint=false;}return KilnInk.fill(ink,p,tone)},
   tool(v){tool=v;selected=hover=strokeBefore=null;if(chart()&&pitch!==home)view(home);queue()},
   guide(index,level){selected=index;station=level;queue()},
   cursor(p,before=null){hover=p;strokeBefore=before;queue()},
   angle:()=>angle,rotate(v){angle=v;queue()},spinning(v){spin=v;when=0;queue()},
   fittings:()=>accessories,
   set(m,i){model=m;step=i;heat=0;accessories=null;canvasPick=null;update('all')},heat(v){heat=v;queue()}};
 }
 window.KilnWheel=wheel;
})();
