/* Folded stock for 山河入瓷. The shelves, accordion returns and the travelling
   cover are real surfaces. One cutting die supplies the live lid and the mesh. */
(()=>{'use strict';
 const art=window.PorcelainGalleryPrint;if(!art)return;
 const {box,cut}=art,W=box.w,H=box.h,gauge=2.4,lidZ=19;
 const colours={sole:'#956953',cream:'#e8d0a6',kraft:'#bc9874',ink:'#864e42',light:'#dcc19b',joint:'#9f745b',inner:'#d4b790',shade:'#af8569'};
 const xy=(x,y,z)=>[x,y,z], sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0),unit=a=>{const n=Math.hypot(...a);return a.map(v=>v/n);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const surfaces=[],tops=[];
 function quad(group,material,a,b,c,d,uv,part){surfaces.push({group,material,p:[a,b,c,d],uv,part});}
 // A fixed-width, die-cut sheet with a top, an underside and a cap following every notch.
 function card(group,x,y,w,h,z,t,material,edge){const profile=cut.map(([u,d])=>[x+u*w/W,y+h-d*h/H]),ring=[[x,y],[x+w,y],...profile.slice().reverse()];
   for(const [level,mat] of [[z,material],[z-t,'inner']]){
     tops.push({group,mat,x,y,w,h,level,profile});
     for(let i=1;i<profile.length;i++){const [x0,y0]=profile[i-1],[x1,y1]=profile[i];
       quad(group,mat,xy(x0,y,level),xy(x0,y0,level),xy(x1,y,level),xy(x1,y1,level),[[x0,y],[x0,y0],[x1,y],[x1,y1]].map(([a,b])=>[(a-x)*W/w,(b-y)*H/h]));}}
   for(let i=0;i<ring.length;i++){const [x0,y0]=ring[i],[x1,y1]=ring[(i+1)%ring.length];quad(group,edge,xy(x0,y0,z),xy(x1,y1,z),xy(x0,y0,z-t),xy(x1,y1,z-t));}
 }
 card('bed',3,2,W-6,H-7,3.3,2.2,'inner','kraft');card('bed',5,4,W-10,H-15,9,2.3,'deck','cream');
 // The lid rotates about (y=0,z=lidZ), not the lower deck. Wrap the whole
 // fixed score down onto the bed, including both cut ends. The free edge
 // remains genuinely free when the lid pulls its interior folds upright.
 const binding=[[2.9,3,10],[3.3,2,10],[6.7,-.9,7.3],[9,-1.4,5],[16,-1.2,2.7],[lidZ,0,0]];
 for(let i=1;i<binding.length;i++){
   const [z,a,b]=binding[i-1],[t,c,d]=binding[i];
   for(const [face,m,k,l] of [['back',i===1?'kraft':'ink',a,c],['lining','kraft',b,d]])
     quad('bed',m,xy(0,k,z),xy(W,k,z),xy(0,l,t),xy(W,l,t),null,`binding-${face}-${i}`);
   for(const x of [0,W])quad('bed',i===4?'kraft':'cream',xy(x,a,z),xy(x,b,z),xy(x,c,t),xy(x,d,t),null,`binding-end-${x}-${i}`);
 }
 // Folded side gussets: alternate inward and outward scores, not a painted block.
 for(const side of [-1,1]){const at=x=>side<0?x:W-x;for(const [u,v,z0,z1,mat] of [[5,10,3.3,5.1,'joint'],[10,5,5.1,6.7,'light']])quad('bed',mat,xy(at(u),7,z0),xy(at(u),H-15,z0),xy(at(v),7,z1),xy(at(v),H-15,z1));}
 // The packed cutouts occupy the space below the lid. At rest these elevations
 // are the actual offsets of the foreground, figures, tree wings and building.
 const layers=[['frame',119,74,10.7],['parade',81,106,12.5],['arch',51,139,14.4],['town',24,166,16.5]];
 for(const [,y,,z] of layers)for(const x of [7,W-19]){
   quad('infill','kraft',xy(x,y,z),xy(x+12,y,z),xy(x,y+27,z),xy(x+12,y+27,z));}
 card('lid',0,0,W,H,lidZ+gauge/2,gauge,'cover','cream');
 // Top-face art and cut stock share one small atlas, baked/uploaded only once.
 const ids=Object.keys(colours),rows=Object.entries(colours).map(([k,v],i)=>`<rect x="${384+(i%5)*22}" y="${Math.floor(i/5)*22}" width="22" height="22" fill="${v}"/>`).join('');
 const atlas='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 512 512"><rect width="512" height="512" fill="#d1ba98"/><g transform="translate(0 256)">${art.deckTop}</g>${rows}</svg>`);
 // Both the photo theatre (verso) and letter (recto) have to follow the
 // same ruled surface. A full-width rigid chord would lift off at mid-turn.
 const lerp=(a,b,t)=>a+(b-a)*t;
 function divide(flat,v){
   // Diagonal page rulings can cross a vertical edge as well as a horizontal one.
   const span=(u,v)=>Math.abs(u[0]-v[0])/9+Math.abs(u[1]-v[1])/30;
   const nx=Math.max(1,Math.ceil(Math.max(span(v[0],v[1]),span(v[2],v[3])))),ny=Math.max(1,Math.ceil(Math.max(span(v[0],v[2]),span(v[1],v[3]))));
   for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)for(const [u,t] of [[x/nx,y/ny],[(x+1)/nx,y/ny],[x/nx,(y+1)/ny],[(x+1)/nx,(y+1)/ny]])
     for(let k=0;k<6;k++)flat.push(lerp(lerp(v[0][k],v[1][k],u),lerp(v[2][k],v[3][k],u),t));
 }
 function stock(flat,side){
 const rest=new Float32Array(flat),data=rest.slice(),which=new Uint8Array(rest.length/6);
 // Same slanted material boundaries and local frames as the visible paper.
 // Interpolating the normals keeps the head, foot and flap joined across bends.
 function conform(bands,H,swing){const last=bands.length-1,thickness=1-.48*swing*swing;
   for(let j=0;j<=last;j++){const b=bands[j],next=bands[Math.min(j+1,last)];
     b.right=b.a+b.w;b.skew=b.off1/b.stretch;
     const x=b.n[0]+next.n[0],y=b.n[1]+next.n[1],z=b.n[2]+next.n[2],len=Math.hypot(x,y,z);
     b.nx=x/len;b.ny=y/len;b.nz=z/len;
   }
   for(let i=0,k=0;i<rest.length;i+=6,k++){const d=rest[i],y=rest[i+1]-H/2,slant=-2*y/H;let j=which[k];
     while(j<last&&d>bands[j].right+slant*bands[j].skew)j++;
     while(j>0&&d<bands[j-1].right+slant*bands[j-1].skew)j--;
     which[k]=j;const b=bands[j],l=bands[Math.max(0,j-1)],left=j?l.right+slant*l.skew:0,right=b.right+slant*b.skew;
     const t=(d-left)/(right-left),u=(d-b.a)*b.stretch,h=side*(.8+rest[i+2]*thickness);
     data[i]=b.o[0]+u*b.u[0]+y*b.v[0]+h*lerp(l.nx,b.nx,t);
     data[i+1]=b.o[1]+u*b.u[1]+y*b.v[1]+h*lerp(l.ny,b.ny,t);
     data[i+2]=b.o[2]+u*b.u[2]+y*b.v[2]+h*lerp(l.nz,b.nz,t);
   }
   return data;
 }
 return {rest,data,conform};
 }
 const stockPoints=[];
 for(const face of surfaces){
   const photo=face.material==='cover',deck=face.material==='deck',id=ids.indexOf(face.material);
   // Reverse the *material* abscissa on the back. Texture UVs retain the
   // original handedness, so the inscription still reads left-to-right.
   const v=face.p.map(([x,y,z],i)=>{
     const [u,v]=photo||deck?face.uv[i]:[395+id%5*22,11+Math.floor(id/5)*22];
     return [450-box.x-x,box.y+y,z,u/512,(v+(deck?256:0))/512,0];
   });
   divide(stockPoints,v);
 }
 const {rest,data,conform}=stock(stockPoints,-1);
 function element(cls,parent){const n=document.createElement('i');n.className=cls;n.ariaHidden='true';parent.append(n);return n;}
 function colour(n,mat){if(mat==='cover')n.style.backgroundImage=`url("${art.cover}")`;else if(mat==='deck')n.style.backgroundImage=`url("data:image/svg+xml,${encodeURIComponent(art.deckTop)}")`;else n.style.backgroundColor=colours[mat];}
 // Mount all four real corners (not just a bounding rectangle). Used for the
 // trapezoidal binding caps and the mitred folds at the envelope corners.
 function plane(n,p,fill){const [a,b,c]=p,u=unit(sub(b,a)),normal=unit(cross(u,sub(c,a))),v=cross(normal,u);
   const q=p.map(k=>[dot(sub(k,a),u),dot(sub(k,a),v)]),us=q.map(k=>k[0]),vs=q.map(k=>k[1]),l=Math.min(...us),t=Math.min(...vs),w=Math.max(...us)-l,h=Math.max(...vs)-t;
   const o=a.map((k,i)=>k+l*u[i]+t*v[i]);n.style.width=w+'px';n.style.height=h+'px';
   n.style.transform=`matrix3d(${[...u,0,...v,0,...normal,0,...o,1].join(',')})`;
   const points=[q[0],q[1],q[3],q[2]].map(([x,y])=>[x-l,y-t]);
   if(fill){
    // Paint wafer-thin solid mitres once. A CSS clip mask at a grazing
    // angle can force the entire envelope to be rasterised on each frame.
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),patch=document.createElementNS(ns,'polygon');
    svg.style.cssText='position:absolute;inset:0;display:block;overflow:visible';
    svg.setAttribute('width',w);svg.setAttribute('height',h);
    patch.setAttribute('points',points.map(p=>p.join(',')).join(' '));patch.setAttribute('fill',fill);
    svg.append(patch);n.append(svg);return n;
   }
   const verts=points.map(([x,y])=>`${x.toFixed(5)}px ${y.toFixed(5)}px`);
   n.style.clipPath=`polygon(${verts.join(',')})`;return n;}
 function strip(parent,s){const n=element('gallery-stock-face',parent);colour(n,s.material);if(s.part)n.dataset.part=s.part;return plane(n,s.p);}
 function dom(parent,groups){const n=element('gallery-stock',parent);for(const s of tops){if(!groups.includes(s.group))continue;const f=element('gallery-stock-face',n);colour(f,s.mat);
   f.style.width=s.w+'px';f.style.height=s.h+'px';f.style.transform=`translate3d(${s.x}px,${s.y}px,${s.level}px)`;f.style.clipPath=`polygon(0 0,100% 0,${s.profile.slice().reverse().map(([x,y])=>`${x-s.x}px ${y-s.y}px`).join(',')})`;}
   for(const s of surfaces){if(groups.includes(s.group)&&!s.uv)strip(n,s);}return n;}
 function rim(parent){const n=element('gallery-free-edge',parent);for(let i=1;i<cut.length;i++){const [x0,d0]=cut[i-1],[x1,d1]=cut[i],dx=x1-x0,dy=d0-d1,f=element('gallery-rim-segment',n);f.style.cssText=`left:${x0}px;top:${art.faceDepth-d0}px;width:${Math.hypot(dx,dy)}px;height:${gauge}px;transform:translateZ(${gauge/2}px) rotateZ(${Math.atan2(dy,dx)}rad) rotateX(-90deg)`;}return n;}
 async function bitmap(load){const [stock,photo]=await Promise.all([load(atlas),load(art.cover)]),c=document.createElement('canvas');c.width=stock.width;c.height=stock.height;
   const ctx=c.getContext('2d');ctx.drawImage(stock,0,0);ctx.drawImage(photo,0,0,W*c.width/512,H*c.height/512);return c;}
 window.PorcelainGalleryPacket={bitmap,rest,data,conform,stock,divide,dom,rim,plane,lidZ,gauge,layers};
})();
