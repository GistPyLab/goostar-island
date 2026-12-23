// Run with node tests/hillside.test.cjs. All tests use an isolated storage map.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const saves=new Map();
const ctx=vm.createContext({structuredClone,localStorage:{getItem:k=>saves.get(k)||null,setItem:(k,v)=>saves.set(k,v)}});
vm.runInContext('const islandPlans={}',ctx);
for(const file of ['terrain','bloom','terrace','hillside/data','hillside/preset','hillside/reference']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file+'.js'),'utf8'),ctx);
}
const {islandPlans,Hillside,HillPlan,HillReference,Terrace}=vm.runInContext('({islandPlans,Hillside,HillPlan,HillReference,Terrace})',ctx);
const id=(x,y)=>x+y*169;
const original=islandPlans.bloom.model();
for(const name of ['hillside','hillside77']){
 const plan=islandPlans[name],m=plan.model();
 assert.equal(m.issues.length,0);
 assert.equal(m.anchors.ramp.length,15);
 assert.equal(m.anchors.bridge.length,4);
 assert.equal(m.units.filter(t=>t.kind==='ramp'&&t.h===6&&t.w===2).length,9);
 assert.equal(Hillside.districts.length,16);
 assert.equal(Array.from(HillPlan.land).filter((c,i)=>c!==HillReference.old.land[i]).length,1563);
 assert.equal(m.raw,HillPlan.land.replace(/[a-i]/g,'W'));
 assert.deepEqual(Array.from(m.farmZones,r=>[r.count,r.total,r.prorated]),plan.lite?[[38,8150,7950],[39,8525,8007.14]]:[[44,9350,9150],[45,9725,9207.14]]);
 assert.equal(m.farms.length,6);
 const passages=new Map(),walk=new Set(m.roads);
 for(const [k,i] of m.used){
  const o=m.units[i];
  if(['ramp','bridge'].includes(o.kind)){walk.add(k);passages.set(k,i)}
 }
 const seen=new Set([id(34,123)]);
 for(const i of seen)for(const d of [-169,169,-1,1]){
  const j=i+d;
  if(walk.has(j)&&(m.raw[j]===m.raw[i]||passages.has(i)&&passages.get(i)===passages.get(j)))seen.add(j);
 }
 assert.equal(seen.size,walk.size);
 assert.equal(m.doors.size,13);
 for(const i of m.doors.keys())assert(seen.has(i));
 for(const [k,label] of Hillside.districts){
  const [,x,y]=plan.zones[k];
  assert(seen.has(id(x,y)),label);
  const [[a,b]]=Hillside.views[k];
  for(let t=a-4;t<=a+4;t++){
   const i=id(t,b);
   assert(!m.used.has(i),label);
   assert.match(m.raw[i],/^[0-3]$/);assert.equal(m.raw[i],m.raw[id(a,b)],label);
  }
 }
 for(const [label,,,points] of Hillside.routes){
  let [x,y]=points[0];
  for(const [a,b] of points.slice(1)){
   assert(a===x||b===y,label);
   while(x!==a||y!==b){
    x+=Math.sign(a-x);y+=Math.sign(b-y);
    assert(seen.has(id(x,y)),label);
   }
  }
 }
 for(const ramp of m.units.filter(t=>t.type==='hillStep')){
  const pos=[ramp.x,ramp.y+2];
  const remove=plan.simulate('remove',pos);
  assert.equal(remove.reason,'');plan.apply('remove',remove);
  assert(plan.model().issues.length);
  const restore=plan.simulate('hillStep',pos);
  assert.equal(restore.reason,'',ramp.label);
  assert.equal(restore.o.h,6);assert.equal(restore.o.w,2);assert.equal(restore.o.rot,ramp.rot);
  plan.undo();assert.equal(plan.model().issues.length,0);
 }
 const test=plan.simulate('remove',[70,83]);plan.apply('remove',test);
 const restored=Terrace.makePlan(name,true);
 assert.equal(restored.model().anchors.ramp.length,14);
 assert.equal(restored.model().farms[0].h,plan.lite?3:4);
 assert.equal(Terrace.makePlan(plan.lite?'hillside':'hillside77',true).model().issues.length,0);
 plan.undo();
 assert.equal(Terrace.makePlan(name,true).model().issues.length,0);
}
assert.deepEqual(Array.from(original.farmZones,r=>r.total),[9325,9207.14]);
assert.equal(islandPlans.bloom.model(),original);
assert.equal(saves.size,2);
console.log('Hillside: 16 districts, 13 doors, 9 long ramps, both farm budgets, saves and undo OK');
