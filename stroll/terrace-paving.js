'use strict';
// Shared material palette for the terraced walk. Ground and snowbanks outside
// the inlays belong to the island, so there is deliberately no plot-wide fill.
// All coordinates are local cell centres. GardenPaving supplies the dry clip.
const TerracePaving=(()=>{
 const PI=Math.PI,T=2*PI,{cos,sin}=Math;
 const milk='#fff7e2',linen='#f1e4ca',clay='#d5c2a4',brass='#ecc16d',wood='#b88962',
  moss='#8da87a',pine='#5b8979',mist='#b7cdcf',blue='#85a9b3',slate='#617f8a',
  rose='#dc9386',petal='#f0bdb1',foam='#fbfcf3',shade='#496c602d';
 function paint(g,s,A,B){
  const n=s.i+1,[ox,oy]=s.plot;
  if(n===23)return;
  g.save();g.lineCap=g.lineJoin='round';
  function draw(p,c,w=0,d=[]){
   if(typeof p==='string')p=new Path2D(p);
   if(w){g.lineWidth=w;g.strokeStyle=c;g.setLineDash(d);g.stroke(p)}
   else{g.fillStyle=c;g.fill(p)}
  }
  function circle(x,y,r,h=r,a=0){
   const p=new Path2D();p.ellipse(x,y,r,h,a,0,T);return p
  }
  function oval(x,y,r,h,c,a=0,w=0){draw(circle(x,y,r,h,a),c,w)}
  function dot(x,y,r,c){draw(circle(x,y,r),c)}
  function arc(x,y,r,a,b,c,w=.1,d=[]){
   const p=new Path2D();p.arc(x,y,r,a,b);draw(p,c,w,d)
  }
  function rect(x,y,w,h,r=.25){
   const p=new Path2D();p.roundRect(x,y,w,h,r);return p
  }
  function inset(p,c,b=milk,w=.22){draw(p,b,w);draw(p,c)}
  function cord(p,c,w=.26,b=milk){draw(p,b,w+.16);draw(p,c,w)}
  function turn(x,y,a,f){g.save();g.translate(x,y);g.rotate(a);f();g.restore()}
  function spark(x,y,r,c=milk){
   const p=new Path2D();
   for(let i=0;i<8;i++){const a=PI*i/4,k=r*(i%2 ? .36 : 1);p.lineTo(x+cos(a)*k,y+sin(a)*k)}
   p.closePath();draw(p,c)
  }
  function daisy(x,y,r,c=milk){
   for(let i=0;i<5;i++){const a=T*i/5-.22;oval(x+r*.56*cos(a),y+r*.56*sin(a),r*.48,r*.31,c,a)}
   dot(x,y,r*.28,brass)
  }
  // Staggered courses share one joint scale across doorsteps, decks and plazas.
  // Unpainted gaps keep the underlying slope visible at the edge of each bed.
  function pave(x,y,rx,ry,kind=0,angle=0,round=false){
   turn(x,y,angle,()=>{
    const deck=kind===2,dx=deck?2.45:1,dy=deck ? .49 : .75;
    const p=round?circle(0,0,rx,ry):rect(-rx,-ry,rx*2,ry*2,Math.min(rx,ry)*.45);
    const palette=[
     ['#d5cab1','#ede3ca','#f2e9d7','#f8efd9'],
     ['#a4b9b6','#d6dfda','#d0ddda','#cadcdb'],
     ['#bb9169','#dfb47e','#e7c18f','#e4bd87']
    ][kind];
    draw(p,shade,.26);draw(p,palette[0]);g.clip(p);
    const tiles=[new Path2D(),new Path2D(),new Path2D()];
    for(let j=0;j<2*ry/dy;j++)for(let k=0;k<2*rx/dx+1;k++){
     const u=dx*(k-.5*(j%2))-rx,v=j*dy-ry;
     tiles[(j*7+k*k+k*j)%3].roundRect(u+.026,v+.026,dx-.052,dy-.052,deck ? .045 : .095)
    }
    tiles.forEach((tile,i)=>draw(tile,palette[i+1]));
    draw(p,deck?'#f7d4a0':milk,.16)
   })
  }
  function stones(list,c=linen,size=.47){
   list.forEach(([x,y],i)=>{
    const a=sin(2*i+.7)*.34,r=size*(1+.1*cos(i*3));
    oval(x,y+.07,r+.03,r*.73,shade,a);
    inset(circle(x,y,r,r*.68,a),i%3?c:milk,'#f6fff1',.078)
   })
  }
  function check(x,y,u,v,step,c,angle=0){
   turn(x,y,angle,()=>{
    const p=rect(-u/2,-v/2,u,v,.21);inset(p,milk);g.clip(p);
    for(let j=0;j<v/step;j++)for(let k=j%2;k<u/step;k+=2)
     draw(rect(-u/2+k*step,-v/2+j*step,step,step,.038),c);
    draw(p,wood,.085,[.16,.24])
   })
  }
  function tracks(list,duck=false){
   list.forEach(([x,y,a],i)=>turn(x,y+(i%2 ? .1 : -.07),a,()=>{
    if(duck)draw('M-.22 -.18L-.09 -.09L0 -.27L.1 -.09L.22 -.18L.15 .1Q0 .28 -.16 .1Z',wood);
    else{oval(0,0,.155,.18,wood);for(let j=-1;j<=1;j++)dot(.17*j,-.22+.06*Math.abs(j),.074,wood)}
   }))
  }
  // Small pockets of shadow and melting snow tie the planting to the grass.
  for(const [label,X,Y] of s.props||[]){
   if(!/^(灌木围栏|杉树|塔法花树|花卉)$/.test(label))continue;
   const x=X-ox,y=Y-oy,a=sin(X*17+Y*5),r=/树$/.test(label)?1.12:.59;
   oval(x,y,r*1.14,r*.83,'#6b9a6d48',a);
   oval(x+a*r*.42,y+r*.34,r*.73,r*.37,'#fffef1a1',a*.7);
   if(a>.14){dot(x-r*.7,y+r*.68,.12,foam);dot(x-r*.5,y+r*.84,.074,milk)}
  }
  switch(n){
   case 1:{
    pave(6.6,2.31,5.93,1.89,2);
    const p='M.43 3.14Q1.32 4.85 4.23 4.85H9.75Q12 4.85 12.88 3.42';
    cord(p,mist,1.41);draw(p,milk,.31);draw(p,brass,.19,[.44,.24]);
    for(const x of [2.5,5.5,8.5]){inset(circle(x,2.8,.39),pine);spark(x,2.8,.29)}
    stones([[8,7],[8.05,6.16]],mist);break
   }
   case 2:{
    cord('M7 5.73V8.46C7 11.35 2.99 11.26 2.9 9.4',wood,.32);
    pave(7,5.16,3.34,2.35,0,0,true);
    for(let j=0;j<7;j++){
     const a=-PI/2+j*T/7,x=7+3.13*cos(a),y=5.16+2.54*sin(a);
     inset(circle(x,y,1.39,.85,a),[petal,linen,'#e8d1c1'][j%3]);
     daisy(x+.49*cos(a),y+.49*sin(a),.34)
    }
    inset(circle(7,5.16,1.24),brass);daisy(7,5.16,.91);
    stones([[9.52,8.43],[10.39,7.92],[11.1,7.24],[11.78,6.48]]);break
   }
   case 3:{
    draw('M.22 5.65Q6.44 7.22 6.32 .54',linen,1.16);
    draw('M.58 6.37Q7.17 8.1 7.14 .77',foam,.14,[.64,.26]);
    pave(7.24,3.2,1.74,3.11,2);pave(5.81,5.89,3.77,1.16,2);
    for(const x of [2,4])inset(rect(x-.71,7.3,1.42,2.39),x===2?mist:petal);
    stones([[5.85,9.93],[6.61,9.39],[7.32,8.76],[8.28,8.49],[9.21,8.62]],mist);
    for(const [x,y] of [[.98,5.89],[5.6,8.31],[9.67,4.98]])spark(x,y,.36,brass);break
   }
   case 4:{
    pave(8.1,5.5,5.86,3.46,0,-.17,true);
    for(const [x,y,c] of [[3.6,4,rose],[5,2.91,brass],[7,2.53,moss],[4.42,7.29,blue],[6.13,8.51,mist],[8.23,8.54,petal],[12.43,6.37,pine]])
     inset(circle(x,y,.48),c);
    oval(9.5,5.5,1.58,1.54,wood,0,.17);
    cord('M13.71 10.07L8.04 6.81',wood,.28);draw('M8.31 6.97l-.59 -.33',slate,.43);
    oval(7.38,6.44,.61,.27,rose,.48);
    for(const [x,y,r] of [[3.7,8.49,.29],[3.13,8.78,.15],[2.96,9.22,.22],[2.42,9.08,.1]])dot(x,y,r,blue);
    break
   }
   case 5:{
    pave(7.23,4.73,5.71,1.62,2);
    const rail='M.35 7H9.1C13.5 7 13.4 10.8 9.4 10.8H3';
    draw(rail,'#f1dfbbcd',1.8);
    g.lineCap='butt';draw(rail,wood,1.32,[.18,.47]);draw(rail,slate,.93);draw(rail,'#e9cc9d',.66);
    for(const x of [2.85,3.36,3.87])draw(rect(x,6.22,.24,1.56,.05),milk);
    inset(circle(6.47,8.76,.94),wood);spark(6.47,8.76,.66);break
   }
   case 6:{
    pave(2.35,4.3,1.86,2.48,2);pave(11.66,8.11,2.85,1.58,2);
    oval(9.55,4.87,1.69,1.55,milk,.1,.62);oval(9.55,4.87,1.69,1.55,pine,.1,.27);
    inset(rect(4.11,2.32,5.32,5.26,1.11),mist,milk,.39);
    draw('M2.82 7.15Q5.21 8.82 8.59 7.49',milk,.32);
    for(let x=5.38;x<9;x+=1.34)draw('M'+x+' 2.27q-.45 -.49 0 -.89t0 -.98',foam,.16);
    stones([[6,10],[6.78,9.41],[7.51,8.84],[8.17,8.22]]);break
   }
   case 7:{
    for(const y of [3,7]){
     pave(2,y,1.52,1.39,0,0,true);
     arc(2,y,1.11,0,T,moss,.13,[.16,.25])
    }
    stones([[2,4.79],[2.92,5.15],[3.79,5.74],[4.52,6.19]]);
    check(7.5,9,6,5,1,'#83a394');
    for(let i=4;i<8;i++)inset(circle(i,5.81,.22),milk,wood,.13);
    inset(circle(11.35,10.45,.46),milk,wood);break
   }
   case 8:{
    const x=4.15,y=5.12;
    pave(9.42,8.28,2.65,1.4,0,-.15,true);
    inset(circle(x,y,3.32),'#506679');
    for(let j=0;j<7;j++)arc(x,y,1.25+j*.31,0,T,j%2?blue:mist,.104);
    for(const a of [.81,3.95])arc(x,y,2.18,a,a+.36,'#fffbec4f',2.11);
    inset(circle(x,y,1.12),rose);dot(x,y,.35,milk);
    cord('M10 7.58L8.15 7.82L5.64 6.03',brass,.29);inset(circle(10,7.58,.42),slate);
    for(let j=0;j<3;j++){const u=7.73+j*1.31,v=10.22-.3*j;oval(u,v,.29,.17,slate,-.36);draw(rect(u+.16,v-.75,.12,.78,.04),slate)}
    break
   }
   case 9:{
    const p='M7.2 5Q5.58 3.78 3.67 4.77V9.58Q5.56 8.56 7.2 9.87Q8.97 8.55 10.73 9.58V4.77Q9 3.78 7.2 5Z';
    inset(p,milk,slate,.32);draw('M7.2 5V9.8',clay,.13);
    for(const y of [5.33,6.06,7.83,8.42])draw('M4.1 '+y+'q1.3 -.64 2.6 .09m1 0q1.3 -.73 2.6 -.09',clay,.089);
    draw('M9.22 4.39V10.46L9.55 10.02L9.87 10.46V4.44Z',rose);
    tracks([[1.83,11.62,.69],[3,11.17,.77],[4,10.6,.48],[4.86,9.71,.23],[5,7.89,0],[5.41,6.83,.65],[6.45,6.49,1.7],[7.54,6.91,1.75],[8.62,7,1.53]]);
    break
   }
   case 10:{
    draw('M1 1H5Q8 1 6 4L3 7.4Q2.23 8.76 4.62 8.76H7.95Q10 8.76 12 6.71',linen,1.22);
    for(const [x,y] of [[3,8],[7,6],[8,3]]){
     inset(rect(x-1.48,y-.54,2.96,1.08),petal);
     for(let j=-1;j<=1;j++)draw(rect(x-.2+.89*j,y-.54,.4,1.08,.09),milk)
    }
    inset(circle(6.78,5.13,1.22),pine);daisy(6.78,5.13,.84);
    stones([[9.1,6.6],[10,6.43],[10.83,5.82],[11.34,5.04]]);break
   }
   case 11:{
    pave(5.19,3.96,2.13,1.52,2);
    draw('M6.14 2Q5.51 7.1 7.14 9.45T11.86 8.2',milk,.2);
    stones([[1.32,10.67],[1.59,9.73],[1.48,8.88],[.89,8.12],[.63,7.09]]);
    pave(11.32,8.68,.98,1.93,1,.18,true);
    for(const [x,y] of [[2.2,7.6],[.48,9.17],[2.63,10.02],[11.73,8.31],[10.38,10.8],[3.54,4.25]])daisy(x,y,.39);
    break
   }
   case 12:{
    const x=3.36,y=7.04;
    for(let i=0;i<4;i++)turn(x,y,PI*i/2+.29,()=>{
     inset('M0 0L.06 -2Q.65 -2.65 1.47 -2.53L.88 -.63Z',[mist,milk,moss,brass][i])
    });
    dot(x,y,.34,wood);arc(x,y,3.48,-1.68,1.18,foam,.18);
    arc(x,y,4.01,-1.31,.7,milk,.13,[1,.24]);
    draw('M4.66 9.42Q6.04 10.36 7.41 9.85T9.74 10.08',milk,.21);
    stones([[5,9.91],[5.94,9.39],[6.94,9.15],[8,9.42]]);break
   }
   case 13:{
    check(5.55,7.86,7.41,4.33,.72,'#efc3ac',.28);
    pave(5,8,1.73,1.73,0,0,true);arc(5,8,1.52,0,T,rose,.21,[.33,.12]);
    for(const [x,y] of [[2.5,5.5],[7.5,8.5],[10,9.1]]){
     inset(circle(x,y,1.16),linen);arc(x,y,.93,0,T,wood,.1,[.16,.31])
    }
    stones([[1,11],[1.16,10.24],[1.47,9.41],[2.21,8.71],[2.51,7.85]]);break
   }
   case 14:{
    const x=3.37,y=9.46;
    draw('M6.72 12.44Q6.54 10.49 4 9.19L3.23 5.49',pine,.29);
    for(let j=0;j<12;j++){
     const a=T*j/12;
     inset(circle(x+1.81*cos(a),y+1.81*sin(a),1.16,.42,a),j%2?brass:'#f3d59b',milk,.14)
    }
    inset(circle(x,y,1.31),wood);
    for(const r of [.54,1.01])arc(x,y,r,0,T,brass,.12,[.09,.29]);
    oval(6.26,11.58,1.08,.41,pine,-.54);draw('M5.46 12l1.67 -.89',linen,.1);break
   }
   case 15:{
    draw('M1 11.89Q1.57 9.75 3.32 9.49Q8 9.64 9 7.36V3',linen,1.38);
    draw('M5.63 2.45C4.92 6.76 3.36 7.22 5.31 10.51Q6.41 12.08 8.77 11.14',blue,.22);
    tracks([[1,12,.74],[1.74,11.48,.82],[2.41,10.54,1.13],[3.34,10.28,1.3],[4.15,9.67,1.54],[5.15,10.27,2],[6,11.13,1.85],[7,10.97,1],[8,9.67,.54],[8.56,8.5,.38],[9,7.51,0],[9,6.56,0],[9,5.4,3.12]],true);
    for(const r of [.6,.98,1.39])arc(7,5.72,r,PI,1.9*PI,foam,.13);break
   }
   case 16:{
    const colors=[milk,mist,'#bab8ca','#dfb6c0',petal,brass,'#e3ac81'];
    turn(7,1.75,0,()=>{
     g.scale(1,1.1);
     colors.forEach((c,j)=>{
      const a=PI-.47-j*.37,x=cos(a),y=sin(a);
      draw('M'+x+' '+y+'L'+x*6.5+' '+y*6.5,linen,.29);
      arc(0,0,5.7,a-.176,a+.176,milk,1.65);
      arc(0,0,5.7,a-.163,a+.163,c,1.43);
      daisy(5.7*x,5.7*y,.42,j?foam:pine)
     })
    });
    inset(circle(7,1.75,.62),wood);arc(7,1.75,2.31,.32,2.83,wood,.16);break
   }
   case 17:{
    draw('M1 11Q3 12 8 11L9 8V4Q9 1.22 11 1.22Q13 1.22 13.4 4L13.92 9Q14.2 11.2 21 11.2',linen,1.21);
    draw('M10.6 12C10.6 10 9.1 10.2 9.1 8.3M10.6 12Q10.8 9 13.67 8',linen,1.22);
    pave(11.43,5.24,1.93,2.09,2);
    for(const y of [3,6,9])for(const x of [1,20.05])inset(circle(x,y,.28),[rose,blue,brass][y/3-1]);
    for(const [x,y,r] of [[10.35,8.5,.79],[11.78,8.68,-.6],[11,10,.49]])oval(x,y,.61,.27,pine,r);
    break
   }
   case 18:{
    pave(2.92,5.47,1.76,2.15,2);
    const spiral='M7 5C7 3.7 9 4.14 9 5.42C9 8.4 4.74 8.52 4.74 5C4.74 .76 11.6 .99 11.6 5.42C11.6 11.2 2.9 11.7 2.9 6.4';
    cord(spiral,linen,1.16);draw(spiral,rose,.28);draw(spiral,milk,.08,[.62,.43]);
    inset(circle(7,5,.72),brass);
    for(const [x,y] of [[9.41,1.44],[11.92,7.44],[4,9.76],[12.6,4.54]]){dot(x,y,.28,rose);oval(x+.23,y-.32,.23,.11,pine,-.63)}break
   }
   case 19:{
    for(const [x,y,r,c] of [[8.94,5.38,1.95,'#b4d8dc'],[6.58,8.87,2.47,'#abcbd5'],[2.71,9,1.42,'#c9cedf']]){
     inset(circle(x,y,r),c);
     arc(x,y,r-.37,3.42,4.83,foam,.22);arc(x,y,r-.28,.09,1.29,milk,.16);
     dot(x-.32*r,y-.32*r,.15,foam)
    }
    for(const [x,y] of [[1.41,6.21],[2,5.4],[4.03,11.1],[8.91,11.34],[10.3,2.07]])inset(circle(x,y,.27),mist);break
   }
   case 20:{
    turn(6.38,7.49,-.18,()=>{
     inset(rect(-3.83,-1.98,7.66,3.96,.09),linen,wood,.38);
     draw('M-3.54 1.53L-1.26 -.63L0 .62L1.17 -.54L3.56 1.61Z',mist);
     dot(-2.11,-.81,.46,brass)
    });
    cord('M11.94 9.85L6.27 5.85',wood,.31);oval(6,5.65,.72,.22,rose,.62);
    pave(9.19,1.86,1.68,1.21,2);stones([[9.48,3.42],[10.26,4.07],[11,4.81],[11.79,5.48]]);break
   }
   case 21:{
    inset('M6.88 6.35Q6 3.69 8.66 3.14C11.18 2.61 11.58 6.29 10.57 6.36C9 6.02 8.75 7.61 6.88 6.35Z',petal,milk,.48);
    for(const [x,y,a] of [[5,7,.96],[7,9,.19],[9,8,-.44],[10.44,6.93,-.72]]){
     inset(circle(x,y,.73,.96,a),petal);oval(x-.12,y+.52,.31,.1,milk,a)
    }
    const tail='M.42 7Q.57 10.8 2.78 10.25T2.75 8';
    cord(tail,linen,.58);draw(tail,brass,.58,[.09,1.29]);
    tracks([[4.5,9.75,1.75],[5.58,10.05,1.74],[6.46,10.52,1.76],[7.91,10.78,1.44]]);break
   }
   case 22:{
    pave(7.35,5.31,4.48,2.68,1,-.43,true);
    oval(7.33,5.47,4.69,1.81,milk,.32,.23);
    oval(7.33,5.47,5.39,2.45,slate,-.49,.15);
    inset(circle(8,4,.93),blue);oval(8,4,1.43,.38,brass,-.31,.22);
    draw('M.73 8.39Q5.53 8.61 7.98 4.73',foam,.19);
    for(const [x,y,r] of [[2,8,.48],[10,2,.32],[4,7,.34],[10.6,5.8,.35],[8,7,.48],[11,3,.45]])spark(x,y,r,brass);
    break
   }
   case 24:{
    oval(6.08,7.79,3.25,2.56,linen,.13);
    for(let j=0;j<4;j++)oval(6,8,.59+.37*j,1.25+.29*j,clay,.22,.104);
    pave(1.87,7.12,1.49,.76,2);pave(8.94,7.92,1.43,1.41,2);
    stones([[.61,9.84],[1.49,9.5],[2.31,9.13],[2.98,8.49],[3.54,7.73],[4,7],[4.22,6.24]],'#96aea1');
    for(let j=0;j<5;j++)oval(8.34+sin(j)*1.02,1.19+j*.31,.45,.11,pine,j*.53);
    break
   }
   case 25:{
    pave(4.43,2.82,2.96,1.31,2);
    turn(6,5,.63,()=>{
     const mat=circle(0,0,3.04);inset(mat,'#e6c499',wood,.36);g.clip(mat);
     for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++)
      if((i+j)%2===0)draw(rect(.46*i-.22,.46*j-.22,.45,.45,.04),'#ce9c6e')
    });
    arc(6,5,2.81,0,T,milk,.16,[.26,.26]);inset(circle(6,5,.92),rose);
    inset(circle(2,6,1.38),moss);stones([[9,9],[8,8.46],[7,8.77],[6.1,9.08],[5.07,9.01],[4.12,8.34]]);break
   }
   case 26:{
    draw('M2.48 .74C2.12 5.05 2.62 8.49 8.92 9.23',milk,.14,[.56,.29]);
    pave(11,2.27,1.73,1.39,2);
    draw('M13.5 4Q11.86 3.34 11.49 5.63L11 8.89',mist,1.16);
    stones([[3,4],[3,5],[4,5.95],[4,7],[5,7.8],[6,8.6],[7,9.17],[8.1,9],[9.12,9],[10.17,8.75]]);break
   }
   case 27:{
    inset('M2.5 6.53C2.61 2.73 6.58 .89 12.76 2.02Q10.94 8.07 2.5 6.53Z','#98b99c');
    for(let j=0;j<3;j++){
     const x=4+2.32*j,y=5.46-.85*j;
     draw('M'+x+' '+y+'q1 -.79 1.2 -2.3M'+x+' '+y+'q1.56 .58 2.41 1.28',linen,.13)
    }
    cord('M.58 8.33Q4 5.37 12.59 2.16',brass,.23);
    for(const x of [3,11]){inset(circle(x,5,1.14),linen);arc(x,5,.95,0,T,wood,.1,[.19,.26])}break
   }
   case 28:{
    for(const [x,y,c] of [[2.35,3.09,petal],[5.03,1.46,brass],[12.17,2.23,mist],[14.42,1.56,milk]]){
     draw('M'+x+' '+y+' Q'+(x-.4)+' 6.34 8.69 4.81',wood,.13);
     inset(circle(x,y,.91,1.07),c);oval(x-.33,y-.37,.15,.29,foam,.54)
    }
    pave(8.02,1.9,2.14,1.21,2);
    draw('M8.64 4.93Q12 3.41 14.27 4.78T17 4',milk,.2);
    for(const x of [4.35,6.21,10.76,12.96,15.3,16.41])spark(x,4.78+sin(x),.29);
    dot(8.69,4.81,.33,rose);break
   }
   case 29:{
    check(7.16,2.79,6.12,3.68,.61,'#edc5b3');check(9.62,6.09,6.42,3.99,.61,'#cad3b4');
    draw('M5.89 4.72H9.22V7H12.66',wood,.14,[.08,.3]);pave(1.58,6.13,1.11,1.69,2);
    for(const [x,y] of [[5,4],[7,4],[11,4],[12,6],[11,8],[8,8]])inset(circle(x,y,.32),blue);
    break
   }
   case 30:{
    pave(10.02,3.28,2.75,1.92,2);
    for(let x=8;x<13;x++)oval(x,3.54,.51,.71,x%2?rose:petal);
    for(let j=0;j<3;j++){
     arc(9.54,2.2,4.16+2*j,.88-j*.13,2.68,mist,1.01);
     arc(9.54,2.2,4.16+2*j,.88-j*.13,2.68,milk,.12,[.28,.26])
    }
    inset(circle(9.94,4.46,2.64,1.28),slate);spark(10,4.72,.86,brass);
    cord('M1.53 10.93Q3.76 6.95 8.56 5.39',rose,.69);
    for(const [x,y] of [[2.18,9.87],[3.58,8.12],[5.36,6.94],[6.96,6.08]])spark(x,y,.29);
    break
   }
   case 31:{
    pave(8.12,3.84,1.41,1.72,2);pave(2.09,1.91,1.56,1.12,2);
    draw('M.39 9.21Q5.12 8.42 8 9.23T14 8.94',linen,1.12);
    for(const [x,y] of [[3.26,4.8],[11.23,5.31]])turn(x,y,0,()=>{
     for(let j=0;j<5;j++)dot(.81*cos(j*T/5),.81*sin(j*T/5),.88,'#e4be78');
     dot(0,0,1.16,'#e4be78');draw('M0 2.23V-1.27M0 .44L-1.17 -.57M0 .18L1 -.73',milk,.18)
    });
    for(const [x,y] of [[2,7.8],[3.8,7.3],[4.86,6.9],[10.9,8.1],[9.1,3.76],[13,5.28],[9.8,7.34]])oval(x,y,.26,.13,wood,.6);
    break
   }
   case 32:{
    cord('M6.55 6.25L9.46 9.91',wood,.82);
    inset(circle(6.12,5.34,3,2.61),linen,slate,.38);
    oval(6.12,5.34,2.62,2.26,'#edc78e');
    for(let j=0;j<3;j++)draw('M'+(4.57+j*1.37)+' 4.83q-.62 -.91 .09 -1.59t.06 -1.81',foam,.19);
    for(const [x,y,c] of [[5,6.57,milk],[6.46,6.27,pine],[7.79,5.59,rose]])inset(circle(x,y,.35),c);
    stones([[1,5.46],[1.43,6.45],[2.12,7.37],[3.17,7.87],[4.11,8.31]]);break
   }
   case 33:{
    inset('M3.38 5.17Q6.48 3.21 10.97 4.09L8.21 9.97L6.77 10.58Z',linen);
    for(let j=0;j<5;j++){
     const x=2.77+j*2.04,y=4.51+.69*cos(j);
     draw('M'+x+' '+y+'L7.66 10.34',pine,.17);
     daisy(x,y,.89,[petal,milk,blue,brass,rose][j])
    }
    cord('M7 8Q4.83 5.63 4.67 8.09Q4.87 9.76 7 8Q9.86 5.67 9.98 7.82Q9.83 9.49 7 8M7 8Q5 8.79 3.36 11.69M7 8Q9.29 10.82 12.7 10.42',rose,.31);
    dot(7,8,.39,rose);stones([[1,11],[2.02,10.41],[2.72,9.61],[3.72,9.11],[4.72,8.8]]);break
   }
   case 34:{
    draw('M3.9 2.31C1.53 7.47 9.51 11.7 13.38 5.26',mist,1.64);
    inset('M3.84 2.22C2.48 7.32 9.19 9.51 13.38 5.26Q9.88 11.04 4.67 7.89Q1.78 5.63 3.84 2.22Z',brass);
    inset(circle(8,5,1.74),slate);spark(8,5,1.46);dot(8,5,.49,rose);
    for(const [x,y] of [[1,6],[2,7],[4,8],[7,1],[11,4],[14,1],[13,8],[6,2],[10,7]])spark(x,y,.33);
    break
   }
   case 35:{
    const p='M2 4L1 7H4L5 5L2 4M5 5L8 4L11 3L13 4';
    pave(2.99,5.54,2.46,2.16,1,-.32,true);pave(12.24,3.42,2.27,1.89,1,.4,true);
    draw(p,slate,.36);draw(p,milk,.16);
    for(const [x,y] of [[2,4],[1,7],[4,7],[5,5],[8,4],[11,3],[13,4]]){
     inset(circle(x,y,.85),slate);spark(x,y,.84,brass);dot(x,y,.23,milk)
    }
    stones([[13,8],[12.2,7.44],[11,7.07],[10.1,6.44],[9,6.2],[8.43,5.42]]);break
   }
   case 36:{
    pave(6.44,1.12,4.77,.71,2);
    for(const r of [3.6,5.76,7.76]){
     arc(6,1.33,r,.73,2.39,blue,1.17);arc(6,1.33,r-.35,.73,2.39,milk,.15,[.17,.24])
    }
    for(const d of [-1,1])cord('M'+(6+d*1.69)+' 3.13l'+d*2.3+' 5.53',rose,.47);
    for(const [x,y] of [[2,4],[10,4],[6,7],[12,8],[1,7]])spark(x,y,.43,brass);
    pave(13.21,4.93,1.47,1.69,2);break
   }
  }
  g.restore()
 }
 return {paint};
})();

