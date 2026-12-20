'use strict';
// A planning grid measures horizontal offsets. Elevation only affects projection.
const buildLocator = (() => {
  const same = (a,b) => a[0]===b[0] && a[1]===b[1];
  function legs(from,to,vertical) {
    const result=[], point=from.slice();
    for(const axis of vertical ? [1,0] : [0,1]) {
      const delta=to[axis]-point[axis];
      if(!delta) continue;
      const count=Math.abs(delta), name=axis ? delta<0?'北':'南' : delta<0?'西':'东';
      const dir=axis ? delta<0?'↑':'↓' : delta<0?'←':'→';
      const points=Array.from({length:count+1},(_,i)=>{
        const p=point.slice();
        p[axis]+=Math.sign(delta)*i;
        return p;
      });
      result.push({points,name,count,dir});
      point[axis]=to[axis];
    }
    return result;
  }

  function split(lines,interval=5) {
    const parts=[];
    for(const [index,line] of lines.entries()){
      for(let i=0;i<line.count;i+=interval) {
        const end=Math.min(i+interval,line.count);
        parts.push({index,start:i,end,size:end-i,name:line.name,point:line.points[end]});
      }
    }
    return parts;
  }
  // Draw in screen space at the same projected cell centres as map selection.
  function paint(g,project,from,to,lines,parts,step,unit,spatial,interval=5) {
    const teal='#076157', orange='#c7491c', milk='#fffef4', done='#268775';
    const xy=p=>project(p);
    const circle=([x,y],r,color,border=milk,width=2)=>{
      if(!Number.isFinite(x))return;
      g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=color;g.fill();
      if(width){g.lineWidth=width;g.strokeStyle=border;g.stroke()}
    };
    const stroke=(points,color,width,dash=[])=>{
      g.beginPath();
      let drawing=false;
      for(const [x,y] of points){
        if(!Number.isFinite(x)){drawing=false;continue}
        if(drawing)g.lineTo(x,y);else g.moveTo(x,y);
        drawing=true;
      }
      g.setLineDash(dash);g.lineWidth=width;g.strokeStyle=color;g.stroke();g.setLineDash([]);
    };
    const label=([x,y],text,fill,ink=milk,fontSize=13)=>{
      if(!Number.isFinite(x)||!Number.isFinite(y))return;
      g.font='bold '+fontSize+'px "Microsoft YaHei",sans-serif';
      const w=Math.ceil(g.measureText(text).width)+16,h=fontSize+12;
      const area=g.canvas.width/g.getTransform().a;
      if(x>=0&&x<=area)x=Math.max(w/2+3,Math.min(area-w/2-3,x));
      g.fillStyle=fill;g.strokeStyle=milk;g.lineWidth=2;
      g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,Math.min(10,h/2));g.fill();g.stroke();
      g.fillStyle=ink;g.textBaseline='middle';g.textAlign='center';g.fillText(text,x,y+.6);
    };
    const pin=(p,text,col,above)=>{
      const [x,y]=xy(p), side=above?-1:1;
      stroke([[x,y],[x,y+side*18]],milk,6);stroke([[x,y],[x,y+side*18]],col,3);
      label([x,y+side*30],text,col);
      if(!spatial&&unit>=13){
        g.lineWidth=3;g.strokeStyle=milk;g.strokeRect(x-unit/2,y-unit/2,unit,unit);
        g.lineWidth=1.8;g.strokeStyle=col;g.strokeRect(x-unit/2,y-unit/2,unit,unit);
      }
      circle([x,y],6,col);circle([x,y],1.9,milk,milk,0);
    };
    g.save();g.lineCap='round';g.lineJoin='round';
    for(const [i,line] of lines.entries()) {
      const pts=line.points.map(xy);
      stroke(pts,'#fffef4ec',8);stroke(pts,teal,4.5);
      stroke(pts,milk,1.55,[4,6]);
      const counted=parts.slice(0,step).filter(part=>part.index===i);
      if(counted.length)stroke(pts.slice(0,counted.at(-1).end+1),done,5.5);
      const active=parts[step];
      if(active?.index===i)stroke(pts.slice(active.start,active.end+1),'#e77827',5);
      const visible=pts.filter(([x])=>Number.isFinite(x));
      if(visible.length<2)continue;
      const [x1,y1]=visible[0], [x2,y2]=visible.at(-1);
      const len=Math.hypot(x2-x1,y2-y1);
      const dx=(x2-x1)/(len||1),dy=(y2-y1)/(len||1);
      const side=Math.abs(dx)>=Math.abs(dy)?(dx>0?-1:1):(dy>0?-1:1);
      for(let n=1;n<line.count;n++){
        const [x,y]=pts[n];
        if(!Number.isFinite(x))continue;
        const gap=Math.min(...[pts[n-1],pts[n+1]].map(([u,v])=>Math.hypot(x-u,y-v)));
        if(n%interval===0){
          circle([x,y],gap<4?2.4:4,teal,milk,1.6);
          if(gap>9&&Math.hypot(x-x1,y-y1)>39&&Math.hypot(x-x2,y-y2)>39){
            const s=side*17;
            label([x-dy*s,y+dx*s],String(n),milk,teal,11);
          }
        }else if(gap>13)circle([x,y],1.7,milk,milk,0);
      }
      if(len>125){
        const [x,y]=pts[Math.floor(line.count/2)];
        label([x+dy*side*25,y-dx*side*25],line.name+' '+line.count+' 格',teal);
      }
    }
    if(lines.length===2)circle(xy(lines[0].points.at(-1)),5.5,'#ce8622');
    if(step&&step<parts.length)circle(xy(parts[step-1].point),6,'#fff7a3',teal,3);
    if(same(from,to))pin(to,'同一格',teal,true);
    else{
      const above=xy(from)[1]<=xy(to)[1];
      pin(from,'起算',teal,above);pin(to,'落点',orange,!above);
    }
    g.restore();
  }
  return {same,legs,split,paint};
})();
