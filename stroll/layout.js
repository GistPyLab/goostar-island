'use strict';
// Extend a private copy of the forest preset. The original plan, IDs and save keys stay intact.
const Stroll=(()=>{
 const {scenes,chapters,catalog,stories}=StrollBook;
 const num=n=>String(n+1).padStart(2,'0'),label=s=>num(s.i)+' '+s.title;
 const chapter=s=>chapters[Math.floor(s.i/6)];
 const art=s=>'stroll/art/'+num(s.i)+'.webp';
 const ledges=[[80,53,2],[80,54,2],[124,74,1],[125,74,1]];
 let start;
 function object(s,j){
  const [name,x,y]=s.props[j], [w,h,load]=catalog[name];
  return {kind:'vignette',label:name,x,y,w:Math.ceil(w),h:Math.ceil(h),load,shot:s.i,slot:j};
 }
 const get=z=>scenes[z-start],zone=s=>start+s.i;
 const leg=path=>path.slice(1).map(([x,y],i)=>{
   const [u,v]=path[i];return (x>u?'东':x<u?'西':y>v?'南':'北')+' '+(Math.abs(x-u)+Math.abs(y-v))+' 格'
 }).join(' → ')||'原地';
 function design(zones,lite){
  const trim=new Set(scenes.flatMap(s=>s.remove.map(([x,y])=>169*y+x)));
  const relocate=new Map([
   ['leaf28,120',[26,119]],['lamp50,115',[47,114]],['pine42,80',[41,80]],
   ['leaf49,90',[48,91]],['pine124,77',[126,76]]
  ]);
  const units=ForestPlan.units.flatMap(o=>{
   const spot=relocate.get(o.kind+o.x+','+o.y);
   if(spot)return [{...o,x:spot[0],y:spot[1]}];
   if(o.label==='餐凳')return [];
   if(o.kind!=='bed'||o.h>1)return [{...o}];
   const out=[];
   for(let x=o.x;x<o.x+o.w;x++){
    if(trim.has(o.y*169+x))continue;
    let prev=out.at(-1);
    if(prev&&prev.x+prev.w===x)prev.w++;
    else out.push({...o,x,w:1});
   }
   return out;
  });
  // Continue the adjacent terrace beneath the two racks and the tea court.
  // The four supports were one storey below their courtyards in the forest plan.
  const ground=[...ForestPlan.land];
  for(const [x,y,level] of ledges)ground[169*y+x]=level;
  const layout=Forest.design(zones,lite,{...ForestPlan,land:ground.join(''),units});
  zones[0][4]='沐雪季 36 景 · 车站出发，在南岸散场。点编号定位，切换 3D 平视看实景模型。';
  start=zones.length;
  for(const s of scenes){
   zones.push([s.title,...s.p,7.6,'从'+s.anchor+'出发，'+leg(s.toCam)+'到机位。'+s.lens]);
   layout.units.push(...s.props.map((_,j)=>object(s,j)));
  }
  return layout;
 }
 const landmark=s=>({id:'s'+s.i,name:num(s.i)+' · '+s.anchor,p:s.a,
  hint:'把'+s.anchor+'当作第 0 格。沿路走法为'+leg(s.toCam)+'。分段量格用于对齐，遇到障碍请绕行。'});
 function decode(hash){
  return hash.replace(/^#plan\/(stroll(?:77)?)\/s(\d{1,2})(?=\/|$)/,(_,id,n)=>'#plan/'+id+'/'+(scenes[n-1]?zone(scenes[n-1]):0));
 }
 function draw(g,m){
  g.save();
  for(const o of m.units){
   if(o.kind!=='vignette')continue;
   const s=scenes[o.shot],x=o.x+(o.w-1)/2,y=o.y+(o.h-1)/2;
   g.fillStyle='#284e4833';g.fillRect(o.x-.4,o.y-.33,o.w-.09,o.h-.07);
   g.beginPath();g.roundRect(o.x-.47,o.y-.47,o.w-.06,o.h-.06,.17);
   g.fillStyle=chapter(s)[4];g.fill();g.strokeStyle='#fff8e8';g.lineWidth=.06;g.stroke();
   g.fillStyle='#fffde9';g.font='bold .65px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(o.slot+1,x,y+.02);
  }
  g.restore();
 }
 return {scenes,ledges,stories,chapters,catalog,get,zone,chapter,num,label,leg,art,object,landmark,design,decode,draw};
})();
islandPlans.stroll=Terrace.makePlan('stroll',true);
islandPlans.stroll77=Terrace.makePlan('stroll77',true);

