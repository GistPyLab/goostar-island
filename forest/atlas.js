import {plans,scenes,earlier,setup,K} from '../hillside/landscape.js'
import {mapDraw,all,profile,heights,sv,place,line} from '../hillside/plates.js'
const $=id=>document.getElementById(id), query=new URLSearchParams(location.search)
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),fmt=n=>n.toLocaleString('zh-CN')
const pressed=(b,v)=>b.setAttribute('aria-pressed',String(!!v))
const set=(id,t)=>$(id).textContent=t, on=(id,f)=>$(id).onclick=f
const pill=(t,v)=>'<div>'+t+'<strong>'+v+'</strong></div>'
const dr=(x,y)=>[(x<0?'西':'东')+Math.abs(x),(y<0?'北':'南')+Math.abs(y)].filter((_,i)=>[x,y][i]).join(' · ')||'原位'
let j=clamp(parseInt(query.get('spot'))||0,0,5),panel=query.get('panel')
if(!['view','earth','farm'].includes(panel))panel='view'
const initialLite=query.get('lite')!=='0',hasEditor=(()=>{try{return parent!==window&&typeof parent.forestLoads==='function'}catch{return false}})()
let lite=initialLite,old=false,air=false,full=false,mesh=true,sel,mode=0,mine=false,allRows=false,dx=0,dy=0
let draw,live=false,playing=false,dist=0,stops=[],pose,angle=0,tilt=0,handle=0,playID=0,prev=0
const can=$('mapcanvas'),canvas=$('scene'),pic=$('pic'),walk=$('walk'),radian=Math.PI/180
const farmBeds=plans[1].units.filter(a=>a.kind==='farm').sort((a,b)=>a.n-b.n)
const plan=()=>plans[old?0:1], scene=()=>old?earlier[j]:scenes[j]
window.hillChoice=()=>({spot:panel==='farm'?5:j,air:panel==='view'&&air,old:panel==='view'&&old,farm:+lite})
function poster(){
 const idx=j===5&&!lite?6:j
 pic.alt=(old?'半山花埠':'林间花市')+' · '+scene().name+(air?'透视':'平视')
 pic.removeAttribute('style')
 if(old)pic.src='../hillside/views/'+j+'-0-'+Number(air)+'.webp'
 else{
  Object.assign(pic.style,{width:'200%',height:'400%',maxWidth:'none',right:'auto',bottom:'auto',left:-(idx%2)*100+'%',top:-Math.floor(idx/2)*100+'%',objectFit:'fill'})
  pic.src=air?'air.webp':'eye.webp'
 }
}
function controls(){
 pressed($('eye'),!air);pressed($('air'),air);pressed($('flip'),old)
 set('flip',old?'返回林间花市':'对照半山花埠')
 set('ribbon',(old?'半山花埠':live?'实时':'预设')+(air?' · 透视':' · 平视'))
 set('live',live?'回到预设图':'开启实时 3D');pressed($('live'),live)
 $('slideLabel').hidden=$('curveLabel').hidden=air
 $('motion').hidden=!live;$('walkbar').hidden=air||old
 set('hint',live?'拖动画面转向，滚轮变焦。'+(air?'':'横移可检查遮挡，实际弧度依游戏为准。'):'同一格图生成的预览。'+(air||old?'开启实时 3D 可旋转、变焦。':'点击站名看沿路视角，或拖动进度条。'))
}
function reset(){
 stop();angle=tilt=dist=0;pose=null
 $('slide').value=0;$('zoom').value=1;$('curve').value=.38
 pathControls()
}
function frame(){
 handle=0
 if(!live||panel!=='view')return
 try{
  if(!draw){draw=setup(canvas);controls()}
  draw(j,{w:clamp(Math.round($('viewer').clientWidth*devicePixelRatio),576,playing||grab?768:1088),old,air,lite,angle,tilt,pose,slide:+$('slide').value,curve:+$('curve').value,zoom:+$('zoom').value})
  canvas.hidden=false;pic.hidden=true; if($('hint').textContent.startsWith('正在'))controls()
  if(!full&&!air)drawMap(true)
 }catch(err){console.warn(err);fallback()}
}
function queue(){if(!handle)handle=requestAnimationFrame(frame)}
function fallback(){
 stop();live=false;canvas.hidden=true;pic.hidden=false;controls()
 set('hint','当前设备未能启动 WebGL，保留平视、透视预设图和施工图。')
}
canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();draw=null;fallback()})
function enable(){
 if(!live){live=true;controls();set('hint','正在准备地形和树冠…');requestAnimationFrame(()=>{if(live)queue()})}
 else queue()
}
function standby(){
 live=false;stop();canvas.hidden=true;pic.hidden=false;reset();poster();controls()
}
on('live',()=>{if(live){standby();drawMap()}else enable()})
on('reset',()=>{reset();queue()})
for(const id of ['slide','zoom','curve'])$(id).oninput=queue
let grab
canvas.onpointerdown=e=>{stop();canvas.setPointerCapture(e.pointerId);grab=[e.clientX,e.clientY,angle,tilt]}
canvas.onlostpointercapture=()=>{grab=null;queue()}
canvas.onpointermove=e=>{
 if(!grab)return
 angle=grab[2]+(grab[0]-e.clientX)*.006
 tilt=clamp(grab[3]+(air?-1:1)*(e.clientY-grab[1])*.004,-.87,.93);queue()
}
canvas.onwheel=e=>{e.preventDefault();let z=$('zoom');z.value=+z.value-Math.sign(e.deltaY)*.1;queue()}
function stop(){cancelAnimationFrame(playID);if(playing&&live)queue();playing=false;set('play','沿路走 ▶')}
function pathControls(){
 const points=scenes[j].path
 stops=[0]
 for(let i=1;i<points.length;i++)stops.push(stops.at(-1)+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]))
 walk.max=stops.at(-1);walk.value=0
 $('stops').innerHTML=points.map(([,,,,title],i)=>'<button data-stop="'+i+'">'+title+'</button>').join('')
 showDist()
}
function showDist(){
 set('meters',Math.round(dist*10)/10+' / '+stops.at(-1)+' 格')
 for(const b of $('stops').children)pressed(b,pose&&Math.abs(stops[b.dataset.stop]-dist)<.15)
}
function level(x,y){
 const n=K(x,y),p=plans[1],u=p.used.get(n)
 if(u?.kind!=='ramp')return p.h[n]
 return p.h[K(x,u.y)]+(u.rot===2?-1:1)*(y-u.y)/(u.h-1)
}
function seek(t){
 dist=clamp(t,0,stops.at(-1));walk.value=dist
 const i=Math.max(1,stops.findIndex(d=>d>=dist)),m=(dist-stops[i-1])/(stops[i]-stops[i-1]),pts=scenes[j].path
 const a=pts[i-1],b=pts[i],mix=k=>a[k]+(b[k]-a[k])*m,x=mix(0),y=mix(1)
 const l=Math.floor(x),r=Math.floor(y),e=x-l,f=y-r
 const grade=(1-f)*((1-e)*level(l,r)+e*level(l+1,r))+f*((1-e)*level(l,r+1)+e*level(l+1,r+1))
 pose={x,y,yaw:a[2]+((b[2]-a[2]+540)%360-180)*m,tilt:mix(3),grade,fov:89}
 showDist();enable()
}
function tick(time){
 if(!playing)return
 seek(dist+clamp(time-prev,0,130)*.00225);prev=time
 if(dist>=stops.at(-1))stop()
 else playID=requestAnimationFrame(tick)
}
function centre(){angle=tilt=0;$('slide').value=0}
on('play',()=>{
 if(playing)return stop()
 centre();seek(dist>=stops.at(-1)?0:dist);prev=performance.now()
 playing=true;set('play','暂停 ❚❚');playID=requestAnimationFrame(tick)
})
walk.oninput=()=>{stop();centre();seek(+walk.value)}
on('stops',e=>{if(e.target.dataset.stop!=null){stop();centre();seek(stops[e.target.dataset.stop])}})
const bounds=()=>full?all:scenes[j].box
function sizeMap(){
 const host=$('mapHost'),w=Math.min(host.clientWidth,host.clientHeight*can.width/can.height)
 can.style.width=w+'px';can.style.height=w*can.height/can.width+'px'
}
new ResizeObserver(sizeMap).observe($('mapHost'))
function locate(x,y){
 const p=plan(),k=K(x,y),h=p.h[k],u=p.used.get(k),empty=lite&&!old&&u?.kind==='farm'&&u.n<2&&y===u.y+u.h-1
 let name=empty?'预留空行':place(u)||(p.wet(k)?'水面':p.rd.has(k)?'街路':h<0?h===-1?'沙滩':'海面':'草地')
 if(!empty&&!old&&lite&&u?.kind==='farm'&&u.n<2)name=name.replace('24','18')
 let s='距 A '+sv(x,y)+'　'+name+(h>=0?' · '+h+' 层':'')
 if(mode===2)s+='　半山花埠 '+plans[0].h[k]+' → 新案 '+plans[1].h[k]+' 层'
 set('pos',s)
}
function camera(){
 const [x,y,tx,ty,,fov]=scene().at
 const v=pose||{x,y,yaw:Math.atan2(tx-x,y-ty)/radian,fov}
 const rad=v.yaw*radian+angle,shift=+$('slide').value
 return {x:v.x+shift*Math.cos(rad),y:v.y+shift*Math.sin(rad),yaw:rad/radian,fov:2*Math.atan(Math.tan(v.fov*radian/2)/+$('zoom').value)/radian}
}
let regionMark=null
const mapBase=document.createElement('canvas')
function drawMap(cameraOnly=false){
 if(panel==='farm')return
 const b=bounds(),s=full?10:30,c=can.getContext('2d')
 const w=(b[2]-b[0]+1)*s,h=(b[3]-b[1]+1)*s
 if(can.width!==w||can.height!==h){can.width=w;can.height=h;sizeMap()}
 if(!cameraOnly||mapBase.width!==w||mapBase.height!==h){
 mapDraw(c,plan(),b,{j,mode,marker:false,grid:mesh&&!full,sel,farm:!old&&lite?1:0,plot:true})
 if(!old&&!full&&mode===0){
  c.save();c.scale(s,s);c.translate(.5-b[0],.5-b[1])
  if(j>0){let trail=scenes[j].path.map(a=>a.slice(0,2));line(c,trail,'#fffdf0',.26);line(c,trail,'#b04524',.13,[.39,.24])}
  if(j===5){
   c.setLineDash([.34,.19]);c.lineWidth=.119;c.strokeStyle='#b3561c'
   for(let i=-2;i<=2;i++)for(let k=-2;k<=2;k++)c.strokeRect(112.5+i*16+dx,88.5+k*16+dy,16,16)
  }
  c.restore()
 }
 if(regionMark&&j===5&&!old&&mode===0){
  const r=regionMark
  c.save();c.scale(s,s);c.translate(-b[0],-b[1]);c.strokeStyle='#b83817';c.fillStyle='#ffab4333';c.lineWidth=full?.5:.16
  c.fillRect(r.x,r.y,r.w,r.h);c.strokeRect(r.x,r.y,r.w,r.h);c.restore()
 }
 if(!full&&!air&&panel==='view'){
  mapBase.width=w;mapBase.height=h;mapBase.getContext('2d').drawImage(can,0,0)
 }
 }else c.drawImage(mapBase,0,0)
 if(!full&&!air&&panel==='view'){
  const {x,y,yaw,fov}=camera(),rad=(yaw-90)*radian
  c.save();c.scale(s,s);c.translate(.5-b[0],.5-b[1])
  c.beginPath();c.moveTo(x,y);c.arc(x,y,3.47,rad-fov*radian/2,rad+fov*radian/2);c.closePath();c.fillStyle='#ca3f2047';c.fill()
  c.beginPath();c.arc(x,y,.48,0,Math.PI*2);c.fillStyle='#bc4625';c.fill();c.lineWidth=.14;c.strokeStyle='#fff';c.stroke();c.restore()
 }
}
function mapState(){
 $('mode').selectedIndex=mode;pressed($('local'),!full);pressed($('full'),full)
 pressed($('mesh'),mesh&&!full);$('mesh').disabled=full
 const colors=mode===2?[['#eb9662','抬高'],['#499dce','降低'],['#5ebbb7','水陆变化']]:
 [...heights.map((c,i)=>[c,i+' 层']),['#4cb6ca','水面'],...(j===5&&!old&&!mode?[['#b3561c','区界 '+dr(dx,dy)]]:[])]
 $('legend').innerHTML=colors.map(([c,t])=>'<span><i style="background:'+c+'"></i>'+t+'</span>').join('')
 if(panel==="earth")changes();drawMap();sizeMap()
 if(sel)locate(...sel)
 else set('pos',full?'点 1–6 号标记，查看对应局部。':'点格子看高度和相对 A 点的距离。')
}
function getCell(e){
 const a=can.getBoundingClientRect(),[x,y,r,d]=bounds()
 return [clamp(x+Math.floor((e.clientX-a.left)/a.width*(r-x+1)),x,r),clamp(y+Math.floor((e.clientY-a.top)/a.height*(d-y+1)),y,d)]
}
can.onpointermove=e=>{if(e.pointerType==='mouse')locate(...getCell(e))}
can.onpointerleave=()=>{if(sel)locate(...sel)}
can.onclick=e=>{
 const [x,y]=getCell(e)
 if(full){const i=scenes.findIndex(s=>Math.hypot(s.pin[0]-x,s.pin[1]-y)<=3.7)
  if(i>=0){choose(i);return}}
 sel=[x,y];locate(x,y);drawMap()
}
on('full',()=>{full=true;sel=null;mapState()})
on('local',()=>{full=false;sel=scenes[j].pin;mapState()})
on('mesh',()=>{mesh=!mesh;mapState()})
on('pin',()=>{full=false;sel=scenes[j].pin;mapState()})
on('anchor',()=>{full=true;sel=[89,91];mapState()})
$('mode').onchange=()=>{mode=$('mode').selectedIndex;if(mode===2&&old){old=false;refresh()}else mapState()}
function enlarge(big){
 $('mapcard').classList.toggle('big',big);document.body.style.overflow=big?'hidden':''
 set('big',big?'收起':'放大');sizeMap()
}
on('big',()=>enlarge(!$('mapcard').classList.contains('big')))
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('mapcard').classList.contains('big')){e.preventDefault();enlarge(false)}})
on('save',()=>{
 const a=document.createElement('a')
 a.download=(old?'半山花埠':lite?'林间花市77':'林间花市89')+'-'+(full?'全岛':scene().name)+'-'+['布置','高度','施工对照'][mode]+'.png'
 a.href=can.toDataURL('image/png');a.click()
})
// Compare terrain in the visible rectangle. Water changes may also change elevation.
function changes(){
 let raised=0,cut=0,shore=0,total=0
 const [x,y,r,d]=bounds(),[a,b]=plans
 for(let v=y;v<=d;v++)for(let u=x;u<=r;u++){
  const k=K(u,v)
  if(a.h[k]<b.h[k])raised++
  if(a.h[k]>b.h[k])cut++
  if(a.wet(k)!==b.wet(k))shore++
  if(a.land[k]!==b.land[k])total++
 }
 set('ctitle',full?'全岛地形变更':scenes[j].name)
 set('cinfo',full?'按六个局部拆开施工。水陆变化可能同时涉及高差，变动总数每格只算一次。':scenes[j].old)
 $('deltas').innerHTML=pill('抬高',raised+' 格')+pill('降低',cut+' 格')+pill('水陆互换',shore+' 格')+pill('去重合计',total+' 格')
}
function choose(i){
 j=i;full=false;sel=scenes[j].pin;refresh()
}
function stepPanel(next){
 panel=next;old=false;air=false;full=false;mode=panel==='earth'?2:0
 if(panel==='farm')j=5
 choose(j)
}
function refresh(){
 regionMark=null
 const s=scenes[j]
 $('tour').hidden=panel==='farm';$('loads').hidden=panel!=='farm'
 $('preview').hidden=panel!=='view';$('compare').hidden=panel!=='earth'
 document.querySelector('#tour .columns').classList.toggle('earth',panel==='earth')
 for(const b of $('sceneList').children)pressed(b,+b.dataset.j===j)
 for(const b of $('tabs').children)pressed(b,b.dataset.panel===panel)
 for(const b of $('editions').children)pressed(b,+b.dataset.lite===+lite)
 standby()
 if(panel==='farm'){budget();return}
 set('accent',old?'对照 · 半山花埠 / '+scene().name:s.name+'　/　'+s.accent)
 set('title',old?scene().title:s.title);set('desc',old?s.old:s.info)
 set('start',old?islandPlans.hillside.zones[Forest.ids[j]][4]:Forest.spots[j][3]);set('method',old?'对照图使用半山花埠的 89 格预设。点「在图上布置」进入旧案，详见旧案的施工说明。':s.method)
 set('source','参考片段 · '+s.source+'　'+Math.floor(s.time/60)+'′'+String(s.time%60).padStart(2,'0')+'″ ↗')
 $('source').href='https://www.bilibili.com/video/'+s.bv+'/?t='+s.time
 $('routeNote').hidden=j!==0||old
 mapState()
}
$('sceneList').innerHTML=scenes.map((s,i)=>'<button data-j="'+i+'"><b>0'+(i+1)+'</b>'+s.name+'</button>').join('')
on('sceneList',e=>{const b=e.target.closest('button');if(b)choose(+b.dataset.j)})
on('editions',e=>{if(e.target.dataset.lite==null)return;lite=e.target.dataset.lite==='1';mine=false;old=false;refresh()})
on('tabs',e=>{if(e.target.dataset.panel)stepPanel(e.target.dataset.panel)})
on('eye',()=>{air=false;refresh()});on('air',()=>{air=true;refresh()})
on('flip',()=>{old=!old;if(old&&mode===2)mode=0;refresh()})
profile($('profile'))
// The main editor and this sheet invoke the same estimator. Re-use only the
// small peak matrix. Item breakdowns are resolved against the selected grid.
const offsets=Array.from({length:16},(_,i)=>i-8)
const forecasts={},cache=new Map()
let generation=0,peak,report
const color=v=>v>10000?'#cb4537':v>=9000?'#f59a60':v>=8000?'#ffd078':'#8fc998'
const opt=offsets.map(x=>'<option value="'+x+'">'+(x>0?'+':'')+x+'</option>').join('')
$('sx').innerHTML=$('sy').innerHTML=opt
function read(x,y){
 if(mine)return parent.forestLoads(x,y)
 const key=lite?'forest':'forest89'
 forecasts[key]??=Terrace.makePlan(key,true,true)
 return forecasts[key].audit(x,y)
}
function rowDetails(row){
 const wrap=document.createElement('details'),summary=document.createElement('summary')
 summary.innerHTML='<b>'+fmt(row.total)+'</b>'+(row.name||'其他')+'　'+sv(row.x,row.y)
 const bar=document.createElement('div');bar.className='bar'
 bar.innerHTML='<i style="display:block;height:100%;width:'+Math.min(100,row.total/100)+'%;background:'+color(row.total)+'"></i>'
 const desc=document.createElement('div');desc.className='muted'
 desc.textContent='作物 '+row.count+' 格 · '+(row.left<0?'超出 ':'余 ')+fmt(Math.abs(row.left))
 if(row.left<0)desc.style.color='#ac3327'
 summary.append(bar,desc);wrap.append(summary)
 const item=(label,total)=>{
  const d=document.createElement('div'),b=document.createElement('b')
  d.className='item';b.textContent=fmt(total);d.append(b,document.createTextNode(label));wrap.append(d)
 }
 row.beds.forEach((n,i)=>{if(n)item(farmBeds[i].label.split(' ')[0]+' × '+n,n*200)})
 for(const p of row.parts.values())item(p.name+' × '+p.count,p.value)
 if(row.extra)item('手动补计',row.extra)
 if(!mine){
  const b=document.createElement('button');b.textContent='在预设图中定位区域'
  b.onclick=()=>showRegion(row)
  wrap.append(b)
 }
 return wrap
}
function details(){
 if(!report)return
 const entries=[...report.rows.values()].filter(r=>r.total>0).sort((a,b)=>b.total-a.total),top=entries[0]
 const rows=entries.filter((r,i)=>allRows||r.count||i===0||r.left<0)
 set('showAll',allRows?'只看重点':'所有区域')
 set('sample',dr(dx,dy)+' · '+(allRows?'全岛':'田区与最高区'))
 set('locate','最高区西北角距 A '+sv(top.x,top.y)+'。'+(top.left<0?'已超 '+fmt(-top.left)+'，请先移走该区内的物件。':'余 '+fmt(top.left)+' 点。')+' 共 '+report.zones.length+' 个种植区。')
 $('rows').replaceChildren(...rows.map(rowDetails))
 $('rows').scrollTop=0
}
function pick(x,y){
 dx=x;dy=y;$('sx').value=x;$('sy').value=y
 report=read(x,y)
 set('cellRead',fmt(Math.max(...report.loads.values()))+' / 10,000')
 for(const b of $('matrix').querySelectorAll('button'))pressed(b,+b.dataset.x===x&&+b.dataset.y===y)
 details()
}
function paintAudit(rows){
 peak=rows.reduce((p,a)=>p.value<a.value?a:p)
 let high=peak.value,over=rows.filter(r=>r.value>10000).length
 $('stats').innerHTML=pill('原位最高',fmt(rows[136].value))+pill('256 种中最高',fmt(high))+pill(high<=10000?'最少余量':'最大超出',fmt(Math.abs(10000-high)))+pill('超限的对齐方式',over+' / 256')
 let html='<span>↓→</span>'+offsets.map(x=>'<span>'+x+'</span>').join('')
 for(const {x,y,value} of rows){
  if(x===-8)html+='<span>'+y+'</span>'
  const label=dr(x,y)+'　'+fmt(value)
  html+='<button style="background:'+color(value)+'" data-x="'+x+'" data-y="'+y+'" title="'+label+'" aria-label="'+label+'"></button>'
 }
 $('matrix').innerHTML=html
 $('worst').disabled=false
 pick(dx,dy)
}
function budget(){
 const token=++generation,key=mine?'mine':lite?'forest':'forest89'
 $('mine').hidden=!hasEditor
 pressed($('mine'),mine);pressed($('preset'),!mine)
 set('loadTitle',(mine?'当前布置':'预设布局')+' · '+(lite?'留行版':'满种版')+'　上限 10,000')
 $('worst').disabled=true;report=null
 set('manual',mine?'当前布置读取编辑器内的改动。手动补计跟随分区编号，移线后需重新核实其归属。预览和施工图仍显示预设。':'这里计算预设。若已自行改动，打开对应布置，再选「当前布置」核对。')
 $('farmList').innerHTML=farmBeds.map(u=>{
  const h=u.h-(lite&&u.n<2?1:0)
  return '<div><b>'+u.label.split(' ')[0]+'　'+u.w+' × '+h+'</b>田口 '+dr(u.x-110,u.y-93)+'</div>'
 }).join('')
 if(cache.has(key)){paintAudit(cache.get(key));return}
 set('stats','正在计算…');set('matrix','');set('rows','');pick(dx,dy)
 const rows=[]
 function batch(){
  if(token!==generation||panel!=='farm')return
  const begin=performance.now()
  do{
   const x=rows.length%16-8,y=Math.floor(rows.length/16)-8
   rows.push({x,y,value:Math.max(...read(x,y).loads.values())})
  }while(rows.length<256&&performance.now()-begin<17)
  if(rows.length===256){cache.set(key,rows);paintAudit(rows)}
  else{set('stats','正在核算全岛各区　'+rows.length+' / 256');setTimeout(batch,0)}
 }
 setTimeout(batch,0)
}
on('matrix',e=>{const b=e.target;if(b.dataset.x!=null)pick(+b.dataset.x,+b.dataset.y)})
$('sx').onchange=$('sy').onchange=()=>pick(+$('sx').value,+$('sy').value)
on('zero',()=>pick(0,0));on('worst',()=>pick(peak.x,peak.y))
on('showAll',()=>{allRows=!allRows;details()})
on('mine',()=>{mine=true;lite=initialLite;refresh()})
on('preset',()=>{mine=false;refresh()})
function showRegion(row){
 stepPanel('view')
 if(row){
  const [x,y,u,v]=scenes[5].box
  full=row.x+row.w/2<x||row.x+row.w/2>u||row.y+row.h/2<y||row.y+row.h/2>v
  sel=[Math.floor(row.x+(row.w-1)/2),Math.floor(row.y+(row.h-1)/2)]
  regionMark=row
  mapState()
  set('pos','选区西北角距 A '+sv(row.x,row.y)+' · '+fmt(row.total)+' / 10,000　'+(row.left>=0?'余 '+fmt(row.left):'超 '+fmt(-row.left)))
 }
 $('mapcard').scrollIntoView({block:'start'})
}
on('toFarm',()=>showRegion())
choose(j)
