'use strict';
(() => {
const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const bundled = {};
const asset = url => bundled[url] || url;
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const clamp = (value, lo, hi) => Math.max(lo, Math.min(hi, value));
const two = i => String(i).padStart(2, '0');
const [stage, tiles, zoneSelect] = [$('#stage'), $('#tiles'), $('#zone')];

// Model coordinates. North is up. Only the displayed coordinates are relative to the gate.
let A, B, margin, cols, rows, mapWidth, mapHeight, zones, names, key, snow, whale, market, terrace, gridPlan, relief, interval;
const gateZones = [
  ['全岛总图',72,64,1,'从西南的天门出发，沿溪过主桥到广场。北行游湖、看梯田，东行回自宅，沿南岸看花。'],
  ['双瀑天门',20,115,3.2,'从南岸朝北看。沿石路两边种金叶树，低灯靠树干。两道水帘之间，留出正对红枫的视线。'],
  ['照秋池',20,93,6,'从 A 点向北数 12 格，种下红枫。近岸略向右开，左边摆长椅，右边留出转向主桥的路。'],
  ['枫桥水市',44,99,4.5,'从主桥西端向东看。北侧屋檐与南侧摊位夹出赶集街，街尾不要用大树封住。'],
  ['友邻广场',75,80,4.2,'广场中心是 B 点。西边通集市，北面通湖岸，东边接自宅，南边去育花院。先留出四面通路。'],
  ['湖心樱洲',60,59,3.2,'先架一座木桥通往小洲。聚种几棵粉樱，桥头与近岸留低草，让树冠在水里有完整倒影。'],
  ['松林茶径',10,66,3,'从西岸小路的转弯处朝西北看。亭子放左边，高松种在外侧，让右边低一点，转身能看见河水。'],
  ['金色梯田',26,29,2.5,'从湖边向西北看，把田埂分成三道起伏的金线。坡脚低、坡顶高，小径沿着田边折上去。'],
  ['松岭水源',70,23,3.5,'先定水源与入湖的落差，再向两侧接松岭。水口处只放矮草，远远也能看清山上的落水。'],
  ['三层住宅',107,29,2.5,'山脚、半坡、山顶分住十户。从 08 与 09 两家之间向北看，前排屋檐要让出台阶尽头的大门。'],
  ['东岸果林',124,77,3.1,'沿自宅东侧留采摘通路，果树分组排布。靠海一侧留缺口，穿过果林后可以顺路下到花岬。'],
  ['自家菜园',99,75,3.1,'站在菜畦南端看向西北。把低矮作物种在门前，左边能看到广场，右边用果树收住视线。'],
  ['南岸育花院',72,114,3.3,'把育花地与观赏花带分开。在田块中间留出操作道，往北接广场，向东一路走到海边。'],
  ['海风花岬',111,115,2.7,'贴着南岸种出弯曲的花带。近处放矮花，远处用暖色树丛转弯，临海这边给天空和海平线留空。']
];
// Each strip of three paintings is paired with eye-level views rendered from the island model.
const scenes = [
  [1,'双瀑天门','shot0'], [6,'林间茶亭','tea'], [7,'湖畔金田','shot4'],
  [2,'照秋池','shot1'], [3,'桥头集市','shot2'], [5,'湖心樱洲','shot3'],
  [9,'三层住宅','shot5'], [11,'自家菜园','shot6'], [13,'海风花岬','shot7']
];
const layers = [
  ['水系高地','#82cfcf'],['道路与桥梯','#e9ae62'],['种植区','#bed166'],
  ['房屋建筑','#ca7759'],['树木','#569c5a'],['花木与灯椅','#ec96ae'],['坐标网格','#b6ced0']
];
const mainGarden=islandPlans.bloom,classicGarden=Terrace.makePlan('bloom');
const plans={
 autumn:{title:'双瀑天门 · 照秋行',zones:islandPlans.autumn.zones},
 ridge:{title:'花市后街 · 沐雪长街 36 景',zones:islandPlans.ridge.zones},
 ridge77:{title:'沐雪长街 · 77 格留行',zones:islandPlans.ridge77.zones},
 river:{title:'开扇谷 · 水脉花街',zones:islandPlans.river.zones},
 river89:{title:'水脉花街 · 89 格满种',zones:islandPlans.river89.zones},
 parade:{title:'36 景 · 原大庭院',zones:islandPlans.parade.zones},
 parade77:{title:'原大庭院 · 77 格留行',zones:islandPlans.parade77.zones},
 stroll:{title:'沐雪季 36 景 · 主题庭院',zones:islandPlans.stroll.zones},
 stroll77:{title:'主题庭院 · 77 格留行',zones:islandPlans.stroll77.zones},
 pocket:{title:'36 景 · 原紧凑版',zones:islandPlans.pocket.zones},
 pocket77:{title:'原紧凑版 · 77 格留行',zones:islandPlans.pocket77.zones},
 valley:{title:'花市后街 · 开扇谷',zones:islandPlans.valley.zones},
 valley89:{title:'开扇谷 · 89 格满种',zones:islandPlans.valley89.zones},
 forest:{title:'花市后街 · 森林里的立体花市',zones:islandPlans.forest.zones},
 forest89:{title:'林间花市 · 89 格满种',zones:islandPlans.forest89.zones},
 hillside:{title:'花市后街 · 半山花埠',zones:islandPlans.hillside.zones},
 hillside77:{title:'半山花埠 · 77 格留行',zones:islandPlans.hillside77.zones},
 bloom:{title:'花市后街 · 百花溪',zones:islandPlans.bloom.zones},
 tafa:{title:'花市后街 · 塔法',zones:islandPlans.tafa.zones},
 hexia:{title:'花市后街 · 禾夏对照',zones:islandPlans.hexia.zones},
 gate:{title:'双瀑天门',zones:gateZones},
 market:{title:'花市后街',zones:MarketPlan.zones},
 whale:{title:'等鲸眨眼',zones:WhalePlan.zones},
 plum:{title:'梅隐雪泉乡',zones:[
  ['全岛总图',84,69,1,'从西南的车站出发，北行到花池，向东连着住宅和钓鱼湖。'],
  ['五瓣花池',57,45,2.25,'五座池子各有 17 格直径，南侧两池间留两格花径通往茶席。'],
  ['松竹小院',107,37,3.1,'沿山脚布置友邻住宅与自宅，保留向西进入茶庭的通路。'],
  ['东岸钓鱼湖',128,77,3.5,'在西侧留出临水空地，北岸布置红白花田。'],
  ['车站早市',34,105,3.5,'商店和万象馆分列站前道路两侧。'],
  ['菜地果林',68,114,3.2,'两排各四块菜地，右侧接苹果园。'],
  ['东北雪峰',136,27,4,'切换高度，查看山脚与峰顶之间的四层台地。']
 ]},
 crystal:{title:'六芒萤雪谷',zones:[
  ['全岛总图',84,69,1,'六枝雪花在东北角，杉林与西湖围住住宅街，南面预留菜地与果林。'],
  ['雪花水道',117,43,1.94,'南北两端在第 15 和 71 行。每条主枝有两层分叉，先做半边再镜像。'],
  ['萤石入口',114,77,4.1,'在六角环道的南侧布置热贝尔的小屋，向北能望见雪花中心。'],
  ['西湖杉林',49,68,3.1,'住宅沿北麓错开，湖边放蓝白花丛。'],
  ['林下集市',42,103,3.5,'从车站向东北走，商店与万象馆沿路布置。'],
  ['南岸农园',80,112,2.85,'十五块菜地在西，苹果园在东。'],
  ['西北山脊',51,22,3.6,'杉林分布在山坡各层。点格查看地面层数。']
 ]},
 bear:{title:'抱抱熊拼布镇',zones:[
  ['全岛总图',84,69,1,'北侧是广场，东西两列小屋夹着玩偶街，向南通往菜地。'],
  ['熊脸广场',84,36,2.3,'先用深色道路确定五官，再用木纹砖填充脸部。耳朵与腮红使用粉色棋格路。'],
  ['玩偶市集',83,59,3.25,'下巴正中留出通道，摊位安排在两边。'],
  ['熊耳湖',130,70,3.3,'主湖上方叠两片圆形水面，形成两只耳朵。'],
  ['西街小屋',43,34,3.4,'三栋小屋共用一条街，花丛点缀街角。'],
  ['拼布田野',73,111,2.55,'南岸两片菜地，共预留十九块田。'],
  ['西北小丘',29,22,4.4,'山丘为三层，山脚接西街住宅。']
 ]},
 moon:{title:'弦月灯港',zones:[
  ['全岛总图',84,69,1,'车站北面是夜市，西边是月牙湖。星台从东面的住宅街步行可达。'],
  ['弦月星台',59,51,1.95,'两道圆弧围成西侧的月牙，金色星台留在岸上，向右连通住宅街。'],
  ['月湾灯岸',40,54,3.5,'先标出两个月尖，再从内往外补齐灯线。'],
  ['港边灯屋',106,44,2.8,'小屋分两排沿岸布置，给星台留出视线。'],
  ['南岸夜市',52,100,3.35,'沿路布置三组摊位，车站与湖岸之间留出行走空间。'],
  ['东侧钓鱼湖',130,78,3.2,'东湖保持开阔，蓝白色花丛集中在北岸。'],
  ['北岸山岭',123,24,4.1,'打开高度分色，比较三层山岭与山下住宅的高差。']
 ]}
};
const selector=$('#project'), sceneCanvas=$('#isometric');
let viewer=null, spatial=false, frameID=0, orbitDrag=null, loaded=false;
for(const [id,plan] of Object.entries(plans)) selector.add(new Option(plan.title,id));
const planURL=(id=key,zone=0)=>'#plan'+(id==='gate'?'':'/'+(id==='bloom'&&islandPlans.bloom===classicGarden?'bloom55':id))+(zone?'/'+(islandPlans[id]?.stroll&&Stroll.get(zone,islandPlans[id])?'s'+Stroll.num(Stroll.get(zone,islandPlans[id]).i):zone):'')+(spatial?'/3d':'');
selector.onchange=()=>{location.hash=planURL(selector.value,islandPlans[selector.value]?.valley?15:0)+(guiding()?'/start':'');};
let locationKey, rendering=0, reliefOn=false, reliefCanvas, numbers;
let pins = [], pinEls = [], initialized = false, activePane = 'layers';
let cur, origin, ref = 0, waiting = false;
let zoom = 1, ox = 0, oy = 0, scale = 1, cw = 0, ch = 0;
let mapImages = [],surveyLayer;
const toggle = (button,on) => {
  button.classList.toggle('on',on);
  button.setAttribute('aria-pressed',String(on));
};
const valid = p => Array.isArray(p) && p.length === 2 && p.every(Number.isInteger) &&
  p[0]>=0 && p[0]<cols && p[1]>=0 && p[1]<rows;
const sign = x => x > 0 ? '+'+x : String(x);
const coord = p => snow ? '('+p[0]+', '+p[1]+')' : '（'+sign(p[0]-A[0])+'，'+sign(A[1]-p[1])+'）';
const dir = (d,negative,positive) => (d<0?negative:positive)+' '+Math.abs(d);
const rel = p => dir(p[0]-origin[0],'西','东')+'　'+dir(origin[1]-p[1],'南','北');
const baseName = () => ['A','B','自选点'][ref];

const heightColor={5:'#565484',6:'#744f82',7:'#9a4d76',8:'#b8425c','0':'#e8eed1','1':'#acd795','2':'#53ab84','3':'#287167','4':'#303e66',W:'#65caf0',F:'#2286b5',B:'#f6deb0',X:'#9bc9d7'};
const levelTitle={'0':'平地','1':'一层','2':'二层','3':'三层','4':'四层',W:'水面',F:'瀑布',B:'沙滩',X:'海域'};
function terrainAt([x,y]){
  const kind=relief[y*cols+x];
  const h=/^[0-8]$/.test(kind)?Number(kind):terrace&&kind==='W'?gridPlan.model().levels[y*cols+x]:snow&&kind==='W'?0:null;
  const type=terrace&&gridPlan.label(x,y)|| (kind==='W'?'水面':h===null?levelTitle[kind]:h===0?'平地':snow&&x>=79&&x<=99&&y>=64&&y<=90?'广场':'台地');
  return {kind,h,label:type+(h===null?' · 未标高':' · '+h+' 层')};
}
function rise(p){
  const a=terrainAt(origin).h,b=terrainAt(p).h;
  return a===null||b===null?'高差未知':(b===a?'同高 · 0 层':'高差 '+sign(b-a)+' 层');
}
const pointText=p=>(snow?'格坐标 ':'相对 A ')+coord(p);
function readout(p) {
  const line = guiding() ? guideText : waiting ? '点击地图选起点' : '距 '+baseName()+'　'+rel(p)+' 格'+(activePane==='measure'?'　'+rise(p):'');
  const info=terrainAt(p);
  if(gridPlan?.expanded&&activePane==='build')$('#cutInfo').textContent=Bloom.comparison(gridPlan.model(),p);
  if($('#terrainLabel').textContent!==info.label)$('#terrainLabel').textContent=info.label;
  if($('#cell').textContent!==coord(p))$('#cell').textContent=coord(p);
  $('.spotInfo').style.setProperty('--land',heightColor[info.kind]);
  if ($('#readout').textContent !== line) $('#readout').textContent = line;
}
function describe() {
  readout(cur);
  $('#result strong').textContent = waiting ? '点选起点' : rel(cur)+' 格';
  $('#rise').textContent = waiting ? '先选起点，再选终点' : rise(cur);
  $('#result small').textContent = waiting ? '两处地形均标有层数时可测高差。' :
    '起点 '+coord(origin)+'　'+terrainAt(origin).label+'\n终点 '+coord(cur)+'　'+terrainAt(cur).label;
  $('#locateBase').disabled = waiting;
  $('#noteLabel').textContent = pointText(cur)+'　'+terrainAt(cur).label;
}
function chooseBase(n) {
  ref=n; waiting=n===2;
  if (!waiting) origin = (n ? B : A).slice();
  $('#baseHelp').textContent = [
    terrace?gridPlan.references[0].hint:whale?'A 在双瀑之间石路的中线上，向东 14 格、向北 25 格到中机位。':snow?'A 是本图主景定位点 '+coord(A)+'。点选另一格查看距离和地形高差。':'A 在天门最后一排金树外的第一格，取石路正中。点击地图，查看相对距离。',
    terrace?gridPlan.references[1].hint:snow?'B 在友邻中心 '+coord(B)+'，广场在禾夏图纸上为 1 层。':'B 为友邻广场的中心。点击地图，查看相对广场的距离。',
    '依次点选起点和终点。再按一次「自选」可更换起点。'
  ][ref];
  all('[data-base]').forEach(el=>toggle(el,+el.dataset.base===n));
  describe(); draw();
}
// Build from a recognisable landmark. Keep progress separate from measurements and notes.
let manualCell=false, source=null, choosing=false, vertical=false, progress=0;
let guideLegs=[], sections=[], guideText='', lastRun=null, choices=[];
const guiding=()=>activePane==='start';
const gridGuide=$('#guideLine');
const guideKey=()=>'goostar.island.guide.v1.'+Stroll.saveKey(key)+(gridPlan?.court?'.court':'');
const zoneId=()=>Number(zoneSelect.value)||0;
const suggested=()=>market||terrace?zones[zoneId()||(gridPlan?.autumn?1:gridPlan?.valley?15:gridPlan?.hillside?5:1)].slice(1,3):zoneId()<=1?A.slice():zones[zoneId()].slice(1,3);
const targetName=()=>market||terrace?zones[zoneId()||(gridPlan?.autumn?1:gridPlan?.valley?15:gridPlan?.hillside?5:1)][0]:zoneId()<=1?(whale?'双瀑入口 A 点':snow?zones[1][0]:'双瀑天门 A 点'):zones[zoneId()][0];
const guideLink=()=>planURL(key,zoneId())+(guiding()?'/start':activePane==='build'&&terrace?'/build':'');
function clearGuide(){
  source=null;manualCell=false;vertical=false;progress=0;choosing=false;lastRun=null;
  gridGuide.hidden=true;
  $('#guideStorage').hidden=true;
  try{
    const data=JSON.parse(localStorage.getItem(guideKey()));
    if(data&&valid(data.from)&&valid(data.to)&&Number.isInteger(data.zone)&&zones[data.zone]&&Number.isInteger(data.step))
      lastRun=data;
  }catch{}
}
function landmarks(){
  if(terrace)return [...gridPlan.references,...pins.map(({name,p},i)=>({id:'pin'+i,p,name:'标记 · '+name,hint:'从同一标记开始量格。'}))];
  const items=[
    {id:'plaza',p:B,name:snow?'友邻广场中心 B':'友邻门前第 4 格 B',hint:snow?'对准友邻中心正门的中线，取平台正中 B 格。':'对准图中 C 楼正门，从门槛南沿向南数第 4 格就是 B。将这格当作 0。若广场不同，请在下拉框自定地标。'}
  ];
  if(snow){
    items.push(
      {id:'north',p:[89,63],name:'平台北沿外一格',hint:'对准友邻中心正门中线，在建筑背后找平台北沿，紧贴外侧的第一格平地算 0。'},
      {id:'south',p:[89,91],name:'平台南沿外一格',hint:'正对友邻中心大门，找平台南沿中点。台阶外紧贴平台的第一格平地算 0。'},
      {id:'pier',p:[34,122],name:'车站栈桥上岸处',hint:'从西南车站沿栈桥中线向北，对准木板北端紧接的第一格陆地。'}
    );
  }else{
    items.push({id:'shore',p:[20,127],name:'南岸石路尽头（已铺）',hint:'沿双瀑中线到最南端，取石路与沙滩交界的最后一格草地。先在游戏中核对这条路。'});
  }
  items.push({id:'main',p:A,name:snow?'主景 A 点（已建）':'天门 A 点（已建）',hint:'已定好主景后，可从图上的 A 格接着向周围量。'});
  if(gridPlan)items.push(...gridPlan.references);
  pins.forEach(({name,p},i)=>items.push({id:'pin'+i,p,name:'标记 · '+name,hint:'先在游戏里找到「'+name+'」对应的同一格。'}));
  return items;
}
function customSource(p){
  return {id:'mine',p:p.slice(),name:'我的地标',hint:'在游戏中用临时地砖或花标出同一格，从它旁边开始数。'};
}
function showSources(){
  choices=landmarks();
  if(!source||source.auto){
    let id=gridPlan?gridPlan.defaultBase(cur):'plaza';
    if(snow)id=cur[0]<55&&cur[1]>90?'pier':cur[1]<77?'north':'south';
    if(buildLocator.same(choices.find(o=>o.id===id).p,cur))id=terrace?'pier':snow?'plaza':'shore';
    source={...choices.find(o=>o.id===id),auto:true};
  }
  // A deleted or renumbered pin must never silently move the user's reference.
  const match=choices.find(o=>o.id===source.id&&buildLocator.same(o.p,source.p));
  if(!match){
    source=customSource(source.p);choices.push(source);
  }else if(!source.auto)source=match;
  const list=$('#landmark');
  list.replaceChildren(...choices.map(o=>new Option(o.name,o.id)));
  list.add(new Option('自定地标 · 点图选格','pick'));
  list.value=choosing?'pick':source.id;
  $('#baseTip').textContent=gridPlan&&zoneId()===(market?19:2)&&source.id==='main'?
    '已有双瀑时，可先北后东绕开落水。还没定 A 点，可直接选友邻门前第 4 格 B。':source.hint;
}
function suggestGuide(){
  $('#guideTeaser').textContent='数到'+(manualCell?'所选格':targetName())+'，每 '+interval+' 格做记号';
}
function guideMode(on){
  choosing=false;
  gridGuide.hidden=!on;stage.classList.remove('choosing');
  $('#maproom').classList.toggle('guiding',on);
  if(on){
    if(!manualCell)cur=suggested();
    if(progress&&source)source.auto=false;
    showSources();
    refreshGuide();
    frameGuide();
  }else suggestGuide();
}
function refreshGuide(){
  if(!guiding()||!source)return;
  stage.classList.toggle('choosing',choosing);
  $('#guideBody').hidden=choosing;$('#choosing').hidden=!choosing;
  $('#seeBase').disabled=choosing;
  if(gridPlan){
    const current=buildLocator.same(cur,suggested())?(zoneId()||(gridPlan?.autumn?1:gridPlan?.valley?15:gridPlan?.hillside?5:1)):0;
    all('[data-whale-zone]').forEach(b=>toggle(b,+b.dataset.whaleZone===current));
  }
  $('#destination').textContent=buildLocator.same(cur,suggested())?targetName():'地图选中格';
  $('#zoneTarget').hidden=choosing||buildLocator.same(cur,suggested());
  // Follow the paved approach around the stalls when locating the first hillside stair.
  const approach=gridPlan?.hillside&&source.id==='south'&&cur[0]===70&&cur[1]===87;
  const track=gridPlan?.stroll&&Stroll.get(zoneId(),gridPlan);
  guideLegs=track&&source.id==='s'+track.i&&!vertical&&buildLocator.same(cur,track.p)
    ?track.toCam.slice(1).flatMap((p,i)=>buildLocator.legs(track.toCam[i],p,false))
    :approach&&!vertical?[...buildLocator.legs(source.p,[89,93],false),...buildLocator.legs([89,93],cur,false)]:buildLocator.legs(source.p,cur,vertical);
  sections=buildLocator.split(guideLegs,interval);
  progress=clamp(progress,0,sections.length);
  guideText=choosing?'点选起算地标':guideLegs.map(l=>l.name+' '+l.count+' 格').join(' → ')||'这里就是起点';
  $('#swapAxes').disabled=guideLegs.length<2;
  $('#swapAxes').textContent=approach?(vertical?'沿街量':'按直角量'):vertical?'先东西':'先南北';
  $('#useGoal').disabled=!sections.length;
  $('#legs').replaceChildren();
  for(const leg of guideLegs){
    const box=document.createElement('div'), count=Math.floor(leg.count/interval), rest=leg.count%interval;
    const detail=[count?count+' 组 × '+interval+' 格':'',rest?rest+' 格':''].filter(Boolean).join(' + ');
    const heading=document.createElement('strong'), hint=document.createElement('span');
    heading.textContent=(spatial?'':leg.dir+' ')+'向'+leg.name+' '+leg.count+' 格';
    hint.textContent=detail;
    box.append(heading,hint);$('#legs').append(box);
  }
  if(!sections.length){
    const help=document.createElement('div');help.textContent='已对齐地标，点地图选下一格';$('#legs').append(help);
  }
  $('#countBox').hidden=!sections.length;
  const next=sections[progress];
  $('#addCount').title=next?'在游戏里完成这段后点击，进度会保存在当前浏览器。':'本次定位已完成';
  $('#nextCount').textContent=next?(progress+1)+' / '+sections.length+'　向'+next.name+'数 '+next.size+' 格':'已到落点';
  $('#addCount').textContent=next?'已数 '+next.size+' 格':'已完成';
  $('#addCount').disabled=!next;$('#prevCount').disabled=$('#restartCount').disabled=!progress;
  $('#segments').replaceChildren(...sections.map((item,i)=>{
    const el=document.createElement('i');
    if(i&&item.index!==sections[i-1].index)el.classList.add('turn');
    if(i<=progress)el.classList.add(i===progress?'current':'done');
    return el;
  }));
  $('#restoreCount').hidden=choosing||!lastRun||(
     buildLocator.same(lastRun.from,source.p)&&buildLocator.same(lastRun.to,cur)&&
     progress===lastRun.step&&vertical===lastRun.vertical&&zoneId()===lastRun.zone);
  if(lastRun)$('#restoreCount').textContent='接着上次 · '+zones[lastRun.zone||1][0]+' · 已数 '+lastRun.step+' 段';
  readout(cur);
}
function paintGuide(){
  if(!guiding()||!source||!cw||!ch)return;
  const dpr=Math.min(2,window.devicePixelRatio||1);
  const w=Math.round(cw*dpr),h=Math.round(ch*dpr);
  if(gridGuide.width!==w||gridGuide.height!==h){gridGuide.width=w;gridGuide.height=h}
  const g=gridGuide.getContext('2d');
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,cw,ch);
  if(!choosing)buildLocator.paint(g,forward,source.p,cur,guideLegs,sections,progress,scale,spatial,interval);
}
function frameGuide(spot,landmarkView=false){
  if(!cw||!ch||!source)return;
  // Fit projected cell centres, including any high ground in the middle of the line.
  const context=landmarkView?({north:[89,76],south:[89,78],pier:[34,135],plaza:[B[0],B[1]-5]})[source.id]:null;
  const pts=spot?(context?[spot,context]:[spot]):[source.p,cur,...guideLegs.flatMap(l=>l.points)];
  const coords=pts.map(p=>[p[0]+margin,p[1]+margin]);
  const xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1]);
  const left=Math.min(...xs),top=Math.min(...ys),right=Math.max(...xs),bottom=Math.max(...ys);
  const insetX=cw<580?62:80,topPad=reliefOn?145:108;
  const bottomPad=spatial&&cw<745?166:115;
  const roomW=Math.max(90,cw-2*insetX),roomH=Math.max(54,ch-topPad-bottomPad);
  const fit=fitScale();
  const limit=context?Math.min(25,(cw-20)/24):spot?32:22;
  if(spatial){
    zoom=viewer.frame(pts,roomW,roomH,limit);scale=viewer.focal/viewer.distance;
    hideHover();draw();return;
  }
  zoom=clamp(Math.min(limit,roomW/Math.max(1,right-left),roomH/Math.max(1,bottom-top))/fit,1,12);
  scale=zoom*fit;
  ox=(cw-(left+right)*scale)/2;
  oy=clamp((ch+topPad-bottomPad)/2,ch*.32,ch*.68)-(top+bottom)*scale/2;
  hideHover();draw();
}
function changeSource(item){
  choosing=false;progress=0;source=item;
  showSources();refreshGuide();frameGuide();
}
function advance(step){
  progress=clamp(step,0,sections.length);
  lastRun={zone:zoneId(),id:source.id,from:source.p.slice(),to:cur.slice(),step:progress,vertical};
  try{localStorage.setItem(guideKey(),JSON.stringify(lastRun));$('#guideStorage').hidden=true}
  catch{$('#guideStorage').hidden=false}
  refreshGuide();
  const p=progress?sections[progress-1].point:source.p;
  const [x,y]=forward(p);
  if(x<26||x>cw-46||y<70||y>ch-75)frameGuide(p);else draw();
}
$('#landmark').onchange=e=>{
  if(e.target.value==='pick'){
    choosing=true;refreshGuide();draw();
  }else changeSource(choices.find(o=>o.id===e.target.value));
};
$('#cancelBase').onclick=()=>{choosing=false;showSources();refreshGuide();draw()};
$('#seeBase').onclick=()=>frameGuide(source.p,true);
$('#seeGoal').onclick=()=>frameGuide(cur);
$('#seeRoute').onclick=()=>frameGuide();
$('#swapAxes').onclick=()=>{vertical=!vertical;progress=0;refreshGuide();frameGuide()};
$('#useGoal').onclick=()=>{manualCell=true;changeSource(customSource(cur));stage.focus({preventScroll:true})};
$('#addCount').onclick=()=>advance(progress+1);
$('#prevCount').onclick=()=>advance(progress-1);
$('#restartCount').onclick=()=>advance(0);
$('#zoneTarget').onclick=()=>{
  manualCell=false;cur=suggested();progress=0;
  showSources();refreshGuide();describe();frameGuide();
};
$('#restoreCount').onclick=()=>{
  const saved=lastRun;
  changeZone(saved.zone);
  cur=saved.to.slice();manualCell=true;vertical=!!saved.vertical;
  source=landmarks().find(o=>o.id===saved.id&&buildLocator.same(o.p,saved.from))||customSource(saved.from);
  progress=saved.step;
  showSources();refreshGuide();describe();frameGuide();
  $('.panes').scrollTop=0;
};

