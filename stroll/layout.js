'use strict';
// Extend a private copy of the forest preset. The original plan, IDs and save keys stay intact.
const Stroll=(()=>{
 const {scenes,chapters,stories}=StrollBook;
 const catalog={...StrollBook.catalog,...GardenPlots.extra};
 const unpack=(spec,unique)=>spec.seq.map(s=>{
  const [x,y,w,h]=s.plot;
  const rooms=s.rooms.split('·');
  const lens=s.lens||'从入口往里拍，沿两侧分别看'+rooms[0]+'和'+rooms.at(-1)+'。';
  const anchor=({28:'野餐长桌正前最左格',29:'野餐坡上沿左格',19:'07 号门外',21:'万象馆门外偏左'})[s.i]||s.anchor;
  return {...s,unique:unique&&s.i!==22,title:scenes[s.i].title,anchor,lens,decor:'院界 '+w+' × '+h+' 格，包含院内的原有设施和通行空间。铺装色块与图纹为设计参考，可用已有路面近似。'};
 });
 const yards=unpack(GardenPlots,true),parade=unpack(ParadePlots,false);
 const ridge=typeof RidgePlots!=='undefined'?unpack(RidgePlots,true):yards;
 const list=p=>p?.ridge?ridge:p?.parade?parade:p?.gardens?yards:scenes;
 // Preserve the two original storage namespaces when upgrading the default plan.
 const saveKey=k=>k.startsWith('pocket')?k.replace('pocket','stroll'):k.startsWith('parade')?k.replace('parade','stroll')+'.yards':k.startsWith('stroll')?k+'.courts':k;
 const num=n=>String(n+1).padStart(2,'0'),label=s=>num(s.i)+' '+s.title;
 const chapter=s=>chapters[Math.floor(s.i/6)];
 const art=s=>'stroll/art/'+num(s.i)+'.webp';
 const ledges=[[80,53,2],[80,54,2],[124,74,1],[125,74,1]];
 let start;
 function object(s,j){
  const [name,x,y,turn=0]=s.props[j], [w,h,load]=catalog[name];
  return {kind:'vignette',label:name,x,y,w:Math.ceil(turn%2?h:w),h:Math.ceil(turn%2?w:h),...(turn?{turn}:{}),...(s.unique?{unique:true}:{}),load,shot:s.i,slot:j,...(s.plot?{garden:true}:{})};
 }
 const get=(z,p)=>list(p)[z-start],zone=s=>start+s.i;
 const leg=path=>path.slice(1).map(([x,y],i)=>{
   const [u,v]=path[i];return (x>u?'东':x<u?'西':y>v?'南':'北')+' '+(Math.abs(x-u)+Math.abs(y-v))+' 格'
 }).join(' → ')||'原地';
 function fullPlan(zones,lite,legacy,high){
  const {land,roads,moves}=high?RidgePlots:legacy?ParadePlots:GardenPlots,ground=[...ForestPlan.land];
  for(const [k,h] of land)ground[k]=h;
  const changes=new Map(moves.map(([j,...xy])=>[j,xy]));
  const units=ForestPlan.units.flatMap((o,i)=>{
    if(!changes.has(i))return [{...o}];
    const [x,y]=changes.get(i);
    return x==null?[]:[{...o,x,y}];
  });
  if(high)units.push(...[...RidgePlots.ramps,...RidgePlots.fringes].map(o=>({...o})));
  const layout=Forest.design(zones,lite,{land:ground.join(''),roads,units});
  start=zones.length;
  zones[0][4]='沿院界看完整庭院。每座院子有入口、两个停留点和到下一院的步行路线。';
  if(high)zones[0][4]='沐雪长街沿六段地形绕岛。跟着浅色步道由海岸上到育种圃，从东茶湾回到南街。点编号，切换连街或单院视角。';
  for(const s of high?ridge:legacy?parade:yards){
   zones.push([s.title,...s.p,6,s.rooms+'。'+s.story]);
   layout.units.push(...s.props.map((_,j)=>object(s,j)));
  }
  return layout;
 }
 function design(zones,lite,gardens,legacy,high){
  if(gardens)return fullPlan(zones,lite,legacy,high);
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
  return hash.replace(/^#plan\/((?:ridge|stroll|parade|pocket)(?:77)?)\/s(\d{1,2})(?=\/|$)/,(_,id,n)=>'#plan/'+id+'/'+(scenes[n-1]?zone(scenes[n-1]):0));
 }
 function draw(g,m){
  g.save();
  for(const o of m.units){
   if(o.kind!=='vignette')continue;
   const s=list(m)[o.shot],x=o.x+(o.w-1)/2,y=o.y+(o.h-1)/2;
   if(m.gardens&&GardenPaving.plant(g,o))continue;
   g.fillStyle='#284e4833';g.fillRect(o.x-.4,o.y-.33,o.w-.09,o.h-.07);
   g.beginPath();g.roundRect(o.x-.47,o.y-.47,o.w-.06,o.h-.06,.17);
   g.fillStyle=chapter(s)[4];g.fill();g.strokeStyle='#fff8e8';g.lineWidth=.06;g.stroke();
   g.fillStyle='#fffde9';g.font='bold .65px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(o.slot+1,x,y+.02);
  }
  g.restore();
 }
 return {scenes,yards,ridge,parade,list,saveKey,ledges,stories,chapters,catalog,get,zone,chapter,num,label,leg,art,object,landmark,design,decode,draw};
})();
if(typeof RidgePlots!=='undefined'){
 islandPlans.ridge=Terrace.makePlan('ridge',true);
 islandPlans.ridge77=Terrace.makePlan('ridge77',true);
}
islandPlans.pocket=Terrace.makePlan('pocket',true);
islandPlans.pocket77=Terrace.makePlan('pocket77',true);
islandPlans.parade=Terrace.makePlan('parade',true);
islandPlans.parade77=Terrace.makePlan('parade77',true);
islandPlans.stroll=Terrace.makePlan('stroll',true);
islandPlans.stroll77=Terrace.makePlan('stroll77',true);

