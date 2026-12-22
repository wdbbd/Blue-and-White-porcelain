/* Check the actual moving leaf vertices (not a second copy of its curl equations).
   PORCELAIN_BASE may point at any local HTTP preview. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader']});try{
 const p=await b.newPage(),url=process.env.PORCELAIN_BASE||'http://127.0.0.1:31876/index.html';
 await p.goto(url+'#centenary');await p.waitForSelector('.gallery-env .gallery-envelope-key:enabled');
 for(const side of [1,-1]){
 const result=await p.evaluate(side=>{
   const sleeve=side===1?PorcelainGallerySleeve:PorcelainGalleryPacket,rest=sleeve.data.slice(),{W,H,curl}=PorcelainPaper,scenes=[{}, {gallery:side===1}, {gallery:side===-1}];
   let lo=Infinity,hi=-Infinity,depth=Infinity,frames=0,vertices=rest.length/6;
   const lerp=(a,b,t)=>a+(b-a)*t;
   const render=curl(document.createElement('div'),{select:()=>true,paint(leaf,swing,skin){
     if(skin?.length!==rest.length)throw Error('Expected a conforming sleeve, not one model matrix');frames++;
     // At material y, interpolate the two ruled edges. Their stored UVs give the
     // material x interval. Measure signed clearance to that face in world space.
     function gap(x,y,px,py,pz){const t=y/H;let s=0;
       while(s+24<leaf.length&&x>W*lerp(leaf[s+15],leaf[s+21],t))s+=24;
       const L=W*lerp(leaf[s+3],leaf[s+9],t),R=W*lerp(leaf[s+15],leaf[s+21],t),u=(x-L)/(R-L);
       const xyz=k=>lerp(lerp(leaf[s+k],leaf[s+k+6],t),lerp(leaf[s+k+12],leaf[s+k+18],t),u);
       const ax=leaf[s+12]-leaf[s],ay=leaf[s+13]-leaf[s+1],az=leaf[s+14]-leaf[s+2];
       const bx=leaf[s+6]-leaf[s],by=leaf[s+7]-leaf[s+1],bz=leaf[s+8]-leaf[s+2];
       const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;return side*((px-xyz(0))*nx+(py-xyz(1))*ny+(pz-xyz(2))*nz)/Math.hypot(nx,ny,nz);
     }
     for(let i=0;i<skin.length;i+=6){const d=gap(rest[i],rest[i+1],skin[i],skin[i+1],skin[i+2]);depth=Math.min(depth,d);
       if(rest[i+2]===0||side<0&&Math.abs(rest[i+2]-1.1)<.01){lo=Math.min(lo,d);hi=Math.max(hi,d);}}
     for(let q=0;q<skin.length;q+=24)for(const ids of [[q,q+6,q+12],[q+12,q+6,q+18]]){const mid=(arr,k)=>ids.reduce((a,i)=>a+arr[i+k],0)/3;
       const d=gap(mid(rest,0),mid(rest,1),mid(skin,0),mid(skin,1),mid(skin,2));depth=Math.min(depth,d);if(mid(rest,2)===0||side<0&&Math.abs(mid(rest,2)-1.1)<.01){lo=Math.min(lo,d);hi=Math.max(hi,d);}}
   }});
   for(const [f,to] of [[1,2],[2,1]])for(const grip of [-1,0,1])for(const t of [.002,.18,.35,.44,.5,.56,.74,.96,.998])render(scenes,f,to,t,3.2,grip);
   return {lo,hi,depth,frames,vertices};
 },side);assert.ok(result.vertices<65536,'16-bit mesh indices');assert.equal(result.frames,54);assert.ok(result.depth>.1,'no vertex or triangle centre behind the recto: '+JSON.stringify(result));assert.ok(result.hi<(side===1?1.5:2.55),'glued base must follow the sheet, not bridge the curl: '+JSON.stringify(result));console.log(side===1?'Sleeve':'Theatre', 'contact, forward/reverse diagonal and centre grips:',result);
 }
 const css=await b.newPage();await css.route('**/porcelain-raster.js*',r=>r.fulfill({contentType:'application/javascript',body:''}));await css.addInitScript(()=>Object.defineProperty(window,'WebGLRenderingContext',{value:undefined}));await css.goto(url+'#centenary');await css.waitForSelector('.gallery-envelope-key:enabled');
 for(const [a,c,t] of [[3,4,.56],[4,3,.44]]){const sides=await css.evaluate(([a,c,t])=>{inkStage.ready(a);inkStage.draw(a,c,t);return ['.recto','.verso'].map(sel=>{const n=document.querySelector('.curl-band '+sel),src=getComputedStyle(n).backgroundImage;return decodeURIComponent(src).includes('观展人亲启');});},[a,c,t]);assert.deepEqual(sides,[true,false]);}
 console.log('CSS fallback: sealed artwork belongs only to the moving recto.');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
