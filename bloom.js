'use strict';
// 百花溪 shares the two survey points with Tafa. Only this variant regrades the interior.
const Bloom=(()=>{
 const colors=['#f5767c','#ffa832','#fff6db','#dc81ba','#9e83d7','#f5cc45'];
 const links=[[40,48,'渔湖坡'],[78,48,'花圃阶'],[116,48,'果园坡'],[110,113,'南滩阶'],[59,39,'花圃桥'],[58,62,'木场桥']];
 const districts=[
  [15,'渔湖'],[17,'育种圃'],[18,'采果园'],[19,'木料林'],[20,'手作院'],[21,'茶歇湾'],
  [22,'迎宾市集'],[5,'花市'],[14,'友邻巷'],[3,'菜园'],[23,'留种园'],[24,'雪人场'],[25,'野餐坡'],[26,'花色展园'],[27,'观瀑台']
 ];
 // Top left and footprint in the local planning grid. The fine path at x=113
 // sits along the model's region boundary, leaving each crop on its own side.
 const courtBoxes=[[105,98,6,4],[116,95,6,4],[115,101,7,3],[105,95,2,2],[109,95,2,2],[105,103,6,2]];
 const courtLabels=['日用','同种','轮作','丰硕','奇异','香草'];
 // Reposition just the original courtyard fittings. Match all source positions
 // before changing a saved plan so partially customised plans are left alone.
 function balanceCourt(units){
  const moves=[
   ['bed',90,95,90,94],['bed',90,99,90,100],
   ['table',97,96,91,96],['bench',97,99,90,99],['crate',100,99,94,98],
   ['lamp',101,94,96,100],['lamp',109,89,109,88],
   ['sakura',100,104,100,105],['lamp',101,105,102,105]
  ];
  const found=moves.map(([kind,x,y])=>units.find(o=>o.kind===kind&&o.x===x&&o.y===y));
  if(found.some(o=>!o))return false;
  moves.forEach(([,,,x,y],i)=>Object.assign(found[i],{x,y}));
  return true;
 }
 function design(original,units,roads,zones,id,fixed,court){
  const ground=original.split('');
  const oval=(x,y,u,v,a,b)=>((x-u)/a)**2+((y-v)/b)**2<=1;
  // Full squares, with a low buffer before the template beach. Shape the banks
  // by rows, keeping parallel water edges through the four crossing sites.
  const river=[[25,51,55],[31,54,57],[37,57,61],[41,57,61],[45,58,61],[51,58,61],
    [54,54,61],[57,53,59],[60,56,59],[64,56,59],[69,59,63],[73,61,66],
    [78,60,63],[85,61,65],[90,61,65],[95,57,60],[100,57,60],[105,57,60],
    [108,54,60],[112,54,57],[115,53,55],[120,53,55]];
  const cross=y=>{
   if(y<25||y>120)return [-2,-1];
   const i=river.findIndex((p,i)=>i&&y<=p[0]),a=river[i-1],b=river[i];
   return [1,2].map(k=>Math.round(a[k]+(b[k]-a[k])*(y-a[0])/(b[0]-a[0])));
  };
  for(let y=0;y<140;y++){
   const [l,r]=cross(y);
   for(let x=0;x<169;x++){
    const i=id(x,y);
    if(fixed(x,y)||'XB'.includes(original[i]))continue;
    let h=0;
    if(x>=19+Math.round(1.4*Math.sin(y*.2))&&x<=148+Math.round(Math.sin(y*.22))&&
       y>=12+Math.round(1.6*Math.cos(x*.27))&&y<=(x<=64?102:x<71?102+Math.floor((x-64)*1.6):112))h=1;
    const rim=x<=32?Math.floor((32-x)*.77):x>=138?Math.floor((x-138)*.83):0;
    if(x>=24&&x<=143&&y>=16+Math.round(Math.sin(x*.24))+rim&&y<=47-rim)h=2;
    if(oval(x,y,31,27,4,5)||oval(x,y,69,21,5,3)||oval(x,y,136,23,5,3))h=3;
    const lake=oval(x,y,46,27,10,6)||oval(x,y,51,29,7,5)||oval(x,y,43,31,6,4);
    const east=oval(x,y,133,59,9,6)||oval(x,y,128,61,5,4)||oval(x,y,134,37,5,4)||
     (y>=37&&y<=58&&x>=131&&x<=134);
    const brook=x>=l&&x<=r||oval(x,y,57,54,6,3)||oval(x,y,58,109,5,3);
    ground[i]=lake||east||brook?String.fromCharCode(97+h):String(h);
   }
  }
  const add=(kind,x,y,w,h,label,extra)=>units.push({kind,x,y,w,h,label,...extra});
  const road=(...ps)=>{
   for(let j=1;j<ps.length;j++){
    const [a,b]=ps[j-1],[x,y]=ps[j];
    if(x!==a&&y!==b)throw Error('斜向道路');
    for(let i=0;i<=Math.abs(x-a)+Math.abs(y-b);i++)roads.add(id(a+i*Math.sign(x-a),b+i*Math.sign(y-b)));
   }
  };
  for(const [x,y,label,type] of [[40,47,'渔湖坡','grass'],[78,47,'花圃阶','steps'],[116,47,'果园坡','teakStep'],[110,112,'南滩阶','steps']])
    add('ramp',x,y,2,3,label,{type,rot:2});
  add('bridge',56,39,7,2,'花圃桥',{type:'flora',orient:0});
  add('bridge',55,62,6,2,'木场桥',{type:'iron',orient:0});
  // The market loop joins the west work yard, upper terraces, and east pond.
  road([40,46],[40,39],[55,39]);road([40,39],[34,39],[34,34],[36,34]);
  road([47,39],[47,36]);road([63,39],[68,39],[68,32],[105,32],[105,40],[125,40]);
  road([78,46],[78,39],[68,39]);road([83,39],[83,24]);road([83,39],[78,39]);
  road([95,32],[95,40],[105,40]);road([116,46],[116,32]);
  road([105,32],[125,32],[125,40]);road([116,32],[116,22],[105,22],[105,32]);
  road([125,32],[125,28],[136,28]);road([127,40],[127,43],[125,43],[125,40]);
  road([40,50],[40,98],[52,98]);road([24,62],[54,62]);road([61,62],[62,62]);
  road([40,53],[27,53],[27,76],[40,76]);road([40,76],[46,76],[46,87],[52,87]);
  road([27,76],[27,98],[40,98]);road([27,88],[40,88]);road([40,68],[50,68],[50,74]);
  road([78,50],[78,52],[68,52],[68,62]);road([78,52],[116,52],[116,50]);
  road([108,52],[108,62],[101,62]);road([116,52],[118,52],[118,67]);
  road([123,74],[123,75]);
  road([118,67],[128,67],[128,81],[127,81]);
  road([128,67],[144,67],[144,53],[140,53]);road([144,67],[144,90],[128,90],[128,81]);road([128,78],[144,78]);road([128,85],[136,85]);
  road([34,116],[25,116],[25,108],[46,108],[46,116]);road([34,108],[34,116]);
  road([73,106],[88,106],[88,95]);road([88,106],[110,106],[110,93]);
  road([73,117],[110,117],[110,115]);road([110,106],[110,111]);
  road([128,90],[128,106],[110,106]);road([128,106],[143,106],[143,90]);
  road([128,99],[143,99]);road([100,106],[100,98],[96,98]);
  // Short front paths leave a clear tile at every door.
  for(const o of units.filter(o=>o.kind==='house')){
   const x=o.x+Math.floor((o.w-1)/2),y=o.y+o.h;
   if(o.y===54||o.y===55)road([x,y],[x,62]);
   else if(o.x===71)road([x,y],[x,y+1]);
   else if(o.x===51)road([x,y],[x,87]);
   else if(o.x===108||o.x===102)road([x,y],[x,81]);
  }
  const lamp=(x,y)=>add('lamp',x,y,1,1,'路灯');
  const bench=(x,y)=>add('bench',x,y,3,1,'长椅');
  const table=(x,y,label)=>add('table',x,y,4,2,label);
  const crate=(x,y)=>add('crate',x,y,2,2,'收纳箱示意');
  const bed=(x,y,w,h,n,label='母本与留空行')=>add('bed',x,y,w,h,label,{petal:colors[n]});
  // Each work area has open space for the player as well as sample props.
  for(const [x,y] of [[36,37],[43,37],[48,40],[65,36],[85,40],[121,41],[134,68],[138,76],[29,117],[87,108],[104,101],[137,107],[141,54],[24,86],[33,90],[96,114]])bench(x,y);
  for(const [x,y] of [[38,38],[51,38],[64,40],[77,44],[96,41],[115,45],[104,31],[126,31],[126,66],[143,69],[115,55],[77,51],[53,63],[42,77],[26,89],[38,97],[26,115],[33,118],[45,115],[82,105],[101,105],[108,116],[129,105],[141,98],[127,77],[67,61]])lamp(x,y);
  crate(50,36);crate(37,40);
  // Six isolated colour trials. A second row deliberately stays clear.
  for(const [j,x] of [73,85].entries())for(const [k,y] of [23,26,29].entries())bed(x,y,7,2,k+j*3);
  table(73,35,'分苗台');crate(80,35);crate(85,35);table(89,35,'分色台');
  for(const y of [25,29,35,38])for(const x of [108,113,119,123]){
   add('fruit',x,y,1,1,'采摘树',{paint:x<115?'#e6613e':'#efac2c'});
  }
  for(const x of [102,109,120])add('fruit',x,20,1,1,'采摘树',{paint:'#e6613e'});
  add('stall',96,25,4,3,'果篮摊');crate(101,27);crate(101,35);
  for(const y of [56,60,66,70,74])for(const x of [24,30,34,38,43,47])add('timber',x,y,1,1,'轮采树',{paint:y<63?'#388362':'#86b65a'});
  for(const [x,y] of [[48,53],[49,57],[30,80],[35,80]])add('logs',x,y,3,2,'木料堆');
  table(29,84,'木工桌');table(35,84,'材料桌');crate(29,92);crate(37,92);add('stall',32,94,4,3,'手作摊');
  add('stall',28,110,4,3,'迎宾摊');add('stall',37,110,4,3,'换季摊');crate(42,110);
  add('stall',131,71,4,3,'花茶摊');table(137,71,'茶桌');bench(137,74);
  bed(131,81,5,1,3);bed(138,81,5,1,5);bed(131,84,5,1,2);bed(138,84,5,1,0);table(135,87,'花束桌');
  for(const [j,x] of [81,90].entries())for(const [k,y] of [98,101].entries())bed(x,y,5,2,k+j*2,'留种畦');
  crate(84,104);crate(92,104);
  table(132,94,'野餐桌');bench(132,92);bench(132,97);table(138,102,'野餐桌');bench(138,101);bench(138,104);
  add('stall',79,113,4,3,'节庆摊');add('stall',102,113,4,3,'热饮摊');
  for(const [i,x] of [119,124,129,134,139].entries())bed(x,116,4,1,i,'海边花带');
  zones[0][4]='百花溪分三层。先沿广场修日常小环线，再通西岸手作院，最后上北台地。点图上地名可查看布置和第一格。';
  zones[6][4]='沿花市桥两排拉直两岸，中间留 5 格水。桥头向东穿过花摊，向西到手作院。';
  zones[14][4]='四户门前共用一条北街，东西两端分别通木料林和果园。上方留一条平行的背街，进出高地不必经过广场。';
  zones[15]=['西岭渔湖',47,36,4.2,'削出二层湖盆，在南岸留两处空钓位。长椅和鱼具箱靠两边，沿桥向东可到花圃。'];
  zones[16]=['家门果径',118,78,5.3,'回家顺路看果树，门前直道留空。集中采摘走北边果园。'];
  zones.push(
   ['六畦育种圃',83,32,4.6,'十字路把六组母本分开。每畦 7 格，第二行留空观察新花。先做西侧三组，留出分苗台再向东扩。花色只用来区分试验组。'],
   ['双排采果园',116,32,4,'沿东西横道分四排，树间可穿行。先摘路边，再回西侧装筐。果摊与箱子错开，方便从南坡下山。'],
   ['分批采木林',40,62,4,'横路以北、以南各一组，交替采集和补种。把堆料位放在林外，沿西侧直道南下就是手作院。'],
   ['木作与收纳院',34,88,5.2,'木料靠北，桌子居中，箱子分在回程两侧。中间的窄缝与车站上岸中线对齐，向东接花市桥。'],
   ['东池茶歇湾',136,67,4.6,'池子南岸让出整条步道，绕到东边看落水。茶摊、长桌、双排椅退到路后，面水一侧留空。'],
   ['车站迎宾市集',34,116,4.6,'下车就能看见两摊之间的空巷。把当季想展示的家具摆在这里，访客沿灯走就能找到上坡路。'],
   ['南街留种园',88,106,5.1,'用晒场南边四小畦留不同批次的花。左右箱子标识分组，中间不种树，方便与北坡育种区分开打理。'],
   ['沐雪活动场',93,117,4.4,'从两端坡道都能到这片低地。两摊之间用三圈浅色铺装标出空位。沐雪季留给雪人，换季摆临时展品，沿南边小路绕行。'],
   ['果篮野餐坡',136,99,5,'两组桌椅沿上下两边错开，中间能直接穿过去。沿路向西回菜园，北边是花色展园。'],
   ['花色展园',136,85,5.8,'把已经稳定的花色分成四块，按色相排出两对深浅色。下方放打包桌，从这里沿池边去喝茶。'],
   ['东溪观瀑台',144,53,4.3,'沿东池右岸走到直道尽头。凳子在岸上，面前不栽高树。东溪只做一层直落，上下两岸都可从果园方向抵达。']
  );
  if(court){
   // Rebuild only the strip south of the market. Keep the platform, the
   // stairways and the original stove / home loop as fixed landmarks.
   for(let i=units.length-1;i>=0;i--){
    const o=units[i];
    if(o.kind==='farm'||(o.x===87&&o.y===108)||(o.x>73&&o.x<128&&o.y>93&&o.y<=106))units.splice(i,1);
   }
   for(let y=94;y<=106;y++)for(let x=74;x<128;x++)roads.delete(id(x,y));
   for(let x=111;x<128;x++)roads.delete(id(x,91));
   for(let y=94;y<=105;y++)roads.delete(id(128,y));
   road([73,93],[128,93]);road([128,106],[128,107],[73,107]);
   road([124,99],[128,99]);
   road([88,93],[88,101]);road([73,101],[103,101]);
   for(const x of [103,113,124])road([x,93],[x,107]);
   road([113,100],[124,100]);road([120,91],[120,93]);
   courtBoxes.forEach(([x,y,w,h],n)=>add('farm',x,y,w,h,courtLabels[n]+'田 · '+w*h+' 格',{n}));
   // One, two, one. The service walk at y=105 stays clear.
   for(const x of [104,111,114,122])add('rowtree',x,106,1,1,'田边小树',{paint:'#91bd51'});
   // Paired seed beds and a packing table with space on each side.
   for(const [j,x] of [77,83].entries())for(const [k,y] of [95,98].entries())
    bed(x,y,4,2,[[0,2],[3,4]][j][k],'留种畦');
   crate(74,96);lamp(75,94);lamp(87,100);
   bed(90,95,5,1,5,'分拣院花带');bed(90,99,5,1,2,'分拣院花带');
   table(97,96,'花束分拣桌');bench(97,99);crate(100,99);lamp(101,94);
   // A low border frames the benches without blocking the sight line south.
   for(const [x,n] of [[75,4],[80,3],[90,0],[95,2]])bed(x,103,x===95?2:4,1,n,'南街花带');
   bench(80,105);bench(91,105);lamp(75,105);lamp(101,105);
   for(const x of [78,100])add('sakura',x,104,1,1,'花廊樱树',{canopy:3});
   balanceCourt(units);
   zones[3][0]='四树田园 · 89 格';
   zones[12]=['双试种田',105,95,8,'靠近灶台的一排留两块 2 × 2 小田，丰硕在西，奇异在东。两块田中间留出采收道。'];
   zones[23]=['南街留种园',88,101,4.7,'从平台南沿向南进巷，左手四畦留种，右手在桌旁分拣。花形地砖上留空，方便往返灶台和菜地。往南穿过花带，沿长椅前的小路向西走到南圃坡。'];
  }
  return {ground:ground.join(''),units,roads};
 }
 const routes=[
  ['北台地 · 渔湖到果园','从友邻北街过木场桥，上渔湖坡，沿水边转过花圃桥。经过六畦母本和果树，采完从东坡回北街。',17,
    [[101,62],[40,62],[40,39],[68,39],[68,32],[116,32],[116,52],[108,52],[108,62],[101,62]],
    ['北街','木料林','渔湖','','花圃','果园','','','','']],
  ['西岸 · 从木料到花市','从车站沿坡上到西岸，先往北到林场。带着材料从西侧小径回手作院，经花市桥前往花摊。',20,
    [[34,123],[34,116],[52,116],[52,98],[40,98],[40,62],[27,62],[27,88],[40,88],[40,76],[46,76],[46,87],[70,87],[70,93]],
    ['车站','','','','','采木','','手作院','','','','','花市','']],
  ['东池 · 看花与野餐','自宅向东，转北到茶摊和落水处，沿右岸南下，经过展园和野餐坡，从田南回家。',21,
    [[110,81],[128,81],[128,67],[144,67],[144,53],[144,90],[143,90],[143,106],[110,106],[110,81]],
    ['家门','','茶摊','','观瀑','展园','','野餐坡','田南','']],
  ['南街 · 冬日赶集','从广场向南到留种园，往东下石阶到活动场，绕回南圃坡，沿花畦向北逛早市。',24,
    [[89,93],[88,93],[88,106],[110,106],[110,117],[93,117],[73,117],[73,93],[89,93]],
    ['广场','','留种园','','南滩阶','活动场','','花市','']]
 ];
 const courtRoutes=[
  ...routes.slice(0,2),
  [...routes[2].slice(0,3),
   [...routes[2][3].slice(0,8),[128,106],[128,107],[103,107],[103,93],[110,93],[110,81]],
   [...routes[2][4].slice(0,8),'','','田南','','田口','']],
  ['南街 · 冬日赶集','从广场往南经过留种园和分拣院，沿菜田西边转向南滩阶。逛完活动场走西边的南圃坡回花市。',24,
   [[89,93],[88,93],[88,101],[103,101],[103,107],[110,107],[110,117],[93,117],[73,117],[73,93],[89,93]],
   ['广场','','留种园','分拣院','','','南滩阶','活动场','','花市','']]
 ];
 function plant(put){
  // Windbreaks, tree-lined back streets and alternating low accents.
  for(let y=14;y<=110;y+=4)for(let x=21;x<148;x+=4){
   const t=Math.sin(x*14+y*13);
   if(y<20||x<25||x>144||x<35&&y<34||x>128&&y<47||x>59&&x<72&&y<30||
     x>=48&&x<=66&&y>=50&&y<80||y>52&&y<61&&x>=121||y>=65&&y<=97&&x>41&&x<71||
     y>=102&&x>=115&&y<=112||x>84&&x<111&&y<31){
    if(t>-.76)put(x+Math.round(t),y,t>.71?'gold':t<-.48?'leaf':'pine',3.3+t*.45);
   }
  }
  for(const [x,y,n,dx,dy] of [[30,43,6,4,0],[66,43,13,4,0],[29,49,5,4,0],[31,101,5,4,0],
    [68,55,1,0,4],[65,65,6,0,4],[130,64,4,4,0],[102,96,2,4,0],[61,115,3,4,0],
    [78,110,7,4,0],[24,120,6,4,0],[115,120,8,4,0],[130,110,4,4,0],[133,52,3,4,0],
    [82,22,4,4,0],[120,57,3,0,4],[108,68,2,4,0],[46,91,2,0,4],[67,104,3,5,0]])
     for(let i=0;i<n;i++)put(x+dx*i,y+dy*i,i%3?'sakura':'gold',3.6);
  for(const [x,y,n,dx,dy] of [[27,106,8,3,0],[45,42,6,2,0],[82,43,7,2,0],[43,84,4,2,0],[30,86,5,2,0],[66,64,6,2,0],[85,96,7,2,0],[99,111,4,2,0],[140,57,4,0,2],[124,72,3,0,2],[130,75,3,2,0],[118,108,5,2,0],[65,96,2,2,0],[105,56,4,0,2],[83,54,7,2,0]])
    for(let i=0;i<n;i++)put(x+i*dx,y+i*dy,'flowers',1.3);
 }
 // Paving is decorative. Only the narrow circulation routes are reserved by the editor.
 function paving(m,{rect,dot}){
  const patios=[
   [28,79,11,8,'#ca8958'],[28,89,11,8,'#cb885b'],[25,109,20,6,'#dba565'],
   [71,34,23,4,'#d7ab74'],[96,24,7,6,'#cda566'],[130,70,13,7,'#c7a26e'],
   [130,80,13,9,'#f0d49a'],[131,91,7,7,'#d69367'],[137,100,5,6,'#da956d'],
   [39,36,14,3,'#d6b584'],[66,89,13,4,'#c7835a'],[102,86,6,5,'#dba055']
  ];
  const adjusted=m.court&&m.units.some(o=>o.kind==='table'&&o.x===91&&o.y===96);
  if(m.court)patios.push([adjusted?90:96,95,6,6,'#de9a63'],[79,104,5,3,'#edbd83'],[90,104,5,3,'#edbd83'],[102,89,6,4,'#dc9d65']);
  for(const [u,v,w,h,c] of patios)for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const x=u+i,y=v+j,k=y*169+x;
    if(m.roads.has(k)||!/[0-8]/.test(m.raw[k])||(!i||i===w-1)&&(!j||j===h-1))continue;
    rect(x-.49,y-.49,.98,.98,c+'9c',.08);
    if((i+j)%3===0)rect(x-.4,y-.4,.8,.8,'#fff3c953',.06);
  }
  // Flush paving only. Keep the flower motif free of decorative furniture.
  if(adjusted){
   for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1],[0,2],[0,-2],[2,0],[-2,0]]){
    const x=99+dx,y=97+dy,t=dx*dx+dy*dy;
    if(m.used.has(y*169+x)||!/[0-8]/.test(m.raw[y*169+x]))continue;
    rect(x-.49,y-.49,.98,.98,t===0?'#e39b49':t===1?'#fff7d6':t===2?'#f2cd94':'#f1ac79',.15);
   }
  }
  for(const x of [86,93,100])for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
   const r=a*a+b*b;
   if(r===4||r===5)rect(x+a-.46,114+b-.46,.92,.92,'#fffcdf',.14);
  }
 }
 function paint(index,m,{rect,dot,line}){
  for(const o of m.units){
   const x=o.x+(o.w-1)*.5,y=o.y+(o.h-1)*.5;
   if(index===4&&o.kind==='rowtree'){
    dot(x+.13,y+.18,1.1,'#47714369');dot(x,y,1.05,'#59874a');dot(x-.06,y-.13,.91,o.paint);
    dot(x-.31,y-.41,.44,'#b8d961');dot(x+.36,y+.08,.16,'#e5ed95');
   }
   if(index===4&&['fruit','timber'].includes(o.kind)){
    const fruit=o.kind==='fruit',green=fruit?'#659443':o.paint;
    dot(x+.16,y+.2,1.64,'#37553b47');dot(x,y,1.55,green);dot(x-.24,y-.31,1.1,'#fbffb337');
    if(fruit)for(const [a,b] of [[-.7,-.4],[.5,-.6],[.35,.63],[-.65,.7]])dot(x+a,y+b,.33,o.paint);
    else dot(x-.26,y-.39,.65,'#e7fae375');
   }
   if(index!==3)continue;
   if(o.kind==='table'){
    rect(x-2,y-1,4,2,'#784530',.21);
    for(let k=-1;k<=1;k++)rect(x-1.93,y+k*.62-.28,3.86,.56,'#e3ac6e',.12);
    rect(x-.8,y-.65,1.37,1.2,'#fff4d2',.1);dot(x+1.12,y,.43,'#418578');dot(x+1.12,y,.25,'#ffe5ae');
   }else if(o.kind==='crate'){
    rect(x-1,y-1,2,2,'#8a5532',.18);rect(x-.83,y-.83,1.66,1.66,'#e7ad66',.12);
    for(const k of [-1,1])line(x-.72,y+.72*k,x+.72,y-.72*k,'#a5683f',.18);
   }else if(o.kind==='logs'){
    for(const a of [-.65,0,.65]){rect(x-1.5,y+a-.3,3,.6,'#97512c',.15);dot(x+1.15,y+a,.26,'#ffd298')}
   }
  }
 }
 function furniture(b,name,x,y,z,paint,autumn=false){
  const box=(...args)=>b.box(...args),ring=(...args)=>b.ring(...args);
  if(name==='rowtree'){
   ring(x,y,z,.19,.15,1.35,'#91603c',6);
   ring(x,y,z+.93,.74,1.12,.63,'#578542',8);
   ring(x,y,z+1.55,1.12,.91,.87,paint,8);
   ring(x,y,z+2.41,.91,.55,.25,'#bddc69',8);
   return true;
  }
  if(name==='fruit'||name==='timber'){
   ring(x,y,z,.26,.2,2.3,'#775134',7);
   const fruit=name==='fruit',c=fruit?'#629643':paint;
   if(!fruit&&paint==='#388362'){
    for(let i=0;i<3;i++){
     const r=1.7-.28*i;
     ring(x,y,z+1+i,r,0,2.3,c,8);if(!autumn)ring(x,y,z+1.78+i,r*.71,0,1.56,'#fffdfa',8);
    }
   }else{
    ring(x,y,z+1.45,1,1.65,1,c,9);ring(x,y,z+2.45,1.65,1.34,1.15,c,9);
    ring(x,y,z+3.6,1.36,.51,.61,autumn?'#95bb50':'#fffefa',9);
    if(fruit)for(let a=0;a<8;a++)ring(x+1.56*Math.sin(.785*a),y+1.56*Math.cos(.785*a),z+2.03+(a%2)*.64,.22,.17,.37,paint,7);
   }
  }else if(name==='table'){
   for(const u of [-1.6,1.6])for(const v of [-.72,.72])box(x+u,y+v,z,.24,.24,1.06,'#844127');
   box(x,y,z+1,4,2,.22,'#c67a47');box(x-.25,y,z+1.22,1.47,1.5,.04,'#faebcd');
   ring(x+1.15,y,z+1.22,.36,.45,.42,'#338273',8);ring(x+1.15,y,z+1.65,.44,.14,.33,'#ffb03e',8);
  }else if(name==='crate'){
   box(x,y,z,1.86,1.86,1.45,'#b76f39');
   for(const a of [-.7,.7]){box(x+a,y,z, .18,1.98,1.54,'#693f29');box(x,y+a,z+1.45,1.86,.22,.1,'#f4bf75')}
  }else if(name==='logs'){
   for(const a of [-.57,0,.57])for(const k of [0,1]){
    box(x,y+a,z+.55*k,2.9,.55,.53,'#824229');box(x+1.45,y+a,z+.55*k+.03,.06,.5,.45,'#eeba72');
   }
  }else return false;
  return true;
 }
 function comparison(m,[x,y]){
  const i=y*169+x,a=m.original[i],b=m.raw[i],wet=/[a-i]/.test(a);
  if('XB'.includes(a))return '沙滩、外海按塔法原图保留。';
  const u=wet?a.charCodeAt(0)-97:+a,v=b==='W'?m.levels[i]:+b;
  const action=[];
  if(wet&&(b!=='W'||v!==u))action.push('填水');
  if(u!==v)action.push((u>v?'削低 ':'垫高 ')+Math.abs(u-v)+' 层');
  if(b==='W'&&(!wet||v!==u))action.push('挖水');
  return '塔法 '+u+' 层'+(wet?'水面':'陆地')+' → '+v+' 层'+(b==='W'?'水面':'陆地')+' · '+(action.join('、')||'保持原高与水陆');
 }
 // Each camera travels on a level east-west strip, with the target to its north.
 const views={
  3:[[120,105],[120,97]],5:[[72,96],[72,90]],14:[[89,62],[89,55]],
  15:[[46,39],[46,27]],17:[[78,33],[77,26]],18:[[116,32],[116,25]],
  19:[[34,62],[34,56]],20:[[34,88],[34,82]],21:[[133,78],[133,72]],
  22:[[33,116],[31,111]],23:[[88,106],[88,100]],24:[[99,120],[102,114]],
  25:[[136,99],[134,94]],26:[[134,86],[133,81]],27:[[134,66],[133,47]]
 };
 const legend=['#148355','#c05c34','#ae69cb','#177cba'];
 function survey(m,c){
  const g=c.getContext('2d');
  g.clearRect(0,0,c.width,c.height);
  for(let i=0;i<m.raw.length;i++){
   const a=m.original[i],b=m.raw[i];
   if('XB'.includes(a))continue;
   const wet=/[a-i]/.test(a),u=wet?a.charCodeAt(0)-97:+a,v=b==='W'?m.levels[i]:+b;
   const x=i%169*18,y=Math.floor(i/169)*18,colors=[];
   if(v!==u)colors.push(v>u?0:1);
   if(wet&&b!=='W')colors.push(2);
   if(!wet&&b==='W')colors.push(3);
   colors.forEach((k,j)=>{
    g.fillStyle=legend[k]+(k<2?'92':'bc');
    g.fillRect(x+j*18/colors.length,y,18/colors.length,18);
   });
  }
  c.revision=m.version;
 }
 const courtViews={...views,3:[[113,105],[113,96]],5:[[72,95],[72,90]]};
 return {design,districts,links,routes,balanceCourt,courtBoxes,courtLabels,courtRoutes,courtViews,plant,paving,paint,furniture,comparison,views,legend,survey};
})();
