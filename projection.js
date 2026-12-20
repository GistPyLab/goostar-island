'use strict';
// Camera space uses +X right, +Y down, +Z towards the camera. One world unit
// is a terrain cell. Screen coordinates and focal length are in CSS pixels.
class IslandLens {
 constructor(){
  this.lens='normal';
  this.turn(22,39);
 }
 turn(yaw,pitch){
  const rad=Math.PI/180;
  this.yaw=(yaw%360+360)%360;this.pitch=Math.max(22,Math.min(68,pitch));
  this.c=Math.cos(this.yaw*rad);this.s=Math.sin(this.yaw*rad);
  this.u=Math.sin(this.pitch*rad);this.v=Math.cos(this.pitch*rad);
 }
 axes([x,y,z=this.land.at(x,y)]){
  const q=this.s*x+this.c*y;
  return [this.c*x-this.s*y,q*this.u-z*this.v,q*this.v+z*this.u];
 }
 world(x,y,z){
  const q=y*this.u+z*this.v;
  return [this.c*x+this.s*q,-this.s*x+this.c*q,-this.v*y+this.u*z];
 }
 // For any point (x,y,z), the eye depth must be >= z + f*abs(x-eyeX)/halfW.
 // Balance the two extreme planes on each axis, then take the stricter distance.
 // This fits a rotated island without cutting off the two near corners.
 bounds(points,halfW,halfH,base){
  const rx=this.focal/halfW,ry=this.focal/halfH;
  let l=-Infinity,r=l,t=l,b=l;
  const samples=points.map(p=>this.axes(p));
  for(const [x,y,z] of samples){
   l=Math.max(l,z-rx*x);r=Math.max(r,z+rx*x);
   t=Math.max(t,z-ry*y);b=Math.max(b,z+ry*y);
  }
  const depth=Math.max((l+r)/2,(t+b)/2);
  // The unconstrained axis can still have unequal screen margins. Centre it
  // using the pair with the widest projected span at this depth.
  function balance(axis,mid){
   if(samples.length>12)return mid;
   let half=0;
   for(const a of samples)for(const b of samples){
    const k=(b[axis]-a[axis])/(2*depth-a[2]-b[2]);
    if(k>half){half=k;mid=a[axis]+k*(depth-a[2])}
   }
   return mid;
  }
  const x=balance(0,(r-l)/(2*rx)),y=balance(1,(b-t)/(2*ry)),z=(base+this.v*y)/this.u;
  return {focus:this.world(x,y,z),distance:depth-z};
 }
 fit(width,height){
  const {w,h,snow,steps}=this.land;
  const compact=width<580,top=compact?52:69,bottom=width<=740?122:width<=895?91:78;
  this.cx=width/2;this.cy=(height+top-bottom)/2;
  // Keep even the top ray facing the ground at shallow pitches. The lens
  // setting changes perspective strength, independently of the zoom control.
  const fov={wide:56,normal:44,long:29}[this.lens]*Math.min(1,(this.pitch-3)/28);
  this.focal=Math.max(height,width/1.72)/(2*Math.tan(fov*Math.PI/360));
  const corners=[],pad=snow?.5:4;
  for(const [inset,z] of [[-pad,-1.8],[7,steps[0]+6]]){
   for(const x of [inset,w-1-inset])for(const y of [inset,h-1-inset])corners.push([x,y,z]);
  }
  this.home=this.bounds(corners,Math.max(40,width/2-14),Math.max(46,(height-top-bottom)/2),2);
  return this.focal/this.home.distance;
 }
 ray([px,py]){
  return this.world((px-this.cx)/this.focal,(py-this.cy)/this.focal,-1);
 }
 // Move the eye along the ray through an anchor. The anchor stays under the
 // pointer while zooming, or at the centre when the user orbits around it.
 aim([x,y,z=this.land.at(x,y)],zoom,screen=[this.cx,this.cy]){
  const dir=this.ray(screen);
  const distance=this.home.distance/zoom;
  let t=distance*this.u/-dir[2];
  // Keep the camera above nearby plateaus at high magnification.
  for(let i=0;i<=this.land.steps.length;i++){
   const floor=this.land.at(x-dir[0]*t,y-dir[1]*t)+1.25;
   if(z-dir[2]*t>=floor)break;
   t=(floor-z)/-dir[2];
  }
  this.eyePos=[x-dir[0]*t,y-dir[1]*t,z-dir[2]*t];
  this.distance=-t*dir[2]/this.u;
  this.near=Math.max(.3,this.distance*.085);
  this.focus=this.plane([this.cx,this.cy],z);
  // A wheel gesture over the distant sea must not lose the island.
  if(screen[0]!==this.cx||screen[1]!==this.cy){
   const clamped=this.bounded(...this.focus);
   if(clamped[0]!==this.focus[0]||clamped[1]!==this.focus[1])this.aim(clamped,zoom);
  }
 }
 frame(points,w,h,limit){
  const ground=points.reduce((sum,[x,y])=>sum+this.land.at(x,y),0)/points.length;
  const box=this.bounds(points,w/2,h/2,ground);
  const zoom=Math.min(12,this.home.distance/Math.max(box.distance,this.focal/limit));
  this.aim(box.focus,zoom);
  return Math.max(1,zoom);
 }
 plane(screen,z){
  const p=this.eyePos,d=this.ray(screen),t=(z-p[2])/d[2];
  return [p[0]+t*d[0],p[1]+t*d[1],z];
 }
 bounded(x,y,h){
  return [Math.max(-4,Math.min(this.land.w+3,x)),Math.max(-4,Math.min(this.land.h+3,y)),h];
 }
 pan(from,to,z){
  const a=this.plane(from,z),b=this.plane(to,z);
  const [x,y,h]=this.focus;
  this.aim(this.bounded(x+a[0]-b[0],y+a[1]-b[1],h),this.home.distance/this.distance);
 }
 project([x,y,z=this.land.at(x,y)]){
  const [a,b,c]=this.eyePos,[u,v,w]=this.axes([x-a,y-b,z-c]);
  if(-w<this.near)return [-Infinity,-Infinity];
  return [this.cx-u*this.focal/w,this.cy-v*this.focal/w];
 }
 // Front-to-back traversal includes the vertical risers of the height field.
 // t is camera depth, so the first visible cell agrees with WebGL's near plane.
 pick(screen){
  const land=this.land,[a,b,c]=this.eyePos,[dx,dy,dz]=this.ray(screen);
  let t=Math.max(this.near,(land.steps[0]+.01-c)/dz);
  const end=(-1.8-c)/dz;
  const sx=Math.sign(dx),sy=Math.sign(dy);
  let ix=Math.round(a+t*dx),iy=Math.round(b+t*dy);
  const stepX=Math.abs(dx)<1e-10?Infinity:Math.abs(1/dx);
  const stepY=Math.abs(dy)<1e-10?Infinity:Math.abs(1/dy);
  let tx=isFinite(stepX)?(ix+.5*sx-a)/dx:Infinity;
  let ty=isFinite(stepY)?(iy+.5*sy-b)/dy:Infinity;
  while(t<=end+1e-7){
   const d=Math.max(t,(land.at(ix,iy)-c)/dz);
   if(d<=Math.min(tx,ty)+1e-7){
    const inside=(i,p)=>i+Math.max(-.49999,Math.min(.49999,p-i));
    return [inside(ix,a+dx*d),inside(iy,b+dy*d),c+dz*d];
   }
   if(tx<ty){ix+=sx;t=tx;tx+=stepX}else{iy+=sy;t=ty;ty+=stepY}
  }
  return this.plane(screen,-1.8);
 }
}
