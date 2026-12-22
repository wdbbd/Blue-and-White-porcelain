/* Check every leaf while folding, crossing the binding, landing, and reversing
   a drag. Verify the ink actually drawn into each GPU face as well as CSS. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const base=process.env.PORCELAIN_BASE||'http://127.0.0.1:31876/index.html';
const ids=['intro','process','centenary','studio','motifs','hall','glossary'];
async function check(type){
 const css=type==='css';
 const browser=await chromium.launch({args:[type==='mesh'?'--enable-unsafe-swiftshader':'--disable-webgl']});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/api/health',r=>r.fulfill({json:{configured:false}}));
  // With only WebGL disabled the same geometry now runs on the 2-D canvas.
  // Also exercise the last-resort HTML renderer with both accelerators absent.
  if(css)await page.route('**/porcelain-raster.js*',r=>r.fulfill({contentType:'application/javascript',body:''}));
  await page.addInitScript(()=>{
   const draw=CanvasRenderingContext2D.prototype.drawImage;
   window.proofs=[];
   CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
    const result=draw.call(this,image,...args);
    if(/\/(press|wash)-\w+\.webp/.test(image.src||''))window.proofs.push([new URL(image.src).pathname.split('/').pop(),...args]);
    return result;
   };
  });
  await page.goto(base+'#intro');
  await page.waitForFunction(()=>window.inkStage?.binding==='open');
  for(const direction of [1,-1])for(let a=direction>0?0:6;a>=0&&a<=6;a+=direction){
   const b=a+direction;if(b<0||b>6)break;
   await page.evaluate(i=>inkStage.ready(i+1),a);
   await page.waitForTimeout(480);
   const left=Math.min(a,b),right=Math.max(a,b);
   const poses=[.08,.11,.19,.29,.34,.46,.59,.72,.84,.93,.84,.7,.46,.32,.17,.08,0];
   for(const [frame,t] of poses.entries()){
    const phase=await page.evaluate(({a,b,t,ids,left,right,css,type})=>{
     inkStage.draw(a+1,b+1,t);
     const stage=document.querySelector('.paper-theatre'),phase=stage.dataset.phase;
     const layers=id=>['wash','press'].map(prefix=>`${prefix}-${id}.webp`);
     function face(node,id,flat){
      const ground=getComputedStyle(node,'::after'),cut=getComputedStyle(node,'::before');
      if(!ground.backgroundImage.includes('wash-'+id+'.webp')||ground.opacity!=='1')throw Error('missing ground: '+id);
      if(flat&&(!cut.backgroundImage.includes('press-'+id+'.webp')||cut.opacity!=='1'))throw Error('missing impression: '+id);
     }
     for(const side of ['left','right']){
      const id=ids[phase==='turn'?(side==='left'?left:right):phase==='fold'?a:b];
      const beds=document.querySelectorAll(`.floor-panel.${side} .surface-band`);
      if(!beds.length)throw Error('missing leaf');
      for(const bed of beds)face(bed,id,phase==='turn');
     }
     const canvas=document.querySelector('.sheet-canvas');
     if(stage.hasAttribute('data-bed')===css)throw Error(type+': wrong rendering path at '+t);
     if(!css){
      if(canvas.hidden||canvas.parentNode.hidden)throw Error('blocks are missing from '+phase);
      if(canvas.parentNode.classList.contains('raster-sheet')!==(type==='raster'))throw Error('unexpected renderer');
      if(!document.elementFromPoint(855,570)?.closest('.page-bank,.floor-panel'))throw Error('cannot catch a moving leaf');
     }
     if(phase!=='turn')return phase;
     for(const part of document.querySelectorAll('.time-ribbon,.spring-vase'))if(part.offsetHeight&&getComputedStyle(part).visibility==='visible')throw Error('centenary cut pierces flying page');
     const mesh=document.querySelector('.curl-viewport').classList.contains('mesh-sheet');
     if(css&&mesh)throw Error('CSS test used WebGL');
     for(const [index,side,dx] of [[left,'recto',-450],[right,'verso',0]]){
      for(const image of layers(ids[index])){
       if(mesh){
        if(!window.proofs.some(([src,x,y,w,h])=>src===image&&x===dx&&y===0&&w===900&&h===600))throw Error('missing GPU ink: '+image);
       }else{
        const nodes=document.querySelectorAll('.curl-side.'+side);
        if(!nodes.length)throw Error('missing curl bands');
        const cover=getComputedStyle(nodes[0],'::before').backgroundImage.includes('jiangxi-hotel-photocard');
        if(cover!==(ids[index]==='centenary'&&side==='verso'))throw Error('exposed back of the exhibition card');
        for(const n of nodes){const style=getComputedStyle(n,'::before');if(!style.backgroundImage.includes(image)||style.opacity!=='1')throw Error('missing curl ink: '+image);}
       }
      }
     }
     return mesh?'mesh':'css';
    },{a,b,t,ids,left,right,css,type});
    if(frame===6&&!css)assert.equal(phase,'mesh','WebGL unavailable or not ready for '+a+' to '+b);
    if(process.env.PORCELAIN_SHOTS&&(frame===4||frame===7)){
     await page.screenshot({path:path.join(process.env.PORCELAIN_SHOTS,`${type}-${a}-${b}-${frame}.jpg`),quality:95});
    }
   }
   await page.evaluate(({a,css})=>{
    inkStage.ready(a+1);
    if(document.querySelector('.paper-theatre[data-phase],.theatre-pages[inert],.turn-strips:not([hidden])'))throw Error('did not restore live paper');
    if(!!document.querySelector('.paper-theatre[data-bed]')===css)throw Error('lost the landing surface');
   },{a,css});
   console.log(type,ids[a],'=>',ids[b],'and scrub back: OK');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
}
(async()=>{for(const path of ['mesh','raster','css'])await check(path);})().catch(e=>{console.error(e);process.exitCode=1});
