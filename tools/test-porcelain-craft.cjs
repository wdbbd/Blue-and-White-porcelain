/* Use the real hit planes and the book's navigation. Touch events, like mouse
   drags, must never leak through to a page turn or a camera movement. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.PORCELAIN_BASE||'http://127.0.0.1:31876/index.html';
async function exercise(page,id,touch=false){
 const at=async(sel,u=.5,v=.5)=>{
  const b=await page.locator(sel).boundingBox();assert.ok(b,sel);
  return {x:b.x+b.width*u,y:b.y+b.height*v};
 };
 const tap=sel=>touch?page.locator(sel).tap():page.locator(sel).click();
 async function drag(...points){
  const cdp=touch?await page.context().newCDPSession(page):null;
  const send=(type,p)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:p?[p]:[]});
  let a=await points.shift();
  if(touch)await send('touchStart',a);else{await page.mouse.move(a.x,a.y);await page.mouse.down();}
  for(const point of points){
   const b=await point;
   if(touch)for(let i=1;i<=6;i++)await send('touchMove',{x:a.x+(b.x-a.x)*i/6,y:a.y+(b.y-a.y)*i/6});
   else await page.mouse.move(b.x,b.y,{steps:7});
   a=b;
  }
  // Release at rest. An instant CDP fling consumes the next navigation tap.
  if(touch){await page.waitForTimeout(160);await send('touchEnd');await cdp.detach();}else await page.mouse.up();
 }
 const angle=()=>page.locator('.theatre-world').evaluate(n=>n.style.transform),pose=await angle();
 if(id==='studio'){
  const grip=page.locator('.pot-turn');
  assert.equal(await page.locator('.clay-grip,.gauge-grip,.clay-rule').count(),0);
  assert.equal(await page.locator('.body-strip').count(),9);
  assert.match(await grip.getAttribute('aria-label'),/梅瓶 · 靛青/);
  await drag(at('.pot-turn',.4),at('.pot-turn',.89));
  await page.waitForSelector('.pot-turn:not([aria-busy])[aria-label*="玉壶春瓶"]');
  await tap('.swatch[aria-label$="青碧"]');
  assert.match(await grip.getAttribute('aria-label'),/玉壶春瓶 · 青碧/);
  assert.equal(await page.locator('.swatch[aria-pressed=true]').getAttribute('aria-label'),'整瓶试色：青碧');
  await drag(at('.wheel-grip',.84,.74),at('.wheel-grip',.43,.74));
  await page.waitForSelector('.pot-turn:not([aria-busy])[aria-label*="梅瓶 · 青碧"]');
 }else if(id==='motifs'){
  await tap('.reel-grip');assert.equal(await page.locator('.reel-grip').getAttribute('aria-valuetext'),'缠枝莲');
  await drag(at('.reel-grip',.11),at('.reel-grip',.38));
  await page.waitForSelector('.reel-grip[aria-valuetext="海水江崖"]');
  assert.ok(await page.evaluate(()=>FolioArt.patterns.every((p,i)=>!!FolioCuts[p[3]]&&(i!==1||p[3]==='seaCliff'))));
  await drag(at('.reel-grip',.38),at('.reel-grip',.65));
  await page.waitForSelector('.reel-grip[aria-valuetext="云龙"]');
  const rub=(x,y)=>at('.ink-rub',x,y);
  await tap('.ink-rub');assert.equal(await page.locator('.ink-rub').getAttribute('data-coverage'),'0');
  await drag(rub(.25,.23),rub(.70,.23),rub(.2,.52),rub(.81,.52),rub(.3,.75),rub(.7,.75));
  await page.waitForSelector('.ink-rub[data-done="true"][data-coverage="100"]');
 }else if(id==='glossary'){
  assert.equal(await page.locator('#terms-index,.open-index,.seal-index,.mark-key,.press-seal,.collector-leaf :is(button,a)').count(),0);
  assert.doesNotMatch(await page.locator('body').innerText(),/查词|辞典|术语索引|问典/);
  assert.equal(await page.locator('.collector-seal').count(),7);
  assert.equal(await page.locator('.chapter-portal').isVisible(),false);
  await tap('.neck-grip');assert.equal(await page.locator('.repair-field').getAttribute('data-joined'),'0');
  for(const [j,sel] of ['.neck-grip','.foot-grip'].entries()){
   await drag(at(sel),at('.repair-ghost',.5,j?.79:.235));
   await page.waitForSelector(`.repair-field[data-joined="${j+1}"]`);
   assert.equal(await page.locator('.gold-line:not([hidden])').count(),j+1);
  }
  await page.waitForFunction(()=>document.querySelectorAll('.theatre-fin.paper-bloom:not([hidden])').length===2);
  await page.waitForSelector('#qing [role=status]:text("云龙瓶拼好了")');
  assert.equal(await page.locator('.repair-halo.lit').count(),2);
 }else throw Error('Unexpected chapter '+id);
 assert.equal(new URL(page.url()).hash,'#'+id);assert.equal(await angle(),pose);
}
module.exports=exercise;
if(require.main===module)(async()=>{
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
 try{
  for(const touch of [false,true]){
   const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1512,height:896},isMobile:touch,hasTouch:touch,reducedMotion:touch?'reduce':'no-preference'});
   p.setDefaultTimeout(7000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.route('**/api/health',r=>r.fulfill({json:{configured:false}}));
   const tap=sel=>touch?p.locator(sel).tap():p.locator(sel).click();
   const ready=async id=>{
    await p.waitForSelector(`#qing[data-at=${id}]:not(.departing):not(.walking)`);
    await p.waitForSelector(`.chapter-numbers [href="#${id}"][aria-current=page]`);
    await p.waitForSelector(`.paper-theatre[data-chapter=${id}]:not([data-phase]) .spread-bed:not([inert])`);
   };
   await p.goto(base+'#studio');
   for(const id of ['studio','motifs','glossary']){
    if(id==='glossary'){await tap('#next-page');await ready('hall');}
    if(id!=='studio')await tap('#next-page');await ready(id);await exercise(p,id,touch);
    console.log(touch?'touch':'mouse',id,'OK');
   }
   assert.equal(await p.locator('#next-page').isDisabled(),true);
   assert.match(await p.locator('.collector-leaf').getAttribute('aria-label'),/工坊、纹样、展馆、合卷/);
   await tap('#prev-page');await ready('hall');await tap('#next-page');await ready('glossary');
   await p.waitForSelector('.repair-field[data-joined="2"]');await p.waitForSelector('#qing [role=status]:text("拼好了")');
   await tap('#qing');await p.waitForSelector('#xq-assistant.open #xq-panel');await tap('#xq-close');
   await tap('.return-cover');await p.waitForSelector('#qing[data-at=cover]');assert.equal(new URL(p.url()).hash,'');
   await p.goto(base+'#glossary');await p.reload();await ready('glossary');
   await p.waitForSelector('.repair-field[data-joined="0"]');
   assert.match(await p.locator('.collector-leaf').getAttribute('aria-label'),/工坊、纹样、展馆、合卷/);
   if(process.env.PROOF)await p.screenshot({path:`${process.env.PROOF}tail-${touch?'phone':'desktop'}.jpg`,quality:93});
   assert.deepEqual(errors,[]);await p.close();console.log('Reopen, chat, cover and reading marks: OK');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