function selectPoint(p) {
  if (!valid(p)) return;
  if(guiding()&&choosing){changeSource(customSource(p));return}
  manualCell=true;
  if(!buildLocator.same(cur,p)) progress=0;
  cur = p.slice();
  if(guiding())refreshGuide();else suggestGuide();
  if (waiting) {origin=cur.slice(); waiting=false;}
  describe(); draw();
}
function switchPane(pane, sync=false) {
  if(terrace)build.stopTrial();
  if(gridPlan?.stroll&&pane==='layers'&&activePane!==pane)walk36.display(gridPlan,zoneId());
  const wasGuide=guiding();
  activePane=pane;
  pick(-1);
  all('[data-tab]').forEach(b=>toggle(b,b.dataset.tab===pane));
  all('[data-pane]').forEach(el=>el.hidden=el.dataset.pane!==pane);
  if (pane!=='measure' && waiting) chooseBase(0);
  if(wasGuide!==guiding())guideMode(guiding());
  if(sync)history.replaceState(null,'',guideLink());
  if(terrace&&activePane==='build'){build.refresh();if(zoneId()===(gridPlan.autumn?11:3))build.openGarden()}
  $('.panes').scrollTop=0;
  describe();
  draw();
}
all('[data-tab]').forEach(el=>el.onclick=()=>switchPane(el.dataset.tab,true));
$('#startHere').onclick=()=>switchPane('start',true);
all('[data-base]').forEach(el=>el.onclick=()=>chooseBase(+el.dataset.base));

