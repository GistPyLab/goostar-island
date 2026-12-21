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
const {bloom,design}=vm.runInContext('({bloom:Terrace.makePlan("bloom"),design:Bloom})',sandbox);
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
function verifyRoutes(bloom,full,views,routes){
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
 const [[u,v]]=views[k],level=full.raw[idx(u,v)];
 assert.match(level,/^[0-3]$/);
 for(let a=u-4;a<=u+4;a++){
   assert.equal(full.raw[idx(a,v)],level,s);
   assert.ok(!full.used.has(idx(a,v)),s);
 }
}
for(const [name,,,segments] of routes){
 for(let i=1;i<segments.length;i++){
  const [a,b]=segments[i-1],[x,y]=segments[i];
  assert.ok(x===a||y===b,name);
  for(let t=0;t<=Math.abs(x-a)+Math.abs(y-b);t++)assert.ok(reached.has(idx(a+t*Math.sign(x-a),b+t*Math.sign(y-b))),name);
 }
}
}
verifyRoutes(bloom,full,design.views,design.routes);
const court=vm.runInContext('islandPlans.bloom',sandbox),m=court.model();
assert.equal(m.issues.length,0);
verifyRoutes(court,m,design.courtViews,design.courtRoutes);
same(m.farms.map(f=>f.w*f.h),[24,24,21,4,4,12]);
same(m.farmZones.map(r=>r.count),[44,45]);
same(m.farmZones.map(r=>r.count*200),[8800,9000]);
same(m.farmZones.map(r=>r.total),[9325,9207.14]);
same(m.farmZones.map(r=>r.green),[225,0]);
same(m.farmZones.map(r=>r.decor),[300,0]);
same(m.farmZones.map(r=>r.building),[0,207.14]);
assert.equal(m.farmZones[0].parts.get('烹饪台 · 3/6').value,200);
assert.equal(m.farmZones[1].parts.get('格连商店 · 14/49').value,207.14);
assert.equal(court.area(120,85).parts.get('格连商店 · 35/49').value,517.86);
assert.equal(court.area(91,96).total,3375);
assert.equal(court.area(91,96).parts.get('桌上陶瓷杯').value,100);
for(const x of [104,114])assert.equal(court.area(x,106).parts.get('田边树 · 塔法花树').value,600);
assert.equal(court.area(104,106).total,1516.67);
assert.equal(court.area(114,106).total,2400);
assert.equal(Math.max(...m.loads.values()),9325);
same(m.farmZones.map(r=>r.left),[675,792.86]);
same(m.anchors.rowtree.map(a=>a[0]),[104,111,114,122]);
for(let x=104;x<124;x++)assert.ok(!m.used.has(idx(x,105)));
for(let y=93;y<=107;y++)assert.ok(m.roads.has(idx(113,y)));
for(const f of m.farms)assert.equal(court.simulate('f'+f.n,[f.x,f.y]).reason,'');
assert.equal(court.simulate('allPlots',[105,98]).reason,'');
assert.ok(court.simulate('f3',[109,95]).reason);
assert.ok(court.simulate('f3',[113,95]).reason);
const classicState=saved.get('goostar.terrace.v1.bloom');
court.apply('f3',court.simulate('f3',[106,95]));
assert.equal(court.model().farms[3].x,106);
assert.equal(saved.get('goostar.terrace.v1.bloom'),classicState);
assert.equal(vm.runInContext("Terrace.makePlan('bloom',true).model().farms[3].x",sandbox),106);
court.undo();
assert.equal(court.model().farms[3].x,105);
court.apply('loads',{values:{[m.farmZones[1].k]:793.86}});
assert.equal(court.model().farmZones[1].left,-1);
assert.match(court.simulate('f1',[117,95]).reason,/超出 1 点/);
court.undo();
assert.equal(court.model().issues.length,0);
// Props must stay in the budget through replacement, construction and undo.
const personal=[{p:[99,97],k:2},{p:[99,99],k:3},{p:[98,95],k:4}];
court.setProps(personal);
assert.equal(court.model().farmZones[0].total,10000);
assert.match(court.extra([98,96],6),/超出 100 点/);
assert.equal(court.extra([99,97],6),'');
assert.equal(court.simulate('f3',[106,95]).zones[0].total,10000);
court.setProps([{p:[99,97],k:6}]);
assert.equal(court.model().farmZones[0].total,9425);
court.apply('loads',{values:{[m.farmZones[0].k]:575.01}});
assert.equal(court.model().farmZones[0].left,-.01);
assert.match(court.extra([97,97],5),/超出 100.01 点/);
assert.match(court.simulate('f3',[106,95]).reason,/超出 0.01 点/);
court.undo();assert.equal(court.model().farmZones[0].total,9425);
court.setProps([]);assert.equal(court.model().farmZones[0].total,9325);
// Simulate a pre-update 89-cell layout. Validate the overload before
// migrating and preserve the original save until an explicit edit.
const courtKey='goostar.terrace.v1.bloom.court',oldCourt=JSON.parse(saved.get(courtKey));
delete oldCourt.loadRevision;
for(const [kind,x,y,a,b] of [
 ['bed',90,94,90,95],['bed',90,100,90,99],['table',91,96,97,96],
 ['bench',90,99,97,99],['crate',94,98,100,99],['lamp',96,100,101,94],
 ['lamp',109,88,109,89],['sakura',100,105,100,104],['lamp',102,105,101,105]
])Object.assign(oldCourt.units.find(o=>o.kind===kind&&o.x===x&&o.y===y),{x:a,y:b});
const priorData=JSON.stringify(oldCourt),loadCourt=()=>vm.runInContext("Terrace.makePlan('bloom',true)",sandbox);
saved.set(courtKey,priorData);
const migrated=loadCourt();
assert.equal(migrated.model().farmZones[0].total,10325);
assert.equal(migrated.adaptLegacyFarm(),true);
assert.equal(migrated.model().farmZones[0].total,9325);
assert.equal(migrated.model().issues.length,0);
assert.equal(saved.get(courtKey),priorData);
const protectedCourt=loadCourt();protectedCourt.model();
protectedCourt.setProps([{p:[92,96],k:6}]);
assert.equal(protectedCourt.adaptLegacyFarm(),false);
assert.equal(protectedCourt.model().balanceBlocked,true);
assert.equal(saved.get(courtKey),priorData);
migrated.undo();
assert.equal(migrated.model().farmZones[0].total,10325);
assert.equal(loadCourt().adaptLegacyFarm(),false);
console.log('Courtyard routes, cameras, six beds, move, load and save isolation OK');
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
assert.equal(saved.size,3);assert.ok(saved.has('goostar.terrace.v1.bloom.court'));
for(const [x,y] of design.links){
 const remove=bloom.simulate('remove',[x,y]);assert.equal(remove.reason,'');
 bloom.apply('remove',remove);assert.ok(bloom.model().issues.length>0);
 bloom.undo();assert.equal(bloom.model().issues.length,0);
}
console.log('Bloom terrain, routes, cameras, independent saves and all district entrances OK');

