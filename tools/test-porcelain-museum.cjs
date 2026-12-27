/* Run with node tools/test-porcelain-museum.cjs. Distances are model metres. */
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const context=vm.createContext({window:{}});
for(const f of ['museum_data.js','museum-walk.js']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../web/modules/exhibitions',f),'utf8'),context);
}
const {canWalk, advance, roomAt, eye}=context.window.MuseumWalk;
assert.equal(eye,1.8);
// Exact wall planes and door spans of the Blender shell, including the north corridor.
function wall(axis,at,from,to,gaps=[]){
  for(let i=Math.round(from*10);i<=Math.round(to*10);i++){
    const q=i/10;
    if(gaps.some(([min,max])=>q>min&&q<max)) continue;
    assert.ok(!(axis==='x'?canWalk(at,q):canWalk(q,at)),`hole at ${axis}=${at}, ${q}`);
  }
}
for(const x of [0,160])wall('x',x,0,128);
for(const x of [54.4,105.6])wall('x',x,0,128,[[22.4,32],[80.8,87.2]]);
for(const y of [0,16,128])wall('y',y,0,160);
wall('y',40,0,54.4,[[9.6,16]]);
wall('y',51.2,105.6,160,[[144,150.4]]);
wall('y',68.8,105.6,160,[[112,118.4]]);
wall('y',80,54.4,105.6,[[73.6,86.4]]);
wall('y',88,0,160,[[73.6,86.4],[89.6,99.2]]);
const loaded=()=>true;
for(const [x,y,dx,dy] of [[54.4,27.2,1,0],[54.4,84,1,0],[105.6,27.2,1,0],[105.6,84,1,0],
 [12.8,40,0,1],[147.2,51.2,0,1],[115.2,68.8,0,1],[80,80,0,1],[80,88,0,1],[94.4,88,0,1]]){
  for(const side of [-1,1]){
    const a=x-dx*side,b=y-dy*side;
    assert.ok(canWalk(a,b),`entry blocked at ${a},${b}`);
    const end=advance(a,b,2*dx*side,2*dy*side,loaded);
    assert.ok(Math.hypot(end.x-x-dx*side,end.y-y-dy*side)<.001,`blocked door ${x},${y}`);
  }
}
assert.equal(roomAt(80,84),'hall');assert.equal(roomAt(80,90),'centenary');
assert.ok(advance(80,84,0,10,id=>id==='hall').y<88,'unloaded room');
assert.ok(advance(80,34,0,31,loaded).y<38,'central exhibit');
assert.ok(advance(80,34,0,-30,loaded).y>16,'front boundary');
const sliding=advance(50,44,10,4,loaded);
assert.ok(sliding.x<54&&sliding.y>47.9,'diagonal wall slide');
console.log('Museum: fixed eye, solid walls, 10 open passages in both directions, sliding, exhibits and unloaded rooms OK');
