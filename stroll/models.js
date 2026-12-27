'use strict';
// Local x right, y toward the street, z up. The same meshes are used in both 3D modes.
const StrollMeshes=(()=>{
 const white='#fffaf0',cherry='#f68ba2',lemon='#ffca50',blue='#528dba',sky='#94dfe8',brown='#97563a',honey='#db965b',ink='#553840',pine='#398471',mint='#83be76',red='#d74f52',lilac='#b28bc4',navy='#374d80';
 const cols=new Map(),C=c=>{
  if(!cols.has(c))cols.set(c,[1,3,5].map(n=>parseInt(c.slice(n,n+2),16)/255));
  return cols.get(c)
 },tau=2*Math.PI,cs=Math.cos,sn=Math.sin;
 const palette=[cherry,lemon,white,red,lilac,sky],two=[-1,1];
 function draw(b,x,y,z,o){
  const {label:n,shot,slot,w,h}=o,front=[24,26,28].includes(shot)?-1:1;
  const box=(a,d,k,W,D,H,c,lit=0)=>b.box(x+a*front,y+d*front,z+k,W,D,H,C(c),lit);
  const pot=(a,d,k,r,t,H,c,m=10,lit=0)=>b.ring(x+a*front,y+d*front,z+k,r,t,H,C(c),m,0,lit);
  // Ellipsoids with shared meridians and warm upward lighting.
  function ball(a,d,k,r,c,v=r,q=r,N=7){
   let p=[],X=x+a*front,Y=y+d*front,Z=z+k,base=C(c);
   for(let j=0;j<N;j++)p.push([cs(tau*j/N),sn(tau*j/N)]);
   function pt(j,l){const [dx,dy]=p[j%N],m=Math.sqrt(1-l*l);
     return [X+r*m*dx,Y+q*m*dy,Z+v*l]}
   const cuts=[-1,-.45,.34,.8,1];
   for(let i=0;i<4;i++)for(let j=0;j<N;j++){
    const A=cuts[i],B=cuts[i+1],color=base.map(e=>e*(.73+.104*i-.115*cs(tau*(j+.5)/N+.62)));
    const a=pt(j,A),f=pt(j+1,A),c=pt(j+1,B),d=pt(j,B);
    if(i)b.tri(a,f,c,color);
    if(i<3)b.tri(a,c,d,color);
   }
  }
  function bar(a,d,k,A,D,K,r,c){
   const p=[x+a*front,y+d*front,z+k],q=[x+A*front,y+D*front,z+K];
   const dx=q[0]-p[0],dy=q[1]-p[1],dz=K-k,T=Math.hypot(dx,dy)||1,L=Math.hypot(dx,dy,dz)||1;
   const U=dx||dy?[-dy/T,dx/T,0]:[1,0,0],V=dx||dy?[dz*dx/T/L,dz*dy/T/L,-T/L]:[0,1,0];
   const P=(a,i)=>a.map((v,j)=>v+r*(U[j]*cs(i*tau/6)+V[j]*sn(i*tau/6)));
   for(let i=0;i<6;i++)b.quad(P(p,i),P(p,i+1),P(q,i+1),P(q,i),C(c).map(v=>v*(.88+.11*cs(i*tau/6))));
  }
  const flower=(a,d,k,r,c,flat=false)=>{
   for(let i=0;i<6;i++){
     const l=i*tau/6;
     ball(a+r*.6*cs(l),d+(flat?r*.6*sn(l):0),k+(flat?0:r*.6*sn(l)),r*.46,c,flat?r*.22:r*.5,flat?r*.5:r*.26,5);
   }
   ball(a,d+(flat?0:.16*r),k+(flat?.16*r:0),.34*r,c===lemon?brown:lemon,r*.33,r*.26,6);
  };
  function bouquet(a,d,k,r=.32,c=cherry){
   ball(a,d,k,r,pine,r*.6,r*.9,7);
   for(let j=0;j<3;j++){
    const i=j-1;ball(a+r*i*.58,d+.17*r,k+r*(i?.46:.9),r*.49,j===0&&c!==white?white:c,r*.55,r*.5,6)
   }
   flower(a,d+.73*r,k+r*.42,.53*r,c)
  }
  function tub(a,d,k,r,H,c=honey){
   pot(a,d,k,r*.76,r,H,c);pot(a,d,k+H*.84,r*1.07,r*1.07,H*.18,white);
   pot(a,d,k+H,r*.95,r*.95,.025,brown)
  }
  function legs(W,D,H,c=brown){
   for(let i of two)for(let j of two)box(i*W*.39,j*D*.38,.01,.085,.085,H,c)
  }
  function bench(W,c,back=true){
   legs(W,.72,.45);box(0,0,.44,W,.76,.1,brown);box(0,.015,.54,W*.98,.69,.09,c);
   if(back){box(0,-.31,.61,W,.12,.41,c);box(0,-.31,1.02,W+.04,.17,.06,white)}
  }
  function star(a,d,k,r,c=lemon){
   let point=i=>[x+(a+sn(i*Math.PI/5)*r*(i%2?.45:1))*front,y+d*front,z+k+cs(i*Math.PI/5)*r*(i%2?.45:1)];
   for(let i=0;i<10;i++)b.tri([x+a*front,y+(d+.045)*front,z+k],point(i),point(i+1),C(c),-1);
  }
  const seat=/长椅|方椅|布椅|雪橇椅|露营椅/.test(n);
  const potColor=n.includes('向日葵')?lemon:n.includes('月季')?cherry:n.includes('紫罗兰')?lilac:n.includes('风铃')?sky:n.includes('绿萝')?mint:white;
  if(n.includes('盆栽')){
   tub(0,0,0,.34,.4,shot===23?blue:honey);
   if(n.includes('荷')){pot(0,0,.43,.31,.31,.02,sky);ball(.1,0,.48,.17,mint,.04);flower(-.085,0,.62,.19,cherry)}
   else if(n.includes('向日葵')){bar(0,0,.41,0,0,.99,.03,pine);ball(.14,0,.64,.16,mint,.073);flower(0,0,1,.28,lemon)}
   else bouquet(0,0,.62,.365,potColor);
  }else if(n==='灌木围栏'||n==='石园青苔石'){
   const stone=n.includes('石');
   ball(0,0,.27,.52,stone?'#818f91':pine,.36,.38);
   ball(-.03,0,.53,.46,stone?mint:'#84b462',.2,.35);
   ball(-.1,-.02,.68,.34,white,.093,.26);
  }else if(seat){
   const sled=n.includes('雪橇');
   if(!sled)bench(w-.15,n.includes('露营')?blue:honey,!n.includes('拾穗'));
   if(sled){
    legs(w-.15,.72,.32);box(0,0,.31,w-.15,.76,.095,brown);box(0,0,.405,w-.15,.7,.09,navy);
    box(0,-.31,.45,w-.15,.12,.25,navy);box(0,-.31,.7,w-.13,.17,.05,white);star(0,-.237,.584,.11);
    two.forEach(i=>{box(0,.28*i,.02,1.94,.1,.07,lemon);box(.84*i,0,.48,.1,.67,.15,white)})
   }
  }else if(n==='街角候车亭'){
   bench(1.77,honey);box(0,-.42,.22,1.9,.12,1.65,'#d48e52');
   for(let i of two)box(i*.91,.32,0,.12,.12,1.91,white);
   box(0,0,1.88,2.17,1.15,.18,'#ef9450');ball(0,0,2.05,1.06,white,.25,.54,10);
   box(0,.58,1.96,.75,.08,.35,honey);box(0,.625,1.96,.45,.03,.21,white);
   for(let i of two)ball(.14*i,.66,1.97,.049,ink);
   box(0,-.34,1.18,.8,.05,.39,white);box(0,-.301,1.25,.6,.03,.045,blue);
  }else if(/信息牌|小黑板|画架/.test(n)){
   const pic=n.includes('画架'),sign=n.includes('信息');
   for(let i of two)bar(.34*i,.21,0,.25*i,-.12,1.4,.047,honey);
   box(0,0,.64,.85,.14,.87,honey);box(0,.08,.71,.73,.05,.73,pic?white:pine);
   box(0,.1,.59,.94,.24,.08,brown);
   if(pic){ball(0,.13,.92,.17,mint,.16,.06);flower(-.13,.14,1.13,.146,cherry);flower(.12,.14,1,.12,lemon)}
   else {for(let j=0;j<3;j++)box(.05,.12,.86+.14*j,.44-j*.079,.03,.024,white);if(sign)ball(0,0,1.65,.23,sky,.25,.09)}
  }else if(n.includes('渔船')){
   for(let j=-3;j<4;j++){
    let t=1-Math.pow(j/4,2);
    box(j*.26,0,.1,.27,.94*t,.26,honey);
    for(let i of two){box(j*.26,i*.4*t,.35,.274,.1,.18,white);box(j*.26,i*.4*t,.53,.274,.105,.065,blue)}
    if(j%2===0)box(j*.26,0,.4,.141,t*.8,.06,white);
   }
  }else if(n.includes('渔网')){
   for(let i of two)pot(i*.45,0,0,.046,.046,1.58,honey);
   box(0,0,1.4,1.06,.09,.086,brown);
   for(let i=-3;i<=3;i++){
    bar(i*.14,0,1.4,i*.14,0,.35,.013,white);bar(-.44,0,.9+i*.14,.44,0,.9+i*.14,.013,white)
   }
   ball(.29,.04,1.21,.109,lemon);ball(.14,.05,1.09,.084,red)
  }else if(n.includes('生态')){
   box(0,0,0,.96,.71,.53,honey);box(0,0,.53,.95,.72,.69,'#5bcfd6');box(0,0,1.22,1,.75,.07,brown);
   for(let i of two)box(i*.45,.35,.54,.042,.045,.71,white);
   ball(.045,.367,.89,.17,'#ff9146',.115,.045);ball(.14,.409,.92,.024,ink);ball(-.15,.38,.88,.082,lemon,.115,.02);
   for(let i of [-1,1])ball(i*.31,.36,.68,.05,mint,.14,.03)
  }else if(n.includes('躺椅')){
   for(let i=-3;i<=3;i++){
    box(.182*i,0,.37,.183,1.7,.12,i%2?blue:white);
    box(.182*i,-.81,.47,.183,.1,.61,i%2?blue:white)
   }legs(1.3,1.58,.4);
  }else if(n.includes('木桶')||n.includes('麦草桶')){
   pot(0,0,0,.35,.395,.81,honey);for(let j of [.12,.65])pot(0,0,j,.41,.41,.09,ink);
   if(n.includes('麦草'))for(let i=-2;i<=2;i++)bar(i*.14,0,.8,i*.2,0,1.42-.13*Math.abs(i),.055,lemon);
   else pot(0,0,.81,.35,.35,.045,white)
  }else if(/手推车|小推车|爆米花车/.test(n)){
   const pop=n.includes('爆米'),artist=n.includes('画室'),c=pop?red:artist?blue:honey;
   for(let i of two){ball(.1,i*.36,.25,.24,ink,.24,.06);ball(.1,i*.424,.25,.128,lemon,.128,.031)}
   box(0,0,.38,.94,.72,.33,c);box(0,0,.64,.99,.76,.07,white);bar(-.32,0,.56,-.61,0,1,.047,brown);
   if(pop){
    for(let i of two)box(.4*i,0,.7,.061,.44,.75,lemon);
    for(let i=-2;i<=2;i++){box(.204*i,0,1.4,.205,.83,.15,i%2?white:red);ball(.145*i,0,.81,.14,white)}
    star(0,.38,.55,.14)
   }else if(artist||shot===4)for(let i=-1;i<=1;i++)pot(i*.23,0,.71,.106,.115,.32,artist?palette[i+1]:honey);
   else bouquet(0,0,.84,.32,shot===31?mint:cherry)
  }else if(n.includes('圆桌')||n.includes('圆凳')||n.includes('花垫椅')||n.includes('茶几')){
   const table=n.includes('桌')||n.includes('茶几'),r=n.includes('圆桌')?.87:.44,H=table?.66:.39;
   pot(0,0,0,r*.65,r*.42,H,white);
   if(n.includes('花垫'))flower(0,0,H,.43,lemon,true);
   else{pot(0,0,H,r*.98,r,.14,n.includes('茶几')?sky:red,14);
    for(let i=0;i<6;i++)pot(cs(i*tau/6)*r*.69,sn(i*tau/6)*r*.69,H+.14,.09*r,.09*r,.008,white);
    if(table){pot(0,0,.81,.23,.29,.14,white);pot(0,0,.95,.24,.24,.02,cherry);ball(.06,.03,.98,.076,red)}
   }
  }else if(n.includes('猫猫凳')){
   ball(0,0,.31,.4,white,.3);ball(0,-.23,.7,.34,'#f9c685',.31,.205);
   for(let i of two){pot(.205*i,-.23,.89,.13,.01,.19,honey);ball(.135*i,-.036,.72,.034,ink)}
   ball(0,-.013,.645,.037,cherry)
  }else if(n.includes('棋盘')){
   legs(.8,.8,.52);box(0,0,.51,.945,.945,.12,honey);
   for(let i=-3;i<=3;i++) {box(.12*i,0,.634,.012,.74,.012,brown);box(0,.12*i,.634,.74,.012,.012,brown)}
   for(const [a,d]of [[0,0],[1,1],[-2,1],[1,-1],[0,-2],[-1,1],[2,0],[1,2]])pot(a*.12,d*.12,.64,.05,.052,.042,(a+d)%2?white:ink)
  }else if(n.includes('留声机')){
   legs(.83,.68,.4);box(0,0,.34,.88,.69,.27,brown);box(0,0,.61,.94,.73,.07,honey);pot(0,.09,.68,.268,.268,.043,ink);pot(0,.09,.724,.088,.088,.013,red);
   bar(.28,-.17,.68,.28,-.17,1.21,.05,lemon);
   for(let j=0;j<12;j++){
    const P=i=>[x-.04+.43*cs(i*tau/12),y+.27,z+1.34+.43*sn(i*tau/12)];
    b.tri([x+.28,y-.19,z+1.2],P(j),P(j+1),C(j%2?lemon:'#df913a'))
   }
   ball(.12,.054,1.243,.085,brown,.075,.025)
  }else if(n.includes('吊椅')||n.includes('秋千')){
   const W=w-.18;
   for(let i of two){
    bar(i*W*.5,-.16,0,i*W*.48,-.16,1.82,.06,pine);
    bar(i*W*.38,0,.54,i*W*.38,-.12,1.82,.025,lemon)
   }
   box(0,-.13,1.8,W+.17,.16,.1,brown);
   box(0,-.13,1.89,W+.22,.22,.07,white);
   box(0,0,.46,W*.83,.56,.11,honey);box(0,-.22,.52,W*.82,.1,.41,honey);
   ball(0,.033,.6,.32,w===1?lilac:lemon,.095,.23);flower(0,-.144,.84,.179,white)
  }else if(/雪怪|雪嘎嘎|雪啾啾/.test(n)){
   const big=n.includes('怪'),duck=n.includes('嘎嘎'),c=duck?'#ffdb74':white;
   const H=big?1.06:.61,R=big?.475:.3;
   ball(0,0,H*.53,R,c,H*.54,R*.77,10);ball(0,0,H,R,c,R*.89,R*.82,10);
   for(let i of two){
    ball(i*R*.35,R*.752,H+.02,R*.085,ink,R*.111,R*.05);
    ball(i*R*.57,R*.662,H-.049,R*.117,cherry,R*.07,R*.04);
    ball(i*R*.84,0,H*.54,R*.25,big?'#d1e9fc':white,R*.5,R*.36);
    ball(i*R*.42,.041,.082,.113,big?blue:'#ed9439',.073,.15);
    if(big)pot(i*.26,0,1.36,.089,.02,.192,lemon)
   }
   ball(0,R*.82,H-.03,R*(big?.14:.33),big?navy:'#eb8c38',R*.135,R*.22);
   if(big){pot(0,0,.748,.419,.433,.12,blue);if(shot===8){box(0,.34,.31,.52,.14,.31,pine);box(0,.34,.624,.487,.11,.026,white)}else star(0,.445,.79,.125)}
  }else if(n.includes('拱门')){
   const snow=n.includes('雪丘'),c=snow?blue:pine;
   for(let i of two)box(i*1.29,0,0,.27,.32,1.6,c);
   for(let j=0;j<=12;j++){
    const a=1.29*cs(j*Math.PI/12),k=1.53+1.04*sn(j*Math.PI/12);
    ball(a,0,k,.257,c,.254,.18);ball(a,0,k+.149,.234,white,.163,.19);
    if(j%2===0){if(snow)star(a,.203,k,.117,white);else flower(a,.154,k,.201,j%4?cherry:white)}
   }
   if(snow)star(0,.22,2.74,.31,lemon)
  }else if(n.includes('花叶伞')||n.includes('落地灯')){
   const lamp=n.includes('灯'),R=lamp?.425:.81;
   pot(0,0,.01,.29,.21,.13,honey);pot(0,0,.12,.042,.042,1.63,honey);
   if(lamp)ball(0,0,1.52,.169,lemon);
   for(let i=0;i<10;i++){
    const a=cs(i*tau/10),d=sn(i*tau/10);
    ball(a*R*.53,d*R*.53,1.71,R*.51,lamp?red:shot===1?cherry:'#ffe48b',.18,R*.51)
   }
   pot(0,0,1.72,R*.82,.193,.17,lamp?red:shot===1?cherry:lemon);ball(0,0,1.896,.184,lemon,.125)
  }else if(n.includes('风车')){
   pot(0,0,0,.3,.17,1.4,white);
   pot(0,0,1.4,.247,0,.29,red);
   for(let i of two)bar(i*.473,.26,.82,-i*.47,.26,1.761,.069,honey);
   ball(0,.25,1.28,.105,lemon)
  }else if(/水壶|浇水壶/.test(n)){
   pot(0,0,.01,.26,.272,.48,blue);bar(.15,0,.29,.455,0,.601,.054,blue);ball(.45,0,.61,.092,white);bar(-.216,0,.49,.149,0,.74,.035,honey);flower(0,.27,.24,.144,white)
  }else if(/流水池|流水台|洗衣盆|火炉/.test(n)){
   const fire=n.includes('火'),bamboo=n.includes('竹');
   tub(0,0,0,.439,.435,fire?ink:bamboo?'#819c9b':honey);
   pot(0,0,.469,.388,.388,.018,fire?'#ff7322':sky,14,-1);
   if(fire){for(let i=-1;i<=1;i++)pot(i*.14,0,.47,.157,.008,i?.28:.42,lemon,7,-1)}
   else if(bamboo){pot(0,-.324,0,.091,.09,1.25,pine);bar(0,-.32,1.13,0,.075,.98,.081,mint);pot(0,.08,.48,.02,.027,.47,sky)}
   else if(n.includes('流水')){
    pot(0,0,.48,.115,.071,.52,white);
    pot(0,0,.88,.199,.334,.11,honey);pot(0,0,.994,.27,.27,.03,sky);
    for(let i of two)pot(.282*i,0,.46,.018,.02,.54,sky);
    flower(0,0,1.12,.165,n.includes('向日葵')?lemon:cherry)
   }else for(let i of two)ball(i*.19,0,.55,.153,white,.119)
  }else if(n.includes('地砖')||n.includes('地毯')){
   const rug=n.includes('毯'),c=rug?navy:n.endsWith('哆')?cherry:n.endsWith('咪')?sky:mint;
   box(0,0,.016,w*.964,h*.964,.038,white);box(0,0,.056,w*.875,h*.875,.013,c);
   if(rug){for(let i of two)flower(i*.54,.38*i,.079,.29,lemon,true)}
   else for(let i=-1;i<=1;i++)pot(.17*i,i?0:-.09,.071,.137,.14,.02,white);
  }else if(/星球仪|研究仪/.test(n)){
   pot(0,0,0,.34,.22,.12,honey);pot(0,0,.117,.068,.069,.61,lemon);
   if(n.includes('星球')){
    ball(0,0,1,.391,blue);pot(0,0,.937,.416,.421,.052,lemon);star(0,.365,1.12,.126);
    for(let i of two)bar(i*.32,0,.68,i*.32,0,1.38,.023,lemon)
   }else{
    for(let i of two)bar(.34*i,.15,0,0,0,.94,.043,honey);
    bar(-.36,0,.89,.35,0,1.43,.13,navy);bar(.26,0,1.36,.36,0,1.44,.157,lemon);ball(.36,0,1.44,.117,sky)
   }
  }else if(n.includes('邮筒')){
   pot(0,0,.01,.399,.367,.127,ink);pot(0,0,.12,.29,.314,1.09,red,14);pot(0,0,1.2,.36,.36,.115,red);ball(0,0,1.298,.351,white,.134);
   box(0,.308,.966,.376,.036,.092,ink);box(0,.323,.556,.24,.046,.214,white);box(0,.352,.579,.17,.012,.057,red)
  }else if(n.includes('影院')){
   for(let i of two)box(i*1.39,0,0,.111,.164,2.55,brown);
   box(0,0,.61,2.781,.135,1.857,ink);box(0,.076,.702,2.622,.04,1.677,navy,-1);
   ball(.64,.121,1.839,.278,'#ffeab7',.276,.035,14);
   ball(-.657,.123,.91,.639,blue,.368,.013);ball(.394,.129,.886,.896,'#6475aa',.26,.015);
   for(let i=-2;i<=2;i++)star(i*.381,.131,1.8+cs(i*2)*.27,.076,white);
   for(let i=-4;i<=4;i++)ball(.332*i,.076,2.477+.009*i*i,.066,lemon)
  }else if(n.includes('帐篷')){
   const p=(a,d,k)=>[x+a,y+d,z+k];
   for(let i of two){
    b.quad(p(.89*i,.84,0),p(.89*i,-.84,0),p(0,-.84,1.78),p(0,.84,1.78),C(i<0?navy:blue));
    b.tri(p(.89*i,.84,0),p(.54*i,.84,0),p(0,.84,1.78),C(blue));
    bar(.93*i,.85,0,-.11*i,.85,1.994,.041,honey);
    for(let j=1;j<=3;j++)star(i*(.14*j+.079),.865,1.48-.34*j,.082)
   }
   b.tri(p(-.87,-.81,0),p(.87,-.81,0),p(0,-.81,1.78),C('#ffc468'),-1);
   ball(0,0,.16,.504,lemon,.18,.535)
  }else if(n.includes('气球')){
   for(let j=-1;j<=1;j++){
    const k=j?1.37:1.8;
    bar(0,0,.08,.25*j,0,k,.012,brown);ball(.25*j,0,k,.242,[sky,cherry,lemon][j+1],.302)
   }
   pot(0,0,.02,.19,.14,.14,honey)
  }else if(n.includes('星灯')||n.includes('星围栏')){
   box(0,0,.01,.471,.455,.116,navy);box(0,0,.117,.409,.398,.528,lemon,-1);
   box(0,0,.648,.467,.425,.089,navy);star(0,.212,.39,.19,white);
  }else if(n.includes('麦草垛')||n.includes('营养土袋')){
   const straw=n.includes('草');
   for(let i=0;i<(straw?3:1);i++){
    const a=i===2?0:(i-.5)*.84,k=i===2?.593:.02;
    ball(straw?a:0,0,k+.29,.468,straw?lemon:mint,.329,.409);box(straw?a:0,.392,k+.1,.058,.051,.37,brown)
   }
  }else if(n.includes('松树')){
   pot(0,0,0,.13,.12,.5,brown);
   for(let j=0;j<3;j++){pot(0,0,.3+j*.414,.535-j*.086,.018,.777,pine);pot(0,0,.621+j*.414,.349-j*.06,.012,.494,white)}
  }else if(/蔬菜篮|花满篮|种植箱|种子箱/.test(n)){
   tub(0,0,0,.421,.433);
   if(n.includes('花'))bouquet(0,0,.68,.366);
   else for(let i=-1;i<=1;i++)ball(.201*i,0,.536,.176,[red,mint,lemon][i+1],.195);
  }else{
   const book=/书架|书柜|报刊/.test(n),desk=n.includes('书桌'),rack=/架|柜/.test(n),cake=n.includes('甜品');
   const top=book||rack?1.34:.76; legs(.91*w,.776,top);
   for(const k of (rack||book?[.24,.74,1.24]:[top])){
    box(0,0,k,.94*w,.762,.083,cake?cherry:honey);
    if(book&&k<1)for(let j=-2;j<=2;j++)box(.141*j,0,k+.084,.13,.363,.274+.05*(j%2),palette[j+2]);
    else if(desk){box(0,.024,k+.087,.56,.346,.026,white);pot(.622,0,k+.091,.076,.076,.184,blue);bar(.629,0,k+.252,.81,0,k+.62,.022,white)}
    else if(cake){pot(0,0,k+.083,.33,.32,.154,white);ball(0,0,k+.277,.111,red)}
    else if(!book)bouquet(0,0,k+.199,.238,shot===13?lemon:cherry)
   }
  }
 }
 return {draw};
})();

