'use strict';
// One model per existing building. All trim belongs to the building mesh.
// Rotation and the world transform are handled by the same caller as other plans.
function autumnHouse(b,x,y,z,w,d,paint,label){
 const civic=label==='友邻中心',shop=label==='商店',archive=label==='馆',home=label==='自宅';
 const index=Number(label)||0;
 const tile=paint||'#417569',wine='#713a24',beam='#945431',dark='#522d22',trim='#efb765',gold='#ffd585';
 const wall=archive?'#ffe8c8':home?'#fff5cd':index%3===1?'#ffe3b0':'#ffefcd';
 const W=w*.865,D=d*.816,scale=Math.min(w,d),h=Math.max(2.78,scale*.608);
 const A=W*.5,B=D*.5,base=z+.27,eave=base+h;
 const rgb=(hex,t=1)=>[1,3,5].map(i=>Math.min(1,parseInt(hex.slice(i,i+2),16)*t/255));
 const box=(u,v,Z,width,depth,height,c)=>b.box(x+u,y+v,Z,width,depth,height,c);
 // Thin lattice and timber insets stay legible in perspective without full
 // overlapping window boxes. Face numbers run south, east, north, west.
 function panel(face,u,H,W,T,offset,c,glow=false){
  const faceY=face%2===0,sgn=face<2?1:-1;
  const p=(s,t)=>faceY?[x+s,y+sgn*(B+offset),base+t]:[x+sgn*(A+offset),y+s,base+t];
  b.quad(p(u-W*.5,H),p(u+W*.5,H),p(u+W*.5,H+T),p(u-W*.5,H+T),rgb(c,[1,.86,.78,.98][face]),glow?-1:0);
 }
 function windowAt(face,u,size,high=h*.49){
  const f=h*.27;
  panel(face,u,f-.1,size+.16,high+.2,.022,dark);
  panel(face,u,f,size,high,.04,'#ffcf75',true);
  panel(face,u,f,.067,high,.055,wine);
  panel(face,u,f+high*.58,size,.062,.058,wine);
  if(!face){
   const g=base+f;
   box(u,B+.082,g-.148,size+.29,.23,.095,beam);
   box(u,B+.072,g+high+.065,size+.23,.195,.1,beam);
   for(const sign of [-1,1])panel(0,u+sign*size*.28,f+high*.58,.041,high*.42,.057,wine);
  }
 }
 box(0,0,z-.14,W+.34,D+.34,.41,'#886345');
 box(0,0,z+.16,W+.37,D+.37,.11,'#d7ac78');
 box(0,0,base,W,D,h,wall);
 box(0,0,base,W+.11,D+.11,.31,beam);
 box(0,0,eave-.28,W+.2,D+.2,.3,beam);
 box(0,0,eave-.3,W+.21,D+.21,.052,trim);
 for(const sign of [-1,1]){
  for(const side of [-1,1]){
   box(sign*(A-.056),side*B,base,.18,.16,h-.18,wine);
   box(sign*(A-.056),side*B,base,.23,.2,.27,'#b0987a');
  }
  windowAt(0,sign*.64*A,W*.18);windowAt(2,sign*.47*A,W*.21);
  for(const face of [1,3])windowAt(face,sign*.46*B,D*.2,h*.435);
 }
 const door=Math.min(civic?2.75:1.75,W*.288),H=h*.738;
 box(0,B+.144,z+.035,door+.62,.52,.161,'#bd9161');
 box(0,B+.144,z+.185,door+.4,.42,.123,'#f5d19c');
 panel(0,0,0,door+.24,H+.26,.097,dark);
 for(const side of [-1,1]){
  box(side*(door*.5+.1),B+.07,base,.146,.148,h-.19,wine);
  panel(0,side*door*.253,.034,door*.482,H,.118,home?tile:beam);
  panel(0,side*door*.253,H*.508,door*.357,H*.393,.136,trim);
  panel(0,side*door*.253,H*.545,door*.29,H*.325,.142,'#ffdf90',true);
  panel(0,side*door*.253,H*.54,.05,H*.335,.162,wine);
  panel(0,side*door*.253,H*.705,door*.303,.046,.163,wine);
  panel(0,side*door*.253,.13,door*.366,H*.329,.136,wine);
  panel(0,side*door*.08,H*.42,.07,.095,.164,gold);
 }
 box(0,B+.126,base+H,door+.4,.17,.15,beam);
 box(0,B+.185,base+H+.084,door*.83,.122,.326,trim);
 panel(0,0,H+.116,door*.78,.26,.25,tile);
 panel(0,0,H+.19,door*.45,.053,.258,gold);
 // Four flared hip panels meet on a high ridge. The cornice curves back up
 // at the ends. Three stepped pitches retain a clay tile silhouette from above.
 function roof(S,R,Z,rise,up){
  const ridge=S*(archive?.49:civic?.68:.61);
  const point=(t,u,v)=>[x+u*(ridge+(S-ridge)*t),y+v*R*t,
    Z+rise*(1-t)*(1-.47*t)+up*(u**4)*(.34+.66*t*t)+.095*(v*v)*(t**4)];
  const steps=[0,.24,.49,.69,.86,1],run=[-1,-.77,-.45,0,.45,.77,1];
  for(const face of [1,-1,2,-2]){
   const side=Math.abs(face)===2,dir=Math.sign(face);
   const at=(t,u)=>side?point(t,dir,u):point(t,u,dir);
   const light=side?(face>0?.83:.96):(face>0?1.1:.845);
   for(let j=1;j<run.length;j++){
    const a=run[j-1],c=run[j];
    for(let i=1;i<steps.length;i++){
      const l=steps[i-1],r=steps[i],tone=rgb(tile,light*(1.1-.043*i+.03*(j%2)));
      if(side&&i===1)b.tri(at(l,a),at(r,a),at(r,c),tone);
      else b.quad(at(l,a),at(r,a),at(r,c),at(l,c),tone);
      const dropped=(p,h)=>[p[0],p[1],p[2]-h];
      const p=at(r,a),q=at(r,c);
      if(r<1){
       const line=(t,u)=>{const v=at(t,u);v[2]+=.017;return v};
       b.quad(line(r-.016,a),line(r,a),line(r,c),line(r-.016,c),rgb(tile,light*.75));
      }else{
       b.quad(p,q,dropped(q,.14),dropped(p,.14),rgb(dark));
       b.quad(dropped(p,.14),dropped(q,.14),dropped(q,.208),dropped(p,.208),rgb(trim,light));
       b.tri(dropped(p,.208),dropped(q,.208),[x,y,Z-.295],rgb(wine,.82));
      }
    }
   }
  }
  box(0,0,Z+rise-.043,ridge*2.06,.215,.2,rgb(tile,.79));
  for(const sign of [-1,1]){
   box(sign*ridge,0,Z+rise+.061,.226,.228,.205,rgb(tile,.75));
   box(sign*ridge,0,Z+rise+.254,.229,.23,.058,gold);
  }
 }
 roof(w*.523,d*.524,eave+.027,scale*(civic?.252:.334),scale*.054);
 if(civic){
  const upper=eave+scale*.208;
  box(0,0,upper,W*.64,D*.53,.83,wall);
  box(0,0,upper+.48,W*.645,D*.536,.35,beam);
  for(let i=-3;i<=3;i++)box(i*W*.084,B*.535,upper+.276,W*.056,.12,.34,trim);
  roof(W*.405,D*.418,upper+.875,scale*.17,scale*.031);
 }
 // Accents stay below the eaves. Shops have hanging cloth valances.
 if(shop||archive){
  const n=archive?3:5;
  for(let i=0;i<n;i++){
   const u=(i-(n-1)*.5)*door*.53;
   box(u,B+.33,eave-.85,door*.513,.052,.856,i%2?'#f6d594':tile);
   box(u,B+.368,eave-.785,door*.513,.034,.066,i%2?tile:'#f4d584');
  }
 }
 const lamps=civic||home||shop||archive?[-1,1]:[index%2?1:-1];
 for(const side of lamps){
  const u=side*(A-.16),v=B+.28;
  box(u,v,eave-.38,.064,.06,.444,dark);
  box(u,v,eave-.416,.27,.22,.1,beam);
  b.ring(x+u,y+v,eave-.746,.176,.193,.341,index%3===1?'#ff8854':'#ffd371',6,.24,-1);
  box(u,v,eave-.797,.245,.199,.062,beam);
  box(u,v,eave-.929,.045,.044,.136,'#db6337');
 }
}