// A single projection is shared by every layer, the cursor and the local markers.
function fitScale() {if(spatial)return viewer.fit(cw,ch);return Math.min(cw/mapWidth,Math.max(90,ch-(cw<650?108:112))/mapHeight);}
function mid() {return spatial&&viewer?.eyePos?[viewer.cx,viewer.cy]:[cw/2,ch/2+7]}
function forward(p) {
  return spatial?viewer.project(p):[ox+(p[0]+margin)*scale,oy+(p[1]+margin)*scale];
}
function inverse([x,y]) {return spatial?viewer.pick([x,y]):[(x-ox)/scale-margin,(y-oy)/scale-margin]}
function position(el,p) {
  const [x,y]=forward(p);
  el.style.visibility=Number.isFinite(x)?'':'hidden';
  if(Number.isFinite(x)){el.style.left=x+'px';el.style.top=y+'px'}
}
function align(world,screen) {
  scale=fitScale()*zoom;
  if(spatial){
    if(zoom===1)viewer.aim(viewer.home.focus,1);
    else viewer.aim(world,zoom,screen);
    scale=viewer.focal/viewer.distance;return;
  }
  const [x,y]=screen||mid();
  ox=x-(world[0]+margin)*scale;
  oy=y-(world[1]+margin)*scale;
}
// Project all four corners at the support height, including the whole width
// of an even-sized bridge. A ramp follows its upper and lower landings.
function outline(o){
  const {x,y,w,h}=o;
  const z=(a,b)=>spatial?viewer.land.at(a,b):0;
  const level=o.kind==='bridge'?z(x,y):z(x+Math.floor(w/2),y+Math.floor(h/2));
  return [[0,0],[w,0],[w,h],[0,h]].map(([i,j])=>{
    const t=o.kind==='ramp'?z(x+(i?w-1:0),y+(j?h-1:0)):level;
    return forward([x+i-.5,y+j-.5,t]);
  });
}
const districtNames=()=>gridPlan?.autumn?Autumn.districts:gridPlan?.river?RiverValley.districts:gridPlan?.valley?Valley.districts:gridPlan?.forest?Forest.districts:gridPlan?.hillside?Hillside.districts:Bloom.districts;
const districtViews=()=>gridPlan?.autumn?Autumn.views:gridPlan?.forest?{...Hillside.views,...(gridPlan.valley?{15:[[40,34],[40,24]]}:{}),5:[[70,92],[72,76]],28:[[48,90],[48,81]],21:[[135,73],[133,59]],25:[[135,102],[139,96]],3:[[113,104],[113,89]],...(gridPlan.river?RiverValley.views:{})}:gridPlan?.hillside?Hillside.views:gridPlan?.court?Bloom.courtViews:Bloom.views;
const districtPins=$('#districtPins');
function setupDistricts(){
  const on=gridPlan?.expanded;
  $('#districts').hidden=!on||!!gridPlan?.stroll;
  districtPins.replaceChildren();$('#districtList').replaceChildren();
  if(!on)return;
  for(const [i,label] of districtNames()){
    for(const parent of [districtPins,$('#districtList')]){
      const el=document.createElement('button');
      el.textContent=gridPlan.court&&!gridPlan.autumn&&i===3?'四树田园':label;el.title=zones[i][0];el.dataset.district=i;
      el.onclick=()=>changeZone(i);parent.append(el);
    }
  }
}
$('#districtSwitch').onclick=e=>{const b=e.currentTarget;toggle(b,b.getAttribute('aria-pressed')!=='true');draw()};
$('#districtFit').onclick=()=>changeZone(0);
function placeDistricts(){
  districtPins.hidden=!!gridPlan?.stroll||!gridPlan?.expanded||activePane!=='layers'||zoom>2.35||reliefOn||$('#districtSwitch').getAttribute('aria-pressed')!=='true';
  if(districtPins.hidden)return;
  const placed=[],compact=cw<615||ch<480;
  districtPins.classList.toggle('compact',compact);
  for(const el of districtPins.children){
    const i=+el.dataset.district,[x,y]=forward(zones[i].slice(1,3));
    const w=compact?48:64,h=compact?22:29;
    el.hidden=x<w/2||x>cw-w/2||y<48||y>ch-30||placed.some(([a,b])=>Math.abs(x-a)<w&&Math.abs(y-b)<h);
    if(!el.hidden){el.style.left=x+'px';el.style.top=y+'px';placed.push([x,y])}
  }
}
function draw() {
  if (!initialized || !cw || !ch) return;
  if(spatial){
    repaint();
  }else{
  ox=clamp(ox,cw*.38-mapWidth*scale,cw*.62);
  oy=clamp(oy,ch*.38-mapHeight*scale,ch*.62);
  tiles.style.transform='translate3d('+ox+'px,'+oy+'px,0) scale('+(scale/18)+')';
  }
  if (numbers) numbers.hidden=!reliefOn||scale<14;
  position($('#selection'),cur);
  placeDistricts();
  walk36.render({forward,cw,ch,zoom,show:activePane==='layers'&&!reliefOn});
  if(gridPlan?.expanded){
    const show=activePane==='build'&&build.survey()&&!reliefOn;
    if(show&&!surveyLayer){surveyLayer=board();surveyLayer.id='earthMap';tiles.append(surveyLayer)}
    if(surveyLayer){
      surveyLayer.hidden=!show;
      if(show&&surveyLayer.revision!==gridPlan.model().version)Bloom.survey(gridPlan.model(),surveyLayer);
    }
  }
  paintGuide();
  build.render(terrace&&(activePane==='build'||gridPlan.model().issues.length>0&&!guiding()),activePane==='build',cur,outline,cw,ch);
  const from=$('#measureFrom');
  from.hidden=activePane!=='measure' || waiting || (origin[0]===cur[0] && origin[1]===cur[1]);
  if (!from.hidden) position(from,origin);
  pinEls.forEach((el,i)=>position(el,pins[i].p));
  $('#percent').value=Math.round(zoom*100)+'%';
  $('#minus').disabled=zoom<=1;
  $('#plus').disabled=zoom>=12;
}
function modelState(){
  return {width:cw,height:ch,images:mapImages,things,margin,
   survey:surveyLayer&&!surveyLayer.hidden?surveyLayer:null,
   relief:reliefOn?reliefCanvas:null,numbers:reliefOn&&scale>=17?numbers:null};
}
function viewFallback(err){
  console.warn('3D',err);
  switchView(false);
  if(/\/(3d|eye|yard)\b/.test(location.hash))history.replaceState(null,'',location.hash.replace('/3d','').replace(/\/(eye|yard)$/,''));
  $('#viewError').textContent='当前设备暂时无法显示 3D，已切回俯视图。';
  $('#viewError').hidden=false;
  setTimeout(()=>$('#viewError').hidden=true,6000);
}
function repaint(){
  if(!spatial||frameID||!loaded)return;
  frameID=requestAnimationFrame(()=>{
    frameID=0;
    if(spatial&&loaded&&!pier.open&&!$('#planner').hidden){
      try{viewer.render(modelState())}catch(err){viewFallback(err)}
    }
  });
}
function showAngles(){
  $('#north svg').style.transform='rotate('+viewer.yaw+'deg)';
  $('#pitch').value=Math.round(viewer.pitch);$('#angle').textContent=Math.round(viewer.pitch)+'°';
}
function rotate(yaw,pitch,anchor){
  if(!spatial)return;
  const pivot=anchor||viewer.focus;
  const prior=viewer.distance;
  viewer.turn(yaw,pitch);showAngles();
  if(guiding()&&!choosing&&source&&zoom===1){frameGuide();return}
  if(zoom>1){
    viewer.fit(cw,ch);
    zoom=clamp(viewer.home.distance/(orbitDrag?.distance||prior),1.01,12);
  }
  align(pivot);hideHover();draw();
}
function switchView(on,sync=false){
  const pivot=zoom===1?zones[0].slice(1,3):spatial?viewer.focus:inverse(mid());
  if(on){
    try{
      if(!viewer)viewer=new IslandView(sceneCanvas);
      if(viewer.gl?.isContextLost())throw Error('WebGL context lost');
      viewer.build(key,relief,cols,rows);
      showAngles();
    }catch(err){viewFallback(err);return}
  }
  spatial=on;orbitDrag=null;
  $('#maproom').classList.toggle('spatial',on);
  tiles.hidden=on;sceneCanvas.hidden=!on;$('#orbit').hidden=!on;
  toggle($('#perspective'),on);
  const next=on?'切回平面俯视':'切换 3D 透视';
  $('#perspective').title=next;$('#perspective').setAttribute('aria-label',next);
  $('#perspective b').textContent=on?'2D':'3D';
  $('#perspective span').textContent=on?'俯视':'透视';
  $('#saveMap span').textContent=on?'导出透视图':'导出布置图';
  $('#saveMap').title=on?'导出当前透视视角':'导出可见图层、摆设和标记';
  $('#saveMap').setAttribute('aria-label',on?'导出当前透视图 PNG':'导出全岛 PNG');
  $('.nav-plan').href=planURL();
  if(sync)history.replaceState(null,'',guideLink());
  if(guiding()&&source){refreshGuide();frameGuide();return}
  if(!cw||!ch)return;
  hideHover();align(pivot);draw();
}
$('#perspective').onclick=()=>switchView(!spatial,true);
$('#turnLeft').onclick=()=>rotate(viewer.yaw-30,viewer.pitch);
$('#turnRight').onclick=()=>rotate(viewer.yaw+30,viewer.pitch);
$('#north').onclick=()=>rotate(0,viewer.pitch);
$('#pitch').oninput=e=>rotate(viewer.yaw,+e.target.value);
$('#lens').onchange=e=>{
  const pivot=viewer.focus.slice();
  viewer.lens=e.target.value;
  if(guiding()&&source&&!choosing)frameGuide();
  else {align(pivot);hideHover();draw()}
};
sceneCanvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();if(spatial)viewFallback('context lost');viewer=null;
});
function resize() {
  if (!initialized || !stage.clientWidth || !stage.clientHeight) return;
  const center=spatial&&viewer.focus?viewer.focus:cw&&ch?inverse(mid()):zones[0].slice(1,3);
  cw=stage.clientWidth; ch=stage.clientHeight;
  if(guiding()&&source&&!choosing){frameGuide();return}
  align(center); draw();
}
function hideHover() { $('.hoverpoint').hidden=true; $('#cellOutline').hidden=true;readout(cur); }
function focusPoint(p,z) {zoom=z; align(p); hideHover(); draw();}
function jump(i) {
  if(terrace)build.stopTrial();
  const area=zones[i];
  zoneSelect.value=String(i);
  if(gridPlan?.expanded){
    const site=districtNames().find(([k])=>k===i)?.[1]||(gridPlan.autumn?'双瀑天门':'花市');
    $('#pierOpen span').textContent=site;
    $('#pierOpen').title=$('#pierOpen').ariaLabel=site+'平视';
    $('#districtTip').textContent=area[4];
    if([17,23,26].includes(i)){
      const guide=document.createElement('a');
      guide.href='#guide/flowers';guide.innerHTML=icon('book')+'查杂交花配方';
      $('#districtTip').append(' ',guide);
    }
    for(const el of all('#districtList button'))toggle(el,+el.dataset.district===i);
  }
  const scene=snow||gridPlan?-1:scenes.findIndex(a=>a[0]===i);
  $('#zoneInfo').innerHTML='<h3>'+icon('pin')+names[i]+'</h3><p>'+area[4]+'</p>'+
     (terrace?'<button id="insideBuild">'+icon('grid')+'检查这里的建造条件</button>':market?'<button data-market="'+MarketPlan.page(i)+'">'+icon('map')+'查看相关动线与局部</button>':snow||whale?'<button data-winter="'+key+'">'+icon('camera')+'查看渲染和格图</button>':scene>=0?'<button data-gallery="'+scene+'">'+icon('camera')+'查看地面视角</button>':'');
  if(terrace)$('#insideBuild').onclick=()=>switchPane('build',true);
  walk36.display(gridPlan,i);
  if(gridPlan?.stroll&&Stroll.get(i,gridPlan)){
    source=null;vertical=false;
    if(activePane==='layers')$('.panes').scrollTop=0;
  }
  manualCell=false;progress=0;choosing=false;
  if (i) cur=area.slice(1,3);
  suggestGuide();
  if(guiding()){
    cur=suggested();showSources();refreshGuide();describe();frameGuide();return;
  }
  if(gridPlan?.stroll&&Stroll.get(i,gridPlan)){
    const s=Stroll.get(i,gridPlan),pts=[s.a,s.p,s.b,...s.props.flatMap(([n,x,y])=>[[x,y],[x+Math.ceil(Stroll.catalog[n][0])-1,y+Math.ceil(Stroll.catalog[n][1])-1]])];
    if(s.plot){
     const [x,y,w,h]=s.plot;
     const reach=gridPlan.ridge&&spatial?4:0;
     fitStroll([[x-.5-reach,y-.5-reach],[x+w-.5+reach,y+h-.5+reach]],true);
    }else fitStroll(pts);
  }else focusPoint(area.slice(1,3),area[3]);
  describe();
}
function changeZoom(factor,screen=mid(),fixed=inverse(screen)) {
  zoom=clamp(zoom*factor,1,12);
  if(zoom===1&&guiding()){align(zones[0].slice(1,3));hideHover();draw();return}
  if(zoom===1) {if(zoneSelect.value!=='0') changeZone(0); else jump(0); return;}
  align(fixed,screen); hideHover(); draw();
}
$('#plus').onclick=()=>changeZoom(1.5);
$('#minus').onclick=()=>changeZoom(1/1.5);
$('#locateBase').onclick=()=>focusPoint(origin,Math.max(zoom,3.5));
function changeZone(i) {
  jump(i);
  if(terrace&&activePane==='build'&&i===(gridPlan.autumn?11:3))build.openGarden();
  history.replaceState(null,'',guideLink());
  if(guiding())$('.panes').scrollTop=0;
}
$('#fit').onclick=()=>guiding()?focusPoint(zones[0].slice(1,3),1):changeZone(0);
zoneSelect.onchange=()=>changeZone(+zoneSelect.value);
all('[data-whale-zone]').forEach(b=>b.onclick=()=>{
  if(!gridPlan)return;
  const index=Number(b.dataset.whaleZone);
  if(!choosing&&index===zoneId()&&buildLocator.same(cur,suggested())&&source?.auto){frameGuide();return}
  source=null;vertical=false;
  changeZone(index);
});
new ResizeObserver(resize).observe(stage);

