// Run with node tests/terrace.test.cjs. No package dependencies.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const saved=new Map(),localStorage={getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)};
const sandbox=vm.createContext({localStorage,structuredClone});
vm.runInContext('const islandPlans={}',sandbox);
for(const file of ['terrain.js','terrace.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),sandbox);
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
