/* Regression check for the miniature paper structures. Exercise the published DOM
   with the same progress values used when the reader changes drag direction. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.PORCELAIN_BASE||'http://127.0.0.1:31876/index.html';
const folds={
 intro:'.longzhu .house-end', process:'.kiln-vault',
 centenary:'.anniversary-seat',studio:'.body-strip',motifs:'.silk-roller',hall:'.hall-lid',glossary:'.repair-arch'
};
(async()=>{
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/api/health',r=>r.fulfill({json:{configured:false}}));
  await page.goto(base+'#intro');
  await page.waitForFunction(()=>window.inkStage?.binding==='open');
  for(const [i,[id,selector]] of Object.entries(folds).entries()){
   const result=await page.evaluate(async({i,id,selector})=>{
    inkStage.ready(i+1);
    const all=s=>Array.from(document.querySelectorAll(s));
    const matrix=n=>new DOMMatrix(getComputedStyle(n).transform);
    const positions=()=>all(selector).flatMap(n=>[...matrix(n).toFloat64Array()]);
    const beds=all('.floor-panel .painted-leaf');
    const wash=new URL(`assets/img/hall/folio/wash-${id}.webp`,document.baseURI).href;
    const image=new Image();image.src=wash;await image.decode();
    const printed=beds.length===2&&beds.every(n=>getComputedStyle(n.querySelector('.surface-band')||n,'::after').backgroundImage.includes(wash));
    const platform=all('.bed-return,.stage-contact-wash').length;
    if(id==='centenary')document.querySelector('.medal-key').click();
    if(id==='studio'){
     // Adjacent gores meet along an entire ruling, even after repainting.
     const grip=document.querySelector('.pot-turn'),plate=document.querySelector('.body-strip');
     const before=plate.style.backgroundImage;
     grip.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}));
     if(!grip.getAttribute('aria-label').includes('玉壶春瓶')||plate.style.backgroundImage===before)throw Error('missing wheel change');
     const select=all('.swatch')[1],mould=plate.style.backgroundImage;select.click();
     if(select.getAttribute('aria-pressed')!=='true'||plate.style.backgroundImage===mould)throw Error('missing pigment change');
     const pieces=all('.body-strip').map(matrix);
     if(pieces.length<3||pieces[0].m13*pieces.at(-1).m13>=0)throw Error('flat vessel');
     for(let j=1;j<pieces.length;j++){
      const end=pieces[j-1].transformPoint({x:plate.parentNode.offsetWidth/pieces.length}),start=pieces[j].transformPoint({});
      if(Math.hypot(start.x-end.x,start.z-end.z)>.01)throw Error('gap in curved print');
     }
    }
    if(id==='motifs'){
     const petals=all('.lotus-petal'),initial=petals.map(n=>n.style.transform);
     const slide=(n,key)=>n.dispatchEvent(new KeyboardEvent('keydown',{key}));
     const reel=document.querySelector('.reel-grip'),pad=document.querySelector('.ink-rub');
     while(!reel.hasAttribute('aria-valuetext'))await new Promise(requestAnimationFrame);
     slide(reel,'ArrowRight');slide(reel,'ArrowRight');if(reel.getAttribute('aria-valuetext')!=='云龙')throw Error('wrong print');
     for(const k of ['Right','Right','Down','Down','Left','Left','Left','Left','Up','Up','Up','Up','Right','Right','Right','Right'])slide(pad,'Arrow'+k);
     if(pad.dataset.done!=='true')throw Error('incomplete transfer');
     if(!petals.some((n,j)=>initial[j]!==n.style.transform))throw Error('lotus linkage');
    }
    const to=i===6?5:i+1;
    const sample=t=>{inkStage.draw(i+1,to+1,t);return positions();};
    const raised=sample(0),middle=sample(.12),packed=sample(.206),back=sample(.12),restored=sample(0);
    for(const t of [.22,.31,.55,.31,.22,0]){
     sample(t);
     for(const bed of beds.filter(n=>n.isConnected)){
      const node=bed.querySelector('.surface-band')||bed;
      const washLayer=getComputedStyle(node,'::after');
      if(!washLayer.backgroundImage.includes(wash)||Number(washLayer.opacity)!==1)throw Error('missing paper wash on '+id+' at '+t);
      if(t>.20&&id!=='centenary'&&getComputedStyle(node,'::before').opacity!=='1')throw Error('incomplete folded print on '+id);
     }
    }
    const delta=(a,b)=>a.length===b.length?Math.max(0,...a.map((x,j)=>Math.abs(x-b[j]))):Infinity;
    return {printed,platform,motion:delta(raised,packed),drift:Math.max(delta(raised,restored),delta(middle,back))};
   },{i,id,selector});
   assert.ok(result.printed,`${id}: matching print on both leaves`);
   assert.equal(result.platform,0,`${id}: no rigid platform`);
   assert.ok(result.motion>.1&&Number.isFinite(result.motion),`${id}: moving return`);
   assert.ok(result.drift<.001,`${id}: reversible fold`);
  }
  assert.deepEqual(errors,[]);
  console.log('Seven paired washes, hinged returns, curved paint, lotus linkage and reverse paths: OK');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