function matchStep() {
  repaint();
  const checks=all('#layers input');
  all('[data-step]').forEach(b=>{
    const end=[0,0,1,3,5][+b.dataset.step];
    toggle(b,checks.every(box=>box.checked===(+box.value<=end || +box.value===6)));
  });
}
function setStep(n) {
  const end=[0,0,1,3,5][n];
  all('#layers input').forEach(box=>{
    box.checked=+box.value<=end || +box.value===6;
    mapImages[box.value].hidden=!box.checked;
  });
  matchStep();
}
function board(){
  const c=document.createElement('canvas');
  c.width=mapWidth*18; c.height=mapHeight*18;return c;
}
function drawGrid(){
  const c=board(),g=c.getContext('2d');
  for(let axis=0;axis<2;axis++){
    const count=axis?rows:cols;
    for(let i=0;i<=count;i++){
      const r=i*18+.5; g.beginPath();
      g.strokeStyle=i%5===0?'rgba(14,61,75,.42)':'rgba(34,76,80,.17)';
      g.lineWidth=i%5===0?1.65:1;
      if(axis){g.moveTo(0,r);g.lineTo(c.width,r)}else{g.moveTo(r,0);g.lineTo(r,c.height)}
      g.stroke();
      if(i%10===0&&i<count){
        const x=axis?1:r+2,y=axis?r+1:1;
        g.fillStyle='#f9fff1eb';g.fillRect(x,y,44,28);g.fillStyle='#10474b';
        g.textAlign='center';g.font='bold 21px sans-serif';g.fillText(i,x+22,y+22);
      }
    }
  }
  for(const [name,p] of [['A',A],['B',B]]){
    const x=(p[0]+margin)*18,y=(p[1]+margin)*18;
    g.fillStyle=name==='A'?'#b7422a':'#155563';
    g.beginPath();g.arc(x,y,23,0,Math.PI*2);g.fill();
    g.fillStyle='white';g.font='bold 26px sans-serif';g.fillText(name,x,y+9);
  }
  return c;
}
function makeRelief(){
  reliefCanvas=board();numbers=board();
  const g=reliefCanvas.getContext('2d'),d=numbers.getContext('2d');
  d.textAlign='center';d.textBaseline='middle';d.font='bold 12px sans-serif';
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    const t=relief[y*cols+x],u=(x+margin)*18,v=(y+margin)*18;
    g.fillStyle=heightColor[t];g.fillRect(u-9,v-9,18,18);
    if('12345678'.includes(t)){
      d.fillStyle=t>='3'?'#fffef3':'#163e3f';d.fillText(t,u,v+1);
    }
  }
  tiles.insertBefore(reliefCanvas,mapImages[6]);tiles.insertBefore(numbers,mapImages[6]);
  reliefCanvas.className='relief';
}
function setHeight(on){
  if(on&&spatial&&picked!==-1)pick(-1);
  reliefOn=on;
  if(on&&!reliefCanvas)makeRelief();
  if(reliefCanvas) reliefCanvas.hidden=!on;
  toggle($('#heightBtn'),on);$('#heightKey').hidden=!on;
  if(guiding()&&source&&!choosing){frameGuide();return}
  draw();
}
$('#heightBtn').onclick=()=>setHeight(!reliefOn);
function loadMap(id) {
  build.stopTrial();
  const token=++rendering;loaded=false;orbitDrag=null;
  key=id;terrace=!!islandPlans[key]?.expanded||key==='tafa'||key==='hexia';whale=key==='whale';market=key==='market';gridPlan=islandPlans[key];snow=key!=='gate'&&!gridPlan;
  interval=market||terrace?6:5;
  all('[data-interval]').forEach(el=>el.textContent=interval);
  all('[data-whale-zone]').forEach((el,i)=>el.textContent=(gridPlan?.autumn?['天门','照秋池','枫桥','广场']:market||terrace?['晒谷场','灶台','田口','自宅']:['入口 A','中机位','隔板','鲸眼'])[i]);
  zones=plans[key].zones;
  [cols,rows,margin,mapWidth,mapHeight]=gridPlan?[gridPlan.width,gridPlan.height,.5,gridPlan.width,gridPlan.height]:snow?[169,140,.5,169,140]:[144,128,8,160,144];
  relief=gridPlan?gridPlan.model().raw:islandRelief[key].split(',').map(s=>s[0].repeat(+s.slice(1))).join('');
  if(relief.length!==cols*rows)throw Error('地形尺寸与底图不符');
  A=gridPlan?gridPlan.A:snow?zones[1].slice(1,3):[20,105];B=gridPlan?gridPlan.B:snow?[89,77]:[75,80];
  coordsReset();clearGuide();
  names=zones.map(([s],i)=>gridPlan?.stroll&&Stroll.get(i,gridPlan)?Stroll.label(Stroll.get(i,gridPlan)):(i?two(i)+'　':'')+s);
  zoneSelect.replaceChildren();
  names.forEach((s,i)=>zoneSelect.add(new Option(s,i)));
  locationKey='goostar.island.notes.v1'+(key==='gate'?'':'.'+Stroll.saveKey(key))+(gridPlan?.court?'.court':'');
  storeKey='goostar.island.objects.v1'+(key==='gate'?'':'.'+Stroll.saveKey(key))+(gridPlan?.court?'.court':'');
  pins=[];things=[];undos=[];writable=true;$('#note').value='';$('#pinStatus').textContent='';
  readThings();
  if(terrace){
    gridPlan.setProps(things);
    if(writable)gridPlan.adaptLegacyFarm();
  }
  contacts.clear();tap=null;stage.classList.remove('dragging');
  $('#autumnBook').hidden=!gridPlan?.autumn;
  $('#hillBudget').hidden=!gridPlan?.hillside;
  $('#hillTools').hidden=!gridPlan?.hillside||!!gridPlan?.stroll;
  walk36.display(gridPlan,0);
  $('#hillWalk span').textContent=gridPlan?.autumn?'九条步行路线 · 从车站出发':gridPlan?.river?'七段游线 · 从泉头到河口':gridPlan?.valley?'平视入谷 · 走三格看瀑布':gridPlan?.forest?'林间漫游 · 六处平视与对照':'沿街走 · 六处平视与对照';
  $('#hillBudget').textContent=gridPlan?.autumn?'试算全部 256 种区界':gridPlan?.forest?'检查全部 256 种区界':'分区线偏移试算 · 预设田位';
  $('#hillHeading').textContent=gridPlan?.autumn?'双瀑天门 · 照秋行':gridPlan?.ridge?'花市后街 · 沐雪长街 36 景':gridPlan?.stroll?'花市后街 · 沐雪季 36 景':gridPlan?.river?'开扇谷 · 水脉花街':gridPlan?.valley?'开扇谷 · 西北渔湖':gridPlan?.forest?'森林里的立体花市':'半山花埠 · 预设对照';
  $('#nearLoads p').textContent=gridPlan?.forest?'四棵田边树按树干落区，每棵计 300 点。和轮作田同区的树已计入上面的田区明细。':'四棵田边树按塔法花树估算，每棵 300 点。树干在田南的两块区域，各计两棵。下方含同区其他物品。';
  $('#hillStart').href='#plan/'+key+(gridPlan?.autumn?'/1/start':gridPlan?.valley?'/15/start':'/5/start');
  $('#hillStart').textContent=gridPlan?.autumn?'从车站找天门':gridPlan?.valley?'从坡顶找起点':'从 A 找正阶';
  $('#hillDelta').textContent=gridPlan?.river?'地形施工对照':gridPlan?.valley?'施工图与负荷':'看挖填图';
  $('#terraTools').hidden=$('[data-tab="build"]').hidden=!terrace;
  $('#planner').classList.toggle('terra',terrace);
  $('#oldInfo').hidden=terrace;
  $('#oldInfo').innerHTML=(market?'原版为自绘地形，门前起点仅适用于此图。':snow?'此图采用禾夏底图，耕种土路仅表示铺装。':whale?'自绘底图。双股水源建议试两座短桥。':'自绘底图。枫桥水市与西岸约有 7 格水，施工前请复核桥跨。')+' <a href="#plan/tafa">打开塔法施工版 ›</a>';
  $('#pierOpen span').textContent=terrace?'花市':'候船亭';
  $('#pierOpen').title=terrace?'沿花街左右移动':'在候船亭左右移动，预览鲸鱼眨眼';
  $('#pierOpen').setAttribute('aria-label',terrace?'花市平视':'候船亭平视');
  $('#propScope').textContent=terrace?'普通摆设检查中心格。建筑、桥、坡和地形请在「施工」里操作。':'图标表示摆放中心，可自由叠加在原图上。游戏内请核对实物尺寸与地形限制。';
  $('#props button:last-child').hidden=terrace;
  $('[data-base="1"]').textContent=terrace?'B 车站':'B 广场';
  setupDistricts();
  if(terrace)build.init(gridPlan);
  $('#marketTools').hidden=$('#marketGuide').hidden=!market;
  $('#gateGuide').hidden=snow||!!gridPlan;$('#whaleGuide').hidden=!whale;$('#whaleSteps').hidden=!gridPlan;$('#pierOpen').hidden=!gridPlan;$('#winterGuide').hidden=!snow;
  $('[data-base="0"]').textContent=terrace?'A 平台':snow?'A 主景':'A 天门';
  $('[data-step="2"]').textContent=snow?'道路铺装':'道路桥梯';
  $('#measureHint').textContent=terrace?'A 在平台南沿外第一格，向东、向北为正。B 在车站栈桥上岸处。':snow?'格坐标与图纸一致。向右为东，向下为南，左上角是 (0, 0)。':'坐标相对 A，向东、向北为正。B 在 A 以东 55 格、以北 25 格。';
  $('#elevationHint').textContent=gridPlan?.autumn?'塔法车站上岸处为 B。双瀑各有两级落差。先试开水口和石阶，确认能走通，再补树和花。':gridPlan?.river?'沿西溪、东泉看高差，南街看台分上下两层。施工图对照塔法原貌。':gridPlan?.ridge?'从 0 层潮岸到 3 层花圃，沿浅色步道经石阶和木坡巡游。可切换连街视角查看台地衔接。':gridPlan?.valley?'开扇谷从 2 层外街下到 1 层池岸，北侧泉台 3 层。施工模式对照塔法原貌，图册的挖填对照林间花市。':gridPlan?.forest?'低岸 0 层、平街 1 层、切花台 2 层、花院 3 层。施工对照塔法原貌，林间漫游对照半山花埠。':gridPlan?.hillside?'0 层东池，1 层日常环线，2 层切花台，3 层花院与育种圃。施工对照以塔法初始图为基准，沿街走可对照百花溪。':gridPlan?.expanded?'塔法改造图。南滩 0 层，街区 1 层，北台 2 层，林丘 3 层。水位按所在层显示，施工页可查改造前后。':terrace?'社区初始地形模板，广场为 1 层，最高按 8 层显示。水面层数不是水深。切角按整格示意，施工时避让。':market?'花市后街的日常街区在 0 层，北坡最高 3 层。水位仅供模型示意。':whale?'鲸湖规划为 144 × 128 格，陆地分 0 至 4 层。水面和瀑布未标高。':snow?'直接读取禾夏图纸的地形层。平地为 0 层，友邻中心平台为 1 层。水面层数不代表水深。':'按原始地形底图色阶识别，友邻广场为 0 层。水面和瀑布未标高。';
  $('#elevationHint').textContent+=' 建筑和桥梁下显示原地形，高度以规划层为单位。';
  const chips=brief=>Object.keys(heightColor).filter(t=>relief.includes(t)&&(!brief||!['X','B'].includes(t)))
    .map(t=>'<span style="--sw:'+heightColor[t]+'">'+(isNaN(+t)?levelTitle[t]:t+' 层')+'</span>').join('');
  $('#heightKey').innerHTML=chips(true);$('#reliefLegend').innerHTML=chips(false);
  $('#blueprint').hidden=!snow;
  if(snow){$('#blueprint').href='snow/plans/'+key+'.json';$('#blueprint').download=plans[key].title+'.json'}
  initialized=true;
  tiles.replaceChildren();surveyLayer=reliefCanvas=numbers=null;
  tiles.style.width=mapWidth*18+'px'; tiles.style.height=mapHeight*18+'px';
  $('#layers').replaceChildren();
  $('#loading').hidden=false;$('#loading').textContent='正在加载地图…';
  let count=0,failed=false;
  const done=()=>{if(token===rendering&&++count===layers.length&&!failed){
    loaded=true;$('#loading').hidden=true;repaint();
  }};
  mapImages=layers.map(([name,color],i)=>{
    const isGrid=snow&&i===6;
    const img=gridPlan?gridPlan.layer(i,board()):isGrid?drawGrid():new Image();
    if(gridPlan||isGrid)done();
    else{
      img.alt='';img.draggable=false;img.onload=done;
      img.onerror=()=>{if(token!==rendering)return;failed=true;$('#loading').textContent='图层加载失败，请刷新重试';};
      img.src=asset(snow?'assets/maps/'+key+'/'+i+'.webp':'assets/island/layer-'+i+'.webp');
    }
    tiles.append(img);
    if(i){
      const label=document.createElement('label');
      label.style.setProperty('--sw',color);
      label.textContent=gridPlan?.stroll&&i===5?'庭院摆件与灯椅':terrace&&i===5?'街灯与花丛':gridPlan&&i===5?'灯椅与机位视线':snow&&i===1?'道路铺装':name;
      const input=document.createElement('input');
      input.type='checkbox';input.value=i;input.checked=true;
      input.onchange=()=>{img.hidden=!input.checked;matchStep();};
      label.append(input);$('#layers').append(label);
    }
    return img;
  });
  loadNotes();displayThings();resize();switchPane('layers');chooseBase(0);setStep(4);setHeight(false);
}
function coordsReset(){
  cur=A.slice();origin=A.slice();ref=0;waiting=false;cw=ch=0;zoom=1;
  $('.hoverpoint').hidden=true;$('#cellOutline').hidden=true;
}
all('[data-step]').forEach(b=>b.onclick=()=>setStep(+b.dataset.step));
$('#reset').onclick=()=>{
  if(viewer){viewer.lens=$('#lens').value='normal';viewer.turn(22,39);if(spatial)showAngles()}
  source=null;cur=A.slice(); setHeight(false);setStep(4); switchPane('layers'); chooseBase(0); changeZone(0);
};

