/* One guide on the book, one movable assistant on every other entry.
   The chat route is local to this test; no model or private key is used. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.PORCELAIN_BASE||'http://127.0.0.1:31876/index.html';
const paths=['index.html','index.html#contents','index.html#intro','modules/home/index.html','modules/exhibitions/index.html','modules/exhibitions/centenary.html','modules/gallery/index.html','modules/ai/index.html','modules/library/index.html','modules/timeline/index.html'];
(async()=>{
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:1300,height:810},reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/api/health',route=>route.fulfill({json:{configured:true}}));
  await p.route('**/api/chat',route=>route.fulfill({json:{answer:'问答测试成功'}}));
  let size;
  for(const path of paths){
   const fixed=path.includes('#');
   const timeline=path.includes('/timeline/');p.setDefaultTimeout(timeline?60000:12000);
   if(timeline)await p.setViewportSize({width:895,height:610});
   await p.goto(new URL(path,base).href,{waitUntil:'domcontentloaded'});
   const q=p.locator('#qing');await q.waitFor();
   assert.deepEqual(await p.locator('#museum-links a span').allTextContents(),['纸上窑火','制瓷工艺','AI 制瓷工坊','云游展馆','青花纹样库']);
   assert.equal(await p.locator('#museum-links [aria-current=page]').count(),1);
   assert.equal(await q.count(),1);assert.equal(await p.locator('#xq-fab').isVisible(),false);
   assert.equal(await p.locator('#qing:focus').count(),0,'do not steal focus on arrival');
   assert.equal(await p.locator('.qing-roamer').count(),path.startsWith('index')?0:1);
   await q.locator('img').evaluate(im=>im.decode());
   assert.equal(await q.locator('canvas').count(),0,'only the paper puppet should be mounted');
   assert.equal(await p.locator('script[src*="qing-figure"]').count(),0,'do not load an unused character renderer');
   assert.ok(await q.locator('img').evaluate(im=>im.naturalWidth>0&&getComputedStyle(im).opacity==='1'));
   const box=await q.boundingBox();
   size ||= [box.width,box.height];
   assert.deepEqual([box.width,box.height],size,'consistent guide: '+path);
   if(process.env.PORCELAIN_SHOTS){
    await p.waitForTimeout(340);
    await p.screenshot({path:require('node:path').join(process.env.PORCELAIN_SHOTS,`qing-${await q.getAttribute('data-at')}.jpg`),quality:92});
   }
   await p.mouse.move(box.x+box.width*.5,box.y+box.height*.5);await p.mouse.down();
   await p.mouse.move(220,480,{steps:3});await p.mouse.up();
   const end=await q.boundingBox();
   assert.deepEqual([end.width,end.height],size,'no resizing while dragging: '+path);
   if(fixed)assert.ok(Math.hypot(end.x-box.x,end.y-box.y)<1,'fixed in book: '+path);
   else assert.ok(Math.abs(end.x-(220-box.width/2))<3,path);
   assert.equal(await p.locator('#xq-assistant.open').count(),0);
   await q.click();await p.waitForSelector('#xq-assistant.open #xq-panel');
   await p.fill('#xq-input','现在在哪？');await p.keyboard.press('Enter');await p.waitForSelector('#xq-body .ai:text("问答测试成功")');
   await p.locator('#xq-close').click();await p.evaluate(()=>localStorage.removeItem('qing:rest'));
   console.log(path, fixed?'fixed':'movable', 'guide, consistent size, simulated reply: OK');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
