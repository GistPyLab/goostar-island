'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const saved=new Map(),ctx=vm.createContext({structuredClone,localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)}});
function run(code){return vm.runInContext(code,ctx)}
run('const islandPlans={}');
for(const name of ['terrain','bloom','terrace','hillside/data','hillside/preset','forest/layout','valley/layout','stroll/scenes','stroll/grounds','stroll/ridge','stroll/parade','stroll/layout','stroll/camera','stroll/models']){
 run(fs.readFileSync(path.join(__dirname,'..',name+'.js'),'utf8'));
}
const {Stroll,plans,Terrace}=run('({Stroll,plans:islandPlans,Terrace})');
const {scenes}=Stroll;
const {poses,pose}=run('StrollCamera');
const meshes=run('StrollMeshes');
const {ridge:yards}=Stroll,cam=run('StrollCamera');
const id=(x,y)=>x+169*y,xy=k=>[k%169,Math.floor(k/169)];
const cells=new Set();
assert.equal(yards.length,36);
assert.equal(new Set(yards.map(s=>s.p.join())).size,36);
assert.equal(Stroll.saveKey('pocket'),'stroll');
assert.equal(Stroll.saveKey('pocket77'),'stroll77');
assert.equal(Stroll.saveKey('parade'),'stroll.yards');
assert.equal(Stroll.saveKey('parade77'),'stroll77.yards');
assert.equal(new Set(['stroll','stroll77','parade','parade77','pocket','pocket77','ridge','ridge77'].map(Stroll.saveKey)).size,8);
assert.equal(yards.filter(s=>s.unique).length,35);
assert.equal(Stroll.parade.length,36);
assert.equal(Stroll.parade.reduce((v,s)=>v+s.props.length,0),1204);
for(const field of ['plot','p','a','rooms','b','stops','props','story','toCam']){
 assert.deepEqual(yards[22][field],Stroll.parade[22][field]);
}
assert.equal(yards[22].props.length,50);
assert.equal(yards[22].plot.slice(2).join(),'16,12');
for(const s of yards){
 const [x,y,w,h]=s.plot;
 assert.equal(s.title,scenes[s.i].title);
 assert.equal(s.rooms.split('·').length,3);
 assert.ok(w*h>=110);
 for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
  assert.ok(!cells.has(id(i,j)),s.title+' overlaps');cells.add(id(i,j));
 }
 const inside=([a,b])=>a>=x&&b>=y&&a<x+w&&b<y+h;
 assert.ok([s.p,...s.stops].every(inside));
 assert.equal(new Set(s.stops.map(p=>p.join())).size,2);
 for(let j=0;j<s.props.length;j++){
  const o=Stroll.object(s,j);
  assert.ok(inside([o.x,o.y])&&inside([o.x+o.w-1,o.y+o.h-1])&&o.load>0,o.label);
 }
 if(s.unique){
  assert.notDeepEqual(s.props,Stroll.parade[s.i].props);
  assert.notEqual(s.lens,Stroll.parade[s.i].lens);
  assert.ok(s.angle!=null&&s.pitch>=23&&s.pitch<=72&&cam.portraits[s.i].length===4);
  assert.equal(s.tour.length,2);
  for(const [i,leg] of s.tour.entries()){
   assert.deepEqual(leg[0],i?s.stops[0]:s.p);
   assert.deepEqual(leg.at(-1),s.stops[i]);
   // The south landing at the far end of the flower staircase sits one cell outside.
   assert.ok(leg.every(pt=>inside(pt)||(s.i===10&&pt[1]===y+h&&pt[0]>=x&&pt[0]<x+w)));
  }
  for(const pair of s.props.entries()){
   const [j,[name,,,r=0]]=pair,[a,d]=Stroll.catalog[name],o=Stroll.object(s,j);
   assert.deepEqual([o.w,o.h],[Math.ceil(r%2?d:a),Math.ceil(r%2?a:d)]);
   assert.ok([0,1,2,3].includes(r));
  }
 }
 assert.equal(s.path[0].join(),s.p.join());
 assert.equal(s.path.at(-1).join(),yards[(s.i+1)%36].p.join());
 assert.equal(s.toCam[0].join(),s.a.join());
 assert.equal(s.toCam.at(-1).join(),s.p.join());
 for(const [width,height] of [[386,314],[1260,530]]){
  assert.equal(pose(s,0,0,0,width,height,1.45).eye.slice(0,2).join(),s.p.join());
  for(const side of [-4,0,4]){
   const v={...pose(s,side,0,39,width,height,1.45,true),width,height};
   const yaw=Math.atan2(v.gaze[0]-v.eye[0],v.eye[1]-v.gaze[1]);
   const mesh=[];
   for(const a of [x-.5,x+w-.5])for(const d of [y-.5,y+h-.5])for(const k of [-1,5])mesh.push(a,d,k,0,0,0,0);
   const [ex,ey,ez]=cam.frame(mesh,v,yaw,0);
   const c=Math.cos(yaw),l=Math.sin(yaw),u=Math.sin(v.slope),f=Math.cos(v.slope);
   for(let j=0;j<mesh.length;j+=7){
    const A=mesh[j]-ex,D=mesh[j+1]-ey,H=mesh[j+2]-ez,g=A*l-D*c,depth=g*f-H*u;
    assert.ok(depth>0&&Math.abs((A*c+D*l)/v.tan/depth)<1);
    assert.ok(Math.abs((H*f+g*u)*width/height/v.tan/depth-.05)<1);
   }
  }
 }
}
assert.equal(cells.size,5785);
for(const key of ['ridge','ridge77']){
 const p=plans[key],m=p.model(),old=plans[p.lite?'pocket77':'pocket'];
 const parade=plans[p.lite?'parade77':'parade'];
 assert.equal(parade.model().issues.length,0);
 assert.equal(Stroll.decode('#plan/'+parade.key+'/s08/yard'),'#plan/'+parade.key+'/'+Stroll.zone(yards[7])+'/yard');
 assert.equal(Stroll.get(Stroll.zone(yards[7]),parade),Stroll.parade[7]);
 if(m.issues.length)console.log(m.issues.slice(0,8));assert.equal(m.issues.length,0);
 for(let [x,y,w,h,,label] of m.anchors.house){
  if(!/^([01]\d|馆)$/.test(label))continue;
  let n=0;const check=(...args)=>{n++;assert.ok(args.flat().every(Number.isFinite),label)};
  assert.ok(meshes.cottage({tri:check,quad:check,ring:check,box:check},x,y,0,w,h,label));
  assert.ok(n>0);
 }
 const waterPlots=yards.filter(s=>{
   const [x,y,w,h]=s.plot;
   return Array.from({length:h},(_,j)=>m.raw.slice(id(x,y+j),id(x+w,y+j)).includes('W')).some(Boolean);
 });
 assert.ok(waterPlots.length>=10);
 const [u,v]=yards[25].plot;
 assert.ok(m.raw[id(u+4,v+3)]==='W'&&m.raw[id(u+4,v+4)]==='W');
 assert.equal(m.levels[id(u+4,v+3)]-m.levels[id(u+4,v+4)],1);
 assert.equal(m.farms.reduce((a,o)=>a+o.w*o.h,0),p.lite?77:89);
 assert.equal(m.anchors.vignette.length,yards.reduce((a,s)=>a+s.props.length,0));
 for(const [x,y,,,o] of m.anchors.vignette){
  let n=0;const check=(...args)=>{n++;assert.ok(args.flat().every(Number.isFinite),o.label)};
  meshes.draw({tri:check,quad:check,ring:check,box:check},x,y,0,o);
  assert.ok(n>0&&o.garden);
 }
 const plants=new Set(['leaf','pine','sakura','gold','flowers'].flatMap(n=>m.anchors[n].map(([x,y])=>id(x,y))));
 const crossing=k=>{const o=m.units[m.used.get(k)];return o&&['bridge','ramp'].includes(o.kind)?o:null};
 function open(k){
  const [x,y]=xy(k),o=m.units[m.used.get(k)];
  if(crossing(k))return true;
  return !(x>=79&&x<99&&y>=64&&y<91)&&/^\d$/.test(m.raw[k])&&!plants.has(k)&&(!o||/地毯|地砖/.test(o.label));
 }
 function step(i,j){
  if(!open(j))return false;
  const a=crossing(i),b=crossing(j);
  if(a&&b)return a===b;
  if(a||b)return Math.abs(i-j)===((a||b).kind==='bridge'?1:169);
  return m.raw[i]===m.raw[j];
 }
 const queue=[id(34,123)],seen=new Set(queue),directions=[1,-1,169,-169];
 for(let i=0;i<queue.length;i++)for(const d of directions){
  const k=queue[i]+d;
  if(!seen.has(k)&&step(queue[i],k)){queue.push(k);seen.add(k)}
 }
 for(const k of m.doors.keys())assert.ok(seen.has(k),'door '+xy(k));
 assert.equal(yards.reduce((n,s)=>n+s.dist,0),1048);
 for(const s of yards){
  const [x,y,w,h]=s.plot,levels=new Set();
  for(let a=x;a<x+w;a++)for(let b=y;b<y+h;b++){
   const k=id(a,b);
   if(seen.has(k)&&!m.used.has(k))levels.add(m.raw[k]);
  }
  if(s.i!==22)assert.ok(levels.size>=2,s.title+' needs two reachable terraces');
  else assert.equal(levels.size,1,'keep the post office flat');
 }
 for(const s of yards){
  assert.equal(Stroll.get(Stroll.zone(s),p),s);
  assert.equal(p.defaultBase(s.p),'s'+s.i);
  const url='#plan/'+key+'/s'+Stroll.num(s.i)+'/yard';
  assert.equal(Stroll.decode(url),'#plan/'+key+'/'+Stroll.zone(s)+'/yard');
  for(const pt of [s.a,s.p,...s.stops])assert.ok(seen.has(id(...pt)),s.title+' '+pt);
  for(const path of [s.toCam,s.path,...(s.tour||[])]){
   let k=id(...path[0]),distance=0;
   for(const pt of path.slice(1)){
    const L=id(...pt),d=Math.sign(L-k)*(xy(k)[0]===pt[0]?169:1);
    assert.ok(xy(k)[0]===pt[0]||xy(k)[1]===pt[1]);
    while(k!==L){assert.ok(step(k,k+d),s.title+' route '+xy(k+d));k+=d;distance++}
   }
   if(path===s.path)assert.equal(distance,s.dist);
  }
 }
 for(const o of m.units.filter(o=>o.garden&&/座|秋千|椅|凳|沙发|车亭|桌|棋盘|书柜|邮筒/.test(o.label))){
  let access=false;
  for(let i=0;i<o.w;i++)for(let j=0;j<o.h;j++){
   const k=id(o.x+i,o.y+j);if(directions.some(d=>seen.has(k+d)&&m.raw[k]===m.raw[k+d]))access=true;
  }
  assert.ok(access,o.label+' '+o.x+','+o.y);
 }
 let max=0;
 for(let dx=-8;dx<8;dx++)for(let dy=-8;dy<8;dy++)
  for(const row of p.audit(dx,dy).rows.values())max=Math.max(max,row.total);
 assert.ok(max<=9500);
 console.log('reference alignment',Math.max(...m.loads.values()));
 console.log(key, cells.size,'plot cells,',m.anchors.vignette.length,'placements, 256 offsets, peak',max);
 const count=m.anchors.vignette.length;
 p.setPiece(yards[22],0,false);
 assert.equal(Terrace.makePlan(key,true).model().anchors.vignette.length,count-1);
 assert.equal(old.model().anchors.vignette.length,209);
 assert.equal(Terrace.makePlan(old.key,true).model().anchors.vignette.length,209);
 assert.equal(Terrace.makePlan(parade.key,true).model().anchors.vignette.length,1204);
 p.undo();
 assert.equal(p.model().anchors.vignette.length,count);
}
console.log('Garden routes, stops, camera fit, 36 footprints and independent saves OK');