// Pointer events support dragging, a tap to select and two-finger zoom.
const contacts=new Map();
let tap=null,panZ=0;
function local(e) {
  const r=stage.getBoundingClientRect();
  return [e.clientX-r.left,e.clientY-r.top];
}
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function gesture() {
  const [a,b]=contacts.values();
  return b ? [[(a[0]+b[0])/2,(a[1]+b[1])/2],Math.max(distance(a,b),1)] : [a,1];
}
stage.addEventListener('wheel',e=>{
  e.preventDefault();
  changeZoom(Math.exp(-e.deltaY*(e.deltaMode===1 ? .037 : .0017)),local(e));
},{passive:false});
stage.oncontextmenu=e=>{if(spatial)e.preventDefault()};
stage.onpointerdown=e=>{
  if(spatial&&e.button===2&&!contacts.size){
    stage.setPointerCapture(e.pointerId);hideHover();stage.classList.add('dragging');
    orbitDrag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:viewer.yaw,pitch:viewer.pitch,distance:viewer.distance,pivot:viewer.focus};return;
  }
  if(e.button!==0 || contacts.size>=2) return;
  stage.setPointerCapture(e.pointerId);
  stage.focus({preventScroll:true}); hideHover();
  const p=local(e);
  contacts.set(e.pointerId,p);
  tap=contacts.size===1?p:null;
  if(spatial)panZ=inverse(p)[2];
};
stage.onpointermove=e=>{
  if(orbitDrag?.id===e.pointerId){
    rotate(orbitDrag.yaw+(e.clientX-orbitDrag.x)*.38,orbitDrag.pitch+(e.clientY-orbitDrag.y)*.24,orbitDrag.pivot);return;
  }
  const p=local(e);
  if(!contacts.has(e.pointerId)) {
    if(contacts.size || e.pointerType==='touch') return;
    const q=inverse(p).slice(0,2).map(Math.round);
    if(!valid(q)){ hideHover(); return; }
    readout(q);
    if(spatial){
      const polygon=outline({x:q[0],y:q[1],w:1,h:1});
      if(polygon.some(([x])=>!Number.isFinite(x))){hideHover();return}
      $('#cellOutline polygon').setAttribute('points',polygon.map(a=>a.join(',')).join(' '));
      $('#cellOutline').hidden=false;
    }else{
      const hover=$('.hoverpoint');hover.hidden=false;
      hover.style.width=hover.style.height=Math.max(8,scale)+'px';
      position(hover,q);
    }
    return;
  }
  if(tap && distance(tap,p)<5) return;
  tap=null;
  stage.classList.add('dragging');
  const [oldCenter,oldDist]=gesture();
  contacts.set(e.pointerId,p);
  const [newCenter,newDist]=gesture();
  if(contacts.size===2) {
    changeZoom(newDist/oldDist,newCenter,inverse(oldCenter));
  } else {
    if(spatial){viewer.pan(oldCenter,newCenter,panZ);scale=viewer.focal/viewer.distance}
    else{ox+=newCenter[0]-oldCenter[0];oy+=newCenter[1]-oldCenter[1]}
    draw();
  }
};
function release(e) {
  if(orbitDrag?.id===e.pointerId){orbitDrag=null;stage.classList.remove('dragging');return;}
  if(!contacts.has(e.pointerId)) return;
  const p=local(e);
  if(tap && e.type==='pointerup' && distance(p,tap)<5) {
    const cell=inverse(p).slice(0,2).map(Math.round);
    selectPoint(cell); put(cell);
  }
  contacts.delete(e.pointerId);
  if(spatial&&contacts.size===1)panZ=inverse(gesture()[0])[2];
  tap=null;
  if(!contacts.size) stage.classList.remove('dragging');
}
stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=release;
stage.onpointerleave=hideHover;
stage.onkeydown=e=>{
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(d) {
    e.preventDefault();
    const p=cur.map((v,i)=>v+d[i]*(e.shiftKey?5:1));
    if(!valid(p)) return;
    selectPoint(p);
    const [x,y]=forward(p);
    if(x<24||y<64||x>cw-50||y>ch-52) focusPoint(p,zoom);
  } else if(e.key==='Escape'&&guiding()&&choosing)$('#cancelBase').click();
  else if(e.key==='Enter') put(cur);
  else if(e.key==='Escape'&&activePane==='build'&&terrace&&build.cancelTrial())e.preventDefault();
  else if(e.key==='Escape')pick(-1);
  else if(e.key==='+'||e.key==='=') changeZoom(1.5);
  else if(e.key==='-') changeZoom(1/1.5);
};

