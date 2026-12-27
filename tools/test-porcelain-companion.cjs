/* One guide on the book, one movable assistant on every other entry.
   The chat route is local to this test; no model or private key is used. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.PORCELAIN_BASE||'http://127.0.0.1:31876/index.html';
const paths=['index.html','index.html#contents','index.html#intro','modules/home/index.html','modules/exhibitions/index.html','modules/exhibitions/centenary.html','modules/gallery/index.html','modules/ai/index.html','modules/library/index.html','modules/library/index.html?view=patterns#filters','modules/timeline/index.html'];
(async()=>{
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:1300,height:810},reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/api/health',route=>route.fulfill({json:{configured:true}}));
  await p.route('**/api/chat',route=>route.fulfill({json:{answer:'问答测试成功'}}));
  let size;
  for(const path of paths){
   const fixed=path.startsWith('index.html#');
   const timeline=path.includes('/timeline/');p.setDefaultTimeout(timeline?60000:12000);
   if(timeline)await p.setViewportSize({width:895,height:610});
   await p.goto(new URL(path,base).href,{waitUntil:'domcontentloaded'});
   const q=p.locator('#qing');await q.waitFor();
   assert.deepEqual(await p.locator('#museum-links a span').allTextContents(),['纸上窑火','制瓷工艺','AI 制瓷工坊','云游展馆','青花纹样库']);
   assert.equal(await p.locator('#museum-links [aria-current=page]').count(),1);
   await p.waitForSelector('#qing-map-key');
   assert.ok(await p.isHidden('#qing-map'));
   assert.equal(await q.locator('.qing-ask').innerText(),'双击问 AI');
   assert.deepEqual(await p.locator('#qing-map nav a').evaluateAll(links=>links.map(a=>a.href)),await p.locator('#museum-links a').evaluateAll(links=>links.map(a=>a.href)));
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
   await q.dblclick();await p.waitForSelector('#xq-assistant.open #xq-panel');
   if(path==='modules/ai/index.html'){
    await p.click('#xq-quick button:first-child');await p.waitForSelector('#xq-body .ai:text("泥顶")');
    await p.click('#xq-quick [data-map]');await p.waitForSelector('#qing-map');
    await p.click('#qing-map .qm-chat');await p.waitForSelector('#xq-assistant.open #xq-panel');
   }
   await p.fill('#xq-input','现在在哪？');await p.keyboard.press('Enter');await p.waitForSelector('#xq-body .ai:text("问答测试成功")');
   await p.locator('#xq-close').click();await p.evaluate(()=>localStorage.removeItem('qing:rest'));
   console.log(path, fixed?'fixed':'movable', 'guide, consistent size, simulated reply: OK');
  }
  await p.close();
  const phone=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  phone.on('pageerror',e=>errors.push(e.message));phone.setDefaultTimeout(14000);
  await phone.route('**/api/**',r=>r.fulfill({json:{configured:false}}));
  await phone.clock.install();
  const q=phone.locator('#qing'),tip=phone.locator('.qing-nudge');
  const visit=async path=>{await phone.goto(new URL(path,base).href);await phone.waitForSelector('#qing-map-key');await q.waitFor()};
  const idle=()=>phone.clock.fastForward(24500);
  await visit('index.html');assert.ok(await phone.isVisible('.qing-welcome'));
  await phone.tap('#qing-map-key');await idle();assert.ok(await tip.isHidden());
  assert.match(await phone.innerText('.qm-next'),/翻开目录/);assert.equal(await phone.locator('#qing-map nav a').count(),5);
  assert.match(await phone.innerText('.qm-chat'),/双击小青唤起 AI/);
  await phone.keyboard.press('Escape');await idle();assert.match(await tip.innerText(),/翻开目录/);
  assert.ok(await phone.isVisible('.open-volume.qing-next-action'));
  await phone.tap('.qing-ask');await phone.waitForSelector('#xq-assistant.open #xq-panel');assert.ok(await tip.isHidden());
  await phone.tap('#xq-close');await idle();assert.ok(await tip.isHidden(),'do not repeat the same instruction');
  await visit('index.html#intro');await idle();assert.match(await tip.innerText(),/帆船/);assert.equal(await phone.locator('.qing-bubble').evaluate(el=>getComputedStyle(el).opacity),'1');
  await visit('modules/ai/index.html');await phone.tap('#myWorks');await idle();assert.ok(await tip.isHidden());
  await phone.tap('#closeArchive');await idle();assert.match(await tip.innerText(),/泥顶/);
  await phone.tap('[data-value=梅瓶]');assert.ok(await tip.isHidden());await idle();assert.match(await tip.innerText(),/去绘青/);
  await phone.tap('#next');await phone.tap('#coCreate');await phone.fill('#wish','雨后');await idle();assert.ok(await tip.isHidden(),'never interrupt typing');
  await phone.tap('#qing-map-key');assert.match(await phone.innerText('.qm-next'),/生成纹样图片/);
  await phone.uncheck('#qing-map input');await phone.tap('#qing-map .qm-top button');await idle();assert.ok(await tip.isHidden());
  await visit('modules/home/index.html');assert.ok(!await phone.isChecked('#qing-map input'));await idle();assert.ok(await tip.isHidden());
  await phone.tap('#qing-map-key');await phone.check('#qing-map input');await phone.tap('#qing-map .qm-top button');await idle();assert.match(await tip.innerText(),/昌江/);
  await phone.tap('.qing-ask');await phone.waitForSelector('#xq-assistant.open #xq-panel');await idle();assert.ok(await tip.isHidden());
  await visit('index.html');assert.equal(await phone.locator('.qing-welcome').count(),0);
  console.log('Mobile: first welcome, book & atelier hints, quiet mode, typing/dialog suppression and direct tap: OK');
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
