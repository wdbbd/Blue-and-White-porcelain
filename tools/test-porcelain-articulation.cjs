/* Exercise the actual CSS transforms, not an animation timer. A fully folded
   insert must move as ink with the curl, never as an upright DOM plane. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({reducedMotion:'reduce'});
  await p.goto((process.env.PORCELAIN_BASE||'http://127.0.0.1:31876/index.html')+'#intro');
  const result=await p.evaluate(async()=>{
   const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
   const matrix=n=>new DOMMatrix(getComputedStyle(n).transform);
   let frames=0,gap=0,minHeight=Infinity,drift=0;
   const check=(ok,msg)=>{if(!ok)throw new Error(msg);};
   const ids=['intro','process','centenary','studio','motifs','hall','glossary'];
   const keys=['.kiln-touch','.process-tab',null,'.pot-turn','.reel-grip','.door-touch','.neck-grip'];
   for(const [i,id] of ids.entries()){
    if(!keys[i])continue;
    inkStage.ready(i+1);
    if(id==='glossary')while(!$('.repair-field[data-joined]'))await new Promise(requestAnimationFrame);
    if(['intro','process','hall'].includes(id))$(keys[i]).click();else $(keys[i]).dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}));
    const to=i===6?5:i+1;
    const snapshots=[];
    for(const reverse of [false,true])for(let step=0;step<=23;step++){
     const k=reverse?23-step:step;inkStage.draw(i+1,to+1,k/100);
     if(k===23){check($('.mechanism').hidden,'a rigid insert remains over the curling bank');continue;}
     const matrices=all('.spread-bed .cut-stock').map(n=>Array.from(matrix(n).toFloat64Array())).flat();
     if(!reverse)snapshots[k]=matrices;
     else matrices.forEach((v,j)=>drift=Math.max(drift,Math.abs(v-snapshots[k][j])));
     for(const fin of all('.mechanism .scored-fin')){
      const m=matrix(fin);minHeight=Math.min(minHeight,m.m43,m.m43-fin.offsetHeight*m.m23);
     }
     if(id==='process'){
      const strips=all('.process-step');check(strips.length===6,'six concertina strips');
      strips.forEach((n,j)=>{const m=matrix(n),a=m.transformPoint({x:0,y:0,z:0}),b=m.transformPoint({x:0,y:n.offsetHeight,z:0});
       minHeight=Math.min(minHeight,a.z,b.z);check(Math.abs(Math.hypot(a.y-b.y,a.z-b.z)-43)<.005,'strip length changed');
       if(j){const prev=matrix(strips[j-1]).transformPoint({x:0,y:43,z:0});gap=Math.max(gap,Math.hypot(a.y-prev.y,a.z-prev.z));}
      });
     }
     if(id==='hall'&&k>=8)for(const n of all('.blue-wing'))check(Math.abs(matrix(n).m13)<.001,'door not latched before folding');
     if(id==='motifs'&&k>=8)for(const n of all('.scroll-return'))check(Math.abs(matrix(n).m13)<.001,'scroll still standing');
     frames++;
    }
    inkStage.draw(i+1,to+1,.51);
    check(!$('.mechanism:not([hidden])'),'upright insert on moving paper');inkStage.ready(i+1);
   }
   return {frames,gap,minHeight,drift};
  });
  assert.ok(result.minHeight>=0);assert.ok(result.gap<.3);assert.ok(result.drift<.01);console.log('CSS hinges, thickness, folds and reverse path:',result);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
