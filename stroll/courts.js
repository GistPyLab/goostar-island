'use strict';
// Local coordinates for the 35 renewed plots, in cells. Only pavement goes here.
// Water, stair openings, crop beds and field edges are clipped in GardenPaving.
// The full plan, cross-section, album and both camera modes share this layer.
const CourtPaving=(()=>{
 const pi=Math.PI,tau=pi*2,cos=Math.cos,sin=Math.sin;
 const ivory='#fff5d9',gold='#f4bd53',moss='#799965',pine='#4e8e75',rose='#e5878a',berry='#b8565c',
  teal='#66b8b4',sea='#79a9c4',slate='#52668b',night='#424b6d',wood='#ad7150',sand='#efd6a5',oat='#f7e9cb',tan='#d2a06d',jade='#aed1ac';
 function paint(g,s,A,B){
  const n=s.i+1,[,,w,h]=s.plot;
  g.lineCap='round';g.lineJoin='round';
  const ink=(path,c,width=0,dash=[])=>{
   const p=typeof path==='string'?new Path2D(path):path;
   if(width){g.strokeStyle=c;g.lineWidth=width;g.setLineDash(dash);g.stroke(p)}
   else {g.fillStyle=c;g.fill(p)}
  };
  const edge=(p,c,width=1.46,border=ivory)=>{ink(p,border,width+.26);ink(p,c,width)};
  function oval(x,y,rx,ry,c,rot=0,line=0){
   const p=new Path2D();p.ellipse(x,y,rx,ry,rot,0,tau);ink(p,c,line)
  }
  const dot=(x,y,r,c)=>oval(x,y,r,r,c);
  const badge=(x,y,r,c,b=ivory)=>{dot(x,y,r+.13,b);dot(x,y,r,c)};
  function box(x,y,u,v,c,r=.18,line=0){
   const p=new Path2D();p.roundRect(x,y,u,v,r);ink(p,c,line)
  }
  function arc(x,y,r,a,b,c,d,dash=[]){
   const p=new Path2D();p.arc(x,y,r,a,b);ink(p,c,d,dash)
  }
  function star(x,y,r,c=gold,t=5){
   const p=new Path2D();
   for(let j=0;j<2*t;j++){let f=j*pi/t,d=j%2?r*.47:r;p.lineTo(x+d*sin(f),y-d*cos(f))}
   p.closePath();ink(p,c);
  }
  function bloom(x,y,r,c,t=6){
   for(let j=0;j<t;j++){let f=j*tau/t;oval(x+r*.56*cos(f),y+r*.56*sin(f),r*.5,r*.27,c,f)}
   dot(x,y,r*.31,gold)
  }
  function mat(x,y,u,v,b,c,d=.78){
   g.save();const p=new Path2D();p.roundRect(x,y,u,v,.31);g.clip(p);ink(p,b);
   for(let j=0;j<v/d;j++)for(let i=j%2;i<u/d;i+=2)box(x+i*d,y+j*d,d+.012,d+.012,c,.03);
   g.restore();ink(p,ivory,.15)
  }
  function planks(x,y,u,v,c=tan){
   box(x,y,u,v,wood,.3);
   for(let j=0;j<Math.floor(v/.5);j++){
    const f=y+j*.5;
    box(x+.06,f+.04,u-.12,.445,c,.065);
    for(let k=0;k<2;k++)dot(x+.21+k*(u-.42),f+.24,.055,wood);
    box(x+.8+(j*1.73)%(u-1.5),f+.04,.052,.44,wood,0)
   }
  }
  function steps(points,c=ivory){
   for(let [i,[x,y]] of points.entries()){
    const a=(i%2?-.19:.11)+.18*sin(i);
    oval(x,y+.05,.53,.37,'#52776b75',a);oval(x,y,.5,.33,c,a)
   }
  }
  function scatter(x,y,r,count=8,c=ivory){
   for(let i=0;i<count;i++){const a=i*tau/count;dot(x+r*cos(a),y+r*sin(a),.083,c)}
  }
  function trace(x,y,a,kind=0){
   g.save();g.translate(x,y);g.rotate(a);
   if(kind){ink('M-.25 -.18L-.08 -.1L0 -.29L.1 -.1L.26 -.18L.16 .13Q0 .34 -.18 .13Z',kind)}
   else{oval(0,0,.16,.22,wood);for(let j=-1;j<=1;j++)dot(.17*j,-.23+.07*Math.abs(j),.078,wood)}
   g.restore()
  }
  function field(c){box(-.5,-.5,w+.1,h+.1,c,0)}
  field(n>=34?'#82a9a3':['#bed59e','#9dc5aa','#b1cd93','#accabc'][n%4]);
  // Small mineral and snow flecks, deterministic across plan redraws.
  for(let j=0;j<w*h*.95;j++){
   const x=((j*2.73+n*2.52)%w)-.3,y=(j*j*1.39+.2*n)%h;
   oval(x,y,.095,.054,j%3?'#f9fcde82':'#58755c36',j);
  }
  switch(n){
   case 1:{
    planks(.85,.38,12,4.5);
    const p='M-1 2Q1 4.8 4 4.8H10Q12.9 4.8 14.4 2.6';
    edge(p,'#a2b7bc',2);
    ink(p,ivory,.52);ink(p,gold,.34,[.72,.18]);
    ink('M8 7.8V5.2',sand,2);ink('M8 7.4V5.5',wood,.11,[.22,.18]);
    for(const x of [2.5,5.5,8.5]){badge(x,2.8,.49,teal);star(x,2.8,.34,ivory)}
    box(10.6,1.5,2.4,2.15,berry,.43,.14);break
   }
   case 2:{
    edge('M6.95 5V8.6C7 11.4 2.1 11.8 2 9.3',wood,.84);
    for(let j=0;j<7;j++){
     const a=-pi*.51+j*tau/7,x=7+3.15*cos(a),y=5.16+2.62*sin(a);
     oval(x,y,2.62,1.59,ivory,a);oval(x,y,2.45,1.46,[A,'#f2beb3','#f7a99d'][j%3],a);
     oval(x+.56*cos(a),y+.56*sin(a),1.1,.095,'#ffdbb7',a)
    }
    badge(7,5.37,2.21,'#f8c966');scatter(7,5.37,1.88,16);bloom(7,5.37,1.5,ivory,7);
    steps([[9.5,7.2],[10.6,6.8],[11.7,6.3],[12.4,5.4]]);break
   }
   case 3:{
    field('#e8cc92');
    for(let j=0;j<3;j++)ink('M-1 '+(5+j*.78)+' Q5 '+(7.4+j*.84)+' '+(6+j*.9)+' -1',j===1?'#78bbb8':ivory,.38);
    planks(5.64,.23,3.72,6.5);planks(1.88,4.62,7.45,2.5,'#d6aa77');
    for(let j=0;j<2;j++)box(1.22+2*j,7.12,1.72,2.75,j?A:rose,.3);
    ink('M6 9.8Q8.5 7.8 11.9 7.6',oat,1.6);
    for(const [x,y] of [[1,5.9],[5.9,8.7],[9.9,4.9],[8.8,8.3]])star(x,y,.45,berry);break
   }
   case 4:{
    const bean='M2 3Q5.5 -.7 12 1C18 2 15.5 8.9 10 10Q4 12 .96 7.6Q-.67 5.1 2 3Z';
    ink(bean,wood,.44);ink(bean,oat);
    for(let [x,y,c] of [[2,4,rose],[4,2.6,gold],[6.8,2.6,teal],[3,6.9,A],[5.6,8.5,sea],[8.1,8.5,berry],[12.76,6.3,moss]])badge(x,y,.97,c);
    oval(9.5,5.5,1.6,1.5,'#c08657',.4,.44);
    edge('M14.6 11.3L8.1 6.8',wood,.56);ink('M8.5 7L7.6 6.42',slate,.8);
    oval(7,6,1.01,.44,rose,.61);break
   }
   case 5:{
    field('#afc48c');planks(1,3.1,13.7,4);
    const rail='M-.7 7H9.1C13.5 7 13.4 10.8 9.4 10.8L3 10.8';
    ink(rail,'#efce9b',3);ink(rail,wood,1.49,[.05,1.72]);
    // Square sleepers need butt caps to retain the gaps at low texture resolution.
    g.lineCap='butt';ink(rail,'#966244',1.62,[.22,.4]);ink(rail,'#745653',1.12);ink(rail,tan,.8);g.lineCap='round';
    badge(6.4,8.8,1.64,wood);arc(6.4,8.8,1.23,0,tau,gold,.17,[.2,.43]);star(6.4,8.8,.9);
    for(const x of [2.6,3.1,3.6,4.1])box(x,6.09,.24,1.82,ivory,0);break
   }
   case 6:{
    field('#b9d7bc');oval(6.6,7.1,6.05,1.78,ivory);oval(6.6,7.25,5.64,1.18,A);
    planks(8.52,6.5,6.3,3.5);planks(.42,1.35,4.34,5.5);
    oval(9.35,4.94,2.04,1.88,ivory,0,.92);oval(9.35,4.94,2.04,1.88,teal,0,.46);
    box(3.89,2.18,5.53,5.5,ivory,1.31);box(4.2,2.48,4.91,4.96,A,1.25);
    for(let x=5;x<9;x+=1.32)ink('M'+x+' 2.2q-.65 -.5 0 -1.1t0 -1.1',ivory,.19);
    steps([[6,10],[6.8,9.3],[7.65,8.56],[8.15,7.65]]);break
   }
   case 7:{
    box(.42,1.8,3.91,6.98,wood,1.92);box(.66,2,3.45,6.56,oat,1.7);
    for(let j=3;j<9;j+=4){badge(2,j,1.25,moss);scatter(2,j,1.05,12)}
    edge('M2 5H5.4L8 8.7H13.8',tan,1.84);
    box(4.28,6.32,6.41,5.36,wood,.4);mat(4.5,6.51,6,5,'#4f8577',oat,1);
    for(const x of [4,5,6,7])dot(x,5.84,.25,ivory);badge(11.62,9,.48,ivory,wood);break
   }
   case 8:{
    const x=4.15,y=5.12;
    box(6.8,6.15,6.09,4.6,'#cbaec4',1.36);
    badge(x,y,4.36,night);for(let j=0;j<8;j++)arc(x,y,1.52+j*.34,0,tau,j%3?'#696989':'#9a94b4',.115);
    for(let f of [.63,3.77])arc(x,y,2.86,f,f+.47,'#fff8ec35',2.37);
    badge(x,y,1.53,'#e87782');dot(x,y,.51,ivory);
    edge('M10 7.58L8.15 7.82L5.64 6.03',gold,.39);badge(10,7.58,.62,slate);
    oval(5.73,6.1,.63,.27,ivory,.59);
    for(let j=0;j<3;j++){let u=7.75+j*1.31,v=10.22-.38*j;oval(u,v,.3,.2,night,-.35);box(u+.18,v-.8,.12,.83,night,.03)}
    break
   }
   case 9:{
    const p='M7.2 2.38 Q4 -.25 .66 2V11Q4 9.5 7.2 11.8 Q10.6 9.5 13.6 11V2Q10.5 .1 7.2 2.38Z';
    ink(p,'#436679',.66);ink(p,oat);
    for(const u of [0,.37,.74,1.11,2.18,2.55,3.2]){
     ink('M1.35 '+(2.82+u*2)+'q2.4 -1.08 4.98 .14M8.23 '+(2.96+u*2)+'q2.5 -1.17 4.66 -.14','#ceb68b',.093)
    }
    ink('M7.19 2.18V11.45',wood,.12);ink('M11 1.32V10.75L10.42 10.02L9.86 10.75V1.32Z',berry);
    for(const [i,[x,y]] of [[2,11],[3.9,10],[5,9.1],[5,7.9],[5.4,6.6],[6.45,6.4],[7.5,6.9],[8.55,7.09],[9.6,7]].entries())trace(x,y+.11*(i%2),i<4?.29:1.72);
    break
   }
   case 10:{
    const lane='M-.45 .83H5Q7 .83 7 2.6L3 7.5Q2 9 4 9H9L12.8 6.2';
    edge(lane,'#edbd95',2.56);ink(lane,ivory,.13,[.26,.33]);
    for(const [x,y] of [[3,8],[7,6],[8,3]]){box(x-1.78,y-.7,3.56,1.37,A,.29);for(let j=0;j<4;j++)box(x-1.68+.91*j,y-.63,.4,1.26,ivory,.12)}
    badge(6.77,5.13,1.67,pine);bloom(6.77,5.13,1.36,rose);
    steps([[8.5,6.76],[9.55,7],[10.45,6.5],[11.25,5.7]]);break
   }
   case 11:{
    field('#a4c8ab');planks(2.77,2.3,4.95,3.5);
    for(let j=0;j<4;j++)ink('M'+(6.85-.57*j)+' -.2V5Q6 8 7.42 '+(9.55+.48*j)+'T13.8 8',j%2?ivory:A,.28);
    edge('M1.3 12.4Q2 8.7 .72 6.8',oat,1.67);oval(11.4,8.77,1.2,2.6,sand);
    for(const [u,v] of [[.7,7.56],[1.44,9.3],[2.8,10],[11.77,8.3],[10.38,10.8],[3.55,4.2]])bloom(u,v,.47,ivory);
    break
   }
   case 12:{
    const x=3.36,y=7.04;
    badge(x,y,3.32,'#e3cb97');arc(x,y,2.92,0,tau,ivory,.13,[.21,.36]);
    for(let j=0;j<4;j++){
     g.save();g.translate(x,y);g.rotate(pi*j/2+.29);
     ink('M0 0L.1 -3Q.8 -4 1.85 -3.6L1.29 -.84Z',[jade,ivory,teal,gold][j]);g.restore()
    }
    badge(x,y,.45,wood);arc(x,y,4.23,-1.96,1.16,ivory,.24);arc(x,y,4.93,-1.8,.69,oat,.18);
    box(6.09,7.26,4.41,2.48,'#7ea093',1.23);steps([[5.1,9.54],[6.1,9.08],[7.1,8.9],[8,9.37]]);break
   }
   case 13:{
    field('#a6bc8c');
    g.save();g.translate(5.55,7.9);g.rotate(.32);mat(-5.1,-3.14,10.7,6.41,'#f2dcb6','#da8b75',.73);g.restore();
    for(const [x,y,r] of [[5,8,2.21],[2.5,5.5,1.61],[7.5,8.5,1.65],[10.1,9.1,1.25]]){
     badge(x,y,r,berry);arc(x,y,r-.28,0,tau,ivory,.1,[.15,.31]);dot(x,y,r*.57,gold)
    }
    steps([[1,11],[1.16,10.24],[1.44,9.44],[2.21,8.71],[2.51,7.85]]);break
   }
   case 14:{
    const x=3.37,y=9.46;
    edge('M8.3 13.9Q8 9.1 4 9L3.23 5.49',moss,1.42);
    for(let j=0;j<12;j++){
     const a=tau*j/12;
     oval(x+2.01*cos(a),y+2.03*sin(a),1.67,.68,ivory,a);oval(x+2.01*cos(a),y+2.03*sin(a),1.51,.56,j%2?gold:'#ed9c4d',a)
    }
    badge(x,y,1.66,'#9c6448');scatter(x,y,1.34,16,gold);scatter(x,y,.9,12,gold);scatter(x,y,.45,6,gold);
    oval(6.26,11.58,1.48,.58,pine,-.54);ink('M5.21 12.23l2.09 -1.18',jade,.12);break
   }
   case 15:{
    field('#c7d9a9');edge('M1 13Q1.2 9.5 3 9.1Q8 9 9.35 7.4V2',oat,2.32);
    ink('M5.66 2.4C5 6.83 3.23 6.94 5.3 10.65Q6.5 12.4 10 11.33',A,.42);
    for(const [i,[x,y]] of [[1,12],[1.74,11.48],[2.41,10.54],[3.34,10.28],[4.15,9.67],[5.15,10.27],[6,11.13],[7,10.97],[8,9.67],[8.56,8.5],[9,7.51],[9,6.56],[9,5.4],[9,4.45]].entries())trace(x+.12*(i%2),y,i<8?1.34:.2,wood);
    for(let r of [.6,.98,1.39])arc(7,5.72,r,pi,1.9*pi,ivory,.14);break
   }
   case 16:{
    field('#a1c7b4');const x=7,y=1.75;
    const fan=['#fff7e3','#99ced4','#aa9dce','#d787aa','#ec9690','#f8bc68','#ef9856'];
    g.save();g.translate(x,y);g.scale(1,1.16);
    fan.forEach((c,j)=>{
     const a=pi-.28-j*.37,b=a-.371;
     const p=new Path2D();p.moveTo(0,0);p.arc(0,0,7.32,b,a);p.closePath();ink(p,c);ink(p,oat,.13);
     arc(0,0,6.55,b,a,ivory,.21);bloom(5.35*cos(a-.18),5.35*sin(a-.18),.56,j===0?teal:ivory)
    });g.restore();badge(x,y,.86,wood);arc(x,y,2.21,.24,2.89,wood,.14);break
   }
   case 17:{
    field('#adc997');
    edge('M1 11Q3 12 8 11L9 8V4Q9 1.22 11 1.22Q13 1.22 13.4 4L13.92 9Q14.2 11.2 21 11.2',sand,1.65);
    edge('M10.6 13C10.6 10 9.1 10.2 9.1 8.3M10.6 13Q10.8 9 13.67 8',sand,1.5);
    planks(9.36,2.97,4.21,4.5);
    for(let y of [3,6,9])for(let x of [5,17]){
     box(x-3.75,y-.68,7.64,2.39,moss,.42,.14);
     const t=x<10?x-4.38:x+4.17;
     badge(t,y,.37,[rose,teal,gold][y/3-1]);
    }
    for(const [x,y,r] of [[10.35,8.5,.79],[11.78,8.68,-.6],[11,10,.49]])oval(x,y,.74,.3,pine,r);
    break
   }
   case 18:{
    field('#c6cc91');planks(1,3.5,4.42,4.5);
    const path='M7 5C7 3.7 9 4.14 9 5.42C9 8.4 4.74 8.52 4.74 5C4.74 .76 11.6 .99 11.6 5.42C11.6 11.2 2.9 11.7 2.9 6.4';
    ink(path,ivory,1.88);ink(path,'#ca624c',1.58);ink(path,'#f49259',.96);
    ink(path,'#ffd49b',.19,[1.36,.62]);
    edge('M12.4 11.4Q11.5 8.5 9.43 8.74',oat,1.36);badge(7,5,.82,gold);
    for(const [x,y] of [[9.41,1.44],[11.92,7.44],[4,9.76],[12.6,4.54]]){dot(x,y,.38,A);oval(x+.29,y-.39,.29,.13,pine,-.63)}break
   }
   case 19:{
    field('#b4d3c8');box(7.61,2.16,3.91,5.71,'#699b9d',1.2);
    for(let [x,y,r,c] of [[8.94,5.38,2.32,'#81bdcc'],[6.58,8.87,3.18,'#81b0cb'],[2.71,9,1.98,'#a5b4da']]){
     badge(x,y,r,c);arc(x,y,r-.34,3.42,4.83,ivory,.25);arc(x,y,r-.28,.09,1.29,'#ebdbfc',.24);dot(x-.32*r,y-.32*r,.16,ivory)
    }
    for(const [x,y] of [[1.41,6.21],[2,5.4],[4.03,11.1],[8.91,11.34],[10.3,2.07]])badge(x,y,.29,teal);break
   }
   case 20:{
    const p='M.53 5.74L5 3.24L13.55 7.59L9.56 10.22L.53 9.94Z';
    ink(p,wood,.66);ink(p,oat);ink(p,tan,.17);
    ink('M1.2 9.32L4.62 6.55L6.48 8L9.08 6.1L12.28 7.78L9.55 9.55Z','#8bbab5');
    dot(4.6,5.67,.68,gold);
    for(let j=0;j<3;j++)ink('M'+(12.92-.61*j)+' 10.56L'+(5.57-.09*j)+' 5.26',[A,rose,slate][j],.23);
    planks(7.49,.56,3.44,2.5);steps([[9,2.9],[9.65,3.74],[10.32,4.51],[11,5.14],[11.94,5.83]]);break
   }
   case 21:{
    field('#c0d4ad');const pad='M6.88 6.35Q6 3.69 8.66 3.14C11.18 2.61 11.58 6.29 10.57 6.36C9 6.02 8.75 7.61 6.88 6.35Z';
    ink(pad,ivory,.68);ink(pad,rose);ink(pad,'#ffc3ab',.17);
    for(const [x,y,a] of [[5,7,.96],[7,9,.19],[9,8,-.44],[10.44,6.93,-.72]]){
      oval(x,y,1,1.29,ivory,a);oval(x,y,.81,1.08,rose,a);oval(x-.12,y+.63,.35,.12,'#ffd4c1',a)
    }
    const tail='M-1 7Q-.3 10.8 2.78 10.25T2.75 8';edge(tail,tan,.97);ink(tail,wood,.96,[.04,1.36]);
    for(let [x,y] of [[4.5,9.75],[5.58,10.05],[6.46,10.52],[7.91,10.78]])trace(x,y,1.45);
    break
   }
   case 22:{
    field('#889eb8');oval(7.17,5.14,6.53,3.35,night,-.36);
    for(let i=0;i<3;i++)oval(7.33,5.47,2.62+1.54*i,1.25+.88*i,i===1?gold:ivory,i===1?.35:-.52,.132);
    badge(8,4,1.03,'#a9b8d9');oval(8,4,1.55,.42,gold,-.31,.25);
    for(let j=0;j<3;j++)ink('M.34 '+(8.08+.61*j)+'Q6.34 8.53 8.05 '+(4.33+.39*j),ivory,.09+j*.06);
    for(let [x,y,r] of [[2,8,.56],[10,2,.32],[4,7,.34],[10.6,5.8,.35],[8,7,.48],[11,3,.45]])star(x,y,r,gold,4);break
   }
   // Number 23 keeps the original cloud path, writing desk and swing.
   case 24:{
    field('#91af96');
    const sandbed='M-.4 4.75Q1.37 3.75 2.74 4.79Q6.57 7.13 7.58 2.53Q8.38 .36 11.39 1.3L11.29 9.2Q9.21 11.47 3.97 10.76L-.5 10.69Z';
    ink(sandbed,wood,.32);ink(sandbed,'#e7dbbd');
    for(let j=0;j<5;j++){
     oval(8.99,4.16,1.43+j*.41,1.64+j*.4,'#baaa86',-.33,.107);
     oval(6,8,.67+.39*j,1.37+.31*j,'#baa988',.22,.092)
    }
    planks(.28,6.38,3.27,1.5);planks(7.45,6.47,2.95,3);
    steps([[.17,9.89],[1.16,9.53],[2.16,9.24],[2.92,8.61],[3.39,7.88],[4,7.1],[4,6.34]],'#80938a');
    for(let j=0;j<8;j++)oval(8.55+sin(j)*1.02,1.19+j*.31,.52,.126,pine,j*.53);
    break
   }
   case 25:{
    field('#bac497');box(1.36,1,5.6,3.47,wood,.71);
    const x=6,y=5,r=3.73;badge(x,y,r,wood);
    const p=new Path2D();p.arc(x,y,r-.25,0,tau);g.save();g.clip(p);g.translate(x,y);g.rotate(.6);
    for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){
      const h=(i+j)%2===0;
      box(.42*i-.19,.42*j-.19,h?.413:.38,h?.38:.413,h?'#e9bb72':'#cb8a53',.026)
    }
    g.restore();arc(x,y,r-.45,0,tau,ivory,.1,[.32,.21]);
    badge(6,5,1.04,berry);oval(2,6,1.89,1.73,pine);oval(2,6,1.66,1.53,ivory,0,.14);
    steps([[9,9],[8,8.46],[7,8.77],[6.1,9.08],[5.07,9.01],[4.12,8.34]]);break
   }
   case 26:{
    field('#9dbf9a');
    for(let j=0;j<3;j++){
     const p='M'+(3.25-.45*j)+' -.54C3.13 5.22 2.11 9.24 8.9 '+(8.46+j*.42);
     ink(p,j===1?moss:oat,.19);
    }
    planks(9.23,.74,3.6,3);
    const c='M13.5 4Q11.86 3.34 11.49 5.63L11 9.48';
    edge(c,'#8ba5a5',1.42);
    steps([[3,4],[3,5],[4,5.95],[4,7],[5,7.8],[6,8.6],[7,9.17],[8.1,9],[9.12,9],[10.17,8.75]],oat);
    oval(7,1.2,1.27,.47,pine,.33);oval(8.03,2.2,.91,.33,moss,.52);
    for(const [x,y] of [[.84,1.86],[2.41,2.66],[7.3,2.25],[8,3.41],[11.47,6.75]])bloom(x,y,.46,ivory);
    break
   }
   case 27:{
    field('#d1d59d');
    const leaf='M1 7C.36 1.42 6.66 -.6 13.69 2Q11.66 9.66 1 7Z';
    ink(leaf,ivory,.48);ink(leaf,'#68a486');
    for(let k=0;k<4;k++){
     const x=3+2.23*k,y=5.94-.87*k;
     ink('M'+x+' '+y+'q1.12 -.91 1.4 -3.1M'+x+' '+y+'q1.81 .69 3.28 1.76',jade,.22)
    }
    edge('M.18 8.81Q4 5.22 13.41 2.21','#e1b762',.41);
    for(const x of [3,11]){badge(x,5,1.56,'#f2cf8c');scatter(x,5,1.23,12,ivory)}
    break
   }
   case 28:{
    field('#94c5bd');
    for(const [j,[x,y,c]] of [[2.35,3.09,rose],[5.03,1.46,gold],[12.17,2.23,'#9486be'],[14.42,1.56,ivory]].entries()){
     ink('M'+x+' '+y+' Q'+(x-.4)+' 6.34 8.69 4.81',wood,.19);
     oval(x,y,1.6,1.78,ivory);oval(x,y,1.44,1.61,c);oval(x-.66,y-.57,.24,.43,ivory,.52)
    }
    planks(5.76,.61,4.52,2.5);
    for(let k=0;k<2;k++)ink('M8.64 '+(4.55+.59*k)+'Q12 3.41 14.27 4.78T19 4',k?oat:ivory,.25);
    for(const x of [4.35,6.21,10.76,12.96,15.3,16.41])star(x,4.78+sin(x),.31,ivory,4);
    badge(8.69,4.81,.48,berry);break
   }
   case 29:{
    field('#aec188');
    mat(3.75,.53,6.88,4.31,'#f4e0bc','#c46b63',.68);
    mat(6.01,3.71,7.05,4.96,'#f3deb3','#a3b779',.68);
    edge('M4.14 1.41L4.12 5.45H6.1V8.44H11.82L13.6 10.44',oat,1.01);
    ink('M5.89 4.72H9.22V7H12.66',berry,.19,[.08,.36]);planks(.37,4.38,2.46,3.5);
    for(const [x,y] of [[5,4],[7,4],[11,4],[12,6],[11,8],[8,8]]){badge(x,y,.55,ivory,wood);dot(x,y,.38,teal)}
    break
   }
   case 30:{
    field('#91b3ac');box(7.64,.18,5.28,4.6,night,1.1);
    for(let x=8;x<13;x++)oval(x,3.54,.56,.93,x%2?berry:'#d27c76');
    for(let j=0;j<3;j++)arc(9.54,2.2,4.16+2*j,.25,2.87,j%2?slate:'#a19abd',1.95);
    for(let j=0;j<3;j++)arc(9.54,2.2,5.07+2*j,.24,2.91,ivory,.11,[.35,.33]);
    oval(9.94,4.46,3.65,1.78,ivory);oval(9.94,4.43,3.41,1.54,teal);
    edge('M1.1 12Q3.76 6.95 8.56 5.39',berry,1.34,gold);star(10,4.94,1.07);
    for(const [x,y] of [[2.18,9.87],[3.58,8.12],[5.36,6.94],[6.96,6.08],[11.36,9.75]])star(x,y,.37);break
   }
   case 31:{
    field('#b4c689');planks(6.66,2.09,2.91,3.5);
    edge('M-.34 9.21Q5.12 8.42 8 9.23T15 8.94',sand,1.12);
    for(const [x,y,d] of [[3.26,4.8,1],[11.23,5.31,-1]]){
     ink('M'+x+' '+y+'l'+d*.15+' 2.4',wood,.39);
     for(let j=0;j<5;j++)badge(x+1.02*cos(j*tau/5),y+sin(j*tau/5),1.11,'#d6a854','#ffe3a3');
     dot(x,y,1.62,'#d6a854');
     g.save();g.translate(x,y);ink('M0 1.64V-1.68M0 .44L-1.44 -.59M0 .18L1.22 -.89',oat,.18);g.restore()
    }
    for(let x=1;x<14;x++)ink('M'+x+' 9.49l.34 -.34',wood,.085);
    for(const [u,v] of [[2,7.8],[3.8,7.3],[4.86,6.9],[10.9,8.1],[11,3.11],[9.1,3.76],[13,5.28],[9.8,7.34]]){
     oval(u,v,.32,.16,u%2?wood:gold,.6);ink('M'+u+' '+v+'l.3 .19',oat,.057)
    }
    planks(.51,.64,3.23,2.5);
    box(10.92,1.86,2.54,5.71,pine,.92,.104);
    break
   }
   case 32:{
    field('#c4cf97');box(2.35,4.21,8.76,2.36,wood,1.1);
    edge('M6.55 6.25L9.79 10.48',wood,1.38);
    oval(6.12,5.34,3.94,3.17,slate);oval(6.12,5.34,3.62,2.87,oat);oval(6.12,5.34,3.32,2.54,'#d69251');
    for(let j=0;j<3;j++)ink('M'+(4.57+j*1.37)+' 4.83q-.62 -.91 .09 -1.59t.06 -1.81',ivory,.25);
    for(const [x,y,c] of [[5,6.57,ivory],[6.46,6.27,pine],[7.79,5.59,berry]])badge(x,y,.48,c);
    steps([[1,5.46],[1.43,6.45],[2.12,7.37],[3.17,7.87],[4.11,8.31]]);break
   }
   case 33:{
    field('#b5c89e');
    const p='M1 5Q6 1.21 12.9 2.6L8.77 10.76L5.77 11.77Z';ink(p,sand);ink(p,oat,.24);
    for(let j=0;j<5;j++){
     const x=2.77+j*2.04,y=4.51+.69*cos(j);
     ink('M'+x+' '+y+'L7.66 11.64',pine,.32);
     bloom(x,y,1.51,[rose,ivory,'#c489ac',gold,rose][j],7)
    }
    ink('M7 8Q4 5.26 3.92 8.15Q4.17 10.26 7 8Q10.79 5.13 10.88 7.82Q10.74 9.69 7 8M7 8Q5 8.79 3.36 11.69M7 8Q9.29 10.82 12.7 10.42',berry,.63);
    badge(7,8,.53,rose);steps([[1,11],[2.02,10.41],[2.72,9.61],[3.72,9.11],[4.72,8.8]]);break
   }
   case 34:{
    field('#6c90a3');oval(8.17,4.61,7.15,4.77,night);
    const m='M4.27 1C2 6.74 10.43 8.88 14.21 3.92Q12 11.26 5.11 9.22Q-1.6 6.02 4.27 1Z';
    ink(m,oat,.28);ink(m,gold);
    badge(8,5,2.36,'#bb6a54');star(8,5,1.94,ivory);dot(8,5,.83,rose);
    for(const [x,y] of [[1,6],[2,7],[4,8],[7,1],[11,4],[14,1],[13,8],[6,2],[10,7]])star(x,y,.49,ivory,4);
    break
   }
   case 35:{
    field('#8aafa8');
    const p='M2 4L1 7H4L5 5L2 4M5 5L8 4L11 3L13 4';
    ink(p,'#eac071',3.97);ink(p,night,3.66);ink(p,ivory,.185);
    oval(12.62,3.2,2.36,2.92,slate,.8);arc(12.62,3.2,2.12,-1.24,2.85,gold,.11,[.19,.26]);
    ink('M11 3L13 4',ivory,.185);
    for(let [x,y] of [[2,4],[1,7],[4,7],[5,5],[8,4],[11,3],[13,4]]){
     dot(x,y,.78,slate);star(x,y,.94);dot(x,y,.3,ivory)
    }
    steps([[13,8],[12.2,7.44],[11,7.07],[10.1,6.44],[9,6.2],[8.43,5.42]]);
    break
   }
   case 36:{
    field('#89b8bc');planks(1.68,.43,9.62,1.5);
    const p='M4 1.51L-.35 8.3Q6 11.3 13.68 8L8 1.51Z';ink(p,ivory,.36);ink(p,'#b95f60');
    for(let r of [3.6,5.76,7.76]){
     arc(6,1.33,r,.57,2.6,slate,1.61);arc(6,1.33,r-.66,.57,2.6,gold,.129,[.19,.21])
    }
    for(let a of [-1,1])ink('M'+(6+a*1.63)+' 1.9l'+a*2.46+' 7.8',oat,.53);
    for(const [x,y] of [[2,4],[10,4],[6,7],[12,8],[1,7]])star(x,y,.59);
    planks(11.64,3.16,3.1,3.5);planks(.46,8.47,4.86,1);
    break
   }
  }
 }
 return {paint};
})();
