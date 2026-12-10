/* One pull-tab, attached to its illustration, not to the camera. Four strips use the
   same print. Their paper width is constant; only its projection changes as it opens. */
(() => {
  'use strict';
  const limit = n => Math.max(0, Math.min(1, n));
  window.PorcelainStudy = function concertina(face, source, width, height, onChange) {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const art = document.createElement('div');
    face.classList.add('study-concertina'); art.className = 'study-folds';
    art.id = 'study-' + source.key; art.setAttribute('role', 'img'); art.setAttribute('aria-label', source.alt);
    face.append(art);
    const count = 4, span = width / count;
    const folds = Array.from({length:count}, (_, i) => {
      const panel = document.createElement('i'); panel.className = 'study-fold';
      panel.style.width = (span + .55) + 'px'; panel.style.height = (height-span*.33) + 'px'; panel.style.backgroundImage = `url("${source.src}")`;
      panel.style.backgroundPosition = `${100 * i / (count - 1)}% center`;
      art.append(panel); return panel;
    });
    const tab = document.createElement('button'); tab.type = 'button'; tab.className = 'paper-pull';
    tab.dataset.paperControl = ''; tab.setAttribute('aria-controls', art.id); tab.title = '点按或左右拖动纸签';
    const ink = document.createElement('span'); tab.append(ink); face.append(tab);
    let value = 0, target = 0, frame = 0, hand = null, suppress = false;
    function describe(open) {
      tab.setAttribute('aria-expanded', String(open));
      tab.setAttribute('aria-label', open ? '收拢莲枝纹带' : '展开莲枝纹带');
      ink.textContent = open ? '← 收拢' : '抽开 →'; onChange(open, art.id);
    }
    function paint(p) {
      value = limit(p); const angle = (60 - 38 * value) * Math.PI / 180;
      const c = Math.cos(angle), rise = Math.sin(angle) * span * .39;
      folds.forEach((f,i) => {
        const odd = i % 2, slope = (odd ? rise : -rise) / span;
        f.style.transform = `matrix(${c},${slope},0,1,${i*span*c},${odd ? 1 : rise+1})`;
        f.style.setProperty('--shade', (odd ? .13 : .035) * Math.sin(angle));
      });
      tab.style.transform = `translateX(${Math.round(width*c - 2)}px)`;
      face.style.setProperty('--tab-y', `${height*.49}px`);
    }
    function settle(to) {
      target = to; cancelAnimationFrame(frame); describe(Boolean(to));
      if (motion.matches || Math.abs(value-to)<.004) { paint(to); return; }
      const from=value, start=performance.now();
      function step(now) { const t=limit((now-start)/270); paint(from+(to-from)*t*t*(3-2*t));
        if(t<1) frame=requestAnimationFrame(step); }
      frame=requestAnimationFrame(step);
    }
    tab.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button!==0 || hand) return;
      cancelAnimationFrame(frame); suppress=false;
      const scale=face.getBoundingClientRect().width/width;
      hand={id:e.pointerId,x:e.clientX,start:value,was:target,range:Math.max(32,width*.427*scale),moved:false};
      tab.setPointerCapture(e.pointerId); e.stopPropagation();
    });
    tab.addEventListener('pointermove', e => {
      if (!hand || e.pointerId!==hand.id) return;
      const dx=e.clientX-hand.x; if (!hand.moved && Math.abs(dx)<4) return;
      hand.moved=true; paint(hand.start+dx/hand.range); e.stopPropagation();
    });
    function release(e,cancel) {
      if (!hand || e.pointerId!==hand.id) return;
      const h=hand; hand=null; suppress=h.moved||cancel;
      if(tab.hasPointerCapture(h.id))tab.releasePointerCapture(h.id);
      if(cancel)settle(h.was); else if(h.moved)settle(Number(value>=.5));
    }
    tab.addEventListener('pointerup',e=>release(e,false));
    for(const type of ['pointercancel','lostpointercapture'])tab.addEventListener(type,e=>release(e,true));
    tab.addEventListener('click', e => { e.stopPropagation(); if(!suppress || !e.detail)settle(1-target); suppress=false; });
    tab.addEventListener('keydown', e => { if(e.key!=='ArrowLeft' && e.key!=='ArrowRight')return;
      e.preventDefault(); e.stopPropagation(); settle(Number(e.key==='ArrowRight')); });
    paint(0); describe(false);
    return {id:art.id, get open(){return !!target;}, toggle(){settle(1-target);} };
  };
})();
