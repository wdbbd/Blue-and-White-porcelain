/* Functional checks on the actual transformed controls, both chat paths and
   travelling sheets. PORCELAIN_BASE points to the root book, not a gallery. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.PORCELAIN_BASE||'http://127.0.0.1:31876/index.html';
const exercise=require('./test-porcelain-craft.cjs');
const ids=['intro','process','centenary','studio','motifs','hall','glossary'];
(async()=>{
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
 try{
 const errors=[];
 const p=await browser.newPage({viewport:{width:1440,height:900}});
 p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.message));
 p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(new URL(base).origin))errors.push(r.url());});
 const shot=async name=>{if(process.env.PROOF)await p.screenshot({path:process.env.PROOF+name+'.jpg',quality:93});};
 const click=s=>p.locator(s).click();const hold=ms=>p.waitForTimeout(ms);
 const arrived=async id=>{await p.waitForSelector(`#qing[data-at=${id}]:not(.departing):not(.walking)`);await hold(270);};
 await p.route('**/api/health',r=>r.fulfill({json:{configured:false}}));
 await p.goto(base);await arrived('cover');assert.equal(await p.locator('.contents-page a:visible').count(),0);
 const at=await p.locator('.jar-clasp').boundingBox();await p.mouse.click(at.x+at.width/2,at.y+at.height/2);
 await arrived('contents');assert.equal(await p.locator('.contents-page a:visible').count(),7);
 assert.equal(await p.evaluate(()=>PorcelainFolio.seals),0);await shot('frontispiece');
 await click('.contents-page [href="#intro"]');
 const links=[];
 for(const [i,id] of ids.entries()){
  if(i)await click('#next-page');await arrived(id);console.log(id,await p.locator('#qing [role=status]').innerText());
  assert.equal(new URL(p.url()).hash,'#'+id);assert.equal(await p.locator('.field-note li').count(),3);
  assert.equal(await p.locator('.spread.shown .spread-portal').count(),1);
  const href=await p.locator('.spread.shown .spread-portal').getAttribute('href');links.push(href);
  assert.equal(await p.locator('.chapter-portal').getAttribute('href'),id==='glossary'?null:href);
  if(!href.startsWith('#')){const response=await p.request.head(new URL(href,base).href);assert.ok(response.ok(),href);}
  await shot(id+'-ready');
  if(id==='intro'){await click('.kiln-touch');await p.waitForSelector('.river-night .mechanism.night');await hold(880);assert.equal(await p.locator('.kiln-treasure,.mini-jar').count(),0);}
  if(id==='process'){
   const r=await p.locator('.process-tab').boundingBox();await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();await p.mouse.move(r.x+r.width/2,r.y+182,{steps:12});await p.mouse.up();await hold(600);
   assert.equal(await p.locator('.process-tab').getAttribute('aria-expanded'),'true');
   await p.waitForSelector('#qing[data-scene-action=hot]');
   await click('#qing');await click('#xq-quick button:first-child');await p.waitForSelector('#xq-body .xq-msg.me');assert.match(await p.locator('#xq-body').innerText(),/纸签/);await click('#xq-close');
  }
  if(id==='hall'){await click('.door-touch');await hold(700);assert.equal(await p.locator('.door-touch').getAttribute('aria-expanded'),'true');await p.waitForSelector('#qing[data-scene-action=inside]');}
  if(['studio','motifs','glossary'].includes(id))await exercise(p,id);
  if(id==='glossary'){
   assert.equal(href,'#');await p.waitForSelector('#qing[data-scene-action=bow]');await click('#qing');await p.waitForSelector('#xq-assistant.open #xq-panel');await click('#xq-close');
   assert.equal(await p.evaluate(()=>PorcelainFolio.seals),127);
  }
  await shot(id+'-used');
 }
 assert.equal(new Set(links).size,7);await click('.return-cover');await arrived('cover');
 await p.unroute('**/api/health');await p.route('**/api/health',r=>r.fulfill({json:{configured:true}}));let body;
 await p.route('**/api/chat',r=>{body=r.request().postDataJSON();return r.fulfill({json:{answer:'模拟服务返回：双扉'}});});
 await p.goto(base+'#hall');await p.reload();await p.waitForFunction(()=>window.LIB_AI?.online());await arrived('hall');await p.locator('#qing').dblclick();await p.waitForSelector('#xq-assistant.open #xq-panel');await p.fill('#xq-input','现在怎么进去？');await p.press('#xq-input','Enter');await p.getByText(/模拟服务返回/).waitFor();assert.match(body.context.join(' '),/青花门/);assert.equal(body.question,'现在怎么进去？');
 // The museum is now a walk-through hall and an illustrated anniversary preview.
 for(const link of links.filter(url=>url.includes('modules/exhibitions/'))){
  await p.goto(new URL(link,base).href);const special=link.includes('centenary');
  if(!special)await p.waitForSelector('#loading',{state:'hidden'});
  await p.waitForSelector(special?'main figure img':'#stage');await click('#qing-map-key');
  assert.match(await p.locator('.qm-next').innerText(),special?/拱窗/:/用户共创区/);
  await p.keyboard.press('Escape');
  if(special)assert.equal(await p.locator('main figure').count(),2);
  else{
   await click('#openPlan');await p.waitForSelector('#planDialog[open]');
   assert.equal(await p.locator('#planImage img').evaluate(n=>n.naturalWidth),940);
   await click('#planImage [data-destination=centenary]');
   await p.waitForSelector('body[data-room=centenary]');
   assert.match(await p.innerText('#communityOpen'),/建军百年/);
   await click('#jumps [data-jump=tsy]');await p.waitForFunction(()=>/唐宋元/.test(document.querySelector('#zone').textContent));
   assert.match(await p.innerText('#communityOpen'),/大厅/);
  }
  await hold(500);await shot(special?'room-special':'room-main');
 }
 assert.deepEqual(errors,[]);console.log('7 different entries, 21 notes, moving guide, interactive pages, offline answers and simulated online route: OK');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
