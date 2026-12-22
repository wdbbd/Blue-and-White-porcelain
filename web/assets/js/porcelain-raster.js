/* On machines without WebGL, clipping dozens of overlapping CSS 3-D strips
   can block a frame for seconds. Scan the same preprinted sheets into one
   reusable canvas instead. No DOM reads or image decoding during a drag. */
(()=>{
'use strict';
window.PorcelainRaster=(canvas,paper)=>{
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 if(!ctx)return null;
 function texture(src){
  const w=src.width,h=src.height;
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(src,0,0);
  return {w,h,rgba:g.getImageData(0,0,w,h).data};
 }
 const plan=window.PorcelainBanks.plan(paper,texture);
 let image,rgba,depth,width,height,scaleX,scaleY,origin,offset,eye,cast,swing;
 const points=Array.from({length:4},()=>({x:0,y:0,q:0,u:0,v:0,light:0}));
 function project(a,m,data,k){
  const x=data[k],y=data[k+1],z=data[k+2];
  const q=1/(1-(m[2]*x+m[6]*y+m[10]*z+m[14])/eye);
  a.x=width*.5+(m[0]*x+m[4]*y+m[8]*z+m[12])*scaleX*q;
  a.y=origin+(m[1]*x+m[5]*y+m[9]*z+m[13]+offset)*scaleY*q;
  a.q=q;a.u=data[k+3]*q;a.v=data[k+4]*q;a.light=data[k+5];
 }
 // Scan a half-open interval on each row. Interpolate reciprocal depth and
 // u/w, v/w so the print follows perspective even at a nearly edge-on grip.
 // side: -1 / 1 stationary leaves, 0 cloth and inserts, 2 loose paper.
 function triangle(a,b,c,front,back,side){
  const facing=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)<0;
  if(a.y>b.y)[a,b]=[b,a];if(b.y>c.y)[b,c]=[c,b];if(a.y>b.y)[a,b]=[b,a];
  const first=Math.max(0,Math.ceil(a.y-.5)),last=Math.min(height,Math.ceil(c.y-.5));
  if(first>=last)return;
  const dx=b.x-a.x,dy=b.y-a.y,ex=c.x-a.x,ey=c.y-a.y,det=dx*ey-ex*dy;
  if(Math.abs(det)<1e-6)return;
  const tex=facing||!back?front:back,{w,h,rgba:src}=tex;
  const fixed=side===-1||side===1,flip=side===2&&!facing;
  const top=cast&&fixed?(side<0?-cast.lt:cast.rt):0;
  const bottom=cast&&fixed?(side<0?-cast.lb:cast.rb):0;
  const penumbra=cast&&fixed?1/(10+.23*cast.peak):0;
  const leafInk=side===2?swing*(.125+(facing?-.105:.105)*a.light):0;
  const du=((b.u-a.u)*ey-(c.u-a.u)*dy)/det,dv=((b.v-a.v)*ey-(c.v-a.v)*dy)/det;
  const dq=((b.q-a.q)*ey-(c.q-a.q)*dy)/det,dl=((b.light-a.light)*ey-(c.light-a.light)*dy)/det;
  const m=ex/ey,upper=dy?dx/dy:0,lower=c.y>b.y?(c.x-b.x)/(c.y-b.y):0;
  for(let row=first;row<last;row++){
   const y=row+.5,along=(y-a.y)/ey,base=a.x+(y-a.y)*m;
   const edge=y<b.y?a.x+(y-a.y)*upper:b.x+(y-b.y)*lower;
   const start=Math.max(0,Math.ceil(Math.min(base,edge)-.5)),end=Math.min(width,Math.ceil(Math.max(base,edge)-.5));
   if(start>=end)continue;
   const d=start+.5-base;
   let q=a.q+along*(c.q-a.q)+d*dq,u=a.u+along*(c.u-a.u)+d*du,v=a.v+along*(c.v-a.v)+d*dv;
   let light=a.light+along*(c.light-a.light)+d*dl;
   for(let x=start,i=row*width+start;x<end;x++,i++,q+=dq,u+=du,v+=dv,light+=dl){
    if(q<=depth[i])continue;
    depth[i]=q;
    const s=flip?1-u/q:u/q,t=v/q;
    const px=Math.max(0,Math.min(w-1.001,s*w-.5)),py=Math.max(0,Math.min(h-1.001,t*h-.5));
    const ix=px|0,iy=py|0,j=(iy*w+ix)*4,k=i*4;
    if(side===0){
     rgba[k]=src[j];rgba[k+1]=src[j+1];rgba[k+2]=src[j+2];rgba[k+3]=src[j+3];continue;
    }
    // Bilinear sampling keeps the border and lettering still while zooming.
    const fx=px-ix,fy=py-iy,ll=(1-fx)*(1-fy),lr=fx*(1-fy),ul=(1-fx)*fy,ur=fx*fy,next=j+4*w;
    let r=ll*src[j]+lr*src[j+4]+ul*src[next]+ur*src[next+4];
    let g=ll*src[j+1]+lr*src[j+5]+ul*src[next+1]+ur*src[next+5];
    let b0=ll*src[j+2]+lr*src[j+6]+ul*src[next+2]+ur*src[next+6];
    let shade=leafInk;
    if(fixed){
     r+=(84-r)*light;g+=(64-g)*light;b0+=(46-b0)*light;
     const dist=(side<0?1-s:s)*paper.W-top-(bottom-top)*t;
     const a=Math.max(0,Math.min(1,.5-dist*penumbra));shade=.21*swing*a*a*(3-2*a);
    }
    rgba[k]=r+(60-r)*shade;rgba[k+1]=g+(74-g)*shade;rgba[k+2]=b0+(71-b0)*shade;rgba[k+3]=255;
   }
  }
 }
 function draw(m,data,texture,side=0,back=null,start=0,n=data.length/24){
  for(let j=start*24;j<(start+n)*24;j+=24){
   for(let i=0;i<4;i++)project(points[i],m,data,j+6*i);
   triangle(points[0],points[1],points[2],texture,back,side);
   triangle(points[2],points[1],points[3],texture,back,side);
  }
 }
 function paint(model,viewport,originY,bed,projection,air,leaf,front,back,packet,mount){
  if(width!==canvas.width||height!==canvas.height){
   width=canvas.width;height=canvas.height;image=ctx.createImageData(width,height);
   rgba=image.data;depth=new Float32Array(width*height);
  }
  scaleX=width/viewport[0];scaleY=height/viewport[1];origin=(1-originY)*height/2;offset=viewport[2];eye=viewport[3];
  cast=projection;swing=air;depth.fill(0);rgba.fill(0);
  plan.update(bed);const {vertices,count,paperStart,trim}=plan;
  draw(model,vertices,bed.left.texture,-1,null,paperStart,count);
  draw(model,vertices,bed.right.texture,1,null,paperStart+count,count);
  draw(model,vertices,trim,0,null,0,paperStart);
  if(bed.insert){
   const m=DOMMatrix.fromFloat32Array(model).multiplySelf(DOMMatrix.fromFloat32Array(bed.insert.pose));
   draw(m.toFloat32Array(),bed.insert.flat,bed.insert.texture);
  }
  if(bed.turn){
   depth.fill(0);draw(model,leaf,front,2,back);
   if(mount&&packet)draw(model,mount,packet);
  }
  ctx.putImageData(image,0,0);
 }
 return {texture,paint};
};
})();
