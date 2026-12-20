// Run with node tests/projection.test.cjs. No WebGL or packages required.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const Lens=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../projection.js'),'utf8')+'\nIslandLens');
const v=new Lens(),flat=()=>2;
v.land={w:169,h:140,snow:true,steps:[2,-1.8],at:flat};
const close=(a,b)=>a.forEach((n,i)=>assert.ok(Math.abs(n-b[i])<.0001, n+' vs '+b[i]));
const sizes=[[1097,830],[390,488],[320,405],[960,352]];
const angles=[0,22,90,135,180,270,326];
const lenses=['wide','normal','long'];
let checks=0;
for(const size of sizes)for(const lens of lenses)for(const yaw of angles)for(const pitch of [22,39,68]){
 v.lens=lens;v.turn(yaw,pitch);v.fit(...size);v.aim(v.home.focus,1);
 const [w,h]=size;
 for(const x of [-.5,168.5])for(const y of [-.5,139.5]){
   const [a,b]=v.project([x,y,-1.8]);assert.ok(a>=0&&a<=w&&b>=0&&b<=h);
 }
 assert.ok(v.ray([0,0])[2]<0);
 for(const zoom of [1,4,12]){
  v.aim([84,69],zoom);
  close(v.project([84,69]),[v.cx,v.cy]);
  for(const px of [.1,.35,.5,.85])for(const py of [.06,.4,.7,.9]){
   const cursor=[w*px,h*py],point=v.pick(cursor);
   close(v.project(point),cursor);close([point[2]],[2]);checks++;
  }
 }
 const pt=[86.1,68.2,2],mouse=v.project(pt);
 v.aim(pt,6,mouse);close(v.project(pt),mouse);
 const to=[mouse[0]+27,mouse[1]-6];
 v.pan(mouse,to,2);close(v.project(pt),to);
 const line=Array.from({length:60},(_,i)=>[83,91-i]);
 const halfW=(w-124)/2,halfH=(h-274)/2;
 v.frame(line,2*halfW,2*halfH,22);
 for(const p of line){
  const [x,y]=v.project(p);
  assert.ok(Math.abs(x-v.cx)<=halfW+.01&&Math.abs(y-v.cy)<=halfH+.01,'guide line cropped');
 }
}
v.turn(0,39);
const ratios=lenses.map(lens=>{
 v.lens=lens;v.fit(1000,790);v.aim([84,69],4);
 const width=y=>v.project([86,y])[0]-v.project([82,y])[0];
 return width(80)/width(58);
});
assert.ok(ratios[0]>ratios[1]&&ratios[1]>ratios[2]&&ratios[2]>1);
// A cliff in front of a lower tile must intercept the ray before the tile behind it.
v.land.at=(x,y)=>Math.round(y)===72?9:2;
v.land.steps=[9,2,-1.8];v.fit(1000,790);v.aim([84,69],4);
const peak=[84,72,9];close(v.pick(v.project(peak)),peak);
const flank=v.pick(v.project([84,69]));
assert.equal(Math.round(flank[1]),72);assert.ok(flank[2]>2&&flank[2]<9);
close(v.pick(v.project([84,76])),[84,76,2]);
console.log(checks+' perspective round trips, camera framing, zoom, drag, guide and cliff occlusion OK');
