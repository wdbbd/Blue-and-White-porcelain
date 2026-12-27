/* Isolated provider + storage: exercise the actual gateway without making paid AI requests. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process');
const root=process.env.PORCELAIN_BASE||'http://127.0.0.1:31876/index.html',url=new URL('modules/ai/index.html',root).href,dir=fs.mkdtempSync(path.join(os.tmpdir(),'atelier-test-'));
const key='porcelain:atelier:collection:1',calls=[],errors=[];
let score=79,service;
const vision=process.argv.includes('vision');
// The same measured work must always fire the same way in both clients and gateway.
const glaze=require('../web/modules/ai/atelier-glaze.js'),design=require('../web/modules/ai/atelier-design.js');
const base={...design.initial(),...design.preset('宫碗'),coated:1};
assert.ok(glaze.assess(base,1280,1280).passed);
// A stroke on a fitting should not wet the body or another fitting, even when
// their projections overlap. Auto-pour must finish the remaining surfaces.
for(const form of ['茶壶','水壶','执壶','盖罐','马克杯']){
 const work={...design.initial(),...design.preset(form)},mesh=design.fittings(work);
 for(const region of mesh.regions){
  const m={...work},field=glaze.create(m,mesh),vertex=Math.floor((region.first+region.last)/2);
  const [x,y,z]=mesh.pos.slice(3*vertex,3*vertex+3);
  for(let i=0;i<15;i++){field.manual({surface:{name:region.name,x,y,z}},1/60);field.tick(1/60);}
  assert.ok(m.coated>0&&m.coated<.5);assert.ok(m.partCoat[vertex]>.9);
  assert.ok(m.partCoat.every((n,i)=>!n||i>=region.start&&i<region.end));assert.ok(!m.coatGrid.some(Boolean));
 }
 const field=glaze.create(work,mesh);
 for(let i=0;i<400&&work.coated<1;i++){
  if(i<278)field.turn((2.5-i*glaze.turnSpeed/(120*Math.PI))%1,1/60);
  field.tick(1/60);
 }
 assert.equal(work.coated,1);assert.equal(work.partCoat,undefined);assert.equal(work.coatGrid,undefined);
}
assert.equal(design.glazeColor(base),design.glazes[base.glaze]);
assert.ok(design.isWork(base));
for(const glazeMix of [{s:0,l:101,h:120},{s:'75',l:60,h:30},{h:-41,s:25,l:60},'red'])assert.ok(!design.isWork({...base,glazeMix}));
for(const [defect,patch,peak=1280] of [
 ['cold',{},960],['crack',{walls:Array(15).fill(2)}],['bare',{coated:.85}],['thin',{dose:.3}],['pool',{dose:1}],['hot',{},1380]
]){
 const fault=glaze.assess({...base,...patch},Math.min(1280,peak),peak).issues.find(i=>i.type===defect);
 assert.ok(fault?.effect.length>10&&fault.remedy.length>10&&fault.label&&Number.isInteger(fault.step));
 assert.match(fault.detail,/\d+.*(mm|%|℃)/);
}
const emptyParts={spout:[],handle:[],lid:[]};
const pot={form:'梨形茶壶',height:9.5,radii:[3.7,4.28,5.75,6.5,6.92,7.03,7,6.82,6.41,5.92,5.4,4.61,3.76,3.56,3.65],
 geometry:{spout:[[.9,.45,.19],[1.31,.51,.13],[1.23,.88,.081],[1.63,1,.07]],
 handle:[[-.66,.78,.14],[-1.66,1.1,.096],[-1.71,.27,.09],[-.99,.29,.061]],
 lid:[[1,0],[1.08,.04],[.99,.058],[.89,.075],[.55,.17],[.13,.18],[.1,.21],[.2,.26],[.18,.32],[0,.33]]}};
assert.throws(()=>design.readGeometry({...pot.geometry,lid:[[0,0],[0,1],[0,1],[0,2]]}));
assert.throws(()=>design.readGeometry({...pot.geometry,handle:Array(4000).fill([1,1,.2])}));
assert.equal(design.fittings({form:'茶壶',geometry:emptyParts}),null);
// Uploaded pre-change works remain renderable; new pots have a ceramic handle,
// a separately adjustable spout, and a lid even before they leave the wheel.
assert.equal(design.fittings({...base,...pot}).outlines.length,3);
assert.throws(()=>design.readHandleWidth({...base,handleWidth:1}));
for(const form of ['茶壶','水壶','执壶','马克杯']){
 const m={...base,...design.preset(form)},spec=design.handleSpec(m),original=design.fittings(m);
 for(const n of [-.5,NaN,'1',3])assert.throws(()=>design.readHandleWidth({...m,handleWidth:n}));
 for(const handleWidth of [spec.min,spec.max]){
  const work={...m,handleWidth},g=design.fittings(work);
  assert.equal(design.readHandleWidth(work),handleWidth);
  assert.ok(Math.abs(g.handlePath[24][4]*2-handleWidth)<1e-6);
  assert.notDeepEqual(g.outlines[0],original.outlines[0]);
  assert.deepEqual(g.outlines.slice(1),original.outlines.slice(1));
  assert.deepEqual(design.fittings(work,true).outlines,g.outlines);
  assert.ok(g.pos.every(Number.isFinite)&&g.normal.every(Number.isFinite));
  // Both end rings must still be seated on the body after changing diameter.
  for(const row of [0,g.handlePath.length-1])for(let i=0;i<32;i++){
   const j=(row*32+i)*3,[x,y,z]=g.pos.slice(j,j+3);
   assert.ok(Math.hypot(x,z)<design.radius(work.radii,(y-.035)/work.height));
  }
  if(form==='水壶')for(const [x,y] of g.outlines[0]){
   if(y>m.height&&y<m.height+.8)assert.ok(Math.abs(x)>m.radii.at(-1)*1.045);
  }
 }
}
for(const form of ['茶壶','水壶','执壶']){
 const m={...base,...design.preset(form)},first=design.fittings(m);
 assert.equal(first.outlines.length,3);
 assert.throws(()=>design.readSpout({...m,spout:{...m.spout,length:1e6}}));
 for(const p of [{length:3,bend:25,width:2.6,level:80},{length:10,bend:75,width:.8,level:130}]){
  m.spout=p;
  const g=design.fittings(m);assert.deepEqual(g.outlines[0],first.outlines[0]);assert.deepEqual(g.outlines[2],first.outlines[2]);
  assert.notDeepEqual(g.outlines[1],first.outlines[1]);assert.ok(g.pos.every(Number.isFinite)&&g.normal.every(Number.isFinite));
  assert.equal(g.spoutPath.at(-1)[4]*2,p.width);
  assert.notEqual(g.spoutPath[0][4],first.spoutPath[0][4]);
  const baseVertex=g.index[g.spoutRange[0]];
  for(let j=baseVertex*3;j<(baseVertex+32)*3;j+=3){
   const [x,y,z]=g.pos.slice(j,j+3);assert.ok(Math.hypot(x,z)<design.radius(m.radii,(y-.035)/m.height));
  }
 }
}
// Local ring sculpting is relative to the undeformed base and survives export.
for(const form of ['茶壶','水壶','执壶','马克杯']){
 const vessel={...base,...design.preset(form)},old=design.fittings(vessel);
 for(const part of vessel.spout?['handle','spout']:['handle']){
  const key=part+'Path',orig=old[key],ring=24;
  const sculpt=design.sculptStroke(vessel,part,ring,false,9)(0,0,.2);
  const work={...vessel,sculpt:{[part]:sculpt}};
  assert.equal(sculpt.length,49);assert.deepEqual(design.readSculpt(work),work.sculpt);
  assert.ok(sculpt[ring][2]>0);assert.ok(sculpt[ring-2][2]>0&&sculpt[ring-2][2]<sculpt[ring][2]);
  assert.deepEqual(sculpt[0],[0,0,0]);assert.deepEqual(sculpt.at(-1),[0,0,0]);
  for(const [i,n] of [[24,NaN],[24,'2'],[24,5],[0,.125],[36,Infinity]]){
   const table=structuredClone(sculpt);table[i][0]=n;assert.throws(()=>design.readSculpt({...work,sculpt:{[part]:table}}));
  }
  assert.throws(()=>design.readSculpt({...work,sculpt:{[part]:sculpt.slice(1)}}));
  const change=design.sculptStroke(work,part,ring,true,16)(part==='handle'?-.4:.4,.1,0);
  work.sculpt[part]=change;assert.deepEqual(change.map(p=>p[2]),sculpt.map(p=>p[2]));
  const full=design.fittings(work),outline=design.fittings(work,true);
  assert.notEqual(full[key][ring][0],orig[ring][0]);assert.ok(full[key][ring][4]>orig[ring][4]);
  assert.deepEqual(full[key][3],orig[3]);assert.deepEqual(full[key][45],orig[45]);
  assert.deepEqual(full.outlines,outline.outlines);assert.ok(full.normal.every(Number.isFinite));
  if(part==='spout'){
   const start=full.index[full.spoutRange[0]],z=j=>full.pos[3*(start+j*full.cols)+2];
   for(let i=0;i<49;i++)assert.ok(z(i)>0&&Math.abs(z(98-i)/z(i)-.67)<1e-6);
  }
 }
}
const paintings=[];let png;
const mock=http.createServer(async(req,res)=>{
 let body='';for await(const chunk of req)body+=chunk;
 const j=JSON.parse(body);
 if(req.url==='/v1/images/generations'){
  assert.equal(req.headers.authorization,'Bearer fixture-images');assert.equal(j.model,'fixture-paint');assert.equal(j.n,1);
  paintings.push(j.prompt);
  if(j.prompt.includes('慢响应'))await new Promise(r=>setTimeout(r,800));
  if(j.prompt.includes('地区限制')){res.writeHead(403);return res.end(JSON.stringify({error:{code:'unsupported_country_region_territory'}}));}
  if(j.prompt.includes('额度不足')){res.writeHead(429);return res.end(JSON.stringify({error:{type:'insufficient_quota'}}));}
  if(j.prompt.includes('授权失败')){res.writeHead(401);return res.end();}
  const image=j.prompt.includes('无图片')?{url:'http://127.0.0.1/never-fetch'}:{b64_json:png};
  res.writeHead(200,{'Content-Type':'application/json'});return res.end(JSON.stringify({data:[image]}));
 }
 assert.equal(req.url,'/v1/chat/completions');
 const [system,user]=j.messages.map(m=>m.content);calls.push({system,user});
 let reply={name:'江南一叶',meaning:'清风细雨',reason:'薄釉便于衬出青色。',glaze:'月白釉',gloss:55,dose:.65,target:1280};
  const grading=system.includes('评审');
  assert.equal(req.headers.authorization,grading&&vision?'Bearer fixture-vision':'Bearer test-only');
  assert.equal(j.model,grading&&vision?'fixture-eye':'fixture');
  if(grading){
   const proof=JSON.parse(vision?user[0].text:user);
   assert.equal(proof.inkMap.length,24);assert.ok(proof.inkMap.some(line=>line.trim()));assert.ok(proof.decorated);
   assert.equal(proof.fittings.handle.length,17);assert.equal(proof.fittings.spout.length,17);
   assert.ok(!body.includes('inkMask'));
   if(vision){
    assert.ok(!proof.views);assert.equal(user[1].type,'image_url');
    const image=user[1].image_url.url;assert.match(image,/^data:image\/jpeg;base64,\/9j\//);
    if(process.env.PORCELAIN_SHOTS)fs.writeFileSync(path.join(process.env.PORCELAIN_SHOTS,'qa-evidence.jpg'),Buffer.from(image.split(',')[1],'base64'));
   }else{
    assert.equal(proof.views.length,4);assert.ok(proof.views.every(v=>v.length===24&&v.join('').trim()));
    assert.ok(new Set(proof.views.map(v=>v.join(''))).size>=3);
   }
   assert.match(system,/达到 80 分/);
   reply={name:'白鹭秋水',scores:[28,32,score-60],reasons:['壶身圆润，手柄曲线连贯','纹样疏密有致，主次分明','胎釉厚度稳定，火候得当'],comment:'壁厚平滑，器足可收些。'};
  }
 res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({choices:[{message:{content:JSON.stringify(reply)}}]}));
});
async function setup(){
 await new Promise(r=>mock.listen(0,'127.0.0.1',r));
 service=spawn(process.execPath,[path.resolve(__dirname,'../web/server.js')],{windowsHide:true,env:{...process.env,AI_HOST:'127.0.0.1',AI_IMAGE_PROXY:'',AI_REVIEW_MODEL:vision?'fixture-eye':'',AI_REVIEW_BASE_URL:`http://127.0.0.1:${mock.address().port}/v1`,AI_REVIEW_API_KEY:'fixture-vision',AI_IMAGE_API_KEY:'fixture-images',AI_IMAGE_MODEL:'fixture-paint',AI_IMAGE_BASE_URL:`http://127.0.0.1:${mock.address().port}/v1`,AI_API_KEY:'test-only',AI_MODEL:'fixture',AI_BASE_URL:`http://127.0.0.1:${mock.address().port}/v1`,KILN_STORAGE:dir,PORT:'32768'}});
 service.stderr.on('data',d=>console.error(String(d)));await new Promise((r,j)=>{service.once('error',j);service.stdout.once('data',r);service.once('exit',()=>j(Error('Gateway unavailable')))});
}
async function shot(p,n){if(process.env.PORCELAIN_SHOTS)await p.screenshot({path:path.join(process.env.PORCELAIN_SHOTS,'qa-'+n+'.jpg'),quality:90,fullPage:true})}
async function visit(browser,online,other,phone=false){
 const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1440,height:820},isMobile:phone,hasTouch:phone,reducedMotion:'reduce'});p.setDefaultTimeout(16500);
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 await p.route('**/api/**',async r=>{
  const pathname=new URL(r.request().url()).pathname;
  if(online&&r.request().url().includes(':8787/'))return r.continue({url:r.request().url().replace(':8787/',':32768/')});
  return r.fulfill({status:pathname==='/api/health'?200:503,json:{configured:false}});
 });
 await p.goto(other||url);if(!other){await p.waitForSelector('#height');assert.ok(await p.isHidden('#mentor'));assert.ok(await p.isHidden('#coCreate'));}
 return p;
}
async function drag(p,coords){
 const b=await p.locator('#clayStage').boundingBox(),xy=([x,y])=>[b.x+b.width*x,b.y+b.height*y];
 await p.mouse.move(...xy(coords[0]));await p.mouse.down();for(const v of coords.slice(1))await p.mouse.move(...xy(v),{steps:5});await p.mouse.up();
}
async function fire(p,temp){
 await p.locator('#bellows').focus();await p.keyboard.down('Space');await p.waitForFunction(t=>document.querySelector('#thermometer').value>=t,temp);await p.keyboard.up('Space');await p.click('#next');await p.waitForSelector('#atelier[data-step="4"]');
}
// Read the visible base from the rendered pixels, not just the CSS box around the canvas.
async function pedestal(p){
 return p.locator('#clayStage').evaluate(async el=>{
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const source=el.querySelector('canvas'),{width,height}=source;
  const tmp=Object.assign(document.createElement('canvas'),{width,height});
  const c=tmp.getContext('2d');c.drawImage(source,0,0);
  const rgba=c.getImageData(0,0,width,height).data;
  let left=width,right=0,bottom=0;
  for(let y=Math.floor(height*.78);y<height;y++)for(let x=0;x<width;x++){
   if(rgba[(y*width+x)*4+3]<210)continue;
   left=Math.min(left,x);right=Math.max(right,x);bottom=Math.max(bottom,y);
  }
  const rect=el.getBoundingClientRect();
  return [rect.left,rect.top,width,height,left,right,bottom];
 });
}
async function zoomed(p,fixed,ratio){
 const now=await pedestal(p),width=a=>a[5]-a[4]+1;
 assert.ok(Math.abs(width(now)/width(fixed)-ratio)<.022,`${width(now)} vs ${width(fixed)} at ${ratio}`);
 assert.ok(Math.abs(now[5]+now[4]-now[2])<4);
}
async function manual(b){
 const p=await visit(b,false);assert.ok(await p.isDisabled('#next'));assert.ok(await p.isHidden('#wish'));assert.equal(calls.length,0);
 const fixed=await pedestal(p);assert.ok(fixed[5]>fixed[4]);
 await drag(p,[[.51,.71],[.54,.52]]);assert.ok(+await p.inputValue('#height')>16);assert.deepEqual(await pedestal(p),fixed);
 assert.equal(await p.getAttribute('#clayStage','data-solid'),'true');assert.ok(await p.isDisabled('#next'));
 await p.click('#undoKey');assert.equal(await p.inputValue('#height'),'13');
 await drag(p,[[.47,.555],[.47,.68]]);const partial=+await p.getAttribute('#clayStage','data-opening');assert.ok(partial>25&&partial<65);assert.ok(await p.isDisabled('#next'));
 await p.click('#undoKey');assert.equal(await p.getAttribute('#clayStage','data-opening'),'0');await p.click('#redoKey');
 await drag(p,[[.48,.555],[.48,.81]]);assert.equal(await p.getAttribute('#clayStage','data-opening'),'100');assert.ok(await p.isEnabled('#next'));
 await p.click('[data-value=泥团]');await p.click('[data-mode=wall]');assert.equal(await p.getAttribute('#clayStage','data-solid'),'true');
 await p.click('[data-mode=outline]');await drag(p,[[.53,.58],[.65,.63],[.61,.74]]);assert.ok(await p.isDisabled('#next'));await p.click('[data-value=泥团]');
 await drag(p,[[.5,.92],[.61,.46]]);assert.equal(await p.inputValue('#height'),'13');assert.deepEqual(await pedestal(p),fixed);
 for(const n of ['宫碗','茶杯','压手杯','浅盘','梅瓶']){await p.click(`[data-value=${n}]`);assert.ok(await p.isEnabled('#next'));assert.deepEqual(await pedestal(p),fixed);if(n==='浅盘')await shot(p,'plate')}
 await p.click('[data-value=压手杯]');await p.click('#zoomIn');await zoomed(p,fixed,1.28);await p.click('#zoomRead');assert.deepEqual(await pedestal(p),fixed);
 await p.locator('#clayStage').hover({position:{x:207,y:255}});await p.mouse.wheel(0,-154);
 await p.waitForFunction(()=>document.querySelector('#clayStage').dataset.zoom==='1.27');await zoomed(p,fixed,1.27);
 assert.equal(await p.inputValue('#height'),'5.6');await p.click('#zoomRead');assert.deepEqual(await pedestal(p),fixed);
 for(const [id,cm] of [['height',16.3],['diameter',25],['height',3],['height',36],['diameter',14]]){
  const slider=p.locator('#'+id);
  await slider.evaluate((el,value)=>{el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));},cm);
  assert.equal(+await slider.inputValue(),cm);assert.deepEqual(await pedestal(p),fixed);
 }
 await p.click('[data-value=梅瓶]');
 await p.click('#reference');assert.equal(await p.locator('#specimens img').count(),Object.keys(design.references).length);await p.locator('#specimens img').evaluateAll(a=>Promise.all(a.map(i=>i.decode())));await p.click('#closeReference');
 // On a non-clay preset the visible contrast of the throwing ridges should fall.
 const relief=async()=>p.locator('#clayStage canvas').first().evaluate(async c=>{
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const t=document.createElement('canvas');t.width=c.width;t.height=c.height;
  const x=t.getContext('2d');x.drawImage(c,0,0);const data=x.getImageData(Math.floor(c.width*.5),Math.floor(c.height*.29),6,Math.floor(c.height*.43)).data;
  let d=0;for(let i=24;i<data.length;i+=4)d+=Math.abs(data[i]-data[i-24]);return d;
 });
 await p.click('[data-mode=smooth]');const ridges=await relief();await p.click('[data-action=smooth]');assert.ok(await relief()<ridges*.65);await p.click('[data-value=梅瓶]');
 await p.click('[data-mode=outline]');await drag(p,[[.55,.15],[.6,.4],[.65,.51],[.59,.83]]);await p.click('[data-mode=smooth]');await p.click('[data-action=smooth]');await p.click('[data-value=梅瓶]');
 await p.click('[data-mode=wall]');const old=await p.inputValue('#wall');await drag(p,[[.64,.51],[.59,.51]]);assert.ok(+await p.inputValue('#wall')>+old);assert.deepEqual(await pedestal(p),fixed);await p.click('#undoKey');
 await p.click('[data-mode=shape]');await p.click('#orbit');await drag(p,[[.15,.36],[.8,.57]]);assert.ok(+await p.getAttribute('#clayStage','data-pitch')>25);await p.click('#zoomIn');assert.equal(await p.innerText('#zoomRead'),'128%');await p.click('#zoomRead');
 await p.click('#next');await p.fill('#wish','画一只小鱼');await p.click('#consult');await p.waitForSelector('#consult:enabled');await p.waitForSelector('#aiMessage:not(:empty)');
 assert.match(await p.innerText('#aiMessage'),/图片生成服务/);assert.ok(await p.isHidden('#proposal'));assert.equal(await p.inputValue('#wish'),'画一只小鱼');assert.ok(await p.isDisabled('#next'));
 // Browse the live archive even when generation is unavailable. Cancelling must not edit the pot.
 const patterns=require('../web/assets/data/manifest.json').patterns;
 await p.click('#openPatterns');await p.waitForSelector('#applyPattern:enabled');
 assert.equal(await p.locator('.prints button').count(),8);
 assert.deepEqual((await p.locator('[data-pattern]').evaluateAll(cards=>cards.map(b=>b.dataset.pattern))).sort(),patterns.map(p=>p.img).sort());
 await p.click('[data-era="明"]');await p.fill('#patternSearch','找不到的纹样');assert.ok(await p.isDisabled('#applyPattern'));
 await p.fill('#patternSearch','云鹤');await p.waitForSelector('#applyPattern:enabled');await shot(p,'patterns');
 await p.keyboard.press('Escape');assert.ok(await p.isDisabled('#next'));await p.click('#openPatterns');await p.click('#applyPattern');
 assert.equal(await p.getAttribute('#clayStage','data-tool'),'select');assert.ok(await p.isVisible('#stampSize'));
 await p.click('#undoKey');assert.ok(await p.isDisabled('#next'));await p.click('#redoKey');assert.ok(await p.isEnabled('#next'));
 assert.equal(paintings.length,0);await p.click('[data-mode=select]');await p.click('[data-value=鱼藻]');await p.keyboard.press('Control+c');await p.keyboard.press('Control+v');await p.click('[data-mode=draw]');await drag(p,[[.48,.44],[.52,.55]]);await p.click('[data-mode=erase]');await drag(p,[[.46,.5],[.49,.53]]);
 await p.click('#next');await p.click('[data-value=影青釉]');await p.click('#pour');await p.waitForFunction(()=>document.querySelector('#coat').value===100);await shot(p,'glaze');await p.click('#next');await fire(p,960);
 await p.click('#explain');assert.match(await p.innerText('#problems'),/欠火/);assert.match(await p.innerText('#symptom'),/灰雾/);assert.match(await p.innerText('#reason'),/℃/);assert.match(await p.innerText('#verdict'),/下一窑/);await shot(p,'failure');await p.click('#retryStep');await fire(p,1256);await p.waitForSelector('#artName');
 await p.fill('#artName','春池');await p.click('[data-action=save]');const item=await p.evaluate(k=>JSON.parse(localStorage.getItem(k))[0],key);assert.equal(item.model.name,'春池');assert.equal(item.model.strokes.length,5);assert.equal(item.model.result.passed,true);
 assert.match(item.model.strokes[0].art.name,/云鹤纹/);assert.ok(item.model.strokes[0].art.inkMask);
 assert.ok(await p.evaluate(k=>KilnDesign.isWork(JSON.parse(localStorage.getItem(k))[0].model),key));
 await p.click('#myWorks');assert.ok(await p.isVisible('#cards figure'));await p.click('#closeArchive');
 for(const [action,ext] of [['download','png'],['svg','svg'],['glb','glb'],['obj','obj']]){
  const [download]=await Promise.all([p.waitForEvent('download'),p.click(`[data-action=${action}]`)]);
  const data=fs.readFileSync(await download.path());assert.equal(download.suggestedFilename(),'春池.'+ext);assert.ok(data.length>2000);
  if(action==='glb'){
   assert.equal(data.toString('ascii',0,4),'glTF');assert.equal(data.readUInt32LE(8),data.length);
   const doc=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)));assert.ok(Math.abs(doc.accessors[0].max[1]-.31)<.001);assert.equal(doc.images[0].mimeType,'image/jpeg');
   if(process.env.PORCELAIN_SHOTS)fs.writeFileSync(path.join(process.env.PORCELAIN_SHOTS,'qa.glb'),data);
  }
 }
 await p.close();console.log('Hand building, offline, stamps, firing failure and repair, download: OK');
}
async function online(b){
 const p=await visit(b,true);
 // The only bitmap supplied by the fixture is an unmistakable offset ring.
 png=await p.evaluate(()=>{
  const c=Object.assign(document.createElement('canvas'),{width:512,height:512}),ctx=c.getContext('2d');
  ctx.fillStyle='white';ctx.fillRect(0,0,512,512);ctx.strokeStyle='#123f80';ctx.lineWidth=33;ctx.beginPath();ctx.arc(230,250,165,0,Math.PI*2);ctx.stroke();
  return c.toDataURL().split(',')[1];
 });
 const ask=async(q,ok=true)=>{await p.fill('#wish',q);await p.click('#consult');await p.waitForSelector('#consult:enabled',{state:'attached'});await p.waitForSelector(ok?'#proposal:not([aria-busy])':'#aiMessage:not(:empty)')};
 assert.ok(await p.isHidden('#spoutTools'));
 await p.click('[data-value=水壶]');assert.ok(await p.isVisible('#spoutTools'));await shot(p,'kettle');
 await p.locator('#handle-width').press('End');assert.equal(await p.inputValue('#handle-width'),'2.4');
 await p.locator('#spout-width').press('Home');assert.equal(await p.inputValue('#spout-width'),'0.8');
 await p.click('#resetHandle');assert.equal(await p.inputValue('#handle-width'),'1.1');assert.equal(await p.inputValue('#spout-width'),'0.8');
 await p.click('#reference');await p.click('#specimens [data-form=执壶]');assert.ok(await p.isHidden('#wish'));await p.click('#decline');
 await p.click('[data-value=茶壶]');await shot(p,'teapot');const fixed=await pedestal(p);
 const size=async()=>[await p.inputValue('#height'),await p.inputValue('#diameter')],original=await size();
 const dragPart=async (x,y,xx,yy,z=1)=>{
  const r=await p.locator('#clayStage').boundingBox(),scale=r.height/46.54,cos=Math.cos(.163);
  const screen=(x,y)=>[.5+scale*z*x/r.width,.5+(15.825-y*z)*cos*scale/r.height];
  await drag(p,[screen(x,y),screen(xx,yy)]);
 };
 const values=()=>p.locator('#spoutSliders input').evaluateAll(nodes=>nodes.map(n=>+n.value));
 const bases=await values(),read=async()=>await p.innerText('#sectionRead');
 const width=async()=>Number((await read()).match(/外径\s*([\d.]+)/)?.[1]);
 const sketch=()=>p.locator('#profileSketch').evaluate(n=>n.toDataURL());
 await dragPart(-10.46,6.05,-10.46,8.15);const wider=await width();
 assert.match(await read(),/把手.*圈/);assert.ok(wider>1.5);assert.deepEqual(await values(),bases);
 await p.click('#undoKey');assert.ok(await width()<wider);await p.click('#redoKey');assert.equal(await width(),wider);
 await p.click('[data-fit=bend]');const before=await sketch();
 await dragPart(-10.46,6.05,-11.7,6.05);assert.notEqual(await sketch(),before);assert.deepEqual(await values(),bases);
 await p.click('#resetHandle');assert.ok(await width()<wider);await p.click('#undoKey');
 await p.click('[data-fit=pinch]');await p.click('[data-reach="0"]');
 await dragPart(8.88,7.52,8.88,6.12);assert.match(await read(),/壶嘴.*圈/);const thin=await width();
 await p.click('#resetSpout');assert.ok(await width()>thin);await p.click('#undoKey');assert.equal(await width(),thin);
 await p.click('[data-fit=bend]');await p.click('[data-reach="2"]');
 await dragPart(11.54,10.8,13.5,12.3);assert.match(await read(),/壶嘴.*圈/);const bent=await sketch();
 await p.click('#undoKey');assert.notEqual(await sketch(),bent);await p.click('#redoKey');assert.equal(await sketch(),bent);
 await p.click('#zoomIn');await p.click('[data-fit=pinch]');await dragPart(8.88,7.52,8.88,8.8,1.28);
 assert.match(await read(),/壶嘴.*圈/);assert.ok(await width()>thin);assert.deepEqual(await values(),bases);
 await shot(p,'spout-near');await p.click('#zoomRead');assert.deepEqual(await size(),original);assert.deepEqual(await pedestal(p),fixed);
 assert.equal(calls.length,0);assert.equal(paintings.length,0);await p.click('#next');
 await p.fill('#wish','慢响应');await p.click('#consult');await p.click('#previous');await p.waitForTimeout(950);assert.ok(await p.isHidden('#proposal'));assert.ok(await p.isHidden('#mentor'));
 await p.click('#next');await ask('授权失败',false);assert.match(await p.innerText('#aiMessage'),/授权失败/);
 await ask('地区限制',false);assert.match(await p.innerText('#aiMessage'),/访问地区/);
 await ask('额度不足',false);assert.match(await p.innerText('#aiMessage'),/额度不足/);
 await ask('无图片',false);assert.ok(await p.isHidden('#proposal'));assert.ok(await p.isDisabled('#next'));assert.equal(calls.length,0);
 const beforePaint=paintings.length;await ask('青鸟衔一枝海棠');assert.match(await p.innerText('#origin'),/在线生图/);
 assert.equal(paintings.length,beforePaint+1);assert.match(paintings.at(-1),/青鸟衔一枝海棠/);assert.doesNotMatch(paintings.at(-1),/茶壶|缠枝莲|鱼藻/);
 assert.ok(await p.isHidden('#useSample'));await p.click('#original');await p.click('#preview');await shot(p,'tile');
 await p.click('#refine');await p.waitForSelector('#proposal:not([aria-busy])');assert.equal(paintings.length,beforePaint+2);
 await p.fill('#amend','无图片');await p.click('#refine');await p.waitForSelector('#refine:enabled');await p.waitForSelector('#aiMessage:not(:empty)');assert.ok(await p.isVisible('#tile'));
 await p.fill('#amend','花瓣改成浅蓝');await p.click('#refine');await p.waitForSelector('#proposal:not([aria-busy])');assert.match(paintings.at(-1),/青鸟衔一枝海棠.*花瓣改成浅蓝/);
 await p.click('#tile');assert.ok(await p.isVisible('#stampSize'));await p.click('#copy');await p.click('#paste');
 await p.click('#next');assert.equal(await p.innerText('#mentorTitle'),'小青建议');assert.ok(await p.isVisible('#wish'));
 assert.equal(await p.locator('#glazeBench,#mixStatus,#glazeField').count(),0);assert.equal(await p.locator('[data-key=glaze]').count(),3);
 await p.click('[data-value=影青釉]');assert.equal(await p.innerText('#coverage'),'0%');assert.equal(calls.length,0);
 // Locate the actual top of the knob from the rendered centre column, not a UI hot zone.
 const knob=await p.locator('#clayStage canvas').first().evaluate(async c=>{
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const t=Object.assign(document.createElement('canvas'),{width:1,height:c.height}),ctx=t.getContext('2d');
  ctx.drawImage(c,-Math.floor(c.width/2),0);const pixels=ctx.getImageData(0,0,1,c.height).data;
  const y=pixels.findIndex((v,i)=>i%4===3&&v>225)/4,r=c.getBoundingClientRect();
  return [r.x+r.width/2,r.y+r.height*y/c.height+6];
 });
 await p.mouse.move(...knob);await p.mouse.down();await p.waitForFunction(()=>document.querySelector('#coat').value>=1);await p.mouse.up();
 await p.waitForFunction(()=>document.querySelector('#pour').textContent==='开轮淋釉');await shot(p,'lid');
 const progress=await p.innerText('#coverage');assert.ok(parseFloat(progress)>0&&parseFloat(progress)<20);
 await p.click('#undoKey');assert.equal(await p.innerText('#coverage'),'0%');await p.click('#redoKey');assert.equal(await p.innerText('#coverage'),progress);
 const glazeName='月白釉';await ask('想要月白釉，亮度柔和些');assert.equal(calls.length,1);
 assert.match(calls[0].system,/釉厚/);assert.doesNotMatch(calls[0].user,/partCoat|coatGrid|inkMask/);
 assert.match(await p.innerText('#swatches'),/0.65 mm.*55%.*1280/);assert.equal(await p.innerText('#ideaTitle'),glazeName);
 await p.click('#original');assert.equal(await p.innerText('#coverage'),progress);await p.click('#preview');await shot(p,'glaze-suggestion');
 assert.ok(await p.isDisabled('#next'));await p.click('#adopt');assert.equal(await p.innerText('#coverage'),'0%');
 assert.equal(await p.inputValue('#gloss'),'55');assert.equal(await p.getAttribute('[data-value=月白釉]','aria-pressed'),'true');
 await p.click('#pour');await p.waitForFunction(()=>document.querySelector('#coat').value===100);await shot(p,'glazed-pot');
 await p.click('#next');await ask('想要清透的蓝');assert.equal(calls.length,2);assert.doesNotMatch(JSON.stringify(calls.at(-1).user),/inkMask/);await p.click('#adopt');
 await fire(p,1273);await p.waitForSelector('#score b');
 assert.match(await p.innerText('#score'),/79 \//);assert.match(await p.innerText('#eligibility'),/还差 1 分/);
 assert.equal(await p.locator('#venues button:disabled').count(),2);
 score=80;await p.fill('#artName','青瓷玉兰');await p.click('#grade');await p.waitForSelector('#venues button:enabled');
 assert.equal(await p.locator('#venues button:enabled').count(),2);assert.match(await p.innerText('#score'),/80 \//);
 await shot(p,'success');await p.click('[data-action=save]');
 const m=await p.evaluate(k=>JSON.parse(localStorage.getItem(k))[0].model,key);
 assert.equal(m.glaze,glazeName);assert.match(await p.innerText('#facts'),/月白釉/);assert.equal(m.glazeMix,undefined);
 assert.equal(m.handleWidth,null);assert.deepEqual(m.radii,design.forms['茶壶'][1]);assert.deepEqual(m.spout,design.newSpout('茶壶'));assert.equal(m.strokes.length,2);
 for(const part of ['handle','spout']){const rows=m.sculpt[part];assert.equal(rows.length,49);assert.ok(rows.some(r=>r[2]!==0));assert.ok(rows.some(r=>r[0]!==0));}
 assert.equal(await p.locator('#score strong').count(),3);
 const community=require('../web/kiln-community.js');
 const blank=' '.repeat(24*24),evidence={views:Array(4).fill(blank),ink:' '.repeat(24*56)};
 assert.throws(()=>community.prepare({work:{...m,glazeMix:{h:0,l:50,s:101}},evidence}));
 const legacy={h:200,s:46,l:57};assert.deepEqual(community.prepare({work:{...m,glazeMix:legacy},evidence}).work.glazeMix,legacy);
 const partial={...m,coated:.99,coatGrid:Array(6400).fill(.99),partCoat:Array(design.fittings(m).pos.length/3).fill(.99)};
 assert.deepEqual(community.prepare({work:partial,evidence}).work.partCoat,partial.partCoat);
 assert.throws(()=>community.prepare({work:{...partial,partCoat:[-1]},evidence}));
 const submission=community.prepare({work:m,evidence});
 const high={name:'试样',comment:'测试',scores:[35,40,25],reasons:['器形','纹样','质量']};
 const low=community.grade(submission,JSON.stringify({...high,scores:[34,40,25]}));assert.equal(low.total,79);assert.ok(!low.ticket);
 const plain=community.grade(submission,JSON.stringify(high));assert.equal(plain.total,80);assert.ok(plain.ticket);assert.deepEqual(plain.galleries,['hall','centenary']);
 for(const bad of [{scores:[35,40,26]},{scores:[30,30]},{scores:[33,22.5,23]},{reasons:['','','']},{reasons:[]}])assert.throws(()=>community.grade(submission,JSON.stringify({...high,...bad})));
 assert.throws(()=>community.prepare({work:m,evidence:{...evidence,ink:'wrong'}}));
 assert.throws(()=>community.prepare({work:m,evidence},true));
 const mask=Buffer.from(m.strokes[0].art.inkMask,'base64');assert.equal(mask.length,384*384);assert.ok(mask[188*384+296]>205);assert.equal(mask[188*384+174],0);
 assert.equal(m.strokes[1].art.inkMask,m.strokes[0].art.inkMask);assert.equal(m.motif,'');assert.doesNotMatch(JSON.stringify(calls.at(-1).user),/inkMask/);
 const shape=design.fittings(m);assert.equal(shape.outlines.length,3);
 const [file]=await Promise.all([p.waitForEvent('download'),p.click('[data-action=glb]')]);const data=fs.readFileSync(await file.path());
 const doc=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)));assert.ok(doc.materials[0].name.includes(glazeName));assert.ok(Math.abs(doc.accessors[0].max[0]*100-Math.max(...shape.pos.filter((_,i)=>i%3===0)))<1e-5);
 const minX=Math.min(...shape.pos.filter((_,i)=>i%3===0));
 assert.ok(Math.abs(doc.accessors[0].min[0]*100-minX)<1e-5);
 await p.click('#myWorks');assert.equal(await p.locator('#cards figure').count(),1);await p.click('#closeArchive');
 const api='http://127.0.0.1:32768/api/works',getWorks=query=>fetch(api+query),publish=data=>fetch(api,{method:'POST',body:JSON.stringify(data)});
 const hall='#venues [data-gallery=hall]',centenary='#venues [data-gallery=centenary]';
 await p.click(hall);assert.ok(await p.isHidden('#themeTip'));await p.click('#cancelShare');
 assert.equal((await (await getWorks('')).json()).count,0);
 await p.setViewportSize({width:390,height:844});await shot(p,'success-mobile');
 await p.click(centenary);assert.match(await p.innerText('#publicTitle'),/建军百年/);assert.ok(await p.isVisible('#themeTip'));
 assert.ok(await p.locator('#publishDialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
 await p.fill('#author','小瓷');await shot(p,'confirm-mobile');await p.setViewportSize({width:1440,height:820});await shot(p,'confirm');
 const [request]=await Promise.all([p.waitForRequest(r=>r.method()==='POST'&&r.url().endsWith('/api/works')),p.click('#share')]);
 await p.waitForSelector('#visitCentenary');assert.ok(await p.isEnabled(hall));assert.ok(await p.isHidden('#visitHall'));
 const special=await p.locator('#visitCentenary').evaluate(n=>n.href),specialId=special.split('/').pop();
 assert.match(special,/index\.html\?room=centenary#community\//);const payload=request.postDataJSON();
 assert.equal(payload.gallery,'centenary');assert.equal((await (await publish(payload)).json()).id,specialId);
 assert.equal((await publish({...payload,gallery:'hall',consent:false})).status,403);
 assert.equal((await publish({...payload,gallery:'invalid'})).status,400);assert.equal((await getWorks('?gallery=invalid')).status,400);
 assert.equal((await (await getWorks('')).json()).count,0);assert.equal((await getWorks('?id='+specialId)).status,404);
 await p.click(hall);assert.match(await p.innerText('#publicTitle'),/大厅/);await p.fill('#author','小陶');await p.click('#share');await p.waitForSelector('#visitHall');
 const link=await p.locator('#visitHall').evaluate(n=>n.href);assert.match(link,/index\.html#community\//);
 assert.equal((await getWorks('?gallery=centenary&id='+link.split('/').pop())).status,404);
 assert.equal(await p.locator('#venues a:visible').count(),2);await shot(p,'shared');
 await p.fill('#artName','改题');assert.equal(await p.locator('#venues button:disabled').count(),2);assert.ok(await p.isVisible('#grade'));await p.close();
 for(const [target,room,author] of [[link,'hall','小陶'],[special,'centenary','小瓷']]){
  const visitor=await visit(b,true,target);await visitor.waitForSelector('#pieceName:visible');
  assert.equal(await visitor.innerText('#communityTitle'),design.galleries[room].title);
  assert.equal(await visitor.innerText('#pieceName'),'青瓷玉兰');assert.ok((await visitor.innerText('#artist')).includes(author));
  assert.equal(await visitor.locator('#communityList button').count(),1);assert.ok((await visitor.innerText('#pieceDetails')).includes(glazeName));
  assert.match(await visitor.innerText('#communityRule'),/满 80 分/);await visitor.waitForTimeout(700);await shot(visitor,room);
  await visitor.click('#communityClose');await visitor.click('#communityOpen');await visitor.waitForSelector('#pieceName:visible');
  if(room==='centenary'){
   const [model]=await Promise.all([visitor.waitForEvent('download'),visitor.click('#pieceGlb')]);assert.match(model.suggestedFilename(),/\.glb$/);
   await visitor.setViewportSize({width:390,height:844});await visitor.waitForTimeout(240);await shot(visitor,'centenary-mobile');
   assert.ok(await visitor.locator('#community').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  }
  await visitor.close();
 }
 const saved=fs.readdirSync(dir).map(f=>JSON.parse(fs.readFileSync(path.join(dir,f)))).find(r=>r.gallery==='hall');
 assert.deepEqual(saved.work.glazeMix,m.glazeMix);assert.deepEqual(saved.work.sculpt,m.sculpt);assert.equal(saved.work.handleWidth??null,m.handleWidth);assert.deepEqual(saved.work.spout,m.spout);assert.equal(saved.work.strokes[0].art.inkMask,m.strokes[0].art.inkMask);assert.deepEqual(design.fittings(saved.work).pos,shape.pos);
 // Old, untagged records count towards hall pagination only, never centenary pages or details.
 for(let i=0;i<24;i++){
  const id=`${1000000000000+i}-${require('node:crypto').randomUUID()}`;
  fs.writeFileSync(path.join(dir,id+'.json'),JSON.stringify({id,author:'旧藏',created:saved.created,work:base,review:saved.review}));
 }
 const second=await (await getWorks('?start=24')).json();assert.equal(second.count,25);assert.equal(second.items.length,1);
 const old=second.items[0].id;assert.equal((await (await getWorks('?id='+old)).json()).gallery,'hall');
 assert.equal((await getWorks('?gallery=centenary&id='+old)).status,404);
 const only=await (await getWorks('?gallery=centenary&start=24')).json();assert.equal(only.count,1);assert.equal(only.items.length,0);
 console.log('Independent spout, ceramic handle, image API, failure, revision, stamps, GLB, 79/80 scoring & independent galleries: OK');
}
async function phone(b){const p=await visit(b,false,null,true);await p.tap('[data-value=压手杯]');const fixed=await pedestal(p),rect=await p.locator('#clayStage').boundingBox(),touch=await p.context().newCDPSession(p);
 const gesture=(type,w)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:w?[{x:rect.x+rect.width*.5-w,y:rect.y+rect.height*.4},{x:rect.x+rect.width*.5+w,y:rect.y+rect.height*.4}]:[]});
 await gesture('touchStart',45);await gesture('touchMove',57);await gesture('touchEnd',0);await p.waitForFunction(()=>+document.querySelector('#clayStage').dataset.zoom>1.24);await zoomed(p,fixed,57/45);await p.tap('#zoomRead');assert.deepEqual(await pedestal(p),fixed);
 await p.tap('[data-value=茶壶]');assert.ok(await p.isVisible('#spoutTools'));await shot(p,'mobile-pot');
 assert.ok(await p.isVisible('#handle-width'));assert.ok(await p.isVisible('#spout-width'));
 // Switching presets can move the sticky wheel relative to the viewport.
 const stage=await p.locator('#clayStage').boundingBox(),scale=stage.height/46.54;
 const x=stage.x+stage.width/2-10.46*scale,y=stage.y+stage.height/2+9.775*Math.cos(.163)*scale;
 const pinch=(type,dy)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:dy==null?[]:[{x,y:y+dy}]});
 // Lift at rest so Chromium does not treat the simulated drag as a fling.
 await pinch('touchStart',0);await pinch('touchMove',20);await p.waitForTimeout(150);await pinch('touchEnd');
 const ring=await p.innerText('#sectionRead');assert.match(ring,/把手.*圈/);assert.ok(+ring.match(/外径\s*([\d.]+)/)[1]<1.3);assert.equal(await p.inputValue('#spout-width'),'1.5');
 await p.tap('[data-value=浅盘]');assert.ok(await p.isHidden('#spoutTools'));await p.tap('[data-mode=wall]');await shot(p,'mobile');
 await p.tap('#next');await p.tap('[data-key=motif]');await p.tap('#openPatterns');await p.tap('[data-era="清"]');
 await p.waitForSelector('#applyPattern:enabled');await shot(p,'mobile-patterns');await p.tap('#applyPattern');
 assert.ok(await p.isEnabled('#copy'));assert.equal(await p.getAttribute('[data-key=motif]','aria-pressed'),'true');
 await p.tap('#next');await p.tap('#coCreate');
 assert.match(await p.innerText('#coCreate'),/小青建议/);assert.ok(await p.isVisible('#wish'));await shot(p,'mobile-advice');
 await p.tap('#manual');assert.ok(await p.isVisible('#pour'));assert.ok(await p.isDisabled('#next'));
 for(const width of [320,390,720,900,1024]){await p.setViewportSize({width,height:740});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));}await p.close();console.log('Mobile sizes OK')}
(async()=>{await setup();const b=await chromium.launch({args:['--enable-unsafe-swiftshader']});try{if(!process.argv.includes('ai'))await manual(b);if(!process.argv.includes('manual')){await online(b);}await phone(b);assert.deepEqual(errors,[])}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{service?.kill();mock.close();for(const f of fs.readdirSync(dir))if(f.endsWith('.json'))fs.unlinkSync(path.join(dir,f));fs.rmdirSync(dir)});