// Farm load regression. The old 6x3 preview fell into the 24 + 9 region.
// Four trial plants are additional to the 51 cells visible in precision planting.
const create=()=>vm.runInContext("Terrace.makePlan('bloom')",sandbox);
const storageKey='goostar.terrace.v1.bloom',originalSave=saved.get(storageKey);
const flat=p=>Array.from(p.model().farms,o=>[o.x,o.y]);
for(const p of [bloom,tafa]){
 const d=p.model();
 same(d.farmZones.map(r=>r.count),[18,37]);
 same(d.farmZones.map(r=>r.count*200),[3600,7400]);
 same(d.farmZones.map(r=>r.total),[p===bloom?4575:4700,7607.14]);
 same(d.farmZones.map(r=>r.left),[p===bloom?5425:5300,2392.86]);
 for(const r of d.farmZones)assert.equal(d.loads.get(r.k),r.total);
 assert.equal(p.simulate('plot',[104,90]).reason,'');
 assert.ok(p.simulate('plot',[105,90]).reason); // path
 assert.ok(p.simulate('plot',[114,93]).reason); // another bed
 const old=p.simulate('plot',[114,101]);
 assert.equal(old.zones.length,1);
 const [r]=old.zones;
 assert.equal((r.count-r.beds[3])*200,10200);
 assert.equal(r.total,11207.14);
 assert.match(old.reason,/超出 1207.14/);
 p.apply('plot',old);assert.equal(p.model().side.x,104);
 // Six cells are west of the dividing line, twelve east. A centre-based
 // calculation or a double count of the original bed would fail this.
 const split=p.simulate('plot',[111,101]);
 assert.match(split.reason,/超出 7.14/); // 9800 crops plus the shop's share
 same(split.zones.map(z=>z.count),[6,49]);
 same(split.zones.map(z=>z.count*200),[1200,9800]);
 assert.ok(p.simulate('plot',[112,101]).reason);
}
const legacy=JSON.parse(originalSave);
const patch=legacy.units.find(o=>o.kind==='farm'&&o.n===1);
patch.x=114;patch.y=101;
const oldJSON=JSON.stringify(legacy);
saved.set(storageKey,oldJSON);
const legacyPlan=create();
assert.equal(legacyPlan.model().issues.filter(t=>t.o.kind==='load').length,1);
assert.equal(saved.get(storageKey),oldJSON);
legacyPlan.setProps([{p:[105,92],k:5}]);
assert.ok(legacyPlan.simulate('plot',[104,90]).reason);
legacyPlan.setProps([]);
legacyPlan.apply('plot',legacyPlan.simulate('plot',[104,90]));
assert.equal(legacyPlan.model().issues.length,0);
assert.deepEqual(flat(create()),[[114,93],[104,90],[124,93],[125,102]]);
const kept=o=>o.kind!=='farm'||o.n!==1;
assert.deepEqual(JSON.parse(saved.get(storageKey)).units.filter(kept),legacy.units.filter(kept));
legacyPlan.undo();
assert.equal(legacyPlan.model().farmZones[0].total,11207.14);
saved.set(storageKey,originalSave);
const fresh=create(),east=fresh.model().farmZones[1].k;
fresh.apply('loads',{values:{[east]:792.86}});
assert.equal(fresh.simulate('plot',[111,103]).reason,''); // exactly at 10000
fresh.apply('loads',{values:{[east]:793.11}});
assert.match(fresh.simulate('plot',[111,103]).reason,/超出 0.25/);
assert.equal(create().model().farmZones[1].total,8400.25);
fresh.apply('loads',{values:{[east]:2601}});
assert.equal(fresh.model().issues[0].o.kind,'load');
fresh.undo();fresh.undo();fresh.undo();
assert.equal(fresh.model().farmZones[1].total,7607.14);
assert.equal(tafa.model().farmZones[1].total,7607.14);
assert.ok(fresh.simulate('allPlots',[115,93]).reason);
assert.equal(fresh.simulate('allPlots',[114,93]).reason,'');
console.log('Farm loads, split boundaries, saved layouts and capacity checks OK');

