// The loose leaf, plus the first-spread model while attached to it. The book and links remain
// ordinary HTML. If the graphics context or a print is unavailable, the same
// material coordinates still drive the two-sided CSS sheet.
(() => {
'use strict';
window.PorcelainSheet = (view, paper) => {
  const {W,H}=paper, canvas=document.createElement('canvas');
  canvas.className='sheet-canvas'; canvas.hidden=true; canvas.setAttribute('aria-hidden','true'); view.append(canvas);
  let gl,program,positions,indices,uniforms,facets=0,failed=!window.WebGLRenderingContext;
  let pair='',useMesh=false,front,back,model,viewport,originY,dpr=1;
  let atlas=null,atlasRequested=false,figurePositions,figureIndices,figureCount=0,figureVisible=false;const attributes=[];
  const faces=new Map(),artwork=new Map(),proof=window.PorcelainProof?.(view);
  let bound=false,stockChange,maskBuffer,maskOrder,maskAngle,maskGrowth,maskTilt,maskDirty=true;
  const ds=paper.steps,mask=new Float32Array(2*(ds.length-1)*24);
  function show(on){if(useMesh===on)return;useMesh=on;canvas.hidden=!on;view.classList.toggle('mesh-sheet',on);}
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;endBound();show(false);stockChange?.()});
  function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('sheet shader');return s;}
  function init(){
    if(failed)return false;if(program)return true;
    try {
      gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,stencil:false,preserveDrawingBuffer:false});if(!gl)throw Error('no graphics context');
      const vert=shader(gl.VERTEX_SHADER,`attribute vec3 point;attribute vec2 uv;attribute float light;
        uniform mat4 model;uniform bool mounted;uniform mat4 mount;uniform vec4 view;uniform float origin;varying vec2 tex;varying float tint;
        void main(){vec4 local=vec4(point,1.);if(mounted)local=mount*local;vec3 p=(model*local).xyz;float w=1.-p.z/view.w;
          gl_Position=vec4(2.*p.x/view.x,origin*w-2.*(view.z+p.y)/view.y,.5*(w-1.),w);tex=uv;tint=light;}`);
      const frag=shader(gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 tex;varying float tint;
        uniform sampler2D recto;uniform sampler2D verso;uniform float swing;uniform bool figure;
        void main(){if(figure){gl_FragColor=vec4(mix(texture2D(recto,tex).rgb,vec3(.208,.196,.208),tint),1.);return;}vec3 pigment=gl_FrontFacing?texture2D(recto,tex).rgb:texture2D(verso,vec2(1.-tex.x,tex.y)).rgb;
          float shade=swing*(.125+(gl_FrontFacing?-.105:.105)*tint);gl_FragColor=vec4(mix(pigment,vec3(.251,.318,.318),shade),1.);}`);
      program=gl.createProgram();gl.attachShader(program,vert);gl.attachShader(program,frag);gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('sheet program');gl.deleteShader(vert);gl.deleteShader(frag);gl.useProgram(program);
      uniforms=Object.fromEntries(['model','view','origin','swing','figure','mounted','mount'].map(k=>[k,gl.getUniformLocation(program,k)]));
      positions=gl.createBuffer();indices=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,positions);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
      for(const [name,count,offset] of [['point',3,0],['uv',2,12],['light',1,20]]){const a=gl.getAttribLocation(program,name);attributes.push([a,count,offset]);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,count,gl.FLOAT,false,24,offset);}
      gl.uniform1i(gl.getUniformLocation(program,'recto'),0);gl.uniform1i(gl.getUniformLocation(program,'verso'),1);
      gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);return true;
    }catch{failed=true;show(false);return false;}
  }
  let localStock;
  function stockURL(url){
    if(location.protocol!=='file:'||!url.startsWith('assets/img/hall/'))return url;
    // Chromium cannot upload an opaque file:// image into a WebGL texture.
    // Load only our bundled page and photographic prints, and only for a local-file visit.
    if(!localStock)localStock=new Promise(resolve=>{const script=document.createElement('script');
      script.onload=()=>{resolve(window.PorcelainLocalStock||{});delete window.PorcelainLocalStock;script.remove();};
      script.onerror=()=>{resolve({});script.remove();};script.src='assets/js/porcelain-local-stock.js?v=left-print12';document.head.append(script);});
    return localStock.then(stock=>stock[url.split('/').pop().split('?')[0]]||url);
  }
  async function load(url){const src=await stockURL(url);return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=src;});}
  function prepareAtlas(){
    if(atlasRequested||failed)return;atlasRequested=true;
    // CSS and WebGL sample the identical printed sheet; moving the leaf must
    // not swap the landmark back to a differently painted building.
    const stock=window.PorcelainBowl?.atlas;if(!stock)return;
    load(stock.src).then(img=>{
      if(failed||!init())return;
      atlas=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,atlas);
      for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);
      figurePositions=gl.createBuffer();figureIndices=gl.createBuffer();
      maskBuffer=gl.createBuffer();maskOrder=gl.createBuffer();const count=mask.length/24,order=new Uint16Array(6*count);
      for(let i=0;i<count;i++){const a=4*i;order.set([a,a+1,a+2,a+2,a+1,a+3],6*i);}
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,maskOrder);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,order,gl.STATIC_DRAW);
      bind(positions,indices);stockChange?.();
    }).catch(()=>{}); // CSS fold stays available if the print is unreadable.
  }
  function bind(buffer,order){gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,order);for(const [a,n,o] of attributes)gl.vertexAttribPointer(a,n,gl.FLOAT,false,24,o);}
  const mounts=new Map();let mounted=null,packetPose=null;
  function preparePacket(packet){if(!packet||failed||mounts.has(packet))return;const mesh={};mounts.set(packet,mesh);
    packet.bitmap(load).then(img=>{if(failed||!init())return;const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);
      mesh.buffer=gl.createBuffer();mesh.order=gl.createBuffer();bind(mesh.buffer,mesh.order);gl.bufferData(gl.ARRAY_BUFFER,packet.data,gl.STATIC_DRAW);
      mesh.count=packet.data.length/24*6;const order=new Uint16Array(mesh.count);
      for(let k=0;k<mesh.count/6;k++){const a=4*k;order.set([a,a+1,a+2,a+2,a+1,a+3],6*k);}gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,order,gl.STATIC_DRAW);bind(positions,indices);mesh.texture=tex;
    }).catch(()=>{});} // If an asset cannot be uploaded, keep the real CSS fold.
  function drawPacket(){if(!packetPose||!mounted?.texture)return;bind(mounted.buffer,mounted.order);gl.uniform1i(uniforms.mounted,1);gl.uniformMatrix4fv(uniforms.mount,false,packetPose);
    gl.uniform1i(uniforms.figure,1);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,mounted.texture);gl.drawElements(gl.TRIANGLES,mounted.count,gl.UNSIGNED_SHORT,0);
    gl.uniform1i(uniforms.mounted,0);gl.uniform1i(uniforms.figure,0);bind(positions,indices);}
  function drawFigure(){
    if(!figureVisible||!atlas)return;bind(figurePositions,figureIndices);gl.uniform1i(uniforms.figure,1);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atlas);gl.drawElements(gl.TRIANGLES,figureCount*6,gl.UNSIGNED_SHORT,0);
    gl.uniform1i(uniforms.figure,0);bind(positions,indices);
  }
  function overlay(data,sides){if(proof?.active){proof.overlay(data,sides);return;}if(!useMesh||!atlas)return;bind(figurePositions,figureIndices);const n=data.length/24;
    if(figureCount!==n){figureCount=n;const order=new Uint16Array(n*6);for(let i=0;i<n;i++){
      const a=i*4;order.set([a,a+1,a+2,a+2,a+1,a+3],i*6);}gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,order,gl.STATIC_DRAW);gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);}
    gl.bufferSubData(gl.ARRAY_BUFFER,0,data);figureVisible=true;drawFigure();
  }
  function face(scenes,i,right){
    const key=i+':'+Number(right);if(faces.has(key))return faces.get(key);
    const item={texture:null};faces.set(key,item);const scene=scenes[i],art='assets/img/hall/book-ink-'+scene.floor+'.webp';
    if(!artwork.has(art))artwork.set(art,load(art));
    // These are the same square landscape and SVG print used on the stationary
    // page. Bake each side once, never rasterise text while the user is dragging.
    const ink=paper.ink(scene,i,right,true).slice(5,-2);
    Promise.all([artwork.get(art),load(ink)]).then(([land,print])=>{
      if(failed||!init())return;
      const bitmap=document.createElement('canvas'),density=Math.min(1.5,Math.max(1,dpr));bitmap.width=Math.round(W*density);bitmap.height=Math.round(H*density);
      const ctx=bitmap.getContext('2d');if(!ctx)return;ctx.scale(bitmap.width/W,bitmap.height/H);
      ctx.fillStyle='#eee5cf';ctx.fillRect(0,0,W,H);ctx.drawImage(land,0,0,W,W);
      const wash=ctx.createLinearGradient(0,0,W,0);wash.addColorStop(0,'#f6edd5df');wash.addColorStop(1,'#f6ecd4d4');ctx.fillStyle=wash;ctx.fillRect(0,0,W,H);ctx.drawImage(print,0,0,W,H);
      const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
      for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);
      for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);item.texture=tex;
    }).catch(()=>{}); // Remain on the CSS renderer for any unreadable print.
    return item;
  }
  // A wheel or background drag can change the camera while a hand holds the
  // loose leaf still. Reuse the uploaded geometry; don't rebuild its curl.
  let lastSwing=0;
  function endBound(){if(!bound&&proof?.mode!=='board')return;bound=false;figureVisible=false;proof?.stop();view.classList.remove('bowl-pass');show(false);}
  // The seated model uses the SAME depth-tested stock as the moving one.
  // Write both real page surfaces to depth only: the HTML board stays visible,
  // but it occludes the paper parts when the reader looks over its outside.
  function beginBound(angle,tilt,growth){
    if(!viewport||!model)return false;if(!atlas)prepareAtlas();
    const gpu=!failed&&!!atlas;if(!gpu&&!proof)return false;
    if(gpu){proof?.stop();if(!bound){bound=true;pair='';show(true);}}
    else{bound=false;show(false);proof.start('board');}view.classList.add('bowl-pass');
    if(maskAngle!==angle||maskTilt!==tilt||maskGrowth!==growth){maskAngle=angle;maskTilt=tilt;maskGrowth=growth;
      let n=0;for(const side of [-1,1]){const a=(side<0?angle:tilt)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
        for(let i=1;i<ds.length;i++)for(const d of [ds[i-1],ds[i-1],ds[i],ds[i]]){
          const h=side>0?paper.height(d)*paper.siteRelief*growth:0;
          mask[n]=side*(d*c-h*s);mask[n+1]=(n/6%2?1:-1)*H/2;mask[n+2]=d*s+h*c;n+=6;}}
      maskDirty=true;
    }
    if(!gpu){proof.occlude(mask);return true;}
    if(maskDirty){gl.bindBuffer(gl.ARRAY_BUFFER,maskBuffer);gl.bufferData(gl.ARRAY_BUFFER,mask,gl.DYNAMIC_DRAW);maskDirty=false;}
    figureVisible=false;reproject();return true;
  }
  function reproject(){
    if(proof?.active){proof.reproject();return;}if(!useMesh||(!bound&&!facets)||failed)return;
    gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(uniforms.model,false,model);gl.uniform4fv(uniforms.view,viewport);gl.uniform1f(uniforms.origin,originY);gl.uniform1f(uniforms.swing,lastSwing);
    if(bound){bind(maskBuffer,maskOrder);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atlas);
      gl.uniform1i(uniforms.figure,1);gl.colorMask(false,false,false,false);gl.drawElements(gl.TRIANGLES,mask.length/4,gl.UNSIGNED_SHORT,0);
      gl.colorMask(true,true,true,true);gl.uniform1i(uniforms.figure,0);drawFigure();return;}
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,front.texture);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,back.texture);gl.drawElements(gl.TRIANGLES,facets*6,gl.UNSIGNED_SHORT,0);drawPacket();drawFigure();
  }
  return {
    reproject,overlay,beginBound,endBound,onStockChange(fn){stockChange=fn;},bowlReady:()=>!!proof?.active||useMesh&&!!atlas,
    proofLeaf:()=>!!proof?.active,occlude:v=>proof?.occlude(v),
    resize(width,height,rigY,origin,eye){dpr=Math.min(window.devicePixelRatio||1,1.5);const w=Math.max(1,Math.round(width*dpr)),h=Math.max(1,Math.round(height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}viewport=[width,height,rigY-origin*height,eye];originY=1-2*origin;proof?.resize(width,height,viewport,originY);},
    camera(transform){model=new DOMMatrixReadOnly(transform).toFloat32Array();proof?.camera(model);},
    warm(scenes,i){if(i<=2)preparePacket(window.PorcelainGallerySleeve);if(i<=1){preparePacket(window.PorcelainGalleryPacket);if(failed)proof?.warm();else prepareAtlas();}if(failed)return;if(i+1<scenes.length){face(scenes,i,true);face(scenes,i+1,false)}if(i>0){face(scenes,i-1,true);face(scenes,i,false)}},
    end(){packetPose=null;endBound();proof?.stop();pair='';figureVisible=false;show(false);},
    select(scenes,fi,bi,withBowl=false,packet=null){endBound();if(!viewport||!model)return false;
      const fallback=()=>{show(false);if(withBowl)proof?.start('leaf');else proof?.stop();return false;};if(failed)return fallback();const key=fi+'/'+bi;if(key!==pair){pair=key;front=face(scenes,fi,true);back=face(scenes,bi,false);show(false);}mounted=mounts.get(packet);if(packet&&!mounted?.texture){preparePacket(packet);if(withBowl&&!atlas)prepareAtlas();return fallback();}if(withBowl&&!atlas){prepareAtlas();return fallback();}if(!front.texture||!back.texture)return fallback();proof?.stop();show(true);return true;},
    paint(data,swing,mount=null){packetPose=mount;figureVisible=false;bind(positions,indices);const n=data.length/24;
      if(n!==facets){facets=n;const order=new Uint16Array(n*6);for(let i=0;i<n;i++){const k=i*4;order.set([k,k+1,k+2,k+2,k+1,k+3],i*6);}gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,order,gl.STATIC_DRAW);gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);}
      gl.bufferSubData(gl.ARRAY_BUFFER,0,data);lastSwing=swing;reproject();
    }
  };
};
})();
