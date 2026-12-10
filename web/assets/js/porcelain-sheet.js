// Only the loose leaf is drawn here. The book, chapter links and pop-ups remain
// ordinary HTML. If the graphics context or a print is unavailable, the same
// material coordinates still drive the two-sided CSS sheet.
(() => {
'use strict';
window.PorcelainSheet = (view, paper) => {
  const {W,H}=paper, canvas=document.createElement('canvas');
  canvas.className='sheet-canvas'; canvas.hidden=true; canvas.setAttribute('aria-hidden','true'); view.append(canvas);
  let gl,program,positions,indices,uniforms,facets=0,failed=!window.WebGLRenderingContext||location.protocol==='file:';
  let pair='',useMesh=false,front,back,model,viewport,originY,dpr=1;
  const faces=new Map(),artwork=new Map();
  function show(on){if(useMesh===on)return;useMesh=on;canvas.hidden=!on;view.classList.toggle('mesh-sheet',on);}
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;show(false)});
  function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('sheet shader');return s;}
  function init(){
    if(failed)return false;if(program)return true;
    try {
      gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,stencil:false,preserveDrawingBuffer:false});if(!gl)throw Error('no graphics context');
      const vert=shader(gl.VERTEX_SHADER,`attribute vec3 point;attribute vec2 uv;attribute float light;
        uniform mat4 model;uniform vec4 view;uniform float origin;varying vec2 tex;varying float tint;
        void main(){vec3 p=(model*vec4(point,1.)).xyz;float w=1.-p.z/view.w;
          gl_Position=vec4(2.*p.x/view.x,origin*w-2.*(view.z+p.y)/view.y,.5*(w-1.),w);tex=uv;tint=light;}`);
      const frag=shader(gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 tex;varying float tint;
        uniform sampler2D recto;uniform sampler2D verso;uniform float swing;
        void main(){vec3 pigment=gl_FrontFacing?texture2D(recto,tex).rgb:texture2D(verso,vec2(1.-tex.x,tex.y)).rgb;
          float shade=swing*(.125+(gl_FrontFacing?-.105:.105)*tint);gl_FragColor=vec4(mix(pigment,vec3(.251,.318,.318),shade),1.);}`);
      program=gl.createProgram();gl.attachShader(program,vert);gl.attachShader(program,frag);gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('sheet program');gl.deleteShader(vert);gl.deleteShader(frag);gl.useProgram(program);
      uniforms=Object.fromEntries(['model','view','origin','swing'].map(k=>[k,gl.getUniformLocation(program,k)]));
      positions=gl.createBuffer();indices=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,positions);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
      for(const [name,count,offset] of [['point',3,0],['uv',2,12],['light',1,20]]){const a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,count,gl.FLOAT,false,24,offset);}
      gl.uniform1i(gl.getUniformLocation(program,'recto'),0);gl.uniform1i(gl.getUniformLocation(program,'verso'),1);
      gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);return true;
    }catch{failed=true;show(false);return false;}
  }
  function load(url){return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=url;});}
  function face(scenes,i,right){
    const key=i+':'+Number(right);if(faces.has(key))return faces.get(key);
    const item={texture:null};faces.set(key,item);const scene=scenes[i],art='assets/img/hall/book-ink-'+scene.floor+'.webp';
    if(!artwork.has(art))artwork.set(art,load(art));
    // These are the same square landscape and SVG print used on the stationary
    // page. Bake each side once, never rasterise text while the user is dragging.
    const ink=paper.ink(scene,i,right,right).slice(5,-2);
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
  function reproject(){
    if(!useMesh||!facets||failed)return;
    gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(uniforms.model,false,model);gl.uniform4fv(uniforms.view,viewport);gl.uniform1f(uniforms.origin,originY);gl.uniform1f(uniforms.swing,lastSwing);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,front.texture);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,back.texture);gl.drawElements(gl.TRIANGLES,facets*6,gl.UNSIGNED_SHORT,0);
  }
  return {
    reproject,
    resize(width,height,rigY,origin,eye){dpr=Math.min(window.devicePixelRatio||1,1.5);const w=Math.max(1,Math.round(width*dpr)),h=Math.max(1,Math.round(height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}viewport=[width,height,rigY-origin*height,eye];originY=1-2*origin;},
    camera(transform){model=new DOMMatrixReadOnly(transform).toFloat32Array();},
    warm(scenes,i){if(failed)return;if(i+1<scenes.length){face(scenes,i,true);face(scenes,i+1,false)}if(i>0){face(scenes,i-1,true);face(scenes,i,false)}},
    end(){pair='';show(false);},
    select(scenes,fi,bi){if(failed||!viewport||!model)return false;const key=fi+'/'+bi;if(key!==pair){pair=key;front=face(scenes,fi,true);back=face(scenes,bi,false);show(false);}if(!useMesh&&front.texture&&back.texture)show(true);return useMesh;},
    paint(data,swing){const n=data.length/24;
      if(n!==facets){facets=n;const order=new Uint16Array(n*6);for(let i=0;i<n;i++){const k=i*4;order.set([k,k+1,k+2,k+2,k+1,k+3],i*6);}gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,order,gl.STATIC_DRAW);gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);}
      gl.bufferSubData(gl.ARRAY_BUFFER,0,data);lastSwing=swing;reproject();
    }
  };
};
})();
