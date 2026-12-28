'use strict';
// Reuse three stone colours. The two sweeps on the ground stop at the
// crossing and the same ochre fan reappears by the bridge and in the south.
// These are paving references. They add no pseudo-furniture to the planner.
function autumnPaving(g,m){
 const stone='#e0c49a',slate='#72908a',cream='#fff0c8',clay='#ae633d',ochre='#edac42';
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 function disc(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 function fan(x,y,r,a){
  g.save();g.translate(x,y);g.rotate(a);g.scale(r,r);
  disc(0,0,1,slate);disc(0,0,.9,cream);disc(0,0,.81,'#e8cc96');
  g.lineWidth=.067;g.strokeStyle=clay;g.beginPath();g.moveTo(0,.64);g.lineTo(0,0);g.stroke();
  for(let k=-3;k<=3;k++){
   g.fillStyle=k%2?ochre:clay;g.beginPath();g.moveTo(0,.22);g.arc(0,.22,.86,-1.71+k*.315,-1.43+k*.315);g.fill();
  }
  g.restore();
 }
 g.save();g.beginPath();
 for(const i of m.roads)g.rect(i%169-.5,Math.floor(i/169)-.5,1,1);
 g.clip();
 for(let y=99;y<=122;y++){
   const alt=y%2;
   rect(32.5,y-.5,3,1,'#aa8264');
   rect(32.52,y-.46,2.96,.92,stone);
   for(let j=0;j<2;j++){
    const x=j?35.13:32.96;
    rect(x-.23,y-.46,.4,.92,alt?slate:'#879b8a');
    disc(x-.03,y,.075,cream);
   }
   rect(33.25,y-.44,1.5,.88,alt?cream:'#f4dfbe');
   if(y%4===0)for(const d of [-1,1]){
    g.fillStyle=ochre;g.beginPath();g.ellipse(34+.29*d,y,.23,.1,-d*.6,0,Math.PI*2);g.fill()
   }
 }
 fan(34,121,1.38,0);fan(34,112,1.34,0);fan(34,101,1.35,0);
 for(const [x,y] of [[52,86],[70,86],[70,100],[89,93],[110,93],[82,114],[133,114],[34,78],[34,50]]){
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)rect(x+i-.43,y+j-.43,.86,.86,i*j?stone:cream);
  fan(x,y,.49,-.42);
 }
 g.restore();
 // Fine, staggered flagstones beside the paths. Skip occupied cells and water.
 g.save();
 for(const i of m.roads){
  const x=i%169,y=Math.floor(i/169);
  if(x<20||x>147||y<19||y>121)continue;
  const mix=(x*179+y*337+x*y*53)%191;
  for(const d of [1,-1,169,-169]){
   if(mix%4!==0||m.roads.has(i+d)||m.raw[i+d]!==m.raw[i]||m.used.has(i+d))continue;
   const a=x+.6*(d%169),b=y+.6*Math.trunc(d/169);
   if(a>=78.5&&a<=98.5&&b>=63.5&&b<=90.5)continue;
   g.fillStyle=mix%3?'#ebdb996e':'#af742070';g.beginPath();g.ellipse(a,b,.19,.077,mix*.33,0,Math.PI*2);g.fill()
  }
 }
 g.restore();
}
