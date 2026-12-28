'use strict';
// All locations here are terrain-cell centres, x east, y south. Rectangles start at their NW cell.
const Terrace=(()=>{
const W=169,H=140,id=(x,y)=>y*W+x,xy=n=>[n%W,Math.floor(n/W)];
const inMap=(x,y)=>x>=0&&y>=0&&x<W&&y<H;
const each=(o,fn)=>{for(let j=0;j<o.h;j++)for(let i=0;i<o.w;i++)fn(o.x+i,o.y+j,i,j)};
const centre=o=>[o.x+(o.w-1)/2,o.y+(o.h-1)/2];
const fixed=(x,y)=>x>=79&&x<99&&y>=64&&y<91||x>=26&&x<=42&&y>=133;
const water=t=>t==='W'||t==='F', dry=t=>/^[0-8]$/.test(t),dirs=[[0,1],[-1,0],[0,-1],[1,0]];
const names=['南','西','北','东'];
const catalog={
 plank:['简木板桥',1,0,150],teak:['庭院柚木桥',2,0,100],swing:['简木吊桥',2,0,225],light:['庭院浅木桥',2,0,100],arch:['公园拱桥',2,0,175],iron:['绿意铁桥',2,0,100],retro:['复古街区拱桥',2,0,175],flora:['花野栖居花桥',2,0,225],
 hillStep:['花阶预留',2,6,100],slope:['简木斜坡',1,3,100],grass:['自然草坡',2,3,150],steps:['公园石阶',2,3,100],teakStep:['庭院柚木梯',2,3,100],
 yun:['云果小屋',5,6,600],sa:['萨飞里小屋',6,6,600],me:['自宅',5,5,500],shop:['格连商店',7,7,725],hall:['万象馆',4,6,575]
};
const structures=['yun','sa','me','shop','hall'], ramps=['hillStep','slope','grass','steps','teakStep'];
const palette=['#487a8d','#cb7448','#457c64','#996484','#498b86','#b66d45'];
const crops=['#67994c','#dd9c36','#a05e82','#d56a45','#8863ae','#a3bb49'];
const roadRuns=[
 [[34,123],[34,116],[52,116],[52,105]],[[52,101],[52,87],[59,87]],
 [[67,87],[70,87],[70,93],[113,93]],[[89,91],[89,93]],
 [[101,93],[101,81],[127,81]],[[110,81],[110,93]],[[101,81],[101,62],[62,62]],
 [[78,62],[78,86],[70,86]],[[78,72],[73,72]],[[78,82],[73,82]],
 [[101,71],[114,71],[114,75],[124,75]],[[106,71],[106,70]],
 [[73,93],[73,111]],[[73,115],[73,117],[57,117]],[[52,117],[52,116]],
 [[127,81],[127,91],[110,91]]
];
const roads=new Set();
for(const line of roadRuns)for(let n=1;n<line.length;n++){
 const [x,y]=line[n-1],[u,v]=line[n],l=Math.abs(u-x)+Math.abs(v-y);
 for(let i=0;i<=l;i++)roads.add(id(x+i*Math.sign(u-x),y+i*Math.sign(v-y)));
}
for(let x=87;x<=91;x++)for(let y=92;y<=94;y++)roads.add(id(x,y));
// Crop load applies to each planted cell, not to a plot's centre or its paths.
const LOAD_LIMIT=10000,CROP_LOAD=200,CHUNK=16;
// Reference items for the symbolic models. Each mapped object is counted
// once. The visible cup is a second object, while a patterned tabletop is not.
const items={
 flowers:['花卉',75,'green'],sakura:['花树',300,'green'],gold:['银杏',300,'green'],
 leaf:['塔法花树',300,'green'],pine:['杉树',200,'green'],rowtree:['田边树 · 塔法花树',300,'green'],
 apple:['苹果树',375,'green'],mango:['芒果树',350,'green'],welcoming:['迎客松',300,'green'],
 lamp:['街巷铁艺路灯',100,'decor'],light:['街巷铁艺地灯',100,'decor'],bench:['公园长凳',100,'decor'],
 crate:['收纳箱 · 露营箱',100,'decor'],table:['分拣桌 · 红木长几',200,'decor'],cup:['桌上陶瓷杯',100,'decor'],
 logs:['木料堆 · 参考草垛',175,'decor'],stall:['摊位 · 星空街展台',250,'decor'],stove:['烹饪台',400,'decor'],
 hub:['友邻中心',925,'building'],house:['友邻小屋',600,'building']
};
const propTypes=['leaf','gold','sakura','welcoming','flowers','light','bench','house'];
const roundLoad=v=>Math.round((v+1e-9)*100)/100;
const classicBoxes=[[114,93,6,4],[104,90,6,3],[124,93,3,3],[125,102,2,2]];
function presets(){
 const a=[],add=(kind,x,y,w,h,label,misc={})=>a.push({kind,x,y,w,h,label,...misc});
 const home=(type,x,y,label,paint)=>{const [name,w,h]=catalog[type];add('house',x,y,w,h,label||name,{type,paint,rot:0})};
 home('me',108,75,'自宅','#337d91');home('shop',117,84,'商店','#ae5d37');home('hall',102,74,'馆','#4a779a');
 [[74,55],[82,54],[90,54],[98,54],[71,65],[71,75],[104,64],[112,65],[121,68],[51,78]].forEach(([x,y],i)=>home(i===1?'sa':'yun',x,y,String(i+1).padStart(2,'0'),palette[i%6]));
 add('bridge',60,87,7,2,'花市桥',{type:'teak',orient:0});
 add('bridge',52,117,5,1,'归田板桥',{type:'plank',orient:0});
 add('ramp',52,102,2,3,'车站坡',{type:'grass',rot:2});
 add('ramp',73,112,1,3,'南圃坡',{type:'slope',rot:2});
 for(const [i,x] of [66,71,75].entries())add('stall',x,89,4,3,['早花','种子','切花'][i]);
 add('stove',103,88,3,2,'灶台');
 classicBoxes.forEach(([x,y,w,h],n)=>add('farm',x,y,w,h,['日用 24','同种 18','混种 9','试种 4'][n],{n}));
 for(const x of [66,75])for(const y of [98,101])add('bed',x,y,4,2,'育花畦');
 for(const [x,y] of [[57,85],[68,85],[81,92],[95,92],[102,92],[109,89],[112,97],[53,106],[71,105],[50,115],[102,80],[98,61],[115,82],[42,115],[85,94],[82,61]])add('lamp',x,y,1,1,'街灯');
 for(const [x,y] of [[80,89],[55,90],[93,96],[69,106]]){if(!fixed(x,y))add('bench',x,y,3,1,'长椅')}
 return a;
}
function makePlan(key,court=false,presetOnly=false){
 const autumn=key==='autumn';
 const ridge=key==='ridge'||key==='ridge77',river=key==='river'||key==='river89';
 const parade=key==='parade'||key==='parade77',gardens=ridge||parade||key==='stroll'||key==='stroll77',stroll=gardens||key==='pocket'||key==='pocket77';
 const valley=river||key==='valley'||key==='valley89',forest=stroll||valley||key==='forest'||key==='forest89',lite=key==='ridge77'||key==='river'||key==='parade77'||key==='stroll77'||key==='pocket77'||key==='valley'||key==='hillside77'||key==='forest',hillside=autumn||forest||lite||key==='hillside';
 const boxes=autumn?Autumn.boxes:forest?ForestPlan.units.filter(o=>o.kind==='farm').sort((a,b)=>a.n-b.n).map(o=>[o.x,o.y,o.w,o.h-(lite&&o.n<2?1:0)]):lite?Bloom.courtBoxes.map(([x,y,w,h],n)=>[x,y,w,n<2?h-1:h]):court?Bloom.courtBoxes:classicBoxes;
 const expanded=hillside||key==='bloom',base=initialIslands[expanded?'tafa':key],title=autumn?'双瀑天门 · 照秋行':ridge?'沐雪长街 · 36 景':river?'开扇谷 · 水脉花街':parade?'沐雪季 36 景 · 原大庭院':gardens?'沐雪季 36 景 · 主题庭院':stroll?'沐雪季 36 景 · 紧凑版':valley?'开扇谷':forest?'森林里的立体花市':hillside?'半山花埠':expanded?'百花溪':key==='tafa'?'塔法':'禾夏对照';
 const original=base.map.split(',').map(c=>c[0].repeat(Number(c.slice(1)))).join('');
 const corners=new Set(base.edge);
 const store='goostar.terrace.v1.'+(stroll?Stroll.saveKey(key):key)+(court?'.court':'');
 const A=[89,91],B=[34,123];
 const zones=[
 ['全岛总图',84,69,1,'北山保留原貌，生活区沿广场同层展开。先走东边的收菜环线，再沿西边两座短桥逛花市。'],
 ['晒谷场',89,93,5.4,'平台南沿外第一整格当零点。往南 2 格留一块小晒场，忙时周转农具，平时留空看花。'],
 ['灶前路口',101,93,6,'从晒谷场向东 12 格。炉灶放在路口东北侧，厨具不挡归家路。'],
 ['田口 · 55 格',110,93,5.5,'从灶前向东 9 格到田口。两侧菜地分别核算负荷。'],
 ['自宅门前',110,81,5.2,'从田口向北 12 格。往西 9 格，再向南 12 格回灶前。收菜、做饭、回家一圈 42 格，不含田内作业。'],
 ['三间花摊',72,93,6.1,'花摊面南，背靠桥头。西摊和中摊之间留出一条窄巷，过桥进街后从花摊之间穿出，正好望见育花畦。'],
 ['花市桥 · 5 格水',63,87,7,'中段自然河面净宽 5 格。用两排相同的岸线试庭院柚木桥，桥头接西岸小屋与花摊。'],
 ['归田板桥 · 3 格水',54,117,7,'沿下游的三格窄水架简木板桥。回程绕过南圃，避开花市的人流。'],
 ['车站上岸',34,123,4,'沿车站栈桥中线找到草地。北行 7 格再向东 18 格，顺着坡道去西岸。海滩与车站保留。'],
 ['车站坡',52,103,7,'地面到一级台地的直崖。高端朝北，坡脚接车站小路。'],
 ['南圃坡',73,113,7,'坡头朝北，接上育花畦。顺坡向南下到平原，向西回车站。'],
 ['留白育花畦',73,100,6.4,'左右各两畦，每畦预留一排空地。由花摊沿南路走到这里，留空的一排让你看清新花。'],
 ['试种角',125,102,8,'东南角保留 2 × 2 同种作物试种位。用不同颜色的田边提醒自己收菜时绕开。'],
 ['万象馆与商店',110,85,4.5,'万象馆靠北，商店面向南街。自宅接田口的直道不放树，保证视野。'],
 ['北山脚小巷',89,62,3.5,'顺着山脚排布四户。地形不抬高，门前小巷接广场北面。其余六户沿河、广场与东路分布。'],
 ['北岭水源',47,44,2.7,'高处原生水域和山体只用于观景。先保留水源、原岸和落差，再决定要不要扩建北山。'],
 ['果树小径',118,78,5.3,'从家门前顺路逛一排果树，低处留出采摘空间。树冠大小以游戏为准。']
 ];
 const baseline=expanded&&!autumn?Bloom.design(original,presets(),new Set(roads),zones,id,fixed,court):null;
 const blueprint=autumn?Autumn.design(zones):stroll?Stroll.design(zones,lite,gardens,parade,ridge):river?RiverValley.design(zones,lite):valley?Valley.design(zones,lite):forest?Forest.design(zones,lite):hillside?Hillside.design(zones,lite):baseline;
 const planned=blueprint?.ground||original,planRoads=blueprint?.roads||roads;
 const references=[
  {id:'south',p:A,name:'A · 平台南沿外第一格',hint:'面对友邻中心，找到平台南沿正中。中线夹在两格时选偏东的一格，外侧第一整格平地算 0。'},
  {id:'pier',p:B,name:'B · 车站上岸',hint:'从车站木栈桥向北，对准中线，草地边缘第一格算 0。'},
  ...(autumn?[1,2,3,11]:[1,2,3,6]).map(i=>({id:'z'+i,p:zones[i].slice(1,3),name:zones[i][0]+'（已定）',hint:zones[i][4]}))];
 if(valley)references.push({id:'lake',p:[40,46],name:'渔湖坡顶 · P31',hint:'从南往北登上渔湖坡，按左侧坡道走。坡顶外第一整格算 0，向北 8 格到入谷阶脚，再走 3 格到白花口。'});
 const album=stroll?Stroll.list({gardens,parade,ridge}):[];
 if(stroll)references.push(...album.map(Stroll.landmark));
 const photoBase=p=>album.find(s=>s.p[0]===p[0]&&s.p[1]===p[1]);
 const defaultBase=p=>autumn?(p[0]<=54&&p[1]>=87?'pier':'south'):(stroll&&photoBase(p)?'s'+photoBase(p).i:null)||(valley&&Valley.inside(...p)&&!(p[0]===40&&p[1]===46)?'lake':({...(hillside?{21:'z3',25:'z3',28:'z6'}:{}),2:'z1',3:'z2',4:'z3',7:'pier',9:'pier',12:'z3'})[zones.findIndex(z=>z[1]===p[0]&&z[2]===p[1])]||'south');
 let paths, state,personal=[],history=[],data,version=0,canSave=true;
 const baseState=()=>({loadRevision:1,units:expanded?structuredClone(blueprint.units):presets(),edits:{}});
 function load(){
  state=baseState();
  try{
   const saved=presetOnly?null:JSON.parse(localStorage.getItem(store));
   if(saved&&saved.edits&&Array.isArray(saved.units)&&boxes.every(([, ,w,h],n)=>saved.units.some(o=>o?.kind==='farm'&&o.n===n&&o.w===w&&o.h===h))&&saved.units.every(o=>o&&inMap(o.x,o.y)&&Number.isInteger(o.w)&&Number.isInteger(o.h)&&o.w>0&&o.w<20&&o.h>0&&o.h<20&&typeof o.label==='string'))state=saved;
  }catch{canSave=false}
  if(state.extraLoads)state.extraLoads=Object.fromEntries(Object.entries(state.extraLoads).filter(([k,v])=>/^\d+,\d+$/.test(k)&&Number.isFinite(v)&&v>=0&&v<=LOAD_LIMIT));
  calculate();
 }
 const get=(x,y)=>inMap(x,y)?data.raw[id(x,y)]:'X';
 const isEdge=(x,y)=>!expanded&&corners.has(id(x,y))&&state.edits[id(x,y)]===undefined;
 const walkable=(x,y)=>dry(get(x,y))&&!isEdge(x,y)&&!fixed(x,y);
 function bankTest(o){
  const vert=o.orient===1,len=vert?o.h:o.w,w=vert?o.w:o.h;
  const at=(i,j)=>[o.x+(vert?j:i),o.y+(vert?i:j)],level=get(o.x,o.y);
  if(len<5||len>8)return '净跨需在 3 至 6 格内';
  for(let j=0;j<w;j++){
   for(const i of [0,len-1]){
    const a=at(i,j);
    if(!walkable(...a)||get(...a)!==level)return '两端整排需同高、平直并接岸';
   }
   for(let i=1;i<len-1;i++){
    const p=at(i,j),v=get(...p);
    if(water(v)?data.levels[id(...p)]>+level:!dry(v)||+v>=+level)return '桥下有同高陆地、高岸或海滩';
   }
  }
  return '';
 }
 function rampTest(o){
  const [u,v]=dirs[o.rot],len=u?o.w:o.h,high=Math.max(+get(o.x,o.y),+get(o.x+o.w-1,o.y+o.h-1));
  if(!Number.isFinite(high))return '坡头和坡脚需要干燥陆地';
  for(let j=0;j<(u?o.h:o.w);j++)for(let i=-1;i<=len;i++){
   const x=o.x+(u>0?len-1:u?0:j)-i*u,y=o.y+(v>0?len-1:v?0:j)-i*v;
   if(!walkable(x,y)||+get(x,y)!==high-(i>0?1:0))return '需要一层直崖，坡头、坡脚各留一步';
  }
  return '';
 }
 function door(o){
  const [u,v]=dirs[o.rot],p=centre(o);
  return [Math.floor(p[0]+u*(o.w+1)/2),Math.floor(p[1]+v*(o.h+1)/2)];
 }
 function inspect(o,skip=-1,checkProps=true){
  let reason='',h=get(o.x,o.y);
  const special=['bridge','ramp'].includes(o.kind);
  each(o,(x,y)=>{
   if(reason)return;
   const i=id(x,y);
   if(!inMap(x,y)||['X','B'].includes(get(x,y)))reason='海岸、沙滩或界外';
   else if(fixed(x,y))reason='广场或车站预留范围';
   else if(!special&&(!walkable(x,y)||get(x,y)!==h))reason='占地跨层、临水或含切角';
   else if(data.used.has(i)&&data.used.get(i)!==skip)reason='与'+state.units[data.used.get(i)].label+'重叠';
   else if(!special&&paths.has(i))reason='占用通道';
   else if(checkProps&&data.props?.has(i))reason='与新增摆设重叠';
   else if(data.doors.has(i)&&data.doors.get(i)!==skip)reason='挡住房门';
  });
  if(reason)return reason;
  if(o.kind==='bridge'&&(reason=bankTest(o)))return reason;
  if(o.kind==='ramp'){
    const [u,v]=dirs[o.rot],len=u?o.w:o.h;
    for(let a=0;a<(u?o.h:o.w);a++)for(const i of [-1,len]){
     const n=id(o.x+(u>0?len-1:u?0:a)-i*u,o.y+(v>0?len-1:v?0:a)-i*v);
     if((data.used.has(n)&&data.used.get(n)!==skip)||(checkProps&&data.props.has(n)))return '坡头或坡脚有物件挡路';
    }
    if((reason=rampTest(o)))return reason;
  }
  if(o.kind==='house'){
   const p=door(o),i=id(...p);
   if(!walkable(...p)||get(...p)!==h||(data.used.has(i)&&data.used.get(i)!==skip)||(checkProps&&data.props?.has(i)))return '门外一格要平整且畅通';
   for(let y=o.y-1;y<=o.y+o.h;y++)for(let x=o.x-1;x<=o.x+o.w;x++){
    const k=data.used.get(id(x,y));if(k!==undefined&&k!==skip&&state.units[k].kind==='house')return '与相邻房屋至少留一格';
   }
  }
  if(checkProps&&catalog[o.type]){
   const units=state.units.slice();
   if(skip>=0)units[skip]=o;else units.push(o);
   const message=limitReason(budget(data.farms,units));
   if(message)return message;
  }
  return '';
 }
 function endKind(n){return String(n).match(/^[a-i]$/)?'W':n}
 // Template origins include the coast padding. Reuse the same bounds for the
 // overlay, saved load adjustments, previews, undo and confirmed construction.
 function region(x,y,dx=0,dy=0){
  const [a,b]=base.origin;
  return [Math.floor((x-a-dx)/CHUNK),Math.floor((y-b-dy)/CHUNK)].join(',');
 }
 function zoneRow(k,dx=0,dy=0){
  const [u,v]=k.split(',').map(Number),left=base.origin[0]+u*CHUNK+dx,top=base.origin[1]+v*CHUNK+dy;
  const x=Math.max(left,0),y=Math.max(top,0);
  return {k,x,y,w:Math.min(W,left+CHUNK)-x,h:Math.min(H,top+CHUNK)-y,count:0,beds:boxes.map(()=>0),
   green:0,decor:0,building:0,personal:0,extra:state.extraLoads?.[k]||0,parts:new Map()};
 }
 function lanes(field){
  const result=new Set(planRoads);
  if(!court&&!autumn){
   for(let i=-1;i<=13;i++)result.add(id(field.x+i,field.y+5));
   for(let i=0;i<=11;i++)result.add(id(field.x+7,field.y+i));
  }
  return result;
 }
 // Re-evaluate the procedural borders as well as fixed props during a trial.
 // This keeps the preview consistent when a bed covers or clears a flower.
 function budget(farms,units=state.units,things=personal,dx=0,dy=0){
  const atRegion=(x,y)=>region(x,y,dx,dy);
  const rows=new Map(),loads=new Map(),occupied=new Set(),doors=new Set(),placed=new Set(things.map(t=>id(...t.p)));
  const row=k=>{if(!rows.has(k))rows.set(k,zoneRow(k,dx,dy));return rows.get(k)};
  const charge=(k,[name,rate,category],cells=1,size=1,user=false)=>{
   const r=row(k),group=user?'personal':category,share=hillside?rate:rate*cells/size;
   if(hillside)r.sharedAdjustment=(r.sharedAdjustment||0)+rate*(1-cells/size);
   r[group]+=share;
   const detail=(user?'自摆 · ':'')+name+(cells<size?(hillside?' · 跨区整件':' · '+cells+'/'+size):'');
   const part=r.parts.get(detail)||{name:detail,rate,count:0,value:0};
   if(!hillside&&name===items.stove[0]&&cells<size)r.stove=part;
   part.count++;part.value+=share;r.parts.set(detail,part);
  };
  function distribute(o,item){
   const hits=new Map();
   each(o,(a,b)=>{const k=atRegion(a,b);hits.set(k,(hits.get(k)||0)+1)});
   for(const [k,n] of hits)charge(k,item,n,o.w*o.h);
  }
  // The fixed hub is drawn separately from the editable houses.
  distribute({x:83,y:64,w:11,h:8},items.hub);
  for(const o of units){
   if(o.kind==='farm')continue;
   each(o,(x,y)=>occupied.add(id(x,y)));
   if(o.kind==='house')doors.add(id(...door(o)));
   if(o.kind==='bed'){
    for(let x=o.x;x<o.x+o.w;x++)charge(atRegion(x,o.y),items.flowers);
    continue;
   }
   if(o.kind==='vignette'){
    distribute(o,[o.label,o.load,/盆栽|杉树|花树|花卉/.test(o.label)?'green':'decor']);continue;
   }
   const type=o.kind==='fruit'?(o.paint==='#e6613e'?'apple':'mango'):
    o.kind==='timber'?(o.paint==='#388362'?'pine':'leaf'):o.kind;
   const c=catalog[o.type];
   if(forest&&o.book)distribute(o,['书摊陈列 · 摆件预留',250,'decor']);
   if(forest&&o.type==='hillStep')distribute(o,['花阶 · 按高值预留',150,'building']);
   else distribute(o,c?[c[0],c[3],'building']:items[type]);
   if(o.kind==='table')charge(atRegion(o.x+o.w-1,o.y+1),items.cup);
  }
  for(const f of farms)each(f,(x,y)=>{
   if(!inMap(x,y))return;
   occupied.add(id(x,y));
   const r=row(atRegion(x,y));r.count++;r.beds[f.n]++;
  });
  const plants=borderPlants(occupied,doors,placed,lanes(farms[0]));
  for(const [x,y,k] of plants)charge(atRegion(x,y),items[k]);
  for(const {p,k} of things)charge(atRegion(...p),items[propTypes[k]],1,1,true);
  for(const k of Object.keys(state.extraLoads||{}))row(k);
  for(const r of rows.values()){
   r.fixed=roundLoad(r.green+r.decor+r.building+r.personal);
   r.total=roundLoad(r.count*CROP_LOAD+r.fixed+r.extra);
   r.left=roundLoad(LOAD_LIMIT-r.total);
   if(hillside)r.prorated=roundLoad(r.total-(r.sharedAdjustment||0));
   for(const group of ['green','decor','building','personal'])r[group]=roundLoad(r[group]);
   for(const part of r.parts.values())part.value=roundLoad(part.value);
   loads.set(r.k,r.total);
  }
  const zones=[...rows.values()].filter(r=>r.count).sort((a,b)=>a.x-b.x||a.y-b.y);
  for(const [i,r] of zones.entries()){
   r.name=zones.length===1?'单区':zones.length===2?(zones[0].x===zones[1].x?['北区','南区']:['西区','东区'])[i]:'分区 '+(i+1);
  }
  return {loads,zones,rows,plants};
 }
 function limitReason(report){
  for(const r of report.rows.values())if(r.left<0&&r.total>(data.loads.get(r.k)||0))
   return '区域负荷 '+r.total+' / '+LOAD_LIMIT+'，超出 '+(-r.left)+' 点';
  return '';
 }
 function isGardenTool(tool){
  return tool==='allPlots'||(court?/^f[0-5]$/.test(tool):tool==='garden'||tool==='plot');
 }
 function moveBeds(x,y,tool){
  const all=tool==='allPlots',n=all?0:Number(tool.slice(1)),from=data.farms[n];
  const dx=x-from.x,dy=y-from.y,blocked=[];
  const farms=data.farms.map(f=>all||f.n===n?{...f,x:f.x+dx,y:f.y+dy}:f);
  for(const f of farms){
   if(!all&&f.n!==n)continue;
   const level=get(f.x,f.y);
   each(f,(a,b)=>{
    const k=id(a,b),unit=state.units[data.used.get(k)];
    const overlap=farms.some(t=>t!==f&&a>=t.x&&a<t.x+t.w&&b>=t.y&&b<t.y+t.h);
    if(!walkable(a,b)||get(a,b)!==level||unit&&unit.kind!=='farm'||overlap||
       data.props.has(k)||planRoads.has(k)||data.doors.has(k))blocked.push({x:a,y:b,w:1,h:1});
   });
  }
  const report=budget(farms),{zones}=report,over=zones.find(r=>r.left<0);
  const reason=blocked.length?blocked.length+' 格碰到田块、地形、通道或物件':over?over.name+'负荷 '+over.total+' / '+LOAD_LIMIT+'，超出 '+(-over.left)+' 点':limitReason(report);
  return {o:farms[n],farms,zones,reason,blocked,unchanged:!dx&&!dy};
 }
 function garden(x,y,mode){
  if(court)return moveBeds(x,y,mode);
  const single=mode==='plot';
  const first=single?data.side:data.field,dx=x-first.x,dy=y-first.y;
  const farms=data.farms.map(f=>mode!=='allPlots'&&(f.n===1)!==single?f:{...f,x:f.x+dx,y:f.y+dy});
  const o=single?farms[1]:{kind:'garden',label:'主园外围',x:x-1,y:y-1,w:15,h:13};
  const blocked=[],side=farms[1],main=farms[0];
  // A separate plot can be on another terrace. Keep the main garden's original
  // service strip, without requiring the gap between the plots to be buildable.
  if(!single){
   const level=get(x,y);
   each(o,(a,b,i,j)=>{
    const k=id(a,b),unit=state.units[data.used.get(k)],border=i===0||i===14||j===0||j===12;
    if(!walkable(a,b)||get(a,b)!==level||unit&&unit.kind!=='farm'||data.props.has(k)||
     !border&&(planRoads.has(k)||data.doors.has(k)))blocked.push({x:a,y:b,w:1,h:1});
   });
  }
  const level=get(side.x,side.y);
  each(side,(a,b)=>{
   const k=id(a,b),unit=state.units[data.used.get(k)];
   const lane=b===main.y+5&&a>=main.x-1&&a<=main.x+13||a===main.x+7&&b>=main.y&&b<=main.y+11;
   const overlaps=farms.some(t=>t.n!==1&&a>=t.x&&a<t.x+t.w&&b>=t.y&&b<t.y+t.h);
   if(!walkable(a,b)||get(a,b)!==level||unit&&unit.kind!=='farm'||data.props.has(k)||
    planRoads.has(k)||lane||overlaps||data.doors.has(k))blocked.push({x:a,y:b,w:1,h:1});
  });
  const report=budget(farms),{zones}=report,over=zones.find(r=>r.left<0);
  const reason=blocked.length?blocked.length+' 格碰到高差、切角、通道或物件':over?over.name+'负荷 '+over.total+' / '+LOAD_LIMIT+'，超出 '+(-over.left)+' 点':limitReason(report);
  return {o,farms,zones,reason,blocked,unchanged:!dx&&!dy};
 }
 function calculate(){
  let earthCells=0;
  const raw=planned.split(''),levels=new Uint8Array(W*H),cost=[0,0,0,0];
  for(let i=0;i<raw.length;i++){
   const a=original[i],b=state.edits[i]??raw[i];
   const h=t=>endKind(t)==='W'?t.charCodeAt(0)-97:+t;
   if(b!==a){
    earthCells++;
    cost[0]+=Math.max(h(b)-h(a),0);cost[1]+=Math.max(h(a)-h(b),0);
    if(endKind(a)==='W'&&dry(b))cost[2]++;
    if(dry(a)&&endKind(b)==='W')cost[3]++;
   }
   raw[i]=endKind(b);if(raw[i]==='W')levels[i]=h(b);
  }
  const farms=state.units.filter(o=>o.kind==='farm').sort((a,b)=>a.n-b.n),[field,side]=farms;
  paths=lanes(field);
  if(!autumn){
  zones[12][1]=farms[3].x;zones[12][2]=farms[3].y;
  const offset=(x,y)=>[x!==110&&(x<110?'西':'东')+Math.abs(x-110)+' 格',y!==93&&(y>93?'南':'北')+Math.abs(y-93)+' 格'].filter(Boolean).join('、')||'原位';
  if(forest){
   zones[3][4]='灶前东行 9 格到田口。以下均从田口量到第一株。日用田 '+offset(field.x,field.y)+'，同种田 '+offset(side.x,side.y)+'，轮作田 '+offset(farms[2].x,farms[2].y)+'，香草田 '+offset(farms[5].x,farms[5].y)+'。';
   zones[12][4]='从田口量到左上角，丰硕田 '+offset(farms[3].x,farms[3].y)+'，奇异田 '+offset(farms[4].x,farms[4].y)+'。各留 2 × 2。';
  }else if(court){
   zones[3][4]='从灶前东行 9 格到田口，再向东 3 格是细田埂。由田口往'+offset(field.x,field.y)+'种日用田，往'+offset(side.x,side.y)+'种同种田。南边四棵树之间留出中间通道。';
   zones[12][4]='从田口往'+offset(farms[3].x,farms[3].y)+'种丰硕，往'+offset(farms[4].x,farms[4].y)+'种奇异。每块 2 × 2，按左上角定位。';
  }else zones[3][4]='灶前向东 9 格到田口。由田口往'+offset(field.x,field.y)+'是日用田第一株。同种田从田口往'+offset(side.x,side.y)+'起，向右 6 列、向下 3 行。';
  references.find(r=>r.id==='z3').hint=zones[3][4];
  }
  data={autumn,river,ridge,court,parade,gardens,stroll,forest,valley,hillside,lite,expanded,earthCells,original,raw:raw.join(''),levels,cost,used:new Map(),doors:new Map(),issues:[],farms,side,units:state.units,
    props:new Set(personal.map(t=>id(...t.p))),version:++version,anchors:{house:[[88,67.5,11,8,'#31746b','友邻中心']],seedling:[],stall:[],bridge:[],ramp:[],lamp:[],bench:[],stove:[],leaf:[],pine:[],sakura:[],gold:[],flowers:[]},
    gaze:forest?[72,78]:hillside?[72,77]:[72,90],camera:forest?[70,93]:hillside?[71,93]:[72,96],roads:paths,field,boxes,key,changed:Object.keys(state.edits).map(Number)};
  state.units.forEach((o,j)=>{
   each(o,(x,y)=>data.used.set(id(x,y),j));if(o.kind==='house')data.doors.set(id(...door(o)),j);
  });
  const an=data.anchors;
  state.units.forEach((o,j)=>{
   const [x,y]=centre(o),reason=inspect(o,j,false);
   if(reason)data.issues.push({o,reason});
   if(o.kind==='vignette')(an.vignette??=[]).push([x,y,o.w,o.h,o]);
   else if(o.kind==='house')an.house.push([x,y,o.w,o.h,o.paint,o.label,o.rot]);
   else if(o.kind==='bridge')an.bridge.push([x,y,o.w-.1,o.h-.1,Number(get(o.x,o.y))||0]);
   else if(o.kind==='ramp')an.ramp.push([x,y,o.w,o.h,o.rot]);
   else if(o.kind==='farm'||o.kind==='bed')each(o,(a,b,i,k)=>{
    if(o.kind==='farm'||!k)an.seedling.push([a,b,.4,o.kind==='farm'?.55:.9,o.kind==='farm'?crops[o.n]:o.petal||['#ef9172','#f2c456','#ec82a0','#f7efea'][i],court&&o.kind==='farm'?'crop':'']);
   });
   else (an[o.kind]??=[]).push([x,y,o.canopy||o.w,o.h,o.paint,...(gardens&&!parade?[o.label]:[])]);
  });
  const report=budget(farms);
  data.loads=report.loads;data.farmZones=report.zones;data.regions=report.rows;
  for(const [x,y,k,w] of report.plants)an[k].push([x,y,w]);
  for(const r of report.rows.values())if(r.left<0)data.issues.push({
   o:{...r,kind:'load',label:r.count?'菜园'+r.name:'区域负荷'},
   reason:r.total+' / '+LOAD_LIMIT+'，超出 '+(-r.left)+' 点，请调整分区。'
  });
  const fail=(x,y,reason,label)=>data.issues.push({o:{kind:'cell',label,x,y,w:1,h:1},reason});
  for(const k of paths){
   const [x,y]=xy(k);
   if(!walkable(x,y))fail(x,y,'路面遇到水、切角或固定区域','街道');
   else if([[1,0],[0,1]].some(([u,v])=>paths.has(id(x+u,y+v))&&get(x+u,y+v)!==get(x,y)))fail(x,y,'通道存在高差','街道');
  }
  for(const [x,y,h] of autumn?blueprint.links:[[52,103,'车站坡'],[73,113,'南圃坡'],[63,87,'花市桥'],[54,117,'归田板桥'],...(expanded?Bloom.links:[]),...(blueprint?.links||[])])
   if(!['bridge','ramp'].includes(state.units[data.used.get(id(x,y))]?.kind))fail(x,y,'路段缺少桥或坡，请检查绕行路线',h);
  for(const k of Object.keys(state.edits)){
   const [x,y]=xy(+k),here=get(x,y);
   if(here==='W'&&dirs.some(([u,v])=>['X','B'].includes(get(x+u,y+v))||+get(x+u,y+v)<levels[k]))fail(x,y,'水口邻接低地，需在游戏里核实封边和落水面','新水面');
   if(dry(here)&&+here>2&&dirs.some(([u,v])=>+get(x+u,y+v)<+here-2))fail(x,y,'崖面过高，检查每三层的退台','新高地');
  }
 }
 function borderPlants(occupied,doors,placed,paths){
  if(hillside)return blueprint.plants.filter(([x,y])=>{
   const n=id(x,y);
   return walkable(x,y)&&!occupied.has(n)&&!doors.has(n)&&!placed.has(n)&&!paths.has(n);
  });
  const taken=new Set(),result=[];
  const plant=(x,y,k,w)=>{
   if(court&&x>=74&&x<=128&&y>=94&&y<=112)return;
   if(!walkable(x,y)||occupied.has(id(x,y))||paths.has(id(x,y))||doors.has(id(x,y))||placed.has(id(x,y)))return;
   const r=w>2?2:0;
   for(let i=x-r;i<=x+r;i++)for(let j=y-r;j<=y+r;j++)if(taken.has(id(i,j))||occupied.has(id(i,j))||fixed(i,j)||paths.has(id(i,j)))return;
   result.push([x,y,k,w]);taken.add(id(x,y));
  };
  for(const x of [116,120,124,128])plant(x,78,'leaf',3.1);
  for(const [x,y] of [[49,83],[57,91],[62,60],[85,96],[94,96],[99,97],[99,68],[71,116],[102,84],[111,85],[48,111],[38,119]])plant(x,y,'gold',3.6);
  for(const [x,y] of [[55,94],[81,96],[67,84],[95,60],[40,112],[69,104],[89,97],[69,76],[97,97],[130,90]])plant(x,y,'sakura',3.9);
  for(const y of [92,95])for(const x of [66,69,71,74,75,78,80,82,84,86,92,94,96,98,107,109])plant(x,y,'flowers',1.3);
  if(expanded){Bloom.plant(plant);return result}
  for(let i=0;i<700;i++){
   const x=Math.floor(6+155*Math.abs(Math.sin(i*54.733))),y=Math.floor(4+118*Math.abs(Math.sin(i*99.921)));
   if((y<52||x<46||x>134||y>111)&&get(x,y)!=='0')plant(x,y,i%6===0?'gold':'pine',2.4+(i%8)*.2);
  }
  return result;
 }
 function snap(type,p,rot=0,skip=-1){
  const [label,w0,h0]=catalog[type], [x,y]=p;
  if(structures.includes(type)){
   const [w,h]=rot%2?[h0,w0]:[w0,h0];
   const o={x,y,w,h,type,rot,label,kind:'house',paint:palette[rot]};
   return {o,reason:inspect(o,skip)};
  }
  const ramp=ramps.includes(type),list=[];
  // Test every bank pair or single cliff that contains the picked cell, including both deck lanes.
  for(let orient=0;orient<2;orient++)for(let j=0;j<w0;j++){
   const pt=(a,t=0)=>orient?[x-j+t,y+a]:[x+a,y-j+t];
   for(let len=ramp?h0:5;len<=(ramp?h0:8);len++)for(let k=0;k<len;k++){
    const [u,v]=pt(-k),o={x:u,y:v,w:orient?w0:len,h:orient?len:w0,kind:ramp?'ramp':'bridge',type,orient,label};
    if(ramp){
     o.rot=+get(u,v)>+get(...pt(len-1-k))?(orient?2:1):(orient?0:3);
     if(rampTest(o))continue;
    }else if(bankTest(o))continue;
    const reason=inspect(o,skip);
    list.push({o,reason,d:Math.abs((len-1)/2-k)+(reason?100:0)});
   }
  }
  return list.sort((a,b)=>a.d-b.d)[0]||{o:{x,y,w:1,h:1},reason:ramp?'未找到一层直崖。请点坡头或坡脚，预留上下通道。':'未找到完整桥位。需要 3–6 格水面或低地，两岸同高、平直，整幅桥面都有支承。'};
 }
 function hints(type,skip=-1){
  const result=[],isRamp=ramps.includes(type),w=catalog[type][1];
  if(structures.includes(type))return result;
  for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){
   if(!walkable(x,y))continue;
   for(let r=0;r<(isRamp?4:2);r++){
    const [u,v]=dirs[r],t=get(x+u,y+v);
    if(isRamp?+t!==+get(x,y)-1:!water(t)&&!(+t<+get(x,y)))continue;
    for(let len=isRamp?catalog[type][2]:5;len<=(isRamp?catalog[type][2]:8);len++){
     const o={kind:isRamp?'ramp':'bridge',type,x:Math.min(x,x+u*(len-1)),y:Math.min(y,y+v*(len-1)),orient:v?1:0,
      w:u?len:w,h:v?len:w,rot:(r+2)%4,label:catalog[type][0]};
     if(!inspect(o,skip)){result.push(o);break}
    }
   }
  }
  return result;
 }
 function simulate(tool,p,rot=0,skip=-1){
  const [x,y]=p,t=get(x,y),i=id(x,y),o={x,y,w:1,h:1,kind:'cell'};
  if(isGardenTool(tool))return garden(x,y,tool);
  if(catalog[tool])return snap(tool,p,rot,skip);
  if(tool==='remove'){
   const j=data.used.get(i),obj=state.units[j];
   return {o:obj||o,j,reason:!obj?'点选要移除的桥、坡或房屋。':obj.type?'':'这里只能移除桥、坡或房屋。'};
  }
  let reason='',v=t;
  if(fixed(x,y)||['B','X'].includes(t))reason='固定地标、沙滩与外海不可改造';
  else if(data.used.has(i)||data.doors.has(i)||data.props.has(i))reason='请先移开物件或避开门口';
  else if(tool==='undoCell')v=planned[i];
  else if(tool==='dig'){
   if(!dry(t))reason='已有水面';
   else if(isEdge(x,y))reason='切角需在游戏里确认，换一格完整地面';
   else v=String.fromCharCode(97+Number(t));
  }else if(tool==='fill'){if(!water(t))reason='这里没有水';else v=String(data.levels[i])}
  else if(!dry(t))reason='先填水再改高度';
  else if(isEdge(x,y))reason='请避开原始切角';
  else if(tool==='up'){if(+t>=8)reason='参考上限为第 8 层';else v=String(+t+1)}
  else if(tool==='down'){if(+t===0)reason='已是平地';else v=String(+t-1)}
  if(!reason&&v===(state.edits[i]??planned[i]))reason='这格没有变化';
  return {o,reason,v};
 }
 function save(){
  calculate();
  try{localStorage.setItem(store,JSON.stringify(state));canSave=true}catch{canSave=false}
 }
 function apply(tool,test,skip){
  if(test.reason)return;
  history.push(structuredClone(state));if(history.length>60)history.shift();
  if(tool==='reset')state=baseState();
  else if(tool==='scenery')state.units=test.units;
  else if(tool==='remove')state.units.splice(test.j,1);
  else if(tool==='loads'){
   state.extraLoads={...state.extraLoads};
   for(const [k,v] of Object.entries(test.values)){
    if(Number.isFinite(v)&&v>0)state.extraLoads[k]=v;else delete state.extraLoads[k];
   }
  }
  else if(isGardenTool(tool)){
   for(const o of data.farms){
    const f=test.farms[o.n];o.x=f.x;o.y=f.y;
   }
  }
  else if(catalog[tool]){
   if(skip>=0)state.units.splice(skip,1,{...test.o,label:state.units[skip].type===tool?state.units[skip].label:test.o.label});
   else state.units.push(test.o);
  }else{
   const i=id(test.o.x,test.o.y);
   if(test.v===planned[i])delete state.edits[i];else state.edits[i]=test.v;
  }
  save();
 }
 function model(){if(!data)load();return data}
 // The original flower gaps stay cleared when a prop is removed. Don't
 // restore a prop on top of a relocated plot, handmade object or terrain edit.
 function setPiece(s,j,on){
  if(!stroll)return;
  const hit=o=>o.kind==='vignette'&&o.shot===s.i&&o.slot===j;
  if(state.units.some(hit)===on)return;
  const units=state.units.filter(o=>!hit(o));
  if(on){
   const o=Stroll.object(s,j);
   const issue=inspect(o);
   if(issue)return issue;
   units.push(o);
   const reason=limitReason(budget(data.farms,units));
   if(reason)return reason;
  }
  apply('scenery',{units});
 }
 // Run only after personal props have loaded. Migrate the untouched legacy
 // layout in memory, leaving its saved copy intact until the next explicit edit.
 function adaptLegacyFarm(){
  const m=model();
  if(court){
   if(state.loadRevision)return false;
   const next=structuredClone(state);
   if(!Bloom.balanceCourt(next.units))return false;
   // Retain saved buildings, moved plots, props, terrain and manual loads.
   // Never put relocated furniture on top of a user's edits or personal props.
   for(const [n,o] of next.units.entries()){
    const old=state.units[n];if(o.x===old.x&&o.y===old.y)continue;
    let blocked=false;
    each(o,(x,y)=>{
     const k=id(x,y),other=next.units[data.used.get(k)];
     if(data.props.has(k)||data.doors.has(k)||!walkable(x,y)||state.edits[k]!=null||
       (other&&other!==o&&x>=other.x&&x<other.x+other.w&&y>=other.y&&y<other.y+other.h))blocked=true;
    });
    if(blocked){m.balanceBlocked=true;return false}
   }
   state.loadRevision=next.loadRevision=1;
   history.push(state);state=next;calculate();data.courtAdjusted=true;
   return true;
  }
  if(key==='hexia'||state.farmRevision||m.farms.length!==4||
     m.farmZones.length!==1||m.farmZones[0].left>=0)return false;
  const originalPositions=m.farms.every((o,n)=>{
   const [x,y,w,h]=boxes[n];
   return o.n===n&&o.x===(n===1?114:x)&&o.y===(n===1?101:y)&&o.w===w&&o.h===h;
  });
  if(!originalPositions)return false;
  const fit=garden(boxes[1][0],boxes[1][1],'plot');
  if(fit.reason)return false;
  // Undo also records the decision to retain the old location on later visits.
  state.farmRevision=2;
  history.push(structuredClone(state));
  m.side.x=fit.o.x;m.side.y=fit.o.y;
  calculate();
  data.rebalanced=true;
  return true;
 }
 function extra(p,k){
  if(k===7)return '请在「施工」选择房型和门向。';
  if(!walkable(...p))return '需在完整的可用平地摆放。';
  const i=id(...p);
  if(data.used.has(i)||data.doors.has(i)||paths.has(i))return '此处有物件、门口或通道。';
  if(k<4)for(let a=p[0]-1;a<=p[0]+1;a++)for(let b=p[1]-1;b<=p[1]+1;b++)if(state.units[data.used.get(id(a,b))]?.kind==='house')return '树木与房屋之间请留一格。';
  const withNew=personal.filter(t=>id(...t.p)!==i).concat({p,k});
  return limitReason(budget(data.farms,state.units,withNew));
 }
 return {autumn,river,ridge,parade,gardens,stroll,setPiece,audit:(dx,dy)=>budget(model().farms,state.units,personal,dx,dy),court,forest,valley,hillside,lite,expanded,key,title,zones,A,B,references,defaultBase,width:W,height:H,door,model,simulate,apply,hints,extra,adaptLegacyFarm,
  layer:(i,canvas)=>paint(i,canvas,model()),undo(){if(history.length){state=history.pop();save()}},
  undoable:()=>history.length,saved:()=>canSave,edited:()=>model().earthCells,
  setProps(things){
   if(personal.length===things.length&&things.every(({p,k},i)=>k===personal[i].k&&id(...p)===id(...personal[i].p)))return false;
   personal=structuredClone(things);if(data)calculate();return true;
  },
  area(x,y){return model().regions.get(region(x,y))},
  propLoad(k){return items[propTypes[k]]?.[1]},
  label(x,y){return fixed(x,y)?(y>100?'车站':'友邻广场'):isEdge(x,y)?'切角':water(get(x,y))?'水面':null}
 };
}
function paint(index,canvas,m){
 const g=canvas.getContext('2d'),an=m.anchors,roads=m.roads;
 g.save();g.scale(18,18);g.translate(.5,.5);g.lineCap='round';g.lineJoin='round';
 function rect(x,y,w,h,c,r=0){g.fillStyle=c;if(!r)g.fillRect(x,y,w,h);else{g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}}
 function dot(x,y,r,c){g.beginPath();g.fillStyle=c;g.arc(x,y,r,0,7);g.fill()}
 function line(x,y,a,b,c,w){g.beginPath();g.strokeStyle=c;g.lineWidth=w;g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
 function text(s,x,y,sz,c='#194b46'){g.fillStyle=c;g.font='bold '+sz+'px "Microsoft YaHei",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y)}
 function pivot(x,y,rot,fn){g.save();g.translate(x,y);g.rotate(rot*Math.PI/2);fn();g.restore()}
 if(index===0){
  const colors=m.autumn?['#e0e8ad','#c5d88e','#9abb71','#6f9f76','#588561','#507859','#47705e','#426957','#375f55']:m.ridge?['#ebe3c5','#cedfac','#93b994','#538c80','#87baa0','#75a997','#619991','#558785','#426f78']:m.hillside?['#c4e5c6','#dae59d','#92c986','#40977b','#87baa0','#75a997','#619991','#558785','#426f78']:['#f4e6bc','#dce3b0','#c3dcae','#a5c9a0','#87baa0','#75a997','#619991','#558785','#426f78'];
  const at=(x,y)=>m.raw[id(x,y)],color=(v,x,y)=>v==='X'?'#83cfd7':v==='B'?'#f8db9f':v==='W'?['#4bafc0','#329eb4','#3392ae'][Math.min(2,m.levels[id(x,y)])]:colors[+v];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const v=at(x,y);
   rect(x-.5,y-.5,1,1,color(v,x,y));
   if(v==='X'){if((x*7+y*13)%23===0)line(x-.33,y,x+.3,y,'#ffffff5c',.09);continue}
   if(v==='W'){if((x*5+y*3)%8===0)line(x-.27,y,x+.21,y,'#ffffff80',.1);continue}
   for(const [u,b] of dirs){
    const t=at(x+u,y+b);if(t===v)continue;
    const a=x+u*.42,d=y+b*.42;
    if(+v>+t||water(t)||t==='X')line(a-b*.45,d-u*.45,a+b*.45,d+u*.45,water(t)||t==='X'?'#fff8d5':b===1?'#927952af':'#967e565c',.2);
   }
   if((x*7+y*23)%19===0&&dry(v))dot(x-.12,y+.12,.07,'#56714e45');
  }
  rect(78.5,63.5,20,27,'#bb9971');rect(78.9,63.9,19.2,26.2,'#f4dfbc',.4);
  rect(82.3,66.5,12,17,'#e5cba7',.4);dot(88.5,80,4.8,'#fff3d1');dot(88.5,80,4.2,'#c89767');dot(88.5,80,3.6,'#f1d7aa');text('友邻广场',88.5,80,1.4);
  rect(31.6,123.5,5.8,14.5,'#b47a50');rect(26.5,133.5,16,6,'#b47a50',.3);text('车站',34,136,1.8,'#fff9dc');
 }
 if(index===1){
  if(m.expanded&&!m.autumn&&!m.ridge&&!m.river)Bloom.paving(m,{rect,dot});
  // A continuous brick rim and half-width paths between beds.
  if(!m.autumn&&!m.ridge&&!m.river)for(const inset of [0,.07])for(const j of roads){
   const [x,y]=xy(j),south=m.court&&x>=73&&x<=124&&y>=93&&y<=107;
   const narrow=south&&x===113&&y>93&&y<107;
   const cross=south&&((y===100&&x>113&&x<124)||(y===101&&x>73&&x<103&&x!==88));
   const dx=(narrow?.2:0)+inset,dy=(cross?.2:0)+inset;
   const rim=south&&(x===73||x===124||x===103||y===93||y===107);
   rect(x-.5+dx,y-.5+dy,1-2*dx,1-2*dy,inset?(rim?'#efbc83':'#ffe5ac'):rim?'#b7754d':'#c59461',inset?.08:0);
  }
  if(!m.autumn&&!m.ridge&&!m.river)for(const [x,y] of [[95,93],[107,93],[110,87],[104,81],[101,87],[83,93],[77,93],[52,110]])rect(x-.44,y-.44,.88,.88,'#9e6e52',.1);
  if(m.ridge||m.river||m.autumn)StreetSurface.paint(g,m);
  if(m.autumn)autumnPaving(g,m);
  if(m.gardens)GardenPaving.paint(g,m);
  for(const o of m.units)if(o.kind==='bridge'||o.kind==='ramp'){
   const [x,y]=centre(o),b=o.kind==='bridge',r=b?(o.orient?0:1):o.rot;
   pivot(x,y,r,()=>{
    const w=r%2?o.h:o.w,h=r%2?o.w:o.h;
    rect(-w/2,-h/2,w,h,o.type==='hillStep'?'#a74220':'#805234',.12);
    for(let j=0;j<h*2;j++)rect(-w/2+.13,-h/2+.05+j*.5,w-.26,.42,b?'#f8bd71':o.type==='hillStep'?'#ed9654':'#fae0aa',.04);
    if(!b)text('↓',0,0,o.type==='hillStep'?1.55:1.05);
   });
  }
 }
 if(index===2)for(const o of m.units)if(['farm','bed'].includes(o.kind)){
  rect(o.x-.5,o.y-.5,o.w,o.h,o.kind==='farm'?'#975e3f':'#b3b878',.2);
  each(o,(x,y,i,j)=>{
   if(o.kind==='bed'&&j){dot(x,y,.12,'#fff6cc');return}
   rect(x-.44,y-.44,.88,.88,o.kind==='farm'?crops[o.n]:'#718f48',.13);
   dot(x-.09,y-.07,.29,o.kind==='farm'?'#fff0a195':o.petal||['#ffe89b','#ef877f','#fff4dd','#da8aaa'][i]);
  });
  if(m.court&&!m.autumn&&(o.n===3||o.n===4))text(o.n===3?'丰':'奇',o.x+.5,o.y+.5,1.04,'white');
  else if(o.n===3){text('丰',o.x,o.y,.72,'white');text('奇',o.x+1,o.y,.72,'white')}
 }
 if(index===3){
  for(const [x,y,w,h,color,label,rot=0] of an.house) pivot(x,y,rot,()=>{
   const a=rot%2?h:w,b=rot%2?w:h;
   rect(-a/2,-b/2,a,b,'#8b573a',.38);rect(.2-a/2,.2-b/2,a-.4,b-.45,'#ffebc0',.3);
   rect(.13-a/2,.12-b/2,a-.26,b*.79,color,.3);rect(.26-a/2,.24-b/2,a-.52,b*.29,'#ffffff6b',.18);
   rect(-.58,b*.27,1.16,b*.22,'#8c5633',.1);rect(-.52,b*.48,1.04,.35,'#fff7c4',.04);
   pivot(0,-b*.094,-rot,()=>text(label,0,0,Math.min(1.55,a*.8/label.length),'white'));
  });
  for(const [x,y] of an.stall){rect(x-2,y-1.5,4,3,'#a16634',.16);for(let i=0;i<6;i++)rect(x-1.91+i*.64,y-1.4,.63,2.1,i%2?'#fff1c3':m.forest?(m.valley&&x===34.5&&y===38?'#ed612d':x<60?'#275e54':x<70?'#2a8773':x<74?'#ed612d':x<120?'#dfa138':'#366f73'):x<70?'#cc6254':x<75?'#528264':'#cf8e35',.08);
   if(m.forest)text(m.units.find(o=>o.kind==='stall'&&o.x===x-1.5&&o.y===y-1)?.label||'摊',x,y+.93,.84,'#fff');else for(let i=0;i<5;i++)dot(x-1.45+i*.72,y+1,.31,['#f29c4c','#ffdf83','#ffd1d1','#d6575d','#f79271'][i])}
  for(const [x,y] of an.stove){rect(x-1.5,y-1,3,2,'#a95e38',.2);for(const i of [-1,1])dot(x+i*.6,y,.44,'#463f36')}
 }
 if(index===4)for(const k of ['pine','gold','leaf','sakura'])for(const [x,y,w] of an[k]){
  const r=w*.49,c=m.autumn&&k==='sakura'&&y>=82&&x<80?'#df542f':{pine:'#307866',gold:'#f2b345',leaf:'#8cab4d',sakura:'#e98d90'}[k];
  dot(x+.15,y+.24,r,'#4c573945');dot(x,y,r,c);
  for(let i=0;i<6;i++)dot(x+Math.cos(i*1.047)*r*.61,y+Math.sin(i*1.047)*r*.6,r*.45,c);
  dot(x-.11,y-.15,r*.68,'#fff9dc61');dot(x-.15,y-.3,r*.38,'#ffffec84');dot(x,y,.12,'#62442e');
 }
 if(index===5){
  if(m.stroll)Stroll.draw(g,m);
  for(const [x,y] of an.lamp){dot(x,y,.47,'#97502a');dot(x,y,.32,'#ffdb63')}
  for(const [x,y] of an.bench){rect(x-1.5,y-.5,3,1,'#865039',.2);rect(x-1.35,y-.18,2.7,.4,'#de9654')}
  for(const [x,y] of an.flowers)for(let i=0;i<4;i++)dot(x+.33*Math.cos(i*1.57),y+.33*Math.sin(i*1.57),.25,i%2?'#fff8ca':'#ec7660');
 }
 if(index===6){
  for(let x=0;x<=W;x++)line(x-.5,-.5,x-.5,H-.5,x%5?'#18352e20':'#18352e44',x%5?.043:.09);
  for(let y=0;y<=H;y++)line(-.5,y-.5,W-.5,y-.5,y%5?'#18352e20':'#18352e44',y%5?.043:.09);
  for(const [x,y,n] of [[89,91,'A'],[34,123,'B']]){dot(x,y,1,'#fff');dot(x,y,.87,'#126459');text(n,x,y,1.05,'#fff')}
 }
 if(m.expanded)Bloom.paint(index,m,{rect,dot,line});
 g.restore();return canvas;
}
return {makePlan,catalog,structures,ramps,names,centre,xy,id,LOAD_LIMIT,CROP_LOAD};
})();
for(const id of ['tafa','hexia','bloom'])islandPlans[id]=Terrace.makePlan(id,id==='bloom');