// Drift lines follow shared cliff edges and streams across the photo boundaries.
// The cream spine retraces the same step-by-step walks shown in the planner.
const StreetSurface=(()=>{
 function paint(g,m){
  const {raw,roads}=m,spine=new Set(),dir=[1,169,-1,-169];
  const track=points=>{
   for(let j=1;j<points.length;j++){
    const [x,y]=points[j-1],[u,v]=points[j];
    if(x!==u&&y!==v)continue;
    const d=Math.sign(u-x)+169*Math.sign(v-y),end=u+169*v;
    for(let k=x+169*y;k!==end;k+=d)spine.add(k);
    spine.add(end);
   }
  };
  if(m.ridge)for(const s of Stroll.list(m))track(s.path);
  else for(const path of m.autumn?Autumn.routes:RiverValley.routes)track(path[3]);
  const dry=t=>t>='0'&&t<='8',snow=m.ridge;
  const step=k=>dry(raw[k])&&!m.used.has(k)&&!(k%169>=79&&k%169<99&&Math.floor(k/169)>=64&&Math.floor(k/169)<91);
  const dab=(x,y,w,h,c)=>{g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fillStyle=c;g.fill()};
  g.save();
  for(let k=170;k<raw.length-170;k++){
   if(!step(k)||roads.has(k)||spine.has(k))continue;
   const x=k%169,y=Math.floor(k/169),mix=(x*239+y*131+x*y*107)%241/241;
   for(const d of dir){
    const n=raw[k+d],bank=n==='W'||n==='F';
    if(!bank&&!(dry(n)&&n<raw[k]))continue;
    const a=d%169,b=Math.trunc(d/169);
    g.save();g.translate(x+a*.5,y+b*.5);g.rotate(Math.atan2(b,a));
    const t=.15+.2*mix;
    g.fillStyle=bank?'#447a6663':'#55744845';g.fillRect(-t,-.5,t,1.01);
    g.fillStyle=snow?'#f9fff3db':bank?'#d4e598':'#b3d678';g.fillRect(-.105,-.5,.11,1.01);
    if(mix>.35)dab(-.1,mix-.65,t*.52,.17,snow?'#fffef1bd':'#dce78bc5');
    if(mix>.6)dab(-t-.09,.09,.08,.044,'#57836391');
    g.restore();
   }
  }
  // Keep the lane continuous on dry tiles and stop at managed bridge and ramp meshes.
  const network=new Set([...roads,...spine]);
  for(const k of network){
   if(!step(k))continue;
   const x=k%169,y=Math.floor(k/169),main=spine.has(k);
   if(snow&&x>=100&&x<116&&y>=72&&y<84)continue;
   const mix=(x*13+y*83+x*y*7)%17/17;
   const r=main?.44:.36;
   g.fillStyle=main?'#aa8158a3':'#9c805975';
   g.beginPath();g.roundRect(x-r,y-r,r*2,r*2,.16);g.fill();
   for(const d of dir){
    const adj=m.units[m.used.get(k+d)];
    if(!['ramp','bridge'].includes(adj?.kind)&&(!network.has(k+d)||raw[k]!==raw[k+d]))continue;
    const a=d%169,b=Math.trunc(d/169);
    g.fillRect(x-r+Math.min(0,a)*(.51-r),y-r+Math.min(0,b)*(.51-r),r*2+Math.abs(a)*(.51-r),r*2+Math.abs(b)*(.51-r));
   }
   const q=r-.05;
   g.beginPath();g.roundRect(x-q,y-q,2*q,2*q,.12);
   g.fillStyle=main?(mix>.72?'#ffe6b9':'#f7d5a5'):snow?'#e3cfad':'#eaca95';g.fill();
   if(main&&mix>.84)dab(x,y,.115,.115,snow?'#fdfaf3':'#fff1ae');
  }
  g.restore()
 }
 return {paint};
})();

// Shared between the district frames, walking map and album.
const SnowStreets=[
 ['潮埠花坡','车站前沿留一片浅滩。上到伞市，画架和木场顺同一面山坡往上排，坡脚的路通往潮沟。',2,[35,108,39,26],-.21],
 ['隔溪两街','唱片庭在上层，书摊靠在桥西的山脚。沿书廊绕到桥面，过河后沿着水声往花瀑上走。',9,[58,86,47,27],.18],
 ['花扇岭','花圃占山顶，分色台压在扇尖。沿外侧两道短阶下来，花窗和鸭池共用一段退后的屋檐线。',16,[87,37,44,29],-.17],
 ['雪顶邻里','画室、洗衣房和甜品铺沿果园坡逐层降低。万象馆前留出拐弯的平台，坡底接到邮局的蓝门。',21,[111,62,38,35],.21],
 ['一湾三席','先从低岸听水，上阶到临溪茶桌。沿气球小巷往东，再绕过草台的高背，回到林下午餐桌边。',27,[137,82,34,28],-.24],
 ['南岸散场','花束桌和炉灶坐在田园背坡上。收菜后沿台地下到月营，越过星灯吧，海岸留给散场的人。',35,[92,115,58,24],.09]
];