// A tap on the intersection reported in the UI is not a committed move.
// Even an explicit invalid trial must leave both current region totals intact.
const snapshot=f=>Array.from(f.model().farmZones,z=>z.total);
const onRoad=fresh.simulate('plot',[121,98]);
assert.equal(onRoad.blocked.length,8);
assert.equal(onRoad.zones[0].total,11207.14);
assert.deepEqual(snapshot(fresh),[4575,7607.14]);
fresh.apply('plot',onRoad);
assert.deepEqual(snapshot(fresh),[4575,7607.14]);
assert.equal(fresh.adaptLegacyFarm(),false);

saved.set(storageKey,oldJSON);
const upgrade=create();
assert.equal(upgrade.adaptLegacyFarm(),true);
assert.deepEqual(snapshot(upgrade),[4575,7607.14]);
assert.deepEqual(flat(upgrade),[[114,93],[104,90],[124,93],[125,102]]);
assert.equal(saved.get(storageKey),oldJSON);
assert.equal(upgrade.adaptLegacyFarm(),false);
upgrade.undo();
assert.deepEqual(snapshot(upgrade),[11207.14]);
assert.equal(create().adaptLegacyFarm(),false);
for(const modify of [
 o=>o.extraLoads={'7,7':6500},
 o=>o.units.find(f=>f.kind==='farm'&&f.n===1).x++,
 o=>o.edits[105+169*91]='2'
]){
 const copy=JSON.parse(oldJSON);modify(copy);
 const json=JSON.stringify(copy);
 saved.set(storageKey,json);
 assert.equal(create().adaptLegacyFarm(),false);
 assert.equal(saved.get(storageKey),json);
}
saved.set(storageKey,oldJSON);
const withProps=create();withProps.model();withProps.setProps([{p:[105,91],k:5}]);
assert.equal(withProps.adaptLegacyFarm(),false);
assert.equal(saved.get(storageKey),oldJSON);
saved.set(storageKey,originalSave);
console.log('Current vs trial loads, in-memory upgrade, undo and personal props OK');
