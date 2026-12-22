/* Same browser and viewport for all seven adjacent page turns. Run again with
   --software to exercise a machine without graphics acceleration. Results are
   observations, not timing assertions tied to a particular developer's GPU. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.PORCELAIN_BASE||'http://127.0.0.1:31876/index.html';
const software=process.argv.includes('--software');
(async()=>{
 const browser=await chromium.launch({args:software?['--disable-webgl','--disable-gpu']:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/api/health',r=>r.fulfill({json:{configured:false}}));
  await page.goto(base+'#contents');
  await page.waitForSelector('.paper-theatre[data-bed] .sheet-canvas');
  const samples=await page.evaluate(async()=>{
   const book=document.querySelector('#book'),stage=document.querySelector('.paper-theatre');
   const turns=[],next=document.querySelector('#next-page');
   const count=document.querySelectorAll('#book-deck>.spread').length;
   for(let i=1;i<count;i++){
    await new Promise(r=>setTimeout(r,1100));
    const rows=[];let last=performance.now();next.click();
    do{
     await new Promise(requestAnimationFrame);
     const now=performance.now();rows.push([stage.dataset.phase||'landed',Math.round(now-last)]);last=now;
    }while(book.classList.contains('is-turning'));
    turns.push({chapter:stage.dataset.chapter,rows});
   }
   return turns;
  });
  assert.equal(samples.length,7);
  const stats=rows=>{
   const dt=rows.map(r=>r[1]).sort((a,b)=>a-b);
   return {updates:dt.length,median:dt[Math.floor(dt.length/2)],p95:dt[Math.ceil(dt.length*.95)-1],longest:dt.at(-1)};
  };
  console.table(samples.map(({chapter,rows})=>({chapter,...stats(rows)})));
  console.log('Animation intervals (ms):',stats(samples.flatMap(t=>t.rows)));
  for(const {rows} of samples)for(const phase of ['fold','turn','rise','landed'])assert.ok(rows.some(r=>r[0]===phase),'missed '+phase);
  // Catch a page in mid-air with a real pointer and return it to its stack.
  await page.locator('#prev-page').click();
  await page.waitForSelector('.paper-theatre[data-phase=turn]');
  await page.mouse.move(550,565);await page.mouse.down();
  await page.mouse.move(500,565);await page.mouse.move(200,565,{steps:6});await page.mouse.up();
  await page.waitForSelector('#book:not(.is-turning)',{state:'attached',timeout:4000});
  assert.equal(await page.locator('#book-deck>.shown').getAttribute('id'),'glossary');
  console.log('Caught the leaf and reversed to the original spread.');
  // Put a finger on a turning sheet before its own control has settled.
  // The mechanism must neither advance under that finger nor lose its
  // remaining travel when the folded leaf comes back from the other bank.
  for(const [i,button,part,property] of [[2,'.process-tab','.kiln-handle','transform'],
      [3,'.medal-key','.heel-root','--fold'],[6,'.door-touch','.blue-wing','transform']]){
   const trace=await page.evaluate(async({i,button,part,property})=>{
    const wait=ms=>new Promise(r=>setTimeout(r,ms));
    inkReader.show(i);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const control=document.querySelector(button),node=document.querySelector(part);
    const value=()=>node.style.getPropertyValue(property);
    const start=value();control.click();
    for(let count=0;count<24&&value()===start;count++)await new Promise(requestAnimationFrame);
    await wait(85);
    const moving=value();inkReader.drag(i+1,.018);
    const held=value();await wait(600);const later=value();
    inkReader.drag(i+1,.49);inkReader.drag(i+1,.018);
    const reversed=value();inkReader.release(false);
    while(document.querySelector('#book.is-turning'))await new Promise(requestAnimationFrame);
    await wait(720);
    return {start,moving,held,later,reversed,end:value(),expanded:control.getAttribute('aria-expanded')};
   },{i,button,part,property});
   assert.notEqual(trace.moving,trace.start,part+' must move');
   assert.equal(trace.later,trace.held,part+' advanced during the hold');
   assert.equal(trace.reversed,trace.held,part+' jumped on reversal');
   assert.notEqual(trace.end,trace.moving,part+' failed to resume');
   assert.equal(trace.expanded,'true');
   console.log(part,'held, retraced and resumed.');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
