/* Reusable glaze field: equal UV cells do not cover equal areas on a curved body. */
(()=>{
 'use strict';
 const cols=100,rows=64,count=cols*rows,turnSpeed=1.53;
 const design=()=>typeof module!=='undefined'&&module.exports?require('./atelier-design.js'):window.KilnDesign;
 // The last strip of the colour/specular atlas is a dry-to-wet ramp. Accessory
 // vertices sample that ramp, not a shared patch of artwork on the vessel rim.
 const bodyHeight=768,atlasHeight=bodyHeight+32,ratio=bodyHeight/atlasHeight;
 function fitUV(m,uv){
  for(let i=0;i<uv.length;i+=2){
   uv[i]=.25+.5*(m.partCoat?.[i/2]??m.coated);uv[i+1]=-24/bodyHeight;
  }
 }
 const partNames={handle:'把手',spout:'壶嘴',lid:'盖子'};
 const areas=new WeakMap();
 function weights(mesh){
  if(areas.has(mesh))return areas.get(mesh);
  const {index,pos,regions}=mesh,area=new Float64Array(pos.length/3);
  let region=0;
  for(let i=0;i<index.length;i+=3){
   const a=index[i],b=index[i+1],c=index[i+2];
   if(a>=regions[region].end)region++;
   const {first,last}=regions[region];
   if(Math.min(a,b,c)<first||Math.max(a,b,c)>=last)continue;
   const x=pos[b*3]-pos[a*3],y=pos[b*3+1]-pos[a*3+1],z=pos[b*3+2]-pos[a*3+2];
   const u=pos[c*3]-pos[a*3],v=pos[c*3+1]-pos[a*3+1],w=pos[c*3+2]-pos[a*3+2];
   // Split the area of each exterior triangle evenly across its three vertices.
   const share=Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)/6;
   area[a]+=share;area[b]+=share;area[c]+=share;
  }
  areas.set(mesh,area);return area;
 }
 function create(m,mesh){
  const D=design();mesh??=D.fittings(m);
  const partArea=mesh&&weights(mesh);
  const part=mesh&&(m.partCoat=m.partCoat?.length===partArea.length?m.partCoat:Array(partArea.length).fill(m.coated));
  const wet=m.coatGrid||(m.coatGrid=Array(count).fill(m.coated));
  const area=[],speed=[],streams=new Float32Array(count),flow=new Float32Array(count);
  let total=partArea?partArea.reduce((s,n)=>s+n,0):0;
  for(let j=0;j<rows;j++){
   const a=D.radius(m.radii,1-j/rows),b=D.radius(m.radii,1-(j+1)/rows);
   const arc=Math.hypot(a-b,m.height/rows);
   area.push(Math.PI*(a+b)*arc/cols);total+=area[j]*cols;
   speed.push(Math.min(1.2,.48*m.height/rows/arc+.53));
  }
  function add(u,v,dt){
   const row=Math.min(rows-1,Math.floor(v*rows)),cx=u*cols;
   for(let i=0;i<cols;i++){
    const x=Math.min(Math.abs(i-cx),cols-Math.abs(i-cx));
    const k=row*cols+i;
    streams[k]+=dt*58*Math.exp(-x*x/61)*(1+.19*Math.sin(i*1.9)+.14*Math.sin(i*.72));
   }
  }
  let lastPart=null,held=0,elapsed=0,arrival;
  function manual(p,dt){
   const hit=p?.surface;
   if(!hit){lastPart=null;if(p)add(p.u,p.v,dt);return;}
   // Spread from the actual contact in object space. A long press wets the
   // rest of the same component, never another piece hidden behind it.
   held=lastPart===hit.name?held+dt:dt;lastPart=hit.name;
   const {pos,regions}=mesh,{start,end}=regions.find(r=>r.name===hit.name);
   const radius=1.4+held*5;
   for(let i=start;i<end;i++){
    if(part[i]===1)continue;
    const d=Math.hypot(pos[i*3]-hit.x,pos[i*3+1]-hit.y,pos[i*3+2]-hit.z);
    if(d<radius)part[i]=Math.min(1,part[i]+dt*10*Math.min(1,(radius-d)*1.7));
   }
  }
  function turn(u,dt){
   add(u,0,dt);if(!mesh)return;
   if(!arrival){
    // The nozzle crosses each vertex once per revolution. Lower areas trail
    // the top edge slightly, so the cover doesn't pop white all at once.
    const {pos}=mesh,tau=2*Math.PI;
    arrival=new Float32Array(part.length);
    for(let i=0;i<part.length;i++){
     const azimuth=.5+Math.atan2(pos[i*3],pos[i*3+2])/tau;
     arrival[i]=(1+u-azimuth)%1*tau/turnSpeed+.2*D.clamp(1-pos[i*3+1]/m.height,0,1);
    }
   }
   elapsed+=dt;
   for(let i=0;i<part.length;i++)part[i]=Math.max(part[i],Math.min(1,(elapsed-arrival[i])*5));
  }
  function tick(dt){
   let covered=0,moving=false;flow.fill(0);
   for(let j=0,k=0;j<rows;j++)for(let i=0;i<cols;i++,k++){
    const liquid=streams[k];
    if(liquid>.001){
     const share=Math.min(liquid*.63,(1-wet[k])*.038);
     wet[k]=Math.min(1,wet[k]+share/.038);
     const down=Math.min(.99,dt*59*speed[j]*(.91+.09*Math.cos(i*2.2+j*.26)));
     const poured=(liquid-share)*down;
     flow[k]+=liquid-share-poured;
     if(j+1<rows){
      const l=k+cols+(i===0?cols-1:-1),r=k+cols+(i===cols-1?1-cols:1);
      flow[k+cols]+=poured*.84;flow[l]+=poured*.08;flow[r]+=poured*.08;
     }
     moving=true;
    }
    covered+=wet[k]*area[j];
   }
   if(part)for(let i=0;i<part.length;i++)covered+=part[i]*partArea[i];
   streams.set(flow);m.coated=Math.min(1,covered/total);
   if(m.coated>.9995){m.coated=1;delete m.coatGrid;delete m.partCoat;return false;}
   return moving;
  }
  return {add,manual,turn,tick};
 }
 function mask(){
  const cv=Object.assign(document.createElement('canvas'),{width:cols,height:rows}),c=cv.getContext('2d'),pixels=c.createImageData(cols,rows);
  for(let i=0;i<count;i++)pixels.data.fill(255,i*4,i*4+3);
  return m=>{
   for(let i=0;i<count;i++)pixels.data[i*4+3]=Math.round(255*(m.coatGrid?.[i]??m.coated));
   c.putImageData(pixels,0,0);return cv;
  };
 }
 // Educational simulation, not physical kiln instructions. No random success rolls.
 function band(m){
  const average=m.walls.reduce((s,n)=>s+n,0)/m.walls.length;
  const center=({'影青釉':1265,'月白釉':1280,'暖玉釉':1290})[m.glaze];
  const ideal=Math.round((center+(average-5)*3-(m.dose-.65)*16)/5)*5;
  const tolerance=Math.round(26-Math.abs(m.dose-.65)*14);
  return {ideal,min:ideal-tolerance,max:ideal+tolerance};
 }
 // Keep the diagnosis and the deformation in both renderers in sync.
 const slump=.73;
 function heightFactor(m){return m.result?.issues.some(d=>d.type==='hot')?slump:1;}
 function assess(m,actual,peak){
  const {min,max,ideal}=band(m),issues=[];
  const problem=(type,label,step,detail,effect,remedy,location={})=>issues.push({type,label,step,detail,effect,remedy,...location});
  const area=i=>i<=2?'器足':i<6?'下腹':i<10?'腹部':i<13?'上部':'口沿';
  const diff=m.walls.slice(1).map((v,i)=>Math.abs(v-m.walls[i])),delta=Math.max(...diff);
  const thin=m.walls.findIndex((v,i)=>i<12&&(v<2.4||m.radii[i]/v>3.75));
  if(delta>2.6||thin>=0||m.walls[0]<3.5){
   const step=delta>2.6,i=step?diff.indexOf(delta):m.walls[0]<3.5?0:thin;
   const reason=step?`${area(i)}相邻两圈的壁厚从 ${m.walls[i]} 变到 ${m.walls[i+1]} mm，相差 ${delta.toFixed(1)} mm。厚薄交界处收缩不同步，容易拉裂。`:
    `${area(i)}壁厚仅 ${m.walls[i]} mm，${i===0?'器足承托不住上方的重量':'相对这一圈的宽度，支撑不足'}，收缩时薄处先开裂。`;
   problem('crack','胎体开裂',0,reason,`看${area(i)}附近的深色细线。裂口向两侧分叉，原本连续的釉面${m.plain?'被割开了':'和青花线条在这里断开'}。`,
    step?`在「捏壁厚」里把${area(i)}附近几圈一起修顺，相邻两圈厚度差控制在 2.6 mm 以内。`:
    `用「捏壁厚」把${area(i)}加厚到至少 ${Math.max(i===0?3.5:2.4,Math.ceil(m.radii[i]/3.75*10)/10).toFixed(1)} mm，再抹顺两侧。`,{level:i/14});
  }
  if(m.coated<.96){
   const gaps=[0,0,0];let index=0;
   m.coatGrid?.forEach((n,i)=>{gaps[Math.floor(i*3/count)]+=1-n;if(n<m.coatGrid[index])index=i;});
   let zone=m.coatGrid?['上部','腹部','下部'][gaps.indexOf(Math.max(...gaps))]:'器身';
   if(m.partCoat){
    const mesh=design().fittings(m),area=mesh&&weights(mesh);
    let worst=Math.max(...gaps)*3/count;
    for(const {name,first,last} of mesh?.regions||[]){
     let missing=0,total=0;
     for(let i=first;i<last;i++){missing+=(1-m.partCoat[i])*area[i];total+=area[i];}
     if(missing/total>worst){worst=missing/total;zone=partNames[name];}
    }
   }
   problem('bare','局部露胎',2,`淋釉覆盖了 ${Math.floor(m.coated*100)}%，没有达到 96%。${zone}漏釉较多，这些地方没有形成连续的玻璃质釉层。`,
    `转动器物看${zone}。露出的坯色偏干、偏暖，光带经过时会中断，和旁边润亮的釉面形成斑块。`,
    `回到施釉，转到漏釉的一面，从干斑上缘慢慢补淋。覆盖率至少达到 96%，再绕一圈检查。`,{u:(index%cols+.5)/cols});
  }
  if(m.dose<.42)problem('thin','釉薄失光',2,`这一层只有 ${m.dose} mm，低于模拟下限 0.42 mm。即使整件都淋到了，釉量仍不足以遮住坯面的粗糙感。`,
   '迎光转动时，亮带又浅又断续。底下的米色胎质透出来，釉色显得发干，薄处能看见细碎的浅斑。',
   '把模拟釉厚调到 0.45–0.90 mm。洗去重淋，观察肩部与口沿有没有漏掉。');
  if(m.dose>.9)problem('pool','积釉流挂',2,`釉层厚达 ${m.dose} mm，超过模拟上限 0.90 mm。烧制时釉料熔融，多余的釉向下流，在器足上方积住。`,
   '沿下腹往器足看，有一条条往下坠的釉痕。底部颜色更深，细线在厚釉下显得模糊。',
   '把模拟釉厚减到 0.45–0.90 mm，洗去重淋。让转盘匀速转动，不要在底部反复补釉。');
  if(peak>max+18||actual>max){
   const cause=actual>max?`封窑 ${actual} ℃，超过适烧上限 ${actual-max} ℃，峰值 ${peak} ℃。`:
    `峰值 ${peak} ℃，超过模拟警戒线 ${max+18} ℃。后来降到 ${actual} ℃ 才封窑，也无法恢复原形。`;
   problem('hot','过火变形',3,cause+'胎体受热软化，承受不住自身重量。',
    `器身从 ${m.height} cm 矮到约 ${(m.height*slump).toFixed(1)} cm。轮廓显得矮胖，${m.plain?'口沿与器足的距离明显缩短':'原来舒展的纹样也被纵向压扁了'}。`,
    `下一窑在接近 ${ideal} ℃ 时松开鼓风，把封窑温度控制在 ${min}–${max} ℃。同时留意峰值，不要等冲高后再降温。`);
  }else if(actual<min)problem('cold','欠火发涩',3,`封窑时 ${actual} ℃，比${m.glaze}在这件坯上的适烧下限低 ${min-actual} ℃。火候不足，釉料还没充分熔开。`,
   `器形没有塌，但整层釉像蒙了一层灰雾。转动时很难看到清晰的亮带${m.plain?'，边缘也少了通透感':'，青花的深浅层次也淡了'}。`,
   `下一窑先鼓风升温，接近 ${ideal} ℃ 时改为短按。确认实际温度落在 ${min}–${max} ℃ 内再封窑，不能只看预定温度。`);
  return {passed:issues.length===0,issues,peak,min,max};
 }
 function blemishes(g,m,w,h){
  const has=type=>m.result?.issues.some(i=>i.type===type);
  g.save();
  if(has('cold')){g.fillStyle='#a0a9ad59';g.fillRect(0,0,w,h);}
  if(has('thin')){
   g.fillStyle='#cc9b663b';g.fillRect(0,0,w,h);
   g.fillStyle='#fff0cd72';
   for(let i=0;i<1600;i++)g.fillRect((i*199.581)%w,(i*i*7.121)%h,2+i%5,1+i%3);
  }
  if(has('pool')){
   const lake=g.createLinearGradient(0,h*.61,0,h);lake.addColorStop(0,'#24617d00');lake.addColorStop(1,'#185064ad');
   g.fillStyle=lake;g.fillRect(0,0,w,h);
   for(let i=0;i<21;i++){g.beginPath();g.ellipse(w*(i+.5)/21,h*.81,9+i%7,42+20*Math.sin(i*3.4),0,0,Math.PI*2);g.fill()}
  }
  if(has('crack')){
   const fracture=(x,y,n,d,branch)=>{
    g.beginPath();g.moveTo(x,y);const side=[];
    for(let i=1;i<=n;i++){
     x+=Math.cos(i*12.1+branch)*9+Math.sin(i*31)*6+d;y+=9+Math.cos(i)*6;g.lineTo(x,y);
     if(branch===0&&i%9===0)side.push([x,y]);
    }
    g.lineWidth=branch?1.4:4;g.strokeStyle='#351e15dc';g.stroke();
    side.forEach(([u,v],k)=>fracture(u,v,6+k%7,k%2?-8:6,1));
   };
   const level=m.result.issues.find(d=>d.type==='crack').level??.7;
   const top=Math.max(0,Math.min(h-246,(1-level)*h-125));
   for(let i=0;i<3;i++)fracture(w*(.16+i*.32),top+16*i,28,0,0);
  }
  g.restore();
 }
 const api={create,mask,band,assess,blemishes,heightFactor,partNames,turnSpeed,bodyHeight,atlasHeight,ratio,fitUV};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else window.KilnGlaze=api;
})();
