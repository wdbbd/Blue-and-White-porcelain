/* Run against the local site, e.g. PORCELAIN_BASE=http://127.0.0.1:8963/index.html.
   Playwright is only needed for this regression check, not to use the website. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.PORCELAIN_BASE||'http://127.0.0.1:8963/index.html';
const ids=['intro','centenary','decoding','history','blessings','motifs','composition','studio'];
const wait=(p,id)=>p.waitForFunction(id=>window.inkStage?.binding==='open'&&document.querySelector('#book-deck>.shown')?.id===id&&!document.querySelector('#book.is-turning'),id,{timeout:20000});
const atCover=p=>p.waitForFunction(()=>window.inkStage?.binding==='closed');
async function grip(p,selector){return p.evaluate(selector=>{const n=document.querySelector(selector),r=n.getBoundingClientRect();for(const u of [.65,.4,.31,.8])for(const v of [.65,.47,.75,.35]){const x=r.x+r.width*u,y=r.y+r.height*v,e=document.elementFromPoint(x,y);if(e?.closest(selector)&&!e.closest('a,button'))return {x,y};}throw Error('missing grip '+selector);},selector);}
async function drag(p,{x,y},delta){await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+delta,y,{steps:12});await p.mouse.up();}
async function pull(p,dist){const r=await p.locator('.paper-pull').boundingBox();await drag(p,{x:r.x+r.width*.55,y:r.y+r.height*.5},dist);}
(async()=>{const b=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});try{
 const errors=[],bad=[];
 const p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(new URL(base).origin))bad.push([r.status(),r.url()]);});
 await p.goto(base);await atCover(p);assert.equal(await p.locator('.plate-credit').isVisible(),false);
 await drag(p,await grip(p,'.page-bank.left'),-160);await wait(p,'intro');
 await drag(p,await grip(p,'.floor-panel.right'),-280);await wait(p,'centenary');
 await p.locator('.chapter-numbers [href="#decoding"]').click();await wait(p,'decoding');
 const before=await p.locator('.theatre-world').evaluate(n=>n.style.transform),tab=p.locator('.paper-pull');
 await pull(p,155);assert.equal(await tab.getAttribute('aria-expanded'),'true');await p.waitForTimeout(300);await pull(p,-155);assert.equal(await tab.getAttribute('aria-expanded'),'false');assert.equal(new URL(p.url()).hash,'#decoding');
 assert.equal(before,await p.locator('.theatre-world').evaluate(n=>n.style.transform));await tab.focus();await p.keyboard.press('Enter');assert.equal(await tab.getAttribute('aria-expanded'),'true');await p.keyboard.press('ArrowLeft');assert.equal(await tab.getAttribute('aria-expanded'),'false');assert.equal(new URL(p.url()).hash,'#decoding');
 await drag(p,await grip(p,'.floor-panel.left'),295);await wait(p,'centenary');
 await p.mouse.move(35,392);await p.mouse.down();await p.mouse.move(110,365,{steps:8});await p.mouse.up();await p.waitForTimeout(300);const orb=await p.locator('.theatre-world').evaluate(n=>n.style.transform);assert.notEqual(orb,before);await p.mouse.wheel(0,-130);await p.waitForTimeout(350);assert.notEqual(orb,await p.locator('.theatre-world').evaluate(n=>n.style.transform));
 await p.locator('.return-cover').click();await atCover(p);assert.equal(new URL(p.url()).hash,'');console.log('Animated cover, paper drag, isolated tab drag, keyboard, orbit, zoom and return: OK.');
 await p.emulateMedia({reducedMotion:'reduce'});
 const toc=p.getByRole('navigation',{name:'立体书目录'});
 assert.equal(await toc.getByRole('link').count(),ids.length);
 for(const [i,id] of ids.entries()){
  const link=toc.getByRole('link').nth(i),spread=p.locator('#'+id),note=link.locator('.toc-note');
  assert.equal(await link.getAttribute('href'),'#'+id);
  assert.equal(await link.locator('.toc-name').innerText(),await spread.getAttribute('data-title'));
  const text=await note.innerText();assert.ok(text.trim());assert.equal(text,await spread.getAttribute('data-toc-note'));
  if(i===3){await link.focus();await p.keyboard.press('Enter');}else{await note.click();}
  await wait(p,id);assert.equal(new URL(p.url()).hash,'#'+id);const d=await p.evaluate(()=>{const spread=document.querySelector('.spread.shown');return {q:spread.dataset.prompt,label:document.querySelector('.stage-caption strong').textContent,guide:document.querySelector('.margin-copy').textContent,notes:[...document.querySelectorAll('.field-note .margin-entries > li')].map(li=>li.querySelector('p').textContent),href:spread.querySelector('.spread-portal')?.href};});const outside={centenary:'窗格怎样变成边纹？'};assert.equal(d.label,outside[id]||d.q);assert.equal(d.notes.length,3);assert.equal(new Set(d.notes).size,3);assert.ok(d.guide.length>14&&d.notes.every(note=>note.length>14));
  if(id==='intro'){
   assert.equal(d.label,'昌南里大碗');assert.match(text,/昌南里大碗/);assert.match(d.guide,/湖田窑.*斗笠碗/);
   assert.equal(await p.locator('.chapter-name').textContent(),'瓷都地标');
   assert.match(d.notes[0],/碗口直径约 80 米.*建筑高约 40 米/);assert.match(d.notes[1],/倒扣.*斗笠/);assert.match(d.notes[2],/日用器.*陶瓷展/);
   const detail=await spread.textContent();assert.match(detail,/直径约 80 米.*高约 40 米/);assert.match(detail,/三个专业展厅/);
   const sources=await spread.locator('.folio-sources a').evaluateAll(links=>links.map(a=>new URL(a.href).hostname));
   assert.deepEqual(sources,['local.cctv.com','www.thepaper.cn']);
   assert.doesNotMatch([text,detail,...d.notes].join(' '),/米菲|瓷兔|缠枝莲|世界最大/);
  }
  const slips=p.locator('.stage-caption .caption-actions');assert.equal(await slips.locator('.read-chapter').count(),1);
  assert.equal(await p.locator('.plate-copy').textContent(),await p.locator('.spread.shown figcaption b').textContent());
  assert.equal(await p.locator('.plate-label i').textContent(),String(ids.indexOf(id)+1).padStart(2,'0'));
  if(d.href){const r=await slips.locator('.read-chapter').boundingBox(),a=await slips.locator('a').boundingBox();assert.ok(Math.abs(a.width-r.width)<1&&Math.abs(a.height-r.height)<1&&Math.abs(a.x-r.x)<1&&r.y+r.height<a.y,'matching slips, reading first');}
  if(id==='centenary'){const key=p.locator('.folio-help summary');await key.focus();await p.keyboard.press('Enter');assert.equal(await p.locator('.gesture-list dd:visible').count(),4);await p.keyboard.press('Escape');assert.equal(await p.locator('.folio-help').getAttribute('open'),null);}
  await p.locator('.read-chapter').click();assert.equal(await p.locator('#book').isVisible(),true);assert.equal(await p.locator('.shown .folio-sources').evaluate(n=>n.open),true);await p.keyboard.press('Escape');assert.equal(await p.locator('.read-chapter').getAttribute('aria-expanded'),'false');
  const a=p.locator('.chapter-portal');assert.equal(await p.locator('.theatre-world a').count(),0,'no chapter entry on the paper');assert.equal(await a.isVisible(),Boolean(d.href));
  if(id==='history')assert.ok(await p.locator('.stage-caption > strong').evaluate(h=>h.clientHeight<=2*parseFloat(getComputedStyle(h).lineHeight)+1),'the guide question should fit in two lines');
  if(d.href){assert.equal(await a.evaluate(a=>a.href),d.href);const bounds=await a.evaluate(a=>{const r=a.getBoundingClientRect(),para=document.querySelector('.margin-copy').getBoundingClientRect(),paper=document.querySelector('.theatre-pages').getBoundingClientRect(),foot=document.querySelector('.plate-credit').getBoundingClientRect();return r.top>para.bottom&&r.right<paper.left&&r.bottom<foot.top;});assert.ok(bounds,'destination in the lower left margin: '+id);await Promise.all([p.waitForURL(d.href,{waitUntil:'commit'}),a.click({timeout:5000})]);await p.goBack({waitUntil:'domcontentloaded'});await wait(p,id);}
  if(i%2){await p.locator('.return-cover').click();}else{await p.goBack();}await atCover(p);assert.equal(new URL(p.url()).hash,'');
 }
 console.log('All eight linked contents entries and their notes, the reading panel and four lower-left destinations: OK.');
 const m=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});m.on('pageerror',e=>errors.push(String(e)));await m.goto(base);await atCover(m);await m.locator('.cover-toc-jump').tap();await m.locator('.toc-list a[href="#decoding"] .toc-note').tap();await wait(m,'decoding');assert.equal(await m.evaluate(()=>scrollY),0);await m.locator('.study-key').tap();assert.equal(await m.locator('.paper-pull').getAttribute('aria-expanded'),'true');await m.locator('.study-key').tap();assert.equal(await m.locator('.paper-pull').getAttribute('aria-expanded'),'false');
 for(const size of [{width:320,height:568},{width:390,height:844},{width:820,height:1180},{width:844,height:390}]){await m.setViewportSize(size);await m.waitForTimeout(80);const z=await m.evaluate(()=>{const rect=s=>{const b=document.querySelector(s).getBoundingClientRect();return{x:b.x,y:b.y,w:b.width,h:b.height}};return{l:rect('.stage-caption'),r:rect('.field-note'),n:rect('.book-nav'),c:rect('.read-chapter'),w:document.documentElement.scrollWidth};});assert.ok(z.r.h>0&&z.r.y+z.r.h<=z.n.y+1);assert.ok(z.l.h>0&&z.c.y+z.c.h<=z.n.y+2);assert.ok(z.w<=size.width+1);}
 console.log('Phone tap control and responsive notes: OK.');assert.deepEqual(errors,[]);const homeErrors=bad.filter(([_,url])=>!url.includes('/modules/'));assert.deepEqual(homeErrors,[]);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
