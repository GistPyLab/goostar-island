'use strict';
function createConstruction(api){
 const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
 const {id,centre,structures,ramps,names,catalog,LOAD_LIMIT,CROP_LOAD}=Terrace;
 const modes=$('#buildModes'),kit=$('#kit'),face=$('#face'),marks=$('#buildMarks'),note=$('#buildNote');
 const group=t=>structures.includes(t)?'house':ramps.includes(t)?'ramp':catalog[t]?'bridge':'ground';
 const earth={up:'垫高一层',down:'削低一层',dig:'挖水面',fill:'填水面',undoCell:'还原此格'};
 let plan,kind='bridge',skip=-1,issue=-1,test,tool,near=[],idx=0,current='',shown=false;
 const scope=$('#gardenScope'),classicOptions=[...scope.options],classicLabels=['日用','同种','混种','试种'];
 let labels=classicLabels,frame='auto';
 const frameButton=document.createElement('button');
 frameButton.id='courtFrame';
 $('.farmHeading').append(frameButton);
 const zoneColor=(r,i)=>r.left<0?'#b13921':r.left===0?'#99600c':['#157468','#276397','#7c539a','#ad6427'][i%4];
 const anchor=()=>plan.court?plan.model().farms[Number(scope.value.slice(1))||0]:scope.value==='plot'?plan.model().side:plan.model().field;
 let moving=false,shownBudget=null;
 function loadCard(r,i,name){
  const el=document.createElement('div');
  el.className='loadRow'+(r.left<0?' alert':r.left===0?' full':'');
  el.style.setProperty('--region',zoneColor(r,i));
  const available=r.left<0?'超出 '+(-r.left):r.left===0?'已满':'余 '+r.left;
  const group=[['作物',r.count*CROP_LOAD],['花木',r.green],['家具',r.decor],['建筑',r.building],['自摆',r.personal],['补记',r.extra]];
  const lines=group.filter(([,n])=>n).map(([s,n])=>s+' '+n).join(' · ');
  const details=document.createElement('details'),summary=document.createElement('summary');
  el.innerHTML='<header><b>'+name+(r.count?' · '+r.count+' 格':'')+'</b><strong>'+r.total+' / '+LOAD_LIMIT+'</strong></header>'+
   '<div class="loadBar"><span style="width:'+Math.min(100,100*r.total/LOAD_LIMIT)+'%"></span></div>';
  summary.innerHTML='<span>'+lines+'</span><b>'+available+'</b>';
  summary.title='展开逐项负荷';details.append(summary);
  const item=(label,value)=>{
   const row=document.createElement('div'),cost=document.createElement('strong');
   cost.textContent=value;row.append(label,cost);details.append(row);
  };
  r.beds.forEach((n,j)=>{if(n)item(labels[j]+'田 · '+n+' 格',n*CROP_LOAD)});
  for(const t of r.parts.values())item(t.name+(t.count>1?' × '+t.count:''),t.value);
  if(r.extra)item('手动补记',r.extra);
  const share=r.stove;
  if(plan.hillside&&r.total!==r.prorated){
   const hint=document.createElement('p');hint.textContent='跨区物件在两侧均按整件计入。若按占地比例分摊，本区合计 '+r.prorated+' 点。';details.append(hint);
  }
  if(share){
   const hint=document.createElement('p'),whole=Number((r.total-share.value+share.rate).toFixed(2));
   hint.textContent='烹饪台按图示占地分摊。若整件落在本区，合计 '+whole+' 点，'+(whole>LOAD_LIMIT?'超出 '+Number((whole-LOAD_LIMIT).toFixed(2)):'还余 '+Number((LOAD_LIMIT-whole).toFixed(2)))+' 点。';
   details.append(hint);
  }
  if(r.beds.length===4&&r.beds[3]&&r.total-r.beds[3]*CROP_LOAD>LOAD_LIMIT){
   const warning=document.createElement('p');
   warning.textContent='即使不种试种角，本区仍需 '+Number((r.total-r.beds[3]*CROP_LOAD).toFixed(2))+' 点。';
   details.append(warning);
  }
  el.append(details);
  return el;
 }
 function showBudget(m){
  // Never use a candidate to label saved plots or to associate manual loads.
  if(shownBudget===m)return;
  shownBudget=m;
  const {farmZones:zones,farms}=m;
  $('#loadRows').replaceChildren(...zones.map((r,i)=>loadCard(r,i,r.name)));
  const neighbors=m.court&&!m.autumn?[[92,96,'分拣院'],[104,106,'田南西侧'],[114,106,'田南东侧']]
   .map(([x,y,name])=>[plan.area(x,y),name]).filter(([r])=>r&&!r.count):[];
  $('#nearLoads').hidden=!neighbors.length;
  if(neighbors.some(([r])=>r.left<0))$('#nearLoads').open=true;
  $('#nearRows').replaceChildren(...neighbors.map(([r,s],i)=>loadCard(r,i,s)));
  const side=farms[1],fields=$('#extraFields');
  const inputs=new Map(zones.map(r=>[r,r.name]).concat(neighbors));
  for(const r of m.regions.values())if(r.extra&&!inputs.has(r))inputs.set(r,'原补记区 '+r.k);
  const signature=[...inputs].map(([r,name])=>name+r.k+'='+r.extra).join(';');
  if(signature!==fields.dataset.regions){
   fields.dataset.regions=signature;
   fields.replaceChildren(...[...inputs].map(([r,name])=>{
    const label=document.createElement('label'),input=document.createElement('input');
    label.append(name+' · 另加点数',input);
    input.type='number';input.min='0';input.max=String(LOAD_LIMIT);input.step='0.01';input.inputMode='decimal';
    input.dataset.region=r.k;input.placeholder='0';input.value=r.extra||'';return label;
   }));
  }
  const steps=(x,y)=>[x&&(x>0?'东':'西')+Math.abs(x)+' 格',y&&(y>0?'南':'北')+Math.abs(y)+' 格'].filter(Boolean).join('、')||'原位';
  if(m.court){
   const f=anchor();
   $('#plantGuide').textContent='沿灶前路向东 9 格到田口。再往'+steps(f.x-110,f.y-93)+'，这里是'+labels[f.n]+'田左上角。向右 '+f.w+' 列，向下 '+f.h+' 行。虚线为预计分界，请核对游戏橙线。';
   return;
  }
  const near='从田口路口往'+steps(side.x-110,side.y-93)+'找到同种田左上角。向右共 6 列，向下共 3 行。';
  $('#plantGuide').textContent=near+' 虚线是预计分界，实际以游戏橙线为准。';
 }
 function editGarden(on){
  moving=on;
  shown=false;
  $('#farmTrial').hidden=!on;
  $('#startPlot').textContent=on?'取消试放':'移动田块';
  $('#fieldMove').hidden=!on;
  $('[data-pane=build]').classList.toggle('trial',on);
  if(on)$('#extrasPanel').open=false;
  if(kind==='garden'){
   $('#buildHelp').textContent=on?'选左上角第一株，或按箭头微调。主田和整园从日用田左上角定位。确认后才会更新布局。':'点格只查看田块和通道。点「移动田块」开始试放，确认后保存在本浏览器。';
  }
 }
 function gardenStatus(m,p,hit){
  const info=$('#buildResult'),title=document.createElement('b');
  const [x,y]=p,side=m.side,[westX,westY]=m.boxes[1];
  $('#westPlot').hidden=m.court||moving||side.x===westX&&side.y===westY;
  showBudget(m);
  info.replaceChildren(title);
  if(!moving){
   // Browsing the plan, including selecting a path, must not simulate a move.
   const r=plan.area(x,y);
   const road=m.roads.has(id(x,y));
   const bad=r?.left<0;
   const name=hit?.kind==='farm'?labels[hit.n]+'田 · '+hit.w+' × '+hit.h+' 格':hit?.label||(road?'预留通道':'查看格位');
   title.textContent=(r?.name?r.name+' · ':'')+name;
   info.className='buildResult'+(bad?' bad':'');
   info.append(document.createTextNode(bad?'当前分区超出 '+(-r.left)+' 点。请移出部分田块或减少其他负荷。':road?'这格留作通行，不占作物负荷。':r?'本区合计 '+r.total+' 点，'+(r.left?'预计还剩 '+r.left+' 点。':'负荷已满。'):'本区没有已计入的物品。'));
   test=null;tool=null;
   current={};
   $('#confirmBuild').disabled=true;
   return;
  }
  tool=scope.value;
  test=plan.simulate(tool,p);
  current=test;
  const over=test.zones.find(r=>r.left<0),bad=!!test.reason;
  const target=m.court&&tool!=='allPlots'?labels[test.o.n]+'田':tool==='plot'?'同种田':tool==='garden'?'主田':'整园';
  const state=test.unchanged?'试放 · 请选择新位置':over?'试放超出 '+(-over.left)+' 点':bad?'试放位置有冲突':'试放中 · 尚未保存';
  $('#farmTrial').classList.toggle('bad',bad&&!test.unchanged);
  $('#trialState').textContent=state;
  title.textContent=target+'试放 · '+(test.unchanged?'仍在原位':bad?'不可放置':'可放置');
  const readings=test.zones.map(r=>r.name+' '+r.total+' / '+LOAD_LIMIT).join('，');
  const clash=test.blocked.length?'白框标出的 '+test.blocked.length+' 格与道路、地形或物件冲突。':bad&&!over?test.reason:'';
  const excess=over?'超出 '+(-over.left)+' 点。':'';
  info.append(document.createTextNode(test.unchanged?'点地图选新位置，或用箭头微调。':'试放后'+readings+'。'+excess+clash));
  info.className='buildResult'+(test.unchanged?'':bad?' bad':' ok');
  $('#confirmBuild').textContent='确认移动'+target;
  $('#confirmBuild').disabled=bad||test.unchanged;
 }
 const base=m=>m.autumn?'双瀑天门 · 照秋行':m.ridge?'沐雪长街 · 36 景':m.river?'开扇谷 · 水脉花街':m.parade?'36 景 · 原大庭院':m.gardens?'36 景 · 主题庭院':m.stroll?'36 景 · 原紧凑版':m.valley?'开扇谷':m.forest?'林间花市':m.hillside?'半山花埠':m.key==='bloom'?'百花溪':m.key==='tafa'?'塔法':'禾夏对照';
 function setMode(k,t){
  kind=k;skip=-1;near=[];idx=0;note.textContent='';
  for(const b of modes.children)b.setAttribute('aria-pressed',String(b.dataset.kind===k));
  editGarden(false);
  const survey=k==='survey';
  $('#farmPanel').hidden=$('#farmGuide').hidden=k!=='garden';
  $('[data-pane=build]').classList.toggle('gardenMode',k==='garden');
  if(k==='garden'){
   scope.value=plan.court?'f0':'plot';shownBudget=null;frame='auto';
  }
  $('#extrasPanel').open=false;
  $('#workCounts').classList.toggle('survey',survey);
  $('#confirmBuild').parentElement.hidden=survey;
  const types=k==='garden'||survey?[]:k==='ground'?Object.keys(earth):Object.keys(catalog).filter(a=>group(a)===k&&(a!=='hillStep'||plan.hillside));
  kit.replaceChildren(...types.map(a=>new Option(earth[a]||catalog[a][0]+' · '+catalog[a][1]+(k==='bridge'?' 格宽':'×'+catalog[a][2]),a)));
  if(t)kit.value=t;
  kit.parentElement.hidden=k==='garden'||survey;
  face.hidden=k!=='house';$('#near').hidden=k==='ground'||k==='house'||k==='garden';
  $('#buildHelp').textContent={
   survey:'对照塔法初始图。格子颜色对应上方四项，同格有两种改动时左右分色。点任意格查看原高与目标高度。切换到桥梁、斜坡、建筑或地形即可编辑。',
   bridge:'点水面或低谷，自动匹配方向、跨度与两端。绿框可试放，红框需调整。点已有桥可移动或移除。',
   ramp:plan.autumn?'石阶按 2 × 3 格预留，坡头、坡脚各空一格。在游戏里先试吸附再种树。':plan.ridge?'山街短坡按 1 × 3 或 2 × 3 格布置，主坡预留 2 × 6 格。两端各留一格。':plan.forest?'直崖先留 2 × 6，坡口两端各留一步。实际坡短就把剩余部分铺成路。':plan.hillside?'花阶按 2 × 6 格预留，点直崖的高端或低端。原版短坡为旧图示意。':'点直崖边缘的高地或低地，自动识别上坡方向。每段只跨一层，高端嵌入崖面。',
   house:'点占地的西北角，再选门向。门外浅色方框要留空。选中已有建筑可换房型、方向或位置。',
   garden:'点格只查看田块和通道，点「移动田块」开始试放。',
   ground:'点一格预览，确认后再计入工程量。抬高与削低按格层计，挖水和填水按格计。数据与初始底图比较。'
  }[k]+' 改动保存在本浏览器。';
 }
 function stats(){
  if(plan.autumn)$('#hillBudget').textContent='试算全部 256 种区界';
  const m=plan.model(),n=m.issues.length;
  $('#checkTitle').textContent=base(m)+' · '+(n?n+' 处需复核':'未见格位冲突');
  $('#nextIssue').hidden=!n;$('#issueNote').hidden=!n;
  $('#issueNote').textContent=n?(issue>=0?(issue+1)+' / '+n+'　'+m.issues[issue].o.label+' · '+m.issues[issue].reason:'点「下一处」查看地形、通行或负荷问题。'):'';
  $('#workCounts').innerHTML=['垫高','削低','填水','挖水'].map((a,i)=>'<span style="--change:'+Bloom.legend[i]+'">'+a+'<b>'+m.cost[i]+'</b>'+(i<2?'格层':'格')+'</span>').join('');
  $('#buildNow span').textContent='施工检查 · '+(n?n+' 处需复核':m.expanded?'地形对照与工程量':'桥梁 / 斜坡 / 建筑');
  $('#terraSummary').textContent=(m.autumn?'车站向北 8 格是双瀑中线，在池前试通两侧石阶，过枫桥再接广场。':m.ridge?'先接好街口、门前平台和上下坡，再试种花木。短阶按 1 或 2 × 3 格示意，长坡按 2 × 6 格预留。实机先试吸附。':m.river?'先建西溪与东泉的落口，再接河汀步道和南街。谷心保留入谷阶，直坡按 2 × 6 格预留。':m.valley?'开扇谷新增 4 段坡，预留 2 × 6 格。先试入谷阶与正瀑。下表对照塔法原貌，施工图册对照林间花市。':m.forest?'预留 15 段 2 × 6 直坡，坡顶嵌入直崖。先试两岸吸附和水口，橙线偏移可在菜园页复核。':m.hillside?'工程量与塔法初始图比。新建 9 处坡按 2 × 6 预留，原 4 桥和 6 坡沿用旧图示意位，请实机核对吸附。':m.key==='bloom'?'对照塔法初始图统计净改动。桌椅、箱子和花木为布置示意。':m.key==='tafa'?'塔法社区初始图，按平台南沿定位。未读取个人存档。':'沿用塔法布局对照禾夏。红色区域需重新选址。')+
   ' 菜园 '+m.farms.reduce((a,f)=>a+f.w*f.h,0)+' 格 · '+m.anchors.bridge.length+' 桥 '+m.anchors.ramp.length+' 坡 · 改动 '+plan.edited()+' 格。';
  $('#buildUndo').disabled=!plan.undoable();
  const peak=Math.max(0,...m.loads.values());
  const high=Math.max(...m.farmZones.map(r=>r.total)),over=high>LOAD_LIMIT;
  $('#openFarm').classList.toggle('warn',over);
  $('#openFarm').textContent=(over?'菜园超载 · 去调整':'菜园负荷 · 单区最高')+' '+high+' / '+LOAD_LIMIT;
  $('#buildRules').textContent='当前图单区最高估算 '+peak+' / '+LOAD_LIMIT+'。按模板 16 × 16 分区，作物按种满每格 '+CROP_LOAD+' 点，花畦只算种植行，每株或每个花丛标记 75 点。树按树干落格。家具按明细中的参考款，桌面杯子另计。'+(m.hillside?'建筑、桥坡和家具跨区时，按整件计入各区，展开明细可看分摊值。':'建筑、桥坡和家具按图示占地比例分摊，明细中的分数表示本区占格数 / 总占格数。')+'手动摆设按中心格计一件。摆设款式、占地和分区可能与实机不同，实际以游戏橙线和读数为准。';
 }
 function init(p){
  plan=p;issue=-1;$('#cutInfo').hidden=!p.expanded;modes.querySelector('[data-kind=survey]').hidden=!p.expanded;
  labels=p.autumn?classicLabels:p.court?Bloom.courtLabels:classicLabels;
  $('#gardenEdition').hidden=!p.expanded||p.autumn;
  for(const b of $('#gardenEdition').children){
   const classic=b.dataset.edition==='classic';
   b.textContent=p.hillside?(classic?'留行 · 77 格':'满种 · 89 格'):(classic?'原版 · 55 格':'四树田园 · 89 格');
   const current=p.hillside?classic===p.lite:classic!==p.court;
   b.setAttribute('aria-pressed',String(current));
   b.onclick=()=>{if(!current)api.gardenVersion(classic)};
  }
  frameButton.hidden=!p.court;
  $('.farmHeading strong').textContent=p.hillside?'整件估算 · 各版本独立保存':p.court?'分区估算 · 点开看明细':'原版估算 · 55 格';
  $('.farmHeading span').hidden=p.court;
  scope.replaceChildren(...(p.court?[...p.model().farms.map(f=>new Option(labels[f.n]+'田 · '+f.w+' × '+f.h,'f'+f.n)),new Option(p.autumn?'全部 · 55 格':p.lite?'全部 · 77 格':'全部 · 89 格','allPlots')]:classicOptions));
  if(p.expanded)setMode('survey');else setMode('bridge','teak');stats();
  const strollLink=$('.landPick a[href^="#plan/ridge"], .landPick a[href^="#plan/stroll"], .landPick a[href^="#plan/pocket"], .landPick a[href^="#plan/parade"]');
  if(strollLink)strollLink.href=p.stroll?'#plan/'+p.key:'#plan/ridge';
  for(const a of all('.landPick a'))a.classList.toggle('on',a.hash==='#plan/'+(p.autumn?'autumn':p.stroll?p.key:p.river?'river':p.valley?'valley':p.forest?'forest':p.hillside?'hillside':p.key));
  for(const a of all('.landPick a'))a.onclick=e=>{
   e.preventDefault();const dest=a.hash.slice(6);if(plan.key!==dest)api.swap(dest)
  };
 }
 function status(p){
  if(!plan)return;
  const m=plan.model(),j=m.used.get(id(...p)),hit=m.units[j],editable=!!hit?.type;
  if(kind==='survey'){
   const info=$('#buildResult');
   info.className='buildResult';info.replaceChildren();
   const title=document.createElement('b');
   title.textContent=hit?hit.label:m.roads.has(id(...p))?'预留通道':'整地顺序';
   info.append(title,document.createTextNode(hit?.kind==='vignette'?'第 '+Stroll.num(hit.shot)+' 景 · '+hit.w+' × '+hit.h+' 格预留 · 负荷 '+hit.load+'。在图层页勾选或收起。':hit?.type?catalog[hit.type][0]+' · '+hit.w+' × '+hit.h+' 格。切换工具后可移位。':'先做广场周边和菜园，再通车站与西岸，最后整理北台地和东池。'));
   current={o:{x:p[0],y:p[1],w:1,h:1},reason:''};
   return;
  }
  if(kind==='garden')return gardenStatus(m,p,hit);
  const selected=editable&&skip===-1;
  tool=kit.value;
  test=plan.simulate(tool,p,face.selectedIndex,skip);
  const o=test.o,info=$('#buildResult');
  let desc='',tip='';
  if(selected){
   desc=hit.label===catalog[hit.type][0]?hit.label:hit.label+' · '+catalog[hit.type][0];
   tip=hit.kind==='bridge'?'净跨 '+(Math.max(hit.w,hit.h)-2)+' 格，桥宽 '+Math.min(hit.w,hit.h)+' 格':hit.kind==='ramp'?'向'+names[hit.rot]+'上一层':hit.w+' × '+hit.h+' 格，门朝'+names[hit.rot];
   const issue=m.issues.find(a=>a.o===hit);if(issue)tip=issue.reason;
   info.className='buildResult '+(issue?'bad':'');
  }else{
   desc=skip>=0?'移动 '+m.units[skip].label+' · 再点新位置':test.reason?'此处需调整':'可以试放';
   if(test.reason)tip=test.reason;
   else if(kind==='bridge')tip=(o.orient?'南北':'东西')+'向 · 净跨 '+(Math.max(o.w,o.h)-2)+' 格，'+Math.min(o.w,o.h)+' 格宽，两端同高';
   else if(kind==='ramp')tip='向'+names[o.rot]+'上一层 · 占地 '+o.w+' × '+o.h;
   else if(kind==='house')tip=o.w+' × '+o.h+' 格 · 正门朝'+names[o.rot];
   else tip=earth[tool]+' → '+(/^[a-i]$/.test(test.v)?'水面 '+(test.v.charCodeAt(0)-97):'地面 '+test.v)+' 层';
   info.className='buildResult '+(test.reason?'bad':'ok');
  }
  info.replaceChildren();const head=document.createElement('b');head.textContent=desc;info.append(head,document.createTextNode(tip));
  $('#confirmBuild').textContent=kind==='ground'?'确认改造':skip>=0?'确认移放':'确认摆放';
  $('#confirmBuild').disabled=!!test.reason||!!test.unchanged||selected;
  $('#editMove').disabled=!selected&&skip<0;$('#editMove').textContent=skip>=0?'取消':'移动';
  $('#take').disabled=!selected;$('#near').textContent=near.length?'下一个 '+idx+'/'+near.length:'找可放处';
  current=selected?{o:hit,reason:m.issues.some(a=>a.o===hit)}:test;
 }
 function render(visible,building,point,outline,width,height){
  marks.hidden=!visible;
  if(!visible){shown=false;return}
  if(building&&(!shown||current?.key!==point.join(','))){status(point);current.key=point.join(',')}
  shown=building;
  const dpi=Math.min(2,devicePixelRatio||1);
  if(marks.width!==Math.round(width*dpi)||marks.height!==Math.round(height*dpi)){marks.width=Math.round(width*dpi);marks.height=Math.round(height*dpi)}
  const g=marks.getContext('2d');g.setTransform(dpi,0,0,dpi,0,0);g.clearRect(0,0,width,height);
  function shape(o,c,opacity='52'){
   const pts=outline(o);
   if(pts.some(([x])=>!Number.isFinite(x)))return;
   g.beginPath();
   for(const [x,y] of pts)g.lineTo(x,y);
   g.closePath();g.lineWidth=2.2;g.fillStyle=c+opacity;g.strokeStyle=c;g.fill();g.stroke();
  }
  const m=plan.model();
  if(building)for(const k of m.changed){const [x,y]=Terrace.xy(k);shape({x,y,w:1,h:1},'#da9823')}
  const gardenView=building&&kind==='garden';
  for(const {o} of m.issues)if(o.kind!=='load'||!gardenView||!o.count)shape(o,'#d23628');
  if(building&&current){
   const o=current.o;
   if(gardenView){
    g.save();
    m.farmZones.forEach((r,i)=>{
     const pts=outline(r),color=zoneColor(r,i);
     if(pts.some(p=>!p.every(Number.isFinite)))return;
     g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);g.closePath();
     g.fillStyle=color+(r.left<0?'32':'0a');g.fill();
     g.lineWidth=3.6;g.strokeStyle='#fffcefcd';g.stroke();
     g.setLineDash([7,5]);g.lineWidth=2;g.strokeStyle=color;g.stroke();g.setLineDash([]);
     const x=(pts[0][0]+pts[1][0])/2,y=(pts[0][1]+pts[1][1])/2;
     const text=(moving?'当前':'')+r.name+' · '+r.total,gap=Math.hypot(pts[1][0]-pts[0][0],pts[1][1]-pts[0][1]);
     g.font='bold 13px system-ui,sans-serif';const w=g.measureText(text).width+20;
     if(gap<w+8)return;
     g.beginPath();g.roundRect(x-w/2,y-12,w,24,8);g.fillStyle=color;g.fill();
     g.textAlign='center';g.textBaseline='middle';g.fillStyle='white';g.fillText(text,x,y+.5);
    });
    const pin=outline({x:110,y:93,w:1,h:1}),x=(pin[0][0]+pin[2][0])/2,y=(pin[0][1]+pin[2][1])/2;
    if(Number.isFinite(x+y)&&Math.hypot(pin[1][0]-pin[0][0],pin[1][1]-pin[0][1])>7){
     g.beginPath();g.arc(x,y,5,0,7);g.fillStyle='#78472c';g.fill();g.lineWidth=2;g.strokeStyle='#fff9e8';g.stroke();
     g.font='bold 12px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
     if(!m.court||Math.hypot(pin[1][0]-pin[0][0],pin[1][1]-pin[0][1])>12){
      const labelY=y+(m.court?-19:19);
      g.beginPath();g.roundRect(x-22,labelY-10,44,21,8);g.fillStyle='#78472c';g.fill();g.fillStyle='white';g.fillText('田口',x,labelY);
     }
    }
    g.restore();
    if(!moving)return;
    const moved=current.farms.filter(f=>tool==='allPlots'||(m.court?tool==='f'+f.n:(f.n===1)===(tool==='plot')));
    for(const f of moved){
     const old=m.farms[f.n],color=current.reason?'#d23628':'#008559';
     if(old.x!==f.x||old.y!==f.y)shape(old,'#52635c');
     shape(f,color,current.unchanged?'08':'52');
     if(!current.unchanged)for(let y=f.y;y<f.y+f.h;y++)for(let x=f.x;x<f.x+f.w;x++){
       if(x<0||x>=169||y<0||y>=140)continue;
       const p=outline({x,y,w:1,h:1});
       const cx=(p[0][0]+p[2][0])/2,cy=(p[0][1]+p[2][1])/2;
       if(!Number.isFinite(cx+cy))continue;
       g.beginPath();g.arc(cx,cy,Math.min(4,Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1])*.25),0,2*Math.PI);g.fillStyle=color;g.fill();
     }
    }
    for(const cell of current.blocked)if(cell.x<169&&cell.y<140&&cell.x>=0&&cell.y>=0)shape(cell,'#ffffff');
   }else shape(o,current.reason?'#d23628':'#008559');
   if(o.kind==='house'){
    const [x,y]=plan.door(o);shape({x,y,w:1,h:1},'#f79b21');
   }
  }
 }
 function update(){status(api.point());api.redraw()}
 function change(msg){
  skip=-1;issue=-1;near=[];idx=0;shown=false;api.changed();stats();update();
  note.textContent=msg+(plan.saved()?'':' 存储不可用，仅本次打开有效。');
 }
 function moveTo(o){
  const p=centre(o).map(Math.floor);
  api.select(p,6);status(p);api.redraw();
 }
 function positionFarm(p){
  if(plan.court&&frame==='auto')frame=$('#planner').clientWidth>1060?'full':'beds';
  frameButton.textContent=frame==='full'?'放大田块':'庭院全景';
  api.select(p,4.6,[...plan.model().farms.map(f=>centre(f)),p],plan.court?frame:null);update();
 }
 function presentFarm(){
  const f=anchor();positionFarm([f.x,f.y]);
 }
 function openGarden(){
  setMode('garden');presentFarm();
  if(plan.model().courtAdjusted)note.textContent='已将分拣桌椅西移，花树移到南侧。保留你的田块、补记和摆设，可撤销。';
  if(plan.model().balanceBlocked)note.textContent='新位置与自定义布置冲突，保留了旧图。移走冲突物件后重新打开，或在下方恢复预设。';
  if(plan.model().rebalanced)note.textContent='旧图的 18 格同种田已移到西侧，其他 37 格保留。可撤销。';
 }
 function cancelTrial(){
  if(!moving)return false;
  editGarden(false);
  note.textContent='已取消试放，田块未移动。';
  presentFarm();return true;
 }
 $('#startPlot').onclick=()=>{
  if(cancelTrial())return;
  note.textContent='';
  editGarden(true);presentFarm();
 };
 $('#endTrial').onclick=cancelTrial;
 modes.onclick=e=>{
  const k=e.target.dataset.kind;if(!k)return;
  if(k==='garden')openGarden();else{setMode(k);update()}
 };
 frameButton.onclick=()=>{frame=frame==='full'?'beds':'full';positionFarm(api.point())};
 scope.onchange=()=>{note.textContent='';shownBudget=null;presentFarm()};
 $('#westPlot').onclick=()=>{
  scope.value='plot';editGarden(true);positionFarm(plan.model().boxes[1].slice(0,2));
  note.textContent=test.unchanged?'同种田已在西侧推荐位。':test.reason?'推荐位有冲突，可用箭头微调。':'只调整同种田，另外 37 格保持不动。';
 };
 $('#fieldMove').onclick=e=>{
  const delta=e.target.dataset.shift;if(!delta)return;
  const [dx,dy]=delta.split(',').map(Number),[x,y]=api.point(),f=anchor();
  const pt=dx||dy?[x+dx,y+dy]:[f.x,f.y];
  if(pt[0]<0||pt[0]>=169||pt[1]<0||pt[1]>=140)return;
  note.textContent='';positionFarm(pt);
 };
 $('#saveExtras').onclick=()=>{
  const values={};
  for(const input of all('#extraFields input')){
   if(!input.reportValidity())return;
   values[input.dataset.region]=Number(input.value);
  }
  plan.apply('loads',{values});change('已保存补记，未移动田块。');
 };
 kit.onchange=()=>{near=[];idx=0;note.textContent='';update()};
 face.onchange=update;
 $('#nextIssue').onclick=()=>{
  const m=plan.model();issue=(issue+1)%m.issues.length;stats();
  const obj=m.issues[issue].o;
  if(obj.kind==='load'&&obj.count)openGarden();else moveTo(obj)
 };
 $('#near').onclick=()=>{
  if(!near.length){
   const [u,v]=api.point(),dist=o=>Math.hypot(o.x-u,o.y-v);
   const raw=plan.hints(kit.value,skip).sort((a,b)=>dist(a)-dist(b));
   near=raw.filter((o,i)=>!raw.slice(0,i).some(r=>Math.hypot(o.x-r.x,o.y-r.y)<2&&o.orient===r.orient));
  }
  if(!near.length){note.textContent='未找到满足条件的位置，请换一个宽度。';return}
  const o=near[idx%near.length];idx=idx%near.length+1;
  moveTo(o);note.textContent='第 '+idx+' 个候选 · 仅预览，点确认后才会摆放。'
 };
 $('#editMove').onclick=()=>{
  if(skip>=0){skip=-1;note.textContent='已取消移动';near=[];update();return}
  const j=plan.model().used.get(id(...api.point())),o=plan.model().units[j];if(!o?.type)return;
  setMode(group(o.type),o.type);face.selectedIndex=o.rot||0;skip=j;
  if(o.kind==='house')api.select([o.x,o.y],6);update();
 };
 $('#confirmBuild').onclick=()=>{
  if(kind==='garden'&&!moving)return;
  status(api.point());if(!test||test.reason||test.unchanged)return;
  plan.apply(tool,test,skip);
  if(kind==='garden'){editGarden(false);change('已更新田位和当前负荷。');presentFarm()}
  else change(kind==='ground'?'已更新地形和工程量。':'已更新布置。');
 };
 $('#take').onclick=()=>{
  const t=plan.simulate('remove',api.point());if(t.reason)return;
  plan.apply('remove',t);change('已移除，可撤销。');
 };
 $('#buildUndo').onclick=()=>{plan.undo();change('已撤销上一步施工。');if(kind==='garden')presentFarm()};
 $('#restoreBuild').onclick=()=>{editGarden(false);plan.apply('reset',{});change('已恢复预设，保留摆设与标记。');if(kind==='garden')presentFarm()};
 const routes=[
  ['42 格 · 回家做饭','从家门向南 12 格到田口，向西 9 格到灶前，再向北 12 格、向东 9 格回家。虚线外的田内作业距离另计。',3,[[110,81],[110,93],[101,93],[101,81],[110,81]],['家门','田口','灶前','回巷','']],
  ['双桥环线 · 花市与南圃','从车站进入，顺坡上西岸，经花市桥穿过花摊。沿育花畦回到低地，从归田板桥折返。',6,[[34,123],[34,116],[52,116],[52,87],[70,87],[70,93],[73,93],[73,117],[52,117],[52,116]],['车站','','','西岸','','花摊','','南圃','','']],
  ['北街 · 山脚串门','从晒谷场经东侧小巷北上，折向西侧山脚小屋。正门前不种大树，给后排房屋留视线。',14,[[89,93],[101,93],[101,62],[78,62],[78,86],[70,86],[70,93],[89,93]],['晒谷场','灶前','','北街','河巷','','花摊','']]
 ];
 function showRoute(i){
  const full=plan.expanded,choices=plan.autumn?Autumn.routes:plan.ridge?SnowStreets.map(([title,intro,n],j)=>{const list=Stroll.ridge.slice(j*6,j*6+6),points=[],labels=[];for(const s of list){for(const [a,p] of s.path.slice(0,-1).entries()){points.push(p);labels.push(a?'':Stroll.num(s.i))}}points.push(list.at(-1).path.at(-1));labels.push('');return [title,intro,Stroll.zone(list[0]),points,labels]}):plan.forest?[routes[0],...Forest.routes,...(plan.river?RiverValley.routes:plan.valley?[Valley.route]:[])]:plan.hillside?[routes[0],...Hillside.routes]:full?[routes[0],...(plan.court?Bloom.courtRoutes:Bloom.routes),routes[1]]:routes;
  const dialog=$('#walkBook'),[name,text,zone,points,labels]=choices[i],c=$('#pathView'),g=c.getContext('2d');
  if(!dialog.open)dialog.showModal();
  $('#walkHead').textContent=name;$('#walkDesc').textContent=text;
  dialog.querySelector('h2').textContent=plan.autumn?'双瀑天门 · 照秋行':'花市后街 · 日常动线';
  const tabs=$('#walkTabs');
  if(tabs.dataset.layout!==plan.key||tabs.children.length!==choices.length){
    tabs.dataset.layout=plan.key;
    tabs.replaceChildren(...(plan.autumn?Autumn.tabs:plan.ridge?SnowStreets.map(a=>a[0]):plan.river?[...Forest.tabs,...RiverValley.labels]:plan.valley?[...Forest.tabs,'入谷']:plan.forest?Forest.tabs:plan.hillside?Hillside.tabs:full?['去收菜','北台地','西岸','东池','南街','逛花市']:['去收菜','逛花市','串门']).map(label=>{
     const b=document.createElement('button');b.textContent=label;return b;
    }));
  }
  [...tabs.children].forEach((b,j)=>{b.classList.toggle('on',i===j);b.onclick=()=>showRoute(j)});
  const bounds=()=>{
   const xs=points.map(a=>a[0]),ys=points.map(a=>a[1]),l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),d=Math.max(...ys);
   const ratio=c.height/c.width,w=Math.max(r-l+22,(d-t+18)/ratio);
   return [(r+l+1-w)/2,(t+d+1-w*ratio)/2,w];
  };
  const [x,y,w]=plan.autumn||plan.ridge||full&&i?bounds():[[92,73,37],[25,79,66],[58,54,75]][i],s=c.width/w;
  g.fillStyle='#82cdd9';g.fillRect(0,0,c.width,c.height);
  for(const layer of api.images().slice(0,6))g.drawImage(layer,-x*s,-y*s,169*s,140*s);
  const pt=([u,v])=>[(u-x+.5)*s,(v-y+.5)*s];
  g.beginPath();for(const p of points)g.lineTo(...pt(p));
  g.strokeStyle='#fffcee';g.lineWidth=15;g.lineJoin='round';g.stroke();
  g.strokeStyle='#ba4126';g.lineWidth=8;g.setLineDash([14,8]);g.stroke();g.setLineDash([]);
  g.textAlign='center';g.textBaseline='middle';g.font='bold 28px sans-serif';
  points.forEach((p,j)=>{if(!labels[j])return;const [u,v]=pt(p);
   g.fillStyle='#193f3a';g.fillRect(u-58,v-64,116,46);g.fillStyle='#fff9e5';g.fillText(labels[j],u,v-40);
   g.beginPath();g.arc(u,v,12,0,7);g.fill();g.strokeStyle='#b64426';g.lineWidth=6;g.stroke()});
  $('#walkCheck').textContent=plan.model().issues.length?'当前底图有待核查位置，请在施工页逐一定位。':'按预设路口量格。移动房屋后请重新核对门前距离。';
  $('#walkGo').onclick=()=>{dialog.close();api.zone(zone)};
 }
 $('#routesNow').onclick=()=>showRoute(plan?.valley?Forest.tabs.length:0);
 all('[data-view]').forEach(b=>b.onclick=()=>api.zone(+b.dataset.view));
 function autumnAudit(){
   const btn=$('#hillBudget'),m=plan.model(),p=plan;
   let n=0,peak=0;
   function step(){
    if(plan!==p||p.model()!==m)return;
    for(const end=n+8;n<end;n++){
     for(const r of p.audit(n%16-8,Math.floor(n/16)-8).rows.values())peak=Math.max(peak,r.total);
    }
    btn.textContent=n===256?'最高 '+peak+' / '+LOAD_LIMIT+' · '+(peak>LOAD_LIMIT?'超出 ':'余量 ')+Math.abs(LOAD_LIMIT-peak):'已检查 '+n+' / 256';
    if(n<256)requestAnimationFrame(step)
   }
   step()
 }
 return {init,render,openGarden,autumnAudit,propsChanged(){issue=-1;shown=false;stats();api.changed()},showRoute,cancelTrial,stopTrial(){if(moving){editGarden(false);note.textContent=''}},survey:()=>kind==='survey',refresh:()=>{shown=false;near=[];idx=0}};
}
