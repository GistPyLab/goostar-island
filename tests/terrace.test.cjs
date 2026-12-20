// Run with node tests/terrace.test.cjs. No package dependencies.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const saved=new Map(),localStorage={getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)};
const sandbox=vm.createContext({localStorage,structuredClone});
vm.runInContext('const islandPlans={}',sandbox);
for(const file of ['terrain.js','bloom.js','terrace.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),sandbox);
const {tafa,hexia}=vm.runInContext('islandPlans',sandbox);
const data=()=>tafa.model(),counts=()=>Array.from(data().cost);
const same=(a,b)=>assert.deepEqual(Array.from(a),b);
assert.equal(data().raw.length,169*140);
assert.equal(data().issues.length,0);
assert.equal(data().anchors.house.length,14);
assert.equal(data().units.filter(o=>o.kind==='farm').reduce((n,o)=>n+o.w*o.h,0),55);
same(data().anchors.bridge.map(b=>Math.round(b[2])-2),[5,3]);
assert.equal(data().anchors.ramp.length,2);
assert.notEqual(hexia.model().raw,data().raw);
assert.ok(hexia.model().issues.length>0);
const sim=(t,p,rot=0)=>tafa.simulate(t,p,rot);
function put(t,p){
 const s=sim(t,p);assert.equal(s.reason,'');tafa.apply(t,s,-1);return s.o
}
for(const [t,p,span] of [['teak',[63,87],7],['plank',[54,117],5],['grass',[52,103],2],['slope',[73,113],1]]){
 put('remove',p);assert.ok(data().issues.length);
 const o=put(t,p);assert.equal(o.w,span);assert.equal(data().issues.length,0);
 tafa.undo();tafa.undo();assert.equal(data().issues.length,0);
}
// Obstruct one lane. The 2-wide deck must shift north. Then obstruct both sides.
put('remove',[63,87]);put('fill',[63,88]);same(counts(),[0,0,1,0]);
assert.equal(sim('teak',[63,87]).o.y,86);put('fill',[63,86]);assert.ok(sim('teak',[63,87]).reason);assert.equal(sim('plank',[63,87]).reason,'');
tafa.undo();tafa.undo();tafa.undo();
for(const p of [[89,80],[34,136],[0,0],[110,77]])assert.ok(sim('up',p).reason);
assert.ok(sim('garden',[113,93]).reason);assert.ok(!sim('garden',[114,93]).reason);
put('garden',[115,93]);assert.equal(data().field.x,115);assert.equal(data().issues.length,0);tafa.undo();
assert.equal(sim('yun',[35,92],1).o.w,6);
put('up',[89,93]);same(counts(),[1,0,0,0]);assert.ok(data().issues.length);tafa.undo();
put('dig',[89,93]);same(counts(),[0,0,0,1]);put('fill',[89,93]);same(counts(),[0,0,0,0]);
assert.ok(saved.has('goostar.terrace.v1.tafa'));assert.equal(saved.size,1);
const again=vm.runInContext("Terrace.makePlan('tafa').model()",sandbox);
assert.equal(again.issues.length,0);
assert.equal(again.raw,data().raw);
console.log('Terrace geometry, edits, undo and storage OK');

// The full conversion uses a design baseline, while earthwork is measured against Tafa.
const {bloom,design}=vm.runInContext('({bloom:islandPlans.bloom,design:Bloom})',sandbox);
const full=bloom.model(),idx=(x,y)=>169*y+x;
assert.equal(full.issues.length,0);
assert.equal(full.anchors.house.length,14);
assert.equal(full.anchors.bridge.length,4);
assert.equal(full.anchors.ramp.length,6);
assert.equal(design.districts.length,15);
assert.equal(bloom.edited(),7901);
same(full.cost,[1531,14161,408,620]);
assert.equal(full.units.filter(o=>o.kind==='farm').reduce((n,o)=>n+o.w*o.h,0),55);
assert.equal(bloom.simulate('garden',[114,93]).reason,'');
const walk=new Set(full.roads);
for(const [i,j] of full.used){
 const o=full.units[j];
 if(o.kind==='bridge'||o.kind==='ramp')walk.add(i);
}
const reached=new Set([idx(34,123)]);
for(const i of reached)for(const d of [-169,169,-1,1])if(walk.has(i+d))reached.add(i+d);
assert.equal(walk.size,reached.size);
for(const i of full.doors.keys())assert.ok(reached.has(i));
for(const [k,s] of design.districts){
 const [,x,y]=bloom.zones[k];
 assert.ok(reached.has(idx(x,y)),s);
 const [[u,v]]=design.views[k],level=full.raw[idx(u,v)];
 assert.match(level,/^[0-3]$/);
 for(let a=u-4;a<=u+4;a++){
   assert.equal(full.raw[idx(a,v)],level,s);
   assert.ok(!full.used.has(idx(a,v)),s);
 }
}
for(const [name,,,segments] of design.routes){
 for(let i=1;i<segments.length;i++){
  const [a,b]=segments[i-1],[x,y]=segments[i];
  assert.ok(x===a||y===b,name);
  for(let t=0;t<=Math.abs(x-a)+Math.abs(y-b);t++)assert.ok(reached.has(idx(a+t*Math.sign(x-a),b+t*Math.sign(y-b))),name);
 }
}
for(let i=0;i<full.raw.length;i++){
 const x=i%169,y=Math.floor(i/169),a=full.raw[i];
 if('XB'.includes(data().raw[i])||(x>=79&&x<99&&y>=64&&y<91)||(x>=26&&x<=42&&y>=133))assert.equal(a,data().raw[i]);
 for(const d of [-169,169,-1,1]){
   const b=full.raw[i+d];
   if(a==='W')assert.ok(!'XB'.includes(b)&&!(+b<full.levels[i]));
   if(a==='W'&&b==='W')assert.ok(Math.abs(full.levels[i]-full.levels[i+d])<=1);
   assert.ok(!(Math.abs(+a-b)>1));
 }
}
const pt=[83,32];assert.equal(full.raw[idx(...pt)],'2');
const change=bloom.simulate('up',pt);
assert.equal(change.reason,'');bloom.apply('up',change);
assert.equal(bloom.model().cost[1],full.cost[1]-1);
assert.equal(bloom.model().changed.length,1);
assert.equal(vm.runInContext("Terrace.makePlan('bloom').model().raw",sandbox),bloom.model().raw);
bloom.apply('undoCell',bloom.simulate('undoCell',pt));
assert.equal(bloom.model().changed.length,0);
assert.equal(bloom.model().raw,full.raw);
assert.equal(tafa.edited(),0);
assert.equal(saved.size,2);
for(const [x,y] of design.links){
 const remove=bloom.simulate('remove',[x,y]);assert.equal(remove.reason,'');
 bloom.apply('remove',remove);assert.ok(bloom.model().issues.length>0);
 bloom.undo();assert.equal(bloom.model().issues.length,0);
}
console.log('Bloom terrain, routes, cameras, independent saves and all district entrances OK');
