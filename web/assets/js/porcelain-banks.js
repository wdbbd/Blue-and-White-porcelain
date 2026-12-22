/* The two stationary page blocks travel with the same camera as the loose leaf.
   The final frame remains under the live, pickable HTML pieces at rest. */
(()=>{
'use strict';
// Both renderers use one cutting plan. The front and back covers, shadow
// and paper edges must project to the same coordinates on either path.
function plan(paper,upload){
 const {W,H,steps,height}=paper,rad=Math.PI/180;
 const capacity=4*(steps.length-1)+11,vertices=new Float32Array(24*capacity);
 // Make the soft contact shadow, exposed signatures and cloth once. A single
 // tiny strip of this atlas supplies the colour for all four book edges.
 const atlas=document.createElement('canvas');atlas.width=1024;atlas.height=768;
 const ctx=atlas.getContext('2d');
 for(const [dx,dy,r,c] of [[12,15,24,'#60432836'],[6,9,14,'#5d412960'],[3,5,7,'#4b341e8a'],[1,2,3,'#46311d97']]){
  ctx.shadowOffsetX=dx;ctx.shadowOffsetY=dy;ctx.shadowBlur=r;ctx.shadowColor=c;ctx.fillStyle='#463626';ctx.fillRect(58,49,908,607);
 }
 ctx.shadowColor='transparent';
 const fill=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const pages=ctx.createLinearGradient(0,0,1024,0);['#baac94','#e7d9bc','#d2bfa1','#e2d5b7'].forEach((c,i)=>pages.addColorStop(i/3,c));
 fill(0,704,1024,36,pages);for(let j=0;j<10;j++)fill(0,706+3*j,1024,1,j%2?'#82684c62':'#735b4655');
 const cloth=ctx.createLinearGradient(0,744,0,754);['#65818a','#345868','#244553','#496977'].forEach((c,j)=>cloth.addColorStop(j/3,c));
 fill(0,742,1024,26,cloth);const trim=upload(atlas);
 let n=0,angle,s,c;
 function point(side,d,y,z,u,v,tint=0){
  vertices[n++]=d===0?0:side*(d*c-z*s);vertices[n++]=y;vertices[n++]=z*c+d*s;
  vertices[n++]=u;vertices[n++]=v;vertices[n++]=tint;
 }
 function patch(side,d0,d1,y0,y1,z,u0,u1,v0,v1){
  for(const d of [d0,d1])for(const y of [y0,y1])point(side,d,y,z,d===d0?u0:u1,y===y0?v0:v1);
 }
 function bottom(side,depth){
  // Keep the contact shadow directly under each block, including the bare first board.
  patch(side,0,512,-352,352,-depth-6,.5,(1+side)*.5,0,700/768);
 }
 function edge(side,depth,rise){
  patch(side,0,W+4,-H/2-3,H/2+4,-depth-.15,0,1,748/768,749/768);
  const tail=(d,y,z,v)=>point(side,d,y,z,d/(W+4),v/768);
  for(const d of [0,W+4]){tail(d,H/2+4,-depth,744);tail(d,H/2+4,-depth-5,754);}
  for(const y of [-H/2-3,H/2+4]){tail(W+4,y,-depth,744);tail(W+4,y,-depth-5,754);}
  if(depth===0)return;
  for(let i=1;i<steps.length;i++)for(const d of [steps[i-1],steps[i]]){
   const z=height(d)*rise;
   tail(d,H/2,z,705);tail(d,H/2,-depth,705+Math.min(32,depth+z));
  }
  for(const y of [-H/2,H/2]){tail(W,y,0,705);tail(W,y,-depth,705+depth);}
 }
 function bank(side,rise){
  for(let i=1;i<steps.length;i++)for(const d of [steps[i-1],steps[i]]){
   const tint=.23*Math.exp(-d/14)-side*.026*rise*(height(d+1)-height(Math.max(0,d-1)));
   const u=side===1?d/W:1-d/W;
   point(side,d,-H/2,rise*height(d),u,0,tint);point(side,d,H/2,rise*height(d),u,1,tint);
  }
 }
 let last='',paperStart=0;
 const count=steps.length-1;
 function update({left,right,depth,total,tilt}){
  const key=[depth,total,tilt,left.rise,right.rise].join('/');
  if(key!==last){
   last=key;n=0;if(angle!==tilt){angle=tilt;s=Math.sin(angle*rad);c=Math.cos(angle*rad);}
   const lower=Math.max(depth,total-depth);
   bottom(-1,depth);bottom(1,total-depth);
   edge(-1,depth,left.rise);edge(1,total-depth,right.rise);
   // The cloth wraps the gap between stacks of unequal thickness.
   for(const x of [-1.6,1.6])for(const z of [0,-lower-5]){
    vertices.set([x,H/2+3.95,z,.5,750/768,0],n);n+=6;
   }
   paperStart=n/24;bank(-1,left.rise);bank(1,right.rise);
   return true;
  }
  return false;
 }
 return {vertices,count,trim,update,get paperStart(){return paperStart;}};
}
window.PorcelainBanks=(gl,paper,bind,uniforms,upload)=>{
 const layout=plan(paper,upload),{vertices,count,trim}=layout,{W}=paper;
 const vbo=gl.createBuffer(),ibo=gl.createBuffer(),indices=new Uint16Array(vertices.length/4);
 for(let i=0;i<indices.length/6;i++){const j=4*i;indices.set([j,j+1,j+2,j+2,j+1,j+3],6*i);}
 bind(vbo,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);gl.bufferData(gl.ARRAY_BUFFER,vertices.byteLength,gl.DYNAMIC_DRAW);
 function draw(texture,start,size){
  gl.bindTexture(gl.TEXTURE_2D,texture);gl.drawElements(gl.TRIANGLES,6*size,gl.UNSIGNED_SHORT,12*start);
 }
 return (bed,cast)=>{
  const {left,right}=bed;
  bind(vbo,ibo);
  if(layout.update(bed))gl.bufferSubData(gl.ARRAY_BUFFER,0,vertices);
  const {paperStart}=layout;
  gl.activeTexture(gl.TEXTURE0);
  const softness=cast?(5+.115*cast.peak)/W:.1;
  gl.uniform1i(uniforms.surface,2);
  gl.uniform4f(uniforms.shadow,cast?-cast.lt/W:0,cast?-cast.lb/W:0,softness,-1);
  draw(left.texture,paperStart,count);
  gl.uniform4f(uniforms.shadow,cast?cast.rt/W:0,cast?cast.rb/W:0,softness,1);
  draw(right.texture,paperStart+count,count);
  // Draw front to back. The depth test rejects most of the board and
  // contact shadow. Keep the correct alpha for compositing over the desk.
  gl.uniform1i(uniforms.surface,1);draw(trim,2,paperStart-2);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);draw(trim,0,2);gl.depthMask(true);gl.disable(gl.BLEND);
  gl.uniform1i(uniforms.surface,0);
 };
};
window.PorcelainBanks.plan=plan;
})();
