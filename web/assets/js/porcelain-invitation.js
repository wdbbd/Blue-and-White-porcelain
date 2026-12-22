/* One centenary theatre. The photograph and medal drive the same ribbon;
   the letter can still be removed independently from its gusseted pocket. */
(() => {
  'use strict';
  const art=window.PorcelainGalleryPrint, dialog=document.getElementById('gallery-invitation');
  if(!art||!window.PorcelainGalleryPacket||!window.PorcelainGallerySleeve||!dialog||typeof dialog.showModal!=='function')return;
  const sheet=dialog.querySelector('.invitation-sheet'), title=dialog.querySelector('h2'),
    closeKey=dialog.querySelector('.invitation-close'), entry=dialog.querySelector('.invitation-entry');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)'), clamp=v=>Math.min(1,Math.max(0,v));
  const smooth=t=>t*t*(3-2*t), D=Math.PI/180;
  function el(tag,cls,host,text){const n=document.createElement(tag);n.className=cls;if(text)n.textContent=text;host.append(n);return n;}
  function button(cls,host,label){const b=el('button',cls,host);b.type='button';b.dataset.paperControl='';b.setAttribute('aria-label',label);return b;}
  function print(parent,name,extra=''){const n=el('i','gallery-print '+extra,parent);n.setAttribute('aria-hidden','true');n.style.backgroundImage=art.texture(name);return n;}
  // The letter keeps its margin guide; the scenery gesture is printed on the left leaf.
  let marginGuide,detailGuide;
  function guides(){if(!marginGuide){const caption=document.querySelector('.stage-caption');marginGuide=el('p','gallery-guide',caption);
      const desk=matchMedia('(min-width:900px) and (min-height:621px)');
      const dock=()=>{if(desk.matches)document.querySelector('.site-header .brand').after(marginGuide);else caption.querySelector('.margin-copy').after(marginGuide);};
      dock();desk.addEventListener('change',dock);el('span','gallery-open-cue',marginGuide,'右页来信  ·  轻点信封');
      detailGuide=el('p','gallery-detail-guide',document.querySelector('.paper-theatre'),'向右抽出信纸　·　点空白处返回');}
    return marginGuide;}
  function tween(){let frame=0;const stop=()=>{cancelAnimationFrame(frame);frame=0;};return {stop,go(from,to,ms,set,done){stop();if(ms<=0||reduced.matches||Math.abs(to-from)<.001){set(to);done?.();return;}const at=performance.now();const run=now=>{const p=clamp((now-at)/ms);set(from+(to-from)*smooth(p));if(p<1)frame=requestAnimationFrame(run);else{frame=0;done?.();}};frame=requestAnimationFrame(run);}};}
  let reader=null,flight=[],ghost=null,closing=false,leaveDetail=null;
  function cancelFlight(){for(const a of flight){a.onfinish=null;a.cancel();}flight=[];ghost?.remove();ghost=null;}
  // The slip lands as a third-height packet. Its upper and lower panels then
  // swing on two real creases; the readable article is never squashed or split.
  function unfoldAt(r,reverse,done){cancelFlight();const b=sheet.getBoundingClientRect();
    if(!r?.width||!b.width||reduced.matches||!sheet.animate){done();return;}
    const g=ghost=el('div','invitation-flight',dialog);g.setAttribute('aria-hidden','true');g.inert=true;
    Object.assign(g.style,{left:b.x+'px',top:b.y+'px',width:b.width+'px',height:b.height+'px'});
    const middle=el('i','flight-middle',g),upper=el('i','flight-wing upper',g),lower=el('i','flight-wing lower',g);
    // Every inner panel carries its own third of the actual letter. When the
    // last crease flattens, the printed lines exactly meet the live text.
    const scroll=sheet.querySelector('.invitation-scroll').scrollTop;
    for(const [part,index] of [[upper,0],[middle,1],[lower,2]]){
      const face=el('div','flight-face',part),copy=sheet.cloneNode(true);copy.classList.add('invitation-imprint');
      for(const n of copy.querySelectorAll('[id],[autofocus]')){n.removeAttribute('id');n.removeAttribute('autofocus');}
      for(const n of copy.querySelectorAll('[href],[tabindex],button')){n.removeAttribute('href');n.tabIndex=-1;}
      Object.assign(copy.style,{width:b.width+'px',height:b.height+'px',top:-index*b.height/3+'px'});face.append(copy);copy.querySelector('.invitation-scroll').scrollTop=scroll;
      if(index!==1)el('span','flight-back',part,index===0?'青 花 有 章　 /　 策 展 室':'山 河 入 瓷　 ·　 折 笺');
    }
    const from=`translate(${r.x+r.width/2-b.x-b.width/2}px,${r.y+r.height/2-b.y-b.height/2}px) scale(${r.width/b.width},${r.height/(b.height/3)})`;
    function animate(n,frames){const a=n.animate(frames,{duration:reverse?530:950,direction:reverse?'reverse':'normal',fill:'both',easing:'linear'});flight.push(a);return a;}
    animate(g,[{transform:from,opacity:1,easing:'cubic-bezier(.23,.68,.30,1)'},{transform:'none',opacity:1,offset:.55},{transform:'none',opacity:1,offset:.95},{transform:'none',opacity:0}]);
    for(const [wing,angle,begin,end] of [[upper,-179.6,.28,.81],[lower,179.4,.45,.94]])animate(wing,[{transform:`rotateX(${angle}deg)`},{transform:`rotateX(${angle}deg)`,offset:begin,easing:'cubic-bezier(.38,.06,.28,.96)'},{transform:'rotateX(0deg)',offset:end},{transform:'rotateX(0deg)'}]);
    const reveal=animate(sheet,[{opacity:0},{opacity:0,offset:.94},{opacity:1}]);reveal.onfinish=()=>{cancelFlight();done();};
  }
  function present(host){if(dialog.open)return;reader=host;closing=false;const from=host.rect?.();dialog.showModal();dialog.querySelector('.invitation-scroll').scrollTop=0;title.focus({preventScroll:true});unfoldAt(from,false,()=>{});}
  function dismiss(animate=true,focus=true){if(!dialog.open||(closing&&animate))return;closing=true;const host=reader;
    const end=()=>{cancelFlight();if(dialog.open)dialog.close();reader=null;closing=false;host?.reset?.(!animate);if(focus&&host?.key.isConnected&&!host.key.closest('[inert]'))host.key.focus({preventScroll:true});};
    if(animate)unfoldAt(host?.rect?.(),true,end);else end();}
  closeKey.onclick=()=>dismiss();dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
  dialog.addEventListener('click',e=>{if(e.target===dialog)dismiss();});
  // Mobile browsers can consume the first tap after a touch pull, rotation or
  // scroll as a fling stop. Preserve native link/long-press behaviour; complete
  // only a short stationary tap on a reading control if no click arrived.
  let touchTap=null,lateTap=0;
  const clearTap=()=>{touchTap=null;clearTimeout(lateTap);};
  dialog.addEventListener('click',clearTap,true);dialog.addEventListener('pointercancel',clearTap);
  dialog.addEventListener('close',clearTap);
  dialog.addEventListener('pointerdown',e=>{clearTap();const target=e.target.closest('button,a')||(e.target===dialog?dialog:null);
    if(e.isPrimary&&e.pointerType==='touch'&&target)touchTap={target,id:e.pointerId,x:e.clientX,y:e.clientY,at:performance.now()};});
  dialog.addEventListener('pointerup',e=>{const t=touchTap;touchTap=null;if(!t||t.id!==e.pointerId||performance.now()-t.at>470||Math.hypot(t.x-e.clientX,t.y-e.clientY)>6)return;
    const hit=document.elementFromPoint(e.clientX,e.clientY);if(t.target===dialog?hit!==dialog:!t.target.contains(hit))return;
    const owner=reader;lateTap=setTimeout(()=>{if(dialog.open&&!closing&&reader===owner){if(t.target===dialog)dismiss();else t.target.click();}},380);});
  // Native dialog focus containment also isolates the reader from book shortcuts.
  // Clean up even when Back or a direct hash change bypasses the normal page turn.
  addEventListener('hashchange',()=>{if(location.hash!=='#centenary'){dismiss(false,false);leaveDetail?.(true);}});
  addEventListener('pagehide',()=>{dismiss(false,false);leaveDetail?.(true);});
  addEventListener('keydown',e=>{if(!dialog.open&&e.key==='Escape'&&leaveDetail){e.preventDefault();leaveDetail();}});
  addEventListener('resize',()=>{if(ghost){if(closing)dismiss(false);else cancelFlight();}});
  const flat=document.querySelector('#centenary .invitation-fallback'), portal=document.querySelector('#centenary .spread-portal');
  if(portal)entry.setAttribute('href',portal.getAttribute('href'));
  if(flat){flat.hidden=false;flat.onclick=()=>present({key:flat});}
  function foundation(panel,which,paper){const right=which==='env',g=right?art.env:art.box,root=el('div','gallery-mount gallery-'+which,panel);
    root.style.left=g.x+'px';root.style.top=g.y+'px';root.style.width=g.w+'px';root.style.height=g.h+'px';
    const distance=x=>right?x:paper.W-x,height=x=>paper.height(distance(x))*(right?paper.envelopeRelief:1),z0=height(g.x),z1=height(g.x+g.w),slope=(z1-z0)/g.w;
    // A scored mount bridging the gentle gutter arch; neither glued end sinks into a facet.
    const foot=right ? .55 : 2,lift=foot+Math.max(0,...paper.steps.map(d=>right?d:paper.W-d).filter(x=>x>g.x&&x<g.x+g.w).map(x=>height(x)-z0-(x-g.x)*slope));
    if(right){const spring=v=>`calc(${v} * var(--detail-relief,1))`;
      root.style.transform=`matrix3d(1,0,${spring(slope)},0,0,1,0,0,0,0,1,0,0,0,calc(${foot} + ${spring(z0+lift-foot)}),1)`;
    }else{
      // Seat the board on the same gutter chord, by a rigid rotation rather
      // than Z shear. Its cut and both side edges then stay square in 3-D.
      const roll=Math.atan(slope),dx=g.w*(1-Math.cos(roll))/2;
      root.style.transform=`translate3d(${dx}px,0,${z0+lift+dx*slope}px) rotateY(${-roll}rad)`;
    }
    root.setAttribute('role','group');return root;}
  function theatre(panel,paper){const root=foundation(panel,'box',paper);
    root.setAttribute('role','button');root.setAttribute('aria-description','按住江西大旅社的实景照片卡，向上拖动展开纸景，向下拖动合上。键盘可用上下方向键。');
    const bed=el('i','gallery-stage-bed',root);bed.ariaHidden='true';
    const cast=el('i','gallery-stage-shadow',root);cast.ariaHidden='true';
    const pack=window.PorcelainGalleryPacket;pack.dom(root,['bed']);root.style.setProperty('--card-gauge',pack.gauge+'px');
    const {heel,faceDepth}=art;root.style.setProperty('--heel-stock',2*heel+'px');
    const inkBoth=(part,stock)=>{const face=el('i','gallery-print gallery-outer',part);face.ariaHidden='true';
      art.coverPanel(face,stock==='heel'?0:stock==='return'?heel:2*heel);print(part,stock+'In','gallery-inner');};
    // The longer footprint is stored at the GLUED end as a two-score Z-fold.
    // The free end never folds away or swaps with another piece of scenery.
    const heelA=el('div','gallery-pleat heel-root',root),heelB=el('div','gallery-pleat heel-return',heelA);
    for(const [part,stock] of [[heelA,'heel'],[heelB,'return']]){part.style.height=heel+'px';inkBoth(part,stock);}
    const layers=[['sky',faceDepth,0,pack.lidZ,102,0],...pack.layers.slice().reverse().map(([name,y,h,z],i)=>[name,h,y,z,[94,92,89,85][i],[.09,.13,.18,.21][i]])].map(([name,h,offset,z,angle,lag])=>{
      const board=name==='sky',hinge=el('div',board?'gallery-hinge gallery-backboard':'gallery-hinge',board?heelB:root);
      hinge.style.top=board?'100%':offset+'px';hinge.style.height=h+'px';(board?heelA:hinge).style.setProperty('--edge',z+'px');
      if(board){inkBoth(hinge,'board');pack.rim(hinge);}
      else {for(const side of ['left','right'])el('i','gallery-cut-rail '+side,hinge);const cut=print(hinge,name,'gallery-cut');if(name==='arch'){
        // These two printed wings move with the existing Z-fold. Nothing is
        // mounted on the free edge or in the path of the letter.
        const {photo,group}=window.FolioArt;
        window.PorcelainFolio.stock(cut,0,0,362,139,photo('plumPearl',0,3,71,135)+group('translate(359 0) scale(-1 1)',photo('rust',0,23,78,116)),'gallery-courtyard');
      }if(name==='town'){const image=el('img','gallery-hotel',cut);image.alt='';image.draggable=false;image.width=250;image.height=160;image.src=art.hotel;}}
      return {hinge,board,offset,z,angle,lag};});
    // Each adjacent pair has a two-leaf folded tie on both sides. A fixed-length
    // paper arm folds inward at its knee instead of stretching like an elastic.
    const ties=layers.slice(1).map((_,i)=>[0,1].map(side=>({x:side?349:13,sign:side?-1:1,length:[39,27,28,32][i],
      arms:[0,1].map(j=>el('i','gallery-tie fold-'+j,root))})));
    function link(n,a,b,len){const u=b.map((v,k)=>(v-a[k])/len),d=Math.hypot(u[1],u[2])||1;
      n.style.height=len+'px';n.style.transform=`matrix3d(1,0,0,0,${u.join(',')},0,0,${-u[2]/d},${u[1]/d},0,${a[0]-4},${a[1]},${a[2]},1)`;}
    const anim=window.PorcelainFolio.tween(v=>{manual=v;paint();}),medal=panel.querySelector('.medal-key');
    let page=0,manual=0,goal=0,last=-1,held=false,halfAngle=3.2;
    function paint(){const t=clamp(manual*page);window.PorcelainSpreads.spreadRibbon(t,page,halfAngle);
      if(medal.disabled!==(page<.999))medal.disabled=page<.999;
      if(t!==last){last=t;const drive=102*t;const points=layers.map(({hinge,board,offset,z,angle,lag})=>{
        const progress=board?t:smooth(clamp((drive/102-lag)/(1-lag))),a=angle*progress;let reach=21;
        if(board){
          // Equal 25-unit strips at a+b and a-b. Their transverse offsets
          // cancel, so the board root travels along its centre line, not sideways.
          const b=87*progress;heelA.style.setProperty('--fold',(a+b).toFixed(4)+'deg');
          heelB.style.setProperty('--fold',(-2*b).toFixed(4)+'deg');hinge.style.setProperty('--fold',b.toFixed(4)+'deg');
          reach+=2*heel*Math.cos(b*D);
        }else hinge.style.setProperty('--fold',a.toFixed(4)+'deg');
        return [offset+reach*Math.cos(a*D),z+reach*Math.sin(a*D)];});
        ties.forEach((pair,i)=>{const [y,z]=points[i],[v,w]=points[i+1],dist=Math.hypot(v-y,w-z);for(const {x,sign,length,arms} of pair){
          const knee=[x+sign*Math.sqrt(Math.max(0,length*length-dist*dist/4)),(y+v)/2,(z+w)/2];link(arms[0],[x,y,z],knee,length);link(arms[1],knee,[x,v,w],length);}});
        root.style.setProperty('--gs-shade',(.07+.22*t).toFixed(3));root.dataset.pose=t<.002?'shut':t>.998?'open':'folding';}
      const raised=held?manual>.5:!!goal,expanded=String(raised);if(root.getAttribute('aria-expanded')!==expanded){medal.setAttribute('aria-expanded',expanded);panel.toggleAttribute('data-gallery-raised',raised);root.setAttribute('aria-label','山河入瓷，江西大旅社实景照片卡，'+art.dragLabel(raised));root.setAttribute('aria-expanded',expanded);}
      const disabled=page<.999;if(root.getAttribute('aria-disabled')!==String(disabled)){root.tabIndex=disabled?-1:0;root.setAttribute('aria-disabled',String(disabled));}}
    const valid=()=>page>=.999&&root.isConnected&&!root.closest('[inert]')&&!leaveDetail&&document.documentElement.dataset.binding==='open';
    function settle(to){held=false;delete root.dataset.held;goal=to?1:0;anim.run(manual,goal,110+370*Math.abs(goal-manual));}
    const gesture={begin(){if(!valid())return null;anim.stop();held=true;root.dataset.held='';return {start:manual,restore:goal,span:Math.max(54,Math.min(160,root.getBoundingClientRect().width*.53))};},
      scrub(v){if(held){manual=clamp(v);paint();}},finish(cancel,d){if(held)settle(cancel?d.restore:Math.abs(manual-d.start)>.24?manual>d.start:manual>=.5);}};
    root.addEventListener('keydown',e=>{if(!valid()||e.target!==root||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!['ArrowUp','ArrowDown','Enter',' '].includes(e.key))return;
      e.preventDefault();e.stopPropagation();if(!e.repeat)settle(e.key==='ArrowUp'?1:e.key==='ArrowDown'?0:!goal);});
    root.addEventListener('click',e=>{if(!e.detail&&valid())settle(!goal);}); // accessibility activation, not a pointer tap
    medal.onclick=()=>{if(valid()&&!held)settle(!goal);};
    medal.onkeydown=e=>{if(!valid()||held||!['ArrowUp','ArrowDown'].includes(e.key))return;
      e.preventDefault();e.stopPropagation();settle(e.key==='ArrowUp');};
    paint();return {gesture,fold(a,angle=3.2){halfAngle=angle;page=clamp(a);paint();},detach(){held=false;delete root.dataset.held;page=0;paint();},
      endVisit(){anim.stop();held=false;delete root.dataset.held;goal=manual=page=0;paint();}};}

  function envelope(panel,paper){const root=foundation(panel,'env',paper);root.setAttribute('aria-label','主题展馆的纸信封');
    const sleeve=el('div','gallery-sleeve',root),{letter:slip,hinge}=window.PorcelainGallerySleeve.build(sleeve);
    const key=button('gallery-envelope-key',sleeve,'打开主题展馆信封');key.setAttribute('aria-haspopup','dialog');key.setAttribute('aria-controls',dialog.id);
    guides();
    const marks=[0,206].map(x=>{const n=el('i','gallery-pull-probe',sleeve);n.style.left=x+'px';return n;});
    const cam=tween(),flapAnim=tween(),drawAnim=tween();let page=1,zoom=0,lid=0,peek=0,pull=0,state='sealed',hand=null,swallow=false,arrival=0;
    function look(){if(leaveDetail===exit)window.inkStage?.paperFocus(zoom,clamp((pull-.44)/.56));}
    function paint(){root.dataset.state=state;// The rigid return must already lie below the slit before any paper crosses it.
      hinge(lid*page);
      root.style.setProperty('--note-x',`${(88*peek+206*pull).toFixed(2)}px`);
      root.style.setProperty('--key-extra',`${(peek*65).toFixed(2)}px`);
      const label=state==='sealed'?'打开主题展馆信封':state==='open'?'向右抽出邀请函，也可以轻点展开':'主题展馆信封';
      if(key.getAttribute('aria-label')!==label)key.setAttribute('aria-label',label);key.setAttribute('aria-expanded',String(lid>.65));key.disabled=page<.999||state==='reading';look();}
    function drop(){if(!hand)return;const id=hand.id;hand=null;if(key.hasPointerCapture(id))key.releasePointerCapture(id);delete root.dataset.held;}
    function stop(){cancelAnimationFrame(arrival);arrival=0;cam.stop();flapAnim.stop();drawAnim.stop();drop();swallow=false;}
    function exit(instant=false){
      if(!instant&&state==='returning')return;
      stop();
      function seal(){zoom=lid=peek=pull=0;state='sealed';paint();if(leaveDetail===exit)leaveDetail=null;}
      if(instant||leaveDetail!==exit)return seal();
      state='returning';paint();
      // Follow the packet home, including the part that was offered for grasping.
      // This also works on Escape during approach, opening, or a partial pull.
      const distance=88*peek+206*pull;
      drawAnim.go(distance,0,170+distance*.86,x=>{
        peek=clamp(x/88);pull=clamp((x-88)/206);paint();
      },()=>flapAnim.go(lid,0,320*lid,t=>{lid=t;paint();},()=>
        cam.go(zoom,0,320*zoom,t=>{zoom=t;paint();},seal)));
    }
    const host={key,rect:()=>slip.getBoundingClientRect(),reset:exit};
    function valid(){return page>=.999&&root.isConnected&&!root.closest('[inert]')&&document.documentElement.dataset.binding==='open';}
    function unseal(){if(!valid()||state!=='sealed')return;leaveDetail=exit;state='approach';paint();
      cam.go(zoom,1,505,t=>{zoom=t;paint();},()=>{if(!valid()){exit(true);return;}state='opening';paint();
        flapAnim.go(0,1,340,t=>{lid=t;paint();},()=>drawAnim.go(0,1,175,t=>{peek=t;paint();},()=>{state='open';paint();}));});}
    function extract(){if(!valid()||state!=='open')return;state='extracting';paint();drawAnim.go(pull,1,Math.max(135,440*(1-pull)),t=>{pull=t;paint();},()=>{
      arrival=requestAnimationFrame(()=>{arrival=0;if(!valid()||state!=='extracting'){exit(true);return;}state='reading';paint();present(host);});});}
    function retract(){drawAnim.go(pull,0,215,t=>{pull=t;paint();});}
    key.addEventListener('pointerdown',e=>{if(!valid()||state!=='open'||hand||!e.isPrimary||e.button!==0)return;
      const [a,b]=marks.map(i=>i.getBoundingClientRect()),dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);if(len<1)return;
      drawAnim.stop();swallow=false;hand={id:e.pointerId,x:e.clientX,y:e.clientY,dx:dx/len,dy:dy/len,len,start:pull,moved:false,
        commit:Math.max(.13,Math.min(.43,(innerWidth-e.clientX-5)*.67/len))};key.setPointerCapture(e.pointerId);e.stopPropagation();});
    function follow(e){if(hand?.id!==e.pointerId)return;const dx=e.clientX-hand.x,dy=e.clientY-hand.y;
      if(Math.hypot(dx,dy)>4)hand.moved=true;if(!hand.moved)return;root.dataset.held='';pull=clamp(hand.start+(dx*hand.dx+dy*hand.dy)/hand.len);paint();}
    key.addEventListener('pointermove',follow);key.addEventListener('pointerup',e=>{if(hand?.id!==e.pointerId)return;follow(e);const {moved,commit}=hand;drop();if(moved){swallow=true;if(pull>=commit)extract();else retract();}});
    for(const event of ['pointercancel','lostpointercapture'])key.addEventListener(event,e=>{if(hand?.id===e.pointerId){swallow=true;drop();retract();}});
    key.addEventListener('click',e=>{e.stopPropagation();if(swallow&&e.detail){swallow=false;return;}swallow=false;if(state==='sealed')unseal();else if(state==='open')extract();});
    key.addEventListener('keydown',e=>{if(e.key==='ArrowRight'&&state==='open'&&!e.repeat){e.preventDefault();extract();}});
    paint();return {fold(a){
      const wasDisabled=page<.999;page=clamp(a);
      if(page<.999&&leaveDetail===exit){if(reader===host)dismiss(false,false);exit(true);}
      // A sealed flap stays on the page. Only its input state can change.
      else if(state==='sealed'&&wasDisabled===(page<.999))return;
      paint();
    },
      detach(){if(reader===host)dismiss(false,false);page=0;exit(true);}};}
  window.PorcelainInvitation={mount:(panel,side,paper)=>{window.PorcelainSpreads.timeline(panel,side);return side?envelope(panel,paper):theatre(panel,paper);},leaveFocus:()=>leaveDetail?.()};
})();
