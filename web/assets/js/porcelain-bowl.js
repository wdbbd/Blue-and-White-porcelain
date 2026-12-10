// Changnanli · plate 01. The two pages pull a scored paper sleeve, as in the
// hand-built reference. The wide porcelain silhouette is the fully open pose.
(() => {
  'use strict';
  const PI=Math.PI, rad=PI/180, R=156, H=R, FOOT=.47, N=32, HALF=N/2, SHOE=103;
  const chord=2*Math.sin(PI/N), unit=64, cellH=128, gusset=9;
  // From the foot to the centre of the roof. Two unprinted returns are tucked
  // inside the waist, not painted stripes on a shrinking solid.
  const rings=[FOOT,.72,.72-gusset/R,.72,1,.935,.84,0];
  const names=['lower','fold-in','fold-out','upper','rim','well','roof'];
  const atlas={src:'assets/img/hall/changnan-facade.png?v=folio21',cols:8,rows:2,w:128,h:256};
  const sat=x=>Math.max(0,Math.min(1,x)), fmt=x=>Math.abs(x)<.00005?'0':x.toFixed(4);
  const between=(a,b,t)=>a+(b-a)*t, mix=(a,b,t)=>a.map((v,i)=>between(v,b[i],t));
  const minus=(b,a)=>b.map((x,k)=>x-a[k]), times=(v,t)=>v.map(x=>x*t);
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const tileFor=(j,i)=>[8+i%4,14,13,i%4,4,5,6][j];
  const edges=j=>j<4?[j+1,j]:[j,j+1];
  function matrix(u,v,o){const n=cross(u,v),l=Math.hypot(...n)||1;
    return `matrix3d(${[...u,0,...v,0,...times(n,1/l),0,...o,1].map(fmt).join(',')})`;
  }
  function make(parent,cls){const el=document.createElement('div');el.className=cls;parent.append(el);return el;}
  function cut(rt,rb,tl=0,tr=0,bl=1,br=1){
    const point=(t,side)=>`${fmt(50+side*(50*between(rt,rb,t)+.18))}% ${fmt(100*t)}%`;
    return `polygon(${point(tl,-1)},${point(tr,1)},${point(br,1)},${point(bl,-1)})`;
  }
  function tint(el,v){const q=Math.round(v*180);if(el._ink!==q){el._ink=q;el.style.setProperty('--facet-ink',String(q/180));}}
  function swatch(el,id,shade){el.style.setProperty('--swatch-x',-(id%atlas.cols)*unit+'px');
    el.style.setProperty('--swatch-y',-Math.floor(id/atlas.cols)*cellH+'px');tint(el,shade);}

  // Each half is a chain of fixed-length cut edges. Pairs of panels concertina in
  // opposite directions: halfway through, the mouth has visible mountains and
  // valleys; at closure the two chains lie lengthwise between the leaves.
  function collar(extension){
    const fold=Math.sin(PI*extension), fan=.52*fold, pts=[[0,0,0]];let x=0,y=0;
    for(let j=0;j<HALF;j++){
      const a=(PI/2-(j+.5)*PI/HALF)*extension+(j%4<2?fan:-fan);
      const z=-.073*fold*(1-Math.abs(((j+1)%4)-2)/2);
      const run=Math.sqrt(chord*chord-(z-pts[j][2])**2);
      x+=run*Math.sin(a);y+=run*Math.cos(a);pts.push([x,y,z]);
    }
    pts[HALF][0]=0;for(const p of pts)p[1]-=y/2;
    for(let j=HALF-1;j>0;j--)pts.push([-pts[j][0],pts[j][1],pts[j][2]]);
    return pts;
  }
  function mount(home,flight,paper,tilt,mesh){
    const root=make(home,'landmark-pop');root.hidden=true;root.setAttribute('aria-hidden','true');
    root.style.setProperty('--bowl-stock',`url("${new URL(atlas.src,document.baseURI).href}")`);
    const rest=PI/2-tilt*rad;
    // Material dimensions, measured on the OPEN pattern. Cut the foot to the
    // pastedown once; trimming it against a moving leaf shortens the artwork.
    const restS=Math.sin(rest),restC=Math.cos(rest),waist=rings[1],hem=2*gusset*Math.sin(.06);
    const upperRise=(H-4-hem)/2,lowerRise=upperRise+4+FOOT*R*restC/restS;
    const lowSpan=R*(waist-FOOT),highSpan=R*(1-waist);
    const lowerSq=lowerRise**2+lowSpan**2,upperSq=upperRise**2+highSpan**2;
    const restLip=lowerRise+hem+upperRise,heelLength=80,armLength=150;
    const seams=collar(1).map(a=>{
      function cutAt(gauge){let lo=0,hi=1;
        for(let k=0;k<12;k++){const t=(lo+hi)/2,x=Math.abs(a[0])*R*between(FOOT,waist,t),z=t*lowerRise;
          const bed=a[0]>=0?paper.height(x*restS+z*restC)*paper.siteRelief+1.35:.4;
          if(z*restS-x*restC>=bed+gauge*restS)hi=t;else lo=t;}
        return 1-hi;}
      return [cutAt(.65),cutAt(4.4)];
    });
    const sectors=Array.from({length:N},(_,i)=>{
      const faces=names.map((name,j)=>{const el=make(root,'cnl-facet cnl-'+name),[a,b]=edges(j);
        swatch(el,tileFor(j,i),.12);el.style.clipPath=cut(rings[a],rings[b]);return el;});
      const bed=make(root,'cnl-bed');swatch(bed,12,.12);if(i%2){bed.hidden=true;for(const f of faces)f.hidden=true;}return {faces,bed};
    });
    const strips=[-1,1].map(()=>['leg','arm','tongue','crown'].map((name,j)=>{
      const el=make(root,'cnl-strip '+name);swatch(el,[13,14,13,14][j],.08);return el;
    }));
    const uv=(r,a)=>{const u=((a/360)%1+1)%1*N,lo=Math.floor(u)%N;return [r,lo,(lo+1)%N,u-Math.floor(u)];};
    const petals=Array.from({length:3},(_,j)=>{
      const a=j*120+12,outline=[uv(.105,a-32),...Array.from({length:7},(_,k)=>uv(.42+.15*Math.sin(PI*k/6)+.025*k/6,a-54+k*16))];
      const walls=outline.map(()=>{const el=make(root,'cnl-roof-return');swatch(el,7,.07);return el;});
      const tops=Array.from({length:outline.length-2},()=>{const el=make(root,'cnl-roof-petal');el.style.clipPath='polygon(0 0,100% 0,0 100%)';swatch(el,15,.035);return el;});
      return {outline,walls,tops};
    });
    root.append(...strips.flat(),...sectors.map(s=>s.faces[6]),...petals.flatMap(p=>p.walls),...petals.flatMap(p=>p.tops),
      ...[5,4].flatMap(j=>sectors.map(s=>s.faces[j])),...sectors.map(s=>s.bed),...[0,1,2,3].flatMap(j=>sectors.map(s=>s.faces[j])));
    const quadCount=N*(names.length+1)+8+petals.reduce((n,p)=>n+p.walls.length+p.tops.length,0);
    const vertices=new Float32Array(quadCount*24),sides=new Int8Array(quadCount);
    // In the software proof the backs of the sealed facade and roof cannot
    // show through the lining. The exposed gussets and tongues are two-sided.
    let at=0;for(let i=0;i<N;i++){sides.set([-1,-1,0,0,-1,1,1,1],at);at+=8;}
    for(const p of petals){sides.fill(-1,at,at+p.walls.length);at+=p.walls.length+p.tops.length;}
    let onGPU=false,eye=[0,1600,820],poseRoll=0,proof=[],viewKey='',castAt=0,lastGap=-1,lastRoll,lastGrowth,lastAnchor=null;
    function cull(){
      if(root.hidden||onGPU)return;const c=Math.cos(poseRoll),s=Math.sin(poseRoll),ex=c*eye[0]-s*eye[2],ey=eye[1],ez=s*eye[0]+c*eye[2];
      for(const {el,p,n} of proof){const facing=n[0]*(ex-p[0])+n[1]*(ey-p[1])+n[2]*(ez-p[2])>0;if(el.hidden===facing)el.hidden=!facing;}
    }
    function camera(transform,dy,eyeZ){
      const key=transform+'|'+dy+'|'+eyeZ;if(key===viewKey)return;viewKey=key;
      if(typeof DOMMatrixReadOnly!=='undefined'){const m=new DOMMatrixReadOnly(transform).inverse();eye=[m.m21*dy+m.m31*eyeZ+m.m41,m.m22*dy+m.m32*eyeZ+m.m42,m.m23*dy+m.m33*eyeZ+m.m43];}cull();
    }
    function hide(){onGPU=false;root.hidden=true;lastGap=-1;if(root.parentNode!==home)home.append(root);}
    function draw(gap,roll,growth,air,anchor,gpuBoard=false){
      gap=sat(gap);const gpu=gpuBoard||!!(air&&mesh?.bowlReady()),switched=gpu!==onGPU;onGPU=gpu;
      const host=air?flight:home;if(root.parentNode!==host)host.append(root);root.hidden=gpu;
      if(!switched&&gap===lastGap&&roll===lastRoll&&growth===lastGrowth&&anchor===lastAnchor){if(gpu)mesh.overlay(vertices,sides);return;}
      lastGap=gap;lastRoll=roll;lastGrowth=growth;lastAnchor=anchor;poseRoll=roll;proof=[];
      root.style.transform=`rotateY(${fmt(roll/rad)}deg)`;
      // One driver, no second clock: moving either glue point opens the same
      // V. Reversing a gesture therefore revisits the identical material pose.
      const half=rest*gap,s=Math.sin(half),c=Math.cos(half),cs=Math.cos(roll),sn=Math.sin(roll);
      // The distance between the two glue shoes, not a second eased scale,
      // pulls the scored collar. As the V shuts, its length runs down the fold.
      const open=s/restS,fold=Math.sin(PI*open),pts=collar(open),cot=s>0?c/s:0;
      const relief=dist=>paper.height(dist)*growth*paper.siteRelief;
      const page=(dist,side)=>{const h=side>0?relief(dist):.4;return [side*(dist*s-h*c),dist*c+h*s];};
      const slit=.060+.95*fold,gapZ=gusset*Math.sin(slit);
      const radius=[...rings];radius[2]=waist-gusset*Math.cos(slit)/R;
      // The little sloping folds feed stock toward the near end of the gutter.
      // Measure each wall generator back from the rim. Its out-of-plane run
      // is the missing leg of a triangle with the ORIGINAL cut length.
      const carry=39*(1-gap),tuck=15*(1-gap),rimY=carry,kneeY=carry+tuck;
      const y=[carry,kneeY,kneeY,kneeY,rimY,rimY,rimY,rimY];let lipZ=restLip,footSum=0;
      const levels=pts.map(([x,y,z],i)=>{
        const lip=z*R;
        const upper=Math.sqrt(Math.max(0,upperSq-(x*highSpan)**2-(y*highSpan-tuck)**2));
        const lower=Math.sqrt(Math.max(0,lowerSq-(x*lowSpan)**2-(y*lowSpan+tuck)**2));
        const shoulder=lip-upper,knee=shoulder-2*gapZ,foot=knee-lower;
        const h=[foot,knee,knee+gapZ,shoulder,lip,lip*radius[5]-1.3*open,lip*radius[6]-19*open,-19*open];
        // Slide the sleeve just far enough along the bisector to fit BOTH
        // leaves. Nothing is scaled to fit or cut away as the pocket narrows.
        const edge=seams[i][0],span=Math.abs(x)*R*cot,cutZ=between(knee,foot,edge);
        footSum+=cutZ;lipZ=Math.max(lipZ,span*between(waist,FOOT,edge)-cutZ,span*waist-knee,span-lip);
        return h;
      });
      lipZ+=2*Math.sin(PI*gap);const deckZ=lipZ-19*open;
      castAt=(c-restC)*(lipZ+.78*footSum/N); // onto the bare left pastedown, in page units
      const ring=radius.map((r,j)=>pts.map((a,i)=>[a[0]*R*r,a[1]*R*r+y[j],lipZ+levels[i][j]]));
      let cursor=0;
      function quad(A,B,C,D,tile,shade,rt=1,rb=1,tl=0,tr=0,bl=1,br=1){
        const col=tile%atlas.cols,row=Math.floor(tile/atlas.cols);
        const v=(P,side,t)=>{vertices[cursor++]=cs*P[0]+sn*P[2];vertices[cursor++]=P[1];vertices[cursor++]=-sn*P[0]+cs*P[2];
          vertices[cursor++]=(col+.5/atlas.w+(1-1/atlas.w)*(.5+side*.5*between(rt,rb,t)))/atlas.cols;
          vertices[cursor++]=(row+.5/atlas.h+(1-1/atlas.h)*t)/atlas.rows;vertices[cursor++]=shade;};
        v(A,-1,tl);v(B,1,tr);v(C,-1,bl);v(D,1,br);
      }
      const shade=(normal,j)=>{const l=Math.hypot(...normal)||1,nx=(cs*normal[0]+sn*normal[2])/l,ny=normal[1]/l,nz=(-sn*normal[0]+cs*normal[2])/l;
        const diffuse=(-.58*nx-.24*ny+.73*nz);return Math.max(.015,Math.min(.42,(j===1?.25:j===2?.16:j<4?.20:.115)-diffuse*(j<4?.18:.10)));};
      // Without a graphics context, pair adjacent printed facets. All mountain
      // and valley scores occur at even indices; no hinge or glue point moves.
      const stride=gpu?1:2;
      for(let i=0;i<N;i+=stride){
        const k=(i+stride)%N,{faces,bed}=sectors[i];
        const [aFoot,aEdge]=seams[i],[bFoot,bEdge]=seams[k];
        for(let j=0;j<names.length;j++){
          const [top,bot]=edges(j),rt=radius[top],rb=radius[bot],A=ring[top][i],B=ring[top][k],C=ring[bot][i],D=ring[bot][k];
          const u=rt>=rb?times(minus(B,A),1/(unit*rt)):times(minus(D,C),1/(unit*rb));
          const T=mix(A,B,.5),v=times(minus(mix(C,D,.5),T),1/cellH),n=times(cross(u,v),j<4?-1:1);
          // A faint face-to-face change in the print hints at the large scores
          // even when the collar is fully extended and the gussets are tucked in.
          const witness=(i%4<2?0:1)*(j===6?.031:j===0||j===3?.014:0);
          const ink=shade(n,j)+witness,tile=tileFor(j,i);
          if(gpu){if(j===0){const ea=mix(A,C,aEdge),eb=mix(B,D,bEdge);quad(A,B,ea,eb,tile,ink,rt,rb,0,0,aEdge,bEdge);
              quad(ea,eb,mix(A,C,aFoot),mix(B,D,bFoot),12,ink,rt,rb,aEdge,bEdge,aFoot,bFoot);}
            else quad(A,B,C,D,tile,ink,rt,rb);
          }else{const face=faces[j],tx=matrix(u,v,T.map((x,k)=>x-u[k]*unit/2));face.style.transform=tx;tint(face,ink);
            if(j===1||j===2)face.style.clipPath=cut(rt,rb);else proof.push({el:face,p:T,n}); // exposed returns show unprinted stock on both sides
            if(j===0){face.style.clipPath=cut(rt,rb,0,0,aEdge,bEdge);bed.style.transform=tx;bed.style.clipPath=cut(rt,rb,aEdge,bEdge,aFoot,bFoot);tint(bed,ink);proof.push({el:bed,p:T,n});}}
        }
      }
      const seat=([r,a,b,t])=>{const u=mix(pts[a],pts[b],t);return [u[0]*R*r,rimY+u[1]*R*r,deckZ+u[2]*R*r];};
      const triangleOrWall=(el,A,B,C,D,tile,ink,isTop)=>{
        if(gpu){quad(A,B,C,D,tile,ink);return;}
        const u=times(minus(B,A),1/unit),v=times(minus(C,A),1/cellH);
        el.style.transform=matrix(u,v,A);tint(el,ink);let n=cross(u,v);if(isTop&&n[2]<0||!isTop)n=times(n,-1);proof.push({el,p:A,n});
      };
      // Three scored roof hoods, not extruded blocks. Each touches the deck
      // along its tuck. Only a thin cut edge shows on the free lip; the ridge
      // and the two sloping printed planes flatten with their parent collar.
      const hood=[.6,1.2,3.4,7.5,11.0,8.0,4.1,1.0];
      for(const petal of petals){const floor=petal.outline.map(seat),top=floor.map(([x,y,z],j)=>[x,y,z+hood[j]*open]);
        const underside=top.map(([x,y,z],j)=>[x,y,Math.max(floor[j][2]+.1*open,z-1.65*open)]);
        petal.walls.forEach((el,j)=>{const k=(j+1)%top.length;triangleOrWall(el,top[j],top[k],underside[j],underside[k],7,.09,false);});
        petal.tops.forEach((el,j)=>{const A=top[j+1],B=top[j+2],C=top[0],normal=cross(minus(B,A),minus(C,A));
          const ink=.025+shade(normal[2]<0?times(normal,-1):normal,6)*.73+(j>=3?.045:0);
          triangleOrWall(el,A,B,C,C,15,ink,true);});
      }
      const strip=(el,A,B,w,tile,along=[0,1,0])=>{const width=times(along,w),origin=A.map((x,i)=>x-width[i]/2);
        if(gpu){const at=(P,f)=>P.map((x,i)=>x+f*width[i]);quad(origin,at(A,.5),at(B,-.5),at(B,.5),tile,.10);}
        else el.style.transform=matrix(times(width,1/unit),times(minus(B,A),1/cellH),origin);};
      const local=v=>[cs*v[0]-sn*v[2],v[1],sn*v[0]+cs*v[2]];
      for(let j=0;j<2;j++){
        const side=j?1:-1,lane=side*19,[xf,zf]=page(SHOE,side),[xt,zt]=page(SHOE+18,side);
        let foot=[xf,lane,zf+.65],tab=[xt,lane,zt+.65],along=[0,1,0];
        if(anchor&&j){const {point,U,V,N}=anchor;along=local(V);
          foot=local(point.map((v,i)=>v+V[i]*lane+N[i]*.65));const tangent=local(U);tab=foot.map((v,i)=>v+tangent[i]*18);}
        // Pick the glue point on the underside of the roof at the same gutter
        // coordinate as the foot, so the knuckle can store slack along the spine.
        const r=.33*R,target=(foot[1]-rimY)/r;let k=0;
        while(k<HALF-1&&pts[k+1][1]<target)k++;
        const mat=mix(pts[k],pts[k+1],sat((target-pts[k][1])/(pts[k+1][1]-pts[k][1]||1)));
        const tip=[side*mat[0]*r,foot[1],deckZ+mat[2]*r-2.4*open];
        if(!gpu){strips[j][1].hidden=gap>.93;strips[j][3].hidden=gap>.93;}
        const dx=tip[0]-foot[0],dz=tip[2]-foot[2],len=Math.hypot(dx,dz)||1;
        const run=(len*len+heelLength**2-armLength**2)/(2*len);
        const elbow=mix(foot,tip,run/len),bend=Math.sqrt(Math.max(0,heelLength**2-run*run));
        // A straight chord from the moving tab to the rim would cut across
        // the curved gutter at landing. Fold the knuckle onto the pastedown,
        // keeping the short heel and long arm at their cut lengths.
        const nx=-dz/len,nz=dx/len,closing=sat((.28-gap)/.22);
        const drop=Math.max(0,c*elbow[0]+s*elbow[2]-.70),towardCase=-(c*nx+s*nz);
        const tuckIn=j&&anchor&&towardCase>.01?Math.min(bend,.98*drop/towardCase)*closing*closing*(3-2*closing):0;
        elbow[0]+=nx*tuckIn;elbow[2]+=nz*tuckIn;elbow[1]+=side*Math.sqrt(Math.max(0,bend*bend-tuckIn*tuckIn));
        strip(strips[j][0],foot,elbow,17,13);strip(strips[j][1],elbow,tip,17,14);
        strip(strips[j][2],foot,tab,22,13,along);strip(strips[j][3],tip,[0,rimY,deckZ-.65*open],13,14);
      }
      if(gpu)mesh.overlay(vertices,sides);else cull();
    }
    return {camera,hide,binding(open,growth,first,gpu=false){if(!first||open<=0){hide();return;}draw(open,rest*(1-open),growth,false,null,gpu);},
      sheet(crease,anchor){const gap=1-sat(crease);draw(gap,-rest*(1-gap),gap*gap,true,anchor);return castAt;}};
  }

  // Original architect's-notebook prints. The elevational drawing and plan
  // use the same height, foot and score count as the moving paper shell.
  function plate(right){
    const x=right?-450:0,diam=164,h=diam*H/(2*R),foot=diam*FOOT,half=diam/2;
    const edge=(t,side)=>half+side*half*between(1,FOOT,t);
    const courses=Array.from({length:17},(_,j)=>{const t=(j+1)/19;return `<path d="M${edge(t,-1)} ${t*h}h${diam*between(1,FOOT,t)}"/>`;}).join('');
    const elev=`<g transform="translate(44 115)"><text class="sect">A—A　立面</text><text class="micro" y="17">ELEVATION  /  01</text><g transform="translate(16 83)" fill="none" stroke="#726f69"><path d="M0 0H${diam}L${edge(1,1)} ${h}H${edge(1,-1)}Z" fill="#dad6cb"/><g stroke-width=".55" opacity=".7">${courses}</g><path d="M19 28h126m-121 7h115" stroke="#70554c" stroke-dasharray="1.6 3.9" stroke-width="2"/><path d="M${edge(1,-1)} ${h+2}h${foot}" stroke-width="2.6"/><path d="M-10 ${h+4}h184" stroke="#8e978c"/><g stroke="#a3705c" stroke-width=".8"><path d="M0 -17h164m-164-4v8m164-8v8M-12 0v${h}m-4 -${h}h8m-8 ${h}h8"/></g><text class="dim" x="82" y="-23" text-anchor="middle">口径约 80 米</text><text class="dim" transform="translate(-20 43) rotate(-90)" text-anchor="middle">高约 40 米</text></g><text class="dim" x="98" y="211" text-anchor="middle">敞口　／　收足</text></g>`;
    const plan=`<g transform="translate(227 115)"><text class="sect">B—B　俯视</text><text class="micro" y="17">FOLD PLAN  /  02</text><g transform="translate(84 133)" fill="none" stroke="#6f807d"><circle r="67" stroke-width="1.4"/><circle r="64.5"/><circle r="${67*FOOT}" stroke-dasharray="3 3"/>${[0,120,240].map(a=>`<path d="M-3-6L-22-19Q-12-48 24-29Q20-17-3-6Z" transform="rotate(${a})" stroke-width=".75"/>`).join('')}<path d="M-81 0H81M0-79V79" stroke-dasharray="7 3 1 3" opacity=".64"/>${Array.from({length:N},(_,i)=>`<path d="M0-62v-5" transform="rotate(${i*360/N})"/>`).join('')}</g><text class="dim" x="84" y="237" text-anchor="middle">纸模折线　／　碗口</text></g>`;
    return `<defs><pattern id="rule" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 24V0h24" fill="none" stroke="#77918b" stroke-opacity=".13" stroke-width=".65"/></pattern></defs><rect width="450" height="600" fill="#f0e7d0"/><rect x="16" y="54" width="418" height="349" fill="url(#rule)"/><g transform="translate(${x} 0)" fill="none" stroke="#95a59a"><ellipse cx="450" cy="291" rx="176" ry="146" opacity=".58"/><ellipse cx="450" cy="291" rx="182" ry="152" opacity=".42"/><ellipse cx="450" cy="291" rx="115" ry="94" opacity=".65" stroke-dasharray="4 5"/><path d="M245 291h410M450 116v301" stroke-dasharray="9 4 2 4" opacity=".64"/></g><style>.sect{font:700 17px SimSun,serif;letter-spacing:2px;fill:#43636b}.micro{font:9px Georgia,serif;letter-spacing:2px;fill:#617977}.dim{stroke:none;font:12px SimSun,serif;letter-spacing:1px;fill:#885f4e}</style>${right?plan:elev}`;
  }
  window.PorcelainBowl={mount,plate,atlas,shoe:SHOE};
})();
