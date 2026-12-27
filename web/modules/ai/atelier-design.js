/* Shape measurements are in virtual centimetres. Nodes run from foot to rim. */
(()=>{
 'use strict';
 const KilnInk=typeof module!=='undefined'&&module.exports?require('./atelier-ink.js'):window.KilnInk;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const forms={
  '梅瓶':[31,[5.1,5.2,5.35,5.68,6.25,6.94,7.75,8.48,9,9.18,8.74,7.1,3.03,2.2,2.75]],
  '玉壶春':[30,[4.9,5.04,6.85,8.1,8.66,8.75,8.33,7.45,6.06,4.53,3.37,2.78,2.59,2.86,3.92]],
  '直筒瓶':[28,[5.66,6.02,6.25,6.37,6.43,6.46,6.49,6.5,6.51,6.5,6.47,6.35,5.46,4.24,4.56]],
  '葫芦瓶':[28,[4.8,6.6,8,8.6,8.55,7.9,6.75,4.1,3.7,4.8,5.36,5.25,4.45,2.9,2.36]],
  '天球瓶':[29,[5.1,7.35,8.9,9.57,9.83,9.69,9.02,7.68,5,3.42,3.18,3.13,3.12,3.16,3.37]],
  '胆瓶':[34,[4.4,6.82,7.93,8.22,7.89,7.2,5.95,4.08,3.04,2.62,2.48,2.44,2.43,2.46,2.75]],
  '花觚':[33,[6.4,5.5,4.36,3.96,4.31,5.55,5.12,3.93,3.88,4.03,4.53,5.25,6.15,7.04,8.25]],
  '蒜头瓶':[30,[4.55,6.08,7.9,8.61,8.25,7.13,5.25,3.64,2.76,2.46,2.38,2.45,2.91,3.63,2.91]],
  '赏瓶':[30,[4.88,5.2,6.82,7.72,8.1,7.68,6.39,4.32,3.44,3.19,3.12,3.27,3.6,4.1,4.85]],
  '橄榄瓶':[32,[4.81,5.21,6.47,7.13,7.65,8.01,8.24,8.29,8.13,7.82,7.23,6.55,5.45,4.81,5.08]],
  '宫碗':[7,[3.12,3.2,3.64,4.6,5.44,6.22,6.86,7.44,7.9,8.26,8.6,8.81,8.98,9.1,9.22]],
  '茶杯':[8.5,[2.65,2.72,3.02,3.26,3.36,3.42,3.48,3.51,3.55,3.58,3.63,3.69,3.78,3.89,4.14]],
  '压手杯':[5.6,[2,2.06,2.4,2.87,3.28,3.61,3.85,4.03,4.19,4.27,4.32,4.36,4.42,4.54,4.81]],
  '浅盘':[3.8,[4.54,4.59,4.73,5.03,5.83,7.48,8.54,9.21,9.75,10.17,10.55,10.85,11.18,11.7,12.15]],
  '茶壶':[10.8,[3.65,3.77,4.82,5.6,6.12,6.46,6.54,6.52,6.38,6.12,5.69,5.04,4.18,3.63,3.69]],
  '水壶':[13.2,[4.4,4.7,5.85,6.62,6.89,7,7.12,7.14,7.05,6.91,6.62,5.87,4.61,4.22,4.35]],
  '执壶':[17,[3.1,3.24,4.62,5.58,5.89,6,5.78,5.49,5.01,4.31,3.52,2.86,2.32,2.32,2.55]],
  '马克杯':[9.6,[3,3.2,3.64,3.87,3.91,3.94,3.95,3.95,3.95,3.95,3.95,3.96,3.96,3.97,4]],
  '盖罐':[16,[4.7,4.91,5.53,5.87,6.25,6.78,7.32,7.7,7.92,7.99,7.74,7.05,5.84,4.46,4.52]],
  '泥团':[13,[8.75,9.72,10.06,10.24,10.18,9.94,9.48,9.08,8.77,8.35,7.81,7.06,6.08,4.72,2.3]]
 };
 // Museum photographs and hand-fitted silhouettes are visual references, not measured dimensions.
 const references={
  '茶壶':{name:'民国青花花鸟茶壶',image:'../../assets/img/shapes/壶类/民国/民国青花花鸟茶壶_t.jpg',motif:'花鸟'},
  '水壶':{name:'现代青花泡茶执壶',image:'../../assets/img/shapes/壶类/现/现代青花泡茶执壶_t.jpg',motif:'缠枝莲'},
  '执壶':{name:'明永乐青花花卉执壶',image:'../../assets/img/shapes/壶类/明/明永乐青花花卉执壶_t.jpg',motif:'折枝花果'},
  '盖罐':{name:'明宣德青花缠枝莲大盖罐',image:'../../assets/img/shapes/罐类/明/明宣德青花缠枝莲大盖罐_t.jpg',motif:'缠枝莲'},
  '宫碗':{name:'清康熙青花山水宫碗',image:'../../assets/img/shapes/碗类/清/清康熙青花山水宫碗_t.jpg',motif:'写意山水'},
  '茶杯':{name:'明成化青花三秋杯',image:'../../assets/img/shapes/杯盏类/明/明成化青花三秋杯_t.jpg',motif:'花鸟'},
  '压手杯':{name:'明永乐青花压手杯',image:'../../assets/img/shapes/杯盏类/明/明永乐青花压手杯_t.jpg',motif:'缠枝莲'},
  '浅盘':{name:'元青花缠枝牡丹折沿大盘',image:'../../assets/img/shapes/盘类/元/元青花缠枝牡丹折沿大盘_t.jpg',motif:'牡丹'},
  '梅瓶':{name:'元青花云龙纹梅瓶',image:'../../assets/img/shapes/瓶类/元/元青花云龙纹梅瓶_t.jpg',motif:'云龙'},
  '玉壶春':{name:'元青花缠枝莲纹玉壶春瓶',image:'../../assets/img/shapes/瓶类/元/元青花缠枝莲纹玉壶春瓶_t.jpg',motif:'缠枝莲'},
  '直筒瓶':{name:'明崇祯青花博古筒瓶',image:'../../assets/img/shapes/瓶类/明/明崇祯青花博古筒瓶_t.jpg',motif:'花鸟'},
  '葫芦瓶':{name:'元青花缠枝莲葫芦瓶',image:'../../assets/img/shapes/瓶类/元/元青花缠枝莲葫芦瓶_t.jpg',motif:'缠枝莲'},
  '天球瓶':{name:'明万历小型青花天球瓶',image:'../../assets/img/shapes/瓶类/明/明万历小型青花天球瓶_t.jpg',motif:'牡丹'},
  '胆瓶':{name:'明嘉靖青花龙纹胆瓶',image:'../../assets/img/shapes/瓶类/明/明嘉靖青花龙纹胆瓶_t.jpg',motif:'云龙'},
  '花觚':{name:'明天启青花山水人物花觚',image:'../../assets/img/shapes/瓶类/明/明天启青花山水人物花觚_t.jpg',motif:'写意山水'},
  '蒜头瓶':{name:'明正德青花龙纹蒜头瓶',image:'../../assets/img/shapes/瓶类/明/明正德青花龙纹蒜头瓶_t.jpg',motif:'云龙'},
  '赏瓶':{name:'清乾隆青花八宝赏瓶',image:'../../assets/img/shapes/瓶类/清/清乾隆青花八宝赏瓶_t.jpg',motif:'折枝花果'},
  '橄榄瓶':{name:'清乾隆青花缠枝莲橄榄瓶',image:'../../assets/img/shapes/瓶类/清/清乾隆青花缠枝莲橄榄瓶_t.jpg',motif:'缠枝莲'},
 };
 function closest(m){
  if(hasParts(m.form)&&references[m.form])return {form:m.form,...references[m.form]};
  // Match both the silhouette and aspect ratio, independent of absolute size.
  const widest=Math.max(...m.radii);let score=Infinity,match;
  for(const [form,source] of Object.entries(references)){
   if(hasParts(form))continue;
   const [height,radii]=forms[form],max=Math.max(...radii);
   let loss=1.5*(widest/m.height-max/height)**2;
   for(let i=0;i<15;i++)loss+=(m.radii[i]/widest-radii[i]/max)**2;
   if(loss<score){score=loss;match={form,...source};}
  }
  return match;
 }
 function borrow(model,form,amount){
  const ref=preset(form),mix=(a,b)=>round(a+(b-a)*amount);
  return {...model,...ref,height:Math.round(mix(model.height,ref.height)*10)/10,
   radii:model.radii.map((r,i)=>mix(r,ref.radii[i]))};
 }
 const glazes={'月白釉':'#e3ecef','影青釉':'#97cbc3','暖玉釉':'#e8c294'};
 // Keep the original glaze colours of works saved in the custom-mixing edition.
 function readGlazeMix(mix){
  if(!mix||typeof mix!=='object'||Array.isArray(mix))throw Error('Invalid glaze');
  const {h,s,l}=mix;
  if(![h,s,l].every(Number.isInteger)||h< -40||h>250||s<0||s>100||l<32||l>96)throw Error('Invalid glaze');
  return {h,s,l};
 }
 function glazeColor(m){
  if(!m.glazeMix)return glazes[m.glaze];
  const {h,s,l}=readGlazeMix(m.glazeMix),light=l/100,a=s/100*Math.min(light,1-light);
  const channel=n=>{
   const k=(n+h/30+12)%12;
   return Math.round(255*(light-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0');
  };
  return '#'+[0,8,4].map(channel).join('');
 }
 const glazeTitle=m=>m.glazeMix?`${m.glaze} · 自调 ${glazeColor(m).toUpperCase()}`:m.glaze;
 const motifs=Object.keys(globalThis.KilnPrints||{});
 const rubric=[['器形美感',35],['纹样特色与美感',40],['制作质量',25]];
 // The gateway and both exhibition pages share the same inclusive cutoff and destinations.
 const exhibitScore=80;
 const galleries={
  hall:{title:'大厅共享展馆',page:'index.html'},
  centenary:{title:'建军百年共享展馆',page:'index.html?room=centenary'}
 };
 const titles=['拉坯定形','落笔绘青','浸釉润色','入窑候火','开窑落款'];
 const round=x=>Math.round(x*100)/100;
 // The profile and wall share 15 stations (foot to rim); thicknesses are radial mm.
 const blankWall=()=>[7,6.5,6,5.8,5.5,5.2,5,5,5,4.8,4.6,4.4,4.2,4,3.8];
 // An explicit (even empty) geometry always wins over a manual preset of the same name.
 const hasParts=m=>m?.geometry ? ['spout','handle','lid'].some(k=>m.geometry[k].length) : ['茶壶','水壶','执壶','马克杯','盖罐'].includes(m?.form??m);
 const artTitle=m=>{
  const layer=m.strokes.find(s=>s.kind==='stamp');
  return m.motif||(layer?typeof layer.art==='string'?layer.art:layer.art.name:m.strokes.some(s=>!s.erase)?'手绘':'素面');
 };
 // Length is measured out from the widest point. Height is relative to the rim.
 const pot=m=>!m.geometry&&['茶壶','水壶','执壶'].includes(m.form);
 const spoutLimits={length:[3,10],level:[80,130],width:[.8,2.6],bend:[25,75]};
 const newSpout=name=>({length:name==='执壶'?6.4:name==='水壶'?5.6:5,level:100,width:name==='水壶'?1.8:1.5,bend:47});
 function readSpout(m){
  if(!pot(m))throw Error('Invalid pot');
  const values={};
  for(const [key,[min,max]] of Object.entries(spoutLimits)){
   const n=m.spout?.[key];if(!Number.isFinite(n)||n<min||n>max)throw Error('Invalid spout');values[key]=n;
  }
  return values;
 }
 // The grip is measured across the middle of the handle in cm. Until the
 // artist pinches it, the original diameter follows the size of the body.
 const hasHandle=m=>pot(m)||(!m.geometry&&m.form==='马克杯');
 const gripMin=.4,gripMax=2.4;
 function handleSpec(m){
  const r=Math.max(...m.radii),h=m.height;
  const natural=Math.min(h*.65,r)*.21*(m.form==='水壶'?.72:.98);
  // Keep a finger opening on narrow or squat bodies.
  const max=Math.floor(Math.min(gripMax,r*.38,h*.23)*10)/10;
  return {min:gripMin,max,value:clamp(m.handleWidth??natural,gripMin,max),natural};
 }
 function readHandleWidth(m){
  const n=m.handleWidth;
  if(!hasHandle(m)||!Number.isFinite(n)||n<gripMin||n>gripMax)throw Error('Invalid handle width');
  return n;
 }
 // A manual fitting has two joined Beziers. Store material-space displacements,
 // not screen points: turning, zooming or resizing the pot cannot move a stroke.
 const intervals=24,lastRing=2*intervals;
 function readSculpt(m){
  const data=m.sculpt,out={};
  if(!data||typeof data!=='object'||Array.isArray(data)||!hasHandle(m))throw Error('Invalid sculpt');
  for(const part of Object.keys(data)){
   const rows=data[part];
   if(!(part==='handle'||part==='spout'&&m.spout&&pot(m))||!Array.isArray(rows)||rows.length!==lastRing+1)throw Error('Invalid ring count');
   out[part]=Array.from(rows,(row,i)=>{
    const fixed=i===0||part==='handle'&&i===lastRing;
    if(!Array.isArray(row)||row.length!==3||![0,1,2].every(k=>Number.isFinite(row[k])&&Math.abs(row[k])<=(fixed?0:k===2?1.4:4)))throw Error('Invalid section');
    return row.slice();
   });
  }
  return out;
 }
 function reshape(rows,offsets,part){
  if(!offsets)return rows;
  return rows.map(([x,y,tx,ty,r,v],i)=>{
   const [dx,dy,dr]=offsets[i],a=Math.max(0,i-1),b=Math.min(lastRing,i+1);
   // Differentiate only the deformation so untouched rings keep their exact
   // analytic tangents. In particular, a pinch must not swivel the spout lip.
   if(i&&(i<lastRing||part==='spout')&&(offsets[a][0]!==offsets[b][0]||offsets[a][1]!==offsets[b][1])){
    const ds=Math.hypot(rows[b][0]-rows[a][0],rows[b][1]-rows[a][1])||1;
    tx+=(offsets[b][0]-offsets[a][0])/ds;ty+=(offsets[b][1]-offsets[a][1])/ds;
    const len=Math.hypot(tx,ty)||1;tx/=len;ty/=len;
   }
   const width=clamp(r+dr,Math.min(r,part==='handle'?.19:.27),Math.max(r,part==='handle'?1.52:2.1));
   return [x+dx,y+dy,tx,ty,width,v];
  });
 }
 // Capture the unmodified profile once per stroke. Each move is relative to
 // pointer-down, so a slow drag and one long move give identical results.
 function sculptStroke(m,part,ring,bend,span){
  const handle=part==='handle',base=fittings({...m,sculpt:null},true)[part+'Path'];
  const start=m.sculpt?.[part]||base.map(()=>[0,0,0]),before=reshape(base,start,part);
  const weights=base.map((_,i)=>{
   const d=Math.abs(i-ring)/span,foot=handle?Math.min(i,lastRing-i):i;
   const u=Math.min(1,foot/(bend?(handle?8:12):4));
   return Math.max(0,1-d*d)**3*u*u*(3-2*u);
  });
  const separation=([x,y,tx,ty,r])=>{
   // Check the inner edge against the changing shoulder, lid and wheel.
   const edge=(side)=>{
    const px=Math.abs(x+side*ty*r),py=y-side*tx*r;
    if(py>m.height+m.radii.at(-1)*.86)return py-m.height-m.radii.at(-1)*.86;
    const wall=py<m.height?radius(m.radii,py/m.height):Math.max(0,m.radii.at(-1)*1.05-(py-m.height)*1.55);
    return Math.min(py,px-wall);
   };
   return Math.min(edge(-1),edge(1));
  };
  const clearance=before.map(p=>Math.min(.12,separation(p)));
  const space=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])-Math.hypot(a[2]-b[2],a[3]-b[3])*Math.max(a[4],b[4]);
  const room=before.map((p,i)=>i?Math.min(.012,space(before[i-1],p)):0);
  function fits(rows){
   for(let i=1;i<=lastRing;i++){
    const a=rows[i-1],b=rows[i],p=base[i-1],q=base[i],vx=q[0]-p[0],vy=q[1]-p[1];
    if((b[0]-a[0])*vx+(b[1]-a[1])*vy<.18*(vx*vx+vy*vy))return false;
    // Socket rings are blended into the body by sweep rather than free tubes.
    if(handle?Math.min(i,lastRing-i)<5:i<10)continue;
    if(space(a,b)<room[i]-.001||separation(b)<clearance[i]-.001)return false;
   }
   return true;
  }
  return (dx,dy,dr)=>{
   const shift=(x,d,limit)=>Math.round(clamp(x+d,-limit,limit)*1e5)/1e5;
   const attempt=f=>start.map(([x,y,r],i)=>{
    const w=weights[i]*f;
    if(bend)return [shift(x,dx*w,4),shift(y,dy*w,4),r];
    const size=base[i][4];
    return [x,y,shift(r,clamp(dr*w,Math.min(size,handle?.19:.27)-size-r,Math.max(size,handle?1.52:2.1)-size-r),1.4)];
   });
   let result=start,lo=0,hi=1;
   // Approach the last safe bend instead of folding rings through one another.
   for(let i=0;i<10;i++){
    const f=i?(lo+hi)/2:1,trial=attempt(f);
    if(fits(reshape(base,trial,part))){result=trial;lo=f;if(i===0)break;}else hi=f;
   }
   return result;
  };
 }
 const preset=name=>({form:name,geometry:null,spout:pot({form:name})?newSpout(name):null,handleWidth:null,sculpt:null,plain:false,solid:name==='泥团',opening:name==='泥团'?0:1,parts:[1,1,1],height:forms[name][0],radii:forms[name][1].slice(),smooth:Array(15).fill(0)});
 function sample(nodes,v){
  const t=clamp(v,0,1)*14,i=Math.min(13,Math.floor(t)),f=t-i;
  return nodes[i]+(nodes[i+1]-nodes[i])*f;
 }
 function wall(m,v){return sample(m.walls,v)/10;}
 function restore(m){return {solid:false,opening:1,parts:[1,1,1],dose:.65,walls:Array(15).fill(4.9),smooth:Array(15).fill(0),...m};}
 const formTitle=m=>m.form==='泥团'&&!m.solid?'手塑坯':m.form;
 function initial(){return {...preset('泥团'),walls:blankWall(),motif:'',repeats:3,band:48,ink:84,glaze:'月白釉',gloss:72,dose:.65,coated:0,target:1280,strokes:[],name:'',meaning:''};}
 function radius(nodes,v){
  const end=nodes.length-1,t=clamp(v,0,1)*end,i=Math.min(end-1,Math.floor(t)),p=t-i;
  const a=nodes[Math.max(0,i-1)],b=nodes[i],c=nodes[i+1],d=nodes[Math.min(end,i+2)];
  return clamp(b+.5*p*(c-a+p*(2*a-5*b+4*c-d+p*(3*(b-c)+d-a))),1.55,12.8);
 }
 function glazeAdvice(m){
  if(m.dose<.42)return '釉层太薄，烧后容易发涩。把厚度调到 0.45 mm 以上，再检查有没有漏釉。';
  if(m.dose>.9)return '这层釉有些厚，容易往器足流。先把厚度减到 0.90 mm 以内。';
  if(m.coated>=.96)return `这件${formTitle(m)}可以试烧了。转一圈看看${hasParts(m)?'接缝和边缘':'口沿和器足'}，检查有没有露出暖色的底坯。`;
  if(m.coated>0)return '转到背面看看，露出暖色底坯的地方还要补釉。'+(hasParts(m)?'按住各个部位单独补淋，覆盖到 96% 以上再烧。':'从干斑上沿往下淋，覆盖到 96% 以上再烧。');
  const art=artTitle(m),base=art==='素面'?`这件${formTitle(m)}是素面，柔和的光泽更能衬出轮廓。`:
   `这件${formTitle(m)}上的${art}${m.ink>76?'用色较浓，月白釉能衬出笔触的深浅。':'用色清淡，薄施影青釉能添一层水色。'}`;
  return base+(pot(m)?'从盖钮往外淋，壶嘴和把手也要单独上釉。':m.form==='盖罐'?'从盖钮向盖沿慢慢淋，再转动罐身补釉。':m.form==='马克杯'?'别忘了转过杯子，给把手也淋一层。':'先沿口沿淋一圈，再转动器物检查背面。');
 }
 function describe(m,step){
  return [
   '',
   '告诉我想画什么，我会在线生成一幅青花纹样。先在器身上预览，满意再贴上。',
   step===2?glazeAdvice(m):'',
   `这是一次模拟试烧。${glazeTitle(m)}的发色会随火候改变。靠近目标时松开鼓风，再轻按补火。`,
   `这一件从${formTitle(m)}起步，器高 ${round(m.height)} 厘米。${paintMap(m).count?'你在器身留下了 '+paintMap(m).count+' 笔。':''}要给它起个名字吗？`
  ][step];
 }
 const validName=s=>typeof s==='string'&&/^[\p{L}\p{N}·（）() -]{1,20}$/u.test(s)&&!!s.trim()&&s!=='泥团';
 // This parser is shared with the gallery service. No executable content, texture
 // locations, extra fields or unbounded tessellation from a model or a saved file.
 function readGeometry(g){
  const check=(ok,msg)=>{if(!ok)throw Error(msg)};
  const num=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
  check(g&&typeof g==='object'&&!Array.isArray(g),'geometry 需有 spout、handle、lid 三个数组，无部件用 []');
  const out={};
  for(const key of ['spout','handle','lid']){
   const path=g[key],lid=key==='lid';
   check(Array.isArray(path),key+' 必须是数组，无部件用 []');
   if(!path.length){out[key]=[];continue;}
   check(lid?path.length>=4&&path.length<=16:path.length>=3&&path.length<=10,key+' 控制点数量有误');
   out[key]=path.map(p=>{
    check(Array.isArray(p)&&(lid?p.length===2&&num(p[0],0,1.35)&&num(p[1],0,.7):
     p.length===3&&num(p[0],-2.8,2.8)&&num(p[1],.01,2.3)&&num(p[2],.02,.42)),key+' 点的维度或比例超出范围');
    return p.slice();
   });
   const a=path[0],b=path.at(-1);
   if(lid){
    check(a[0]>=.85&&a[1]<=.08&&b[0]<=.1&&b[1]>a[1],'盖子剖面须从口沿 [1,0] 向上到盖钮顶心 [0,高度]');
   }else{
    check(a[1]<=1&&Math.abs(a[0])>.05,key+' 根部须在器身侧壁');
    if(key==='spout')check(Math.abs(b[0])>=1.08&&b[0]*a[0]>0&&b[1]>a[1],'壶嘴应从器身向外上方伸出');
    else check(b[1]<=1&&Math.abs(b[0])>.05&&(a[0]*b[0]<0?path.some(p=>p[1]>1.15):Math.abs(a[1]-b[1])>.1&&path.some(p=>Math.abs(p[0])>1.1)),'把手应留出握持空间，两端接器壁');
   }
  }
  return out;
 }
 function paintMap(m){
  const areas={count:0,shoulder:0,belly:0,base:0};
  for(const stroke of m.strokes){
   if(stroke.erase||stroke.kind)continue;
   areas.count++;
   for(const [,v] of stroke.points)areas[v<.33?'shoulder':v<.67?'belly':'base']++;
  }
  return areas;
 }
 // The model returns only data, not markup or executable expressions. Keep completed stages immutable.
 function validate(raw,m,step){
  if(!raw||typeof raw!=='object'||typeof raw.reason!=='string'||!raw.reason.trim())throw Error('Invalid proposal');
  const r={...m},value=(x,a,b)=>{if(typeof x!=='number'||!Number.isFinite(x))throw Error('Invalid number');return round(clamp(x,a,b))};
  r.target=Math.round(value(raw.target,1230,1320)/5)*5;
  if(step===2){
   if(typeof raw.glaze!=='string'||!Object.hasOwn(glazes,raw.glaze))throw Error('Unknown glaze');
   r.glaze=raw.glaze;delete r.glazeMix;
   r.gloss=Math.round(value(raw.gloss,20,100));r.dose=Math.round(value(raw.dose,.45,.9)*20)/20;
   return r;
  }
  if(typeof raw.name!=='string'||!raw.name.trim()||typeof raw.meaning!=='string'||!raw.meaning.trim())throw Error('Missing title');
  r.name=raw.name.trim().slice(0,24);r.meaning=raw.meaning.trim().slice(0,135);
  return r;
 }
 const fields={target:'模拟温度，影青釉约1265、月白釉1280、暖玉釉1290，取5的倍数',
  name:'作品名，2~8字',meaning:'解读意境，40字以内',reason:'说清具体设计如何呼应构想，50字内'};
 function prompt(step,variation){
  const schema=step===2?{
   glaze:`按器形和纹样选自${Object.keys(glazes)}`,dose:'建议釉厚，0.45 到 0.90 毫米，步长 0.05',gloss:'光泽百分比，整数 20 到 100',target:fields.target,
   reason:'结合这件器物的形状、纹样与用户意愿，解释厚薄和光泽如何影响观感，给出一个具体的淋釉动作或漏釉风险。70字以内。'
  }:fields;
  return `你是瓷光集的陶艺设计师小青，当前工序「${titles[step]}」。之前已完成的工序不可修改。`+
   (variation?'按原意给一个不同的方案。':'按用户的要求提出方案。')+
   '仅用于数字模拟。只返回一个合法 JSON 对象，不要 Markdown。以下字段必须全部返回，数值不带单位：'+JSON.stringify(schema);
 }
 // Check each capability independently. Chat credentials do not imply image access.
 async function probe(images=false,grading=false){
  const local=location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const gateway=window.LIB_AI?.config?.endpoint;
  const urls=[];
  if(gateway&&(local||!/^https?:\/\/(127\.0\.0\.1|localhost|\[::1\])(:|\/)/i.test(gateway)))urls.push(gateway);
  if(/^https?:$/.test(location.protocol))urls.push(new URL('/api/chat',location.href).href);
  const services=await Promise.all([...new Set(urls)].map(async url=>{
   try{
    const res=await fetch(url.replace(/\/chat\/?$/,'/health'),{cache:'no-store',signal:AbortSignal.timeout(2700)});
    if(res.ok){const d=await res.json();if(typeof d.configured==='boolean'){
     const ready=grading?(d.reviewConfigured??d.configured):d.configured;
     const status=images?(d.imageConfigured===true?'ready':'noimage'):ready?'ready':'unconfigured';
     return {url,status,vision:grading&&d.visionReview===true};
    }}
   }catch{/* An unavailable health route is not an AI result. */}
  }));
  return services.find(s=>s?.status==='ready')||services.find(Boolean)||{status:'offline',url:urls[0]};
 }
 // Recover only unambiguous number punctuation outside JSON strings. A truncated
 // design or any other malformed response must go back to the provider.
 function parseReply(text){
  const data=text.slice(text.indexOf('{'),text.lastIndexOf('}')+1);
  // JSON mode can still quote dimensions. Only coerce numeric fields with a
  // complete numeric literal (and, if present, the field's own unit).
  const units={dose:/\s*(?:mm|毫米)$/i,target:/\s*(?:℃|°C)$/i,gloss:/%$/};
  function read(key,value){
   if(typeof value!=='string'||!Object.hasOwn(units,key))return value;
   const literal=value.trim().replace(units[key],'');
   return /^-?(?:\d+\.?\d*|\.\d+)$/.test(literal)?Number(literal):value;
  }
  try{return JSON.parse(data,read)}catch{
   return JSON.parse(data.replace(/"(?:\\.|[^"\\])*"|,\s*(?=[}\]])|([,:\[]\s*-?)\.(?=\d)/g,
    (token,lead)=>token[0]==='"'?token:lead?lead+'0.':''),read);
  }
 }
 const messages={
  offline:'无法连接小青服务。请检查服务是否已启动，再重新检测。',unconfigured:'已连上小青服务，尚未配置模型密钥。请在服务端的 .env 中设置 AI_API_KEY。',
  region:'图片服务暂不支持当前访问地区。你的作品已保留，仍可手绘或使用纹样库。',
  imageNetwork:'工坊未能连上图片服务。请检查服务端的网络连接和图片服务地址。',
  quota:'图片服务的额度不足或已达到支出上限。请先检查 API 账单和用量限制，原作已保留。',
  noimage:'尚未配置图片生成服务。点击上方「生图未配置」查看接入方法，不会改用本地纹样。',
  badimage:'没有收到有效的纹样图片，已保留原作。请重试或修改描述。',
  refused:'图片服务未接受请求，请修改描述或检查生图模型设置。',
  rejected:'在线模型授权失败，请检查服务端密钥。',busy:'模型繁忙或额度不足，请稍后重试。',
  invalid:'在线模型返回的方案不完整，原作已保留。请重新生成。',timeout:'AI 响应超时，请重试。',error:'在线模型暂时不可用，请稍后重试。'
 };
 class PlanError extends Error{constructor(code){super(messages[code]);this.code=code;}}
 async function plan(q,m,step,signal,{history=[],variation=false}={}){
  if(![1,2,3].includes(step))throw Error('Not an AI step');
  const images=step===1,{url,status}=await probe(images);
  signal.throwIfAborted();
  if(status!=='ready')throw new PlanError(status);
  let body;
  if(images){
   // Only the user's instructions are sent to the image model, not a library
   // entry, an existing design, an earlier bitmap or a chat-generated path.
   body={prompt:[...history,...(variation?['保持题材，重新构图。']:[q])].join('；')};
  }else{
   const {strokes,smooth,coatGrid,partCoat,parts,sculpt,...measurements}=m;
   const decals=strokes.filter(s=>s.kind==='stamp').slice(-6).map(s=>[typeof s.art==='string'?s.art:s.art.name,s.u,s.v]);
   const context=['当前作品：'+JSON.stringify({...measurements,brush:paintMap(m),decals})];
   if(history.length)context.push('已采纳的修改方向：'+JSON.stringify(history));
   body={mode:'atelier',system:prompt(step,variation),question:q,context};
  }
  const controller=new AbortController(),cancel=()=>controller.abort(),timer=setTimeout(cancel,images?155000:62000);
  signal.addEventListener('abort',cancel,{once:true});
  try{
   const endpoint=images?url.replace(/\/chat\/?$/,'/images'):url;
   const res=await fetch(endpoint,{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:controller.signal});
   if(!res.ok){
    if(images&&(res.status===502||res.status===403)){
     const failure=await res.json().catch(()=>null);
     if(failure?.code==='image_region')throw new PlanError('region');
     if(failure?.code==='image_connection')throw new PlanError('imageNetwork');
    }
    throw new PlanError(({400:images?'refused':'invalid',401:'rejected',403:'rejected',402:images?'quota':'busy',429:'busy',404:'offline',501:'offline',503:images?'noimage':'unconfigured',504:'timeout'})[res.status]||(images?'badimage':'error'));
   }
   try{
    const response=await res.json();
    if(images){
     const art=await KilnInk.fromImage(response.image,'青花新绘');
     const aspect=clamp(m.height*KilnInk.W/(2*Math.PI*radius(m.radii,.5)*KilnInk.H),.25,2.5);
     const sticker={...KilnInk.stamp(art,.5,.5,Math.min(425,520/aspect)),aspect,trial:true};
     const design={...m,plain:false,strokes:[...m.strokes.filter(s=>!s.trial),sticker]};
     return {design,title:(history[0]||q).trim().slice(0,14),reason:'贴上后可移动、缩放、旋转，或用画笔续绘。',source:'AI 在线生图'};
    }
    const raw=parseReply(String(response.answer||''));
    return {design:validate(raw,m,step),reason:raw.reason.trim().slice(0,145),source:'在线 AI'};
   }catch{throw new PlanError(images?'badimage':'invalid')}
  }catch(err){
   if(signal.aborted)throw err;
   if(controller.signal.aborted)throw new PlanError('timeout');
   throw err instanceof PlanError?err:new PlanError('offline');
  }finally{clearTimeout(timer);signal.removeEventListener('abort',cancel);}
 }
 // Stored work is user-controlled. Never interpolate arbitrary motif/glaze names into the UI.
 function isWork(m){
  const num=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
  if(m?.geometry!=null){try{readGeometry(m.geometry)}catch{return false}}
  if(m?.spout!=null){try{readSpout(m)}catch{return false}}
  if(m?.handleWidth!=null){try{readHandleWidth(m)}catch{return false}}
  if(m?.sculpt!=null){try{readSculpt(m)}catch{return false}}
  if(m?.glazeMix!=null){try{readGlazeMix(m.glazeMix)}catch{return false}}
  if(m?.partCoat!=null&&(!Array.isArray(m.partCoat)||m.partCoat.length>24000||!m.partCoat.every(n=>num(n,0,1))))return false;
  return !!m&&(m.geometry!=null?validName(m.form):Object.hasOwn(forms,m.form))&&Object.hasOwn(glazes,m.glaze)&&(m.motif===''||motifs.includes(m.motif))&&
   (m.dose===undefined||num(m.dose,.2,1.2))&&(m.result===undefined||m.result?.passed===true&&Array.isArray(m.result.issues)&&!m.result.issues.length)&&
   (m.walls===undefined||Array.isArray(m.walls)&&m.walls.length===15&&m.walls.every(n=>num(n,2,10)))&&
   (m.parts===undefined||Array.isArray(m.parts)&&m.parts.length===3&&m.parts.every(n=>num(n,.65,1.5)))&&
   (m.smooth===undefined||Array.isArray(m.smooth)&&m.smooth.length===15&&m.smooth.every(n=>num(n,0,1)))&&!m.solid&&
   typeof m.name==='string'&&typeof m.meaning==='string'&&num(m.height,3,36)&&num(m.target,1230,1320)&&
   (m.firedAt===undefined||num(m.firedAt,850,1400))&&num(m.coated,0,1)&&num(m.ink,30,100)&&num(m.gloss,20,100)&&num(m.band,30,70)&&num(m.repeats,1,6)&&
   Array.isArray(m.radii)&&m.radii.length===15&&m.radii.every(n=>num(n,1.65,12.5))&&
   Array.isArray(m.strokes)&&m.strokes.every(KilnInk.valid);
 }
 const openForm=m=>!m.solid&&(m.geometry?!m.geometry.lid.length:!hasParts(m)||m.form==='马克杯')&&m.radii.at(-1)>m.height*.39;
 // The very same cross-section is used for clay, the painting surface and export.
 // A closed top becomes a shallow dimple first. Only its inner floor travels down.
 function section(m,step=4){
  const rings=[],rows=92,p=m.solid?m.opening||0:1;
  const add=(r,y,k=1,v=y/m.height,level=v)=>rings.push({r,y,k,v,level});
  const cap=v=>Math.sqrt(clamp((1-v)*15,0,1));
  const profile=v=>radius(m.radii,v)*(p+(1-p)*cap(v));
  add(.01,0,.35);add(m.radii[0]-.16,0,.63);
  for(let j=0;j<=rows;j++){
   const v=j/rows;let r=profile(v);
   if(step===0)r+=p*(.036*Math.sin(v*155)+.014*Math.sin(v*83))*(1-sample(m.smooth,v))*Math.sin(Math.PI*v);
   add(r,m.height*v+.035,Math.min(1,.76+v*4),v);
  }
  if(!p)return rings;
  const lip=profile(1),edge=wall(m,1)*p;
  for(let n=1;n<=8;n++){const a=n*Math.PI/8;add(lip-edge/2+Math.cos(a)*edge/2,m.height+.035+Math.sin(a)*edge/2,1-n*.025,1)}
  const floor=m.height-(m.height-wall(m,0)*1.3)*p*p,open=openForm(m);
  for(let j=rows-1;j>=0;j--){
   const y=floor+(m.height-floor)*j/rows,v=y/m.height;
   // Do not bore beneath the shoulder at the first touch. Widen along the profile as the thumb sinks.
   const inner=Math.min(profile(v)-wall(m,v)*p,(radius(m.radii,v)-wall(m,v))*p);
   const shade=open?.76+.22*v:.23+.53*Math.pow(v,10);
   add(inner,y+.035,shade,step===0?v:open?j/rows:.99,v);
  }
  add(.01*p,floor+.035,open?.76:.22,step===0?floor/m.height:open?0:.99,floor/m.height);return rings;
 }
 // Sweep a succession of circular sections through the X/Y meridian. Keep the
 // rims, tube interiors and knob in a shared mesh for the wheel, Canvas and GLB.
 function fittings(m,outlineOnly=false){
  if(!hasParts(m)||m.solid)return null;
  const [reach,span,dome]=m.parts||[1,1,1],h=m.height,r=Math.max(...m.radii),lip=m.radii.at(-1);
  const pos=[],uv=[],index=[],normal=[],outlines=[],regions=[],cols=32;
  let spoutPath,spoutRange,handlePath,handleRange;
  // One mesh, separate glazeable surfaces. Do not charge the sealed underside
  // of the lid or the bore inside a spout against exterior coverage.
  function sweep(rows,joint=false,name='lid',outerRows=rows.length){
   const start=pos.length/3,left=[],right=[];
   rows.forEach(([x,y,tx,ty,size,v=.993],j)=>{
    const at=start+j*cols;
    left.push([x-size*ty,y+size*tx]);right.push([x+size*ty,y-size*tx]);
    if(outlineOnly&&!joint)return;
    for(let i=outlineOnly?8:0;i<cols;i+=outlineOnly?16:1){
     const a=i*2*Math.PI/cols,s=Math.sin(a),c=Math.cos(a);
     let px=x+size*ty*s;const py=y-size*tx*s,pz=size*c;
     if(joint){
      // Both mouth skins and the handle ends meet the current curved wall.
      // Sink the first ring into the clay, blending out to the free tube.
      const distance=Math.min(j,rows.length-1-j);
      const depth=joint==='spout'?12:m.form==='水壶'?2.5:7;
      if(distance<depth){
       const r=radius(m.radii,(py-.035)/h),skin=Math.sqrt(Math.max(0,r*r-pz*pz));
       const t=distance/depth,blend=t*t*(3-2*t),side=Math.sign(x);
       const socket=skin-.16+distance*.047;
       if(joint==='handle')px-=side*Math.max(0,side*px-socket)*(1-blend);
       else px+=(socket-px)*(1-blend);
      }
      if(i===8)right[j][0]=px;
      if(i===24)left[j][0]=px;
     }
     if(outlineOnly)continue;
     pos.push(px,py,pz);uv.push(.25+.045*s,v);
     if(!j)continue;
     const a0=at+i,a1=at+(i+1)%cols;
     index.push(a0-cols,a1-cols,a0,a1-cols,a1,a0);
    }
   });
   if(!outlineOnly)regions.push({name,start,end:pos.length/3,first:start+(name==='lid'?cols:0),last:start+outerRows*cols});
   outlines.push([...left,...right.reverse()]);
  }
  // A hollow tapered S-shaped spout, or a solid strap handle. The opening uses
  // the same local normal as the path, including on the returning inner skin.
  function tube(curves,width,hollow=false,joint=false){
   let rows=[];
   curves.forEach(([a,b,c,d],k)=>{
    for(let i=k?1:0;i<=intervals;i++){
     const f=i/intervals,g=1-f,t=(k+f)/curves.length;
     const at=j=>g**3*a[j]+3*g*g*f*b[j]+3*g*f*f*c[j]+f**3*d[j];
     const slope=j=>g*g*(b[j]-a[j])+2*f*g*(c[j]-b[j])+f*f*(d[j]-c[j]);
     const x=slope(0),y=slope(1),len=Math.hypot(x,y)||1;
     rows.push([at(0),at(1),x/len,y/len,width?width(t):Math.max(.01,at(2)),hollow&&t>.91&&t<.96?.974:.994]);
    }
   });
   if(joint)rows=reshape(rows,m.sculpt?.[joint],joint);
   if(joint==='spout')spoutPath=rows.slice();
   if(joint==='handle')handlePath=rows;
   if(hollow){
    const inner=rows.slice().reverse().map(([x,y,tx,ty,w])=>[x,y,tx,ty,w*.67,.997]);
    const [x,y,tx,ty,w]=rows.at(-1);
    rows.push([x+tx*w*.1,y+ty*w*.1,tx,ty,w*.84,.976],...inner);
   }
   const first=index.length;
   sweep(rows,joint,hollow?'spout':'handle',hollow?(rows.length+1)/2:rows.length);
   if(joint==='spout')spoutRange=[first,index.length];
   if(joint==='handle')handleRange=[first,index.length];
  }
  if(m.geometry){
   // Online coordinates define the entire centreline AND taper. Re-anchor just
   // the joints on the measured wall when the artist reshapes the body.
   for(const key of ['spout','handle']){
    const hollow=key==='spout',path=m.geometry[key];
    if(!path.length)continue;
    // Countersink inclined joints rather than leaving an exposed cut tube. If
    // a side loop would be buried, offset its bend enough for one tube diameter.
    const side=!hollow&&path[0][0]*path.at(-1)[0]>0;
    const thick=Math.max(...path.map(p=>p[2]));
    const ratio=side?Math.min(1,Math.abs(path.at(-1)[1]-path[0][1])*h/(4*r*thick)):1;
    const reach=Math.max(...path.map(p=>Math.abs(p[0])));
    const gap=side?Math.max(0,1+3*thick*ratio-reach):0;
    const points=path.map(([x,v,w],i)=>{
     const width=w*r*ratio,root=i===0||(!hollow&&i===path.length-1);
     const inset=m.geometry.lid.length?width:Math.min(width*.63,wall(m,v)*.85);
     const edge=Math.max(.1,radius(m.radii,v)-inset);
     return [root?Math.sign(x)*edge:(x+Math.sign(x)*gap)*r,h*v,width];
    });
    // Four/seven points are explicit cubics. Other bounded point lists are
    // through-points: interpolate them without adding an invented stock curve.
    const curves=[];
    if(points.length===4||points.length===7){
     for(let i=0;i+3<points.length;i+=3)curves.push(points.slice(i,i+4));
    }else{
     for(let i=1;i<points.length;i++){
      const a=points[i-2]||points[0],b=points[i-1],c=points[i],d=points[i+1]||c;
      curves.push([b,b.map((v,j)=>v+(c[j]-a[j])/6),c.map((v,j)=>v-(d[j]-b[j])/6),c]);
     }
    }
    tube(curves,null,hollow);
   }
   const lid=m.geometry.lid;
   if(lid.length){
    const y=h+.035+wall(m,1)*.45;
    // Close the underside against the lip, then round the supplied profile by
    // corner cutting. No fixed dome or knob is superimposed on the drawing.
    let line=lid.map(([x,v])=>[lip*x,y+h*v]);
    line[0]=[Math.max(lip*.99,line[0][0]),y];line.at(-1)[0]=0;
    for(let i=0;i<2;i++){
     const next=[line[0]];
     for(let k=1;k<line.length;k++)for(const f of [.25,.75])next.push(line[k-1].map((a,j)=>a+(line[k][j]-a)*f));
     next.push(line.at(-1));line=next;
    }
    sweep([[0,y-.07,0,1,0],[0,y-.07,0,1,lip*.97],...line.map(([size,v])=>[0,v,0,1,size])]);
   }
  }else{
   // Keep the original ceramic handles. Older saved pieces also keep the fixed mouth.
   const nozzle=pot(m)&&m.spout;
   const scale=Math.min(h*.65,r),thick=scale*.105,anchor=v=>radius(m.radii,v)-Math.min(thick*.65,.3);
   if(m.form!=='盖罐'){
    const join=nozzle||m.form==='马克杯'?'handle':false;
    const grip=handleSpec(m),ratio=grip.value/grip.natural;
    // Keep the centreline fixed, easing the change into both attachment feet.
    const girth=t=>thick*(1+(ratio-1)*(1-.58*(2*t-1)**2));
    if(m.form==='水壶'){
     // Seat both feet on the shoulder, leaving the lid free at full width.
     const shoulder=.77,x=anchor(shoulder),top=h+r*.93*span,out=Math.max(x+thick*1.5,r*1.07);
     tube([[[-x,h*shoulder],[-out,top*.92],[-out,top],[0,top]],[[0,top],[out,top],[out,top*.92],[x,h*shoulder]]],t=>girth(t)*(.72+.45*Math.abs(2*t-1)**5),false,join);
    }else{
     const high=m.form==='执壶'?.76:.8,low=m.form==='执壶'?.23:.25,out=-r-Math.min(r,h*.85)*.60*span;
     const mid=[out,h*.56];
     tube([[[-anchor(high),h*high],[out+thick,h*1.03],[out,h*.76],mid],
      [mid,[out,h*.35],[out+thick,h*.26],[-anchor(low),h*low]]],t=>girth(t)*(.98+.32*Math.cos(Math.PI*t)+.44*Math.abs(2*t-1)**8),false,join);
    }
   }
   if(m.form!=='马克杯'){
    if(nozzle){
     const x=radius(m.radii,.39),y=h*.39+.035,end=r+nozzle.length,top=h*nozzle.level/100;
     const run=end-x,rise=top-y,k=nozzle.bend/100,mid=[x+run*k,y+rise*.5];
     const tip=nozzle.width/2,flare=.55+.45*nozzle.width/newSpout(m.form).width;
     const root=Math.min(Math.min(scale*.255,h*.16,x*.35)*flare,h*.19,x*.42);
     // The controls share their tangent at the bend. The root stays horizontal
     // so changing the tip or the bore never pries the socket away from the wall.
     tube([[[x,y],[x+run*k*.64,y],[mid[0]-run*.087,mid[1]-rise*.23],mid],
      [mid,[mid[0]+run*.087,mid[1]+rise*.23],[end-run*(1-k)*.41,top-rise*.11],[end,top]]],
      t=>root*(1-t)**2+tip*(1-(1-t)**2)*(.83+.17*Math.exp(-(((t-1)/.06)**2))),true,'spout');
    }else if(m.form!=='盖罐'){
     const end=r+r*reach*(m.form==='执壶'?.94:.77),middle=[r+(end-r)*.46,h*.7];
     tube([[[anchor(.39),h*.39],[r+(end-r)*.34,h*.43],[middle[0]-(end-r)*.1,h*.56],middle],
      [middle,[middle[0]+(end-r)*.14,h*.896],[end-(end-r)*.24,h*.91],[end,h*.997]]],
      t=>scale*(.094+.158*(1-t)**2+.022*Math.exp(-(((t-.98)/.058)**2))),true);
    }
    const base=h+.035+wall(m,1)/2,top=dome*Math.min(lip*.42,h*.21),knob=Math.min(lip*.23,h*.113);
    const lid=[[0,-.16],[.88,-.16],[.94,-.16],[1.012,-.04],[1.045,.03],[1.045,.10,.974],[1.019,.17,.974],[.997,.2],[.955,.24],[.93,.28,.974],[.9,.32,.974]];
    for(let j=0;j<=16;j++){const u=.89-j*.047;lid.push([u,1-.84*u*u]);}
    const rings=lid.map(([u,y,v])=>[0,base+y*top,0,1,lip*u,v]);
    for(const [u,y,v] of [[.54,.03],[.49,.23],[.54,.35,.974],[.83,.52,.974],[.98,.76,.974],[1,1,.974],[.91,1.28,.974],[.73,1.44,.974],[.49,1.54,.974],[.15,1.57],[0,1.57]])rings.push([0,base+top+y*knob,0,1,u*knob,v]);
    sweep(rings);
   }
  }
  if(outlineOnly)return {outlines,handlePath,spoutPath};
  // Area-weighted normals, shared across the circular seam.
  normal.length=pos.length;normal.fill(0);
  for(let i=0;i<index.length;i+=3){
   const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3;
   const x=pos[b]-pos[a],y=pos[b+1]-pos[a+1],z=pos[b+2]-pos[a+2];
   const u=pos[c]-pos[a],v=pos[c+1]-pos[a+1],w=pos[c+2]-pos[a+2];
   for(const j of [a,b,c]){normal[j]+=y*w-z*v;normal[j+1]+=z*u-x*w;normal[j+2]+=x*v-y*u;}
  }
  for(let i=0;i<normal.length;i+=3){
   const len=Math.hypot(normal[i],normal[i+1],normal[i+2])||1;
   for(let j=0;j<3;j++)normal[i+j]/=len;
  }
  return {pos,uv,normal,index,outlines,regions,cols,spoutPath,spoutRange,handlePath,handleRange};
 }
 const api={readGlazeMix,glazeColor,glazeTitle,rubric,exhibitScore,galleries,section,fittings,readSculpt,sculptStroke,pot,newSpout,spoutLimits,readSpout,hasHandle,handleSpec,readHandleWidth,openForm,wall,sample,restore,readGeometry,validName,artTitle,hasParts,formTitle,references,closest,borrow,isWork,clamp,round,forms,glazes,motifs,titles,initial,preset,radius,describe,plan,probe};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else window.KilnDesign=api;
})();
