/* Set PORCELAIN_BASE to a served index.html. Optional PORCELAIN_FILE exercises
   the double-clickable offline copy too. Playwright is a test dependency only. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const base=process.env.PORCELAIN_BASE||'http://127.0.0.1:8963/index.html';
const ready=(p,id)=>p.waitForFunction(id=>window.inkStage?.binding==='open'&&document.querySelector('.spread.shown')?.id===id&&!document.querySelector('#book.is-turning'),id);
const stop=(p,face)=>p.waitForFunction(f=>document.querySelector('.louver-mount')?.dataset.face===f,face);
const tab=p=>p.getByRole('slider',{name:'推拉纸签，切换龙纹'}), pct=async p=>Number(await tab(p).getAttribute('aria-valuenow'));
const near=(n,target,delta=3)=>assert.ok(Math.abs(n-target)<=delta,`expected ${target} ± ${delta}, got ${n}`);
async function pick(p){const r=await tab(p).boundingBox(),d=await p.locator('.louver-probe').evaluateAll(ns=>{const [a,b]=ns.map(n=>n.getBoundingClientRect());return [b.x-a.x,b.y-a.y];});
 const s={x:r.x+r.width*.5,y:r.y+r.height*.5};assert.equal(await p.evaluate(q=>!!document.elementFromPoint(q.x,q.y)?.closest('.louver-tab'),s),true,'pull tab hit');return {s,at:t=>({x:s.x+d[0]*t,y:s.y+d[1]*t}),d};}
const along=(g,px)=>g.at(px/Math.hypot(...g.d));
const angle=d=>Math.atan2(d[1],d[0])*180/Math.PI;
async function diagonal(p,g){
  const rail=await p.locator('.rail-top').evaluate(r=>{const ends=[0,1].map(x=>{const n=document.createElement('i');n.style.cssText=`position:absolute;left:${100*x}%;top:0;width:0;height:0;pointer-events:none`;r.append(n);const box=n.getBoundingClientRect();n.remove();return box;});return [ends[1].x-ends[0].x,ends[1].y-ends[0].y];});
  const tilt=angle(rail);assert.ok(tilt>7&&tilt<17,`window should face the reader with a slight downward slope to the right, got ${tilt}°`);near(angle(g.d),tilt,4);
}
// Compare against the projected fore-edge, not the viewport box. A handle can
// be on screen but hanging off the paper, especially in a narrow portrait view.
async function pageFit(p){
  const fit=await p.evaluate(()=>{
    const stock=window.PorcelainDragonPrint, leaf=window.PorcelainPaper, panel=document.querySelector('.floor-panel.right');
    const tip=panel.querySelector('.louver-tongue'), rack=panel.querySelector('.louver-rack');
    const point=(parent,x,y)=>{const dot=document.createElement('i');dot.style.cssText=`position:absolute;left:${x}px;top:${y}px;width:0;height:0;pointer-events:none`;parent.append(dot);const box=dot.getBoundingClientRect();dot.remove();return box;};
    const a=point(panel,leaf.W,0),b=point(panel,leaf.W,leaf.H),edge=y=>a.x+(y-a.y)*(b.x-a.x)/(b.y-a.y);
    const clearance=[[.9,0],[1,.19],[1,.81],[.9,1]].map(([u,v])=>{const t=point(tip,tip.offsetWidth*u,tip.offsetHeight*v);return edge(t.y)-t.x;});
    const src=new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${stock.plate()}</svg>`,'image/svg+xml');
    const folded=src.querySelector(`svg[x="${stock.X}"][y="${stock.Y}"]`);
    return {gap:Math.min(...clearance),ink:stock.IW,leaf:leaf.W,frame:rack.offsetWidth,closedW:Number(folded?.getAttribute('width')),closedH:Number(folded?.getAttribute('height')),openH:stock.IH};
  });
  assert.ok(fit.gap>=0,`exposed tip crosses page edge by ${-fit.gap}px`);
  assert.ok(fit.ink/fit.leaf>=.67&&fit.ink/fit.frame>=.90,'wide artwork, not wider blank rails');
  assert.equal(fit.closedW,fit.ink);assert.equal(fit.closedH,fit.openH);
}
// The corner of each pair of pierced gussets must meet at every page angle;
// all three marked points on the paper keep their true stock-space distances.
async function checkSupports(p){const samples=await p.evaluate(()=>{
  const read=()=>[...document.querySelectorAll('.gusset-page')].map(bottom=>{
    const top=bottom.nextElementSibling, matrix=n=>new DOMMatrixReadOnly(getComputedStyle(n).transform),a=matrix(bottom),b=matrix(top);
    const point=(m,x,y)=>new DOMPoint(x,y).matrixTransform(m),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
    const k=point(a,90*1.29,50*1.29),j=point(b,90*1.29,50*1.29);return {gap:dist(k,j),edge:dist(point(a,118*1.29,0),point(a,0,0)),diag:dist(j,point(b,0,0)),rise:k.z-point(a,0,0).z,heel:point(a,118*1.29,0)};});
  const all=[];for(const pos of [0,.105,.21,.14,.04,0]){window.inkStage.draw(3,4,pos);all.push(read());}window.inkStage.ready(3);return all;
 });for(const [i,pair] of samples.entries()){assert.equal(pair.length,2);for(const s of pair){assert.ok(s.gap<.57,'both leaves share the crease');near(s.edge,118*1.29,.02);near(s.diag,1.29*Math.hypot(90,50),.02);if(i===0)assert.ok(s.rise>40);if(i===2)near(s.rise,0,.02);}}
 assert.equal(await p.locator('.louver-shoe-hem').count(),2);assert.equal(await p.locator('.louver-glue-sole').count(),6);assert.equal(await p.locator('.louver-stay').count(),0);}
const move=(p,q,steps=1)=>p.mouse.move(q.x,q.y,{steps});
const pose=p=>p.locator('.theatre-world').evaluate(e=>e.style.transform);
(async()=>{const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});try{
  const errors=[],bad=[];
  const watch=p=>{p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&/porcelain-|dragon-|book-ink-/.test(r.url()))bad.push(r.url());});};
  const p=await browser.newPage({viewport:{width:1440,height:900}});watch(p);await p.goto(base+'#history');await ready(p,'history');await p.waitForTimeout(920);
  const cue=p.locator('.louver-pull-cue');assert.equal(await cue.textContent(),'右拉看白龙→');
  await cue.click();await stop(p,'white');assert.match(await cue.textContent(),/左推看青龙/);
  const cr=await cue.boundingBox(),start={x:cr.x+cr.width/2,y:cr.y+cr.height/2},cd=(await pick(p)).d;
  await move(p,start);await p.mouse.down();await move(p,{x:start.x-cd[0]*.55,y:start.y-cd[1]*.55},7);await p.mouse.up();near(await pct(p),45);
  assert.equal(new URL(p.url()).hash,'#history');await tab(p).press('Home');await stop(p,'blue');
  await checkSupports(p);assert.equal(await p.locator('.floor-panel.right .louver-mount').count(),1);assert.equal(await p.locator('.floor-panel.left .card-cloud-dragon-jar').count(),1);
  assert.equal(await p.locator('#history .folio-study-images img').count(),2);assert.match(await p.locator('.chapter-portal').getAttribute('href'),/timeline/);
  const world=await pose(p),g=await pick(p);await diagonal(p,g);await move(p,g.s);await p.mouse.down();await move(p,g.at(.31),9);near(await pct(p),31);
  await p.waitForTimeout(220);near(await pct(p),31);await move(p,g.at(.75),7);near(await pct(p),75);await move(p,g.at(.47),7);await p.mouse.up();
  const held=await pct(p);near(held,47);await p.waitForTimeout(460);assert.equal(await pct(p),held,'no snap after release');assert.equal(await pose(p),world);assert.equal(new URL(p.url()).hash,'#history');
  const lift=await p.locator('.louver-mount').evaluate(n=>parseFloat(n.style.getPropertyValue('--lv-lift')));assert.ok(lift>30,'real open air between frame and liner');
  const r=await pick(p);await move(p,r.s);await p.mouse.down();await move(p,r.at(1.8),7);near(await pct(p),100,0);await move(p,r.at(1.54),5);near(await pct(p),74);await p.mouse.up();
  await tab(p).click();await stop(p,'blue');await p.waitForFunction(()=>document.querySelector('.louver-tab').getAttribute('aria-valuenow')==='0');
  await tab(p).focus();await p.keyboard.press('ArrowRight');near(await pct(p),10,0);await p.keyboard.press('End');near(await pct(p),100,0);await pageFit(p);await p.keyboard.press('Home');near(await pct(p),0,0);
  await p.keyboard.press('Space');await p.waitForFunction(()=>document.querySelector('.louver-tab').getAttribute('aria-valuenow')==='100');
  assert.equal(new URL(p.url()).hash,'#history');
  // Turn by dragging the paper window itself, not its tab. Pause while the
  // easel tucks, abort, and demand the identical white face and camera again.
  const frame=await p.locator('.rail-top').boundingBox(),q={x:frame.x+frame.width*.5,y:frame.y+frame.height*.5};
  assert.ok(await p.evaluate(q=>!!document.elementFromPoint(q.x,q.y)?.closest('.floor-panel.right'),q));
  await move(p,q);await p.mouse.down();await move(p,{x:q.x-53,y:q.y},9);
  await p.waitForFunction(()=>document.querySelector('.paper-theatre').dataset.phase==='fold');
  assert.ok(await p.locator('.louver-tab').isDisabled());await p.waitForTimeout(160);await move(p,q,7);await p.mouse.up();await ready(p,'history');near(await pct(p),100,0);
  await move(p,q);await p.mouse.down();await move(p,{x:q.x-370,y:q.y},14);await p.mouse.up();await ready(p,'blessings');assert.equal(await p.locator('.louver-mount').count(),0);
  await p.locator('.chapter-numbers [href="#history"]').click();await ready(p,'history');near(await pct(p),100,0);assert.equal(await tab(p).count(),1);
  await p.mouse.move(35,405);await p.mouse.down();await p.mouse.move(101,436,{steps:7});await p.mouse.up();await p.waitForTimeout(300);const orb=await pose(p);assert.notEqual(orb,world);
  await p.mouse.wheel(0,-140);await p.waitForTimeout(320);assert.notEqual(await pose(p),orb);const rotated=await pick(p);await move(p,rotated.s);await p.mouse.down();await move(p,rotated.at(-.46),9);await p.mouse.up();near(await pct(p),54);assert.equal(new URL(p.url()).hash,'#history');
  await p.locator('.return-cover').click();await p.waitForFunction(()=>window.inkStage.binding==='closed');await p.locator('.open-volume').click();await ready(p,'intro');assert.equal(await p.locator('.louver-mount').count(),0);
  const m=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});watch(m);await m.goto(base+'#history');await ready(m,'history');
  const cdp=await m.context().newCDPSession(m),touch=(type,q)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:q?[{...q,id:1}]:[]});
  const mc=m.locator('.louver-pull-cue');await mc.tap();await stop(m,'white');await mc.tap();await stop(m,'blue');assert.equal(await mc.locator('.louver-cue-arrow').evaluate(n=>getComputedStyle(n).animationName),'none');
  const t=await pick(m);await diagonal(m,t);await touch('touchStart',t.s);await touch('touchMove',along(t,16));await touch('touchEnd');near(await pct(m),53,5);
  const t2=await pick(m);await touch('touchStart',t2.s);await touch('touchMove',along(t2,5));await touch('touchCancel');const partial=await pct(m);assert.ok(partial>52&&partial<95);await m.waitForTimeout(150);assert.equal(await pct(m),partial);await tab(m).tap();near(await pct(m),0,0);await tab(m).tap();near(await pct(m),100,0);await pageFit(m);
  for(const size of [{width:320,height:568},{width:844,height:390}]){await m.setViewportSize(size);await m.waitForTimeout(130);await pageFit(m);const g=await pick(m);assert.ok(g.s.x>0&&g.s.x<size.width&&g.s.y>0&&g.s.y<size.height);assert.ok(await m.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}
  await m.locator('.read-chapter').tap();const caption=m.locator('#history .folio-sources[open]');assert.equal(await caption.locator('p').first().isVisible(),true);assert.equal(await caption.getByRole('link').count(),2);await m.locator('.dismiss-chapter').tap();
  if(process.env.PORCELAIN_FILE){await p.goto(pathToFileURL(process.env.PORCELAIN_FILE).href+'#history');await ready(p,'history');await p.waitForTimeout(950);await tab(p).click();await stop(p,'white');}
  assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);console.log('OK: stock and folded print width, pull clearance, rail/tab diagonal, drag, hold, reverse, overshoot, re-grab, keyboard, touch/cancel, reduced motion, paper turns, orbit/zoom, chapter link, cover, mobile fit and optional offline opening.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
