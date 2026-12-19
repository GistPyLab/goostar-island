'use strict';
// Orthographic map viewer. One world unit is one terrain cell. North is -Y, up is +Z.
const IslandView = (() => {
const layerHeight=2.15, sea=-1.8, rad=Math.PI/180;
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);
const tone=(c,f)=>c.map(v=>v*f);
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const noise=(x,y)=>{const s=Math.sin(x*15.47+y*73.71)*3581.317;return s-Math.floor(s)};
const water=t=>t==='F'||t==='W';
const palettes={
 whale:['#edf5f4','#d2e7ed','#a7cbd8','#89b8cd','#6893ad','#207b99','#f2dbb5','#7795a5'],
 gate:['#b6da79','#a9d370','#9cc968','#8bbb65','#74ac5e','#48b9cc','#f8db9c','#b37d52'],
 plum:['#f8f6ea','#e1efef','#d2e7ec','#c3dfe7','#ade1e7','#5dc2c5','#f3dec0','#7193a4'],
 crystal:['#e4f4fb','#d9eafa','#c0e1f8','#b1dcf1','#a4d4ee','#22bde1','#bdd6e4','#6897ba'],
 bear:['#fff2df','#fae9d5','#f6e5d4','#efddcd','#d9c3ad','#60bfc8','#ecc898','#b8856f'],
 moon:['#91b3d8','#86abd6','#759acb','#6991be','#567ca3','#256795','#5985af','#354e7d']
};
class Terrain {
 constructor(key,raw,w,h){
  this.key=key;this.w=w;this.h=h;this.raw=raw;this.snow=key!=='gate';this.night=key==='moon';
  this.colors=palettes[key].map(rgb);
  // The original gate plan gives no water altitudes. Match the two cascades to
  // the drawn terraces for display only. Measurements never use these estimates.
  this.z=Array.from(raw,(t,i)=>{
    const x=i%w,y=Math.floor(i/w);
    if(t==='X')return sea;
    if(t==='B')return -.38;
    if(!water(t))return +t*layerHeight;
    let h=key==='whale'?WhalePlan.model().levels[i]:0;
    if(!this.snow){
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
class Lens{
 constructor(){this.turn(22,39)}
 turn(yaw,pitch){
  this.yaw=(yaw%360+360)%360;this.pitch=Math.max(22,Math.min(68,pitch));
  this.c=Math.cos(this.yaw*rad);this.s=Math.sin(this.yaw*rad);
  this.u=Math.sin(this.pitch*rad);this.v=Math.cos(this.pitch*rad);
 }
 fit(w,h){
  const a=this.land.w+(this.land.snow?0:7),b=this.land.h+(this.land.snow?0:7),c=Math.abs(this.c),s=Math.abs(this.s);
  return Math.min((w-26)/(a*c+b*s+3),Math.max(90,h-(w<580?146:124))/((a*s+b*c)*this.u+21*this.v+2));
 }
 project([x,y,z=this.land.at(x,y)]){
  return [this.c*x-this.s*y,(this.s*x+this.c*y)*this.u-z*this.v];
 }
 // Intersect the viewing ray with the grid. Traverse cell boundaries from front to back,
 // including vertical risers so the near plateau wins when multiple cells overlap.
 pick(a,b){
  const {land,c,s,u,v}=this;
  const at=z=>{const r=(b+v*z)/u;return [a*c+r*s,-a*s+r*c]};
  let top=land.steps[0]+.01;
  const [x,y]=at(top),dx=-s*v/u,dy=-c*v/u;
  let ix=Math.round(x),iy=Math.round(y),t=0;
  const sx=Math.sign(dx),sy=Math.sign(dy);
  let tx=Math.abs(dx)<1e-8?Infinity:(ix+.5*sx-x)/dx;
  let ty=Math.abs(dy)<1e-8?Infinity:(iy+.5*sy-y)/dy;
  const stepX=Math.abs(1/dx),stepY=Math.abs(1/dy);
  while(t<=top-sea+.001){
    const z=land.at(ix,iy),d=Math.max(t,top-z);
    if(d<=Math.min(tx,ty)+1e-7){
      const [px,py]=at(top-d);
      return [ix+Math.max(-.49999,Math.min(.49999,px-ix)),iy+Math.max(-.49999,Math.min(.49999,py-iy)),top-d];
    }
    if(tx<ty){ix+=sx;t=tx;tx+=stepX}else{iy+=sy;t=ty;ty+=stepY}
  }
  return [...at(sea),sea];
 }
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
function terrainMesh(land){
 const b=new Batch(),{raw,w,h,colors,night,snow}=land;
 const foam=rgb(night?'#94d1f7':'#d6fffc');
 // The sea extends beyond the view. Its surface is independent of the land texture.
 b.plane(-1100,-1100,2400,2400,sea-.015,rgb(night?'#163b68':'#6ecdd3'),5);
 // A narrow sand skirt matches the non-editable margin in the original map.
 if(!snow){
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
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x,t=raw[i],z=land.z[i];if(t==='X')continue;
  const wet=water(t),sand=t==='B';
  const col=colors[wet?5:sand?6:+t];
  let intensity=1+(noise(x,y)-.5)*.024;
  for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
    const j=land.index(x+dx,y+dy);
    const low=(!snow&&j<0)?-.42:land.at(x+dx,y+dy),adj=raw[j]||(snow?'X':'B');
    if(low>z+.1){intensity-=wet?.069:.047;continue}
    if(z<=low+.01)continue;
    const a=x+dx*.5+dy*.5,d=y+dy*.5-dx*.5;
    const face=(start,end,c,m)=>b.quad([a,d,start],[a-dy,d+dx,start],[a-dy,d+dx,end],[a,d,end],c,m);
    const lit=(dx===1?.81:dx===-1?1:dy===1?.96:.77)*(.98+.04*noise(x,y));
    const fall=wet&&water(adj)&&z-low>1;
    if(fall){
      face(low,z,tone(colors[5],1.14),4);
      face(low,low+.34,foam,4);continue;
    }
    const color=sand?mix(colors[6],colors[7],.42):colors[7];
    const lip=sand?.13:Math.min(.32,(z-low)*.26);
    face(low,z-lip,tone(color,lit),3);
    face(z-lip,z,tone(col,.91*lit),3);
    if(adj==='X'||water(adj)){
      const p=.28,k=low+.027;
      b.quad([a,d,k],[a-dy,d+dx,k],[a-dy+dx*p,d+dx+dy*p,k],[a+dx*p,d+dy*p,k],tone(foam,adj==='X'?.96:.91),0);
    }
  }
  b.plane(x-.5,y-.5,1,1,z,tone(col,intensity),wet?2:1);
 }
 return b;
}
function scenery(b,land,name,[x,y,w,d,paint]){
 const z=land.at(x,y),rnd=noise(x,y),{snow,night}=land;
 const frost=night?'#b4d1fc':'#fffefa',wood='#9a5935',dark='#6b412e';
 const box=(...args)=>b.box(...args),ring=(...args)=>b.ring(...args);
 if(name==='house'){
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
     for(const i of [-1,1]){
       box(x+i*W*.442,y+e*D*.5,z+.31,.23,.18,H-.27,wood);
       box(x+i*W*.296,y+e*D*.503,z+.26*H+.3,W*.172,.14,H*.43,dark);
       box(x+i*W*.296,y+e*(D*.503+.065),z+.28*H+.39,W*.136,.06,H*.32,'#ffcb58',-1);
     }
     box(x+e*W*.5,y,z+.26*H+.3,.14,D*.36,H*.43,dark);
     box(x+e*(W*.5+.07),y,z+.3*H+.3,.1,D*.3,H*.31,'#ffca55',-1);
   }
   box(x,y+D*.5,z+.31,W*.21,.24,H*.68,wood);
   box(x,y+D*.5+.36,z+.02,W*.33,.83,.31,'#bd865e');
   box(x,y,base+T+.2,2*s+.06,.22,.21,snow?frost:paint);
   box(x+s*.52,y-r*.36,base+.15,.71,.8,T+.5,'#ae5940');
   box(x+s*.52,y-r*.36,base+T+.6,.88,.95,.22,snow?frost:dark);
 }else if(name==='screen'){
   for(const i of [-1,1])box(x+i*1.14,y,z,.22,.45,3.2,dark);
   for(let i=0;i<7;i++)box(x,y,z+.14+i*.41,2.16,.33,.385,i%2?'#205777':'#296884');
   box(x,y,z+3.07,2.65,.64,.19,frost);
 }else if(name==='planter'){
   box(x,y,z,2.28,1.02,1.05,wood);
   box(x,y,z+1.04,2.48,1.22,.2,'#da995b');
   box(x,y,z+1.24,2.08,.82,.04,dark);
   for(const i of [-1,1])box(x+i*.88,y,z,.19,1.15,1.06,dark);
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
 }else if(name==='stall'){
   const s=snow?.72:1;
   box(x,y,z,4.4*s,2.4*s,1.12,wood);
   for(const i of [-1,1])box(x+i*1.94*s,y,z,.18,.18,2.65,dark);
   for(let i=-2;i<=2;i++)box(x+i*s,y,z+2.3,s,2.96*s,.6,i%2?'#fff0c6':'#df6843');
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
   box(x,y,z+.62,3.35,1.2,.23,wood);box(x,y-.54,z+.71,3.35,.22,1,dark);
   for(const i of [-1,1])box(x+i,y,z,.26,.93,.66,dark);
 }else if(name==='flowers'){
   ring(x,y,z,.86,.65,.48,'#55924f');for(let i=0;i<4;i++)ring(x+.51*Math.sin(i*1.57),y+.51*Math.cos(i*1.57),z+.4,.39,.27,.41,i%2?'#ff7091':'#ffcb42',6);
 }else{
   const R=w*.51,H=R*(.99+rnd*.25);
   ring(x,y,z-.25,R*.19,R*.13,H*1.38+.25,wood,6);
   if(['fir','pine','bamboo'].includes(name)){
     const n=name==='bamboo'?4:3;
     for(let j=0;j<n;j++){
       const t=z+H*(.65+j*.64),r=R*(1-j*.175),h=H*1.52;
       const green=name==='bamboo'?'#54a578':name==='pine'?'#388662':'#196b5d';
       ring(x,y,t,r,0,h,tone(rgb(green),.91+j*.09),8,rnd);
       if(snow)ring(x,y,t+h*.37,r*.73,0,h*.69,frost,8,rnd);
     }
   }else{
     const col=tone(rgb(({maple:'#ef5526',sakura:'#ff9bb1',leaf:'#77b143',gold:'#ffb12c',rose:snow?'#eb545f':'#f88495'})[name]||'#85bd4b'),.95+rnd*.12);
     ring(x,y,z+H*.66,R*.63,R,H*.65,tone(col,.87),9,rnd);
     ring(x,y,z+H*1.31,R,R*.83,H*.76,col,9,rnd);
     ring(x,y,z+H*2.07,R*.83,R*.44,H*.46,tone(col,1.085),9,rnd);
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
  }else{
    vec2 p=vec2(dot(lens.xy,vec2(position.x,-position.y)),dot(lens.yx,position.xy));
    float depth=p.y*lens.w+position.z*lens.z;
    p.y=p.y*lens.z-position.z*lens.w;
    gl_Position=vec4(((frame.xy+scale*p)/frame.zw*2.-1.)*vec2(1.,-1.),-depth/440.,1.);
  }
}`;
const fs=`
precision highp float;
varying vec3 xyz;
varying vec3 color;
varying vec2 lightUV;
varying float surface;
uniform vec2 gridSize;
uniform bool shadowPass,night,heightMap;
uniform float scale,spacing,grid;
uniform sampler2D ground,shade;
float hash(vec2 p){return fract(sin(dot(mod(p,171.),vec2(47.14,7.45)))*4253.68);}
void main(){
  if(shadowPass){gl_FragColor=vec4((xyz.z+4.)/32.,0.,0.,1.);return;}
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
      float minor=(1.-smoothstep(.15,.82,min(step1.x,step1.y)*scale))*smoothstep(6.,15.,scale);
      float major=(1.-smoothstep(.12,1.,min(step5.x,step5.y)*scale))*smoothstep(2.2,8.,scale);
      col=mix(col,vec3(.12,.26,.29),max(major*.27,minor*.16));
    }
  }
  if(surface>-.5){
    col*=mix(vec3(.72,.84,1.),vec3(1.),light)*(.53+.47*light);
    if(night&&surface<.5)col*=vec3(.73,.8,1.);
    if(heightMap&&surface>.5&&surface<2.5)col=mix(col,texture2D(ground,p/gridSize).rgb,.24);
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
return class IslandView extends Lens{
 constructor(canvas){
  super();
  const gl=this.gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,preserveDrawingBuffer:false});
  if(!gl)throw Error('WebGL unavailable');
  const p=program(gl);
  this.canvas=canvas;
  this.attrs=['position','tint','material'].map(k=>gl.getAttribLocation(p,k));
  this.uniform={};
  for(const k of ['frame','lens','scale','gridSize','spacing','grid','night','shadowPass','heightMap','ground','shade'])
   this.uniform[k]=gl.getUniformLocation(p,k);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  for(const a of this.attrs)gl.enableVertexAttribArray(a);
  this.size=Math.min(2048,gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
  this.groups=[];
  this.paint=document.createElement('canvas');this.paint.width=this.paint.height=this.size;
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
  if(this.groups[i])g.deleteBuffer(this.groups[i].buf);
  const buf=g.createBuffer();
  g.bindBuffer(g.ARRAY_BUFFER,buf);
  g.bufferData(g.ARRAY_BUFFER,new Float32Array(b.data),g.STATIC_DRAW);
  this.groups[i]={buf,count:b.data.length/7};
  this.lit=null;
 }
 build(key,raw,w,h){
  if(this.land?.key===key)return;
  const land=this.land=new Terrain(key,raw,w,h);
  this.upload(0,terrainMesh(land));
  const groups=Array.from({length:6},()=>new Batch());
  for(const [name,anchors] of Object.entries(key==='whale'?WhalePlan.model().anchors:islandAnchors[key])){
    const prop=['ice','lamp','moon'].includes(name)||(key==='whale'&&['bench','planter','screen','boat','flowers'].includes(name));
    const group=['bridge','jetty'].includes(name)?1:['house','pavilion','stall','wheel'].includes(name)?3:prop?5:4;
    for(const entry of anchors)scenery(groups[group],land,name,entry);
  }
  if(land.snow&&key!=='whale'){
    const b=groups[3];
    b.box(89,77,layerHeight-.29,20.8,26.7,.34,'#dbbfa2');
    b.box(89,77,layerHeight+.05,18.7,24.4,.055,land.night?'#aac2df':'#f3e4cd');
    for(const x of [81.5,96])for(const y of [67.5,73.5,79.5,85.5])scenery(b,land,'pine',[x,y,2.5]);
    b.box(34,131,-1.68,5.7,15.6,1.78,'#996746');
    b.box(34,135,-1.68,16,6.1,1.82,'#af754d');
    for(let k=0;k<15;k++)b.box(34,124+k,.1,5.65,.91,.08,'#cf9864');
  }
  for(const k of [1,3,4,5])this.upload(k,groups[k]);
  this.decor=null;this.lastInk='';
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
 ink(images,flags,height,numbers,margin){
  const stamp=[flags[1],flags[2],flags[3],flags[5],!!height,!!numbers].join();
  if(this.lastInk===stamp)return;
  const ctx=this.paint.getContext('2d'),s=this.size,g=this.gl,{w,h}=this.land;
  ctx.clearRect(0,0,s,s);
  const draw=img=>ctx.drawImage(img,(margin-.5)*18,(margin-.5)*18,w*18,h*18,0,0,s,s);
  if(height){draw(height);if(numbers)draw(numbers)}
  else{
    for(const i of [1,2,5]){
      if(flags[i]){
        if(images[i].naturalWidth===0)return;
        draw(images[i]);
      }
    }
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
  g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.texture);
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,this.paint);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
  for(const p of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,p,g.CLAMP_TO_EDGE);
  g.generateMipmap(g.TEXTURE_2D);
  this.lastInk=stamp;
 }
 render(state,output=false){
  const {width,height,ox,oy,scale,images,things,relief,numbers,margin}=state;
  const g=this.gl,u=this.uniform,c=this.canvas;
  if(!height||!width||g.isContextLost())return;
  const flags=images.map(el=>!el.hidden);
  const layers=relief?[0]:[0,1,3,4,5,6].filter(i=>i===0||i===6||flags[i]);
  const resolution=Math.min(output?2:Math.max(1,window.devicePixelRatio||1),output?4096/Math.max(width,height):2400/Math.max(width,height),this.size*2/Math.max(width,height));
  const w=Math.round(width*resolution),h=Math.round(height*resolution);
  if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  this.updateObjects(things);
  this.ink(images,flags,relief,numbers,margin);
  if(!this.lastInk)return;
  g.uniform4f(u.lens,this.c,this.s,this.u,this.v);
  g.uniform4f(u.frame,ox,oy,width,height);
  g.uniform1f(u.scale,scale);g.uniform2f(u.gridSize,this.land.w,this.land.h);
  g.uniform1f(u.grid,flags[6]?1:0);g.uniform1i(u.night,this.land.night);g.uniform1i(u.heightMap,!!relief);
  const paint=()=>{
    for(const i of layers){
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
    g.uniform1i(u.shadowPass,true);paint();
    g.bindFramebuffer(g.FRAMEBUFFER,null);this.lit=layers.join();
  }
  g.bindTexture(g.TEXTURE_2D,this.shadow);
  g.viewport(0,0,w,h);g.clearColor(.4,.8,.84,1);
  g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniform1i(u.shadowPass,false);paint();
 }
};
})();
