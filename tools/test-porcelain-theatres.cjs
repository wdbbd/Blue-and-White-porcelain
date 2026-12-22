/* Integration and geometry checks for the shared spread mechanism. No production-only
   test hooks: sample the same book progress and DOM matrices as a reader. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.PORCELAIN_BASE||'http://127.0.0.1:31876/index.html';
const exercise=require('./test-porcelain-craft.cjs');
const chapters=['intro','process','centenary','studio','motifs','hall','glossary'];
const controls={intro:'.boat-key',process:'.lift-door',hall:'.display-key'};
async function inspect(page,phone){
 await page.route('**/api/health',r=>r.fulfill({json:{configured:false}}));
 await page.goto(base+'#intro');
 page.setDefaultTimeout(6000);
 const go=async id=>{
  if(new URL(page.url()).hash!=='#'+id)await page.locator(`.chapter-numbers [href="#${id}"]`).click();
  await page.locator(`#qing[data-at="${id}"]:not(.departing)`).waitFor();
 };
 async function drag(sel,dx,dy){
  const r=await page.locator(sel).boundingBox();const x=r.x+r.width*.5,y=r.y+r.height*.5;
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+dx,y+dy,{steps:10});await page.mouse.up();
 }
 for(const [i,id] of chapters.entries()){
  await go(id);
  const rail=await page.locator('.field-note .margin-entries li').allTextContents();assert.equal(rail.length,3);
  const repeats=await page.evaluate(()=>{
   const notes=[...document.querySelectorAll('.spread.shown .folio-terms li p')].map(n=>n.textContent);
   const prints=[...document.querySelectorAll('.floor-panel .bent-paper,.cover-pastedown')];
   const ink=prints.map(n=>decodeURIComponent(n.style.getPropertyValue('--ink'))).join('');
   return notes.some(t=>ink.includes(t))||ink.includes('页边笔记');
  });assert.equal(repeats,false);
  if(id==='centenary'){
   const medal=page.locator('.medal-key');
   if(phone)await medal.tap();else await medal.click();
   assert.equal(await page.locator('.gallery-box').getAttribute('data-pose'),'open');
   assert.equal(await page.locator('.gallery-env').getAttribute('data-state'),'sealed');
   // Top and bottom corners must share one score, even when the accordion
   // is part-way through its travel and the two page banks are inclined.
   const gap=await page.evaluate(()=>{
    const banks=[...document.querySelectorAll('.time-ribbon')];let gap=0;
    const seam=(a,b)=>{gap=Math.max(gap,Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z));};
    for(const t of [1,.76,.54,.27,.04,.54,1]){
     inkStage.draw(3,4,(1-t)*.25);
     for(const [j,bank] of banks.entries()){
      const strips=[...bank.querySelectorAll('.time-pleat')].map(n=>new DOMMatrix(getComputedStyle(n).transform));
      if(strips.length!==3)throw Error('missing pleat');
      for(const y of [-72,0])for(let k=1;k<3;k++){
       seam(strips[k-1].transformPoint({x:j?111:0,y}),strips[k].transformPoint({x:j?0:111,y}));
      }
     }
    }inkStage.ready(3);return gap;
   });assert.ok(gap<.01,`ribbon seam ${gap}`);
   await medal.press('Enter');assert.equal(await page.locator('.gallery-box').getAttribute('data-pose'),'shut');
   continue;
  }
  if(!controls[id])await exercise(page,id,phone);
  else{
  const target=page.locator(controls[id]).first();await target.waitFor();
  if(!phone&&i===0){
   await page.locator('.kiln-touch').click();await page.locator('#qing.riding img.has-lamp').waitFor();
   assert.match(await page.locator('#qing [role=status]').textContent(),/提灯|帆船/);
  }
  if(phone)await target.tap();
  else if(i===0)await drag(controls[id],150,0);
  else if(i===1)await drag(controls[id],0,-108);
  else await target.click();
  const state=id==='hall'?'aria-pressed':'aria-expanded';
  assert.equal(await target.getAttribute(state),'true',id+' should respond');
  assert.equal(await page.locator('#qing').getAttribute('data-at'),id);
  if(!i)await page.locator('#qing.riding').waitFor();
  if(i===1)assert.equal(await page.locator('#qing').getAttribute('data-scene-action'),'hot');
  assert.equal(new URL(page.url()).hash,'#'+id);
  if(i===0){
   assert.equal(await page.locator('.kiln-touch').getAttribute('aria-pressed'),'true');
   assert.equal(await page.locator('.kiln-treasure,.mini-jar').count(),0);
   assert.ok(await page.locator('.river-night .autumn-moon').evaluate(n=>getComputedStyle(n).opacity==='1'));
   await page.locator('.kiln-touch').click();assert.equal(await page.locator('.river-night').count(),0);
   await page.locator('.kiln-touch').click();assert.equal(await page.locator('.river-night').count(),1);
  }
  if(i===1)assert.equal(await page.locator('.process-tab').getAttribute('aria-expanded'),'true','bellows and shutter share one throw');
  if(!phone&&i===1){
   const maxGap=await page.evaluate(()=>{
    let last,worst=0;
    for(const slat of document.querySelectorAll('.kiln-slat')){
     const m=new DOMMatrix(getComputedStyle(slat).transform),a=m.transformPoint({x:0,y:0});
     if(last)worst=Math.max(worst,Math.hypot(a.y-last.y,a.z-last.z));
     last=m.transformPoint({x:0,y:slat.offsetHeight});
    }return worst;
   });assert.ok(maxGap<.02,'concertina continuity');
  }
  if(id==='hall'){
   await page.locator('.door-touch').click();
   await page.locator('.display-key').nth(1).click();
   await page.locator('.door-return').last().click();
   assert.equal(await page.locator('.door-touch').getAttribute('aria-expanded'),'false');
   await target.click();
  }
  if(id==='hall'){await page.locator(controls[id]).last().press('Enter');assert.equal(await target.getAttribute(state),'false');}
  else{await target.press(i===1?'ArrowDown':'ArrowLeft');assert.equal(await target.getAttribute(state),'false');}
  }
  if(!phone){
   const stats=await page.evaluate(({i,to})=>{
    const $=s=>document.querySelector(s),mat=n=>new DOMMatrix(getComputedStyle(n).transform);
    const snapshots=[];let gap=0,drift=0,depth=0;
    for(const reverse of [false,true])for(let k=0;k<24;k++){
     const j=reverse?23-k:k;inkStage.draw(i+1,to+1,j/100);
     if(j===23){if($('.diorama:not([hidden])'))throw Error('upright packet on the curl');continue;}
     // Compare the two actual crease ends in binding space, after the
     // banks' inclinations and the opposing tapered returns cancel out.
     const spine=[...document.querySelectorAll('.spread-bed')].map(n=>{
      const bank=mat(n.closest('.floor-panel')),lift=mat(n);
      return [150,442].map(y=>bank.multiply(lift).transformPoint({x:0,y}));
     });
     if(spine.length!==2)throw Error('one half of the shared ground is missing');
     spine[0].forEach((a,j)=>{const b=spine[1][j];gap=Math.max(gap,Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z));});
     const faces=[...document.querySelectorAll('.theatre-fin')];
     const current=faces.map(n=>Array.from(mat(n).toFloat64Array())).flat();
     if(!reverse)snapshots[j]=current;
     else current.forEach((v,l)=>drift=Math.max(drift,Math.abs(v-snapshots[j][l])));
     if(j===0)depth=Math.max(...faces.map(n=>-mat(n).m23*n.offsetHeight));
    }
    inkStage.draw(i+1,to+1,.5);
    if($('.diorama:not([hidden]),.mechanism:not([hidden])'))throw Error('stationary pop-up still visible midturn');
    inkStage.ready(i+1);return {gap,drift,depth};
   },{i,to:i===6?5:i+1});
   assert.ok(stats.depth>160&&stats.gap<.002&&stats.drift<.002,JSON.stringify(stats));
  }
 }
 console.log(phone?'Touch and tap: OK':'Mouse, keyboard, reciprocal creases and deck heights: OK');
}
(async()=>{
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
 try{
  const errors=[];
  for(const phone of [false,true]){
   const p=await browser.newPage({reducedMotion:'reduce',viewport:phone?{width:390,height:844}:{width:1440,height:900},isMobile:phone,hasTouch:phone});
   p.on('pageerror',e=>errors.push(e.message));
   await inspect(p,phone);await p.close();
  }
  // The pastedown now holds the index. A partial clasp pull never mounts a chapter.
  // Check both directions before the first page is selected.
  const p=await browser.newPage({viewport:{width:1440,height:900}});
  p.on('pageerror',e=>errors.push(e.message));await p.goto(base);
  await p.locator('#qing[data-at=cover]').waitFor();
  const r=await p.locator('.jar-clasp').boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;
  await p.mouse.move(x,y);await p.mouse.down();
  for(const a of [.59,.63,.66,.7,.76,.89,.76,.7,.66,.63,.59]){
   await p.mouse.move(x-610*Math.pow(a,1/.78),y);
   const state=await p.evaluate(async()=>{
    await new Promise(requestAnimationFrame);
    return {ink:PorcelainFolio.seals,keys:document.querySelectorAll('.contents-page a').length,
     tower:!!document.querySelector('.longzhu'),chapter:document.querySelector('.paper-theatre').dataset.chapter};
   });assert.deepEqual(state,{ink:0,keys:7,tower:false,chapter:'contents'});
  }
  await p.mouse.up();await p.close();console.log('Clasp pull and reversal: OK');
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
