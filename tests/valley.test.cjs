// Run with node tests/valley.test.cjs. Only the VM storage is touched.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const saved=new Map();
const ctx=vm.createContext({structuredClone,localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)}});
const run=js=>vm.runInContext(js,ctx);
run('const islandPlans={}');
for(const name of ['terrain','bloom','terrace','hillside/data','hillside/preset','forest/layout','valley/layout','valley/tour']){
 run(fs.readFileSync(path.join(__dirname,'..',name+'.js'),'utf8'));
}
const {islandPlans,ForestPlan,Valley,forestTour,Terrace}=run('({islandPlans,ForestPlan,Valley,forestTour,Terrace})');
const key=(x,y)=>x+y*169,patch=Valley.patch(ForestPlan);
const original=islandPlans.forest.model();
let different=0;
for(let i=0;i<169*140;i++){
 const inside=Valley.inside(i%169,Math.floor(i/169));
 assert.equal(patch.land[i],inside?forestTour.now.land[i]:ForestPlan.land[i]);
 if(inside)assert.equal(ForestPlan.land[i],forestTour.old.land[i]);
 if(patch.land[i]!==ForestPlan.land[i])different++;
}
assert.equal(different,468);
for(const name of ['valley','valley89']){
 const plan=islandPlans[name],m=plan.model();
 assert.equal(m.issues.length,0);
 assert.equal(m.farms.reduce((n,u)=>n+u.w*u.h,0),plan.lite?77:89);
 assert.equal(m.raw,patch.land.replace(/[a-d]/g,'W'));
 assert.equal(m.anchors.ramp.length,19);
 assert.equal(m.anchors.bridge.length,4);
 assert.equal(plan.defaultBase(plan.zones[15].slice(1,3)),'lake');
 assert.equal(plan.zones[15][2],35);
 const origin=plan.references.find(r=>r.id==='lake');
 assert.equal(origin.p.join(','),'40,46');
 for(let y=16;y<=46;y++)for(let x=25;x<=55;x++){
  assert.equal(m.roads.has(key(x,y)),forestTour.now.roads.includes(key(x,y)));
 }
 const roads=new Set(m.roads),ramps=new Map();
 for(const [pos,j] of m.used){
  if(['bridge','ramp'].includes(m.units[j].kind)){roads.add(pos);ramps.set(pos,j)}
 }
 const reachable=new Set([key(34,123)]);
 for(const i of reachable)for(const d of [1,-1,169,-169]){
  const j=i+d;
  if(roads.has(j)&&(m.raw[i]===m.raw[j]||ramps.has(i)&&ramps.get(i)===ramps.get(j)))reachable.add(j);
 }
 for(const i of m.doors.keys())assert(reachable.has(i));
 const points=Valley.route[3];
 let [x,y]=points[0];
 for(const [a,b] of points.slice(1)){
  assert(a===x||b===y);
  while(x!==a||y!==b){
   x+=Math.sign(a-x);y+=Math.sign(b-y);
   assert(reachable.has(key(x,y)),'route at '+[x,y]);
  }
 }
 for(let x=36;x<=44;x++)assert(m.roads.has(key(x,34))&&!m.used.has(key(x,34)));
 let valleyPeak=0,islandPeak=0,basePeak=0;
 for(let dx=-8;dx<8;dx++)for(let dy=-8;dy<8;dy++){
  for(const r of plan.audit(dx,dy).rows.values()){
   islandPeak=Math.max(islandPeak,r.total);
   if(r.x<=55&&r.x+16>25&&r.y<=46&&r.y+16>16){
    valleyPeak=Math.max(valleyPeak,r.total);
    if(dx===0&&dy===0)basePeak=Math.max(basePeak,r.total);
   }
  }
 }
 assert.deepEqual([basePeak,valleyPeak,islandPeak],[5150,5550,plan.lite?8550:9000]);
 const pos=[40,41],rem=plan.simulate('remove',pos);
 assert.equal(rem.reason,'');
 plan.apply('remove',rem);
 assert.equal(Terrace.makePlan(name,true).model().anchors.ramp.length,18);
 assert.equal(islandPlans.forest.model(),original);
 assert.equal(islandPlans[plan.lite?'valley89':'valley'].model().anchors.ramp.length,19);
 const restore=plan.simulate('hillStep',pos);
 assert.equal(restore.reason,'');
 plan.undo();
 assert.equal(Terrace.makePlan(name,true).model().issues.length,0);
}
assert.equal(saved.size,2);
console.log('Valley: 961 tiles, 468 changes, connected route, 256 offsets per farm variant, isolated saves and undo OK');
