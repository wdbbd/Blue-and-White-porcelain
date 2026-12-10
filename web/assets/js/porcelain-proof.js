// Lightweight, depth-ordered paper proof for devices without WebGL (and while
// the print textures warm). The real leaf remains HTML. Only the small folded
// sleeve is painted here, so intersecting CSS 3D cards never stall the turn.
(() => {
 'use strict';
 window.PorcelainProof=view=>{
  const canvas=document.createElement('canvas');canvas.className='cnl-proof-canvas';canvas.hidden=true;canvas.setAttribute('aria-hidden','true');view.append(canvas);
  const ctx=canvas.getContext('2d');if(!ctx)return null;
  let mode='',mask=null,stock=null,image=null,figure=null,sides=null,model,viewbox,origin,ratio=1;
  const prints=new Map(),colours=['#d4d0c6','#d4d0c6','#d4d0c6','#d4d0c6','#e6e2d7','#cecac1','#dad5ca','#99958f','#cecac0','#cecac0','#cecac0','#cecac0','#bdb9ac','#eee3ce','#d0c3ad','#e9e3d7'];
  function prepare(){if(image)return;image=new Image();image.onload=()=>{stock=image;if(mode&&figure)paint();};image.src=window.PorcelainBowl.atlas.src;}
  function print(q){if(!prints.has(q)){const c=document.createElement('canvas');c.width=stock.naturalWidth/2;c.height=stock.naturalHeight/2;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(stock,0,0,c.width,c.height);g.fillStyle=`rgba(53,50,53,${q/24})`;g.fillRect(0,0,c.width,c.height);const pattern=ctx.createPattern(c,'no-repeat');pattern.setTransform(new DOMMatrix().scale(2));prints.set(q,pattern);}return prints.get(q);}
  function project(arr,k){const x=arr[k],y=arr[k+1],z=arr[k+2],m=model;
   const xx=x*m[0]+y*m[4]+z*m[8]+m[12],yy=x*m[1]+y*m[5]+z*m[9]+m[13],zz=x*m[2]+y*m[6]+z*m[10]+m[14],inv=1/(1-zz/viewbox[3]);
   return [(viewbox[0]/2+xx*inv)*ratio,((1-origin)*viewbox[1]/2+(viewbox[2]+yy)*inv)*ratio,zz,1024*arr[k+3],512*arr[k+4]];
  }
  function path(A,B,C,D){ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.lineTo(D[0],D[1]);ctx.lineTo(C[0],C[1]);ctx.closePath();}
  const area=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);
  function paint(){if(!mode||!figure||!model||!viewbox)return;ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height);
   const quads=[];for(let i=0;i<figure.length;i+=24){const A=project(figure,i),B=project(figure,i+6),C=project(figure,i+12),D=project(figure,i+18);
    const a=area(A,B,C),b=area(D,C,B),side=sides?.[i/24]||0;if(Math.abs(a)+Math.abs(b)<.20||side&&side*(a+b)<=0)continue;quads.push({A,B,C,D,z:A[2]+B[2]+C[2]+D[2],q:Math.round(24*figure[i+5])});}
   quads.sort((a,b)=>a.z-b.z);for(const {A,B,C,D,q} of quads){ctx.resetTransform();path(A,B,C,D);
    // Most of these small tapered facets fit one affine print stamp. For a
    // triangular tip, use the non-degenerate end of its material rectangle.
    let a=A,b=B,c=C;const uvDet=(a,b,c)=>(b[3]-a[3])*(c[4]-a[4])-(c[3]-a[3])*(b[4]-a[4]);let det=uvDet(a,b,c);
    if(Math.abs(det)<.001){a=D;b=C;c=B;det=uvDet(a,b,c);}if(stock&&Math.abs(det)>.001){
     const u=b[3]-a[3],v=b[4]-a[4],w=c[3]-a[3],h=c[4]-a[4],bx=b[0]-a[0],by=b[1]-a[1],cx=c[0]-a[0],cy=c[1]-a[1];
     const xx=(bx*h-cx*v)/det,yx=(by*h-cy*v)/det,xy=(cx*u-bx*w)/det,yy=(cy*u-by*w)/det;
     ctx.setTransform(xx,yx,xy,yy,a[0]-xx*a[3]-xy*a[4],a[1]-yx*a[3]-yy*a[4]);ctx.fillStyle=print(q);
    }else{ctx.fillStyle=colours[Math.min(15,Math.floor((A[3]+B[3]+C[3]+D[3])/512)+8*Math.floor((A[4]+B[4]+C[4]+D[4])/1024))];}ctx.fill();}
   ctx.resetTransform();if(!mask)return;ctx.globalCompositeOperation='destination-out';ctx.fillStyle='#000';ctx.beginPath();
   for(let i=0;i<mask.length;i+=24){const A=project(mask,i),B=project(mask,i+6),C=project(mask,i+12),D=project(mask,i+18),side=mode==='board'&&i<mask.length/2?-1:1;
    if(side*area(A,C,B)>=0)continue;ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.lineTo(D[0],D[1]);ctx.lineTo(C[0],C[1]);ctx.closePath();}
   ctx.fill();ctx.globalCompositeOperation='source-over';
  }
  return {get active(){return !!mode;},get mode(){return mode;},warm:prepare,start(kind){prepare();mode=kind;canvas.hidden=false;return true;},
   stop(){mode='';mask=figure=null;canvas.hidden=true;},occlude(v){mask=v;},overlay(v,cull){figure=v;sides=cull;paint();},reproject:paint,
   camera(m){model=m;},resize(w,h,box,o){viewbox=box;origin=o;ratio=Math.min(devicePixelRatio||1,1.25);const width=Math.round(w*ratio),height=Math.round(h*ratio);if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}}};
 };
})();
