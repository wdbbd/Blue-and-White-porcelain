/* GLB uses metres and includes its own UV texture; blueprint dimensions are in millimetres. */
(()=>{
 'use strict';
 const D=KilnDesign;
 function save(url,name){const a=document.createElement('a');a.download=name.replace(/[<>:"/\\|?*]/g,'_');a.href=url;a.click()}
 function mesh(m){
  const rings=D.section(m),n=rings.length,cols=112,pos=[],normal=[],uv=[],index=[];
  const height=Math.max(...rings.map(v=>v.y)),sy=m.height/height;
  for(let i=0;i<=cols;i++){
   const a=(i%cols/cols-.5)*Math.PI*2,x=Math.sin(a),z=Math.cos(a);
   for(let j=0;j<n;j++){
    const p=rings[j],prev=rings[Math.max(0,j-1)],next=rings[Math.min(n-1,j+1)];
    const dr=next.r-prev.r,dy=(next.y-prev.y)*sy,len=Math.hypot(dr,dy)||1,r=!j||j===n-1?0:p.r;
    pos.push(r*x/100,p.y*sy/100,r*z/100);normal.push(x*dy/len,-dr/len,z*dy/len);uv.push(i/cols,(1-p.v)*KilnGlaze.ratio);
    if(i===cols||j===n-1)continue;
    const v=i*n+j;if(j)index.push(v,v+n,v+1);if(j<n-2)index.push(v+n,v+n+1,v+1);
   }
  }
  const fittings=D.fittings(m);
  if(fittings){
   const offset=pos.length/3;
   for(let i=0;i<fittings.pos.length;i+=3){
    pos.push(fittings.pos[i]/100,fittings.pos[i+1]*sy/100,fittings.pos[i+2]/100);
    normal.push(fittings.normal[i],fittings.normal[i+1],fittings.normal[i+2]);
   }
   KilnGlaze.fitUV(m,fittings.uv);
   for(let i=0;i<fittings.uv.length;i+=2)uv.push(fittings.uv[i],(1-fittings.uv[i+1])*KilnGlaze.ratio);
   for(const n of fittings.index)index.push(n+offset);
  }
  return {pos:new Float32Array(pos),normal:new Float32Array(normal),uv:new Float32Array(uv),index:new Uint16Array(index)};
 }
 function glb(m,image){
  const {pos,normal,uv,index}=mesh(m),jpeg=Uint8Array.from(atob(image.split(',')[1]),c=>c.charCodeAt(0));
  const parts=[pos,normal,uv,index,jpeg],pad=n=>(n+3)&~3;
  let size=0;
  const views=parts.map((b,i)=>{const view={buffer:0,byteOffset:size,byteLength:b.byteLength};size+=pad(b.byteLength);if(i<4)view.target=i===3?34963:34962;return view});
  const min=[Infinity,Infinity,Infinity],max=min.map(()=>-Infinity);
  pos.forEach((v,i)=>{min[i%3]=Math.min(min[i%3],v);max[i%3]=Math.max(max[i%3],v)});
  const doc={asset:{version:'2.0',generator:'瓷光集 · AI 制瓷工坊'},scene:0,scenes:[{nodes:[0]}],nodes:[{name:m.name,mesh:0}],
   meshes:[{primitives:[{attributes:{POSITION:0,NORMAL:1,TEXCOORD_0:2},indices:3,material:0}]}],
   materials:[{name:D.glazeTitle(m),pbrMetallicRoughness:{baseColorTexture:{index:0},metallicFactor:0,roughnessFactor:.65-.48*m.gloss/100}}],
   textures:[{source:0}],images:[{bufferView:4,mimeType:'image/jpeg'}],buffers:[{byteLength:size}],bufferViews:views,
   accessors:[{bufferView:0,componentType:5126,type:'VEC3',count:pos.length/3,min,max},{bufferView:1,componentType:5126,type:'VEC3',count:normal.length/3},{bufferView:2,componentType:5126,type:'VEC2',count:uv.length/2},{bufferView:3,componentType:5123,type:'SCALAR',count:index.length}]};
  const json=new TextEncoder().encode(JSON.stringify(doc)),length=pad(json.length),out=new Uint8Array(28+length+size),v=new DataView(out.buffer);
  const word=(k,n)=>v.setUint32(k,n,true);
  word(0,0x46546c67);word(4,2);word(8,out.length);word(12,length);word(16,0x4e4f534a);out.fill(32,20,20+length);out.set(json,20);
  word(20+length,size);word(24+length,0x004e4942);parts.forEach((b,i)=>out.set(new Uint8Array(b.buffer,b.byteOffset,b.byteLength),28+length+views[i].byteOffset));
  return new Blob([out],{type:'model/gltf-binary'});
 }
 function obj(m){
  const {pos,uv,index}=mesh(m),lines=['# Porcelain / units: metres'];
  for(let i=0;i<pos.length;i+=3)lines.push(`v ${pos[i]} ${pos[i+1]} ${pos[i+2]}`);
  for(let i=0;i<uv.length;i+=2)lines.push(`vt ${uv[i]} ${1-uv[i+1]}`);
  for(let i=0;i<index.length;i+=3)lines.push('f '+Array.from(index.slice(i,i+3),n=>`${n+1}/${n+1}`).join(' '));
  return new Blob([lines.join('\n')],{type:'text/plain'});
 }
 function svg(m){
  const esc=s=>String(s).replace(/[&<>]/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[t]);
  const outlines=D.fittings(m)?.outlines||[],extents=outlines.flat();
  const k=Math.min(530/Math.max(m.height,...extents.map(p=>p[1])),295/Math.max(...m.radii,...extents.map(p=>Math.abs(p[0])))),r=D.section(m),floor=800,cy=680;
  const section=s=>r.map(p=>`${(361+s*k*p.r).toFixed(2)},${(cy-k*p.y).toFixed(2)}`).join(' ');
  const parts=[`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="850" viewBox="0 0 1200 850"><rect width="1200" height="850" fill="#f9f6ed"/><g font-family="KaiTi,serif" fill="#17394b"><text x="50" y="66" font-size="32">${esc(m.name)}　／　器形纵剖</text><text x="50" y="106" font-size="20">${esc(D.formTitle(m))}　${esc(D.glazeTitle(m))}　${outlines.length?'主体高':'器高'} ${(m.height*10).toFixed(1)}　最大径 ${(Math.max(...m.radii)*20).toFixed(1)}　口径 ${(m.radii.at(-1)*20).toFixed(1)}　单位 mm</text>`,
   `<path d="M361 128V705 M41 680H680" stroke="#9b623c" stroke-dasharray="7,5"/>`,...[-1,1].map(s=>`<polygon points="${section(s)}" stroke="#183b56" fill="#beaa8666" stroke-width="2"/>`),
   ...outlines.map(line=>`<polygon points="${line.map(([x,y])=>`${(361+k*x).toFixed(2)},${(cy-k*y).toFixed(2)}`).join(' ')}" stroke="#183b56" fill="#b5c8ce99"/>`),
   '<g font-size="18"><text x="735" y="153">节点　　 高度　　 外径　　 壁厚</text>'];
  for(let i=14;i>=0;i--){const y=cy-m.height*k*i/14;
   parts.push(`<path d="M${361+k*m.radii[i]} ${y}H676" stroke="#526776" stroke-dasharray="3,4"/><text x="683" y="${y+4}" font-size="12">${i}</text>`);
   [i,(m.height*10*i/14).toFixed(1),(m.radii[i]*20).toFixed(1),m.walls[i].toFixed(1)].forEach((value,j)=>parts.push(`<text x="${740+90*j}" y="${194+(14-i)*36}">${value}</text>`));
  }
  parts.push(`<text x="50" y="${floor}">瓷光集 · 数字瓷意馆　｜　虚拟器形参考图　·　节点由足至口，壁厚为径向厚度，非生产图纸。</text></g></g></svg>`);
  return new Blob(parts,{type:'image/svg+xml;charset=utf-8'});
 }
 function download(m,format,image){const file={glb,svg,obj}[format](m,image),url=URL.createObjectURL(file);save(url,m.name+'.'+format);setTimeout(()=>URL.revokeObjectURL(url),30000)}
 window.KilnExport={save,mesh,glb,download};
})();
