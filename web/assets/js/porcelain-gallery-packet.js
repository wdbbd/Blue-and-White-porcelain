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
 const data=new Float32Array(surfaces.length*24);let cursor=0;
 for(const s of surfaces){const textured=s.material==='cover'||s.material==='deck',id=ids.indexOf(s.material);
   for(let i=0;i<4;i++){const [u,v]=textured?s.uv[i]:[395+id%5*22,11+Math.floor(id/5)*22];data.set([...s.p[i],u/512,(v+(s.material==='deck'?256:0))/512,0],cursor);cursor+=6;}}
 function element(cls,parent){const n=document.createElement('i');n.className=cls;n.ariaHidden='true';parent.append(n);return n;}
 function colour(n,mat){if(mat==='cover')n.style.backgroundImage=`url("${art.cover}")`;else if(mat==='deck')n.style.backgroundImage=`url("data:image/svg+xml,${encodeURIComponent(art.deckTop)}")`;else n.style.backgroundColor=colours[mat];}
 // Mount all four real corners (not just a bounding rectangle). Used for the
 // trapezoidal binding caps and the mitred folds at the envelope corners.
 function plane(n,p){const [a,b,c]=p,u=unit(sub(b,a)),normal=unit(cross(u,sub(c,a))),v=cross(normal,u);
   const q=p.map(k=>[dot(sub(k,a),u),dot(sub(k,a),v)]),us=q.map(k=>k[0]),vs=q.map(k=>k[1]),l=Math.min(...us),t=Math.min(...vs),w=Math.max(...us)-l,h=Math.max(...vs)-t;
   const o=a.map((k,i)=>k+l*u[i]+t*v[i]);n.style.width=w+'px';n.style.height=h+'px';
   n.style.transform=`matrix3d(${[...u,0,...v,0,...normal,0,...o,1].join(',')})`;
   const verts=[q[0],q[1],q[3],q[2]].map(([x,y])=>`${(x-l).toFixed(5)}px ${(y-t).toFixed(5)}px`);
   n.style.clipPath=`polygon(${verts.join(',')})`;return n;}
 function strip(parent,s){const n=element('gallery-stock-face',parent);colour(n,s.material);if(s.part)n.dataset.part=s.part;return plane(n,s.p);}
 function dom(parent,groups){const n=element('gallery-stock',parent);for(const s of tops){if(!groups.includes(s.group))continue;const f=element('gallery-stock-face',n);colour(f,s.mat);
   f.style.width=s.w+'px';f.style.height=s.h+'px';f.style.transform=`translate3d(${s.x}px,${s.y}px,${s.level}px)`;f.style.clipPath=`polygon(0 0,100% 0,${s.profile.slice().reverse().map(([x,y])=>`${x-s.x}px ${y-s.y}px`).join(',')})`;}
   for(const s of surfaces){if(groups.includes(s.group)&&!s.uv)strip(n,s);}return n;}
 function rim(parent){const n=element('gallery-free-edge',parent);for(let i=1;i<cut.length;i++){const [x0,d0]=cut[i-1],[x1,d1]=cut[i],dx=x1-x0,dy=d0-d1,f=element('gallery-rim-segment',n);f.style.cssText=`left:${x0}px;top:${art.faceDepth-d0}px;width:${Math.hypot(dx,dy)}px;height:${gauge}px;transform:translateZ(${gauge/2}px) rotateZ(${Math.atan2(dy,dx)}rad) rotateX(-90deg)`;}return n;}
 // Fit a rigid mount to the actual two curled-paper endpoints. The highest
 // point of the paper under it sets the glue clearance, even on a diagonal grip.
 function frame(sample,pw,g=box,recto=false){const w=g.w,h=g.h,cy=g.y+h/2,dir=recto?1:-1,u=recto?g.x:pw-g.x,at=(f,y)=>sample(u+dir*w*f,y),A=at(0,cy),B=at(1,cy),x=unit(sub(B,A)),v=sub(at(.5,cy+1),at(.5,cy-1)),z=unit(cross(x,v)),y=cross(z,x),c=A.map((a,i)=>(a+B[i])/2);let lift=0;
   for(const dy of [-h/2,0,h/2])for(let k=0;k<=12;k++)lift=Math.max(lift,dot(sub(at(k/12,cy+dy),c),z));
   const o=c.map((a,i)=>a-w/2*x[i]-h/2*y[i]+((recto?.55:2)+lift)*z[i]);return [...x,0,...y,0,...z,0,...o,1];}
 async function bitmap(load){const [stock,photo]=await Promise.all([load(atlas),load(art.cover)]),c=document.createElement('canvas');c.width=stock.width;c.height=stock.height;
   const ctx=c.getContext('2d');ctx.drawImage(stock,0,0);ctx.drawImage(photo,0,0,W*c.width/512,H*c.height/512);return c;}
 window.PorcelainGalleryPacket={bitmap,data,dom,rim,frame,plane,lidZ,gauge,layers,flight:host=>dom(host,['bed','infill','lid'])};
})();
