/* Overlays share the same radial samples as the wheel and exported OBJ. */
(()=>{
 'use strict';
 const {radius,wall,clamp}=KilnDesign;
 const tau=Math.PI*2;
 function draw(c,{model:m,tool,crown,selected,station,hover,strokeBefore,cx,bottom,high,scale,w,h,sin,cos,angle,accessories,project}){
  const x=(v,side=1,inside=false,profile=m.radii)=>cx+side*scale*(radius(profile,v)-(inside?wall(m,v):0));
  const y=v=>bottom-high*v;
  const line=(x1,y1,x2,y2,color,width=1)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()};
  const dot=(a,b,r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(a,b,r,0,tau);c.fill()};
  const outline=(side,inside=false,profile=m.radii)=>{
   for(let j=0;j<=120;j++){const v=j/120;c.lineTo(x(v,side,inside,profile),y(v));}
  };
  const tag=(text,a,b)=>{
   c.font='14px MuseumKai,KaiTi,serif';c.textAlign='center';c.textBaseline='middle';
   const width=c.measureText(text).width+20; a=clamp(a,width*.5+3,w-width*.5-3);b=clamp(b,14,h-15);
   c.fillStyle='#183c51';c.beginPath();c.roundRect(a-width/2,b-13,width,26,5);c.fill();c.fillStyle='#fffaf0';c.fillText(text,a,b);
  };
  c.save();
  if(tool==='outline'){
   const r=13*scale;
   c.fillStyle='#fffcf0d9';c.fillRect(cx-r,y(1),2*r,high);
   for(let j=-12;j<=12;j+=2)line(cx+j*scale,bottom,cx+j*scale,y(1),'#2d536625');
   for(let j=0;j<=14;j++)line(cx-r,y(j/14),cx+r,y(j/14),'#2d536625');
   c.setLineDash([4,4]);line(cx,bottom,cx,y(1),'#a35832',1.4);c.setLineDash([]);
   for(const s of [1,-1]){
    c.beginPath();c.moveTo(cx,bottom);outline(s);c.lineTo(cx,y(1));c.fillStyle=s===1?'#92543424':'#14446919';c.fill();
    c.beginPath();outline(s);c.strokeStyle=s===1?'#aa512c':'#274858';c.setLineDash(s===1?[]:[5,3]);c.lineWidth=2;c.stroke();c.setLineDash([]);
    for(let j=0;j<=14;j++)dot(x(j/14,s),y(j/14),2.7,s===1?'#b04f2e':'#204d64');
   }
   tag('画一侧 · 两侧同步成形',cx,y(1)-24);
  }else if(tool==='wall'){
   const foot=wall(m,0)*1.3/m.height;
   const surface=(inner,fill)=>{
    const start=inner?foot:0;c.beginPath();
    for(const side of [-1,1])for(let j=0;j<=120;j++){
     const v=start+(1-start)*(side<0?j:120-j)/120;c.lineTo(x(v,side,inner),y(v));
    }
    c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=inner?'#5a3124':'#985c3a';c.lineWidth=1.2;c.stroke();
   };
   const r=Math.max(...m.radii)*scale;
   const edges=c.createLinearGradient(cx-r,0,cx+r,0);edges.addColorStop(0,'#e9a975');edges.addColorStop(.5,'#ffe2af');edges.addColorStop(1,'#d9935c');surface(false,edges);
   const inside=c.createRadialGradient(cx,y(.53),r*.03,cx,y(.53),Math.max(r,high*.55));inside.addColorStop(0,'#c38a64');inside.addColorStop(.6,'#915338');inside.addColorStop(1,'#46291f');surface(true,inside);
   c.save();c.clip();
   for(let j=0;j<high;j+=3.5){line(cx-r,bottom-j,cx+r,bottom-j,'#3c23151c',1.3)}
   c.setLineDash([3,5]);line(cx,bottom,cx,y(1),'#ffebce8a');c.restore();
   for(const i of new Set([1,7,11,14,station])){
    const v=i/14,a=x(v,1,true),b=y(v),sel=i===station;
    for(const s of [-1,1]){const at=x(v,s,true);dot(at,b,sel?7:4.5,'#fff3d7');dot(at,b,sel?5:3,sel?'#a34b2e':'#365668');}
    if(sel){
     c.setLineDash([3,3]);line(x(v,-1,true),b,a,b,'#ffe6c8af');c.setLineDash([]);
     line(a+6,b,a+30,b,'#9d552d',1.2);tag(m.walls[i].toFixed(1)+' mm',a+66,b);
    }
   }
   tag('纵剖 · 拖动内壁',cx,y(1)-26);
  }else if(tool==='shape'||tool==='smooth'){
   if(strokeBefore){
    c.setLineDash([5,3]);c.lineWidth=1.5;c.strokeStyle='#af6139';
    for(const side of [-1,1]){c.beginPath();outline(side,false,strokeBefore);c.stroke();}c.setLineDash([]);
   }
   if(crown){
    const {x:a,y:b,rx,ry}=crown,focus=hover?.onTop||m.opening>0;
    c.save();c.strokeStyle=focus?'#8f432b':'#9d7257';c.lineWidth=1.4;
    c.beginPath();c.moveTo(a-4,b-ry-12);c.lineTo(a,b-ry-8);c.lineTo(a+4,b-ry-12);c.stroke();
    c.setLineDash([3,3]);c.beginPath();c.ellipse(a,b,rx*.75,ry*.48,0,0,tau);c.strokeStyle='#ffe9bcce';c.stroke();c.restore();
    c.textAlign='center';c.font='14px MuseumKai,KaiTi,serif';c.fillStyle='#8b472c';
    c.fillText(m.opening?`下压开口  ${Math.floor(m.opening*100)}%`:'下压开口',a,b-ry-19);
   }
   if(hover?.fitting&&accessories?.[hover.fitting+'Path']){
    // Project the swept vertices (including the blended sockets), not a generic
    // screen-space halo. The active band stays on the clay during a stroke.
    const {fitting,ring,span}=hover,path=accessories[fitting+'Path'];
    const {index,pos,cols}=accessories,base=index[accessories[fitting+'Range'][0]];
    const ca=Math.cos(angle),sa=Math.sin(angle),skip=scale>20?1:2;
    const section=(i,focus)=>{
     const start=(base+i*cols)*3;
     c.beginPath();
     for(let j=start;j<start+cols*3;j+=3){
      const a=pos[j],b=pos[j+1],z=pos[j+2];
      c.lineTo(cx+scale*(a*ca+z*sa),bottom+scale*(sin*(z*ca-a*sa)-b*cos));
     }
     c.closePath();
     if(focus){c.strokeStyle='#702f1cb0';c.lineWidth=3.6;c.stroke();}
     c.lineWidth=focus?2:1;c.strokeStyle=focus?'#fff4b7':`rgba(255,240,195,${.62*(1-Math.abs(i-ring)/span)})`;c.stroke();
    };
    for(let j=skip;j<span;j+=skip)for(const i of [ring-j,ring+j])if(i>0&&i<path.length)section(i,false);
    section(ring,true);
    const [px,py,,,r]=path[ring],a=cx+px*ca*scale,b=bottom-(py*cos+px*sa*sin)*scale;
    const label=(fitting==='handle'?'把手':'壶嘴')+` · 第 ${ring+1} 圈 · Ø ${(r*2).toFixed(2)} cm`;
    const offset=Math.max(38,r*scale+25);
    const top=Math.min(...path.map(([u,v,,,size])=>bottom-(v*cos+u*sa*sin+size)*scale))-23;
    tag(label,a,b-offset<25?b+offset:Math.max(19,Math.min(b-offset,Math.max(b-108,top))));
   }else if(hover?.inside&&!hover.onTop){
    const r=radius(m.radii,hover.t)*scale,b=y(hover.t),smooth=tool==='smooth';
    c.strokeStyle=smooth?'#ffe5aecc':'#fff2d4bd';c.lineWidth=smooth?Math.max(22,high*.15):1.75;
    c.globalAlpha=smooth?.38:1;c.beginPath();c.ellipse(cx,b,r,Math.abs(sin*r),0,0,Math.PI);c.stroke();
   }
  }else if(tool==='select'&&m.strokes[selected]?.kind==='stamp'){
   const l=m.strokes[selected],a=l.rotation*Math.PI/180;
   const pts=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]];
   c.strokeStyle='#ae4c28';c.lineWidth=1.7;c.setLineDash([4,3]);
   c.beginPath();let visible=false;
   for(let j=0;j<4;j++)for(let i=0;i<=16;i++){
    const t=i/16,dx=(pts[j][0]*(1-t)+pts[j+1][0]*t)*l.size*(l.aspect||1)/2,dy=(pts[j][1]*(1-t)+pts[j+1][1]*t)*l.size/2;
    const p=project(l.u+(dx*Math.cos(a)-dy*Math.sin(a))/1280,l.v+(dx*Math.sin(a)+dy*Math.cos(a))/768);
    if(!p.front){visible=false;continue;}
    if(visible)c.lineTo(p.x,p.y);else c.moveTo(p.x,p.y);visible=true;
   }c.stroke();
  }
  c.restore();
 }
 // Project a low-resolution version of the same surface if WebGL is unavailable.
 function projected(c,{model,scale,flat,angle,cos,sin,section,lump,accessories,sy=1}){
  const height=KilnGlaze.bodyHeight,columns=64,points=[],faces=[],texture=flat.getContext('2d').getImageData(0,0,flat.width,flat.height).data;
  for(let i=0;i<=columns;i++){
   const a=tau*(i/columns-.5),row=[];points.push(row);
   for(const [j,pt] of section.entries()){
    const [dx,y,dz]=model.solid?lump(pt,a):[Math.sin(a)*pt.r,pt.y,Math.cos(a)*pt.r];
    const x=dx*Math.cos(angle)+dz*Math.sin(angle),z=dz*Math.cos(angle)-dx*Math.sin(angle);
    const p=[x*scale,(z*sin-y*sy*cos)*scale,z*cos+y*sy*sin];row.push(p);
    if(!i||!j)continue;
    const q=points[i-1][j],r=points[i-1][j-1],s=row[j-1];
    const k=4*(clamp(Math.floor((1-pt.v)*height),0,height-1)*flat.width+Math.floor((i-.5)/columns*flat.width));
    const light=pt.k*(.76+.22*Math.cos(a+angle+.65));
    faces.push({depth:(p[2]+q[2]+s[2]+r[2])/4,p,q,r,s,k,light});
   }
  }
  if(accessories){
   const {pos,normal,index,uv}=accessories,vertices=[];
   for(let i=0;i<pos.length;i+=3){
    const x=pos[i]*Math.cos(angle)+pos[i+2]*Math.sin(angle),z=pos[i+2]*Math.cos(angle)-pos[i]*Math.sin(angle);
    const light=.74+.2*normal[i+1]+.2*(normal[i+2]*Math.cos(angle+.65)-normal[i]*Math.sin(angle+.65));
    vertices.push([x*scale,(z*sin-pos[i+1]*sy*cos)*scale,z*cos+pos[i+1]*sy*sin,light]);
   }
   for(let i=0;i<index.length;i+=3){
    const p=vertices[index[i]],q=vertices[index[i+1]],r=vertices[index[i+2]],j=index[i]*2;
    const k=4*(Math.floor((1-uv[j+1])*height)*flat.width+Math.floor(uv[j]*flat.width));
    faces.push({depth:(p[2]+q[2]+r[2])/3,p,q,r,s:r,k,triangle:i,light:(p[3]+q[3]+r[3])/3});
   }
  }
  c.lineWidth=1;faces.sort((a,b)=>a.depth-b.depth);
  for(const {p,q,r,s,k,light} of faces){
   c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.lineTo(r[0],r[1]);c.lineTo(s[0],s[1]);c.closePath();
   c.fillStyle=c.strokeStyle=`rgb(${texture[k]*light},${texture[k+1]*light},${texture[k+2]*light})`;c.fill();c.stroke();
  }
  // The software renderer has no raycaster. Pick in reverse paint order, so
  // a handle on the back cannot steal a brush stroke meant for the body.
  if(!accessories)return null;
  return (x,y)=>{
   const {index,pos}=accessories;
   const cross=(a,b)=>(a[0]-x)*(b[1]-y)-(a[1]-y)*(b[0]-x);
   const inside=(u,v,w)=>u>=0&&v>=0&&w>=0||u<=0&&v<=0&&w<=0;
   for(let i=faces.length-1;i>=0;i--){
    const {p,q,r,s,triangle}=faces[i],a=cross(q,r),b=cross(r,p),d=cross(p,q),sum=a+b+d;
    if(triangle===undefined){if(inside(a,b,d)||inside(-b,cross(r,s),cross(s,p)))return null;continue;}
    if(!inside(a,b,d)||Math.abs(sum)<1e-7)continue;
    const coord=k=>(pos[index[triangle]*3+k]*a+pos[index[triangle+1]*3+k]*b+pos[index[triangle+2]*3+k]*d)/sum;
    return {vertex:index[triangle],x:coord(0),y:coord(1),z:coord(2)};
   }
   return null;
  };
 }
 window.KilnGuides={draw,projected};
})();