// User additions are independent of the reference layers. Keep all object centers on the same grid.
const treeArt = (leaf,light) =>
  '<path d="M13 9 Q19 -1 28 7 Q38 6 37 17 Q44 26 33 32 Q30 39 22 37 Q11 42 7 30 Q-1 23 5 16 Q4 10 13 9" fill="'+leaf+'"/>'+
  '<path fill="'+light+'" stroke="none" d="M6 21 Q6 12 14 12 Q18 4 26 10 L30 13 Q20 12 19 22 Q13 18 6 21"/>'+
  '<circle fill="#645439" cx="21" cy="21" r="2.6" stroke="#fff8cd"/>';
function propUrl(body) {
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 42 42" stroke="#455d41" stroke-width="1.2" stroke-linejoin="round">'+body+'</svg>');
}
const objects=[
 ['红枫',6,treeArt('#e65735','#ff9d57')],
 ['金叶',4,treeArt('#f1b632','#ffe688')],
 ['粉樱',5,treeArt('#f4a6b6','#ffd4cb')],
 ['青松',4,'<path fill="#337357" d="m21 2 8 8 9 5-2 14-7 9-15 1L4 28 3 15 12 8Z"/><path fill="#73a35f" d="m21 7 12 18-12 6-12-6Z"/><circle fill="#345740" cx="21" cy="21" r="3"/>'],
 ['花丛',2,'<circle fill="#80a84d" cx="21" cy="21" r="18"/>'+[[14,14],[28,19],[17,29]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="7" fill="#fffbe9"/><circle cx="'+x+'" cy="'+y+'" r="3" fill="#ffab48" stroke="none"/>').join('')],
 ['灯笼',1.8,'<path d="M21 2 40 21 21 40 2 21Z" fill="#985733"/><path d="M21 8 34 21 21 34 8 21Z" fill="#ffc455"/><circle fill="#fff7ae" stroke="none" cx="21" cy="21" r="6"/>'],
 ['长椅',3.5,'<rect x="3" y="12" width="36" height="18" rx="3" fill="#aa6945"/><path d="M5 18h32M5 24h32" stroke="#f3d891" stroke-width="3"/>'],
 ['小屋',8,'<rect x="2" y="4" rx="2" width="38" height="31" fill="#ffefcd"/><rect x="4" y="5" width="34" height="27" fill="#408577"/><path fill="none" d="M4 18h34M4 5l10 13-10 14m34-27L28 18l10 14"/><path d="m17 35 4 6 4-6" fill="#bc5532"/>']
].map(([name,size,art])=>({name,size,src:propUrl(art)}));
let picked=-1, things=[], undos=[], writable=true;
let storeKey;
const historyText = () => writable?'':'当前仅在本次浏览有效。';
function pick(n) {
  if(n!==-1&&spatial&&reliefOn)setHeight(false);
  picked=n;
  all('#props button').forEach((b,i)=>toggle(b,n===i));
  toggle($('#eraser'),n===-2);
  stage.classList.toggle('placing',activePane==='place' && n!==-1);
  $('#propHelp').textContent=n===-1?'选一种摆设，再点地图放置。再点同一图标可结束摆放。新增摆设保存在当前浏览器。':
    n===-2?'点击新增的摆设中心即可移除。原始方案请在「图层」里切换。':
    '正在摆放「'+objects[n].name+'」'+(terrace?'，每件估算 '+gridPlan.propLoad(n)+' 点':'')+'。点地图可连续放置，再点一次图标结束。';
}
objects.forEach(({name,src},i)=>{
  const b=document.createElement('button'), im=new Image();
  im.src=src; im.alt='';
  b.append(im,name);
  b.onclick=()=>pick(picked===i?-1:i);
  $('#props').append(b);
});
function displayThings(note='') {
  if(terrace){if(gridPlan.setProps(things))build.propsChanged();build.refresh()}
  repaint();
  all('#tiles .addition').forEach(x=>x.remove());
  const batch=document.createDocumentFragment();
  for(const {p,k} of things) {
    const im=new Image(), obj=objects[k];
    im.src=obj.src; im.className='addition'; im.alt='';
    im.style.width=im.style.height=obj.size*18+'px';
    im.style.left=(p[0]+margin)*18+'px';
    im.style.top=(p[1]+margin)*18+'px';
    batch.append(im);
  }
  tiles.append(batch);
  $('#undo').disabled=!undos.length;
  $('#propStatus').textContent=note+' 已添加 '+things.length+' 件。'+historyText();
}
function readThings() {
  try {
    const list=JSON.parse(localStorage.getItem(storeKey)||'[]');
    if(Array.isArray(list)) things=list.filter(v=>v && valid(v.p) && Number.isInteger(v.k) && objects[v.k]);
  } catch { writable=false; }
}
function saveThings(message) {
  try {localStorage.setItem(storeKey,JSON.stringify(things));writable=true;}
  catch {writable=false;}
  displayThings(message);
}
function put(p) {
  if(!valid(p) || activePane!=='place' || picked===-1) return;
  const old=things.findIndex(t=>distance(t.p,p)===0);
  let list=things.slice(), msg='';
  if(picked===-2) {
    let idx=old, best=Infinity;
    if(idx===-1) things.forEach((t,i)=>{
      const d=distance(t.p,p);
      if(d<=Math.max(1,objects[t.k].size/2) && d<best) {best=d;idx=i;}
    });
    if(idx===-1) return displayThings('此处没有新增的摆设。');
    msg='已移除'+objects[list[idx].k].name+'。'; list.splice(idx,1);
  } else {
    if(old!==-1 && things[old].k===picked) return;
    if(terrace){const reason=gridPlan.extra(p,picked);if(reason)return displayThings(reason)}
    if(old!==-1) list.splice(old,1);
    list.push({p:p.slice(),k:picked});
    msg=objects[picked].name+' '+coord(p)+'。';
  }
  undos.push(things);
  if(undos.length>60) undos.shift();
  things=list; saveThings(msg);
  if(terrace){
    const total=gridPlan.area(...p)?.total||0;
    $('#propStatus').textContent=msg+' 本区估算 '+total+' / 10000。'+historyText();
  }
}
$('#eraser').onclick=()=>pick(picked===-2?-1:-2);
$('#undo').onclick=()=>{if(undos.length){things=undos.pop(); saveThings('已撤销。');}};

async function exportScene(){
  const id=rendering;
  await Promise.all(mapImages.filter(el=>el.decode).map(el=>el.decode()));
  if(!spatial||id!==rendering)return;
  const state=modelState();viewer.render(state,true);
  const c=document.createElement('canvas');c.width=sceneCanvas.width;c.height=sceneCanvas.height;
  const g=c.getContext('2d');g.drawImage(sceneCanvas,0,0);repaint();
  g.scale(c.width/cw,c.height/ch);g.font='bold 13px sans-serif';g.textBaseline='middle';
  for(const pin of pins){
    const [x,y]=forward(pin.p),w=Math.min(200,g.measureText(pin.name).width+18);
    if(!Number.isFinite(x))continue;
    g.fillStyle='#fff9e7';g.fillRect(x-w/2,y-30,w,23);g.fillStyle='#194b44';g.textAlign='center';g.fillText(pin.name,x,y-18,w-10);
    g.beginPath();g.arc(x,y,4,0,Math.PI*2);g.fill();
  }
  if(guiding()&&!choosing)g.drawImage(gridGuide,0,0,cw,ch);
  const name=plans[key].title+(guiding()&&!choosing?'-找起点':'')+'-3D 透视图.png';
  const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob)throw Error();
  const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=name;
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
// Snapshots use the native 18 px per cell and include the whole island, even when zoomed.
$('#saveMap').onclick=async()=>{
  const button=$('#saveMap');
  button.disabled=true;
  try {
    if(spatial){await exportScene();return;}
    const height=mapHeight*18,width=mapWidth*18,title=plans[key].title,offset=margin;
    const line=guiding()&&!choosing?{base:source.p,goal:cur,legs:guideLegs,parts:sections,step:progress,interval,
      hint:source.name+'  →  '+$('#destination').textContent+'     '+guideText+'    ·    起算格不计数，每 '+interval+' 格一个记号，转向后重数。'}:null;
    const visible=Array.from(tiles.children).filter(el=>!el.hidden&&!el.classList.contains('addition'));
    const extras=all('#tiles .addition'),markers=pins.map(t=>({...t,coords:coord(t.p),h:terrainAt(t.p).label}));
    await Promise.all([...visible,...extras].filter(im=>im.decode).map(im=>im.decode()));
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=height+(line?84:0)+(markers.length?Math.ceil(markers.length/3)*62+54:0);
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#a8dade';ctx.fillRect(0,0,width,height);
    for(const im of visible){ctx.globalAlpha=im.classList.contains('relief') ? .89 : 1;ctx.drawImage(im,0,0)}
    ctx.globalAlpha=1;
    for(const im of extras){
      const size=parseFloat(im.style.width);
      ctx.drawImage(im,parseFloat(im.style.left)-size/2,parseFloat(im.style.top)-size/2,size,size);
    }
    if(gridPlan?.stroll&&activePane==='layers'&&!reliefOn&&walk36.pinsVisible){
      ctx.save();ctx.font='bold 23px sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';
      for(const s of (Stroll.list(gridPlan))){
        const [x,y]=s.p.map(i=>(i+.5)*18);
        ctx.fillStyle=Stroll.chapter(s)[4];ctx.strokeStyle='#fff9ed';ctx.lineWidth=3;
        ctx.beginPath();ctx.arc(x,y,20,0,2*Math.PI);ctx.fill();ctx.stroke();
        ctx.fillStyle='#fff9ed';ctx.fillText(Stroll.num(s.i),x,y);
      }
      ctx.restore();
    }else if(!gridPlan?.stroll&&gridPlan?.expanded&&activePane==='layers'&&!reliefOn&&$('#districtSwitch').getAttribute('aria-pressed')==='true'){
      ctx.save();ctx.font='bold 32px sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';
      for(const [i,label] of districtNames()){
        const [,x,y]=zones[i],cx=(x+.5)*18,cy=(y+.5)*18;
        ctx.fillStyle='#184f46';ctx.beginPath();ctx.roundRect(cx-83,cy-28,166,56,21);ctx.fill();
        ctx.fillStyle='#fffbea';ctx.fillText(label,cx,cy);
      }
      ctx.restore();
    }
    ctx.fillStyle='#fffdf1';ctx.fillRect(0,height,width,canvas.height-height);
    ctx.textBaseline='middle';ctx.font='bold 26px sans-serif';
    markers.forEach(({p,name,coords,h},i)=>{
      const x=(p[0]+offset)*18, y=(p[1]+offset)*18;
      ctx.fillStyle='#ffdc6b';ctx.strokeStyle='#70471b';ctx.lineWidth=3;
      ctx.beginPath();ctx.arc(x,y,23,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.fillStyle='#3f361d';ctx.textAlign='center';ctx.fillText(i+1,x,y,40);
      ctx.fillStyle='#164f50';ctx.textAlign='left';
      ctx.fillText((i+1)+'   '+name+'  '+coords+'  '+h,62+(width/3)*(i%3),height+56+62*Math.floor(i/3),width/3-86);
    });
    if(line){
      ctx.save();ctx.scale(2,2);
      const locate=p=>p.map(v=>(v+offset)*9);
      buildLocator.paint(ctx,locate,line.base,line.goal,line.legs,line.parts,line.step,9,false,line.interval);
      ctx.restore();ctx.fillStyle='#165951';ctx.textAlign='left';
      ctx.fillText(line.hint,52,canvas.height-43,width-104);
    }
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    if(!blob) throw Error();
    const link=document.createElement('a');
    link.href=URL.createObjectURL(blob); link.download=title+(line?'-找起点':'-我的全岛布置图')+'.png';
    document.body.append(link); link.click(); link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  } catch {
    $('#readout').textContent='导出未完成，请检查图层加载后重试';
  } finally {button.disabled=false;}
};

function loadNotes() {
  try {
    const list=JSON.parse(localStorage.getItem(locationKey)||'[]');
    if(Array.isArray(list)) pins=list.filter(n=>n && valid(n.p) && typeof n.name==='string');
  } catch { $('#pinStatus').textContent='无法读取本地存储，标记可在本次浏览中使用。'; }
  renderPins();
}
function persist(message) {
  try {localStorage.setItem(locationKey,JSON.stringify(pins));}
  catch { message='当前无法写入本地存储，标记只在本次浏览有效。'; }
  $('#pinStatus').textContent=message;
  renderPins();
}
function renderPins() {
  pinEls.forEach(el=>el.remove());
  const list=$('#pins');
  list.replaceChildren();
  pinEls=pins.map((item,i)=>{
    const pin=document.createElement('div');
    pin.className='map-pin'; pin.textContent=i+1;
    stage.append(pin);
    const row=document.createElement('div'), pan=document.createElement('button');
    const coords=document.createElement('small');
    pan.textContent=(i+1)+'　'+item.name;
    coords.textContent=pointText(item.p)+' · '+terrainAt(item.p).label;
    pan.append(coords);
    pan.onclick=()=>{
      selectPoint(item.p); focusPoint(cur,Math.max(zoom,4));
    };
    const remove=document.createElement('button');
    remove.textContent='删除';
    remove.setAttribute('aria-label','删除标记 '+item.name);
    remove.onclick=()=>{pins.splice(i,1);persist('已移除标记。');};
    row.append(pan,remove); list.append(row);
    return pin;
  });
  draw();
}
$('#noteForm').onsubmit=e=>{
  e.preventDefault();
  const name=$('#note').value.trim();
  if(!name) {$('#note').focus();return;}
  const old=pins.find(pin=>pin.p[0]===cur[0]&&pin.p[1]===cur[1]);
  if(old) old.name=name;
  else pins.push({name,p:cur.slice()});
  $('#note').value='';
  persist(old?'已更新此处的标记。':'已保存在当前浏览器。');
};

const gallery=$('#gallery');
let selected=0, model=false;
const artClass=i=>'art art-'+Math.floor(i/3)+' row-'+i%3;
scenes.forEach(([,name],i)=>{
  const b=document.createElement('button');
  b.innerHTML='<span class="'+artClass(i)+'"></span><small>'+two(i+1)+'</small>';
  b.setAttribute('aria-label',name); b.title=name;
  b.onclick=()=>showScene(i); $('#film').append(b);
});
function showScene(i) {
  selected=(i+scenes.length)%scenes.length;
  const [id,title,file]=scenes[selected];
  const scenic=$('#scenic');
  toggle($('#model'),model); toggle($('#concept'),!model);
  scenic.className=model?'art model':artClass(selected);
  scenic.style.backgroundImage=model?'url("'+asset('assets/scenes/'+file+'.webp')+'")':'';
  scenic.setAttribute('aria-label',title+(model?'，全岛模型地面视角':'，地面氛围参考'));
  $('#viewName').textContent=two(selected+1)+' / 09　'+title;
  $('#caption').textContent=gateZones[id][4];
  $('#goTo').href='#plan/'+id;
  all('#film button').forEach((b,n)=>toggle(b,n===selected));
  if(!gallery.open) gallery.showModal();
  const film=$('#film'), target=film.children[selected];
  film.scrollLeft=target.offsetLeft-film.offsetLeft-(film.clientWidth-target.clientWidth)/2;
}
$('#concept').onclick=()=>{model=false; showScene(selected);};
$('#model').onclick=()=>{model=true; showScene(selected);};
$('#prev').onclick=()=>showScene(selected-1);
$('#next').onclick=()=>showScene(selected+1);
gallery.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight') {
    e.preventDefault(); showScene(selected+(e.key==='ArrowLeft'?-1:1));
  }
};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-gallery]');
  if(b) showScene(+b.dataset.gallery);
});
$('#legendOpen').onclick=()=>$('#legend').showModal();
all('dialog').forEach(dialog=>{
  const close=()=>dialog.id==='pier'?pier.close():dialog.close();
  dialog.querySelector('.dismiss').onclick=close;
  dialog.onclick=e=>{
    if(e.target!==dialog) return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom) close();
  };
});

