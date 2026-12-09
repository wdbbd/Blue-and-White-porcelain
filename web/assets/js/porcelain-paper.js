// Printed, bound paper. Distances are in the local coordinate system of a leaf.
// Both the stationary signatures and the turning skin use the same profile and ink.
(() => {
'use strict';
const W=450,H=600,PEAK=34,steps=[0,4,9,15,23,34,47,63,83,107,135,166,200,240,290,360,W];
const sat=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=sat(x);return x*x*(3-2*x)},fmt=v=>Object.is(v,-0)?'0':v.toFixed(6);
function height(d){const x=Math.max(0,d)/41;return PEAK*x*Math.exp(1-x)*(1-ease((d-120)/152));}
const zAt=steps.map(height);
// Each chapter gets two print blocks; these are printed on (and turn with) the leaf.
const notes=[
 ['从盘沿读到盘心','沿着盘沿找一圈枝叶，再看盘心的花。','同一抹钴蓝，也能分出深浅与远近。','把白处也看成纹样','将视线从蓝色移到白底，','花瓣之间的空隙，勾出了另一层轮廓。'],
 ['白胎、钴料、透明釉','先在白色瓷胎上画，再覆一层透明釉。','出窑后，蓝色留在釉层下面。','笔痕藏在哪里？','手摸到的是平滑的釉面，','眼睛看到的，却是釉下的笔墨。'],
 ['沿着器缘，比较三件瓷盘','先只看一圈边饰：哪里密，哪里疏？','再看盘心，比较浓蓝和淡蓝怎样相接。','同一把尺子看器物','沿时间长廊逐件观察，','把器型、画法和留白分开比较。'],
 ['游鱼与莲叶，怎样读？','先找叶下的鱼，再沿水纹看它游向哪里。','青花留出的白地，也成了池水。','纹样里的谐音','「莲」与「连」、「鱼」与「余」相应，','一池莲鱼，便有了「连年有余」的祝愿。'],
 ['画坯时，还不是这一抹蓝','从素坯、落笔到罩釉，纹样先藏进釉里。','待窑火烧成，才看得见最后的发色。','一件瓷器的火候','在制瓷工序中跟着坯体往下走，','看看哪一步定器型，哪一步留下纹样。'],
 ['给下一笔留一个位置','先选瓶、盘或碗，再决定主纹放在哪里。','画满一圈之前，先为白底留出呼吸。','写一张工坊小笺','试试「瓶肩绕一圈海水纹，腹部留白」。','再换一种器型，看同样的纹样怎么变。']
];
const escape=s=>s.replace(/[&<>]/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[k]));
function svgURL(svg){return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;}
const prints=new Map();
function ink(sc,i,right,portal){const key=[i,+right,+portal].join('/');if(prints.has(key))return prints.get(key);
 const n=notes[i],idx=right?3:0,x=right?71:27,folio=String(i+1).padStart(2,'0');
 const text=(x,y,size,str,style='')=>`<text x="${x}" y="${y}" font-size="${size}" ${style}>${escape(str)}</text>`;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs><linearGradient id="v" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#f5ecd7" stop-opacity="0"/><stop offset=".28" stop-color="#f5ecd7" stop-opacity=".9"/><stop offset="1" stop-color="#f3ead3" stop-opacity=".96"/></linearGradient></defs><rect x="0" y="${H-235}" width="450" height="235" fill="url(#v)"/><rect x="12.5" y="12.5" width="425" height="${H-25}" fill="none" stroke="#607582" stroke-opacity=".40"/><g font-family="SimSun, Songti SC, serif" fill="#284a5b">${text(right?68:26,33,10,right?'JINGDEZHEN　/　PORCELAIN STUDIES':'青 花 一 线　/　纸 上 展 厅','letter-spacing="1.6"')}
 <g transform="translate(0 ${H-508})"><path d="M${x} 340h28" stroke="#935e49" stroke-width="2"/>${text(x+36,344,11,right?['看器手记','釉下笔记','比较手记','纹样手记','窑火手记','工坊手记'][i]+'　/　'+folio:'观物笔记　/　'+folio,'fill="#7f5444" letter-spacing="1.6"')}
 ${text(x,376,24,n[idx],'font-weight="700"')}${text(x,406,16,n[idx+1])}${text(x,429,16,n[idx+2])}
 ${right?text(421,486,10,folio+' / 06','text-anchor="end" letter-spacing="2"')+(portal?text(420,466,18,sc.go+' ↗','text-anchor="end" font-weight="700" text-decoration="underline"'):''):text(28,474,11,sc.en,'font-family="Georgia,serif" letter-spacing="1.7"')+'<rect x="330" y="455" width="66" height="24" fill="none" stroke="#ac7761"/>'+text(363,472,13,sc.mark,'text-anchor="middle" fill="#99563f"')}
 </g></g></svg>`;const result=svgURL(svg);prints.set(key,result);return result;}
function setPrint(node,prefix,sc,i,right,portal){node.style.setProperty('--'+prefix+'ink',ink(sc,i,right,portal));node.style.setProperty('--'+prefix+'art',`url("${new URL('assets/img/hall/book-ink-'+sc.floor+'.webp',document.baseURI).href}")`);}
function make(tag,cls,base){const n=document.createElement(tag);n.className=cls;base.append(n);return n;}
function skin(panel,k,sc,i){const root=make('div','bent-paper',panel);root.setAttribute('aria-hidden','true');setPrint(root,'',sc,i,!!k,false);make('div','ground-proof',root);
 for(let j=0;j<steps.length-1;j++){const d0=steps[j],d1=steps[j+1],h0=zAt[j],h1=zAt[j+1],x=k?d0:W-d1,slope=(k?1:-1)*(h1-h0)/(d1-d0);const strip=make('div','surface-band',root);strip.style.width=(d1-d0+(j===steps.length-2?0:1.1))+'px';strip.style.transform=`matrix3d(1,0,${fmt(slope)},0,0,1,0,0,0,0,1,0,${x},0,${fmt(k?h0:h1)},1)`;strip.style.backgroundPosition=`${-x}px 0`;
 const tint=d=>{const slopeColour=(height(d+1)-height(Math.max(0,d-1)))/(d<1?1:2);const v=.23*Math.exp(-d/14)+.052*(k?-1:1)*slopeColour;return v>=0?`rgb(84 64 45 / ${Math.min(.30,v).toFixed(3)})`:`rgb(255 252 224 / ${Math.min(.16,-v).toFixed(3)})`};strip.style.setProperty('--relief',`linear-gradient(90deg,${tint(k?d0:d1)},${tint(k?d1:d0)})`);}
}
const ns='http://www.w3.org/2000/svg';
// Each pile has one contour definition shared by its head and tail. Its top
// follows the printed gutter; the bottom meets the board at the actual depth.
function profile(bank,right,gauge,count){
 const svgEl=tag=>document.createElementNS(ns,tag),id='folio-signatures-'+(right?'unread':'read');
 const defs=svgEl('defs'),group=svgEl('g');group.id=id;defs.append(group);
 const body=svgEl('path');body.setAttribute('fill','#dfcfad');group.append(body);
 const rules=Array.from({length:count-1},(_,i)=>{const path=svgEl('path');path.setAttribute('fill','none');path.setAttribute('stroke',i%2?'#b3a186':'#a8997e');path.setAttribute('stroke-width','.7');group.append(path);return path});
 for(const end of ['front','rear']){const face=bank.querySelector('.page-edge.'+end),svg=svgEl('svg'),use=svgEl('use');svg.setAttribute('viewBox','0 0 450 53');svg.setAttribute('preserveAspectRatio','none');use.setAttribute('href','#'+id);if(!right)use.setAttribute('transform','translate(450 0) scale(-1 1)');if(end==='front')svg.append(defs);svg.append(use);face.append(svg);}
 let oldRise=-1,oldDepth=-1;
 return (rise,depth)=>{
  if(oldDepth===depth&&(oldRise===rise||(rise!==0&&rise!==1&&Math.abs(rise-oldRise)<.009)))return;
  oldDepth=depth;oldRise=rise;
  const line=level=>steps.map((x,k)=>(k?'L':'M')+x+' '+(35+depth-(depth+zAt[k]*rise)*level).toFixed(2)).join(' ');
  const base=(35+depth).toFixed(2);body.setAttribute('d',line(1)+' L450 '+base+' L0 '+base+' Z');
  rules.forEach((path,i)=>{const level=(i+1)*gauge,opacity=sat((depth-level)/.9);path.style.opacity=opacity.toFixed(2);if(opacity>0)path.setAttribute('d',line(level/depth));});
 };
}
// A leaf is a row of hinged, oblique facets in the *unrolled* sheet. Both
// adjacent faces share an entire ruling, not just its centre point. This lets
// a picked corner lead without stretching the print, tearing seams, or making
// a second curl. Only the one loose sheet moves; the binding stays pinned.
function curl(host,mesh=null){
 const rad=Math.PI/180,PI=Math.PI,bands=[];
 let length=0,pair='',lastSlant=NaN,lastMode=null;
 for(let i=1;i<steps.length;i++){
  const dx=steps[i]-steps[i-1],n=Math.ceil(dx/16),w=dx/n,dh=(zAt[i]-zAt[i-1])/n;
  const ds=Math.hypot(w,dh),rest=Math.atan2(dh,w);
  for(let j=0;j<n;j++){
   const a=steps[i-1]+j*w,band=make('div','curl-band',host);
   const front=make('i','curl-side recto',band),back=make('i','curl-side verso',band);
   bands.push({a,w,ds,stretch:ds/w,rest,s:length,band,front,back});length+=ds;
  }
 }
 // The grip tilts the rulings across the sheet, fading out near the stiff
 // sewn margin. At either endpoint the very same facets fit the resting gutter.
 const skewAt=s=>s<=72||length-s<1e-6?0:84*Math.pow(Math.sin(PI*(s-72)/(length-72)),1.35);
 for(const b of bands){b.mid=(b.s+b.ds*.5)/length;b.sk0=skewAt(b.s);b.sk1=skewAt(b.s+b.ds);}
 function cut(slant,gpu){
  if(slant===lastSlant&&gpu===lastMode)return;lastSlant=slant;lastMode=gpu;
  for(const b of bands){
   b.off0=b.sk0*slant;b.off1=b.sk1*slant;
    if(gpu)continue;
   const left=b.off0/b.stretch,right=b.off1/b.stretch;
   const p=b.s===0?0:.50,q=b===bands[bands.length-1]?0:.50;
   const lo=-Math.abs(left)-p,hi=b.w+Math.abs(right)+q,width=hi-lo;
   const tl=left-p-lo,tr=b.w+right+q-lo,br=b.w-right+q-lo,bl=-left-p-lo;
   const poly=(a,c,d,e)=>`polygon(${fmt(a)}px 0,${fmt(c)}px 0,${fmt(d)}px 100%,${fmt(e)}px 100%)`;
   b.lo=lo;b.band.style.width=fmt(width)+'px';
   b.front.style.clipPath=poly(tl,tr,br,bl);b.back.style.clipPath=poly(width-tr,width-tl,width-bl,width-br);
   b.front.style.backgroundPosition=fmt(-b.a-lo)+'px 0';b.back.style.backgroundPosition=fmt(b.a+hi-W)+'px 0';
  }
 }
 function seated(rest,lift){
  const a=Math.abs(rest),pad=.10*a,h=a-lift;
  if(!a||h<=-pad)return 0;
  return Math.sign(rest)*(h>=pad?h:(h+pad)*(h+pad)/(4*pad));
 }
 const mix=(u,v,n,a,b,c)=>[a*u[0]+b*v[0]+c*n[0],a*u[1]+b*v[1]+c*n[1],a*u[2]+b*v[2]+c*n[2]];
 const vertices=new Float32Array(bands.length*4*6);
 return (scenes,from,to,t,tilt,grip=0)=>{
  const fi=Math.min(from,to),bi=Math.max(from,to),key=fi+'-'+bi,fw=to>from;
  const gpu=!!mesh?.select(scenes,fi,bi);
   if(!gpu&&key!==pair){setPrint(host,'front-',scenes[fi],fi,true,true);setPrint(host,'back-',scenes[bi],bi,false,false);pair=key;}
  t=sat(t);grip=Math.max(-1,Math.min(1,grip));
  const swing=Math.sin(PI*t),base=tilt*rad,slant=grip*ease(Math.min(t,1-t)/.21);
  cut(slant,gpu);
   let cursor=0;
  let U,V,N,prev=0,X=W,Y=H/2,Z=1.35,lt=0,lb=0,rt=0,rb=0,peak=0;
  for(const b of bands){
   // Fore-edge first, sewn edge last. The broad bend travels inward as the
   // leaf crosses over; the tip is already laying down while the body is aloft.
   const roll=.16*b.mid+.84*ease(.5+(b.mid-(.69-.38*t))*1.2);
   const phase=t+swing*(.27+.026*Math.abs(grip))*(2*roll-1);
   const free=base+(PI-2*base)*phase,side=phase<=.5?1:-1;
   const lift=Math.max(0,(side>0?free:PI-free)-base);
   const local=free+side*seated(b.rest,lift),angle=fw?local:PI-local;
   if(!U){const c=Math.cos(angle),s=Math.sin(angle);U=[c,0,s];V=[0,1,0];N=[-s,0,c];}
   else{
    // Rotate around the actual shared material line, in the previous facet's frame.
    const hx=-2*b.off0/H,inv=1/Math.hypot(1,hx),a=hx*inv,d=inv;
    const c=Math.cos(angle-prev),s=Math.sin(angle-prev),e=1-c;
    const A=mix(U,V,N,c+a*a*e,a*d*e,d*s),B=mix(U,V,N,a*d*e,c+d*d*e,-a*s);
    N=mix(U,V,N,-d*s,a*s,c);U=A;V=B;
   }
   prev=angle;
   const lit=-.43*N[0]-.28*N[1]+.85*N[2];
   if(gpu){
    // Four material coordinates per facet. Neighbours meet on the exact same
    // ruling, so the textured triangles never need screen-space masks.
    for(let corner=0;corner<4;corner++){
     const far=corner>=2,tail=corner%2,offset=far?b.off1:b.off0;
     const u=(far?b.ds:0)+(tail?-offset:offset),v=(tail-.5)*H;
     vertices[cursor++]=X-W+U[0]*u+V[0]*v;vertices[cursor++]=Y-H/2+U[1]*u+V[1]*v;vertices[cursor++]=Z+U[2]*u+V[2]*v;
     vertices[cursor++]=(b.a+u/b.stretch)/W;vertices[cursor++]=tail;vertices[cursor++]=lit;
    }
   }else{
   const x=b.lo*b.stretch,y=-H/2,tx=X+U[0]*x+V[0]*y,ty=Y+U[1]*x+V[1]*y,tz=Z+U[2]*x+V[2]*y;
   b.band.style.transform=`matrix3d(${fmt(U[0]*b.stretch)},${fmt(U[1]*b.stretch)},${fmt(U[2]*b.stretch)},0,${fmt(V[0])},${fmt(V[1])},${fmt(V[2])},0,${fmt(N[0])},${fmt(N[1])},${fmt(N[2])},0,${fmt(tx)},${fmt(ty)},${fmt(tz)},1)`;
   // Matte blue-grey shade follows the surface normal, not screen progress.
   b.front.style.setProperty('--leaf-shade',(swing*(.125-.105*lit)).toFixed(3));
   b.back.style.setProperty('--leaf-shade',(swing*(.125+.105*lit)).toFixed(3));
   }
   X+=U[0]*b.ds;Y+=U[1]*b.ds;Z+=U[2]*b.ds;
   const mid=X-W+.32*Z,edge=(U[0]+.32*U[2])*b.off1-(V[0]+.32*V[2])*H/2;
   lt=Math.min(lt,mid+edge);lb=Math.min(lb,mid-edge);rt=Math.max(rt,mid+edge);rb=Math.max(rb,mid-edge);
   peak=Math.max(peak,Z+Math.abs(U[2]*b.off1-V[2]*H/2));
  }
  if(gpu)mesh.paint(vertices,swing);
  return {lt,lb,rt,rb,peak};
 };
}
window.PorcelainPaper={W,H,notes,height,skin,profile,setPrint,curl,ink};
})();
