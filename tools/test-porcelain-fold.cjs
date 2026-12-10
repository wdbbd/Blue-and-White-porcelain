// Run with: node tools/test-porcelain-fold.cjs (no browser or dependencies).
// Sample the actual meshes, not a second implementation of the paper hinge.
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const node=()=>({style:{setProperty(){}},setAttribute(){},append(...children){for(const n of children)n.parentNode=this;}});
const scenes=Array.from({length:2},(_,i)=>({floor:'wares',en:'Test',mark:'Test',go:'Test',
  print:['Left heading','Left line 1','Left line 2','Right heading','Right line 1','Right line 2'].map(s=>`${s} / ${i+1}`)}));
const ctx=vm.createContext({window:{},URL,document:{baseURI:'https://example.invalid/',createElement:node,
  querySelectorAll(selector){assert.equal(selector,'#book-deck > .spread');return scenes;}}});
for(const name of ['bowl','paper']){const file=path.join(__dirname,`../web/assets/js/porcelain-${name}.js`);vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});}
const {PorcelainPaper:paper,PorcelainBowl:model}=ctx.window,tilt=3.2;
let figure,leaf,mask;
const mesh={select:()=>true,bowlReady:()=>true,paint:v=>{leaf=v;},overlay:v=>{figure=v;}};
const fold=model.mount(node(),node(),paper,tilt,mesh),curl=paper.curl(node(),mesh);
const proofCurl=paper.curl(node(),{select:()=>false,proofLeaf:()=>true,occlude:v=>{mask=v;}});
const dist=(v,a,b)=>Math.hypot(v[a]-v[b],v[a+1]-v[b+1],v[a+2]-v[b+2]);
function pattern(v){const lengths=[];
  // Below the waist the printed face and the narrow cut edge share a seam.
  // The upper wall and rim follow the two gussets in each eight-quad sector.
  for(let i=0;i<32;i++){const a=i*8*24;
    lengths.push(dist(v,a,a+24+12),dist(v,a+4*24,a+4*24+12),dist(v,a+5*24,a+5*24+6));}
  return lengths;
}
function near(a,b,eps,label){assert.equal(a.length,b.length,label);for(let i=0;i<a.length;i++)assert.ok(Math.abs(a[i]-b[i])<eps,`${label}[${i}]: ${a[i]} vs ${b[i]}`);}
fold.binding(1,1,true,true);const open=pattern(figure);
function stock(){assert.ok(figure.every(Number.isFinite));near(pattern(figure),open,.0001,'cut paper length');
  for(let i=figure.length-8*24;i<figure.length;i+=4*24){assert.ok(Math.abs(dist(figure,i,i+12)-80)<.001,'short glue link stretched');assert.ok(Math.abs(dist(figure,i+24,i+36)-150)<.001,'long glue link stretched');}}
for(const g of [.001,.02,.18,.5,.82,.999,1]){fold.binding(g,g,true,true);stock();}
for(const grip of [-1,0,.78,1])for(const t of [.001,.08,.24,.4,.5,.60,.72,.8,.92,.99,.9999]){
  const pose=curl(scenes,0,1,t,tilt,grip,model.shoe);fold.sheet(pose.crease,pose.glue);stock();
  const held=figure.slice(),skin=leaf.slice();assert.ok(skin.every(Number.isFinite));
  // The pictured glue tongue must follow the sampled material point, not
  // just the nominal angle of a moving rectangle. Its centre is 19 along V.
  const g=pose.glue,i=held.length-48;
  near(Array.from({length:3},(_,j)=>(held[i+j]+held[i+6+j])*.5),g.point.map((x,j)=>x+19*g.V[j]+.65*g.N[j]),.0001,'moving glue');
  const back=curl(scenes,1,0,1-t,tilt,grip,model.shoe);fold.sheet(back.crease,back.glue);
  near(held,figure,.0001,'reversed sleeve');near(skin,leaf,.0001,'reversed page');
  proofCurl(scenes,0,1,t,tilt,grip,model.shoe);near(skin,mask,.0001,'software occluder');
}
console.log('Fold OK: fixed-length walls, rim, links, glue registration, reversibility and software mask.');
