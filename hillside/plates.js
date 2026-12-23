import {plans,diff,W,H,K,XY,scenes,budgets,previous,stop} from './landscape.js'
export const all=[0,0,W-1,H-1],mint='#166b60',ink='#183e39',rust='#cd542e',slate='#58716a',paper='#fbf9f0',heights=['#c4e5c6','#dae59d','#92c986','#40977b'],storm='#4cb6ca',cream='#fff7d1'
export const starter=[89,91],base=[34,123]
export const journey=[[70,93],[70,80],[68,80],[68,71],[73,71]],daily=[[101,93],[110,93],[110,81],[101,81],[101,93]]
const trees=['sakura','gold','rowtree','pine','fruit','timber','leaf'],round=Math.round,abs=Math.abs
export const sv=(x,y)=>[x===89?'':(x<89?'西':'东')+abs(x-89),y===91?'':(y<91?'北':'南')+abs(y-91)].filter(Boolean).join(' · ')||'原点'
export const place=t=>t?.label||(t?.kind==='flowers'?'花丛':trees.includes(t?.kind)?'树木':'')
function moves(list){let v=[list[0]];for(const [x,y] of list.slice(1)){let [a,b]=v.at(-1);while(a!==x||b!==y){a+=Math.sign(x-a);b+=Math.sign(y-b);v.push([a,b])}}return v}
export const route=moves(journey),circuit=moves(daily)
export function text(c,t,x,y,size,color=ink,weight=600,align='left',font='sans-serif',w=0){
 c.font=weight+' '+size+'px '+font;c.textBaseline='middle';c.textAlign=align;c.fillStyle=color;if(w)c.fillText(t,x,y,w);else c.fillText(t,x,y)
}
export function rect(c,x,y,w,h,color,r=0,edge=null,lw=1){
 c.beginPath();c.roundRect(x,y,w,h,r);if(color){c.fillStyle=color;c.fill()}if(edge){c.lineWidth=lw;c.strokeStyle=edge;c.stroke()}
}
export function line(c,ps,color,w,dash=[]){
 c.beginPath();for(const [x,y] of ps)c.lineTo(x,y);c.strokeStyle=color;c.lineWidth=w;c.setLineDash(dash);c.stroke();c.setLineDash([])
}
export function disc(c,x,y,r,f,e=null,lw=1){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(f){c.fillStyle=f;c.fill()}if(e){c.lineWidth=lw;c.strokeStyle=e;c.stroke()}}
export function badge(c,t,x,y,sz,f=mint){disc(c,x,y+sz*.16,sz,'#25423639');disc(c,x,y,sz,f,'#fffcef',sz*.13);text(c,t,x,y,sz*1.13,'white',750,'center')}
export function mapDraw(c,pl,b,opt={}){
 const [l,t,r,d]=b,cols=r-l+1,rows=d-t+1,mini=cols>100,s=c.canvas.width/cols
 const {mode=0,j=0,marker=true,grid=!mini,sel=null,farm=0,sx=0,sy=0,plot=true,highlights=true}=opt
 c.save();c.scale(s,s);c.translate(-l+.5,-t+.5);c.lineJoin='round';c.lineCap='round'
 let delta=mode===2
 for(let y=t;y<=d;y++)for(let x=l;x<=r;x++){
  let k=K(x,y),h=pl.h[k],wet=pl.wet(k),h0=plans[0].h[k]
  let color=h===-2?'#a2d8d7':h===-1?'#f8e5b9':delta?(h>h0?(h-h0>1?'#be5631':'#eb9662'):h<h0?'#499dce':wet!==plans[0].wet(k)?'#5ebbb7':wet?'#bfdbd6':'#f3eddb'):wet?storm:heights[h]
  c.fillStyle=color;c.fillRect(x-.505,y-.505,1.035,1.035)
  if(h>=0&&pl.rd.has(k)&&!wet&&!delta){
   c.fillStyle=mode===0?'#fff0c3':'#ffffff70';c.fillRect(x-.51,y-.51,1.019,1.019)
  }
  if(x>=79&&x<=98&&y>=64&&y<=90){c.fillStyle='#decfb2';c.fillRect(x-.51,y-.51,1.019,1.019)}
 }
 for(let y=t;y<=d;y++)for(let x=l;x<=r;x++){
  let k=K(x,y),h=pl.h[k];if(h<0)continue
  let wet=pl.wet(k),col='#27584bb0'
  for(let [a,g] of [[1,0],[0,1],[-1,0],[0,-1]]){
   let k2=k+a+W*g,D=pl.h[k2],hi=h>D,shore=wet&&!pl.wet(k2)
   if(!(hi||shore))continue
   let X=x+.5*a,Y=y+.5*g
   if(hi&&!wet&&!delta)line(c,[[X-.5*g+.12*a,Y+.5*a+.12*g],[X+.5*g+.12*a,Y-.5*a+.12*g]],'#99553077',.24)
   line(c,[[X-.5*g,Y+.5*a],[X+.5*g,Y-.5*a]],wet?'#27869c':col,hi?.092:.061)
  }
 }
 if(grid){
  for(let x=l;x<=r;x++)line(c,[[x-.5,t-.5],[x-.5,d+.5]],(x-89)%5===0?'#24463852':'#24463826',1/s)
  for(let y=t;y<=d;y++)line(c,[[l-.5,y-.5],[r+.5,y-.5]],(y-91)%5===0?'#24463852':'#24463826',1/s)
 }
 for(const a of pl.units){
  let {x,y,w,h,kind:k}=a
  if(x>r||y>d||x+w-1<l||y+h-1<t)continue
  let X=x-.5,Y=y-.5,m=X+w*.5,n=Y+h*.5
  if(k==='bridge'||k==='ramp'){
   let bridge=k==='bridge',color=bridge?'#ba783a':a.fresh?'#bf512f':'#886c4d'
   rect(c,X+.03,Y+.03,w-.06,h-.06,color,.12,'#fff2ce',.083)
   for(let i=.5;i<(bridge?w:h);i+=.58)line(c,bridge?[[X+i,Y+.19],[X+i,Y+h-.19]]:[[X+.14,Y+i],[X+w-.14,Y+i]],'#ffdfad',.1)
   if(!bridge){let s=a.rot===2?-1:1;line(c,[[m,n-s*.68],[m,n+s*.68]],'#fff',.153);line(c,[[m-.37,n+s*.22],[m,n+s*.72],[m+.37,n+s*.22]],'#fff',.17)}
   continue
  }
  if(mode===2)continue
  if(k==='house'||k==='hub'||k==='stall'){
   let roof=k==='hub'?ink:k==='stall'?'#df822a':a.label==='自宅'||a.label==='06'?'#31776a':'#b55433'
   if(mode!==0)roof='#365b529a'
   rect(c,X+.08,Y+.17,w-.16,h-.19,'#673f2f4d',.3)
   rect(c,X+.08,Y+.04,w-.16,h-.32,roof,.27,'#fff4cd',.088)
   rect(c,X+.28,Y+.22,w-.56,(h-.52)*.29,'#ffffff38',.14)
   rect(c,x+Math.floor((w-1)*.5)-.36,Y+h-.43,.72,.53,cream,.04)
   if(!mini||k!=='stall')text(c,a.label,m,n-.05,mini?(k==='hub'?1.9:1.56):k==='stall'?.93:1.14,'#fff',700,'center','sans-serif',w-.4)
   continue
  }
  if(mode===1)continue
  if(trees.includes(k)){
   let rad=mini?.9:.49
   disc(c,x,y+.17,rad,'#20362147')
   disc(c,x,y,rad,k==='pine'||k==='timber'?'#175953':'#26805c','#f1f3ba',.05)
   disc(c,x-.05,y-.1,rad*.64,'#78ab51');disc(c,x-.17,y-.18,rad*.26,'#cae192')
  }else if(k==='farm'){
   let tone=['#4f8549','#975484','#d6952f','#c86539','#d37747','#83954f'][a.n]
   rect(c,X+.04,Y+.04,w-.08,h-.08,tone,.12)
   for(let u=x;u<x+w;u++)for(let v=y;v<y+h;v++){
    let safe=farm&&((a.n===0&&v===101)||(a.n===1&&v===98))
    if(!safe)disc(c,u,v,.307,'#ffffff6d')
    else rect(c,u-.47,v-.47,.94,.94,'#fff9e8',.17,'#a94728',.09)
   }
   if(!mini)text(c,a.label.split(' ')[0],m,n-(farm&&a.n<=1?.45:0),w>2?.92:.72,'white',700,'center')
  }else if(k==='bed'||k==='flowers'){
   if(h>1)rect(c,X+.02,Y+.02,w-.04,h-.04,'#33644435',.13)
   for(let i=0;i<w;i++){disc(c,x+i,y,mini?.47:.39,'#698644');disc(c,x+i,y-.04,mini?.361:.29,a.petal||'#fff1bb');disc(c,x+i,y-.04,.108,'#e38333')}
  }else if(k==='lamp')disc(c,x,y,mini?.42:.286,'#ffbb45','#8e5024',.09)
  else {
   rect(c,X+.06,Y+.06,w-.12,h-.12,k==='stove'?'#725046':'#98623e',.15,'#fffaca',.074)
   if(w>=3&&h>1&&!mini)text(c,a.label.replace('收纳箱示意','箱'),m,n,.73,'white',600,'center','sans-serif',w-.4)
  }
 }
 if(plot&&pl===plans[1]&&mode===0){
  if(j===0||mini){
   line(c,journey,'#ffffe8',mini?.78:.255)
   line(c,journey,'#ad3d26',mini?.39:.13,[.39,.24])
  }
  if(j===5||mini){
   line(c,daily,'#fff9eb',mini?.78:.26)
   line(c,daily,'#006c67',mini?.4:.14,[.41,.26])
  }
 }
 if(!globalThis.forestTour&&!mini&&j===5&&mode===0)for(let i=0;i<2;i++){
  let x=97+16*i+sx,y=89+sy,clr=i?'#2259a6':'#006658'
  c.setLineDash([.44,.19]);rect(c,x-.5,y-.5,16,16,null,0,clr,.15);c.setLineDash([])
  rect(c,x+2.95,y-.98,9.1,1.28,clr,.49);text(c,(i?'东田区  ':'西田区  ')+budgets[[sx,sy,farm]][i].full,x+7.5,y-.34,.9,'#fff',700,'center')
 }
 if(mini&&highlights){
  scenes.forEach((g,i)=>{let [x,y]=g.pin;badge(c,''+(i+1),x,y,2.65,i===j?rust:ink)})
 }
 for(let [x,y,name] of [[89,91,'A'],[34,123,'B']])if(x>=l&&x<=r&&y>=t&&y<=d)badge(c,name,x,y,mini?2.21:.86,'#526399')
 if(!mini&&marker){
  let S=scenes[j],[x,y,tx,ty,,f]=S.at,rad=Math.atan2(ty-y,tx-x)
  if(opt.pose){x=opt.pose.x;y=opt.pose.y;rad=opt.pose.yaw*Math.PI/180-Math.PI/2;f=opt.pose.fov||87}
  if(opt.walk>=0&&j===0&&pl===plans[1]){let q=stop(opt.walk);x=q[0];y=q[1];rad=q[3]-Math.PI/2;f=89}c.beginPath();c.moveTo(x,y);c.arc(x,y,3.47,rad-f*Math.PI/360,rad+f*Math.PI/360);c.closePath();c.fillStyle='#ca3f2047';c.fill()
  disc(c,x,y,.48,rust,'#fff',.139)
 }
 if(sel&&sel[0]>=l&&sel[0]<=r&&sel[1]>=t&&sel[1]<=d){
  let [x,y]=sel
  rect(c,x-.51,y-.51,1.02,1.02,null,.08,'#fff',.24);rect(c,x-.51,y-.51,1.02,1.02,null,.08,'#862c21',.115)
  if(mini)disc(c,x,y,1.75,null,'#912619',.33)
 }
 c.restore()
}
export function mapImage(pl,b,scale,opt){
 let c=document.createElement('canvas');c.width=(b[2]-b[0]+1)*scale;c.height=(b[3]-b[1]+1)*scale
 mapDraw(c.getContext('2d'),pl,b,opt);return c
}
function grade(p,x,y){
 let k=K(x,y),a=p.used.get(k)
 if(a?.kind!=='ramp')return p.h[k]
 let v=(y-a.y)/(a.h-1);return p.h[K(x,a.y)]+(a.rot===2?-v:v)
}
export function profile(canvas){
 let c=canvas.getContext('2d'),s=canvas.width/1000;c.save();c.scale(s,s)
 c.clearRect(0,0,1000,242)
 const X=t=>66+t*30.7,Y=h=>223-h*55.5
 let points=route.map(([x,y],i)=>[X(i),Y(grade(plans[1],x,y))])
 for(let i=1;i<=3;i++){
  line(c,[[54,Y(i)],[975,Y(i)]],'#c5d2c8',1.25,[5,5]);text(c,i+' 层',10,Y(i),17,slate)
 }
 c.beginPath();for(let p of points)c.lineTo(...p);c.lineTo(X(29),192);c.lineTo(X(0),192);c.fillStyle='#e3ebd4';c.fill()
 line(c,[[X(0),Y(1)],[X(29),Y(1)]],'#9b7357',2.7,[7,6])
 line(c,points,mint,5)
 for(let [i,t] of [[2.6,'桥头平街'],[9.5,'正阶'],[15.5,'切花台'],[20.5,'折阶'],[26.4,'05 号花院']]){
  let h=i<6?1:i<11?1.63:i<18?2:i<23?2.57:3
  text(c,t,X(i),Y(h)-26,21,ink,700,'center')
 }
 for(let i of [0,7,12,18,23,29]){
  disc(c,...points[i],6.3,rust,'white',2)
  line(c,[[X(i),190],[X(i),198]],slate,1.4)
  text(c,i+' 格',X(i),216,16,slate,500,'center')
 }
 text(c,'原街面',X(26),Y(1)-15,17,'#875638',500,'center')
 c.restore()
}
