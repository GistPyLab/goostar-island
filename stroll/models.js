'use strict';
// Local x right, y toward the street, z up. The same meshes are used in both 3D modes.
const StrollMeshes=(()=>{
 const white='#fffaf0',cherry='#f68ba2',lemon='#ffca50',blue='#528dba',sky='#94dfe8',brown='#97563a',honey='#db965b',ink='#553840',pine='#398471',mint='#83be76',red='#d74f52',lilac='#b28bc4',navy='#374d80';
 const cols=new Map(),C=c=>{
  if(!cols.has(c))cols.set(c,[1,3,5].map(n=>parseInt(c.slice(n,n+2),16)/255));
  return cols.get(c)
 },tau=2*Math.PI,cs=Math.cos,sn=Math.sin;
 const palette=[cherry,lemon,white,red,lilac,sky],two=[-1,1];
 // Turn the complete silhouette around its occupied centre, including details.
 function draw(b,x,y,z,o){
  const r=o.turn||0;
  if(!r)return shape(b,x,y,z,o);
  const sn=[0,1,0,-1][r],cs=[1,0,-1,0][r];
  const pt=([a,d,k])=>[x+(a-x)*cs-(d-y)*sn,y+(a-x)*sn+(d-y)*cs,k];
  shape({
   box:(a,d,k,w,h,...args)=>b.box(...pt([a,d,k]),r%2?h:w,r%2?w:h,...args),
   ring:(a,d,k,...args)=>b.ring(...pt([a,d,k]),...args),
   tri:(a,d,e,...args)=>b.tri(pt(a),pt(d),pt(e),...args),
   quad:(a,d,e,f,...args)=>b.quad(pt(a),pt(d),pt(e),pt(f),...args)
  },x,y,z,r%2?{...o,w:o.h,h:o.w}:o)
 }
 function shape(b,x,y,z,o){
  const {label:n,shot,slot,w,h}=o,front=!o.garden&&[24,26,28].includes(shot)?-1:1;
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
  if(o.garden&&n==='塔法花树'){
   pot(0,0,0,.21,.128,1.98,brown,7);
   const tint=(slot+shot)%3?'#6fa25a':'#62935c';
   for(let j=-1;j<5;j++){
    const i=j*tau/5,a=j<0?0:.71*cs(i),d=j<0?0:.71*sn(i),k=j<0?2.83:2.03+.18*sn(2*i),r=j<0?1.11:.871;
    ball(a,d,k,r,j%2?tint:'#80ab57',r*1.04,r,8);
    ball(a,d,k+r*.735,r*.82,white,r*.385,r*.8,9);
    for(let j=0;j<3;j++){
     const t=j*tau/3+i;
     ball(a+.527*r*cs(t),d+.527*r*sn(t),k+r*.72,r*.33,white,r*.26,r*.346,6);
    }
    if(j<=2){
     flower(a-.14,d+r*.93,k+.16,.182,cherry);flower(a+.253,d+r*.81,k+.39,.15,'#ffccba')
    }
   }
  }else if(o.garden&&n==='杉树'){
   pot(0,0,.01,.17,.13,2,brown);
   for(let i=0;i<4;i++){
    const k=.82+.61*i,R=1.05-i*.145;
    pot(0,0,k,R,.12,1.28,i%2?'#367963':pine,10);
    pot(0,0,k+.46,R*.84,i<3?.18:.025,.92,white,10);
    for(let j=-1;j<3;j++)ball(R*.63*sn(1.53*j),R*.65*cs(1.53*j),k+.49,R*.27,white,.205,R*.28,6)
   }
  }else if(o.garden&&n==='花卉'){
   bouquet(0,0,.33,.49,[cherry,white,lemon,lilac][(shot+slot)%4]);
   flower(-.21,.29,.33,.152,white);
  }else if(o.garden&&n==='灌木围栏'){
   const c=(x+y)%3?'#679457':'#7da059';
   ball(0,0,.32,.634,c,.441,.627,8);
   ball(0,0,.637,.51,'#91b86c',.202,.53,7);
   ball(-.036,-.02,.761,.491,white,.14,.489,8);
   if(shot===22){
    for(let d of two){
     ball(.249*d,.31,.468,.307,c,.294,.285,8);
     ball(.267*d,.293,.665,.264,white,.124,.251,8)
    }
   }
   if(slot%3===1||shot===22&&slot%2)flower(.04,.57,.527,.164,(shot+slot)%3?cherry:white);
  }else if(o.garden&&n==='毛绒天空沙发'){
   legs(2.61,.79,.224,honey);
   const denim='#78add2',linen='#ffedcf';
   box(0,0,.21,2.7,.94,.42,denim);
   for(let i=-4;i<=4;i++){
    box(i*.267,.053,.624,.272,.769,.1,i%2?linen:'#b2d8ea');
    box(i*.267,-.36,.67,.27,.25,.64,i%2?linen:denim);
   }
   for(const i of two){
    ball(.63*i,-.36,1.187,.76,denim,.285,.19,10);
    ball(1.236*i,0,.731,.234,denim,.384,.535,9);
    ball(.776*i,.01,1.015,.342,'#ffa7b0',.338,.178,9);
    flower(.776*i,.178,1.035,.153,white)
   }
  }else if(o.garden&&n==='灿烂星露营箱'){
   box(0,0,.025,.886,.715,.512,honey);box(0,0,.55,.927,.75,.142,'#f9c564');
   for(const i of two){box(.305*i,0,.056,.075,.765,.643,white);box(.084*i,.38,.34,.07,.044,.145,lemon)}
   box(0,0,.709,.51,.3,.061,white);ball(0,0,.779,.061,red,.021)
  }else if(o.garden&&shot===22&&n.includes('地砖')){
   const tint=['#9ccfe5','#69bbae','#b8deef'][slot-3];
   // The cloud is inset paving. The interactive music tile stays on its single cell.
   for(const [a,d,r] of [[0,-.18,.797],[-.86,.08,.54],[.86,.08,.54],[0,.21,.484]]){
    pot(a,d,.004,r+.117,r+.117,.014,white,22);
    pot(a,d,.021,r,r,.009,tint,22)
   }
   for(let j=-1;j<=1;j++){
    const a=.602*j,d=j?.053:-.282;
    const starPoint=k=>[x+a+.202*sn(k*Math.PI/5)*(k%2?.49:1),y+d-.202*cs(k*Math.PI/5)*(k%2?.49:1),z+.036];
    for(let i=0;i<10;i++)b.tri([x+a,y+d,z+.077],starPoint(i),starPoint(i+1),C(slot===4||j===0?lemon:white),-1)
   }
  }else if(o.garden&&n.includes('秋千')){
   for(let i of two){
    for(let j of two)bar(i*.928,j*.45,0,i*.846,0,2.18,.083,'#70a980');
    bar(i*.595,0,.624,i*.71,0,2.14,.031,'#ffd878');
    ball(i*.869,0,2.156,.15,white);flower(i*.868,.14,2.13,.148,lemon);
   }
   box(0,0,2.067,1.82,.21,.15,mint);box(0,0,2.23,1.813,.24,.082,white);
   for(let i=-3;i<=3;i++){
    const c=i%2?white:sky;
    box(i*.18,0,.52,.181,.64,.119,c);box(i*.18,-.252,.638,.181,.098,.433,c)
   }
   star(0,-.19,.89,.164)
  }else if(n.includes('盆栽')){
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
   if(o.garden){
    pot(0,0,.002,.538,.534,.074,'#e1cfaf',20);
    pot(0,0,.074,.467,.447,.063,white,20);
    pot(0,0,.135,.424,.414,.142,ink,20);
    pot(0,0,.268,.346,.351,1.122,'#d84947',20);
    pot(0,0,1.39,.393,.409,.118,'#e95551',20);
    ball(0,0,1.51,.416,red,.269,.422,12);
    ball(-.028,-.019,1.644,.376,white,.186,.394,13);
    box(0,.343,1.103,.443,.049,.181,'#bc3937');box(0,.365,1.151,.365,.04,.085,ink);
    box(0,.351,.569,.341,.047,.237,white);
    for(let j of two)bar(j*.168,.377,.788,0,.377,.672,.012,honey);
    return
   }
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
 // The blue-door house occupies the existing 5 × 5 home footprint. The roof
 // is one continuous curved shell with a rolled snow lip, not a terrain arch.
 function postHouse(b,x,y,z,w,h){
  const wide=w*.465,depth=h*.455,Y=y+depth,shell='#619ac8',trim='#f5d9a4';
  const part=(a,d,k,W,D,H,c,m)=>b.box(x+a,y+d,z+k,W,D,H,c,m);
  const pt=(a,d,k)=>[x+a,y+d,z+k];
  part(0,0,0,2*wide+.18,depth*2+.18,.262,'#c8874b');
  part(0,0,.26,2*wide,depth*2,1.925,shell);
  for(let i=-8;i<=8;i++){
   const dx=i*wide/8.6;part(dx,depth,.28,wide*.111,.047,1.904,i%2?'#73a7d9':'#81afdc')
  }
  part(0,0,.244,wide*2+.053,depth*2+.107,.179,trim);
  for(const j of two){
   part(j*wide*.965,depth,.38,.125,.122,1.877,trim);
   part(j*wide*.729,depth,1.084,.78,.123,.936,white);
   part(j*wide*.729,depth+.091,1.132,.62,.06,.789,'#ffcf6f',-1);
   part(j*wide*.729,depth+.126,1.124,.061,.044,.816,white);
   part(j*wide*.729,depth+.126,1.502,.698,.044,.061,white);
   part(j*wide*.729,depth+.092,1.013,.875,.245,.091,trim);
   part(j*wide*.729,depth+.097,1.087,.873,.23,.045,white);
  }
  const arch=(rad,k,dy,col,m=0)=>{
   part(0,depth+dy,.26,2*rad,.069,k-.26,col,m);
   const at=j=>pt(rad*cs(Math.PI*j/24),depth+dy+.035,k+rad*sn(Math.PI*j/24));
   for(let i=0;i<24;i++)b.tri(pt(0,depth+dy+.035,k),at(i),at(i+1),C(col),m);
  };
  const roof=dx=>2.188+1.956*Math.exp(-Math.pow(dx/1.497,2));
  const span=wide+.337;
  for(let i=-24;i<24;i++){
   const a=span*i/24,t=span*(i+1)/24;
   const A=roof(a),T=roof(t),c=C(i%2?'#85abda':'#88b2e2');
   for(let d of [-depth,depth]){
    b.quad(pt(a,d,2.17),pt(t,d,2.17),pt(t,d,T+.04),pt(a,d,A+.04),c);
   }
   const curve=(u,j)=>{
    const v=j/24,edge=Math.max(0,Math.abs(v)-.83)/.17;
    return pt(u,v*(depth+.34+.058*cs(u*4.47)),roof(u)+.075+.417*Math.sqrt(1-v*v)-.13*edge-.079*cs(u*4.2)*edge);
   };
   for(let k=-24;k<24;k++){
    const tint=.923+.056*cs(a*1.14-.65)+.02*sn(k*.132);
    b.quad(curve(a,k),curve(t,k),curve(t,k+1),curve(a,k+1),[tint*1.04,tint*1.043,tint*1.01]);
   }
   for(let j of two){
    const u=curve(a,24*j),v=curve(t,24*j);
    const lip=(p,d,dz)=>[p[0],p[1]+j*d,p[2]+dz];
    b.quad(u,v,lip(v,-.085,-.096),lip(u,-.085,-.096),C('#f4e5bf'));
    b.quad(lip(u,-.085,-.096),lip(v,-.085,-.096),pt(t,j*depth,T-.048),pt(a,j*depth,A-.048),C('#8c674d'));
   }
  }
  arch(1.134,1.93,.069,white);arch(1.022,1.927,.142,navy);
  arch(.86,1.909,.204,'#6893c1');arch(.767,1.897,.278,'#fff3d5');
  for(let j=-3;j<=3;j++)part(j*.203,depth+.317,.33,.019,.013,1.31,'#e5d5b7');
  const circle=(r,z0,d,c)=>{
   const P=j=>pt(r*cs(j*tau/24),depth+d,z0+r*sn(j*tau/24));
   for(let i=0;i<24;i++)b.tri(pt(0,depth+d,z0),P(i),P(i+1),C(c),-1)
  };
  circle(.481,1.924,.33,'#d76874');circle(.384,1.924,.344,'#ffdc7b');
  part(0,depth+.36,1.886,.852,.034,.086,'#ce676d');part(0,depth+.36,1.51,.084,.034,.81,'#ce676d');
  part(-.558,depth+.343,1.047,.091,.087,.288,'#de5769');
  b.ring(x-.559,Y+.39,z+1.263,.092,.092,.133,lemon,10);
  part(0,depth+.357,.004,2.43,.66,.17,'#dfb97d');part(0,depth+.297,.163,2.1,.503,.127,white)
 }
 // Facade studies for the eleven existing footprints. Theme colours and
 // emblems are visual shorthand and do not allocate extra furniture.
 const houses={
  '01':['#c35648','#ffdfbc','mushroom','bell'],
  '02':['#cf7a37','#fef0b6','sun','gable'],
  '03':['#408a82','#b1dada','duck','wave'],
  '04':['#678dc0','#d2e2f5','bubble','round'],
  '05':['#498a7c','#ffebc3','pinwheel','offset'],
  '06':['#417669','#f4d69c','check','gable'],
  '07':['#457a94','#f6dbb5','canvas','offset'],
  '08':['#d88070','#ffe4c6','cat','bell'],
  '09':['#527b64','#dddeba','drop','wave'],
  '10':['#764d78','#e5c7be','record','round'],
  '馆':['#3b588a','#bfd2eb','orbit','dome']
 };
 function cottage(b,x,y,z,w,h,id){
  if(!houses[id])return false;
  const [accent,wall,emblem,style]=houses[id],R=w*.453,D=h*.447,H=2.45;
  const side=(u,v,t)=>[x+u,y+v,z+t],front=(u,t,a=0)=>side(u,D+a,t);
  const block=(u,v,t,W,L,T,c,lit=0)=>b.box(...side(u,v,t),W,L,T,C(c),lit);
  const quad=(a,d,e,f,t)=>b.quad(a,d,e,f,C(t));
  const disk=(u,t,r,c,p=.146,q=r,lit=0)=>{
   for(let i=0;i<20;i++){
    const pt=j=>front(u+r*cs(j*tau/20),t+q*sn(j*tau/20),p);
    b.tri(front(u,t,p),pt(i),pt(i+1),C(c),lit)
   }
  };
  const starFace=(u,t,r,c,p)=>{
   const pt=j=>front(u+r*sn(j*tau/10)*(j%2?.46:1),t+r*cs(j*tau/10)*(j%2?.46:1),p);
   for(let j=0;j<10;j++)b.tri(front(u,t,p),pt(j),pt(j+1),C(c))
  };
  const rim='#ffedca',window='#ffc568';
  block(0,0,-.07,R*2+.22,D*2+.21,.35,honey);
  block(0,0,.26,R*2,D*2,H-.26,wall);
  for(let j=-9;j<=9;j++)block(R*j/9.5,D,.29,R*.2,.045,2.17,j%2?wall:rim);
  for(const dir of two){
   block(dir*(R-.063),D,.26,.166,.18,2.19,accent);
   for(let j of [-1,1]){
    const u=dir*R;
    block(u,j*1.21,.96,.09,1.33,1.14,accent);block(u+.05*dir,j*1.21,1.03,.08,1.15,.96,window,-1);
    block(u+.1*dir,j*1.21,1.04,.046,.081,.95,white);block(u+.1*dir,j*1.21,1.46,.04,1.22,.081,white)
   }
   block(dir*R,0,2.14,.19,2*D,.21,accent)
  }
  const form=u=>{
   const k=Math.abs(u);
   if(style==='round')return 1.91*Math.sqrt(Math.max(0,1-k*k*.96));
   if(style==='bell')return .11+2.06*(1-k*k)*(1-k*k);
   if(style==='wave')return .26+1.47*(1-k*k)+.26*sn(u*5.3);
   if(style==='offset')return .09+1.96*Math.min((u+1)/.71,(1-u)/1.29);
   if(style==='dome')return .75+1.15*Math.sqrt(Math.max(0,1-k*k));
   return .095+2.13*(1-k)
  };
  for(let j=0;j<36;j++){
   const u=j/18-1,v=u+1/18;
   for(const s of two){
    const a=side(u*R,s*D,H+form(u)),d=side(v*R,s*D,H+form(v));
    quad(side(u*R,s*D,H-.01),a,d,side(v*R,s*D,H-.01),accent)
   }
   const roof=(u,f,d=0)=>side(u*(R+.22),f*(D+.26),H+form(u)+d);
   const snow=(u,f)=>side(u*(R+.23),f*(D+.294+.037*cs(u*19)),H+form(u)+.2+.19*(1-f*f)+.043*sn(7*u+f*3.6));
   for(const f of two){
    quad(roof(u,f,-.11),roof(v,f,-.11),snow(v,f),snow(u,f),rim);
    quad(roof(u,f,.068),roof(v,f,.068),snow(v,f),snow(u,f),white)
   }
   for(let k=-3;k<3;k++)quad(snow(u,k/3),snow(v,k/3),snow(v,(k+1)/3),snow(u,(k+1)/3),u<-.6?'#e2eafa':u<.4?'#f6f5ef':white);
   if(j%2===0)b.ring(...roof(u,1,.16),.145,.097,.143,C(white),8);
  }
  for(const i of two){
   const px=i*R*.66;
   block(px,D+.05,.87,.91,.12,1.1,accent);block(px,D+.131,.954,.754,.051,.925,window,-1);
   block(px,D+.16,.93,.062,.036,.99,white);block(px,D+.16,1.37,.78,.039,.065,white);
   block(px,D+.11,.797,1.01,.31,.128,accent);block(px,D+.14,.931,1,.31,.071,white);
   if(['sun','cat','mushroom','bubble','canvas'].includes(emblem)){
    for(let j=-2;j<=2;j++){
     const p=px+j*.213,c=j%2?rim:accent;
     quad(front(p-.108,2.28,.05),front(p+.108,2.28,.05),front(p+.108,2.08,.43),front(p-.108,2.08,.43),c);
     disk(p,2.053,.11,c,.439,.12)
    }
   }else{
    for(let j of two)block(px+.462*j,D+.146,.96,.143,.047,.916,accent);
    block(px,D+.08,1.99,1.12,.25,.115,accent);block(px,D+.08,2.103,1.15,.255,.06,white)
   }
  }
  for(let [r,c,d] of [[.713,white,.123],[.619,accent,.172],[.521,emblem==='check'?ink:woodTint(emblem),.213]]){
   block(0,D+d-.034,.225,2*r,.068,1.387,c);disk(0,1.61,r,c,d)
  }
  block(0,D+.19,.225,.049,.066,1.86,rim);
  disk(0,1.529,.335,rim,.237);disk(0,1.529,.282,window,.242,.282,-1);
  block(0,D+.247,1.246,.053,.03,.57,accent);block(0,D+.249,1.49,.57,.03,.053,accent);
  disk(-.35,.926,.068,lemon,.28);block(0,D+.264,.012,1.66,.59,.169,honey);block(0,D+.222,.176,1.47,.48,.114,rim);
  const t=emblem==='pinwheel'?2.92:3.074;
  disk(0,t,.605,rim,.12);disk(0,t,.53,emblem==='drop'?pine:accent,.125);
  switch(emblem){
   case 'record':
    for(let j=0;j<6;j++)disk(0,t,.507-.062*j,[ink,navy,ink,navy,red,lemon][j],.151+j*.006);
    block(.261,D+.213,t-.1,.049,.04,.51,lemon);disk(.244,t-.337,.072,lemon,.243);break;
   case 'pinwheel':
    for(let i=0;i<4;i++){
     const p=(a,d)=>front(a*cs(i*tau/4)-d*sn(i*tau/4),t+a*sn(i*tau/4)+d*cs(i*tau/4),.22);
     quad(p(0,0),p(.066,.49),p(.365,.386),p(.185,.04),i%2?lemon:white)
    }disk(0,t,.11,red,.241);break;
   case 'orbit':
    disk(0,t,.37,sky);disk(0,t,.153,lemon,.17);
    for(let i=0;i<33;i++){const a=i*tau/33;disk(.5*cs(a),t+.28*cs(a)+.13*sn(a),.032,white,.21)}
    starFace(.35,t+.27,.163,lemon,.25);break;
   case 'cat':
    for(const i of two)b.tri(front(.144*i,t+.16,.18),front(.326*i,t+.381,.18),front(.38*i,t,.18),C(white));
    disk(0,t-.02,.37,white,.19,.31);for(let i of two)disk(.155*i,t-.019,.044,ink,.2);disk(0,t-.109,.047,cherry,.202);break;
   case 'sun':
    for(let j=0;j<9;j++)disk(.316*cs(j*tau/9),t+.316*sn(j*tau/9),.145,lemon);
    disk(0,t,.219,brown,.185);break;
   case 'mushroom':
    disk(0,t-.14,.165,rim,.153,.261);disk(0,t+.116,.401,red,.16,.229);
    for(const i of [-1,0,1])disk(.204*i,t+.2-.091*i*i,.067,white,.197);break;
   case 'bubble':
    for(let [u,m,r] of [[.1,.13,.263],[-.218,-.12,.147],[.151,-.281,.093]]){disk(u,t+m,r,sky,.201);disk(u-r*.35,t+m+r*.42,r*.22,white,.214)}break;
   case 'check':
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)block(.221*i,D+.172,t-.11+.22*j,.22,.03,.22,(i+j)%2?ink:white);break;
   case 'duck':
    disk(-.156,t+.142,.182,lemon,.185);disk(.037,t-.131,.342,lemon,.199,.177);disk(-.314,t+.095,.122,honey,.22,.07);disk(-.21,t+.18,.035,ink,.224);break;
   case 'canvas':
    disk(0,t,.424,rim,.151,.323);
    for(let [i,c] of [pine,red,blue,lemon].entries())disk((i-1.56)*.166,t+.144*sn(i*1.6),.079,c,.19);break;
   case 'drop':
    b.tri(front(0,t+.41,.181),front(-.245,t-.061,.181),front(.245,t-.061,.181),C(sky));
    disk(0,t-.105,.251,sky,.184);disk(-.082,t-.095,.087,white,.197);break
  }
  return true
 }
 function woodTint(id){return ['bubble','duck','drop','pinwheel'].includes(id)?'#47897d':['cat','mushroom'].includes(id)?'#bd6457':'#916348'}

 // Stock on the built-in stall ledge is part of the stand's model.
 function stall(b,x,y,z,name){
  const a=({'书摊':navy,'手作摊':lilac,'迎宾摊':cherry,'果篮摊':red,'早花':pine,'种子':'#94af61','切花':'#d47147','花茶摊':'#427d70','热饮摊':'#a9504b','节庆摊':blue})[name]||pine;
  const book=name==='书摊',pots=/饮|茶|种子/.test(name);
  const part=(u,v,t,...rest)=>b.box(x+u,y+v,z+t,...rest);
  const ring=(u,v,t,...rest)=>b.ring(x+u,y+v,z+t,...rest);
  part(0,0,.09,3.14,1.61,.92,brown);part(0,0,.94,3.36,1.84,.19,honey);
  for(let j=-5;j<=5;j++)part(j*.28,.81,.12,.26,.06,.81,a);
  for(const u of two){part(u*1.47,0,0,.16,.18,2.53,brown);ring(u*1.47,0,2.61,.144,.089,.28,lemon)}
  for(let j=-4;j<=4;j++){
   const c=j%2?white:a;
   for(let k of two){
    const p=(u,v,t)=>[x+u,y+v*k,z+t];
    b.quad(p(j*.41-.206,0,2.87),p(j*.41+.206,0,2.87),p(j*.41+.206,1.19,2.4),p(j*.41-.206,1.19,2.4),C(c))
   }
   part(j*.41,1.16,2.23,.41,.11,.19,c);part(j*.41,1.16,2.14,.31,.11,.12,c);
   part(j*.41,0,2.84,.413,.28,.091,white)
  }
  if(book){
   for(let j=-7;j<=7;j++){const c=palette[(12+j)%6],h=.49+.085*(j%3);part(j*.18,.48,1.13,.166,.45,h,c);part(j*.18,.712,1.21,.138,.023,.039,white)}
  }else for(let j=-2;j<=2;j++){
   const u=.54*j,c=palette[(j+6)%6];
   if(pots){
    ring(u,.41,1.13,.204,.241,.316,j%2?white:a);ring(u,.41,1.447,.192,.17,.011,brown);
    ring(u,.41,1.461,.101,.06,.031,honey)
   }else{
    ring(u,.45,1.13,.186,.257,.247,honey);
    for(let v=-1;v<2;v++){ring(u+v*.137,.41,1.29,.076,.13,.2,pine);ring(u+v*.137,.41,1.46,.119,.056,v?.18:.305,c)}
   }
  }
  part(0,.89,.29,1.56,.082,.441,'#efc37b');part(0,.94,.45,.92,.039,.097,white)
 }
 function table(b,x,y,z,name){
  const meal=/餐/.test(name),tea=name==='茶桌',floral=/花束|分色|分苗/.test(name);
  if(!meal&&!floral&&!tea)return false;
  const part=(u,v,t,...rest)=>b.box(x+u,y+v,z+t,...rest);
  const pot=(u,v,t,...rest)=>b.ring(x+u,y+v,z+t,...rest);
  for(const u of two)for(const v of two)part(u*1.65,v*.71,.01,.172,.19,.89,brown);
  for(let i=-2;i<=2;i++)part(0,i*.39,.89,3.97,.375,.181,honey);
  part(0,0,1.074,4.02,1.32,.045,meal?red:tea?pine:'#66a09f');
  for(let j=-4;j<=4;j++)part(j*.428,.65,1.11,.193,.086,.016,white);
  // Flat pattern on the runner. Only the single cup on the SE cell
  // projects above it, matching the extra item charged by Terrace.budget.
  if(floral){
   for(let j=-3;j<=3;j++){
    const c=[white,sky,blue,lilac,cherry,red,lemon][j+3];
    for(let k=0;k<5;k++)pot(.5*j+.126*cs(k*tau/5),.132*sn(k*tau/5),1.121,.106,.106,.009,c,8);
    pot(.5*j,0,1.131,.083,.083,.008,lemon)
   }
  }else{
   for(let j=-1;j<=1;j++)for(let i of two){
    const u=j*1.18,v=.352*i;
    pot(u,v,1.12,.232,.232,.01,white,16);pot(u,v,1.132,.171,.171,.007,tea?sky:lemon,16);
    for(let q of two)part(u+.291+q*.045,v,1.121,.032,.366,.017,white);
   }
  }
  pot(1.53,.43,1.14,.153,.212,.243,white);pot(1.53,.43,1.386,.176,.176,.012,brown);
  part(1.758,.43,1.204,.121,.068,.158,white);
  return true
 }

 return {draw,postHouse,cottage,stall,table};
})();

