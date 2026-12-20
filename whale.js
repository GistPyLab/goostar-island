'use strict';
// 等鲸眨眼. All coordinates are cell centres, north up. The lake outline follows the concept plan.
// The atlas, editor, height map and WebGL scene share this one rasterisation.
const WhalePlan=(()=>{
  const width=144,height=128,A=[20,105],B=[75,80];
  const zones=[
    ['全岛总图',72,64,1,'从双瀑天门进岛，沿西岸拐向候船亭。湖心红树是鲸眼，东北是山居，南面是集市和田园。'],
    ['双瀑入口',...A,3.3,'先从友邻中心 B 向西 55 格、向南 25 格，定下 A。沿南北中线留路，两侧各做两级落水。'],
    ['候船亭 · 中机位',34,80,5.7,'从 A 向东 14 格、向北 25 格。双瀑已建好时，点「先南北」沿中路北行，再向东。站在中间对准隔板，试着遮住远树。'],
    ['蓝木隔板',34,72,7.7,'从中机位向北 8 格立隔板。中间要挡住红树，两侧要留出视线。先用临时家具试高度。'],
    ['独树洲 · 鲸眼',34,48,4.2,'从隔板正中向北数 24 格，预留直径约 7 格的小洲。只种一棵红树，先对齐树干再挖湖。'],
    ['左花箱',31,72,9,'隔板向西 3 格放空花箱。站到左机位，让远树的树根刚好藏到箱沿后。'],
    ['右花箱',37,72,9,'隔板向东 3 格放第二只花箱。两只箱子保持同高，左右分别试拍。'],
    ['左机位',30,80,6.3,'中机位向西 4 格，面朝隔板看左花箱。红树和箱口重合时，记下镜头高度。'],
    ['右机位',38,80,6.3,'中机位向东 4 格，让同一棵树出现在右花箱上。实际效果受视角、家具和树冠大小影响。'],
    ['双股水源',53,20,4.1,'沿鲸背开两条溪流，跨过两级落差汇入湖中。水道之间留出雪地，远看像鲸的呼吸。'],
    ['金麦梯田',18,18,3.5,'西北四条浅金色田带顺着山坡收窄，东侧留松林，南侧留环湖步道。'],
    ['十户山居',103,14,2.8,'两排各五户，顺着两级台地布置。住宅正面朝南，门前小路接上山道。'],
    ['静湾',108,36,4,'上尾鳍的湾口留一席临水空地，保持岸边开阔，背后的小路连通山居。'],
    ['船湾',113,61,4.5,'从南岸伸出短栈桥，船靠在东侧。隔着水面能望见另一片安静的尾鳍。'],
    ['友邻广场',...B,4.5,'B 在 C 楼正门外的广场上。向西是早市，向东是自宅，沿南路走到花圃。'],
    ['桥头早市',51,85,4.7,'摊位在路北，商店在路南。从西侧小桥过来可直接前往广场。'],
    ['自宅与田园',99,80,3.35,'自宅正门朝南，沿路可去菜地、花圃与东侹果林。沿着南环路回到早市。'],
    ['东岸果林',121,99,3.9,'果树成行，保留南北采摘通道。北侧小路接船湾和自宅。']
  ];
  const references=[
    {id:'camera',p:zones[2].slice(1,3),name:'候船亭中机位',hint:'中机位在 A 以东 14 格、以北 25 格。先确认中机位，再从这里量。'},
    {id:'screen',p:zones[3].slice(1,3),name:'蓝木隔板中心',hint:'隔板在中机位正北 8 格。以隔板中心格为 0，数到花箱或红树。'}
  ];
  function defaultBase(point){
    const index=zones.findIndex((z,i)=>i>0&&z[1]===point[0]&&z[2]===point[1]);
    return [2,14].includes(index)?'main':[3,7,8].includes(index)?'camera':[4,5,6].includes(index)?'screen':'plaza';
  }
  const colors={X:'#86c7d4',B:'#f4dec0',0:'#eef4ec',1:'#cfe5e4',2:'#b1d1da',3:'#91b5cb',4:'#6b93ab',F:'#a1e5ee',W:'#186f8b'};
  const lake='M12 47 C13 33 25 24 45 24 Q66 23 89 38 Q102 46 108 39 Q115 28 132 25 Q130 34 119 43 Q129 43 137 57 Q120 61 110 52 Q105 48 98 51 Q78 68 54 68 Q52 72 58 77 Q50 79 43 69 Q30 70 19 62 Q11 56 12 47Z';
  const shore='M13 2Q46 0 68 2T118 1Q139 0 141 17Q144 55 141 90L142 111Q142 124 123 125Q63 127 45 125Q28 124 22 127Q7 128 3 114Q0 91 2 60L1 24Q1 4 13 2Z';
  const roads=[
    ['M20 127V93Q20 87 26 85L30 80H42Q47 80 51 85H70Q75 85 75 80H104Q126 82 133 73Q141 63 139 37Q137 25 131 22H83Q77 22 77 26L72 28',2.6],
    ['M27 85Q28 92 37 95H66Q75 95 75 80M101 79V93Q100 96 95 96H76Q66 96 66 86L66 75M49 85V95M75 76V80',2.1],
    ['M91 95V119M67 96V118M47 106H120Q126 106 129 94Q129 88 115 81',1.6],
    ['M29 80Q20 82 13 73Q6 68 8 51Q6 26 27 23Q41 20 50 21Q66 22 75 26M82 22V12H128M111 22V12',1.65],
    ['M95 80C95 69 102 62 113 63Q123 65 129 78M96 12V22L96 32Q97 38 103 38',1.6]
  ];
  let data;
  function model(){
    if(data)return data;
    const ctx=document.createElement('canvas').getContext('2d');
    const cells=Array(width*height).fill('X'),levels=new Uint8Array(cells.length);
    const at=(x,y)=>x>=0&&y>=0&&x<width&&y<height?cells[y*width+x]:'X';
    const fill=(path,v,stroke=0)=>{
      const shape=new Path2D(path);ctx.lineWidth=stroke||1;
      for(let y=0;y<height;y++)for(let x=0;x<width;x++){
        if(stroke?ctx.isPointInStroke(shape,x,y):ctx.isPointInPath(shape,x,y))cells[y*width+x]=v;
      }
    };
    fill(shore,'B',2.6);fill(shore,'0');
    fill('M6 45Q4 34 6 15Q8 5 18 6L66 4Q89 4 106 6Q134 4 135 13Q138 23 116 26Q107 29 103 36Q99 40 89 36Q56 15 28 26Q18 29 6 45Z','1');
    fill('M30 14Q33 3 61 5L120 6Q137 8 130 14L82 14Q73 25 65 21Q50 16 33 21Z','2');
    fill('M37 15Q43 4 53 6L67 7Q83 16 70 18L60 16L42 19Z','3');
    fill('M43 11Q52 3 64 9L64 12L43 12Z','4');
    for(let y=6;y<24;y++)for(let x=79;x<=129;x++)cells[y*width+x]=y<=13?'2':'1';
    // Hand-set water surfaces are for the oblique model only, not measured ground heights.
    const water=(x,y,h,fall=false)=>{cells[y*width+x]=fall?'F':'W';levels[y*width+x]=h};
    fill(lake,'W');
    fill('M39 86C44 94 38 102 43 110Q45 116 42 122','W',3.8);
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      if(Math.hypot(x-34,y-48)<=3.45)cells[y*width+x]='0';
      if(((x-53)/6)**2+((y-12)/3)**2<=1)water(x,y,3);
      if((Math.abs(x-50)<=1||Math.abs(x-56)<=1)&&y>=12&&y<=25)
        water(x,y,y<=16?3:y<=22?1:0,y===16||y===22);
      const dx=Math.min(Math.abs(x-12),Math.abs(x-28));
      if(dx<=5&&y>=99&&y<=112)cells[y*width+x]=y<=107?'2':'1';
      if(dx<=3&&y>=103&&y<=117)water(x,y,y<=107?2:y<=111?1:0,y===107||y===111);
    }
    const houses=[[75,72.7,9,7.5,'#286668','C'],[99,75,8,6,'#386e78','H'],[55,91,6,5,'#ae744f','S'],[64,91,6,5,'#497486','S']];
    for(const y of [9,19])for(const x of [82,92,103,115,126])
      houses.push([x,y,5.8,5,y===9?'#9a674e':'#50788a',String(houses.length-3).padStart(2,'0')]);
    const anchors={house:houses,bridge:[[41,95,10,3],[53,20,12,2.5,1]],stall:[[45,81],[51,81],[56,81]],
      fir:[],leaf:[],maple:[[34,48,5.7]],screen:[[34,72]],planter:[[31,72],[37,72]],
      jetty:[[113,56.5]],boat:[[117,52]],bench:[[108,36]],lamp:[],flowers:[]};
    let seed=77;
    const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
    const grove=(x,y,w,h,n)=>{
      for(let i=0;i<n*5&&n>0;i++){
        const a=Math.round(x+w*rand()),b=Math.round(y+h*rand());
        if(!'01234'.includes(at(a,b))||anchors.fir.some(([u,v])=>Math.hypot(a-u,b-v)<2.8))continue;
        anchors.fir.push([a,b,2.4+rand()*1.37]);n--;
      }
    };
    for(const group of [[33,5,12,12,16],[61,5,13,14,20],[3,42,2,25,8],[5,71,10,11,10],[6,86,9,11,10],
       [25,88,5,6,4],[5,109,2,10,4],[33,110,5,9,5],[82,26,10,5,7],[132,8,4,11,5],[132,36,3,8,3],
       [110,69,15,3,5],[135,84,3,36,12],[45,120,75,2,18]])grove(...group);
    for(const x of [17.4,22.6])for(let y=108;y<=124;y+=4)anchors.fir.push([x,y,2.6]);
    for(let y=87;y<=115;y+=5.4)for(let x=113;x<131;x+=5.3){
      if(y<93&&x>126)continue;
      anchors.leaf.push([x,y,3.6]);
    }
    for(const x of [18.7,21.3])for(const y of [106,114,122])anchors.lamp.push([x,y]);
    for(const x of [28,40])anchors.lamp.push([x,72]);
    anchors.lamp.push([36,93],[46,93],[69,84],[81,84],[106,78],[116,61],[81,24],[129,24],[101,24]);
    for(const x of [48,55,76,83,95,101])anchors.flowers.push([x,116]);
    data={at,raw:cells.join(''),levels,anchors};
    return data;
  }
  // Build six transparent, individually toggleable plates at the atlas's native 18 px per cell.
  function layer(index,canvas,plan=model()){
    const {anchors,at,colors:palette=colors}=plan,g=canvas.getContext('2d'),white='#fffef3',ink='#123f52';
    g.setTransform(18,0,0,18,9,9);g.lineCap=g.lineJoin='round';
    const rect=(x,y,w,h,c,r=0)=>{
      g.fillStyle=c;
      if(!r)g.fillRect(x,y,w,h);
      else{g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
    };
    function circle(x,y,r,c){
      g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill();
    }
    function line(d,c,w){
      g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(d));
    }
    const segment=(x,y,x2,y2,c,w)=>line('M'+x+' '+y+'L'+x2+' '+y2,c,w);
    function text(s,x,y,sz,c){
      g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.font='bold '+sz+'px sans-serif';g.fillText(s,x,y);
    }
    if(index===0){
      const gradient=g.createLinearGradient(36,22,38,72);
      gradient.addColorStop(0,'#469eb0');gradient.addColorStop(.55,'#217b99');gradient.addColorStop(1,'#105b7b');
      for(let y=0;y<height;y++)for(let x=0;x<width;x++){
        const type=at(x,y),wet=type==='W'||type==='F';
        rect(x-.5,y-.5,1,1,type==='W'?gradient:palette[type]);
        if(wet||type==='X'){
          const adjacent=[[0,-1],[0,1],[1,0],[-1,0]].some(([dx,dy])=>!['F','W','X'].includes(at(dx+x,dy+y)));
          if(adjacent)rect(x-.5,y-.5,1,1,'#b6f9ee55');
          if((x*71+y*13+x*y*3)%61===0)segment(x-.37,y,x+.38,y,'#e2fcff88',.115);
          if(type==='F')for(let i=-1;i<=1;i++)segment(x+i*.3,y-.35,x+i*.3,y+.4,white,.12);
        }else if(type>='1'&&type<='4'&&+at(x,y+1)<+type){
          rect(x-.5,y+.16,1,.34,'#456e885c');
        }
      }
    }
    if(index===1&&!plan.draw){
      for(const [d,w] of roads){line(d,white,w+.48);line(d,'#e8c798',w);line(d,'#eecfa9',w*.57)}
      circle(75,80,5.45,white);circle(75,80,5,'#c0d1c2');circle(75,80,3.65,'#f2d3a1');
      for(const [x,y,w,h] of anchors.bridge){
        rect(x-w/2,y-h/2,w,h,'#87532e',.35);
        for(let j=0;j<w;j++)segment(x-w/2+j+.5,y-h/2+.38,x-w/2+j+.5,y+h/2-.38,'#e6b77c',.8);
      }
      rect(111.5,50.5,3,12,'#83553c',.24);
      for(let j=51;j<=62;j++)segment(111.8,j,114.2,j,'#dbac74',.76);
      for(const [x,y] of [[96,14],[111,14],[82,14],[96,33],[13,35],[78,26],[26,24]]){
        for(let j=-1;j<=1;j++)segment(x-1,y+j*.77,x+1,y+j*.77,'#ba865c',.55);
      }
    }
    if(index===2&&!plan.draw){
      for(let i=0;i<4;i++){
        const y=12+i*5.2,d='M8 '+(y+1)+'Q17 '+(y-1)+' '+(32-4*i)+' '+(y-3);
        line(d,'#bf914b',3.65);line(d,'#f4cc7c',3.12);g.setLineDash([.19,.48]);line(d,'#c8a153',1.8);g.setLineDash([]);
      }
      for(let j=0;j<2;j++)for(const i of [0,1,3,5]){
        const x=45+10.4*i,y=99+10*j;
        rect(x-.23,y-.23,9.26,5.86,'#cfb998',.7);
        rect(x,y,8.8,5.4,white,.6);
        for(let v=0;v<4;v++)for(let u=0;u<7;u++){
          const a=x+1+u*1.13,b=y+1+v*1.12;
          circle(a,b,.49,['#78a376','#e7ab58','#db9093','#6c9db3'][(i+j)%4]);
          circle(a-.1,b-.1,.19,'#fffccea0');
        }
      }
    }
    if(index===3){
      for(const [x,y,w,h,c,name] of anchors.house){
        rect(x-w/2,y-h/2+.36,w,h,'#795737',.44);
        rect(x-w/2,y-h/2,w,h,c,.47);
        rect(x-w/2+.16,y-h/2+.18,w-.32,h*.25,'#fffdf0cc',.28);
        rect(x-.79,y+h/2-.4,1.58,.62,'#ffd778',.08);
        text(name,x,y+.4,h*.39,white);
      }
      for(const [x,y] of anchors.stall){
        rect(x-1.86,y-1,3.72,2.7,'#a46546',.21);
        for(let i=0;i<5;i++)rect(x-1.88+i*.75,y-1.25,.75,2.26,i%2?white:'#d19347',.09);
      }
    }
    if(index===4)for(const type of ['fir','leaf','maple'])for(const [x,y,w] of anchors[type]){
      const r=w/2;
      circle(x+.27,y+.38,r,'#2348574a');
      if(type==='fir'){
        circle(x,y,r,'#275968');
        circle(x-.11,y-.16,r*.86,'#477f7d');
        circle(x-.24,y-.25,r*.64,'#d8eae5');
        circle(x+.14,y-.25,r*.46,white);
      }else{
        const red=type==='maple';
        circle(x,y,r,red?'#bc3826':'#517e63');
        for(let i=0;i<8;i++)circle(x+Math.cos(i*.785)*r*.7,y+Math.sin(i*.785)*r*.7,r*.43,red?'#e95534':'#83aa81');
        circle(x-.2,y-.27,r*.65,red?'#f8804d':'#c5d7a5');
        circle(x-.33,y-.44,r*.26,red?'#ffddd0':'#ffe1a0');
      }
      circle(x,y,.2,ink);
    }
    if(index===5){
      // At the screen the two outside sight lines pass through the centres of the planters.
      g.setLineDash([.58,.6]);
      for(const x of [30,34,38]){
        const dx=(x-34)/32;
        segment(x,80,34+dx*3.8,51.8,'#123f5280',.32);
        segment(x,80,34+dx*3.8,51.8,white,.19);
      }
      g.setLineDash([]);
      for(const [x,y] of anchors.lamp){circle(x,y,.68,'#ab6633');circle(x,y,.46,'#ffdb77');circle(x,y,.22,white)}
      for(const [x,y] of anchors.flowers)for(let i=0;i<4;i++)circle(x+Math.cos(i*1.57)*.49,y+Math.sin(i*1.57)*.49,.41,i%2?'#f3b35e':'#e796a5');
      if(anchors.boat?.length){
      line('M117 49.6Q119.4 52 117 54.4Q114.6 52 117 49.6Z',ink,.37);g.fillStyle=white;g.fill(new Path2D('M117 49.6Q119.4 52 117 54.4Q114.6 52 117 49.6Z'));
      segment(116,52,118,52,'#aa683d',.34);
      }
      for(const [x,y] of anchors.bench)rect(x-1.6,y-.56,3.2,1.12,'#996439',.17);
      for(const [x,y] of anchors.planter){
        rect(x-1.2,y-.57,2.4,1.14,'#995932',.14);
        rect(x-1,y-.34,2,.68,'#e6af72',.12);
      }
      rect(32.8,71.65,2.4,.7,'#165272',.14);
      for(const [x,s] of [[30,'左'],[34,'中'],[38,'右']]){
        circle(x,80,1.35,white);circle(x,80,1.17,ink);text(s,x,80,1.35,white);
      }
    }
    plan.draw?.(index,{g,rect,circle,line,segment,text});
    if(index===6){
      // Edges align with the terrain tiles. Edge numbers are offsets from A, including north-positive Y.
      const axisLabel=(x,y,n)=>{
        rect(x-1.2,y-.78,2.4,1.56,'#fffef3ea',.18);
        text(n,x,y,1.21,ink);
      };
      for(let x=0;x<=width;x++)segment(x-.5,-.5,x-.5,height-.5,x%5?'#14395029':'#14395062',x%5?.05:.09);
      for(let y=0;y<=height;y++)segment(-.5,y-.5,width-.5,y-.5,y%5?'#14395029':'#14395062',y%5?.05:.09);
      for(let x=10;x<width;x+=10)axisLabel(x,.34,x-A[0]);
      for(let y=5;y<height;y+=10)axisLabel(.76,y,A[1]-y);
      for(const [label,[x,y]] of [['A',A],['B',B]]){
        circle(x,y,1.51,white);circle(x,y,1.32,label==='A'?'#bc4229':'#106664');text(label,x,y,1.55,white);
      }
    }
    return canvas;
  }
  function preview(){
    const canvas=document.createElement('canvas');
    canvas.width=width*18;canvas.height=height*18;
    for(let i=0;i<=6;i++)layer(i,canvas);
    canvas.setAttribute('role','img');canvas.setAttribute('aria-label','等鲸眨眼 · 地形、候船亭机位与施工格图');
    return canvas;
  }
  return {A,B,width,height,model,layer,preview,zones,references,defaultBase};
})();
