/* Exercise both directions, including the full ninth beat and the handoff
   into the paper notes. Check the actual projected vessel, not just its canvas. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=new URL('modules/gallery/index.html',process.env.PORCELAIN_BASE||'http://127.0.0.1:31876/index.html').href;
(async()=>{
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
 try{
  for(const [width,height] of [[1900,950],[1440,834],[1366,695],[390,844],[320,568],[844,390],[568,320]]){
   const phone=width<=880,portrait=width<height;
   const page=await browser.newPage({viewport:{width,height},isMobile:phone,hasTouch:phone,reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(6200);
   await page.route('https://**',r=>r.abort());await page.route('**/api/health',r=>r.fulfill({json:{configured:false}}));
   await page.goto(url);await page.waitForSelector('#nav');await page.waitForSelector('.panel.on',{state:'attached'});
   await page.evaluate(()=>{
    const original=THREE.Mesh.prototype.onBeforeRender;
    THREE.Mesh.prototype.onBeforeRender=function(renderer,scene,camera,...rest){
     THREE.Mesh.prototype.onBeforeRender=original;
     window.projectedVessel=()=>{
      const rect=document.getElementById('scene').getBoundingClientRect();
      const view=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      const bounds=new THREE.Box2(),v=new THREE.Vector3();
      scene.traverse(mesh=>{
       if(!mesh.isMesh||!(Array.isArray(mesh.material)||mesh.geometry.type==='CylinderGeometry'))return;
       const points=mesh.geometry.attributes.position,transform=new THREE.Matrix4().multiplyMatrices(view,mesh.matrixWorld);
       for(let j=0;j<points.count;j++){
        v.fromBufferAttribute(points,j).applyMatrix4(transform);
        bounds.expandByPoint(v);
       }
      });
      return {left:(1+bounds.min.x)*rect.width/2,top:(1-bounds.max.y)*rect.height/2,bottom:(1-bounds.min.y)*rect.height/2};
     };
     return original.call(this,renderer,scene,camera,...rest);
    };
   });
   const scroll=async n=>page.evaluate(n=>{const t=document.getElementById('track').getBoundingClientRect();scrollTo({top:scrollY+t.top+t.height*n/8,behavior:'instant'});},n);
   for(const i of [0,1,2,3,4,5,6,7,8,8.45,8.99,9,9.28,10.12,9.28,8.99,8.45,8,7,6,5,4,3,2,1,0]){
    await scroll(i<8?i+.45:i);
    if(i<8)await page.waitForFunction(i=>document.querySelector('#stageui.on')&&document.querySelectorAll('.step')[i].matches('.on[aria-current=step]'),i);
    else await page.waitForFunction(()=>document.getElementById('final').style.opacity==='1'&&!document.querySelector('#stageui.on'));
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const data=await page.evaluate(()=>{
     const box=s=>document.querySelector(s).getBoundingClientRect();
     const {top,bottom}=box('.panels'),steps=box('.steps'),hud=box('.hud'),canvas=box('#scene'),copy=box('.final .copy');
     return {top,bottom,start:steps.top,nav:box('#nav').height,steps:steps.bottom,ht:hud.top,hb:hud.bottom,
      art:window.projectedVessel(),right:steps.right,copyRight:copy.right,copyTop:copy.top,copyBottom:copy.bottom,hint:box('.turnhint').top,
      stride:box('#track').height/8,between:document.body.classList.contains('between-scenes'),
      overflow:document.documentElement.scrollWidth-innerWidth,visible:document.querySelector('#stageui.on')!==null,
      final:getComputedStyle(document.getElementById('final')).opacity,end:canvas.bottom,notes:box('#craft').top,entry:box('#final').top};
    });
    const msg=`${width}x${height} stage ${i} ${JSON.stringify(data)}`;
    assert.ok(data.overflow<=1,msg);
    if(i<8){
     assert.ok(data.visible&&data.start>=data.nav&&data.final==='0',msg);
     assert.ok(data.art.top>=data.nav&&data.art.bottom<=height,msg);
     assert.ok(portrait?data.art.top>=data.hb&&data.art.bottom<=data.top:data.art.left>data.right,msg);
     assert.ok(portrait?data.steps<=data.ht+1&&data.hb+65<=data.top:data.steps<=data.top+1&&data.bottom<=data.ht+1,msg);
     assert.ok(data.hb<=height+1&&data.bottom<=height+1,msg);
     if(i===3&&(!phone||portrait)){
      if(phone)await page.locator('#tpaint').tap();
      await page.waitForSelector('#scene.paintable');
      const x=width*(portrait?.5:.68),y=portrait?(data.top+data.hb)*.5:height*.55;
      if(phone)await page.touchscreen.tap(x,y);else{await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+16,y+8,{steps:4});await page.mouse.up();}
      await page.waitForFunction(()=>document.getElementById('ticks').textContent.includes('1 笔'));
      await page.locator('[data-act=undo]').click();assert.match(await page.locator('#ticks').textContent(),/0 笔/);
      if(phone)await page.locator('#tpaint').tap();
     }
    }else{
     assert.ok(!data.visible&&data.final==='1'&&Math.abs(data.end-data.entry-height)<2&&data.end<=data.notes+2,msg);
     assert.ok(Math.abs(data.notes-height-(9-i)*data.stride)<2,msg);
     if(i<=9){
      assert.ok(Math.abs(data.entry)<1&&data.notes>=height-1&&data.art.top>data.nav&&data.art.bottom<data.hint,msg);
      assert.ok(data.copyTop>data.nav&&data.copyBottom<=height,msg);
      if(!portrait)assert.ok(Math.abs(data.copyTop+data.copyBottom-height)<2&&data.copyRight<data.art.left,msg);
     }else{
      assert.ok(Math.abs(data.end-data.notes)<1,msg);
      if(i===9.28)assert.ok(data.between,msg);
     }
    }
   }
   await page.locator('.step').nth(6).click();await page.waitForSelector('.step:nth-child(7).on');
   await scroll(8);await page.locator('#replay').click();await page.waitForSelector('.step:first-child.on');
   assert.deepEqual(errors,[]);console.log(`${width}x${height}: both directions, vessel clearance, final hold, step selector and replay OK`);await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
