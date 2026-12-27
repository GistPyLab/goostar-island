'use strict';
// Lens offsets in cells. P stays the survey mark. Pull back on narrow courtyards
// to include the edge of the garden. A zero distance setting returns to P.
const StrollCamera=(()=>{
 // Distance behind P, downward pitch in degrees, framing, target X/Y, height and side shift.
 const poses=[
  [0,10,.61,30.08,119.35,1.73,-2],[.2,14,.99,29.15,113,1.75],[.7,18,.79,50.59,113,1.9,.36],
  [.7,14,.86,31.08,95.76,1.75],[.6,19,.82,33.46,84,1.9],[1.12,10,.82,40,36,1.62],
  [.68,24,.72,43,77.95,1.86,.56],[1.15,15,.96,54.72,79,1.75],[1.55,14,.8,49.79,87.92,1.59,.61],
  [.38,0,1.05,67.85,86,1.34],[.8,9,.9,73.48,76.6,1.64],[1.1,7,.8,69.42,69,1.57],
  [.6,19,.9,71.32,57.7,1.8],[.36,16,.87,80.45,53.92,1.87,-1.23],[2.6,18,1,92.75,53.51,1.8],
  [1.48,15,.95,90.67,36.7,1.83],[.55,12,.86,82.8,28.66,1.74],[1.6,15,.91,99.14,27.7,1.97],
  [1.08,15,.9,104.38,58.45,1.73],[.55,15,.84,108.67,70,1.63],[.32,23,.98,111.94,72.32,1.74],
  [.25,15,.88,104.25,83.2,1.65],[1.26,13,.82,109.86,84.47,1.57],[.1,16,.69,124.08,74.84,1.96,.17],
  [1,14,.83,132.48,70.3,1.8],[.85,5,.81,135,64,1.46],[1,15,.93,138.92,70.57,1.65],
  [0,14,1.04,134.94,87.8,1.95,-.6],[.96,18,.94,138.77,101.67,2.18,.81],[2.05,14,.72,133.28,98.63,1.94,.35],
  [1.56,15,.81,121.6,104.79,2.05,-1.64],[1,16,.86,102.77,89.13,2],[.2,24,.88,90.24,96.8,2.29,-1.13],
  [1.41,10,.78,85.69,114.38,1.79,.58],[2,12,1,104.64,114.9,1.9],[1.56,6,.93,63,118,1.72]
 ];
 // The street cutaways share the same map, centring adjacent steps and
 // shorelines. Insets (west, north, east, south) leave room for whole houses
 // on the neighbouring bench, with less foreground on steep sections.
 const verges=[
  [5,7,5,3],[5,5,5,5],[5,8,6,3],[5,5,5,4],[5,5,4,5],[5,5,5,6],
  [5,5,5,3],[9,7,5,6],[3,6,3,4],[7,6,4,4],[6,4,4,5],[5,6,3,5],
  [3,5,3,3],[5,5,7,5],[8,5,3,5],[4,8,5,2],[6,5,7,3],[2,5,5,3],
  [3,6,3,6],[7,5,5,3],[5,6,4,6],[3,2,2,5],[5,4,4,3],[3,5,5,4],
  [3,6,5,4],[5,5,5,5],[4,5,5,5],[4,6,5,4],[5,4,5,5],[4,4,5,7],
  [4,5,5,6],[4,5,6,5],[8,5,5,5],[5,5,5,4],[5,5,5,4],[5,5,5,4]
 ];
 function streetPlot(s){
   const [x,y,w,h]=s.plot,[l,t,r,b]=verges[s.i];
   return [x-l,y-t,w+l+r,h+t+b]
 }
 const streetPitch=s=>Math.max(39,Math.min(49,s.pitch||43));
 const angle=(s,street)=>street?((s.angle<0||s.angle==null)?-1:1)*Math.max(.185,Math.abs(s.angle||0)):(s.angle??-.055);
 function pose(s,side,back,tilt,width,height,h,whole=false,street=false){
  if(s.plot){
   const slope=tilt*Math.PI/180,aspect=width/height;
   if(whole){
    const plot=street?streetPlot(s):s.plot,[x,y,w,d]=plot,cx=x+(w-1)/2,cy=y+(d-1)/2;
    const a=side*.115+angle(s,street),tan=Math.min(.465,.29*aspect);
    // The renderer fits the view to the live, possibly edited, mesh in frame().
    return {eye:[cx-Math.sin(a),cy+Math.cos(a),h],gaze:[cx,cy],base:s.p,yard:plot,slope,tan,back,lift:h-1.45};
   }
   const [x,y]=s.p,[tx,ty]=s.b,dx=tx-x,dy=ty-y,L=Math.hypot(dx,dy)||1;
   const eye=[x-(dx*back+dy*side)/L,y+(dx*side-dy*back)/L,h];
   return {eye,base:s.p,gaze:s.b,slope,tan:Math.max(.84,Math.min(1.19,aspect*.52)),evening:s.i>=33};
  }
  const [,,f,tx=s.b[0],ty=s.b[1]]=poses[s.i], [x,y]=s.p,dx=tx-x,dy=ty-y,L=Math.hypot(dx,dy)||1;
  const eye=[x-(dx*back+dy*side)/L,y+(dx*side-dy*back)/L,h];
  const tan=Math.max(f*.84,Math.min(1.27,width/height*f*.5));
  return {eye,base:s.p,gaze:[tx,ty],slope:tilt*Math.PI/180,tan,evening:s.i>=33};
 }
 // Fit the actual geometry, including eaves, cliff faces and tree tops. Project
 // each point against the four edges of the perspective frustum, accounting for
 // the lens shift used by both the shader and the CPU renderer.
 function frame(data,state,yaw,z0){
  const {gaze:[x,y],tan,slope,width,height,back,lift}=state;
  const c=Math.cos(yaw),s=Math.sin(yaw),u=Math.sin(slope),v=Math.cos(slope),ty=tan*height/width;
  let left=-Infinity,right=-Infinity,top=-Infinity,bottom=-Infinity;
  for(let i=0;i<data.length;i+=7){
   const a=data[i]-x,d=data[i+1]-y,k=data[i+2]-z0;
   const along=a*s-d*c,depth=along*v-k*u,up=(k*v+along*u)/ty,side=(a*c+d*s)/tan;
   left=Math.max(left,-side-.93*depth);right=Math.max(right,side-.93*depth);
   top=Math.max(top,up-.97*depth);bottom=Math.max(bottom,-up-.87*depth);
  }
  const dist=Math.max((left+right)/1.86,(top+bottom)/1.84)+back;
  const side=(right-left)*tan*.5,up=((top-bottom)*.5-.05*dist)*ty;
  const horiz=up*u-dist*v;
  return [x+c*side+s*horiz,y+s*side-c*horiz,z0+dist*u+up*v+lift];
 }
 // Recommended eye views step back slightly to frame both sides of a larger court.
 const steps=[1,1,1,1,1.5,.8,1.8,1.7,1.1,1.3,1.7,1.5,1.7,1.9,1.8,1.2,1.1,1.6,1.6,1.7,1.6,1.2,.7,1.3,1.2,1.4,1.9,.2,1.9,1.1,1.3,1.6,1,.9,.8,.8];
 // Back, pitch, height, lateral offset. Adjusted against nearby canopies,
 // porch walls and changes of elevation. The survey reset always returns to P.
 const portraits=[
  [1,10,1.85,0],[.5,15,2.1,.2],[.7,15,2,0],[.6,17,2.15,-1.25],
  [1.1,15,2.1,0],[.5,14,1.95,0],[.5,19,2.2,0],[.3,15,2.15,-1.65],
  [1.1,14,2.15,0],[1.2,11,1.85,0],[.3,7,1.95,0],[2.8,17,2.25,0],
  [.3,13,2,1.35],[1.4,14,2,0],[1,13,2.05,0],[.2,17,2.15,0],
  [1,15,1.94,0],[.5,15,2.1,0],[1.5,15,2.05,0],[.3,13,2.15,-1.65],
  [.3,15,2.05,0],[1.1,14,2,0],null,[1.1,14,1.9,.7],
  [.2,14,1.97,0],[.5,11,2.13,0],[1.8,15,2,0],[.3,13,2,1.29],
  [1.6,13,2,0],[1.4,12,2.05,0],[2.8,19,2.35,0],[1.45,14,2.1,0],
  [.6,15,2,0],[.4,13,2.1,1.4],[.2,14,1.95,0],[.4,12,2,0]
 ];
 // Ridges change the sight line. Use the second landing at the chess
 // garden, look across the teahouse steps and stay above the balloon lane.
 const hillPortraits=portraits.slice();
 for(const [n,...view] of [
  [2,0,7,2.25,-.6],[3,1.8,18,2.25,-1.5],[7,1,20,2.1,-3],
  [13,1,6,2.2,1.2],[16,.7,11,2.3,-.5],[19,2,2,2.2,.36],
  [21,.4,10,2.25,1.3],[22,2.3,-4,2.3,-.6],[24,1.3,-1,2.3,.5],
  [27,2.6,8,2.25,.7],[28,1.6,22,2.25,-2.4],[34,1,6,2.15,.5],
  [35,.8,6,2.2,0],[36,1,6,2.3,0]
 ])hillPortraits[n-1]=view;
 return {poses,pose,frame,steps,portraits,hillPortraits,angle,streetPitch};
})();

