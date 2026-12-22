/* A hand-operated parallelogram: each vane connects the fixed-pitch hinges on
   the front frame to a common sliding liner. No fragment changes its width. */
(() => {
  'use strict';
  const stock=window.PorcelainDragonPrint;if(!stock)return;
  const {W,H,X,Y,N,S,IW,IH,LEFT,FOOT,TURN,TAB_TIP,GRIP_W,TIP_TO_GRIP,TAB_H,PULL_Y}=stock, stop=.999, travel=2*S*stop, D=Math.PI/180;
  const clamp=n=>Math.max(0,Math.min(1,n));
  function node(tag,cls,parent,text){const n=document.createElement(tag);n.className=cls;if(text)n.textContent=text;parent.append(n);return n;}
  // Each side bracket is cut from one scored sheet. O is the nose; its two
  // long edges are glued along the page and the reverse of the easel.
  // The shared diagonal goes through (90,50) on BOTH triangular panels.
  const gussetScale=1.29, gusset={run:118*gussetScale,along:90*gussetScale,across:50*gussetScale};
  function basis(ux,uy,uz,vx,vy,vz,x,y,z){
    const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
    return `matrix3d(${[ux,uy,uz,0,vx,vy,vz,0,nx,ny,nz,0,x,y,z,1].map(n=>+n.toFixed(6)).join(',')})`;
  }
  function brace(root,easel,x,inward,surface){
    const {run,along,across}=gusset, nose=-1.25, out=-inward, flange=14;
    const part=(cls,host=root)=>{const n=node('i',cls,host);n.setAttribute('aria-hidden','true');return n;};
    const bottom=part('louver-gusset gusset-page'),top=part('louver-gusset gusset-board');
    for(const n of [bottom,top]){n.style.width=run+'px';n.style.height=across+'px';}
    // A turned-down paper hem bridges the small clearance over the binding
    // arch. Its return is glued to the actual curved leaf, not the mounting plane.
    const stations=[0,run/3,2*run/3,run],depths=stations.map(u=>nose-surface(x,-u));
    const hem=part('louver-shoe-hem');hem.style.width=run+'px';hem.style.height=Math.max(1,...depths)+'px';
    hem.style.clipPath=`polygon(0 0,100% 0,${stations.map((u,i)=>`${u}px ${Math.max(0,depths[i])}px`).reverse().join(',')})`;
    hem.style.transform=basis(0,-1,0,0,0,-1,x,0,nose);
    for(let i=0;i<stations.length-1;i++){
      const u=stations[i],next=stations[i+1],mid=-(u+next)/2,sole=part('louver-glue-sole');
      sole.style.width=(next-u+(i===2?0:.15))+'px';sole.style.height=flange+'px';
      if(i===0)sole.classList.add('sole-nose');if(i===2)sole.classList.add('sole-heel');
      sole.style.transform=basis(0,-1,(depths[i]-depths[i+1])/(next-u),out,0,(surface(x+out*flange,mid)-surface(x,mid))/flange,x,-u,nose-depths[i]);
    }
    const ear=part('louver-glue-ear',easel);ear.style.left=(inward>0?x-flange:x)+'px';ear.style.width=flange+'px';ear.style.height=run+'px';
    return (a,fraction)=>{
      const c=Math.cos(a),s=Math.sin(a),up=along/across*Math.tan(a/2),side=inward*Math.sqrt(Math.max(0,1-up*up));
      bottom.style.transform=basis(0,-1,0,side,0,up,x,0,nose);
      // A half-stock allowance near closure stacks the two papers instead of z-fighting.
      top.style.transform=basis(0,-c,s,side,-up*s,-up*c,x,0,nose+.55*(1-fraction));
    };
  }
  function mount(panel,paper){
    const root=node('div','louver-mount',panel),style=root.style;
    const vars={w:W,h:H,x:X,y:Y,s:S,iw:IW,ih:IH,tip:TAB_TIP,grip:GRIP_W,catch:TIP_TO_GRIP,tongue:TAB_H,port:PULL_Y};for(const [k,v] of Object.entries(vars))style.setProperty('--lv-'+k,v+'px');
    style.setProperty('--lv-edging',stock.edging());style.left=LEFT+'px';style.top=FOOT+'px';
    // The wider liner reaches over the binding arch. Support it on the
    // highest strip it spans: its inboard endpoint alone is below the crest.
    const yaw=TURN*D, c=Math.cos(yaw), s=Math.sin(yaw);
    const pageX=(x,y)=>LEFT+W/2+(x-W/2)*c-y*s;
    const corners=[pageX(-S,0),pageX(W,0),pageX(-S,-H),pageX(W,-H)];
    const lo=Math.min(...corners), hi=Math.max(...corners);
    const crest=[lo,...paper.steps.filter(x=>x>lo&&x<hi),hi].reduce((a,b)=>paper.height(b)>paper.height(a)?b:a);
    const grade=(paper.height(crest)-paper.height(hi))/Math.max(1,hi-crest), z=paper.height(crest)+2.3+(crest-LEFT)*grade;
    style.transform=`translateZ(${z}px) rotateY(${Math.atan(grade)/D}deg) translateX(${W/2}px) rotateZ(${TURN}deg) translateX(${-W/2}px)`;
    node('i','louver-ground-shadow',root).ariaHidden='true';
    const easel=node('div','louver-easel',root),bed=node('div','louver-bed',easel);
    const phi=Math.atan(grade),cp=Math.cos(phi),sp=Math.sin(phi);
    // Same piecewise-planar paper surface used by the printed strips.
    function surface(x,y){const xx=pageX(x,y)-LEFT;let local=0;
      for(let i=0;i<4;i++){const px=LEFT+xx*cp+local*sp,j=paper.steps.findIndex(d=>d>=px);
        const l=paper.steps[Math.max(0,j-1)],r=paper.steps[j],h=j>0?paper.height(l)+(paper.height(r)-paper.height(l))*(px-l)/(r-l):paper.height(px);
        local=(h+.85-z+xx*sp)/cp;}return local;}
    const braces=[brace(root,easel,22,1,surface),brace(root,easel,W-16,-1,surface)];
    bed.ariaHidden='true';const liner=node('div','louver-liner',easel);liner.ariaHidden='true';node('i','louver-penumbra',liner);
    const rack=node('div','louver-rack',easel);rack.id='history-louver-window';rack.setAttribute('role','img');rack.setAttribute('aria-label','双面龙纹纸窗：白地蓝龙与海水白龙的教学小样');
    const [blue,white]=stock.prints(), blades=[];
    for(let i=0;i<=N;i++){
      const blade=node('i','louver-vane',rack);blade.ariaHidden='true';blade.style.left=(X+i*S)+'px';blades.push(blade);
      // At the blue end vane i reaches LEFT into slot i-1. At the white end
      // it reaches RIGHT into slot i. Reverse the paper, not the finished print.
      for(const [cls,src,slot] of [['recto',white,i],['verso',blue,i-1]]){
        const side=node('i','louver-surface '+cls,blade);
        if(slot>=0&&slot<N){side.style.backgroundImage=src;side.style.backgroundPosition=`${-slot*S}px 0`;}
      }
      node('i','louver-cut',blade);
    }
    const top=node('div','louver-rail rail-top',rack);node('b','',top,'观 龙 笺');node('small','',top,'青花印样 · 肆');
    node('div','louver-rail rail-left',rack);node('div','louver-rail rail-right',rack);
    const foot=node('div','louver-rail rail-bottom',rack);node('b','',foot,'云中青龙');node('i','',foot,'／');node('b','',foot,'海水白龙');
    const cue=node('span','louver-pull-cue',foot);cue.ariaHidden='true';cue.dataset.paperControl='';
    const cueWords=node('b','',cue), cueArrow=node('span','louver-cue-arrow',cue,'→');
    node('i','louver-drawbar',easel).ariaHidden='true';
    const tab=node('button','louver-tab',easel);tab.type='button';tab.dataset.paperControl='';tab.setAttribute('role','slider');
    tab.setAttribute('aria-label','推拉纸签，切换龙纹');tab.setAttribute('aria-controls',rack.id);tab.setAttribute('aria-orientation','horizontal');tab.setAttribute('aria-valuemin','0');tab.setAttribute('aria-valuemax','100');
    tab.title='沿窗框的长边推拉纸签，松手停住；轻点可换到另一面';
    const tongue=node('span','louver-tongue',tab);tongue.ariaHidden='true';const tipArrow=node('i','',tongue,'→');
    const help=node('span','',easel,'顺着朱红纸签向右拉看海水白龙，沿原路推回看云中青龙。方向键微调，Home、End 到两端；也可轻点纸签。');help.hidden=true;help.id='history-louver-help';tab.setAttribute('aria-describedby',help.id);
    // Sample the actual projected travel, after zoom, perspective and orbit.
    // The points are never read during a pointer move.
    const probes=[-travel/2,travel/2].map(x=>{const p=node('i','louver-probe',easel);p.style.transform=`translate3d(${x}px,0,3px)`;return p;});
    const motion=matchMedia('(prefers-reduced-motion:reduce)');let value=0,openness=1,last=-1,hand=null,frame=0,anim=0,suppressed=false,lastPct=-1;
    function describe(){const pct=Math.round(100*value);if(pct===lastPct)return;lastPct=pct;const back=value>=.5,dir=back?'in':'out';if(cue.dataset.dir!==dir){cue.dataset.dir=dir;cueWords.textContent=stock.cueText(back);cueArrow.textContent=tipArrow.textContent=back?'←':'→';}tab.setAttribute('aria-valuenow',String(pct));tab.setAttribute('aria-valuetext',pct===0?'白地上的蓝龙':pct===100?'蓝色海水衬出的白龙':`纸叶翻转 ${pct}%`);}
    function paint(){frame=0;const p=openness*value;if(p===last)return;last=p;
      const c=(2*p-1)*stop,sn=Math.sqrt(1-c*c);
      style.setProperty('--lv-swing',(Math.acos(c)/D).toFixed(3)+'deg');style.setProperty('--lv-travel',(S*c).toFixed(3)+'px');
      style.setProperty('--lv-lift',(3.5+S*sn).toFixed(3)+'px');style.setProperty('--lv-shade',(.04+.25*sn).toFixed(3));
      // The extra end vane is inside the stile as it passes edge-on. Never
      // clip/flatten the rest of the hinges to crop that one strip.
      blades[0].hidden=c<0;blades[N].hidden=c>=0;root.dataset.face=p<.02?'blue':p>.98?'white':'turning';
    }
    function set(n,now=false){value=clamp(n);describe();if(now){cancelAnimationFrame(frame);paint();}else if(!frame)frame=requestAnimationFrame(paint);}
    function settle(n){cancelAnimationFrame(anim);anim=0;const start=value,ms=motion.matches?0:360*Math.abs(n-start);if(ms<25){set(n,true);return;}
      const at=performance.now();function step(t){const p=clamp((t-at)/ms);set(start+(n-start)*p*p*(3-2*p),true);anim=p<1?requestAnimationFrame(step):0;}anim=requestAnimationFrame(step);}
    function released(){if(!hand)return;const {id,owner}=hand;hand=null;root.removeAttribute('data-held');if(owner.hasPointerCapture(id))owner.releasePointerCapture(id);}
    function freeze(){cancelAnimationFrame(anim);anim=0;if(hand){suppressed=true;released();}if(frame){cancelAnimationFrame(frame);paint();}}
    function fold(a){a=clamp(a);if(a===openness&&root.hasAttribute('data-mounted'))return;if(a<1)freeze();openness=a;root.setAttribute('data-mounted','');
      const angle=55*D*a;for(const bend of braces)bend(angle,a);
      style.setProperty('--lv-stand',(-angle/D).toFixed(3)+'deg');style.setProperty('--lv-contact',(.12+.20*a).toFixed(3));
      tab.disabled=a<.999;paint();
    }
    function allowed(){return !tab.disabled&&panel.isConnected&&!panel.closest('[inert]')&&document.documentElement.dataset.binding==='open';}
    // The printed rail caption extends the same slider hit target, not a second focus stop.
    for(const owner of [tab,cue]){owner.addEventListener('pointerdown',e=>{if(!allowed()||!e.isPrimary||e.button!==0||hand)return;
      const [a,b]=probes.map(p=>p.getBoundingClientRect());const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);if(len<1)return;
      cancelAnimationFrame(anim);anim=0;suppressed=false;hand={owner,id:e.pointerId,x:e.clientX,y:e.clientY,ux:dx/len,uy:dy/len,len:Math.max(len,e.pointerType==='touch'?30:12),moved:false};
      root.dataset.held='';root.dataset.tried='';owner.setPointerCapture(e.pointerId);e.stopPropagation();});
    function track(e){if(!hand||hand.id!==e.pointerId)return;const delta=(e.clientX-hand.x)*hand.ux+(e.clientY-hand.y)*hand.uy;
      if(!hand.moved&&Math.abs(delta)<3)return;hand.moved=true;hand.x=e.clientX;hand.y=e.clientY;set(value+delta/hand.len);}
    owner.addEventListener('pointermove',track);
    owner.addEventListener('pointerup',e=>{if(!hand||hand.id!==e.pointerId)return;track(e);suppressed=hand.moved;set(value,true);released();});
    for(const ev of ['pointercancel','lostpointercapture'])owner.addEventListener(ev,e=>{if(hand?.id===e.pointerId)freeze();});
    owner.addEventListener('click',e=>{e.stopPropagation();if(allowed()&&(!suppressed||!e.detail))settle(value<.5?1:0);suppressed=false;});}
    window.addEventListener('blur',freeze);document.addEventListener('visibilitychange',()=>{if(document.hidden)freeze();});
    tab.addEventListener('keydown',e=>{if(!allowed()||e.altKey||e.ctrlKey||e.metaKey)return;
      const step=e.shiftKey?.25:.1, dest={ArrowLeft:value-step,ArrowDown:value-step,ArrowRight:value+step,ArrowUp:value+step,Home:0,End:1,' ':value<.5?1:0,Enter:value<.5?1:0};
      if(!Object.hasOwn(dest,e.key))return;root.dataset.tried='';e.preventDefault();e.stopPropagation();cancelAnimationFrame(anim);anim=0;
      if(e.key===' '||e.key==='Enter'){if(!e.repeat)settle(dest[e.key]);}else set(dest[e.key],true);});
    describe();fold(1);return {fold};
  }
  window.PorcelainLouver={mount};
})();
