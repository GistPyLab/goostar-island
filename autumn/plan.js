'use strict';
// The coast, station landing and centre keep the Tafa footprint. All other
// coordinates in this plan are terrain cells, with y increasing southwards.
const Autumn=(()=>{
 const id=(x,y)=>x+y*169;
 const origin=initialIslands.tafa.map.split(',').map(t=>t[0].repeat(+t.slice(1))).join('');
 const boxes=[[112,94,6,4],[92,96,6,3],[129,94,3,3],[126,91,2,2]];
 function layout(){
  const land=[...origin].map((v,k)=>{
   if(/[XB]/.test(v))return v;
   const x=k%169,y=Math.floor(k/169);
   if(x>=26&&x<=42&&y>=133||x>=79&&x<=98&&y>=64&&y<=90)return v;
   return (y>=13&&y<=109&&x>=19&&x<=149)?'1':'0';
  });
  const roads=new Set(),units=[],views={},zones=[],routes=[],tabs=[];
  const fill=(x,y,r,b,v)=>{for(let j=y;j<=b;j++)for(let i=x;i<=r;i++){
   const k=id(i,j);if(!/[XB]/.test(origin[k]))land[k]=String(v);
  }};
  function walk(...points){
   let [x,y]=points[0];roads.add(id(x,y));
   for(const [u,v] of points.slice(1)){
    if(x!==u&&y!==v)throw Error('Diagonal at '+[x,y,u,v]);
    while(x!==u||y!==v){x+=Math.sign(u-x);y+=Math.sign(v-y);roads.add(id(x,y))}
   }
  }
  function put(kind,x,y,w,h,label,extra={}){
   const o={kind,x,y,w,h,label,...extra};units.push(o);return o;
  }
  const tree=(kind,x,y)=>put(kind,x,y,1,1,undefined);
  const bed=(x,y,n,petal)=>put('bed',x,y,n,1,'花带',{petal});
  function zone(i,name,x,y,zoom,description,eye,gaze,slope=.1){
   zones[i]=[name,x,y,zoom,description];views[i]=[eye,gaze,slope];
  }
  function route(tab,...r){routes.push(r);tabs.push(tab)}
  const ctx={id,land,roads,units,fill,walk,put,tree,bed,zone,route};
  zones[0]=['全岛总图',84,69,1,'从西南车站走入双瀑，循水北上到樱洲。沿三层屋檐下山，穿过自宅和花岬，顺南岸回到车站。'];
  autumnSouth(ctx);autumnHead(ctx);autumnEast(ctx);
  for(const o of units)if(['bridge','ramp'].includes(o.kind))
   for(let j=0;j<o.h;j++)for(let i=0;i<o.w;i++)roads.delete(id(o.x+i,o.y+j));
  return {land:land.join(''),roads:[...roads],units,zones,views,routes,tabs};
 }
 const preset=layout();
 function design(zones){
  zones.splice(0,zones.length,...structuredClone(preset.zones));
  const list=preset.units.filter(o=>o.label),plants=preset.units.filter(o=>!o.label);
  return {ground:preset.land,roads:new Set(preset.roads),units:list,
   plants:plants.map(o=>[o.x,o.y,o.kind,o.kind==='pine'?3:o.kind==='flowers'?1.3:3.35]),
   links:list.filter(o=>['ramp','bridge'].includes(o.kind)).map(o=>[o.x,o.y,o.label])};
 }
 return {layout,design,boxes,views:preset.views,routes:preset.routes,tabs:preset.tabs,
  districts:preset.zones.slice(1).map((z,i)=>[i+1,z[0]])};
})();
islandPlans.autumn=Terrace.makePlan('autumn',true);
