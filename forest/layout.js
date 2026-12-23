'use strict';
// A separate Tafa preset. Coordinates denote cell centres on the planning grid.
// Make independent copies, including the arrays that acquire indexes in the walk viewer.
const ForestPlan=(()=>{
 const W=169,id=(x,y)=>y*W+x,land=[...HillPlan.land],roads=new Set(HillPlan.roads);
 let units=HillPlan.units.map(t=>({...t}));
 const paint=(x,y,w,h,v)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)land[id(i,j)]=String(v)};
 const line=(x,y,w,h=1)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)roads.add(id(i,j))};
 const clear=(x,y,r,b,types)=>{units=units.filter(u=>!(u.x>=x&&u.x<=r&&u.y>=y&&u.y<=b&&types.includes(u.kind)))};
 const scrub=(...args)=>clear(...args,['leaf','pine','flowers','bed','lamp','bench']);
 const add=(kind,label,x,y,w,h,extra={})=>units.push({kind,label,x,y,w,h,...extra});
 const coral='#fb6854',pink='#f787aa',cream='#fff8dc',gold='#ffc53c',violet='#b694df';
 const strip=(x,y,w,petal)=>add('bed','花带',x,y,w,1,{petal,fresh:true});
 const border=rows=>rows.forEach(s=>strip(...s));
 const trees=(leaf,pine=[])=>{for(const [k,rows] of [['leaf',leaf],['pine',pine]])for(const [x,y] of rows)units.push({kind:k,x,y,w:1,h:1})};
 const move=(label,x,y)=>Object.assign(units.find(v=>v.label===label),{x,y});
 // The two runs remain completely clear. A broad shoulder carries two single drops.
 scrub(65,64,78,93);
 move('切花',70,75);
 for(let y=75;y<=77;y++)roads.delete(id(71,y));
 for(let x=71;x<=73;x++)roads.delete(id(x,74));
 paint(67,73,11,1,2);paint(71,73,7,1,3);
 paint(77,72,1,1,3);paint(74,72,3,2,'d');paint(74,74,3,6,'c');
 paint(75,79,2,1,2);paint(74,80,2,1,2);
 paint(73,79,2,3,'c');paint(75,81,1,1,2);
 paint(73,82,3,4,'b');paint(72,83,1,2,'b');paint(76,83,1,2,'b');
 paint(67,74,1,3,2);paint(66,76,1,3,1);
 roads.delete(id(73,79));line(70,78,4);line(71,79,2);line(70,79,1);
 border([[70,72,3,cream],[71,73,3,pink],[68,81,2,cream],[72,81,1,coral],[75,81,2,gold],
 [67,82,2,coral],[66,83,3,gold],[66,84,2,cream],[73,86,3,cream],[76,85,3,coral],[77,83,2,gold],
 [66,92,3,cream],[73,92,2,coral],[75,92,3,gold],[66,93,3,pink],[72,90,1,cream],[67,86,3,pink],
 [70,64,4,coral]]);
 trees([[67,69],[67,77],[68,80],[66,85],[77,80],[77,68],[73,89],[66,94]],[[70,63],[77,74],[78,86],[65,82],[77,65]]);
 add('lamp','摊前街灯',69,85,1,1);
 // A recessed reading court. Keep the two slope landings and the bridge axis open.
 scrub(41,69,58,86);
 paint(46,81,7,2,2);paint(46,82,2,1,1);paint(52,82,1,1,1);
 paint(48,71,3,5,3);paint(48,76,3,1,2);
 paint(46,83,7,4,1);
 add('stall','书摊',46,83,4,3,{book:true});add('crate','还书箱',50,84,2,2);
 add('bench','林下读书凳',49,89,3,1);
 line(46,86,7);
 border([[46,81,3,cream],[49,81,4,pink],[48,82,3,violet],[51,82,1,cream],
 [55,80,2,cream],[55,82,2,pink],[48,76,3,cream],[48,77,2,violet],[42,81,2,pink],
 [41,83,2,cream],[55,85,3,cream],[50,90,3,pink],[46,89,2,violet]]);
 trees([[41,77],[42,84],[49,73],[56,83],[47,90],[50,70],[57,77]],[[42,80],[57,71],[57,86],[54,90]]);
 // Shift the east doorway north to break the twin facades. The lower garden does
 // not use the empty row of any breeding bed in the northern work area.
 scrub(81,43,96,61);
 move('03',90,46);
 paint(90,46,6,3,2);paint(88,46,2,2,2);
 line(92,52,1,4);line(90,52,3);
 paint(81,56,7,2,2);paint(82,58,5,1,2);
 paint(90,56,6,1,2);paint(90,57,6,4,1);
 border([[82,56,4,cream],[84,57,4,coral],[83,58,3,pink],[83,59,3,cream],[85,60,3,coral],
 [82,60,3,gold],[90,56,3,cream],[91,57,4,pink],[93,58,3,coral],[90,60,2,cream],
 [93,53,2,violet],[90,54,2,pink],[86,47,2,cream],[89,44,3,pink],[83,44,2,cream]]);
 trees([[82,46],[87,44],[94,44],[94,60],[90,58],[80,57],[82,61]],[[88,53],[96,48],[89,50],[86,59]]);
 // The tea stall sits at the water's edge. A continuous dry strip follows the
 // inside of an offset inlet. The headwater runs across broad connected land.
 scrub(124,52,143,74);
 for(let y=53;y<=60;y++){
   const left=[126,126,126,127,127,128,129,130][y-53];
   const right=[142,142,141,141,141,140,139,138][y-53];
   paint(left,y,right-left+1,1,1);
 }
 paint(129,48,9,6,2);paint(130,54,7,1,2);paint(131,48,4,7,'c');
 paint(131,55,4,3,'b');paint(132,58,4,3,'b');paint(135,57,1,1,'b');
 paint(129,61,11,2,'a');paint(131,63,9,1,'a');paint(134,64,4,1,'a');
 paint(128,65,8,1,0);paint(137,65,3,1,0);
 move('花茶摊',131,71);move('茶桌',137,71);
 add('bench','临水长凳',139,67,3,1);
 line(135,66,1,4);line(133,68,6);
 border([[128,55,3,cream],[135,55,3,gold],[136,58,3,cream],[129,58,2,coral],
 [130,60,2,cream],[136,60,2,pink],[129,66,3,cream],[131,67,3,pink],[137,66,3,gold],
 [140,65,2,cream],[132,70,3,coral],[139,70,2,cream],[136,73,2,pink],[138,74,3,cream]]);
 trees([[125,53],[127,56],[130,56],[139,54],[138,59],[129,64],[142,66],[127,72],[137,74]],[[129,50],[136,50],[140,56],[127,66],[141,63]]);
 // A long turf ledge grown from the back hill. Furniture stays on level 2.
 scrub(130,91,143,105);clear(132,94,142,104,['table']);
 paint(137,94,5,5,3);paint(136,96,1,3,3);
 paint(135,97,1,2,3);paint(137,98,5,1,2);
 paint(135,98,2,1,2);
 add('table','林下午餐',132,94,4,2);add('bench','餐凳',132,97,3,1);
 add('table','野餐长桌',138,101,4,2);add('bench','树下长凳',138,103,3,1);
 line(137,100,5);
 border([[137,97,3,cream],[140,97,2,gold],[136,98,3,coral],[139,98,3,cream],[132,93,3,gold],
 [131,100,3,cream],[132,104,3,coral],[132,105,3,gold],[137,104,3,cream],[142,101,1,coral]]);
 trees([[131,93],[136,92],[139,95],[132,102],[142,104]],[[143,95],[142,98],[131,97]]);
 // Split six beds over four working areas. Keep both 2 × 2 plots, the daily bed
 // and the row of four trees. Max load is checked over all 256 grid origins.
 clear(109,86,109,88,['lamp','flowers']);
 const farms=units.filter(o=>o.kind==='farm').sort((a,b)=>a.n-b.n);
 for(const [n,x,y] of [[1,121,95],[2,118,110],[5,112,84]])Object.assign(farms[n],{x,y});
 for(let y=94;y<99;y++)roads.delete(id(124,y));
 line(127,94,1,6);line(124,99,4);
 line(120,94,1,6);line(117,99,4);line(117,100,1,10);line(117,109,9);
 Object.assign(farms[5],{w:4,h:3});line(111,87,6);line(111,82,1,6);
 paint(117,113,9,1,1);paint(119,114,5,1,1);
 add('bench','收菜歇脚凳',114,102,3,1);
 trees([[115,97]]);
 border([[115,98,2,cream]]);
 // Foliage along the home and shop frontage.
 trees([[105,82],[114,82],[118,80],[124,82]],[[107,79],[115,77],[124,77]]);
 border([[103,84,3,cream],[112,83,3,gold],[119,83,3,coral],[123,80,2,cream]]);
 // Resolve optional planting against all buildings and circulation, never the reverse.
 // Low foreground planting and taller side clusters. These are counted cells.
 clear(86,59,86,59,['pine']);clear(90,58,90,58,['leaf']);
 clear(132,65,132,65,['leaf']);clear(68,85,69,85,['lamp']);
 clear(49,89,49,89,['bench']);clear(46,89,46,89,['bed']);
 add('bench','林下读书凳',45,89,3,1);
 clear(47,90,47,90,['leaf']);
 trees([[68,66],[66,81],[69,89],[77,77],[78,89],[74,94],[63,81],[69,60],
 [49,90],[53,91],[43,90],[47,69],[45,69],[38,81],[39,84],
 [127,63],[136,64],[138,54],[141,60],[126,69],
 [142,92],[136,95],[131,100],[134,91],[145,99],
 [96,58],[83,53],[84,46],[92,47],[95,52],[89,43],[80,60],[92,60]],
 [[74,63],[67,63],[65,74],[77,70],[78,82],[57,80],[51,68],[46,91],[141,68],[130,53],[132,104],[88,51],[91,44]]);
 border([[66,86,1,gold],[68,85,2,cream],[72,85,1,pink],[76,86,3,gold],[68,84,2,pink],[67,81,1,gold],[76,82,2,cream],
 [77,78,2,cream],[67,78,1,pink],[72,74,2,gold],[75,80,2,cream],
 [41,86,3,cream],[54,88,2,cream],[55,86,2,pink],[51,83,2,cream],[50,88,2,violet],[47,88,3,cream],
 [90,58,2,gold],[90,59,4,coral],[83,61,4,pink],[95,56,1,gold],[91,53,1,cream],[93,54,3,gold],
 [134,66,1,cream],[136,66,1,cream],[136,67,2,pink],[131,65,2,cream],[137,65,3,pink],
 [130,59,2,coral],[136,59,2,gold],[128,60,2,pink],[138,60,1,gold],
 [135,97,2,pink],[134,98,2,cream],[137,96,5,gold],[132,96,3,pink],[137,103,1,cream],[134,103,1,coral]]);
 // Reserve 2 × 6 through the old short-slope sites. If the slope is shorter,
 // keep the same cliff anchor and pave the unused part of the reserve.
 for(const r of units.filter(o=>o.kind==='ramp'&&!o.fresh)){
  r.w=2;r.h=6;r.fresh=true;
  for(let x=r.x;x<r.x+2;x++)for(let y=r.y;y<r.y+6;y++)roads.delete(id(x,y));
 }
 line(77,53,3);line(77,52,1);line(115,53,4);line(39,53,3);
 clear(53,106,53,106,['lamp']);
 line(72,118,4);line(109,118,3);
 trees([[69,92],[73,95],[77,96],[47,80],[41,73],[54,70],[133,93],[126,62],[132,65],[81,54],[96,55],[85,52]],[[64,93],[48,68],[93,63]]);
 for(const u of units)if(u.kind==='sakura'){u.kind='leaf';u.label='花廊绿树'}
 const blocked=new Set(roads),doors=new Set(),keep=new Set(),hard=[],soft=[];
 const cells=(o,fn)=>{for(let y=o.y;y<o.y+o.h;y++)for(let x=o.x;x<o.x+o.w;x++)fn(x,y)};
 for(const o of units){
   if(!o.label||o.label==='花带'){soft.push(o);continue}
   hard.push(o);cells(o,(x,y)=>{blocked.add(id(x,y));if(o.kind==='house')for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)keep.add(id(x+i,y+j))});
   if(o.kind==='house')doors.add(id(o.x+Math.floor((o.w-1)/2),o.y+o.h));
   if(o.kind==='ramp')for(let i=0;i<o.w;i++){blocked.add(id(o.x+i,o.y-1));blocked.add(id(o.x+i,o.y+o.h))}
 }
 const grown=[];
 for(const o of soft.sort((a,b)=>Number(b.label==='花带')-Number(a.label==='花带'))){
   const tree=['leaf','pine'].includes(o.kind);
   let ok=true;
   cells(o,(x,y)=>{const k=id(x,y);
    if(!/^\d$/.test(land[k])||land[k]!==land[id(o.x,o.y)]||blocked.has(k)||doors.has(k)||x>=79&&x<99&&y>=64&&y<91||tree&&keep.has(k))ok=false
   });
   if(tree&&grown.some(p=>Math.hypot(p.x-o.x,p.y-o.y)<2.9))ok=false;
   if(ok){hard.push(o);cells(o,(x,y)=>blocked.add(id(x,y)));if(tree)grown.push(o)}
 }
 return {land:land.join(''),roads:[...roads],units:hard}
})();
const Forest=(()=>{
 const labels=['桥头花瀑','西岸书庭','低岸茶湾','分苗花巷','草台长席','四树田园'];
 const ids=[5,28,21,14,25,3];
 const spots=[
  [70,87,4.6,'以友邻中心平台南沿外第一格为 A，南 2、西 19、北 6 到正阶脚。北上 7 格，在切花摊前向西错 2 格，沿折阶去 05 号。先留出两段 2 × 6 坡位，再试右侧两处跌水。'],
  [53,87,4.6,'从花市桥西端向西 7 格到东坡。再往西 5 格就是书摊口，书摊和还书箱靠花墙，南边留一排空格。去木工院直接沿低街走。'],
  [130,76,4.3,'田口东 18 格，沿东路北 15 格，再东 2、北 2 到西阶上沿。先放两条坡，从低岸正中看向水口，桌椅靠东，茶摊靠西。'],
  [88,62,4.4,'从友邻平台北沿外侧正中到正阶脚。03 号比左院后退 3 格。上阶后向西转到 02 号侧巷，沿白花与橘色花带北行到育种圃。'],
  [135,110,4.1,'从田口向东 18 格，沿直路向南 17 格，再向东 7 格到坡脚。坡顶右转是野餐桌，草台连着后坡，留出能实际坐下的长凳。'],
  [110,93,5.5,'从 A 点南行 2 格，向东 12 格到灶前，再向东 9 格到田口。日用田和两块试种田留在原位，同种田往东走，轮作田到南街，香草田靠近家门。']
 ];
 const details=()=>Hillside.districts.map(([i,name])=>[i,labels[ids.indexOf(i)]||name]);
 function design(zones,lite,layout=ForestPlan){
  Hillside.design(zones,lite);
  const {units,roads,land}=layout;
  const list=units.filter(o=>o.label&&o.kind!=='hub').map(o=>{
   if(o.fresh&&o.kind==='ramp')return {...o,type:'hillStep'};
   if(lite&&o.kind==='farm'&&o.n<2)return {...o,h:o.h-1,label:o.label.replace('24','18')};
   return {...o};
  });
  zones[0][4]='森林里的立体花市 · 从桥头买花，西去书庭，东下茶湾。选「林间漫游」看平视、挖填和分区余量。';
  spots.forEach((s,j)=>zones[ids[j]]=[labels[j]+(j===5?(lite?' · 77 格':' · 89 格'):''),...s]);
  zones[6][4]='桥东接花阶，桥西去书摊。保留两岸平直位置，先在实机试桥长。';
  zones[27]=['看水口',135,68,5.2,'从两坡中间沿平岸北行。先看近处落水端，再往上接第二段水面。吸附不成功就保留内池和低岸。'];
  return {ground:land,roads:new Set(roads),units:list,plants:units.filter(o=>!o.label).map(o=>[o.x,o.y,o.kind,o.kind==='flowers'?1.3:o.kind==='pine'?3:3.3]),links:list.filter(o=>o.fresh&&o.kind==='ramp').map(o=>[o.x,o.y+2,o.label])};
 }
 const routes=[
 ['花瀑 · 橙棚下转弯','从街口上正阶，看见切花摊后左转两格。再上折阶，走到 05 号门前。',5,[[70,93],[70,80],[68,80],[68,71],[73,71]],['街口','切花摊','','','05 号']],
 ['西岸 · 借一本书','在东坡前先向西找书摊，沿西坡上院，穿过共用花廊由东坡下。',28,[[59,87],[48,87],[48,86],[48,87],[44,87],[44,80],[53,80],[53,87],[59,87]],['桥头','','书摊','','','西坡','东坡','','桥头']],
 ['茶湾 · 从西阶到水口','沿西阶走到低岸，正对瀑布的短巷留给看水的人。绕过东侧茶桌走回上街。',21,[[130,78],[130,69],[135,69],[135,66],[135,69],[141,69],[141,78],[130,78]],['上街','西阶','','看水','','东阶','','']],
 ['花巷 · 看花和分苗','由 02 号门前进西巷，沿分苗台北行。六畦各留出一行给新花。',14,[[88,62],[88,55],[81,55],[81,39],[81,32],[83,32]],['北街','前院','','分苗台','','育种圃']],
 ['草台 · 林下午餐','日常路线一直走平地。沿东路去野餐时再拐弯登坡，草台在桌边。',25,[[110,93],[128,93],[128,110],[135,110],[135,99],[140,99]],['田口','东路','','坡脚','坡顶','午餐']]
 ];
 return {labels,spots,ids,design,routes,tabs:['去收菜','逛花瀑','借书','下茶湾','分苗','野餐'],get districts(){return details()}};
})();
if(typeof islandPlans!=='undefined'){
 islandPlans.forest=Terrace.makePlan('forest',true);
 islandPlans.forest89=Terrace.makePlan('forest89',true);
}
