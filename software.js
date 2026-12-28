'use strict';
// Canvas fallback for systems without WebGL. Use the very same terrain, triangle
// batches, camera and overlay texture. Interpolate reciprocal depth for both
// visibility and surface coordinates so paths stay on their cells at any pitch.
class CanvasIsland {
 constructor(canvas){
  this.ctx=canvas.getContext('2d',{alpha:false});
  this.shadowSize=896;
  this.shadow=new Float32Array(this.shadowSize**2);
 }
 texture(canvas){
  this.maps=[];
  const temp=document.createElement('canvas');
  for(let s=canvas.width;s>=192;s/=2){
   temp.width=temp.height=s;
   const g=temp.getContext('2d');
   g.imageSmoothingQuality='high';
   g.drawImage(canvas,0,0,s,s);
   this.maps.push({s,data:g.getImageData(0,0,s,s).data});
  }
 }
 render(view,layers,flags,state){
  const {width,height}=view.canvas;
  if(this.image?.width!==width||this.image.height!==height){
   this.image=this.ctx.createImageData(width,height);
   this.depth=new Float32Array(width*height);
  }
  const id=layers.join();
  if(view.lit!==id){
   this.shadow.fill(-10);
   this.paint(view,layers,flags,state,true);
   view.lit=id;
  }
  // A low pitch with a wide lens can reveal the horizon above the sea mesh.
  new Uint32Array(this.image.data.buffer).fill(state.yard?0xffe5f2f0:0xffd6cc66);
  this.depth.fill(0);
  this.paint(view,layers,flags,state,false);
  this.ctx.putImageData(this.image,0,0);
 }
 paint(view,layers,flags,state,shadow){
  const {land}=view,atEye=state.eye,sw=this.shadowSize,sm=this.shadow;
  const w=shadow?sw:this.image.width,h=shadow?sw:this.image.height,pixels=this.image.data;
  const buf=shadow?sm:this.depth,lightScale=sw/212;
  const [ex,ey,ez]=atEye?view.streetEye:view.eyePos;
  const [c,s,u,v]=atEye?[view.streetLens[0],-view.streetLens[1],view.look[0],view.look[1]]:[view.c,view.s,view.u,view.v];
  const f=atEye?w*.5*view.streetLens[2]:view.focal*w/state.width;
  const cx=atEye?w*.5:view.cx*w/state.width,cy=atEye?h*.525:view.cy*h/state.height;
  const near=atEye?(state.base?.12:.6):view.near,night=land.night,maps=this.maps;
  const gate=!!land.plan?.autumn, curve=gate ? .0042 : .012;
  // Reuse storage for every triangle. Slots 3 and 4 hold clipped edge vertices.
  const a=new Float64Array(5),b=new Float64Array(5),d=new Float64Array(5);
  const X=new Float64Array(5),Y=new Float64Array(5),Z=new Float64Array(5);
  function cut(i,j,k){
   const t=(near-d[i])/(d[j]-d[i]);
   a[k]=a[i]+t*(a[j]-a[i]);b[k]=b[i]+t*(b[j]-b[i]);d[k]=near;
   X[k]=X[i]+t*(X[j]-X[i]);Y[k]=Y[i]+t*(Y[j]-Y[i]);Z[k]=Z[i]+t*(Z[j]-Z[i]);
  }
  let red,green,blue,material;
  function tri(i,j,k){
   const m=material,ground=m===1||m===2;
   const p=shadow?1:1/d[i],q=shadow?1:1/d[j],r=shadow?1:1/d[k];
   const x0=shadow?a[i]:cx+a[i]*p,y0=shadow?b[i]:cy+b[i]*p;
   const x1=shadow?a[j]:cx+a[j]*q,y1=shadow?b[j]:cy+b[j]*q;
   const x2=shadow?a[k]:cx+a[k]*r,y2=shadow?b[k]:cy+b[k]*r;
   const xMin=Math.max(0,Math.ceil(Math.min(x0,x1,x2)-.5)),xMax=Math.min(w-1,Math.floor(Math.max(x0,x1,x2)-.5));
   const yMin=Math.max(0,Math.ceil(Math.min(y0,y1,y2)-.5)),yMax=Math.min(h-1,Math.floor(Math.max(y0,y1,y2)-.5));
   if(xMin>xMax||yMin>yMax)return;
   const det=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);
   if(Math.abs(det)<1e-8)return;
   const ux=(y2-y0)/det,uy=(x0-x2)/det,vx=(y0-y1)/det,vy=(x1-x0)/det;
   const dotX=X[i]*p,dotY=Y[i]*p,dotZ=Z[i]*p;
   const dx1=X[j]*q-dotX,dx2=X[k]*r-dotX,dy1=Y[j]*q-dotY,dy2=Y[k]*r-dotY;
   const dz1=Z[j]*q-dotZ,dz2=Z[k]*r-dotZ;
   const size=f*(p+q+r)/3;
   const tex=maps[size<1.8?3:size<3.6?2:size<7?1:0],ts=tex.s,ink=tex.data;
   const grid=flags[6]&&ground&&size>3;
   for(let y=yMin;y<=yMax;y++){
    let U=(xMin+.5-x0)*ux+(y+.5-y0)*uy,V=(xMin+.5-x0)*vx+(y+.5-y0)*vy;
    for(let x=xMin,n=y*w+x;x<=xMax;x++,n++,U+=ux,V+=vx){
     if(U< -1e-7||V< -1e-7||U+V>1.0000001)continue;
     if(shadow){
      const z=dotZ+dz1*U+dz2*V;
      if(z>buf[n])buf[n]=z;
      continue;
     }
     const zInv=p+(q-p)*U+(r-p)*V;
     if(zInv<buf[n])continue;
     buf[n]=zInv;
     const z=1/zInv,off=4*n;
     let R=red,G=green,B=blue;
     if(m===5){
      const tint=1.14-.23*y/h;
      R*=tint;G*=tint;B*=tint;
     }else if(m===6){
      const t=Math.min(1,2.2*y/h);
      R=129+112*t;G=183+42*t;B=238-34*t;
     }else{
      const A=(dotX+dx1*U+dx2*V)*z,D=(dotY+dy1*U+dy2*V)*z,H=(dotZ+dz1*U+dz2*V)*z;
      // Match the waterfall streaks and the pools of the WebGL view.
      if(land.plan?.autumn||land.plan?.river||land.plan?.gardens&&!land.plan.parade){
       if(m===4){
        const glint=.33+.19*Math.sin((A+D)*21)+.127*Math.sin(A*11+H*2);
        R+=(226-R)*glint;G+=(255-G)*glint;B+=(255-B)*glint;
       }else if(m===2&&Math.sin(A*1.1+D*8.3+Math.sin(A*2.28+D*1.1))>.947&&Math.cos(D*5.5+A*.94)>.58){
        R+=36;G+=41;B+=37
       }
      }
      if(ground){
       const sx=A+.5,sy=D+.5;
       const pos=4*(Math.floor(sx*ts/land.w)+Math.floor(sy*ts/land.h)*ts);
       const alpha=ink[pos+3]/255;
       if(alpha>0){R+=(ink[pos]-R)*alpha;G+=(ink[pos+1]-G)*alpha;B+=(ink[pos+2]-B)*alpha}
       if(grid){
        const minor=Math.min(Math.abs(sx-Math.round(sx)),Math.abs(sy-Math.round(sy)));
        const major=Math.min(Math.abs(sx-5*Math.round(sx/5)),Math.abs(sy-5*Math.round(sy/5)));
        if(major*size<.65||size>10&&minor*size<.4){R*=.83;G*=.87;B*=.91}
       }
      }
      if(m>=0){
       const xS=Math.floor((A+.72*H+18)*lightScale),yS=Math.floor((D-.48*H+26)*lightScale);
       if(xS>=0&&xS<sw&&yS>=0&&yS<sw&&sm[xS+yS*sw]>H+.37){R*=.78;G*=.81;B*=.86}
       if(night&&m===0){R*=.73;G*=.8}
      }
      if(atEye&&!state.yard&&z>30){
       const mist=Math.min(.66,(z-30)*.0075);
       R+=(194-R)*mist;G+=(222-G)*mist;B+=(247-B)*mist;
      }
     }
     if(state.base&&!state.yard){
      let t=Math.min(1,Math.max(0,(z-8)/27));t=t*t*(3-2*t)*.86;
      if(state.evening){
       if(m===6){R=57+173*y/h;G=74+74*y/h;B=145}
       else if(m>=0){R*=.76;G*=.71;B*=.89}
      }
      if(m!==6){R+=(250-R)*t;G+=((state.evening?161:221)-G)*t;B+=((state.evening?140:196)-B)*t}
     }
     pixels[off]=R;pixels[off+1]=G;pixels[off+2]=B;pixels[off+3]=255;
    }
   }
  }
  for(const layer of layers){
   if(shadow&&layer===7)continue;
   const data=view.groups[layer].data;
   for(let n=0;n<data.length;n+=21){
    material=data[n+6];
    if(shadow&&material===5)continue;
    let mask=0;
    for(let i=0,o=n;i<3;i++,o+=7){
     const x=X[i]=data[o],y=Y[i]=data[o+1],z=Z[i]=data[o+2];
     if(shadow){a[i]=(x+.72*z+18)*lightScale;b[i]=(y-.48*z+26)*lightScale;continue}
     const dx=x-ex,dy=y-ey,dz=z-ez-(state.base&&!state.yard&&material<(gate?5.5:4.5)?Math.min(26,(dx*dx+dy*dy)*curve):0),along=s*dx+c*dy;
     d[i]=-along*v-dz*u;
     if(d[i]<near)mask|=1<<i;
     a[i]=(c*dx-s*dy)*f;b[i]=(along*u-dz*v)*f;
    }
    if(mask===7)continue;
    red=data[n+3]*255;green=data[n+4]*255;blue=data[n+5]*255;
    if(!mask){tri(0,1,2);continue}
    const two=mask===3||mask===5||mask===6;
    const single=two?7-mask:mask,i=single===1?0:single===2?1:2,j=(i+1)%3,k=(i+2)%3;
    cut(i,j,3);cut(i,k,4);
    if(two)tri(i,3,4);else{tri(3,j,k);tri(3,k,4)}
   }
  }
 }
}
