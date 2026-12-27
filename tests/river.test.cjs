// Run with node tests/river.test.cjs. Only the VM storage is touched.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const saved=new Map();
const ctx=vm.createContext({structuredClone,localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)}});
const run=js=>vm.runInContext(js,ctx);
run('const islandPlans={}');
for(const name of ['terrain','bloom','terrace','hillside/data','hillside/preset','forest/layout','valley/layout','valley/river']){
 run(fs.readFileSync(path.join(__dirname,'..',name+'.js'),'utf8'));
}
const {islandPlans,ForestPlan,Forest,Valley,RiverValley,Terrace}=run('({islandPlans,ForestPlan,Forest,Valley,RiverValley,Terrace})');
const base=Valley.patch(ForestPlan),patch=RiverValley.patch(base);
const key=(x,y)=>x+169*y,dirs=[1,-1,169,-169],level=c=>/[a-d]/.test(c)?'abcd'.indexOf(c):Number(c);
const core=i=>Valley.inside(i%169,Math.floor(i/169));
const coreUnits=layout=>layout.units.filter(o=>Valley.inside(o.x,o.y));
assert.deepEqual(coreUnits(patch),coreUnits(base));
assert.deepEqual(patch.roads.filter(core),base.roads.filter(core));
let changed=0;
for(let i=0;i<base.land.length;i++){
 const a=patch.land[i];
 if(a===base.land[i])continue;
 changed++;
 assert(!core(i)&&/[0-3a-d]/.test(base.land[i]),'changed core or coast at '+i);
 for(const d of dirs){
  const b=patch.land[i+d];
  assert(Math.abs(level(a)-level(b))<=1,'steep edge at '+i);
  if(/[a-d]/.test(a)&&/[0-3]/.test(b))assert(level(a)<=level(b),'open water edge at '+i);
  if(/[a-d]/.test(b)&&/[0-3]/.test(a))assert(level(b)<=level(a),'low bank at '+i);
 }
}
assert.equal(changed,741);
assert.equal(RiverValley.ids.length,7);
const routes=[...Forest.routes,...RiverValley.routes];
assert.equal(routes.length,12);
for(const name of ['river','river89']){
 const plan=islandPlans[name],m=plan.model(),lite=name==='river';
 assert(plan.river&&m.river);
 assert.equal(plan.lite,lite);
 assert.equal(m.issues.length,0);
 assert.equal(m.raw,patch.land.replace(/[a-d]/g,'W'));
 assert.equal(m.farms.reduce((n,o)=>n+o.w*o.h,0),lite?77:89);
 assert.equal(m.anchors.ramp.length,19);
 assert.equal(m.anchors.bridge.length,4);
 assert.equal(m.units.filter(o=>o.kind==='timber').length,28);
 assert.equal(m.units.filter(o=>o.kind==='fruit').length,19);
 const roads=new Set(m.roads),spans=new Map();
 for(const [i,j] of m.used){
  if(['bridge','ramp'].includes(m.units[j].kind)){roads.add(i);spans.set(i,j)}
 }
 const linked=(i,j)=>m.raw[i]===m.raw[j]||spans.has(i)&&spans.get(i)===spans.get(j);
 const reachable=new Set([key(34,123)]);
 for(const i of reachable)for(const d of dirs){
  const j=i+d;
  if(roads.has(j)&&linked(i,j))reachable.add(j);
 }
 assert.equal(reachable.size,roads.size);
 assert.equal(roads.size,2020);
 assert.equal(m.doors.size,13);
 for(const i of m.doors.keys())assert(reachable.has(i),'door at '+i);
 RiverValley.ids.forEach((id,n)=>{
  const [x,y]=RiverValley.spots[n],camera=RiverValley.views[id][0];
  assert.equal(key(...plan.zones[id].slice(1,3)),key(x,y));
  assert(reachable.has(key(x,y))&&reachable.has(key(...camera)),'stop '+id);
 });
 for(const [title,,,points] of routes){
  let [x,y]=points[0];
  assert(reachable.has(key(x,y)),title+' start');
  for(const [a,b] of points.slice(1)){
   assert(a===x||b===y,title+' diagonal');
   while(x!==a||y!==b){
    const prev=key(x,y);
    x+=Math.sign(a-x);y+=Math.sign(b-y);
    assert(reachable.has(key(x,y))&&linked(prev,key(x,y)),title+' at '+[x,y]);
   }
  }
 }
 // Leave the road on dry, level ground. Include tree and flower cells in the obstacles.
 const plants=new Set(patch.units.filter(o=>!o.label).map(o=>key(o.x,o.y)));
 const ground=new Set(m.roads);
 for(const i of ground)for(const d of dirs){
  const j=i+d;
  if(m.raw[i]===m.raw[j]&&!m.used.has(j)&&!plants.has(j))ground.add(j);
 }
 for(const o of m.units){
  if(!['fruit','timber','stall','bench','table','farm','logs','crate','stove'].includes(o.kind))continue;
  let access=false;
  for(let y=o.y;y<o.y+o.h;y++)for(let x=o.x;x<o.x+o.w;x++){
   const i=key(x,y);
   if(dirs.some(d=>ground.has(i+d)&&m.raw[i]===m.raw[i+d]))access=true;
  }
  assert(access,o.label+' blocked at '+[o.x,o.y]);
 }
 let peak=0,basePeak=0;
 for(let dx=-8;dx<8;dx++)for(let dy=-8;dy<8;dy++){
  for(const row of plan.audit(dx,dy).rows.values()){
   peak=Math.max(peak,row.total);
   if(dx===0&&dy===0)basePeak=Math.max(basePeak,row.total);
  }
 }
 assert.deepEqual([basePeak,peak],lite?[6775,8550]:[6950,9000]);
 const remove=plan.simulate('remove',[40,41]);
 assert.equal(remove.reason,'');
 plan.apply('remove',remove);
 assert.equal(Terrace.makePlan(name,true).model().anchors.ramp.length,18);
 for(const sibling of ['valley','valley89',lite?'river89':'river']){
  assert.equal(Terrace.makePlan(sibling,true).model().anchors.ramp.length,19);
 }
 plan.undo();
 assert.equal(Terrace.makePlan(name,true).model().issues.length,0);
}
assert.equal(saved.size,2);
console.log('River: protected fan, 741 changes, 7 stops, 12 routes, work areas, 256 offsets per variant and isolated edits OK');
