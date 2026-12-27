/* The paint stack uses unwrapped UV coordinates, not screen pixels. The seam is periodic. */
(()=>{
 'use strict';
 const W=1280,H=768,palette=['transparent','#142b52','#174782','#3069aa','#6996bc','#a3c1d1','#faf8ef'];
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const wrap=u=>u-Math.floor(u);
 const offset=(u,v)=>wrap(u-v+.5)-.5;
 const validTone=v=>Number.isInteger(v)&&v>=0&&v<palette.length;
 const bitmaps=new WeakMap();
 // The provider's image is converted to a fixed-size ink mask for placement on
 // any glaze. Stored stamps never contain URLs, active content or a remote dependency.
 const side=384;
 async function fromImage(src,name){
  if(typeof src!=='string'||src.length>12e6+40||!/^data:image\/(png|jpeg|webp);base64,/.test(src))throw Error('Invalid image');
  const image=new Image();image.src=src;await image.decode();
  return imageMask(image,name);
 }
 // The museum supplies a decoded local image. Only the printable ink goes into the work.
 function imageMask(image,name,archive=false){
  const w=image.naturalWidth,h=image.naturalHeight;
  if(Math.min(w,h)<32||Math.max(w,h)>4096)throw Error('Invalid dimensions');
  const c=Object.assign(document.createElement('canvas'),{width:side,height:side}).getContext('2d');
  const k=side/Math.max(w,h);
  c.imageSmoothingQuality='high';c.drawImage(image,(side-w*k)/2,(side-h*k)/2,w*k,h*k);
  const pixels=c.getImageData(0,0,side,side).data;
  let mask='',weight=0;
  for(let i=0;i<pixels.length;i+=4){
   // Strip the white paper without flattening the original brushwork and washes.
   // Neutral shadows in photographs of old dishes are not part of the blue decoration.
   const blue=archive?clamp((pixels[i+2]-pixels[i])/16,0,1):1;
   const density=Math.round(clamp((248-pixels[i]*.7-pixels[i+1]*.3)/218,0,1)*pixels[i+3]*blue);
   weight+=density;mask+=String.fromCharCode(density);
  }
  if(weight<side*side*.28||weight>side*side*248)throw Error('Empty image');
  return artwork({name,inkMask:btoa(mask)});
 }
 function artwork(raw){
  if(raw?.inkMask===undefined)return vector(raw); // Pre-image-service collections.
  if(typeof raw.name!=='string'||!raw.name.trim()||typeof raw.inkMask!=='string'||raw.inkMask.length!==side*side*4/3||
     !/^[A-Za-z0-9+/]+$/.test(raw.inkMask))throw Error('Invalid ink mask');
  return {name:raw.name.trim().slice(0,16),inkMask:raw.inkMask};
 }
 // Legacy vector stamps use bounded path data, never SVG markup.
 function vector(raw){
  if(!raw||typeof raw.name!=='string'||!raw.name.trim()||!Array.isArray(raw.paths)||!raw.paths.length||raw.paths.length>48)throw Error('Invalid drawing');
  const paths=raw.paths.map(({d,fill,stroke,width})=>{
   if(typeof d!=='string'||d.length>900||!/^M[MLQCHVZmlqchvz\d.,\s-]+$/.test(d)||!validTone(fill)||!validTone(stroke)||!Number.isFinite(width)||width<0||width>10||!(fill||stroke&&width))throw Error('Invalid path');
   const nums=d.match(/-?(?:\d*\.)?\d+/g);
   if(!nums||nums.length<4||nums.some(n=>Math.abs(+n)>512))throw Error('Invalid points');
   return {d,fill,stroke,width};
  });
  const result={name:raw.name.trim().slice(0,16),paths};
  if(typeof document==='undefined')return result;
  const tile=bitmap(result),data=tile.getContext('2d').getImageData(0,0,512,512).data;
  let hits=0,left=512,right=0,top=512,bottom=0;
  for(let i=0;i<512*512;i++)if(data[i*4+3]>32){
   const x=i%512,y=i>>9;hits++;left=Math.min(x,left);right=Math.max(x,right);top=Math.min(y,top);bottom=Math.max(y,bottom);
  }
  if(hits<260)throw Error('Empty drawing');
  // The stamp size refers to the visible drawing, not excess transparent model padding.
  const width=right-left+1,height=bottom-top+1,k=448/Math.max(width,height);
  if(k>1.15){
   const trimmed=Object.assign(document.createElement('canvas'),{width:512,height:512});
   trimmed.getContext('2d').drawImage(tile,left,top,width,height,(512-width*k)/2,(512-height*k)/2,width*k,height*k);
   bitmaps.set(result,trimmed);
  }
  return result;
 }
 function bitmap(art){
  if(bitmaps.has(art))return bitmaps.get(art);
  const cv=Object.assign(document.createElement('canvas'),{width:512,height:512}),c=cv.getContext('2d');
  if(art.inkMask){
   const bytes=atob(art.inkMask);cv.width=cv.height=side;
   const image=c.createImageData(side,side),rgba=image.data;
   for(let i=0;i<bytes.length;i++){
    const a=bytes.charCodeAt(i),j=i*4;
    rgba[j]=17;rgba[j+1]=49+Math.round((255-a)*.14);rgba[j+2]=103+Math.round((255-a)*.22);rgba[j+3]=a;
   }
   c.putImageData(image,0,0);bitmaps.set(art,cv);return cv;
  }
  c.scale(2,2);c.lineJoin=c.lineCap='round';
  for(const part of art.paths){
   const p=new Path2D(part.d);
   if(part.fill){c.fillStyle=palette[part.fill];c.fill(p);}
   if(part.stroke&&part.width){c.strokeStyle=palette[part.stroke];c.lineWidth=part.width;c.stroke(p);}
  }
  bitmaps.set(art,cv);return cv;
 }
 const stamp=(art,u,v,size=265)=>({kind:'stamp',art,u:wrap(u),v:clamp(v,.015,.985),size,rotation:0});
 function repeat(m){
  if(!m.motif)return [];
  const n=m.repeats,span=W/n,v=1-m.band/100,h=Math.min(H*.54,span*.97,H*Math.min(v,1-v)*1.62);
  return Array.from({length:n},(_,i)=>({...stamp(m.motif,.5+i/n,v,h),aspect:.99*span/h}));
 }
 function hit(layer,p){
  const x=offset(p.u,layer.u)*W,y=(p.v-layer.v)*H,a=layer.rotation*Math.PI/180;
  return Math.abs(x*Math.cos(a)+y*Math.sin(a))<=layer.size*(layer.aspect||1)/2+5&&Math.abs(y*Math.cos(a)-x*Math.sin(a))<=layer.size/2+5;
 }
 function transfer(source){
  const c=Object.assign(document.createElement('canvas'),{width:source.width,height:source.height}),ctx=c.getContext('2d');ctx.drawImage(source,0,0);
  const map=ctx.getImageData(0,0,c.width,c.height),d=map.data;
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
   const i=(y*c.width+x)*4,f=clamp(Math.min(x,c.width-1-x,y,c.height-1-y)/(Math.min(c.width,c.height)*.065),0,1);
   d[i+3]=Math.min(255,(255-d[i])*1.36)*f;d[i]=24;d[i+1]=64;d[i+2]=118;
  }
  ctx.putImageData(map,0,0);return c;
 }
 function paint(c,m,images){
  c.clearRect(0,0,W,H);
  if(m.motif||m.trim){
   c.fillStyle=palette[1];for(const [z,b] of [[.023,5],[.039,2],[.916,2],[.937,6],[.952,2]])c.fillRect(0,z*H,W,b);
   c.globalAlpha=.7;for(let i=0;i<58;i++){
    const x=i*W/58;c.beginPath();c.moveTo(x,.916*H);c.quadraticCurveTo(x+W/116,.846*H,x+W/58,.916*H);c.strokeStyle=palette[2];c.lineWidth=2;c.stroke();
   }c.globalAlpha=1;
  }
  for(const line of [...repeat(m),...m.strokes]){
   if(line.kind==='stamp'){
    const img=typeof line.art==='string'?images.get(line.art):bitmap(line.art);
    if(!img)continue;
    const h=line.size,w=h*(line.aspect||1);
    for(const shift of [-1,0,1]){
     const x=W*(line.u+shift);if(x<-Math.hypot(w,h)/2||x>W+Math.hypot(w,h)/2)continue;
     c.save();c.translate(x,H*line.v);c.rotate(line.rotation*Math.PI/180);c.drawImage(img,-w/2,-h/2,w,h);c.restore();
    }
   }else if(line.kind==='wash'){
    c.fillStyle=palette[line.tone];const a=line.runs;
    for(let i=0;i<a.length;i+=3)c.fillRect(a[i],a[i+1],a[i+2],1);
   }else{
    c.globalCompositeOperation=line.erase?'destination-out':'source-over';c.strokeStyle=palette[line.tone||2];c.lineCap='round';c.lineJoin='round';c.lineWidth=line.size;
    for(const shift of [-1,0,1]){
     c.beginPath();let last,lastV;
     for(const [u,v] of line.points){
      if(last===undefined){c.moveTo(W*(u+shift),H*v);c.lineTo(W*(u+shift)+.05,H*v)}
      else if(Math.abs(u-last)>.5){const k=u<last?1:-1;c.lineTo(W*(u+shift+k),H*v);c.moveTo(W*(last+shift-k),H*lastV);c.lineTo(W*(u+shift),H*v)}
      else c.lineTo(W*(u+shift),H*v);
      last=u;lastV=v;
     }c.stroke();
    }
    c.globalCompositeOperation='source-over';
   }
  }
 }
 // Flood only connected pixels of the chosen colour. Store runs once so later edits don't flood again.
 function fill(c,p,tone){
  const a=c.getImageData(0,0,W,H).data,n=W*H,seed=clamp(Math.floor(p.v*H),0,H-1)*W+Math.floor(wrap(p.u)*W),s=seed*4;
  const seen=new Uint8Array(n),q=new Uint32Array(n);let end=0;
  function add(i){
   if(i<0||i>=n||seen[i])return;
   const j=i*4;
   if(a[s+3]<55?a[j+3]>=75:a[j+3]<55||Math.abs(a[s]-a[j])+Math.abs(a[s+1]-a[j+1])+Math.abs(a[s+2]-a[j+2])>76)return;
   seen[i]=1;q[end++]=i;
  }
  add(seed);
  for(let i=0;i<end;i++){
   if(end>n*.4)return null;const k=q[i];add(k%W===0?k+W-1:k-1);add(k%W===W-1?k-W+1:k+1);add(k-W);add(k+W);
  }
  const runs=[];
  for(let i=0;i<n;i++)if(seen[i]){const x=i%W,start=i;while((i+1)%W&&seen[i+1])i++;runs.push(x,Math.floor(start/W),i-start+1);}
  return runs.length?{kind:'wash',runs,tone}:null;
 }
 function valid(line){
  const num=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
  if(!line||line.tone!==undefined&&!validTone(line.tone))return false;
  if(line.kind==='stamp'){
   try{
    if(typeof line.art==='string'){if(!Object.hasOwn(KilnPrints,line.art))return false;}else line.art=artwork(line.art);
    return num(line.size,30,700)&&num(line.aspect??1,.2,5)&&num(line.rotation,-360,360)&&num(line.u,0,1)&&num(line.v,0,1);
   }catch{return false;}
  }
  if(line.kind==='wash')return Array.isArray(line.runs)&&line.runs.length%3===0&&line.runs.every((n,i)=>Number.isInteger(n)&&num(n,i%3===2?1:0,i%3===1?H-1:i%3===0?W-1:W-line.runs[i-2]));
  return !line.kind&&num(line.size,1,52)&&Array.isArray(line.points)&&line.points.length>0&&line.points.every(p=>Array.isArray(p)&&p.length===2&&num(p[0],0,1)&&num(p[1],0,1));
 }
 const api={W,H,palette,wrap,offset,artwork,fromImage,imageMask,bitmap,stamp,repeat,hit,transfer,paint,fill,valid};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else window.KilnInk=api;
})();
