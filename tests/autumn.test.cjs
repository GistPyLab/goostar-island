'use strict';
// Run node tests/autumn.test.cjs. Edits are confined to a VM with in-memory storage.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const partial=process.env.AUTUMN_PARTIAL; // Optional district diagnostic: head, east or south
if(partial)assert(['head','east','south','1'].includes(partial));
const saved=new Map();
const ctx=vm.createContext({structuredClone,localStorage:{getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)}});
const run=code=>vm.runInContext(code,ctx);
run('const islandPlans={}');
for(const name of ['terrain','bloom','terrace','hillside/data','hillside/preset','forest/layout','valley/layout','valley/river','autumn/head','autumn/east','autumn/south','autumn/plan']){
 const file=path.join(__dirname,'..',name+'.js');
 if(partial&&partial!=='1'&&name.startsWith('autumn/')&&name!=='autumn/'+partial&&name!=='autumn/plan'){
  const method=name.split('/')[1];
  if(method==='south')run("function autumnSouth({zone}){for(const i of [1,2,3,11])zone(i,'stub',34,123,1,'')}");
  else run('function autumn'+method[0].toUpperCase()+method.slice(1)+'(){}');
  continue;
 }
 run(fs.readFileSync(file,'utf8'));
}
const {Autumn,Terrace,islandPlans,initialIslands}=run('({Autumn,Terrace,islandPlans,initialIslands})');
const {land,roads,units,views,zones,routes,tabs}=Autumn.layout();
const orig=initialIslands.tafa.map.split(',').map(c=>c[0].repeat(Number(c.slice(1)))).join('');
const width=169,key=(x,y)=>x+y*width,xy=i=>[i%width,Math.floor(i/width)],dirs=[1,-1,width,-width];
const water=t=>/^[a-i]$/.test(t),dry=t=>/^[0-8]$/.test(t);
const level=i=>water(land[i])?land.charCodeAt(i)-97:Number(land[i]);
const platform=(x,y)=>x>=79&&x<99&&y>=64&&y<91;
const errors=new Map();
function check(ok,reason,detail){
 if(ok)return;
 if(!errors.has(reason))errors.set(reason,[]);
 errors.get(reason).push(detail);
}
function report(){
 for(const [message,details] of errors)console.error(message,details.length,details.slice(0,partial?50:7).join(' | '));
 assert.equal(errors.size,0,'See diagnostics above');
}
assert.equal(land.length,width*140);
for(let i=0;i<land.length;i++){
 const [x,y]=xy(i),a=land[i];
 if(platform(x,y)||'XB'.includes(orig[i])){
  check(a===orig[i],'Changed coast or plaza',xy(i));
  if(!platform(x,y))continue;
 }
 check(dry(a)||water(a),'Invalid terrain',xy(i));
 for(const d of dirs){
  const j=i+d,b=land[j];
  if(!dry(b)&&!water(b))continue;
  if(level(i)>level(j)+1)check(false,'Steep bank',xy(i)+' to '+xy(j));
  if(water(a)&&dry(b))check(level(i)<=level(j),'Low bank beside water',xy(i)+' to '+xy(j));
 }
}
// Keep roads, spans and other walkable ground distinct. A bridge can only
// be entered along its length. Two lanes of one deck can share a step.
const walk=new Set(roads),deck=new Map(),occupied=new Set(),doors=new Set();
const cells=function*(o){
 for(let y=o.y;y<o.y+o.h;y++)for(let x=o.x;x<o.x+o.w;x++)yield key(x,y);
};
for(const o of units){
 const span=o.kind==='bridge'||o.kind==='ramp';
 if(span){
  const [label,w,h]=Terrace.catalog[o.type];
  const vertical=o.kind==='bridge'?o.orient===1:o.rot%2===0;
  const [width,length]=vertical?[o.w,o.h]:[o.h,o.w];
  check(width===w&&(h?length===h:length>=5&&length<=8),'Invalid footprint',label+' '+[o.x,o.y]);
 }
 for(const i of cells(o)){
  check(!platform(...xy(i)),'Fixed plaza collision',o.kind+' '+xy(i));
  check(!occupied.has(i)&&!walk.has(i),'Blocked or overlapping object',o.kind+' '+xy(i));
  if(span){walk.add(i);deck.set(i,o)}
  else{
   check(dry(land[i])&&land[i]===land[key(o.x,o.y)],'Object on slope or water',o.kind+' '+xy(i));
   occupied.add(i);
  }
 }
 if(o.kind==='house'){
  const [u,v]=[[0,1],[-1,0],[0,-1],[1,0]][o.rot];
  doors.add(key(Math.floor(o.x+(o.w-1+u*(o.w+1))/2),Math.floor(o.y+(o.h-1+v*(o.h+1))/2)));
 }
}
function step(i,j){
 const a=deck.get(i),b=deck.get(j);
 if(a&&b)return a===b;
 if(a||b){
  const o=a||b,vertical=o.kind==='bridge'?o.orient===1:o.rot%2===0;
  if(Math.abs(i-j)!==(vertical?width:1))return false;
 }
 return dry(land[i])&&land[i]===land[j];
}
for(const i of roads)check(dry(land[i])&&!platform(...xy(i)),'Invalid road',xy(i));
const start={head:[34,63],east:[90,55]}[partial]||[34,123],reached=new Set([key(...start)]);
check(walk.has(key(...start)),'Missing start',start);
for(const i of reached)for(const d of dirs)if(walk.has(i+d)&&step(i,i+d))reached.add(i+d);
for(const i of walk)check(reached.has(i),'Disconnected road',xy(i));
for(const i of doors)check(reached.has(i),'Unreachable door',xy(i));
const ground=new Set(reached);
for(const i of ground)for(const d of dirs){
 const j=i+d;
 if(!ground.has(j)&&!platform(...xy(j))&&!occupied.has(j)&&step(i,j))ground.add(j);
}
for(const o of units){
 if(!['fruit','timber','bench','table','farm','stove','stall','logs','crate'].includes(o.kind))continue;
 const access=[...cells(o)].some(i=>dirs.some(d=>ground.has(i+d)&&!deck.has(i+d)&&land[i]===land[i+d]));
 check(access,'Unreachable work area',o.label+' '+[o.x,o.y]);
}
for(const [n,[eye,target,slope=0]] of Object.entries(views)){
 if(zones[n][0]==='stub')continue;
 const [title,x,y]=zones[n];
 check(reached.has(key(x,y)),'Unreachable stop',title+' '+[x,y]);
 check(reached.has(key(...eye)),'Unreachable camera',title+' '+eye);
 check([slope,...eye,...target].every(Number.isFinite)&&Math.hypot(eye[0]-target[0],eye[1]-target[1])>0,'Invalid view',title);
}
for(const [title,,destination,points,labels] of routes){
 check(points.length>1&&points.length===labels.length,'Invalid route labels',title);
 check(!!zones[destination],'Missing route destination',title);
 let [x,y]=points[0];
 check(reached.has(key(x,y)),'Inaccessible route start',title+' '+[x,y]);
 for(const [a,b] of points.slice(1)){
  assert(Number.isInteger(a)&&Number.isInteger(b)&&(x===a||y===b),title+' not axis aligned at '+[x,y]);
  while(x!==a||y!==b){
   const i=key(x,y);
   x+=Math.sign(a-x);y+=Math.sign(b-y);
   check(reached.has(key(x,y))&&step(i,key(x,y)),'Blocked route',title+' '+xy(i)+' to '+[x,y]);
  }
 }
}
console.log('Autumn:',reached.size+'/'+walk.size,'road cells,',doors.size,'doors,',Object.keys(views).length,'views,',routes.length,'routes');
const plan=islandPlans.autumn,m=plan.model();
for(const {o,reason} of m.issues)check(false,reason,o.label+' '+[o.x,o.y]);
assert.equal(m.raw,land.replace(/[a-i]/g,'W'));
for(let i=0;i<land.length;i++)if(water(land[i]))assert.equal(m.levels[i],level(i),'Water height '+xy(i));
check(m.roads.size===roads.length,'Missing road',m.roads.size);
const foliage=units.filter(o=>!o.label).length;
check(plan.audit(0,0).plants.length===foliage,'Plant omitted by load model',foliage);
const crops=m.farms.reduce((n,f)=>n+f.w*f.h,0);
// Count charged items independently of the load routine. Each touched
// district is charged for an entire structure. Beds are charged per flower,
// the central building is fixed, and every tea table has a separate cup.
const structures=[{x:83,y:64,w:11,h:8}];
let singles=0;
for(const o of units){
 if(o.kind==='farm')continue;
 if(o.kind==='bed'){singles+=o.w;continue}
 if(o.kind==='table')singles++;
 if(o.w===1&&o.h===1)singles++;else structures.push(o);
}
const [ox,oy]=initialIslands.tafa.origin;
const touched=(x,w,t)=>1+Math.floor((x+w-1-t)/16)-Math.floor((x-t)/16);
const basePeak=Math.max(...m.loads.values());
let peak=0,peakCell;
for(let dx=-8;dx<8;dx++)for(let dy=-8;dy<8;dy++){
 const report=plan.audit(dx,dy);
 let found=0,parts=0;
 for(const r of report.rows.values()){
  found+=r.count;
  for(const p of r.parts.values())parts+=p.count;
  const total=r.count*Terrace.CROP_LOAD+r.green+r.decor+r.building;
  check(total===r.total,'Invalid load',r.k);
  if(r.total>peak){peak=r.total;peakCell=[r.x,r.y]}
 }
 assert.equal(found,crops);
 const expected=structures.reduce((n,o)=>n+touched(o.x,o.w,ox+dx)*touched(o.y,o.h,oy+dy),singles);
 check(parts===expected,'Uncounted items',parts+'/'+expected+' at '+[dx,dy]);
}
console.log('Autumn:',m.anchors.bridge.length,'bridges,',m.anchors.ramp.length,'ramps,',crops,'crops. Loads:',basePeak,'default,',peak,'peak at',peakCell);
check(peak<=Terrace.LOAD_LIMIT,'Over capacity',peakCell);
report();
if(partial)process.exit(0);
assert(plan.autumn&&m.autumn);
assert.equal(plan.zones.length,16);
assert.deepEqual(structuredClone(plan.zones),structuredClone(zones));
assert.deepEqual(Array.from(m.farms,f=>[f.x,f.y,f.w,f.h]),structuredClone(Autumn.boxes));
assert.equal(routes.length,9);
assert.equal(Object.keys(views).length,15);
assert.equal(routes.length,tabs.length);
assert.equal(crops,55);
assert.equal(doors.size,13);
assert.deepEqual(new Set(m.doors.keys()),doors);
assert.deepEqual(new Set(m.roads),new Set(roads));
assert.match(plan.zones[1][0],/双瀑/);
// Check both tiers of both falls independently, with an open path between.
for(const side of [-1,1]){
 const lips=new Set();
 for(let y=101;y<123;y++)for(let n=1;n<15;n++){
  const i=key(34+n*side,y),j=i+width;
  if(water(land[i])&&water(land[j])&&level(i)===level(j)+1)lips.add(level(i));
 }
 assert(lips.has(2)&&lips.has(1),'Missing cascade on side '+side);
}
for(let y=101;y<=123;y++)assert(reached.has(key(34,y)),'Closed central path '+y);
const residences=m.units.filter(o=>o.type==='yun'||o.type==='sa');
assert.equal(residences.length,10);
assert.equal(new Set(residences.map(o=>level(key(o.x,o.y)))).size,3);
assert.equal(m.units.filter(o=>o.kind==='fruit').length,19);
// Remove a bridge, reload, check the old plans and undo without a browser profile.
const bridge=m.units.find(o=>o.kind==='bridge'),pos=[bridge.x,bridge.y];
const remove=plan.simulate('remove',pos);
assert.equal(remove.reason,'');
plan.apply('remove',remove);
assert.deepEqual([...saved.keys()],['goostar.terrace.v1.autumn.court']);
assert.equal(Terrace.makePlan('autumn',true).model().anchors.bridge.length,m.anchors.bridge.length-1);
assert(plan.model().issues.some(t=>t.o.x===pos[0]&&t.o.y===pos[1]));
for(const name of ['tafa','river','forest']){
 const other=Terrace.makePlan(name,name!=='tafa').model();
 assert(!other.autumn);
 assert.equal(other.anchors.bridge.length,Terrace.makePlan(name,name!=='tafa',true).model().anchors.bridge.length);
}
plan.undo();
const restored=Terrace.makePlan('autumn',true).model();
assert.equal(restored.issues.length,0);
assert.equal(restored.anchors.bridge.length,m.anchors.bridge.length);
assert.equal(saved.size,1);
console.log('Autumn terrain, roads, views, work areas, 256 load offsets and independent saves OK');