function fitStroll(pts,whole=false){
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
  if(spatial&&whole){
    const corners=[[x,y],[x+w,y],[x,y+h],[x+w,y+h]];
    zoom=viewer.frame(corners.flatMap(([a,b])=>[[a,b,viewer.land.at(a,b)],[a,b,viewer.land.at(a,b)+3.3]]),Math.max(220,cw-62),Math.max(168,ch-138),56);
    scale=viewer.focal/viewer.distance;hideHover();draw();
  }else if(spatial){
    zoom=viewer.frame([[x-3,y-3],[x+w+3,y-3],[x-3,y+h+3],[x+w+3,y+h+3]],Math.max(cw-92,200),Math.max(ch-165,130),39);
    scale=viewer.focal/viewer.distance;hideHover();draw();
  }else focusPoint([x+w/2,y+h/2],clamp(Math.min((cw-48)/(w+(whole?1:7)),(ch-108)/(h+(whole?1:6)),whole?56:46)/fitScale(),1,12));
}
const walk36=createStrollPanel({
  go(s,eye=false){
    const next=Stroll.zone(s);
    if(pier.open){
      jump(next);pier.changeScene(s,Stroll.label(s),guideLink()+(pier.yard?'/yard':'/eye'));return;
    }
    if(reliefOn)setHeight(false);
    if(activePane!=='layers')switchPane('layers');
    changeZone(next);
    if(eye)openPier(eye==='yard');
  },
  exit(){pier.close();switchPane('layers');changeZone(zoneId())},
  start(){jump(zoneId());switchPane('start',true)},
  changed(){build.propsChanged()},
  all(){if(reliefOn)setHeight(false);changeZone(0);$('.panes').scrollTop=0},
  spatial:()=>spatial,visible:()=>!!mapImages?.[5]&&!mapImages[5].hidden,
  level:o=>spatial?viewer.land.at(o.x,o.y):0,
  street([x,y,w,h]){if(!spatial)switchView(true,true);fitStroll([[x-w/2,y-h/2],[x+w/2,y+h/2]],true)},
  draw,frame:fitStroll,focus(p){selectPoint(p);focusPoint(p,clamp(43/fitScale(),3,12))}
});
const pier=createPierCamera(sceneCanvas,({width,height,eye,removeScreen,showExtras,...camera},output)=>{
  const view=gridPlan?.expanded?districtViews()[zoneId()||(gridPlan.autumn?1:5)]:null;
  viewer.render({...modelState(),width,height,eye,removeScreen,survey:null,gaze:view?.[1],slope:gridPlan?.river||gridPlan?.autumn?view?.[2]||0:0,...(gridPlan?.autumn?{tan:.705,base:$('#arcPreview').checked?eye:null}:{}),...camera,things:showExtras?things:[],relief:null,numbers:null},output);
},error=>{
  sceneCanvas.hidden=!spatial;
  if(error)viewFallback(error);else repaint();
});
function openPier(whole=false){
  if(!gridPlan||pier.open)return;
  try{
    if(!viewer)viewer=new IslandView(sceneCanvas);
    if(viewer.gl?.isContextLost())throw Error('WebGL context lost');
    viewer.build(key,relief,cols,rows);
    $('#pierTitle').lastChild.textContent=terrace?'花市平视':'候船亭平视';
    $('#pierFrame').setAttribute('aria-label',terrace?'花市街口平视，左右拖动可移动机位':'候船亭三维透视预览，左右拖动可移动机位');
    $('#pierReveal').hidden=terrace;
    $('#fallCurve').hidden=!gridPlan?.autumn;
    $('.pier-foot p').innerHTML=terrace?'左右拖动，从育花畦看三间花摊。':'左右拖动画面<span>或按 ← →</span>，看同一棵树换花箱。';
    if(gridPlan?.stroll){
      const s=walk36.shot||(Stroll.list(gridPlan))[0];
      if(!walk36.shot)changeZone(Stroll.zone(s));
      pier.openAt(0,things.length>0,s.p,Stroll.label(s),s,whole===true||location.hash.endsWith('/yard'));return;
    }
    if(gridPlan?.expanded){
      const i=districtViews()[zoneId()]?zoneId():gridPlan.autumn?1:5,site=districtNames().find(([k])=>k===i)[1];
      $('#pierTitle').lastChild.textContent=site+'平视';
      $('#pierFrame').setAttribute('aria-label',site+'平视，左右拖动可移动机位');
      $('.pier-foot p').textContent=gridPlan.autumn?'可左右移动机位。弧面用于估计远景遮挡，弯曲程度以游戏为准。':'左右拖动，沿'+site+'移动。关闭后点选其他分区可更换机位。';
      const throughGate=gridPlan.autumn&&i===1;
      if(throughGate){
        $('#pierFrame').setAttribute('aria-label','沿石道前进或后退，穿过双瀑天门');
        $('.pier-foot p').textContent='沿石路向北走 22 格到池前。弧度为示意，可关闭对照远景遮挡。';
      }
      pier.openAt(throughGate?-4:0,things.length>0,districtViews()[i][0],plans[key].title+' · '+site,null,false,throughGate);return;
    }
    if(terrace){pier.openAt(0,things.length>0,gridPlan.model().camera,plans[key].title);return}
    pier.openAt(zoneId()===(market?25:8)?4:-4,things.length>0,gridPlan.references[0].p,plans[key].title);
  }catch(err){
    if(/\/(eye|yard)$/.test(location.hash))history.replaceState(null,'',location.hash.replace(/\/(eye|yard)$/,''));
    viewFallback(err);
  }
}
$('#pierOpen').onclick=openPier;
// The illustrated atlas stays in a dialog. The main card always opens the editor.
const marketBook=$('#marketBook'),atlas=$('#marketAtlas'),marketJump=$('#marketJump');
const marketViews=[0,3,1,12,5,19,5];
function atlasTarget(n){
  const zone=marketViews[n];
  marketJump.href='#plan/market'+(zone?'/'+zone:'');
  marketJump.textContent=['进入布置','去菜园','去晒谷场','去南巷','去花圃','去候船亭','去花市'][n];
}
document.addEventListener('click',e=>{
  const open=e.target.closest('[data-market]');
  if(!open)return;
  const page=Number(open.dataset.market);
  atlasTarget(page);
  if(!atlas.hasAttribute('src'))atlas.src='assets/market/routes.html?v=1#'+page;
  else atlas.contentWindow.postMessage({marketPage:page},location.origin);
  marketBook.showModal();
});
window.addEventListener('message',e=>{
  if(e.origin!==location.origin||e.source!==atlas.contentWindow)return;
  const n=e.data?.marketPage;
  if(Number.isInteger(n)&&marketViews[n]!==undefined)atlasTarget(n);
});
marketJump.onclick=()=>marketBook.close();
const build=createConstruction({
  gardenVersion(classic){
    location.hash='#plan/'+(gridPlan.ridge?(classic?'ridge77':'ridge'):gridPlan.river?(classic?'river':'river89'):gridPlan.parade?(classic?'parade77':'parade'):gridPlan.gardens?(classic?'stroll77':'stroll'):gridPlan.stroll?(classic?'pocket77':'pocket'):gridPlan.valley?(classic?'valley':'valley89'):gridPlan.forest?(classic?'forest':'forest89'):gridPlan.hillside?(classic?'hillside77':'hillside'):(classic?'bloom55':'bloom'))+'/3'+(spatial?'/3d':'')+'/build';
  },
  point:()=>cur,redraw:draw,select(p,z,plots,frame){
    selectPoint(p);
    if(!plots||!cw||!ch){focusPoint(p,z);return}
    const xs=plots.map(q=>q[0]),ys=plots.map(q=>q[1]);
    if(frame){
      const full=frame==='full';
      xs.push(full?79:105,full?126:124);ys.push(93,full?107:104);
    }
    const l=Math.min(...xs)-8,r=Math.max(...xs)+4,t=Math.min(...ys)-4,b=Math.max(...ys)+4;
    const fit=fitScale(),w=Math.max(180,cw-42),h=Math.max(94,ch-(cw<600?155:182));
    if(spatial){
      zoom=viewer.frame([[l,t],[l,b],[r,t],[r,b]],w,h,29);scale=viewer.focal/viewer.distance;
      hideHover();draw();
    }else focusPoint([(l+r)/2,(t+b)/2],clamp(Math.min(w/(r-l),h/(b-t),30)/fit,1,12));
  },zone:changeZone,images:()=>mapImages,
  swap(id){location.hash=planURL(id,islandPlans[id]?.valley?15:plans[id].zones[zoneId()]?zoneId():0)+(guiding()?'/start':activePane==='build'?'/build':'')},
  changed(){
    relief=gridPlan.model().raw;
    if(gridPlan.stroll)walk36.display(gridPlan,zoneId());
    if(zoneId()===3){
      $('#zoneInfo p').textContent=zones[3][4];
      if(gridPlan?.expanded)$('#districtTip').textContent=zones[3][4];
    }
    for(let i=0;i<6;i++){
      const image=mapImages[i];image.getContext('2d').clearRect(0,0,image.width,image.height);
      gridPlan.layer(i,image);
    }
    if(reliefCanvas){reliefCanvas.remove();numbers.remove();reliefCanvas=numbers=null;if(reliefOn)makeRelief()}
    if(spatial)try{viewer.build(key,relief,cols,rows)}catch(err){viewFallback(err)}
    describe();draw();
  }
});
$('#openFarm').onclick=()=>{changeZone(gridPlan?.autumn?11:3);switchPane('build',true)};
$('#buildNow').onclick=()=>{if(!gridPlan?.expanded&&!zoneId()&&!manualCell)changeZone(6);switchPane('build',true)};
const study=$('#hillStudy'),atlasHill=$('#hillAtlas');
window.openValleyCell=(x,y)=>{
  if(!study.open||!gridPlan?.valley||!Number.isInteger(x)||!Number.isInteger(y)||!Valley.inside(x,y))return;
  study.close();
  jump(15);
  switchPane('build',true);
  selectPoint([x,y]);
  focusPoint([x,y],Math.max(zoom,5));
  stage.focus({preventScroll:true});
};
window.forestLoads=(dx,dy)=>gridPlan?.forest?gridPlan.audit(dx,dy):null;
function openStudy(section){
  if(!gridPlan?.hillside)return;
  if(gridPlan.stroll){
    switchPane('layers',true);
    if(section==='farm')walk36.audit();else walk36.browse();
    return;
  }
  if(gridPlan.autumn){
    if(section==='view')build.showRoute(Math.max(0,Autumn.routes.findIndex(r=>r[2]===zoneId())));
    else if(section==='farm')build.autumnAudit();else switchPane('build',true);
    return;
  }
  if(gridPlan.river){
    if(section==='view')build.showRoute(Forest.tabs.length+Math.max(0,RiverValley.ids.indexOf(zoneId())));
    else if(section==='farm')location.hash=planURL(key,3)+'/build';
    else switchPane('build',true);
    return;
  }
  if(gridPlan.valley){
    atlasHill.title='开扇谷 · 平视、施工与负荷';
    atlasHill.src='valley/atlas.html?v=fan1&panel='+section;
    study.showModal();return;
  }
  atlasHill.title='花阶漫游与负荷对照';
  const spot=section==='farm'?5:Math.max(0,Hillside.walkZones.indexOf(zoneId()));
  atlasHill.src=(gridPlan.forest?'forest/atlas.html?v=f2&spot=':'hillside/study.html?v=1&spot=')+spot+'&panel='+section+'&lite='+Number(gridPlan.lite);
  study.showModal();
}
$('#hillWalk').onclick=()=>openStudy('view');
$('#hillDelta').onclick=()=>openStudy('earth');
$('#hillBudget').onclick=()=>openStudy('farm');
$('#hillClose').onclick=()=>study.close();
study.addEventListener('close',()=>{
 if(study.open)return;
 atlasHill.removeAttribute('src');
 if(/\/(walk|atlas)$/.test(location.hash))history.replaceState(null,'',location.hash.replace(/\/(walk|atlas)$/,''));
 if(location.hash.endsWith('/loads'))history.replaceState(null,'',location.hash.slice(0,-6)+'/build');
});
$('#hillGo').onclick=()=>{
 if(gridPlan?.valley){
   const isFarm=atlasHill.src.endsWith('=farm')&&zoneId()===3;
   const dest=planURL(key,isFarm?3:15)+(isFarm?'/build':'');
   study.close();
   if(location.hash!==dest)location.hash=dest;
   return;
 }
 const s=atlasHill.contentWindow?.hillChoice?.();
 study.close();
 if(!s)return;
 const plan=gridPlan?.forest?(s.old?'hillside':s.farm?'forest':'forest89'):s.old?'bloom':s.farm?'hillside77':'hillside';
 const zone=!gridPlan?.forest&&s.old&&s.spot===1?6:Hillside.walkZones[s.spot];
 const dest='#plan/'+plan+'/'+zone+(s.air?'/3d':'')+(s.spot===5?'/build':'');
 if(location.hash===dest)route();else location.hash=dest;
};
const autumnBook=$('#autumnAlbum');
function openAutumnAlbum(){
 const grid=autumnBook.querySelector('.autumnGrid');
 if(!grid.children.length){
  for(const [area,ids] of [['踏水入城',[1,2,3,4]],['沿湖上山',[6,7,8,5]],['顺檐归家',[9,14,15,10]],['沿海回站',[11,12,13]]]){
   const h=document.createElement('h3');h.textContent=area;grid.append(h);
   for(const n of ids){
    const el=document.createElement('article'),z=plans.autumn.zones[n],url='#plan/autumn/'+n;
    el.innerHTML='<a href="'+url+'/3d"><img src="autumn/v'+n+'.webp" width="480" height="288" loading="lazy" alt="'+z[0]+' 地形全景"></a><div><strong>'+two(n)+' '+z[0]+'</strong><a href="'+url+'/3d">定位</a><a href="'+url+'/eye">'+(n===1?'穿门':'平视')+'</a></div>';
    grid.append(el)
   }
  }
 }
 if(!autumnBook.open)autumnBook.showModal()
}
autumnBook.querySelector('.dismiss').onclick=()=>autumnBook.close();
autumnBook.onclose=()=>{if(location.hash==='#plan/autumn/album'&&!autumnBook.open)history.replaceState(null,'','#plan/autumn')};
function route() {
  build.stopTrial();
  const guides=/^#guide(?:\/flowers)?\/?$/.test(location.hash);
  const autumnAlbum=location.hash==='#plan/autumn/album';
  const albumView=autumnAlbum||/^#plan\/(?:ridge|stroll|parade)(?:77)?\/album$/.test(location.hash);
  const hash=Stroll.decode(albumView?location.hash.slice(0,-6):location.hash);
  const preview=/^#plan\/(whale|market|tafa|hexia|bloom|bloom55|hillside|hillside77|forest|forest89|autumn|river|river89|ridge|ridge77|valley|valley89|stroll|stroll77|parade|parade77|pocket|pocket77)\//.test(hash)&&(location.hash.endsWith('/eye')||/^#plan\/(?:ridge|stroll|parade)(?:77)?\/\d+(?:\/3d)?\/yard$/.test(hash));
  const walking=/^#plan\/(?:hillside(?:77)?|forest(?:89)?|valley(?:89)?)(?:\/\d+)?(?:\/3d)?\/walk$/.test(location.hash);
  const atlas=/^#plan\/valley(?:89)?(?:\/\d+)?(?:\/3d)?\/atlas$/.test(location.hash);
  const loading=/^#plan\/(?:forest(?:89)?\/3|valley(?:89)?\/(?:3|15))\/loads$/.test(location.hash);
  const match=(atlas?location.hash.slice(0,-6):loading?location.hash.slice(0,-6)+'/build':walking?location.hash.slice(0,-5):preview?hash.replace(/\/(yard|eye)$/,''):hash).match(/^#plan(?:\/(gate|plum|crystal|bear|moon|whale|market|tafa|hexia|bloom|bloom55|hillside|hillside77|forest|forest89|autumn|river|river89|ridge|ridge77|valley|valley89|stroll|stroll77|parade|parade77|pocket|pocket77))?(?:\/(\d+))?(\/3d)?(\/start|\/build)?$/);
  const plan=!!match,classic=match?.[1]==='bloom55',id=classic?'bloom':plan?(match[1]||'gate'):(key||'gate');
  if(plan&&id==='bloom'){
    islandPlans.bloom=classic?classicGarden:mainGarden;
    plans.bloom.zones=islandPlans.bloom.zones;
  }
  pier.close();
  all('dialog[open]').forEach(el=>el.close());
  document.body.classList.toggle('planning',plan);
  document.body.classList.toggle('reading',guides);
  $('#cover').hidden=plan||guides;$('#planner').hidden=!plan;
  $('#guides').hidden=!guides;
  $('#fgSheets').hidden=!guides;
  $('.download').hidden=guides;
  if(guides)window.openFlowerGuide();
  $('.project').hidden=!plan;selector.value=id;
  $('.nav-plan').href=plan?planURL(id):'#plan/autumn';
  const modern=plan&&['autumn','tafa','hexia','bloom','hillside','hillside77','forest','forest89','river','river89','ridge','ridge77','valley','valley89','stroll','stroll77','parade','parade77','pocket','pocket77'].includes(id),winter=plan&&id!=='gate';
  const album=$('.nav-gallery');
  album.querySelector('span').textContent=modern||plan&&id==='market'?'动线图':winter?'景观图鉴':'九景图鉴';
  delete album.dataset.gallery;delete album.dataset.winter;delete album.dataset.market;
  album.onclick=modern?()=>build.showRoute(islandPlans[id]?.valley?Forest.tabs.length:0):null;
  if((!plan&&!guides)||(plan&&id==='autumn')){
    album.querySelector('span').textContent='照秋十五景';album.onclick=()=>{location.hash='#plan/autumn/album'};
  }else if(plan&&islandPlans[id]?.stroll){
    album.querySelector('span').textContent='36 景相册';album.onclick=walk36.browse;
  }
  if(modern||!plan&&!guides)delete album.dataset.winter;
  else if(plan&&id==='market')album.dataset.market='0';
  else if(winter)album.dataset.winter=id;
  else album.dataset.gallery=0;
  const dl=$('.download');dl.onclick=null;
  dl.href=winter?'snow/plans/snow-guide.pdf':'assets/guide.pdf';
  dl.download=winter?'沐雪季-整岛规划与主景格图.pdf':'双瀑天门-全岛布置与九景参考.pdf';
  dl.querySelector('span').textContent=plan?'下载图册':'双瀑图册';
  dl.setAttribute('aria-label',winter?'下载沐雪季图册':'下载双瀑天门图册');
  dl.title='下载施工图册 PDF';
  if(!plan&&!guides){dl.querySelector('span').textContent='原版图册';dl.title='下载原版双瀑天门施工图册 PDF'}
  if(plan&&id==='market'){
    dl.href='assets/market/plan.webp';dl.download='花市后街-全岛规划.webp';
    dl.querySelector('span').textContent='下载全岛图';
    dl.title='下载花市后街全岛规划图';dl.setAttribute('aria-label',dl.title);
  }
  if(plan&&id==='whale'){
    dl.href='assets/whale/plan.webp';dl.download='等鲸眨眼-全岛布局与机位.webp';
    dl.querySelector('span').textContent='下载布局图';
    dl.title='下载全岛布局与机位图';dl.setAttribute('aria-label',dl.title);
  }
  if(modern){
    dl.href='#';dl.removeAttribute('download');dl.title='导出当前布置图';dl.setAttribute('aria-label',dl.title);
    dl.querySelector('span').textContent='导出布置图';dl.onclick=e=>{e.preventDefault();$('#saveMap').click()};
  }
  document.title=guides?'杂交花图鉴 · 星布谷地攻略':plan?plans[id].title+' · 交互布置':'星布谷地造岛图鉴 · 全部布局';
  const page=guides?'guide':plan?'plan':'home';
  ['home','plan','guide'].forEach(k=>{
    const nav=$('.nav-'+k),active=k===page;
    nav.classList.toggle('active',active);
    if(active)nav.setAttribute('aria-current','page');else nav.removeAttribute('aria-current');
  });
  window.scrollTo(0,0);
  if(plan){
    if(!initialized||key!==id||gridPlan!==islandPlans[id]){
      spatial=false;sceneCanvas.hidden=true;tiles.hidden=false;
      loadMap(id);
    }
    else pick(-1);
    if((guiding()||activePane==='build')&&!match[4])switchPane('layers');
    switchView(!!match[3]);
    resize();const zone=Number(match[2])||0;jump(zones[zone]?zone:0);
    if(match[4]==='/start'&&!guiding())switchPane('start');
    if(match[4]==='/build'&&terrace)switchPane('build');
    if(autumnAlbum)openAutumnAlbum();else if(albumView)walk36.browse();
    if(walking)openStudy('view');
    if(atlas)openStudy('earth');
    if(loading)openStudy('farm');
    if(preview&&gridPlan&&(!match[3]||spatial))openPier();
  }
}
for(const link of [$('#goTo'),$('#openPlan'),marketJump,$('.nav-plan')]){
  link.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey)return;
    if(spatial&&!$('#planner').hidden&&!link.hash.endsWith('/3d')){
      e.preventDefault();
      const target=link.hash.endsWith('/start')?link.hash.slice(0,-6)+'/3d/start':link.hash+'/3d';
      if(location.hash===target)route();else location.hash=target;
    }else if(location.hash===link.hash){
      e.preventDefault();route();
    }
  });
}
window.addEventListener('hashchange',route);
route();
})();
