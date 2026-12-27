'use strict';
// Road layer shared by the planner and both renderers. These motifs are paving
// suggestions and never replace a physical object in the load calculation.
const GardenPaving=(()=>{
 const colors=['#dd9670 #81afaf','#e8798a #83b879','#76b8cb #ebbd72','#ae86be #efa77b','#c28b58 #819966','#6baeb2 #e5b06e',
 '#759880 #bd8558','#ad84b2 #eabc65','#729fb6 #dfa456','#e47f85 #89b392','#6fb4c4 #949fd4','#e1ac59 #7bb991',
 '#cd6755 #e6ac50','#e6b451 #88ac6a','#efb556 #78baba','#d4829a #9396c4','#84ae76 #c3838a','#e98b4c #91b75f',
 '#61a9bf #b8bce4','#b188b4 #dc9457','#ec9b91 #91b8bb','#6879ac #e3b566','#7eafce #7ab7ac','#82a78e #7ca8ac',
 '#c57558 #dfae62','#78b9c7 #6da285','#e2b059 #85b18a','#e78ca1 #83b5c3','#c78c5e #8fac68','#7284b7 #c19dc1',
 '#c4a25a #83a267','#bf7750 #d5aa60','#dd8e91 #80a991','#737eab #c88267','#616f99 #e09a5b','#56729a #c59069'].map(t=>t.split(' '));
 const plant=(g,o)=>{
  const {x,y,label:n}=o;
  if(!/^(灌木围栏|杉树|塔法花树|花卉)$/.test(n))return false;
  const tree=/树$/.test(n),fir=n==='杉树',r=tree?1.1:.47;
  const disk=(a,b,z,c)=>{g.fillStyle=c;g.beginPath();g.arc(a,b,z,0,7);g.fill()};
  disk(x+.12,y+.11,r,'#27453238');disk(x,y,r,fir?'#357566':tree?'#60905c':'#81a96a');
  for(let i=0;i<5;i++){
    const l=i*1.257;
    disk(x+r*.62*Math.cos(l),y+r*.62*Math.sin(l),r*.45,tree?fir?'#458b77':'#77a15f':'#85ad68')
  }
  disk(x-.05,y-.09,r*.73,'#e7f1d4');
  if(n==='花卉'||(o.slot%4===2&&!fir)){disk(x,y,.24,'#f39c99');disk(x,y,.11,'#ffcf6e')}
  return true;
 };
 function paint(g,m){
  const cream='#fff6df',snow='#fffcf1',base='#e9dac0';
  const disk=(a,b,r,c,ry=r)=>{g.fillStyle=c;g.beginPath();g.ellipse(a,b,r,ry,0,0,7);g.fill()};
  function box(x,y,w,h,r,c){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()}
  function line(points,c,width){g.beginPath();g.moveTo(...points[0]);for(let i=1;i<points.length;i++)g.lineTo(...points[i]);g.strokeStyle=c;g.lineWidth=width;g.stroke()}
  function star(x,y,r,c){
   g.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5,t=r*(k%2?.47:1);g.lineTo(x+t*Math.sin(a),y-t*Math.cos(a))}g.closePath();g.fillStyle=c;g.fill()
  }
  function cloud(x,y,c){
    for(const [d,t] of [[.21,'#829895'],[.15,cream],[0,c]])for(const [u,v,r] of [[-.87,.08,.54],[.87,.08,.54],[0,-.18,.8],[0,.21,.48]])disk(x+u,y+v,r+d,t);
    for(let i=0;i<3;i++)star(x+.56*(i-1),y-.27*(i%2),.19,i===1?'#ffcc53':snow);
  }
  for(const s of Stroll.list(m)){
   const [x,y,w,h]=s.plot,i=s.i,n=i+1,[a,b]=colors[i],[u,v]=s.p;
   g.save();g.beginPath();
   for(let j=y;j<y+h;j++)for(let k=x;k<x+w;k++){
    const t=169*j+k,o=m.units[m.used.get(t)];
    if(!/^\d$/.test(m.raw[t])||o&&['bridge','ramp','bed','farm'].includes(o.kind))continue;
    g.rect(k-.5,j-.5,1.003,1.003)
   }
   g.clip();g.beginPath();g.roundRect(x-.32,y-.34,w-.36,h-.35,Math.min(h*.28,1.8));g.clip();
   if(s.unique){
    g.translate(x,y);
    (m.ridge?TerracePaving:CourtPaving).paint(g,s,a,b);
    g.restore();continue
   }
   const lawn=i>=33?'#a3b4ab':i===22?'#b4ce9e':'#bdd398';
   box(x-.5,y-.5,w+.3,h+.4,0,lawn);
   // Give the longer courts a side aisle, the shorter gardens a bending approach.
   const [fx,fy]=s.b,L=s.pads[0],R=s.pads[1];
   const cy=Math.min(y+h-2,Math.max(y+2,fy+1.35));
   const path=[[u,v+1],[u,Math.max(cy,v-1)],[fx,cy],[fx,fy]];
   const long=w>h*1.38,track=[L,[fx,cy],R];
   if(n===23){
    box(101.1,73.2,13.9,10.3,1.55,'#dbd9c6');
    disk(103.77,75.59,3.21,'#efebdf',2.8);disk(112.63,80.36,2.95,'#f7e6c3',2.08);
    disk(113.62,77.3,1.9,'#c1d995',1.55);
    const route=[[106.9,84],[107,82],[108,80],[110,78],[110,76.9]];
    line(route,'#efe8d0',3.8);line(route,'#a5b8c2',3.51);
   }else{
    line(track,cream,3.5);line(track,base,3.16);
    line(path,cream,2.58);line(path,i%2?'#ebd3b5':'#e3cfba',2.26);
    if(long||[4,9,12,20,24,30,32,33].includes(n)){
     const z=[L,[L[0],v-1],[u,v],[R[0],v-1],R];
     line(z,'#fff3cd',1.43);line(z,'#dcc5a2',1.14);
    }
   }
   for(let j=y;j<y+h;j++)for(let k=x;k<x+w;k++){
    g.fillStyle=(k*3+j*5)%7<3?'#fff4eb2e':'#9779630a';g.fillRect(k-.49,j-.49,.986,.986);
    if((k+j)%3===0)disk(k-.31,j-.24,.052,'#ffffffad')
   }
   s.pads.forEach(([px,py],j)=>{
    const c=j?b:a,r=n===23?j?2.07:2.55:Math.min(j?2.36:2.58,w*.19,h*.245);
    if((i+j)%4===0&&n!==23){
      box(px-r,py-r*.83,2*r,1.66*r,.52,cream);box(px-r+.15,py-r*.83+.15,2*r-.3,1.66*r-.3,.4,c);
      box(px-r+.3,py-r*.83+.3,2*r-.6,1.66*r-.6,.33,base);
    }else{
      disk(px,py,r+.06,'#dfc69c',r*.84+.06);disk(px,py,r,cream,r*.84);
      disk(px,py,r-.17,c,r*.84-.17);disk(px,py,r-.33,n===23&&j===0?'#f9e9d3':'#f6e3c2',r*.84-.33);
      for(let k=0;k<14;k++)disk(px+(r-.245)*Math.cos(.449*k),py+(r*.84-.245)*Math.sin(.449*k),.044,snow);
    }
   });
   // Pond ripples, harvest strips and warm paving stay flat on the grid.
   if([3,6,11,15,19,24,26].includes(n)){
    for(let p of [L,R]){
     for(let j=0;j<3;j++){
      const vx=p[0]-1.08+.34*j,vy=p[1]+1.78+.272*j;
      line([[vx,vy],[vx+.549,vy-.094],[vx+1.1,vy],[vx+1.533,vy-.087]],j%2?cream:'#84bdbb',.132)
     }
    }
   }
   if(n===31||n===32){
    for(let j=0;j<(n===31?3:2);j++){
     const yy=n===31?y+7+j*.63:y+7.3+j*.57;
     for(let k=0;k<(n===31?12:10);k++)box(x+1+k,yy,.942,.45,.11,(k+j)%2?'#ddbc80':'#edcf99')
    }
    if(n===31){
      line([[114,102],[119,102],[119,108],[126,108]],cream,1.88);
      line([[114,102],[119,102],[119,108],[126,108]],'#dbaf76',1.56);
      for(let j=0;j<3;j++)for(let d of [-1,1]){
       const ex=118.953+.195*d,ey=103.73+j*.45;
       line([[ex,ey],[ex+d*.42,ey-.282]],cream,.176)
      }
    }
   }
   if(n===23){
    // Paved landing at the red postbox and a crescent border under the tea garden.
    for(let [r,c] of [[1.165,'#c9b891'],[1.082,cream],[.968,'#e1c794']])disk(104,82,r,c);
    for(let k=0;k<11;k++){
     const t=1.86+.17*k;disk(103.83+3.22*Math.cos(t),75.16+3.1*Math.sin(t),.141,k%2?cream:'#eeae92')
    }
   }
   if(n===23)for(const [j,[,q,z]] of s.props.slice(3,6).entries())cloud(q,z,['#a3cbe2','#72bcae','#c2deed'][j]);
   else if([1,3,5,18,31,33].includes(n)){
    for(let t of [-1,1])line([[u+.37*t,v+.7],[u+.37*t,v-.6],[fx+.37*t,cy],[fx+.37*t,fy]],a,.095);
    for(let k=0;k<4;k++)line([[u-.48,v-.55*k],[u+.48,v-.55*k]],'#ba8a5d',.11)
   }else if([7,13,20,21,29,32].includes(n)){
    for(let k=-2;k<=2;k++)for(let j=-1;j<=1;j++)box(u+.54*k-.25,v-.54*(j+2),.51,.51,.055,(k+j)%2?a:cream);
   }else if([8,22,30,34,35,36].includes(n)){
    for(let k=0;k<4;k++){const r=1.8-k*.38;disk(u,v-1.72,r,k%2?'#f4dfb6':a,r*.85)}
    star(u,v-1.72,.54,cream);
   }else{
    for(let k=0;k<4;k++){
     const f=k*.22,d=(1-f)*u+fx*f+(k%2?-.27:.27),e=(1-f)*v+cy*f;
     disk(d,e,.42,cream,.33);disk(d,e,.335,k%2?b:a,.24)
    }
   }
   g.restore()
  }
 }
 return {plant,paint,colors};
})();

