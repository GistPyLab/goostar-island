'use strict';
// Perspective map viewer. One world unit is one terrain cell. North is -Y, up is +Z.
const IslandView = (() => {
const layerHeight=2.15, sea=-1.8;
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);
const tone=(c,f)=>c.map(v=>v*f);
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const noise=(x,y)=>{const s=Math.sin(x*15.47+y*73.71)*3581.317;return s-Math.floor(s)};
const water=t=>t==='F'||t==='W';
const season=['#f3e8c8','#dbe7bf','#c2dcb8','#a4cbb2','#8fb8a8','#339bae','#f6dcae','#a08a69','#74a69a','#608f8c','#517c82','#42717b'];
const wood=['#b6d4a2','#a7c975','#81b56b','#468860','#54886f','#2ca4aa','#ecce91','#996043','#74a69a','#608f8c','#517c82','#42717b'];
const palettes={autumn:['#cad999','#b7ce82','#92b46d','#678f63','#567754','#36a9af','#eecb91','#aa7149','#759879','#578671','#406f68','#326761'],river:wood,river89:wood,ridge:season,ridge77:season,parade:season,parade77:season,pocket:season,pocket77:season,stroll:season,stroll77:season,valley:wood,valley89:wood,forest:wood,forest89:wood,hillside:season,hillside77:season,bloom:season,tafa:season,hexia:season,
 market:['#e2eace','#cddfbe','#aac9af','#8ab89b','#739282','#358d98','#f3dfb9','#9d8c65'],
 whale:['#edf5f4','#d2e7ed','#a7cbd8','#89b8cd','#6893ad','#207b99','#f2dbb5','#7795a5'],
 gate:['#b6da79','#a9d370','#9cc968','#8bbb65','#74ac5e','#48b9cc','#f8db9c','#b37d52'],
 plum:['#f8f6ea','#e1efef','#d2e7ec','#c3dfe7','#ade1e7','#5dc2c5','#f3dec0','#7193a4'],
 crystal:['#e4f4fb','#d9eafa','#c0e1f8','#b1dcf1','#a4d4ee','#22bde1','#bdd6e4','#6897ba'],
 bear:['#fff2df','#fae9d5','#f6e5d4','#efddcd','#d9c3ad','#60bfc8','#ecc898','#b8856f'],
 moon:['#91b3d8','#86abd6','#759acb','#6991be','#567ca3','#256795','#5985af','#354e7d']
};
class Terrain {
 constructor(key,raw,w,h){
  this.plan=islandPlans[key]?.model();this.key=key;this.w=w;this.h=h;this.raw=raw;this.snow=key!=='autumn'&&key!=='gate'&&(!this.plan?.forest||this.plan?.stroll);this.night=key==='moon';
  this.colors=palettes[key].map(rgb);
  // The original gate plan gives no water altitudes. Match the two cascades to
  // the drawn terraces for display only. Measurements never use these estimates.
  this.z=Array.from(raw,(t,i)=>{
    const x=i%w,y=Math.floor(i/w);
    if(t==='X')return sea;
    if(t==='B')return -.38;
    if(!water(t))return +t*layerHeight;
    let h=this.plan?.levels[i]??0;
    if(key==='gate'||(!this.snow&&!this.plan?.river&&!this.plan?.autumn)){
      if(x<34&&y>=108)h=y<115?4:y<119?2:0;
      if(x>=60&&x<82&&y<=25)h=y<23?2:1;
    }
    return h*layerHeight-.24;
  });
  this.steps=[...new Set(this.z)].sort((a,b)=>b-a);
 }
 index(x,y){x=Math.round(x);y=Math.round(y);return x<0||y<0||x>=this.w||y>=this.h?-1:y*this.w+x}
 at(x,y){return this.z[this.index(x,y)]??sea}
}
// Flat-shaded meshes. Vertex format XYZ, linear tint, surface material.
class Batch{
 constructor(){this.data=[]}
 vertex(p,c,m){this.data.push(p[0],p[1],p[2],c[0],c[1],c[2],m)}
 tri(a,b,c,col,m=0){this.vertex(a,col,m);this.vertex(b,col,m);this.vertex(c,col,m)}
 quad(a,b,c,d,col,m=0){this.tri(a,b,c,col,m);this.tri(a,c,d,col,m)}
 plane(x,y,w,h,z,col,m=0){this.quad([x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z],col,m)}
 box(x,y,z,w,h,t,paint,m=0){
  const col=typeof paint==='string'?rgb(paint):paint;
  const a=x-w/2,b=y-h/2,r=a+w,f=b+h,k=z+t;
  this.plane(a,b,w,h,k,col,m);
  this.quad([a,f,z],[r,f,z],[r,f,k],[a,f,k],tone(col,.93),m);
  this.quad([a,b,z],[r,b,z],[r,b,k],[a,b,k],tone(col,.72),m);
  this.quad([a,b,z],[a,f,z],[a,f,k],[a,b,k],tone(col,.99),m);
  this.quad([r,b,z],[r,f,z],[r,f,k],[r,b,k],tone(col,.79),m);
 }
 ring(x,y,z,r,t,h,paint,n=8,phase=0,m=0){
  const col=typeof paint==='string'?rgb(paint):paint;
  const p=(a,r,v)=>[x+Math.cos(a)*r,y+Math.sin(a)*r,v];
  for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n+phase,b=a+2*Math.PI/n;
    const lit=.86-.14*Math.cos((a+b)/2+.58)+.08*(r>t);
    const l=p(a,r,z),q=p(b,r,z),s=p(b,t,z+h),v=p(a,t,z+h);
    this.tri(l,q,s,tone(col,lit),m);
    if(t>0){this.tri(l,s,v,tone(col,lit),m);this.tri([x,y,z+h],s,v,col,m)}
  }
 }
}
function terrainMesh(land,plot){
 const b=new Batch(),{raw,w,h,colors,night,snow}=land;
 const foam=rgb(night?'#94d1f7':'#d6fffc');
 // The sea extends beyond the view. Its surface is independent of the land texture.
 if(!plot){
   const ocean=rgb(night?'#163b68':'#6ecdd3');
   // In the station walk the sea and shore share the same curvature. A single
   // plane at sea level would cut through the inland path and hide the valley.
   if(land.plan?.autumn){
     for(let y=-80;y<h+80;y+=5)for(let x=-80;x<w+80;x+=5)b.plane(x,y,5,5,sea-.015,ocean,5);
   }
   b.plane(-3200,-3200,6600,6600,sea-.02,ocean,5);
 }
 // A narrow sand skirt matches the non-editable margin in the original map.
 if(!snow&&!land.plan?.autumn){
   const shore=(x,y)=>Math.hypot(Math.max(0,-x,x-w+1),Math.max(0,-y,y-h+1))<=4+.5*Math.sin(x*.125+y*.063);
   for(let y=-5;y<h+5;y++)for(let x=-5;x<w+5;x++){
     if((x>=0&&x<w&&y>=0&&y<h)||!shore(x,y))continue;
     const z=-.42;
     b.plane(x-.5,y-.5,1,1,z,tone(colors[6],.981+.028*noise(x,y)));
     for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]])if(!shore(x+dx,y+dy)){
       const a=x+dx*.5+dy*.5,d=y+dy*.5-dx*.5;
       b.quad([a,d,sea],[a-dy,d+dx,sea],[a-dy,d+dx,z],[a,d,z],tone(colors[6],dx>0?.78:.86),3);
       b.quad([a,d,sea+.04],[a-dy,d+dx,sea+.04],[a-dy+dx*.36,d+dx+dy*.36,sea+.04],[a+dx*.36,d+dy*.36,sea+.04],foam);
     }
   }
 }
 const [ox,oy,pw,ph]=plot||[0,0,w,h];
 let floor=Infinity;
 if(plot){
  for(let y=oy;y<oy+ph;y++)for(let x=ox;x<ox+pw;x++)floor=Math.min(floor,land.at(x,y));
  floor-=.37;
  b.box(ox+(pw-1)/2,oy+(ph-1)/2,floor-.19,pw+.04,ph+.04,.2,'#b58b60');
 }
 for(let y=oy;y<oy+ph;y++)for(let x=ox;x<ox+pw;x++){
  const i=y*w+x,t=raw[i],z=land.z[i];if(t==='X')continue;
  const wet=water(t),sand=t==='B';
  const col=colors[wet?5:sand?6:+t>4?+t+3:+t];
  let intensity=1+(noise(x,y)-.5)*.024;
  for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
    if(plot&&(x+dx<ox||x+dx>=ox+pw||y+dy<oy||y+dy>=oy+ph)){
      const a=x+dx*.5+dy*.5,d=y+dy*.5-dx*.5;
      const side=(k,l,c)=>b.quad([a,d,k],[a-dy,d+dx,k],[a-dy,d+dx,l],[a,d,l],tone(rgb(c),dx?.86:1));
      side(floor,z-.16,wet?'#6ab6c3':'#debd92');side(z-.16,z,wet?'#91dae2':'#a4bd84');
      continue
    }
    const j=land.index(x+dx,y+dy);
    const low=(!snow&&!land.plan?.autumn&&j<0)?-.42:land.at(x+dx,y+dy),adj=raw[j]||(snow?'X':'B');
    if(low>z+.1){intensity-=wet?.069:.047;continue}
    if(z<=low+.01)continue;
    const a=x+dx*.5+dy*.5,d=y+dy*.5-dx*.5;
    const face=(start,end,c,m)=>b.quad([a,d,start],[a-dy,d+dx,start],[a-dy,d+dx,end],[a,d,end],c,m);
    const lit=(dx===1?.81:dx===-1?1:dy===1?.96:.77)*(.98+.04*noise(x,y));
    const fall=wet&&water(adj)&&z-low>1;
    if(fall){
      face(low,z,tone(colors[5],1.14),4);
      if(land.plan?.autumn){
       for(let n=0;n<3;n++){
        const s=(n+.5)/3,depth=.13+noise(x+n,y)*.22;
        b.ring(a-s*dy+depth*dx,d+s*dx+depth*dy,low+.014,.24,.16,.094+.1*noise(y,n),foam,7);
        b.ring(a-s*dy+.56*dx,d+s*dx+.56*dy,low+.019,.09,.03,.04,foam,6)
       }
      }
      face(low,low+.34,foam,4);continue;
    }
    const color=sand?mix(colors[6],colors[7],.42):colors[7];
    const lip=sand?.13:Math.min(.32,(z-low)*.26);
    if((land.plan?.ridge||land.plan?.river||land.plan?.autumn)&&z-low>1){
      const base=mix(color,rgb(snow?'#c5a47c':'#d3905c'),.48);
      face(low,low+.26,tone(base,lit*.78),3);
      face(low+.26,z-lip-.17,tone(base,lit),3);
      face(z-lip-.17,z-lip,tone(base,lit*.84),3);
    }else face(low,z-lip,tone(color,lit),3);
    if(land.plan?.autumn&&lip>.15){
      face(z-lip,z-.09,tone(rgb('#77934b'),lit),3);
      face(z-.09,z,tone(rgb('#bbce73'),lit),3);
    }else if(land.plan?.ridge&&lip>.15){
      face(z-lip,z-.09,tone(rgb('#7fa27a'),lit),3);
      face(z-.09,z,tone(rgb('#fffbed'),lit),3);
    }else face(z-lip,z,tone(col,.91*lit),3);
    if(adj==='X'||water(adj)){
      const p=.28,k=low+.027;
      b.quad([a,d,k],[a-dy,d+dx,k],[a-dy+dx*p,d+dx+dy*p,k],[a+dx*p,d+dy*p,k],tone(foam,adj==='X'?.96:.91),0);
    }
  }
  b.plane(x-.5,y-.5,1,1,z,tone(col,intensity),wet?2:1);
 }
 return b;
}
// Finish the single island maple with clustered leaves inside the same crown footprint.
function maple(b,x,y,z,w,autumn=false){
 const r=w*.51;
 const branch=(a,d,r0,r1)=>{
   const P=(p,t,r)=>[p[0]+Math.cos(t)*r,p[1]+Math.sin(t)*r,p[2]];
   for(let j=0;j<7;j++){
     const u=j*2*Math.PI/7,v=(j+1)*2*Math.PI/7;
     b.quad(P(a,u,r0),P(a,v,r0),P(d,v,r1),P(d,u,r1),tone(rgb('#774131'),.9+.16*Math.cos(u+1)));
   }
 };
 branch([x,y,z-.08],[x,y,z+2.4],.39,.26);
 branch([x,y,z+2.36],[x+.1,y,z+6.4],.29,.085);
 const leaves=(a,d,h,s,n)=>{
   const clr=rgb(['#f74623','#f4562c','#d52d20','#ff6833','#ee3620'][n%5]);
   b.ring(a,d,h-.84*s,.31*s,s,.66*s,tone(clr,.83),9,n);
   b.ring(a,d,h-.18*s,s,.86*s,.57*s,clr,9,n);
   b.ring(a,d,h+.39*s,.86*s,.35*s,.39*s,tone(clr,1.09),9,n);
   if(!autumn&&n%4!==1)b.ring(a,d,h+.58*s,.68*s,.32*s,.3*s,'#fff8f3',8,n);
 };
 for(let j=0;j<10;j++){
   const a=2*Math.PI*j/10+.22,u=Math.cos(a)*r,v=Math.sin(a)*r;
   const k=z+1.9+noise(x,j)*1.24,elbow=[x+u*.39,y+v*.39,k+.8];
   branch([x,y,k],elbow,.19,.115);
   branch(elbow,[x+u*.87,y+v*.87,k+1.9],.133,.045);
   leaves(x+u*.84,y+v*.84,k+2.05,1.03+.21*noise(j,y),j);
   leaves(x+u*.52,y+v*.52,z+5.69+.58*noise(j,22),1.21,j+3);
   leaves(x+u*.94,y+v*.94,k+2.83,.61,j+2);
 }
 leaves(x,y,z+5.28,1.85,3);
 for(let j=0;j<5;j++)leaves(x+Math.cos(j*1.26)*.96,y+Math.sin(j*1.26)*.96,z+6.85,1.07,j);
 leaves(x,y,z+7.54,.86,4);
}
// Distant scenery belongs to the sky, outside the editable island.
function pierSky(){
 const b=new Batch();
 b.quad([-280,-46,-12],[350,-46,-12],[350,-46,239],[-280,-46,239],rgb('#91c4e8'),6);
 for(let j=0;j<2;j++){
   const line=[];
   for(let i=-80;i<=80;i++){
     const x=34+i*3.4,y=-29+j*19+noise(i,20+j)*3;
     const z=4+(1-j)*7+5*Math.sin(i*.44+j*8)+2.6*Math.cos(i*.18)+5.5*noise(i+19,j+5);
     line.push([x,y,z]);
   }
   for(let i=1;i<line.length;i++){
     const a=line[i-1],d=line[i],low=p=>[p[0]-1,p[1]+1,p[2]*.77-1.5*noise(p[0],j)];
     const aa=low(a),dd=low(d),lit=a[2]<d[2];
     b.quad(a,d,dd,aa,rgb(lit?'#fff0df':'#d0ddf4'));
     b.quad(aa,dd,[d[0],d[1]+4,-2],[a[0],a[1]+4,-2],rgb(lit?'#a9c3dd':'#8baccd'));
   }
 }
 return b;
}
function scenery(b,land,name,[x,y,w,d,paint,label,rot]){
 if(name==='house'&&rot){
   const offset=b.data.length;
   scenery(b,land,name,[x,y,rot%2?d:w,rot%2?w:d,paint,label]);
   for(let i=offset;i<b.data.length;i+=7)for(let j=0;j<rot;j++){
    const dx=b.data[i]-x;b.data[i]=x-(b.data[i+1]-y);b.data[i+1]=y+dx;
   }
   return;
 }
 const z=land.at(x,y),rnd=noise(x,y),{snow,night}=land;
 if(land.plan?.autumn){
   if(name==='house'&&typeof autumnHouse==='function')return autumnHouse(b,x,y,z,w,d,paint,label);
   if(name==='sakura'&&y>=82&&x<80)name='maple';
 }
 if(name==='vignette'){StrollMeshes.draw(b,x,y,z,paint);return}
 const frost=night?'#b4d1fc':'#fffefa',wood='#9a5935',dark='#6b412e';
 const box=(...args)=>b.box(...args),ring=(...args)=>b.ring(...args);
 if(land.plan?.gardens&&!land.plan.parade){
   if(name==='house'&&StrollMeshes.cottage(b,x,y,z,w,d,label))return;
   if(name==='stall')return StrollMeshes.stall(b,x,y,z,label);
   if(name==='table'&&StrollMeshes.table(b,x,y,z,label))return;
   if(name==='rowtree'&&label==='田边小树'){
     ring(x,y,z,.158,.106,1.87,wood,8);
     for(let j=0;j<4;j++){
      const u=x+.44*Math.cos(1.57*j),v=y+.44*Math.sin(1.57*j);
      ring(u,v,z+1.09,.434,.717,.628,'#719f46',9);
      ring(u,v,z+1.715,.717,.575,.549,'#99bc4b',9);
      ring(u,v,z+2.26,.618,.272,.361,frost,9)
     }
     ring(x,y,z+2.46,.714,.282,.31,frost,9);return
   }
 }
 if(land.plan?.expanded&&Bloom.furniture(b,name,x,y,z,paint,land.plan.autumn))return;
 if(name==='house'){
   if(land.plan?.gardens&&label==='自宅')return StrollMeshes.postHouse(b,x,y,z,w,d);
   const color=rgb(paint),W=w*.94,D=d*.9,S=Math.min(w,d),H=S*.64,T=S*.43;
   const walls=night?'#cc976e':'#ffe3ad',s=w*.54,r=d*.535;
   box(x,y,z-.38,W+.42,D+.42,.7,'#96613f');
   box(x,y,z+.31,W,D,H,walls);
   const base=z+H+.2;
   box(x,y,base-.16,2*s,2*r,.24,dark);
   for(const e of [-1,1]){
     const peak=base+T+.12;
     const slope=(q,h,c)=>{
       const edge=base+h+(T+.12)*(1-q/r);
       const a=[x-s,y+e*q,edge],f=[x+s,y+e*q,edge];
       b.quad(a,f,[x+s,y,peak+h],[x-s,y,peak+h],tone(c,e>0?1.03:.79));
     };
     slope(r,.1,color);
     b.tri([x+e*s,y-r,base],[x+e*s,y+r,base],[x+e*s,y,peak+.08],tone(color,e<0?.93:.72));
     if(snow)slope(r*.79,.24,rgb(frost));
     if(land.plan?.gardens){
      for(let k=-6;k<=6;k++){
       const len=.745+.026*Math.cos(k*1.1+x),dx=s*k/6.72;
       ring(x+dx,y+e*r*len,base+(T+.12)*(1-len)+.106,s*.148,s*.166,.13,frost,10);
       ring(x+dx,y+e*r*len,base+(T+.12)*(1-len)+.232,s*.166,s*.092,.132,frost,10)
      }
     }
     for(const i of [-1,1]){
       box(x+i*W*.442,y+e*D*.5,z+.31,.23,.18,H-.27,wood);
       box(x+i*W*.296,y+e*D*.503,z+.26*H+.3,W*.172,.14,H*.43,dark);
       box(x+i*W*.296,y+e*(D*.503+.065),z+.28*H+.39,W*.136,.06,H*.32,'#ffcb58',-1);
     }
     box(x+e*W*.5,y,z+.26*H+.3,.14,D*.36,H*.43,dark);
     box(x+e*(W*.5+.07),y,z+.3*H+.3,.1,D*.3,H*.31,'#ffca55',-1);
   }
   if(land.plan?.stroll){
     const post=label==='自宅',clr=post?'#396fac':paint,Y=y+D*.5,Q=z+.315;
     // Detail the existing facade. No extra garden objects or occupied squares.
     const radius=Math.min(.67,W*.124), lintel=Q+H*.5;
     box(x,Y,Q,2*radius+.17,.22,H*.5,'#ffebc2');
     box(x,Y+.037,Q,2*radius,.2,H*.51,clr);
     for(let i=0;i<16;i++){
       const point=(j,r,off)=>[x+r*Math.cos(Math.PI*j/16),Y+off,lintel+r*Math.sin(Math.PI*j/16)];
       const R=radius+.08;
       b.quad(point(i,R,.125),point(i+1,R,.125),point(i+1,radius,.139),point(i,radius,.139),rgb(frost));
       b.tri([x,Y+.138,lintel],point(i,radius,.139),point(i+1,radius,.139),rgb(clr));
     }
     const f=Q+H*.41, rad=radius*.58;
     for(let i=0;i<16;i++){
       const point=k=>[x+rad*Math.cos(Math.PI*k/8),Y+.164,f+rad*Math.sin(Math.PI*k/8)];
       b.tri([x,Y+.164,f],point(i),point(i+1),rgb('#ffdb75'),-1)
     }
     box(x,Y+.177,f-.036,rad*2,.035,.072,clr);box(x,Y+.177,f-rad,.072,.035,rad*2,clr);
     box(x+radius*.68,Y+.173,Q+H*.21,.086,.116,.111,'#fbc14e');
     for(const i of [-1,1]){
       const px=x+i*W*.296,wy=y+D*.503+.118;
       box(px,wy,z+.28*H+.39,.061,.09,H*.32,wood);
       box(px,wy,z+.44*H+.36,W*.139,.09,.068,wood);
       box(px,wy,z+.26*H+.246,W*.206,.265,.147,clr);
       box(px,wy,z+.26*H+.375,W*.21,.298,.068,frost);
     }
   }else box(x,y+D*.5,z+.31,W*.21,.24,H*.68,wood);
   box(x,y+D*.5+.36,z+.02,W*.33,.83,.31,'#bd865e');
   box(x,y,base+T+.2,2*s+.06,.22,.21,snow?frost:paint);
   box(x+s*.52,y-r*.36,base+.15,.71,.8,T+.5,'#ae5940');
   box(x+s*.52,y-r*.36,base+T+.6,.88,.95,.22,snow?frost:dark);
 }else if(name==='screen'){
   // A continuous backing behind the slats keeps the distant crown out of the seams.
   box(x,y,z,2.24,.28,3.12,'#123950');
   for(let i=-4;i<=4;i++)box(x+i*.23,y+.126,z+.05,.223,.105,3.06,
      ['#226584','#235b78','#23607b'][Math.abs(i)%3],-2);
   for(const i of [-1,1]){
     box(x+i*1.14,y,z,.22,.45,3.2,dark,-2);
     box(x+i*1.14,y+.23,z+.04,.16,.05,3.08,'#9c6943',-2);
     for(const h of [.24,2.85])box(x+i*1.14,y+.275,z+h,.092,.07,.092,'#efba67');
   }
   box(x,y,z+3,2.6,.53,.11,wood);
   box(x,y,z+3.07,2.65,.64,.19,frost);
   for(let j=0;j<12;j++)ring(x-1.21+j*.22,y+.1,z+3.18,.24,.09,.09+.07*noise(j,2),frost,7);
   for(const i of [-1,1])ring(x+i*1.14,y,z+3.19,.27,.14,.24,frost);
 }else if(name==='planter'){
   box(x,y,z,2.28,1.02,1.05,'#613b32');
   for(let j=0;j<10;j++)box(x+(j-4.5)*.218,y+.512,z+.12,.21,.046,.95,
       ['#b66c3d','#b97449','#c8824e'][j%3],-2);
   for(const h of [.065,.945])box(x,y,z+h,2.32,1.13,.123,'#a8633c',-2);
   for(const i of [-1,1]){
     box(x+i*1.05,y,z,.18,1.19,1.11,'#895031',-2);
     for(const h of [.15,.88]){
       box(x+i*1.05,y+.6,z+h,.104,.06,.104,'#3a4549');
       box(x+i*1.05,y+.635,z+h+.024,.066,.02,.066,'#d7ae71');
     }
   }
   box(x,y,z+1.04,2.48,1.22,.16,'#e29d62');
   box(x,y,z+1.2,2.09,.86,.04,dark);
   for(const i of [-1,1]){
     box(x+i*1.14,y,z+1.2,.23,1.25,.095,frost);
     box(x,y+i*.53,z+1.2,2.43,.2,.09,frost);
     for(let j=0;j<12;j++)ring(x-1.1+j*.2,y+i*.52,z+1.25,.148,.079,.065+.034*noise(j,x),frost);
   }
 }else if(name==='jetty'){
   for(let i=0;i<12;i++)box(x,y+i-5.5,-.08,3,.95,.31,i%2?'#ce9559':'#e6ad73');
   for(const i of [-1,1])for(let j=0;j<4;j++)box(x+i*1.37,y-5.5+j*3.5,-.63,.28,.31,1.34,wood);
 }else if(name==='boat'){
   for(let i=-3;i<=3;i++){
     const span=2.34-i*i*.17;
     box(x,y+i*.64,z-.12,span,.65,.47,'#345976');
     box(x,y+i*.64,z+.35,span,.65,.13,frost);
     box(x,y+i*.64,z+.48,span-.44,.65,.04,i===0?wood:'#c7dcdc');
   }
 }else if(name==='ramp'){
   const [dx,dy]=[[0,1],[-1,0],[0,-1],[1,0]][paint],low=land.at(x,y);
   const len=dx?w:d,span=len===6||land.plan?.ridge||land.plan?.autumn?len-1:len,n=len===6?18:land.plan?.ridge?8:10;
   const stone=(land.plan?.ridge||land.plan?.autumn)&&len===3&&Math.min(w,d)===2;
   for(let i=0;i<n;i++){
     const a=(i+.5)*span/n-len/2,tread=span/n+.01;
     box(x+dx*a,y+dy*a,low-.08,dx?tread:w,dy?tread:d,.12+layerHeight*(i+1)/n,stone?(i%2?'#b9aea0':'#e6d5b9'):i%2?'#cd9259':'#e2b375');
   }
 }else if(name==='bridge'){
   const cross=w>d,len=Math.max(w,d),span=Math.min(w,d);
   const plank=(a,f,h,u,v,t,c)=>box(x+(cross?a:f),y+(cross?f:a),h,cross?u:v,cross?v:u,t,c);
   for(let i=0;i<14;i++){
     const k=(i+.5)/14,H=(typeof paint==='number'?paint*layerHeight:0)+.14+Math.sin(k*Math.PI)*.42,pos=(k-.5)*len;
     plank(pos,0,H-.3,len/14-.03,span,.3,i%2?'#c58046':'#dd9c58');
     for(const s of [-1,1]){
       plank(pos,span*.45*s,H+.72,len/14+.015,.14,.17,wood);
       if(i%3===0||i===13)plank(pos,span*.45*s,H,.22,.22,1,dark);
     }
   }
 }else if(name==='pavilion'){
   ring(x,y,z,3.5,3.5,.45,wood);
   for(const i of [-2,2])for(const j of [-2,2])box(x+i,y+j,z,.39,.39,3.6,wood);
   ring(x,y,z+3.6,4.38,.6,2.25,'#226860');ring(x,y,z+5.85,.58,0,.94,'#ecb242');
 }else if(name==='wheel'){
   for(let i=0;i<14;i++){
     const a=(i/14)*Math.PI*2;
     box(x+.44*Math.cos(a),y+2.1*Math.sin(a),z+2.2+2.1*Math.cos(a),1.8,.66,.66,wood);
     b.quad([x,y,z+2.1],[x+.1,y,z+2.26],[x+.1,y+2*Math.sin(a),z+2.38+2*Math.cos(a)],[x,y+2*Math.sin(a),z+2.2+2*Math.cos(a)],rgb(dark));
   }
 }else if(name==='seedling'&&label==='crop'){
   const h=.42+rnd*.16;
   ring(x,y,z,.24,.17,h,'#397547',6);
   for(const side of [-1,1])ring(x+.2*side,y-.06*side,z+.15,.11,.195,h*.57,side<0?'#58913e':'#85b845',6);
   ring(x,y,z+h*.6,.27,.3,.22,paint,7);
   ring(x,y,z+h*.6+.22,.3,.155,.14,paint,7);
 }else if(name==='seedling'&&(land.plan?.stroll||(land.plan?.river||land.plan?.autumn)&&d>.7)){
   const H=.26+rnd*.09;
   ring(x,y,z,.18,.34,H*.74,'#54814e',6);
   ring(x,y,z+H*.74,.34,.15,.105,'#78a156',6);
   for(let k=0;k<5;k++){
     const a=1.2566*k+rnd;
     ring(x+.134*Math.cos(a),y+.134*Math.sin(a),z+H,.102,.136,.105,paint,6,a)
   }
   ring(x,y,z+H+.045,.107,.084,.09,'#ffc03e',7);
 }else if(name==='seedling'){
   ring(x,y,z,w*.52,w,d*.63,'#518356',6);
   ring(x,y,z+d*.61,w,w*.64,d*.44,paint,7);
 }else if(name==='stove'){
   box(x,y,z,3.05,1.9,1.23,'#b45c3a');
   box(x,y,z+1.23,3.15,2,.16,'#f5c387');
   box(x,y+.95,z+.24,1.1,.04,.72,dark);
   box(x,y+.99,z+.25,.78,.07,.38,'#ff9b27',-1);
   box(x+1.17,y-.68,z+1.35,.58,.58,1.69,'#a7523a');
   box(x+1.17,y-.68,z+3.04,.71,.71,.16,frost);
   for(const i of [-1,1]){
     ring(x+i*.6,y+.1,z+1.39,.45,.54,.48,'#434d4c');
     ring(x+i*.6,y+.1,z+1.87,.52,.41,.05,'#ffc168');
   }
 }else if(name==='stall'){
   const s=snow?.72:1;
   box(x,y,z,4.4*s,2.4*s,1.12,wood);
   for(const i of [-1,1])box(x+i*1.94*s,y,z,.18,.18,2.65,dark);
   for(let i=-2;i<=2;i++)box(x+i*s,y,z+2.3,s,2.96*s,.6,i%2?'#fff0c6':land.plan?.autumn?(x<50?'#b14b30':x<65?'#298677':x<72?'#de8f27':'#934557'):land.plan?.forest?(land.plan.valley&&x===34.5&&y===38?'#ed612d':x<60?'#275e54':x<70?'#2a8773':x<74?'#ed612d':x<120?'#dfa138':'#366f73'):land.plan?.gaze?(x<70?'#cc6254':x<75?'#528264':'#cf8e35'):land.key==='market'?'#70935d':'#df6843');
   if(land.plan?.forest&&x===47.5&&y===84){for(let j=0;j<10;j++)box(x-1.42+j*.31,y+.45,z+1.12,.24,.58,.45+.18*(j%3),['#cd5f38','#e3c05a','#387a6c'][j%3]);}
   else if(land.key==='market'||land.plan?.gaze){
     for(let j=-2;j<=2;j++){
       ring(x+j*.59,y+(land.plan?.gaze?.68:-.32),z+1.1,.24,.34,.58,'#477347',7);
       ring(x+j*.59,y+(land.plan?.gaze?.68:-.32),z+1.6,.36,.19,.33,['#c74655','#f89f45','#fdf5dd','#e06796','#a373be'][j+2],7);
     }
   }
 }else if(name==='maple'&&land.plan){
   const start=b.data.length;
   maple(b,x,y,z,w,land.plan.autumn);
   if(land.plan.autumn)for(let i=start+2;i<b.data.length;i+=7)b.data[i]=z+(b.data[i]-z)*.79;
 }else if(name==='lamp'&&land.plan?.autumn){
   ring(x,y,z,.35,.27,.23,'#827761',8);
   box(x,y,z+.22,.16,.16,.94,'#69412a');
   box(x,y,z+1.1,.65,.65,.09,'#713b23');
   box(x,y,z+1.17,.48,.48,.56,'#ffdb84',-1);
   for(const a of [-1,1])for(const d of [-1,1])box(x+.254*a,y+.254*d,z+1.16,.055,.055,.59,'#824322');
   ring(x,y,z+1.72,.6,.21,.24,'#285b55',4,Math.PI/4);
   ring(x,y,z+1.96,.103,.04,.13,'#cc8932',6);
 }else if(name==='lamp'&&land.plan&&y===72){
   ring(x,y,z,.54,.42,.35,'#62717a',8);
   ring(x,y,z+.35,.44,.33,.12,frost);
   ring(x,y,z+.47,.26,.26,.38,dark);
   box(x,y,z+.84,.83,.83,.14,wood);
   box(x,y,z+.98,.62,.62,.81,'#ffda83',-1);
   for(const i of [-1,1])for(const j of [-1,1])box(x+.33*i,y+.33*j,z+.96,.065,.065,.86,dark);
   ring(x,y,z+1.79,.74,.18,.38,'#455361',4,Math.PI/4);
   ring(x,y,z+1.88,.73,.21,.39,frost,4,Math.PI/4);
   ring(x,y,z+2.27,.15,.11,.13,'#be8c54');
 }else if(name==='lamp'){
   box(x,y,z,.2,.2,1.58,dark);
   box(x,y,z+1.55,.72,.72,.84,'#ffda57',-1);
   ring(x,y,z+2.37,.69,.12,.42,'#ac5038',4,Math.PI/4);
 }else if(name==='ice'){
   for(let i=-1;i<=1;i++){
     const h=1.9+rnd+(i===0?1.9:0),c=i===0?'#56d4de':'#907dda';
     ring(x+i*.72,y+.38*i,z,.58,.56,h,c,5);
     ring(x+i*.72,y+.38*i,z+h,.56,0,1.12,'#b8fcff',5);
   }
 }else if(name==='moon'){
   for(let i=0;i<16;i++){
     const a=(i-7.5)*.28,r=.08+.6*Math.cos((i-7.5)*.195);
     box(x-1.5*Math.cos(a),y,z+1.7+1.56*Math.sin(a),r*2,.88,r*2,'#ffca59',-1);
   }
 }else if(name==='bench'){
   const north=(land.plan?.valley||land.plan?.autumn)&&land.plan.units.some(b=>b.kind==='bench'&&b.face==='N'&&b.x+1===x&&b.y===y);
   box(x,y,z+.62,3.35,1.2,.23,wood);box(x,y+(north?.54:-.54),z+.71,3.35,.22,1,dark);
   for(const i of [-1,1])box(x+i,y,z,.26,.93,.66,dark);
 }else if(name==='flowers'&&land.plan?.gaze){
   ring(x,y,z,.54,.44,.35,'#609946');for(let i=0;i<5;i++)ring(x+.35*Math.sin(i*1.26),y+.35*Math.cos(i*1.26),z+.35,.24,.17,.23,['#ff7777','#ffca36','#ffaf91','#fff9e9','#e85a72'][i],6);
 }else if(name==='flowers'){
   ring(x,y,z,.86,.65,.48,'#55924f');for(let i=0;i<4;i++)ring(x+.51*Math.sin(i*1.57),y+.51*Math.cos(i*1.57),z+.4,.39,.27,.41,i%2?'#ff7091':'#ffcb42',6);
 }else{
   const R=w*.51,H=R*(.99+rnd*.25);
   ring(x,y,z-.25,R*.19,R*.13,H*1.38+.25,wood,6);
   if(['fir','pine','bamboo'].includes(name)){
     const n=name==='bamboo'?4:3;
     for(let j=0;j<n;j++){
       const t=z+H*(.65+j*.64),r=R*(1-j*.175),h=H*1.52;
       const green=land.plan?.autumn?(rnd>.55?'#337b61':'#206857'):name==='bamboo'?'#54a578':name==='pine'?'#388662':'#196b5d';
       ring(x,y,t,r,0,h,tone(rgb(green),.91+j*.09),8,rnd);
       if(snow)ring(x,y,t+h*.37,r*.73,0,h*.69,frost,8,rnd);
     }
   }else{
     const col=tone(rgb(({maple:'#ef5526',sakura:'#ff9bb1',leaf:'#77b143',gold:'#ffb12c',rose:snow?'#eb545f':'#f88495'})[name]||'#85bd4b'),.95+rnd*.12);
     if(land.plan?.autumn){
       const ink=name==='maple'?rgb('#dc5429'):name==='gold'?rgb('#f6aa26'):col;
       for(let i=0;i<5;i++){
        const a=rnd+i*1.2566,u=x+Math.sin(a)*R*.51,v=y+Math.cos(a)*R*.51,h=z+H*(.83+.15*Math.sin(2*a));
        ring(u,v,h,.27*R,.58*R,.39*H,tone(ink,.78+i*.032),7,a);
        ring(u,v,h+.39*H,.58*R,.37*R,.54*H,tone(ink,.91+i*.03),7,a)
       }
       ring(x,y,z+H*1.39,.86*R,.7*R,.66*H,ink,9);
       ring(x,y,z+H*2.05,.7*R,.32*R,.28*H,mix(ink,rgb('#fff6ac'),.24),9);
       return;
     }
     ring(x,y,z+H*.66,R*.63,R,H*.65,tone(col,.87),9,rnd);
     ring(x,y,z+H*1.31,R,R*.83,H*.76,col,9,rnd);
     ring(x,y,z+H*2.07,R*.83,R*.44,H*.46,tone(col,1.085),9,rnd);
     if(land.plan?.stroll&&name==='leaf'){
       for(let i=0;i<5;i++){
         const a=rnd+i*Math.PI*.4,px=x+Math.cos(a)*R*.79,py=y+Math.sin(a)*R*.79,h=z+H*(1.37+(i%2)*.23);
         ring(px,py,h,R*.32,R*.41,H*.38,tone(col,.935),8,a);
         ring(px,py,h+H*.38,R*.41,R*.24,H*.27,col,8,a);
         ring(px,py,h+H*.55,R*.33,R*.2,H*.17,frost,8,a);
       }
     }
     if(name==='sakura'||name==='maple'||name==='rose'){
       for(let i=0;i<5;i++){
         const a=2*Math.PI*i/5+rnd,px=x+Math.cos(a)*R*.7,py=y+Math.sin(a)*R*.7;
         const ht=z+H*(1.02+.13*(i%3)),leaf=tone(col,1-.05*(i%2));
         ring(px,py,ht,R*.36,R*.57,H*.57,leaf,7,a);
         ring(px,py,ht+H*.57,R*.57,R*.29,H*.43,tone(leaf,1.09),7,a);
         if(snow)ring(px,py,ht+H*.92,R*.37,R*.18,H*.23,frost,7,a);
       }
     }
     if(snow)ring(x,y,z+H*2.28,R*.69,R*.36,H*.36,frost,9,rnd);
   }
 }
}
const vs=`
attribute vec3 position;
attribute vec3 tint;
attribute float material;
uniform vec4 lens;
uniform vec3 eye;
uniform vec4 camera;
uniform vec4 strollCam;
uniform vec4 frame;
uniform float scale;
uniform bool shadowPass;
varying vec3 xyz;
varying vec3 color;
varying float surface;
varying vec2 lightUV;
void main(){
  xyz=position; color=tint; surface=material;
  lightUV=(position.xy+position.z*vec2(.72,-.48)+vec2(18.,26.))/212.;
  if(shadowPass){
    gl_Position=vec4(lightUV*2.-1.,.78-position.z/16.,1.);
  }else if(eye.y>0.){
    // The unmodified pier uses a horizontal camera. Courtyards have independent framing.
    vec3 v=position-eye;
    float along=dot(v.xy,vec2(lens.y,-lens.x));
    if(strollCam.z>.5 && strollCam.z<1.5){
      bool gate=strollCam.z>1.15;
      if(material<4.5 || (gate && material<5.5)) v.z-=min(26.,dot(v.xy,v.xy)*(gate ? .0042 : .012));
    }
    float depth=along*strollCam.y-v.z*strollCam.x;
    float top=v.z*strollCam.y+along*strollCam.x;
    float near=strollCam.z>.5?.12:.6, far=310.;
    gl_Position=vec4(dot(v.xy,lens.xy)*lens.z,top*lens.w-.05*depth,
       ((far+near)*depth-2.*far*near)/(far-near),depth);
  }else{
    vec3 d=position-camera.xyz;
    float q=dot(lens.yx,d.xy);
    float depth=-q*lens.w-d.z*lens.z;
    vec2 uv=vec2(dot(lens.xy,vec2(d.x,-d.y)),q*lens.z-d.z*lens.w);
    vec2 clip=((frame.xy*depth+uv*scale)*2./frame.zw-depth)*vec2(1.,-1.);
    float near=camera.w,far=3600.;
    gl_Position=vec4(clip,((far+near)*depth-2.*far*near)/(far-near),depth);
  }
}`;
const fs=`
precision highp float;
varying vec3 xyz;
varying vec3 color;
varying vec2 lightUV;
varying float surface;
uniform vec2 gridSize;
uniform vec4 strollCam;
uniform vec3 eye;
uniform bool shadowPass,night,heightMap;
uniform float scale,spacing,grid;
uniform sampler2D ground,shade;
float hash(vec2 p){return fract(sin(dot(mod(p,171.),vec2(47.14,7.45)))*4253.68);}
void main(){
  if(shadowPass){gl_FragColor=vec4((xyz.z+4.)/32.,0.,0.,1.);return;}
  if(surface>5.5){
    vec3 ray=normalize(xyz-eye);
    float h=max(ray.z,0.);
    vec3 dusk=mix(vec3(1.,.851,.706),vec3(.63,.793,.969),smoothstep(.015,.227,h));
    dusk=mix(dusk,vec3(.25,.54,.822),smoothstep(.16,.52,h));
    float clouds=sin(ray.x*20.+ray.z*55.)+.48*sin(ray.z*99.-ray.x*28.)+.35*sin(ray.z*141.+ray.x*48.);
    dusk=mix(dusk,vec3(1.,.953,.901),.26*smoothstep(.52,1.72,clouds));
    if(strollCam.w>.5) dusk=mix(vec3(.98,.56,.49),vec3(.16,.24,.51),smoothstep(.0,.35,h));
    gl_FragColor=vec4(dusk,1.);
    return;
  }
  vec3 col=color;
  vec2 p=xyz.xy+.5;
  float light=1.;
  if(surface>-.5&&surface<4.5){
    float occlusion=0.;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
      float blocker=texture2D(shade,lightUV+vec2(float(i),float(j))*spacing).r*32.-4.;
      occlusion+=smoothstep(.19,.65,blocker-xyz.z);
    }
    light=1.-occlusion*.034;
  }
  if(surface>4.5){
    float f=clamp(.37+(p.y+.56*p.x)/330.,0.,1.);
    col=mix(col*1.16,col*.86,f);
    vec2 q=p*vec2(.133,.35);
    float rand=hash(floor(q));
    vec2 s=fract(q)-.5;
    float fleck=length(vec2(s.x*2.9,s.y*26.+sin(s.x*12.+rand*3.)));
    col+=vec3(.12,.14,.12)*(1.-smoothstep(.6,1.,fleck))*step(.71,rand);
  }else if(surface>3.5){
    float ripples=sin((xyz.x+xyz.y)*21.)+.5*sin(xyz.x*11.+xyz.z*2.);
    col=mix(col,vec3(.89,1.,1.),.28+.25*ripples);
  }else if(surface>2.5){
    float grain=hash(floor(xyz.xy*1.3)+floor(xyz.z*2.));
    col*=.95+.08*grain+.035*cos(xyz.z*5.);
  }else if(surface>.5){
    vec4 ink=texture2D(ground,p/gridSize);
    if(surface>1.5){
      float shimmer=sin(p.x*1.1+p.y*8.3+sin(p.x*2.28+p.y*1.1));
      float ripple=smoothstep(.93,1.,shimmer)*smoothstep(.35,.8,cos(p.y*5.5+p.x*.94));
      col+=vec3(.18,.2,.17)*ripple;
    }else{
      col*=.99+.02*hash(floor(p*2.));
    }
    col=col*(1.-ink.a)+ink.rgb;
    if(grid>0.){
      vec2 step1=abs(fract(p+.5)-.5),step5=abs(fract(p/5.+.5)-.5)*5.;
      float pixels=scale*gl_FragCoord.w;
      float minor=(1.-smoothstep(.15,.82,min(step1.x,step1.y)*pixels))*smoothstep(6.,15.,pixels);
      float major=(1.-smoothstep(.12,1.,min(step5.x,step5.y)*pixels))*smoothstep(2.2,8.,pixels);
      col=mix(col,vec3(.12,.26,.29),max(major*.27,minor*.16));
    }
  }
  if(surface>-.5){
    col*=mix(vec3(.72,.84,1.),vec3(1.),light)*(.53+.47*light);
    if(night&&surface<.5)col*=vec3(.73,.8,1.);
    if(heightMap&&surface>.5&&surface<2.5)col=mix(col,texture2D(ground,p/gridSize).rgb,.24);
  }
  if(eye.y>0.){
    float distanceToEye=distance(xyz,eye);
    if(surface< -1.5){
      // The grain follows the vertical boards, including the recessed planter faces.
      float grain=sin(xyz.x*164.+sin(xyz.z*3.+xyz.x*14.)*1.1);
      col*=.95+.04*grain+.047*hash(floor(xyz.xz*vec2(177.,11.)));
    }
    if(surface>.5&&surface<1.5){
      float soft=sin(p.x*3.+cos(p.y*3.))*.5+.5;
      col*=mix(vec3(.90,.935,1.),vec3(1.,.999,.993),soft*.4+.6*hash(floor(p*16.)));
    }
    if(surface>1.5&&surface<2.5){
      float glint=sin(p.y*17.+sin(p.x*4.)+.6*sin(p.x*9.+p.y*4.));
      col=mix(col,vec3(.37,.82,.94),.26+.15*glint);
    }
    if(surface>=-.5 || surface< -1.5){
      col=mix(col*vec3(.89,.94,1.),col*vec3(1.07,1.015,.983),light);
      if(strollCam.z<1.5)col=mix(col,vec3(.759,.87,.97),smoothstep(30.,118.,distanceToEye)*.67);
    }
  }
  if(eye.y>0.&&strollCam.z>.5&&strollCam.z<1.5){
    float mist=smoothstep(8.,35.,distance(xyz.xy,eye.xy));
    if(strollCam.w>.5){
     if(surface>-.5) col*=vec3(.76,.71,.89);
     col=mix(col,vec3(.98,.63,.55),mist*.8);
    }else col=mix(col,vec3(.98,.865,.77),mist*.86);
  }
  gl_FragColor=vec4(col,1.);
}`;
function program(gl){
 const p=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(p,sh);gl.deleteShader(sh);
 }
 gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 gl.useProgram(p);return p;
}
return class IslandView extends IslandLens{
 constructor(canvas){
  super();
  const gl=this.gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,preserveDrawingBuffer:false});
  this.canvas=canvas;
  this.groups=[];
  this.paint=document.createElement('canvas');
  if(!gl){
    this.size=1536;
    this.paint.width=this.paint.height=this.size;
    this.software=new CanvasIsland(canvas);
    return;
  }
  const p=program(gl);
  this.attrs=['position','tint','material'].map(k=>gl.getAttribLocation(p,k));
  this.uniform={};
  for(const k of ['frame','camera','strollCam','eye','lens','scale','gridSize','spacing','grid','night','shadowPass','heightMap','ground','shade'])
   this.uniform[k]=gl.getUniformLocation(p,k);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  for(const a of this.attrs)gl.enableVertexAttribArray(a);
  this.size=Math.min(2048,gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
  this.paint.width=this.paint.height=this.size;
  this.texture=gl.createTexture();this.shadow=gl.createTexture();
  this.fbo=gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER,this.fbo);
  gl.bindTexture(gl.TEXTURE_2D,this.shadow);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,this.size,this.size,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.NEAREST);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.shadow,0);
  this.depth=gl.createRenderbuffer();
  gl.bindRenderbuffer(gl.RENDERBUFFER,this.depth);
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,this.size,this.size);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,this.depth);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Missing depth buffer');
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.uniform1i(this.uniform.ground,0);gl.uniform1i(this.uniform.shade,1);
  gl.uniform1f(this.uniform.spacing,1.25/this.size);
 }
 upload(i,b){
  const g=this.gl;
  if(this.software){this.groups[i]={data:new Float32Array(b.data)};this.lit=null;return}
  if(this.groups[i])g.deleteBuffer(this.groups[i].buf);
  const buf=g.createBuffer();
  g.bindBuffer(g.ARRAY_BUFFER,buf);
  g.bufferData(g.ARRAY_BUFFER,new Float32Array(b.data),g.STATIC_DRAW);
  this.groups[i]={buf,count:b.data.length/7};
  this.lit=null;
 }
 build(key,raw,w,h){
  if(this.land?.key===key&&this.land.plan===islandPlans[key]?.model())return;
  const land=this.land=new Terrain(key,raw,w,h);
  this.upload(0,terrainMesh(land));
  if(land.plan&&!this.groups[7]){
    const sky=pierSky();
    // Also close the southern, eastern and western horizons for reverse views.
    for(const [[x,y],[a,d]] of [[[-36,-46],[-36,191]],[[-36,191],[204,191]],[[204,191],[204,-46]]])
     sky.quad([x,y,-12],[a,d,-12],[a,d,227],[x,y,227],rgb('#91c4e8'),6);
    this.upload(7,sky);
  }
  const groups=Array.from({length:9},()=>new Batch());
  for(const [name,anchors] of Object.entries(land.plan?.anchors??islandAnchors[key])){
    const prop=['ice','lamp','moon'].includes(name)||(land.plan&&['bench','planter','screen','boat','flowers'].includes(name));
    const group=name==='vignette'?5:name==='seedling'?2:name==='screen'?8:['bridge','ramp','jetty'].includes(name)?1:['house','pavilion','stall','wheel','stove','table','crate','logs'].includes(name)?3:prop?5:4;
    for(const entry of anchors)scenery(groups[group],land,name,entry);
  }
  if(land.plan?.gaze){
    const b=groups[3];
    b.box(88.5,77,layerHeight-.2,20,27,.255,'#f3d7ad');
    b.box(34,131,-1.68,5.7,15.6,1.78,'#996746');
    b.box(34,136,-1.68,16,6.1,1.82,'#af754d');
    for(let k=0;k<15;k++)b.box(34,124+k,.1,5.65,.91,.08,'#cf9864');
  }
  if(land.snow&&!land.plan){
    const b=groups[3];
    b.box(89,77,layerHeight-.29,20.8,26.7,.34,'#dbbfa2');
    b.box(89,77,layerHeight+.05,18.7,24.4,.055,land.night?'#aac2df':'#f3e4cd');
    for(const x of [81.5,96])for(const y of [67.5,73.5,79.5,85.5])scenery(b,land,'pine',[x,y,2.5]);
    b.box(34,131,-1.68,5.7,15.6,1.78,'#996746');
    b.box(34,135,-1.68,16,6.1,1.82,'#af754d');
    for(let k=0;k<15;k++)b.box(34,124+k,.1,5.65,.91,.08,'#cf9864');
  }
  for(const k of [1,2,3,4,5])this.upload(k,groups[k]);
  if(land.plan)this.upload(8,groups[8]);
  this.closeup=null;this.decor=null;this.lastInk='';
 }
 // Reuse the actual terrain, anchors and custom placements. A separate small
 // batch avoids clipping the crowns of boundary trees or hiding the front door.
 courtyard(plot,things){
  const id=JSON.stringify([plot,things]);
  if(id===this.closeup)return;
  const [x,y,w,h]=plot,inside=([a,b])=>a>=x-.5&&a<x+w-.5&&b>=y-.5&&b<y+h-.5;
  const land=this.land,b=terrainMesh(land,plot);
  for(const [name,list] of Object.entries(land.plan.anchors)){
   for(const a of list)if(inside(a))scenery(b,land,name,a);
  }
  for(const {p,k} of things)if(inside(p)){
   scenery(b,land,['maple','gold','sakura','fir','flowers','lamp','bench','house'][k],[...p,[6,4,5,4,2,2,3.5,8][k],6,'#2f8278']);
  }
  this.plotMesh=new Float32Array(b.data);this.upload(9,b);this.closeup=id;
 }
 updateObjects(things){
  const id=JSON.stringify(things);if(this.decor===id)return;
  const b=new Batch();
  for(const {p:[x,y],k} of things){
   const type=['maple','gold','sakura','fir','flowers','lamp','bench','house'][k];
   scenery(b,this.land,type,[x,y,[6,4,5,4,2,2,3.5,8][k],6,'#2f8278']);
  }
  this.upload(6,b);this.decor=id;
 }
 ink(images,flags,height,numbers,margin,survey){
  const stamp=[flags[1],flags[2],flags[3],flags[5],!!height,!!numbers,!!survey].join();
  if(this.lastInk===stamp)return;
  const ctx=this.paint.getContext('2d'),s=this.size,g=this.gl,{w,h}=this.land;
  ctx.clearRect(0,0,s,s);
  const draw=img=>ctx.drawImage(img,(margin-.5)*18,(margin-.5)*18,w*18,h*18,0,0,s,s);
  if(height){draw(height);if(numbers)draw(numbers)}
  else{
    for(const i of [1,2,5]){
      if(flags[i]&&!(this.land.plan?.stroll&&i===5)){
        if(images[i].naturalWidth===0)return;
        draw(images[i]);
      }
    }
    if(survey)draw(survey);
    if(this.land.night){
      const glow=(x,y,r,alpha)=>{
        const a=(x+.5)*s/w,b=(y+.5)*s/h,l=ctx.createRadialGradient(a,b,0,a,b,r*s/w);
        l.addColorStop(0,'rgba(255,188,59,'+alpha+')');l.addColorStop(1,'rgba(255,161,46,0)');
        ctx.fillStyle=l;ctx.fillRect(a-r*s/w,b-r*s/w,2*r*s/w,2*r*s/w);
      };
      if(flags[5])for(const [x,y] of islandAnchors.moon.lamp)glow(x,y,2.7,.66);
      if(flags[3])for(const [x,y,w,d] of islandAnchors.moon.house)glow(x,y+d/2,4,.54);
    }
  }
  if(this.software){this.software.texture(this.paint);this.lastInk=stamp;return}
  g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.texture);
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,this.paint);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
  for(const p of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,p,g.CLAMP_TO_EDGE);
  g.generateMipmap(g.TEXTURE_2D);
  this.lastInk=stamp;
 }
 render(state,output=false){
  const {width,height,images,things,relief,numbers,margin}=state;
  const g=this.gl,u=this.uniform,c=this.canvas;
  if(!height||!width||g?.isContextLost())return;
  const eye=state.eye;
  // A clean preview shows the finished build with no route decals, map grid or height tint.
  const flags=eye?[true,true,true,true,true,false,false]:images.map(el=>!el.hidden);
  const layers=eye?[0,1,2,3,4,5,6,7]:relief?[0]:[0,1,2,3,4,5,6].filter(i=>i===0||i===6||flags[i]);
  if(this.land.plan&&!relief&&(eye?!state.removeScreen:flags[5]))layers.push(8);
  const ratio=this.software?Math.min(output?2:1.25,Math.sqrt((output?3500000:1150000)/(width*height))):output?2:Math.max(1,window.devicePixelRatio||1);
  const resolution=Math.min(ratio,output?4096/Math.max(width,height):2400/Math.max(width,height),this.size*2/Math.max(width,height));
  const w=Math.round(width*resolution),h=Math.round(height*resolution);
  if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  if(state.yard){this.courtyard(state.yard,things);layers.splice(0,layers.length,9)}
  else this.updateObjects(things);
  this.ink(images,flags,relief,numbers,margin,state.survey);
  if(!this.lastInk)return;
  if(eye){
    const [x,y,z]=eye, [tx,ty]=state.gaze||this.land.plan.gaze||this.land.plan.anchors.screen[0];
    const yaw=Math.atan2(tx-x,y-ty);
    const tanX=state.tan||Math.max(.635,.296*width/height);
    const footing=state.yard?this.land.at(...state.base):state.base?Math.max(this.land.at(...state.base),this.land.at(x,y)):this.land.at(x,y);
    this.streetEye=state.yard?StrollCamera.frame(this.plotMesh,state,yaw,footing):[x,y,z+(this.land.plan.gaze?Math.max(0,footing):0)];
    this.streetLens=[Math.cos(yaw),Math.sin(yaw),1/tanX,width/(height*tanX)];
  }
  const slope=state.slope||0;
  this.look=[Math.sin(slope),Math.cos(slope),state.yard?2:state.base?(this.land.plan?.autumn?1.25:1):0,state.evening?1:0];
  if(this.software){this.software.render(this,layers,flags,state);return}
  if(eye){
    g.uniform4f(u.strollCam,...this.look);
    g.uniform3f(u.eye,...this.streetEye);
    g.uniform4f(u.lens,...this.streetLens);
  }else{
    g.uniform3f(u.eye,0,0,0);
    g.uniform4f(u.camera,...this.eyePos,this.near);
    g.uniform4f(u.lens,this.c,this.s,this.u,this.v);
  }
  g.uniform4f(u.frame,this.cx||0,this.cy||0,width,height);
  g.uniform1f(u.scale,this.focal||1);g.uniform2f(u.gridSize,this.land.w,this.land.h);
  g.uniform1f(u.grid,flags[6]?1:0);g.uniform1i(u.night,this.land.night);g.uniform1i(u.heightMap,!!relief);
  const paint=(shadows=false)=>{
    for(const i of layers){
      if(i===7&&shadows)continue;
      const {buf,count}=this.groups[i];if(!count)continue;
      g.bindBuffer(g.ARRAY_BUFFER,buf);
      this.attrs.forEach((a,j)=>g.vertexAttribPointer(a,j===2?1:3,g.FLOAT,false,28,j*12));
      g.drawArrays(g.TRIANGLES,0,count);
    }
  };
  g.activeTexture(g.TEXTURE1);
  if(this.lit!==layers.join()){
    g.bindTexture(g.TEXTURE_2D,this.texture);
    g.bindFramebuffer(g.FRAMEBUFFER,this.fbo);g.viewport(0,0,this.size,this.size);
    g.clearColor(0,0,0,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
    g.uniform1i(u.shadowPass,true);paint(true);
    g.bindFramebuffer(g.FRAMEBUFFER,null);this.lit=layers.join();
  }
  g.bindTexture(g.TEXTURE_2D,this.shadow);
  g.viewport(0,0,w,h);if(state.yard)g.clearColor(.943,.949,.899,1);else g.clearColor(.4,.8,.84,1);
  g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniform1i(u.shadowPass,false);paint();
 }
};
})();
