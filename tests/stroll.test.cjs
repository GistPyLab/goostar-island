'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const saved=new Map(),ctx=vm.createContext({structuredClone,localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)}});
function run(code){return vm.runInContext(code,ctx)}
run('const islandPlans={}');
for(const name of ['terrain','bloom','terrace','hillside/data','hillside/preset','forest/layout','valley/layout','stroll/scenes','stroll/grounds','stroll/parade','stroll/layout','stroll/camera','stroll/models']){
 run(fs.readFileSync(path.join(__dirname,'..',name+'.js'),'utf8'));
}
const {Stroll,plans,Terrace}=run('({Stroll,plans:islandPlans,Terrace})');
const {scenes}=Stroll;
const {poses,pose}=run('StrollCamera');
const meshes=run('StrollMeshes');
assert.equal(poses.length,36);
assert.equal(new Set(scenes.map(s=>s.title)).size,36);
assert.equal(Stroll.decode('#plan/valley/15/eye'),'#plan/valley/15/eye');
assert.equal(Stroll.decode('#plan/stroll/s99'),'#plan/stroll/0');
for(const s of scenes){
 assert.ok(Stroll.stories.some(([seq])=>seq.includes(s.i+1)));
 assert.equal(s.toCam[0].join(),s.a.join());
 assert.equal(s.toCam.at(-1).join(),s.p.join());
 const [distance,angle,,, ,h=1.45,side=0]=poses[s.i];
 for(const [w,H] of [[390,312],[1250,548]]){
  const cam=pose(s,side,distance,angle,w,H,h);
  assert([...cam.eye,...cam.gaze,cam.tan,cam.slope].every(Number.isFinite));
  assert(Math.hypot(cam.eye[0]-cam.gaze[0],cam.eye[1]-cam.gaze[1])>.5);
  const home=pose(s,0,0,0,w,H,1.45);
  assert.equal(home.eye.slice(0,2).join(),s.p.join());
  assert.equal(home.slope,0);
 }
}

assert.equal(scenes.length,36);
for(const key of ['pocket','pocket77']){
 const plan=plans[key],m=plan.model(),count=k=>m.units.filter(o=>o.kind===k).reduce((n,o)=>n+o.w*o.h,0);
 console.log(key,m.issues.slice(0,3),count('farm'),m.anchors.vignette.length,plan.zones.length);
 assert.equal(m.issues.length,0);
 assert.equal(count('farm'),plan.lite?77:89);
 assert.equal(m.anchors.vignette.length,209);
 for(const [x,y,,,o] of m.anchors.vignette){
  let n=0;
  const check=(...a)=>{n++;assert.ok(a.flat().every(Number.isFinite),o.label)};
  meshes.draw({tri:check,quad:check,ring:check,box:check},x,y,0,o);
  assert.ok(n>0);
 }
 const original=plans[plan.lite?'forest':'forest89'].model().raw;
 const expected=[...original];
 for(const [x,y,z] of Stroll.ledges){
  assert.equal(+original[y*169+x],z-1);
  expected[y*169+x]=z;
 }
 assert.equal(m.raw,expected.join(''));
 const ids=new Set();
 for(const s of scenes){
  assert.equal(Stroll.get(Stroll.zone(s)),s);
  for(const suffix of ['','/eye','/3d','/3d/eye','/start']){
   const link='#plan/'+key+'/s'+Stroll.num(s.i)+suffix;
   assert.equal(Stroll.decode(link),'#plan/'+key+'/'+Stroll.zone(s)+suffix);
  }
  assert.equal(plan.defaultBase(s.p),'s'+s.i);
  assert.equal(s.p.join(),s.path[0].join());
  assert.equal(s.path.at(-1).join(),scenes[(s.i+1)%36].p.join());
  assert.ok(!m.used.has(s.p[0]+169*s.p[1]));
  assert.ok(fs.existsSync(path.join(__dirname,'../',Stroll.art(s))));
  ids.add(s.p.join());
 }
 assert.equal(ids.size,36);
 let max=0;
 for(let dx=-8;dx<8;dx++)for(let dy=-8;dy<8;dy++)
  for(const r of plan.audit(dx,dy).rows.values())max=Math.max(max,r.total);
 console.log('peak',max);
 assert.equal(max,plan.lite?9125:9425);
 plan.setPiece(scenes[22],0,false);
 assert.equal(plan.model().anchors.vignette.length,208);
 assert.equal(Terrace.makePlan(key,true).model().anchors.vignette.length,208);
 plan.undo();
 assert.equal(plan.model().anchors.vignette.length,209);
 assert.equal(plans.forest.model().anchors.vignette,undefined);
 assert.equal(plans.valley.model().anchors.vignette,undefined);
}
console.log('Stroll presets and save isolation OK');
