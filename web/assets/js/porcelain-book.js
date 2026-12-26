(() => {
  'use strict';
  const book = document.getElementById('book');
  const deck = document.getElementById('book-deck');
  const layer = document.getElementById('turn-layer');
  const spreads = [...deck.querySelectorAll('.spread')];
  const jumps = [...document.querySelectorAll('.chapter-numbers [data-turn]')];
  const prev = document.getElementById('prev-page');
  const next = document.getElementById('next-page');
  const label = document.getElementById('chapter-label');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 760px)');

  let index = 0;
  let busy = false;
  let pending = null;
  let pointer = null;
  const number = value => String(value).padStart(2, '0');
  const hashIndex = () => spreads.findIndex(spread => `#${spread.id}` === location.hash);
  const valid = value => Number.isInteger(value) && value >= 0 && value < spreads.length;

  function render(to, animateArt) {
    spreads.forEach((spread, item) => {
      spread.classList.toggle('shown', item === to);
      spread.classList.remove('rising');
      spread.inert = item !== to;
    });
    if (animateArt && !reduced.matches) spreads[to].classList.add('rising');
    jumps.forEach((jump, item) => item === to ? jump.setAttribute('aria-current', 'page') : jump.removeAttribute('aria-current'));
    prev.disabled = to === 0;
    next.disabled = to === spreads.length - 1;
    label.textContent = to === 0 ? '卷首 · 立体书目录' : `${number(to)} / ${number(spreads.length-1)} · ${spreads[to].dataset.title}`;
  }

  // Project a cylindrical paper curl into the page plane. Only the turning leaf is
  // clipped; chapter links and selectable text remain ordinary HTML when at rest.
  const grips = [...book.querySelectorAll('.edge-grip')];
  const limit = (x,lo=0,hi=1) => Math.min(hi, Math.max(lo,x));
  const ease = t => t*t*(3-2*t);
  let motion=null, frame=0, suppressUntil=0;
  function fragment(node, family) {
    const el = node.cloneNode(true);
    el.removeAttribute('id');
    el.querySelectorAll('[id]').forEach(item=>item.removeAttribute('id'));
    el.classList.remove('rising','shown'); el.classList.add(family); el.inert=true;
    return el;
  }
  function create(name,parent) {const el=document.createElement('div');el.className=name;parent.append(el);return el;}
  function clip(poly, fn) {
    const result=[];
    for(let i=0;i<poly.length;i++) {
      const a=poly[i], b=poly[(i+1)%poly.length], va=fn(a), vb=fn(b);
      if(va>=0)result.push(a);
      if((va>=0)!==(vb>=0)){const f=va/(va-vb);result.push([a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1])]);}
    }
    return result;
  }
  function refreshGrips(){grips.forEach((g,i)=>{g.hidden=i===0 ? index===0 : index===spreads.length-1;});}
  function begin(to,options={},initial=0) {
    if(window.inkStage){motion={from:index,to,options,focus:spreads[index].contains(document.activeElement),stage:true,p:initial};book.classList.add('is-turning');window.inkStage.draw(index,to,initial);return;}
    const from=index, older=spreads[from], newer=spreads[to], forward=to>from;
    const mobile=compact.matches, r=book.getBoundingClientRect(), w=mobile?r.width:r.width/2, h=r.height;
    const dir=mobile?1:(forward?1:-1), x0=(!mobile&&forward)?w:0;
    const old='curl-old', fresh='curl-new';
    const underside=create('curl-under',layer);
    if(mobile){underside.append(fragment(forward?newer:older,forward?fresh:old));}
    else{underside.append(fragment(forward?older.children[0]:newer.children[0],forward?old:fresh),fragment(forward?newer.children[1]:older.children[1],forward?fresh:old));}
    let front = mobile?(forward?older:newer):older.children[forward?1:0];
    let back  = mobile?null:newer.children[forward?0:1];
    const patches=[];
    for(let i=0;i<6;i++){
      const rear=i>=3, node=create('curl-patch',layer);
      node.style.left=x0+'px';node.style.width=w+'px';
      if(rear && !back){const lining=create('curl-lining',node);lining.textContent='青 花 · 一 线';}
      else node.append(fragment(rear?back:front,rear||mobile&&!forward?fresh:old));
      patches.push(node);
    }
    const shadow=create('curl-contact',underside);
    book.classList.add('is-turning');book.style.setProperty('--turn-height',h+'px');
    deck.inert=true;
    motion={from,to,options,forward,dir,x0,w,h,mobile,patches,shadow,p:0,corner:1,focus:older.contains(document.activeElement)};
    draw(0);
  }
  function draw(p){
    const m=motion;if(!m)return;m.p=p;
    if(m.stage){window.inkStage.draw(m.from,m.to,p);return;}
    const {w,h,dir}=m;
    const t=m.mobile&&!m.forward?1-p:p;
    const peak=Math.sin(Math.PI*t);
    const angle=.45*Math.pow(Math.max(0,peak),.78)*m.corner;
    const nx=dir*Math.cos(angle), ny=Math.sin(angle);
    const cx=dir>0?w*(1-t):w*t,cy=m.corner>0?h:0;
    const b=nx*cx+ny*cy;
    const r=w*(m.mobile?.07:.077)*Math.max(0,peak), L=Math.PI*r;
    const source=[[0,0],[w,0],[w,h],[0,h]];
    const field=q=>nx*q[0]+ny*q[1]-b;
    const allowance=.35; // fraction of a CSS pixel to prevent seams between bend strips
    m.patches.forEach((el,i)=>{
      const rear=i>=3;
      let lo=-Infinity,hi=Infinity,k=1,off=0;
      if(i===0){hi=0;}
      else if(i===5){lo=L;k=-1;off=L;}
      else {const a=(i-1)*Math.PI/4, z=i*Math.PI/4;lo=r*a;hi=r*z;k=(Math.sin(z)-Math.sin(a))/(z-a);off=r*Math.sin(a)-k*lo;}
      let poly=source;
      if(Number.isFinite(lo))poly=clip(poly,q=>field(q)-lo+allowance);
      if(Number.isFinite(hi))poly=clip(poly,q=>hi-field(q)+allowance);
      if(poly.length<3||(r<.2&&i>0&&i<5)){el.style.visibility='hidden';return;}
      el.style.visibility='visible';
      const a=1+(k-1)*nx*nx, c=(k-1)*nx*ny, d=1+(k-1)*ny*ny;
      const shift=(1-k)*b+off, dx=nx*shift, dy=ny*shift;
      el.style.transform=`matrix(${rear?-a:a},${rear?-c:c},${c},${d},${rear?dx+a*w:dx},${rear?dy+c*w:dy})`;
      el.style.clipPath='polygon('+poly.map(q=>`${(rear?w-q[0]:q[0]).toFixed(2)}px ${q[1].toFixed(2)}px`).join(',')+')';
      el.style.setProperty('--shade',([0,.055,.16,.22,.13,.035][i]*peak).toFixed(3));
    });
    layer.style.setProperty('--out-fold',(-78*ease(limit(p/.40))).toFixed(1)+'deg');
    layer.style.setProperty('--in-fold',(-78*(1-ease(limit((p-.36)/.63)))).toFixed(1)+'deg');
    const gx=m.x0+cx+nx*r*.8;
    const projected=clip([[0,0],[m.mobile?w:w*2,0],[m.mobile?w:w*2,h],[0,h]],q=>nx*(q[0]-gx)+ny*(q[1]-cy)+12);
    m.shadow.style.clipPath=projected.length>2?'polygon('+projected.map(q=>`${q[0]}px ${q[1]}px`).join(',')+')':'inset(100%)';
    const gradientAngle=Math.atan2(nx,-ny)*180/Math.PI;
    const wholeW=m.mobile?w:2*w;
    const length=Math.abs(nx)*wholeW+Math.abs(ny)*h;
    const stop=length/2+nx*(gx-wholeW/2)+ny*(cy-h/2);
    m.shadow.style.background=`linear-gradient(${gradientAngle}deg,transparent ${stop-13}px,rgba(25,45,67,${.25*peak}) ${stop}px,transparent ${stop+15+w*.12*peak}px)`;
  }
  function finish(commit){
    const m=motion;if(!m)return;cancelAnimationFrame(frame);frame=0;motion=null;
    if(commit){index=m.to;if(!m.options.fromHistory&&location.hash!=='#'+spreads[index].id)history.pushState(null,'','#'+spreads[index].id);}
    render(index,false);refreshGrips();window.inkStage?.ready(index);
    layer.replaceChildren();book.classList.remove('is-turning','is-dragging');book.style.removeProperty('--turn-height');deck.inert=false;
    if(m.focus && commit){const heading=spreads[index].querySelector('h1,h2');heading.tabIndex=-1;heading.focus({preventScroll:true});}
    busy=false;
    if(pending){const req=pending;pending=null;turn(req.to,req.options);}
  }
  function settle(end,wasDragging=false,velocity=0){
    const m=motion;if(!m)return;
    cancelAnimationFrame(frame);
    const start=m.p, distance=Math.abs(end-start), startTime=performance.now();
    const speed=Math.abs(velocity)*1000;
    const mounted=m.stage&&(m.from===0||m.to===0);
    const ms=distance<.002||reduced.matches?0:wasDragging?Math.max(165,(mounted?940:865)*Math.pow(distance,.70)/(1+Math.min(2,speed)*.12)):(mounted?1450:1260);
    if(!ms){finish(end===1);return;}
    // Match the hand's release speed, then arrive at the stack with zero speed.
    const slope=wasDragging?limit(velocity*ms/(end-start),-.30,2.6):0;
    // Do not jump from a standing scene straight to the next one if a
    // slow paint monopolises a frame. Normal refresh rates keep real time.
    let last=startTime,elapsed=0;
    const tick=now=>{if(motion!==m)return;
      // Cap a late frame at about two refreshes while the hinges are moving.
      // Only automatic travel is paced here: the pointer stays one-to-one.
      const limitMs=m.stage?(m.p<.25||m.p>.75?34:42):88;
      elapsed+=Math.max(0,Math.min(limitMs,now-last));last=now;
      const t=limit(elapsed/ms);
      const eased=wasDragging?ease(t)+slope*t*(1-t)*(1-t):(.42*t+.58*ease(t));
      draw(limit(start+(end-start)*eased));if(t<1)frame=requestAnimationFrame(tick);else finish(end===1);};
    frame=requestAnimationFrame(tick);
  }
  function turn(to,options={}){
    if(!valid(to))return;
    if(window.inkStage && window.inkStage.binding!=='open'){if(options.fromHistory){window.inkStage.clearGesture();showStageChapter(to);window.inkStage.openVolume(true);}else window.inkStage.openVolume();return;}
    if(busy){pending={to,options};return;}
    if(to===index)return;
    busy=true;
    if(reduced.matches||options.instant){motion={to,options,focus:spreads[index].contains(document.activeElement)};finish(true);return;}
    begin(to,options);settle(1);
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-turn]');
    if (!link || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if(link.closest('.contents-page'))window.inkStage?.clearGesture();
    if(link.closest('.contents-transcript'))document.querySelector('.dismiss-chapter')?.click();
    turn(Number(link.dataset.turn));
  });
  prev.addEventListener('click', () => turn(index - 1));
  next.addEventListener('click', () => turn(index + 1));
  addEventListener('hashchange', () => {
    const to = hashIndex();
    if(window.inkStage){if(!location.hash){window.inkStage.closeVolume(true);return;}if(to>=0){window.inkStage.clearGesture();stopStageTurn();}}
    if (to !== -1 || !location.hash) turn(Math.max(0, to), {fromHistory:true});
  });
  addEventListener('keydown', event => {
    if (event.defaultPrevented || event.repeat || document.querySelector('dialog[open]') || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.target.closest?.('input,textarea,select,[contenteditable],#xq-assistant,#qing-sound')) return;
    if(window.inkStage?.binding==='closed' && event.key==='ArrowRight'){
      event.preventDefault();window.inkStage.openVolume();return;
    }
    const direction = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
    if (direction===-1 && index===0 && !busy && window.inkStage?.binding==='open'){event.preventDefault();window.inkStage.closeVolume();return;}
    if (direction && valid(index + direction)) { event.preventDefault(); turn(index + direction); }
  });
  grips.forEach((button,i)=>button.addEventListener('click',()=>{if(performance.now()>suppressUntil)turn(index+(i?1:-1));}));
  book.addEventListener('pointerdown',e=>{
    if(window.inkStage||!e.isPrimary||e.button!==0||busy||document.querySelector('dialog[open]'))return;
    const grip=e.target.closest('.edge-grip');
    if(!grip&&e.target.closest('button,input,textarea,select'))return;
    suppressUntil=0;
    const rect=book.getBoundingClientRect(),py=e.clientY-rect.top;
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),moved:false,corner:py<rect.height*.46?-1:1};
  });
  book.addEventListener('pointermove',e=>{
    const a=pointer;if(!a||a.id!==e.pointerId)return;
    const dx=e.clientX-a.x,dy=e.clientY-a.y;
    if(!a.moved){
      if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){pointer=null;return;}
      if(Math.abs(dx)<6||Math.abs(dx)<Math.abs(dy)*1.15)return;
      const to=index+(dx<0?1:-1);if(!valid(to)||busy){pointer=null;return;}
      a.moved=true;a.to=to;a.sign=dx<0?-1:1;book.setPointerCapture(e.pointerId);
      if(!reduced.matches){busy=true;begin(to);motion.corner=a.corner;book.classList.add('is-dragging');}
    }
    if(motion)draw(limit(dx*a.sign/(motion.w*(motion.mobile?.95:1.3))));
  });
  function release(e,cancel){
    const a=pointer;if(!a||a.id!==e.pointerId)return;pointer=null;
    if(!a.moved)return;
    suppressUntil=performance.now()+280;
    if(book.hasPointerCapture(e.pointerId))book.releasePointerCapture(e.pointerId);
    const dx=(e.clientX-a.x)*a.sign;
    const committed=!cancel&&((motion?.p??0)>.25||dx>44&&dx/Math.max(1,performance.now()-a.t)>.30||!motion&&dx>48);
    if(motion)settle(committed?1:0,true);else if(committed)turn(a.to);
  }
  addEventListener('pointerup',e=>release(e,false)); addEventListener('pointercancel',e=>release(e,true));
  compact.addEventListener('change',()=>{if(motion){pointer=null;finish(false);}});
  reduced.addEventListener('change',()=>{if(motion){pointer=null;finish(true);}});
  book.addEventListener('click',e=>{
    if(!window.inkStage&&e.detail&&performance.now()<suppressUntil){e.preventDefault();e.stopImmediatePropagation();}
  },true);
  book.addEventListener('dragstart',e=>{if(e.target.closest('img,a')&&(!window.inkStage||pointer))e.preventDefault();});

  function stopStageTurn(){pending=null;pointer=null;if(motion)finish(false);}
  function showStageChapter(i){stopStageTurn();index=i;render(i,false);refreshGrips();window.inkStage.ready(i);}
  window.inkReader={show:showStageChapter,stop:stopStageTurn,catchTurn(){if(!motion?.stage)return null;cancelAnimationFrame(frame);frame=0;pending=null;motion.manual=true;return {dir:Math.sign(motion.to-motion.from),to:motion.to,p:motion.p};},drag(to,p){
    if(!valid(to)||busy&&!motion?.manual)return;
    // Pick the first live grip immediately, without drawing a redundant flat
    // frame. Pointer-up can also land on the same sample as the last move.
    if(!busy){busy=true;begin(to,{},reduced.matches?0:p);motion.manual=true;return;}
    if(motion?.manual&&!reduced.matches&&p!==motion.p)draw(p);
  },release(commit,velocity=0){if(motion?.manual){motion.manual=false;settle(commit?1:0,true,velocity);}}};
  const guide = document.getElementById('book-guide');
  const assistant = document.getElementById('xq-assistant');
  const fab = assistant?.querySelector('.xq-fab');
  const panel = assistant?.querySelector('.xq-panel');
  if (guide && fab && panel) {
    document.body.classList.add('with-book-guide');
    guide.hidden = false;
    panel.inert = true;
    guide.addEventListener('click', () => fab.click());
    new MutationObserver(() => {
      const open = assistant.classList.contains('open');
      const activeInPanel = panel.contains(document.activeElement);
      panel.inert = !open;
      guide.setAttribute('aria-expanded', String(open));
      if (!open && activeInPanel) (document.getElementById('qing')||guide).focus({preventScroll:true});
    }).observe(assistant, {attributes:true, attributeFilter:['class']});
  }
  index = Math.max(0, hashIndex());
  book.classList.add('is-ready');
  render(index, false);refreshGrips();
})();
