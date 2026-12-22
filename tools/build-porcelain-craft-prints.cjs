/* Bake the same hinged stock into the two texture banks for each curling leaf. */
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const base=process.env.PORCELAIN_BASE||'http://127.0.0.1:31876/index.html';
(async()=>{
 const browser=await chromium.launch({args:['--disable-webgl']});
 try{
  const page=await browser.newPage({viewport:{width:900,height:600},deviceScaleFactor:1.5,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e));
  await page.route('**/api/health',r=>r.fulfill({json:{configured:false}}));
  await page.goto(base+'#centenary');await page.waitForFunction(()=>!!window.inkStage);
  // The moving sheet only carries blank outlines. Reading progress belongs
  // to the live leaf, not to the browser session that baked these prints.
  await page.evaluate(()=>Object.defineProperty(window.PorcelainFolio,'seals',{value:0}));
  await page.addStyleTag({content:`html:before,html:after,body:before,body:after,body>:not(#art){display:none!important}
   html.scene-edition,html.scene-edition body{margin:0!important;padding:0!important;background:transparent!important;width:900px!important;height:600px!important;overflow:hidden!important}
   #art{position:absolute;inset:0;transform-style:preserve-3d;transform-origin:0 0;transform:translateZ(210px) matrix3d(1,0,0,0,0,1,0,0,0,-.62,1,0,0,4,0,1)}
   #art.hall{transform:translateZ(210px) matrix3d(1,0,0,0,0,1,0,0,0,-.88,1,0,0,0,0,1)}
   #art.special{transform:none}#art .spread-bed{left:0!important;transform:none!important;visibility:visible!important}
   #art :is(.die-shadow,.crease-print,.cut-shade,.pull-arrow,.repair-arrow){display:none!important}
   #art .scroll-return{display:none}
   #art *{animation:none!important;transition:none!important}`});
  const requested=process.argv.slice(2);
  for(const id of ['centenary','studio','motifs','hall','glossary']){
   if(requested.length&&!requested.includes(id))continue;
   const i=await page.evaluate(id=>[...document.querySelectorAll('#book-deck>.spread')].findIndex(n=>n.id===id),id);
   await page.evaluate(i=>{document.getElementById('art')?.remove();inkStage.ready(i);},i);
   await page.waitForTimeout(490);
   await page.evaluate(({i,id})=>{
    const special=id==='centenary';
    if(id!=='hall')inkStage.draw(i,id==='glossary'?i-1:i+1,special?.25:.086);
    const art=document.createElement('div');art.id='art';if(special)art.className='special';else if(id==='hall')art.className='hall';
    for(const original of document.querySelectorAll(special?'.time-ribbon,.spring-vase':'.spread-bed')){
     const n=original.cloneNode(true);n.hidden=false;
     if(special){n.style.transform='none';if(original.closest('.floor-panel.right'))n.style.left=parseFloat(n.style.left)+450+'px';}
     const source=original.querySelectorAll('canvas');
     n.querySelectorAll('canvas').forEach((c,j)=>c.getContext('2d').drawImage(source[j],0,0));art.append(n);
    }
    document.body.append(art);
   },{i,id});
   await page.waitForTimeout(320);if(errors.length)throw errors[0];
   const raw=await page.screenshot({omitBackground:true});
   const payload=await page.evaluate(async raw=>{
    const im=new Image();im.src='data:image/png;base64,'+raw;await im.decode();
    const c=document.createElement('canvas');c.width=im.width;c.height=im.height;
    const g=c.getContext('2d');g.drawImage(im,0,0);
    const frame=g.getImageData(0,0,c.width,c.height);let n=0;
    for(let i=3;i<frame.data.length;i+=4){if(frame.data[i]<=24)frame.data[i]=0;else n++;}
    if(n<40000||n>.65*c.width*c.height)throw Error('unexpected print area '+n);
    g.putImageData(frame,0,0);return c.toDataURL('image/webp',.91).split(',')[1];
   },raw.toString('base64'));
   fs.writeFileSync(path.join(__dirname,`../web/assets/img/hall/folio/press-${id}.webp`),Buffer.from(payload,'base64'));console.log('printed',id);
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
