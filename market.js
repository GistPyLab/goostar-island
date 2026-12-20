'use strict';
// 花市后街. Same A/B and sight lines as 等鲸眨眼, with a different shoreline,
// working plots and level streets. All positions are centres, north at the top.
const MarketPlan=(()=>{
  const {width,height,A,B}=WhalePlan;
  const zones=[
    ['全岛总图',72,64,1,'先铺友邻广场南面的街，再从晒谷场往东定灶台和田口。已挖鲸湖时先保留原岸，打开「动线图」对照改造范围。'],
    ['晒谷场',75,92,5.2,'从友邻广场 B 往南 12 格定第一块砖。沿路第 6 格换一块深砖，第 12 格就是花市街口。中央留空，聚会时再搬长桌。'],
    ['灶台',87,92,6,'从晒谷场向东 12 格。灶台摆在路口东北侧，炉口朝街，日常收菜后顺手做饭。留出中间的通道。'],
    ['田口 · 55 格菜园',99,92,4.9,'从灶台往东 12 格。南边十字田埂分隔 24 格日用菜、18 格同种区、9 格混种区和 4 格试种角。过道另留。'],
    ['自宅门前',99,80,4,'田口正北 12 格是家门。出门收菜、往西做饭，向北转回门前街再回家，沿路一圈 48 格，未计田内作业。'],
    ['花市后圃',71,96,4.7,'门前一、二、三块深砖分别标出子莲、月季和轮换床。后排留亲本和空位，新开的一株移到前面做招牌。'],
    ['果王试种角',104,105,8,'在田埂东南角留 2 × 2 格，同种丰硕株与奇异株各一，另两格用于同种普通株。红砖提醒自己收菜时绕开。仅作试种参考。'],
    ['双瀑入口',...A,3.4,'从 B 向西 55 格，再向南 25 格定 A。北行 13 格到南街，再往东去万象馆和商店。'],
    ['万象馆',50,92,4.8,'入口北侧街口向东 30 格。馆门朝南，隔街留一座空院，方便周转。'],
    ['格连商店',64,92,5,'万象馆向东 14 格，门前正对花摊。再往东 11 格到晒谷场。'],
    ['周转空院',49,103,5.1,'万象馆对面留出 11 × 12 格。临时搬迁前先核对占地，平日只摆长桌，节庆时换成雪人和花展。'],
    ['友邻广场 B',...B,4,'C 楼门前第 4 格。南接晒谷场，向东是自宅，西街通往候船亭。两旁只摆矮家具。'],
    ['南巷入口',112,62,2.8,'从家门向东 13 格，再向北 18 格进入南巷。门前种果树，沿巷向西到尽头再北转。'],
    ['北巷街角',57,45,2.8,'北巷用细松认路。两巷各预留五户，巷内共用后院，绕行一圈 144 格，不含从家里来的接入段。'],
    ['果实巷',123,62,3.6,'留出东西通道与南侧出口。串门后沿两排树之间向南走，边收果子边回家。'],
    ['采木林',34,15,3.2,'西北坡种松林，草坡不铺满。沿林下小路上坡，树与树之间留采集空间。'],
    ['山塘',78,16,3.8,'山塘接小溪，沿坡向西南汇入独树洲。台地高度仅作规划示意。'],
    ['岸钓位',13,43,4.3,'从西路走到小湾，岸边留出抛竿的空地。'],
    ['留白草地',121,103,4.6,'菜园东侧留作以后扩建。先不铺满，也不在两个出口种大树。'],
    ...WhalePlan.zones.slice(2,9)
  ];
  const references=[
    ...WhalePlan.references,
    ...[['square',1,'从 B 向南数 12 格，站在南街十字路口。'],
        ['stove',2,'从晒谷场向东 12 格，取炉前偏西的路口。'],
        ['field',3,'从灶台再向东 12 格，站在十字田埂北端。'],
        ['home',4,'自宅门前大路与菜园田埂的交点。'],
        ['museum',8,'取万象馆正门前南街中心格。'],
        ['lane',12,'南巷东端，位于果林的西侧。']].map(([id,i,hint])=>({id,name:zones[i][0],p:zones[i].slice(1,3),hint}))
  ];
  function defaultBase([x,y]){
    const i=zones.findIndex((z,n)=>n&&z[1]===x&&z[2]===y);
    return ({2:'square',3:'stove',4:'field',5:'square',6:'field',8:'main',9:'museum',10:'museum',
      11:'square',12:'home',13:'lane',14:'lane',18:'field',19:'main',20:'camera',21:'screen',
      22:'screen',23:'screen',24:'camera',25:'camera'})[i]||'plaza';
  }
  // Same paths as the illustrated plan, rasterised at the centre of each cell.
  const shore='M14 4 Q19 1 39 3Q55 1 78 3Q113 1 125 4Q138 5 140 19Q144 40 140 55Q138 72 141 96Q143 122 123 124Q100 127 86 124 Q72 122 54 125Q25 123 16 125Q5 125 4 110Q1 91 4 74 Q1 53 4 44Q5 38 4 24Q4 9 14 4Z';
  const hills=[
    'M8 34Q5 12 24 9L56 7Q77 6 88 9L118 7Q138 10 134 23Q131 30 115 29L67 27Q52 33 43 26Q24 23 8 34Z',
    'M10 25Q9 13 28 11Q46 13 57 10L80 10Q95 15 102 10Q122 7 132 16Q140 28 116 26L80 23Q72 28 63 24Q50 26 39 21Q22 20 10 25Z',
    'M65 13Q78 8 93 14Q99 19 88 22L75 21Q62 22 65 13Z'
  ];
  const lake='M16 47Q16 35 28 34Q35 33 40 39Q44 41 48 52Q51 60 44 65Q40 69 33 68Q29 67 26 62Q23 59 18 57Q14 54 16 47Z';
  const pond='M71 16Q78 10 85 15Q88 19 83 20Q75 21 71 16Z';
  const brook='M72 17 Q67 19 65 25 Q64 29 56 29Q40 27 36 37';
  const roads=[
    ['M20 80Q10 70 12 60V39Q12 28 31 28L49 26Q52 25 52 18H63M49 26L54 36L57 45M57 45H52Q50 63 46 66V80M112 45V32H94V26M112 32Q132 26 133 47V74Q132 80 125 80H112M112 62H133M112 80V111Q128 117 130 101L129 92H99M112 111L103 113H49Q39 112 36 105V92M59 113V92M84 113V92M75 113V118M20 80V69L25 63',1.4],
    ['M57 45V34H74V28M87 62V92M57 62V80M36 105H43M34 80V92M92 92V113M99 92V113M123 62V80M112 45V62',1.55],
    ['M20 127V80H112V45H57V62H112 M20 92H99V80M75 76V92',2.65]
  ];
  const plots=[[93,96,6,4,'#548957'],[93,104,6,3,'#d59836'],[103,96,3,3,'#976e99'],[104,105,2,2,'#d5b88b']];
  const bedX=[64,71,78],flowers=['#dd6856','#ffa547','#fffbd3','#c979a0','#7c78b1'];
  const colors={X:'#89cbd2',B:'#f3dfb9',0:'#e2eace',1:'#cddfbe',2:'#aac9af',3:'#8ab89b',F:'#a1e5ee',W:'#217e8b'};
  let data;
  function model(){
    if(data)return data;
    const ctx=document.createElement('canvas').getContext('2d');
    const cells=Array(width*height).fill('X'),levels=new Uint8Array(cells.length);
    const at=(x,y)=>x>=0&&y>=0&&x<width&&y<height?cells[y*width+x]:'X';
    function fill(d,c,stroke=0){
      const p=new Path2D(d);ctx.lineWidth=stroke||1;
      for(let y=0;y<height;y++)for(let x=0;x<width;x++){
        if(stroke?ctx.isPointInStroke(p,x,y):ctx.isPointInPath(p,x,y))cells[y*width+x]=c;
      }
    }
    fill(shore,'B',4);fill(shore,'0');hills.forEach((d,i)=>fill(d,String(i+1)));
    fill(lake,'W');fill(pond,'W');fill(brook,'W',2.5);
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const i=y*width+x;
      if(Math.hypot(x-34,y-48)<=3.45)cells[i]='0';
      if(y<33&&cells[i]==='W'){
        levels[i]=y<=20?3:y<=24?2:y<=27?1:0;
        if([20,24,27].includes(y)&&x>=62)cells[i]='F';
      }
      const d=Math.min(Math.abs(x-12),Math.abs(x-28));
      if(d<=5&&y>=99&&y<=113)cells[i]=y<=107?'2':'1';
      if(d<=3&&y>=103&&y<=117){cells[i]=(y===107||y===111)?'F':'W';levels[i]=y<=107?2:y<=111?1:0}
      if(y>=120&&x>=19&&x<=21)cells[i]='0';
    }
    const house=[[75,72.7,9,7.5,'#26655a','C'],[99,75,8,6,'#487a99','H'],[50,86,8,6,'#41678a','馆'],[64,86,7,6,'#b36d48','店']];
    const roofs=['#477c68','#557f9b','#bd7453','#965d44','#d0984d'];
    for(const y of [39,56])for(const [k,x] of [63,73,84,95,105].entries()){
      house.push([x,y,6.1,5.6,roofs[(k+(y===39?0:3))%5],String(house.length-3).padStart(2,'0')]);
    }
    const anchors={house,stall:bedX.map(x=>[x,96]),stove:[[89.7,89]],seedling:[],
      fir:[],leaf:[],maple:[[34,48,5.7]],screen:[[34,72]],planter:[[31,72],[37,72]],
      bench:[[31,84],[37,84],[78,88]],lamp:[[28,72],[40,72],[73,89],[92.3,89],[109,64],[54,62],[54,45],[110,45]],flowers:[]};
    for(const [k,[x,y,w,h,c]] of plots.entries())for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const color=k===2?flowers[(i+j*2)%5]:k===3?[['#d89646','#956ba7'],['#e0cf9a','#e0cf9a']][j][i]:c;
      anchors.seedling.push([x+i,y+j,.38,.5,color]);
    }
    for(const [i,x] of bedX.entries())for(const y of [100,104,108])for(let j=0;j<4;j++){
      anchors.seedling.push([x-1.5+j,y,.33,.61,flowers[(j+i)%5]]);
    }
    for(const y of [40,46,52,58,66,72,77])for(const x of [118,124,130])anchors.leaf.push([x,y,3.7]);
    for(const x of [68,89,109])anchors.leaf.push([x,58,3.2]);
    for(const x of [68,89,109])anchors.fir.push([x,41,3.1]);
    for(const x of [17.5,22.5])for(const y of [106,112,118,122])anchors.fir.push([x,y,2.6]);
    for(const x of [18.7,21.3])for(const y of [106,114,122])anchors.lamp.push([x,y]);
    for(const x of [48,53,62,67,82,90,95,103,108])anchors.flowers.push([x, x<69?89.9:77.5]);
    for(const x of [63,73,84,95,105])anchors.flowers.push([x+2,59.6],[x-2,42.5]);
    // Stagger trees and leave clear corridors between the rows.
    let seed=132;
    const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
    ctx.lineWidth=5.4;
    const roadPath=new Path2D(roads.map(r=>r[0]).join(' '));
    for(const [x,y,w,h,count] of [[13,9,35,14,27],[52,9,9,5,4],[95,10,35,13,24],[6,42,2,30,6],[6,82,8,10,6],[136,37,1,45,7],[135,87,2,24,5],[41,117,70,3,17],[25,85,4,3,2],[43,70,9,6,4],[60,67,7,8,4],[102,66,6,5,3]]){
      for(let tries=0,placed=0;tries<count*10&&placed<count;tries++){
        const a=Math.round(x+w*rand()),b=Math.round(y+h*rand());
        if(!'0123'.includes(at(a,b))||ctx.isPointInStroke(roadPath,a,b)||anchors.fir.some(([u,v])=>Math.hypot(u-a,v-b)<3.55))continue;
        anchors.fir.push([a,b,2.65+rand()*1.12]);placed++;
      }
    }
    data={at,raw:cells.join(''),levels,anchors,colors,draw};
    return data;
  }
  function draw(i,{g,rect,circle,line,segment,text}){
    if(i===1){
      for(const [d,w] of roads){line(d,'#e2caa0',w+.45);line(d,'#fff1ce',w)}
      for(const [x,y,r,c] of [[75,80,4.7,'#c6d6ba'],[75,92,3.2,'#f2cb8e']]){
        circle(x,y,r,'#fffbed');circle(x,y,r-.3,c);
      }
      for(const [x,y] of [[75,86],[81,92],[93,92],[99,86],[93,80],[87,86]])rect(x-.5,y-.5,1,1,'#9c7559',.12);
      for(const [x,y,w,h] of [[44,97,11,12],[116,98,11,10]]){
        rect(x,y,w,h,'#f2f2d7',1);
        g.setLineDash([.66,.65]);line('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z','#7ba278',.2);g.setLineDash([]);
      }
      for(const [x,y] of [[15,31],[50,26],[52,21],[94,28]])for(let j=-1;j<2;j++)segment(x-1,y+j*.6,x+1,y+j*.6,'#b98251',.4);
      for(const [x,y] of model().anchors.house)if(y<60)segment(x,y+3,x,y+6,'#f9e9c3',1.55);
    }else if(i===2){
      for(const [x,y,w,h] of plots)rect(x-.65,y-.65,w+.3,h+.3,'#ab8053',.29);
      for(const [n,x] of bedX.entries()){
        for(let j=0;j<=n;j++)rect(x+j-n*.5-.4,93.65,.8,.75,'#214f48',.1);
        for(const y of [100,104,108]){
          rect(x-2.5,y-.68,5,2.55,'#9aae70',.32);
          for(let j=0;j<4;j++)circle(x-1.5+j,y+1,.35,'#eff2c7');
        }
      }
      for(const [x,y,r,,c] of model().anchors.seedling){
        if(r===.38){rect(x-.47,y-.47,.94,.94,c,.09);circle(x,y,.17,'#ffffe875')}
        else{circle(x,y,r,c);circle(x,y,.13,'#fff2b2')}
      }
      text('丰',104,105,.74,'white');text('奇',105,105,.74,'white');
      rect(102.5,104.5,1,1,'#b13f26',.1);
    }else if(i===3){
      const [[x,y]]=model().anchors.stove;
      rect(x-1.55,y-1,3.1,2,'#a45634',.26);rect(x-1.3,y-.8,2.6,1.53,'#e9985e',.2);
      for(const offset of [-.6,.6])circle(x+offset,y,.5,'#483b2a');
      for(const [j,x] of bedX.entries())for(let n=-1;n<=1;n++)circle(x+n,96.86,.42,flowers[(j+n+2)%5]);
    }
  }
  function page(i){
    if([2,3,4,6].includes(i))return 1;
    if([1,7,8,9,10,11].includes(i))return 2;
    if([12,13,14].includes(i))return 3;
    if(i===5)return 4;
    return i>=19?5:0;
  }
  return {width,height,A,B,zones,references,defaultBase,model,page,
    layer:(i,c)=>WhalePlan.layer(i,c,model())};
})();
const islandPlans={market:MarketPlan,whale:WhalePlan};
