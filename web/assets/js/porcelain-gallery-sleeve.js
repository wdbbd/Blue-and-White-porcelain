/* A side-opening expansion envelope. The live sleeve and the one travelling
   with the leaf use the same three glued gussets, tucked letter and flap hinge. */
(()=>{'use strict';
 const art=window.PorcelainGalleryPrint,pack=window.PorcelainGalleryPacket;if(!art||!pack)return;
 const {env,tilt}=art,W=env.w,H=env.h,top=8.4,waist=3.8,inset=2.7,spine=top+.72;
 const slip={x:26,y:14,z:2.05,face:3.7},swatches={lower:'#8e5140',upper:'#bd8063',endLow:'#9a5c46',endHigh:'#cc9472',spine:'#ab7057',fold:'#c6a986',leaf:'#ebd8b7',cream:'#f7e9ce'};
 const positions={envBase:[0,0],pocket:[0,192],flap:[330,0],note:[0,386]},names=Object.keys(swatches),size=640;
 const sides=[],stock=[],mesh=[];
 const pt=(x,y,z)=>[x,y,z],wall=(list,id,mat,a,b,c,d)=>list.push({id,mat,p:[a,b,c,d]});
 const ring=(z,i)=>[[1+i,1+i,z],[W-1,1+i,z],[W-1,H-1-i,z],[1+i,H-1-i,z]];
 // The folded waist is inset on each glued edge. Their mitres share corners;
 // the fourth side is an actual mouth, never a solid wall through the letter.
 const rings=[ring(0,0),ring(waist,inset),ring(top,0)];
 for(const [id,i,j] of [['head',0,1],['foot',3,2],['left',0,3]])for(let k=0;k<2;k++){
   const [a,b]=rings.slice(k,k+2),mat=id==='left'?(k?'endHigh':'endLow'):(k?'upper':'lower');
   wall(sides,`${id}-${k}`,mat,a[i],a[j],b[i],b[j]);}
 // Three folded plies. Their fore-edges step back, so the notch shows actual
 // paper edges rather than three offset drop-shadows on the address panel.
 const folds=[[0,256.6,153.8],[.95,256.0,153.6],[1.85,255.3,152.9],[2.73,256.2,153.4],[slip.face,256.5,153.5]];
 for(let i=1;i<folds.length;i++){
   const [a,x,y]=folds[i-1],[b,X,Y]=folds[i],mat=i%2?'leaf':'fold';
   wall(stock,'slip-right-'+i,mat,pt(x,1,a),pt(x,y,a),pt(X,1,b),pt(X,Y,b));
   wall(stock,'slip-foot-'+i,mat,pt(1,y,a),pt(x,y,a),pt(1,Y,b),pt(X,Y,b));
   wall(stock,'slip-head-'+i,mat,pt(1,1,a),pt(x,1,a),pt(1,1,b),pt(X,1,b));}
 function rect(x,y,w,h,z){return [pt(x,y,z),pt(x+w,y,z),pt(x,y+h,z),pt(x+w,y+h,z)];}
 wall(stock,'slip-under','cream',...rect(1,1,255.6,152.8,0));
 const parts=(name,p,uv)=>mesh.push({mat:name,p,uv}), uv=p=>p.map(([x,y])=>[x,y]);
 parts('envBase',rect(1,1,296,180,0),uv(rect(1,1,296,180,0)));for(const f of sides)parts(f.mat,f.p);
 for(const f of stock)parts(f.mat,f.p.map(([x,y,z])=>pt(x+slip.x,y+slip.y,z+slip.z)));
 const note=rect(1,1,255.5,152.5,0);parts('note',note.map(([x,y])=>pt(x+slip.x,y+slip.y,slip.z+slip.face)),uv(note));
 const bez=(a,b,c,t)=>a.map((k,i)=>(1-t)**2*k+2*t*(1-t)*b[i]+t*t*c[i]);
 const curve=(a,b,c)=>Array.from({length:8},(_,i)=>bez(a,b,c,(i+1)/8));
 const mouth=[[297,1],[297,52],...curve([297,52],[282,62],[282,90]),...curve([282,90],[282,118],[297,128]),[297,181]];
 for(let i=1;i<mouth.length;i++){const [x,y]=mouth[i-1],[X,Y]=mouth[i],q=[pt(1,y,top),pt(x,y,top),pt(1,Y,top),pt(X,Y,top)];parts('pocket',q,uv(q));}
 parts('spine',[pt(297,1,0),pt(297,181,0),pt(297,1,spine),pt(297,181,spine)]);
 const lip=[[69,0],[65,1],[4,80],...curve([4,80],[-4,91],[4,102]),[66,182]];
 for(let i=1;i<lip.length;i++){const [x,y]=lip[i-1],[X,Y]=lip[i],u=[[x,y],[69,y],[X,Y],[69,Y]];parts('flap',u.map(([i,j])=>pt(228+i,1+j*180/182,spine+.24)),u);}
 const tile=(str,x,y)=>`<g transform="translate(${x} ${y})">${str}</g>`;
 const atlas='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 ${size} ${size}"><rect width="100%" height="100%" fill="#b3795c"/>${Object.entries(positions).map(([name,pos])=>tile(art.stamp(name),...pos)).join('')}${names.map((m,i)=>`<rect x="${400+i%6*22}" y="${220+Math.floor(i/6)*22}" width="22" height="22" fill="${swatches[m]}"/>`).join('')}</svg>`);
 const data=new Float32Array(mesh.length*24),a=tilt*Math.PI/180,C=Math.cos(a),S=Math.sin(a);let cursor=0;
 for(const face of mesh)for(let i=0;i<4;i++){
   const [x,y,z]=face.p[i],j=names.indexOf(face.mat),[u,v]=face.uv?face.uv[i].map((k,l)=>positions[face.mat][l]+k):[411+j%6*22,231+Math.floor(j/6)*22];
   data.set([W/2+C*(x-W/2)-S*(y-H/2),H/2+S*(x-W/2)+C*(y-H/2),z,u/size,v/size,0],cursor);cursor+=6;}
 function node(parent,cls){const n=document.createElement('i');n.className=cls;n.ariaHidden='true';parent.append(n);return n;}
 function stamp(parent,name,cls){const n=node(parent,'gallery-print '+cls);n.style.backgroundImage=art.texture(name);return n;}
 function faces(parent,list){for(const f of list){const n=node(parent,'gallery-env-wall');n.dataset.part=f.id;n.style.backgroundColor=swatches[f.mat];pack.plane(n,f.p);}}
 function build(sleeve){sleeve.style.setProperty('--sleeve-tilt',tilt+'deg');stamp(sleeve,'envBase','gallery-env-base');faces(sleeve,sides);
   const letter=node(sleeve,'gallery-note');letter.style.left=slip.x+'px';letter.style.top=slip.y+'px';letter.style.setProperty('--letter-bed',slip.z+'px');faces(letter,stock);
   stamp(letter,'note','gallery-note-front').style.transform=`translateZ(${slip.face}px)`;stamp(sleeve,'pocket','gallery-pocket').style.transform=`translateZ(${top}px)`;
   const band=node(sleeve,'gallery-env-wall wall-hinge');band.style.width=spine+'px';band.style.backgroundColor=swatches.spine;
   const flap=node(sleeve,'gallery-flap');stamp(flap,'flap','gallery-flap-front');stamp(flap,'lining','gallery-flap-lining');
   // A fixed-length return rolls out with the flap. At 180° it lies on the
   // page, below the letter: no shrinking side wall or blocked exit slit.
   function hinge(v){const bend=v*v*(3-2*v)*Math.PI/2;band.style.transform=`rotateY(${bend-Math.PI/2}rad)`;
     flap.style.transform=`translate3d(${spine*Math.sin(bend)}px,0,${spine*Math.cos(bend)}px) rotateY(${v*180}deg)`;}
   hinge(0);return {letter,hinge};}
 function flight(parent){const root=node(parent,'gallery-stock gallery-envelope-flight'),s=node(root,'gallery-sleeve');root.style.width=W+'px';root.style.height=H+'px';build(s);return root;}
 window.PorcelainGallerySleeve={build,bitmap:load=>load(atlas),data,flight,frame:(sample,pw)=>pack.frame(sample,pw,env,true)};
})();
