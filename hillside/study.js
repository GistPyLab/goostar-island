import {plans,scenes,diff,W,H,K,XY,setup,budgets,previous} from './landscape.js'
import {all,heights,sv,place,mapDraw,profile,starter,circuit,route,storm} from './plates.js'

const $=s=>document.getElementById(s),act=(s,v)=>$(s).setAttribute('aria-pressed',String(Boolean(v))),wr=(s,v)=>$(s).textContent=v,click=(s,f)=>$(s).onclick=f,clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
const view=$('viewer'),can=$('mapcanvas'),sc=$('scene'),money=v=>Math.round(v).toLocaleString('en-US')
let walk=-1,j=0,old=0,air=false,full=false,mode=0,marker=null,grid=true,live=false,big=false,cam=null,angle=0,tilt=0,slide=0,zoom=1,curve=.38,sx=0,sy=0,farm=0,drag=null,scheduled=false,iq=0
const pl=()=>plans[old?0:1],box=()=>full?all:scenes[j].box,mag=()=>full?12:38
const oldWords=['桥东的三个花摊并排挤在路口，视线先撞上中间摊位。06 号屋挡在 05 号院前，街、摊、院都在第 1 层。','只有 10 号屋靠着西街，木料林、桥头和门前草坪同高。','花茶摊、展园和池边桌椅都在同一层，坐下后视线容易穿过对岸。','母本圃和分苗桌同高，四户住宅排在更低的一条直街。','桌椅、东路和田间小路都在第 1 层。原来的野餐坡只有名称，脚下地势没有变化。','保留了你调整的六块田。花木、路灯和灶台都可能落进相邻的农业负荷区。']
function handle(v){marker=v;drawMap()}
function mapSize(){
 const b=box(),r=(b[2]-b[0]+1)/(b[3]-b[1]+1),h=$('mapHost')
 let w=Math.floor(Math.min(h.clientWidth,h.clientHeight*r));can.style.width=w+'px';can.style.height=Math.floor(w/r)+'px'
}
function labelMenus(){
 for(let k of ['sx','sy','mode']){let sel=$(k);if(!sel.parentElement.classList.contains('choose')){let host=document.createElement('span');host.className='choose';sel.before(host);host.append(sel);let q=document.createElement('span');q.setAttribute('aria-hidden','true');host.append(q)}
 sel.nextElementSibling.textContent=sel.options[sel.selectedIndex]?.text||''}
}
function drawMap(){
 let b=box(),s=mag();can.width=(b[2]-b[0]+1)*s;can.height=(b[3]-b[1]+1)*s
 mapDraw(can.getContext('2d'),pl(),b,{j,mode,sel:marker,grid:!full&&grid,farm:old?0:farm,sx,sy,marker:!air,walk})
 mapSize();act('local',!full);act('full',full);act('mesh',grid);$('mesh').hidden=full;$('mode').selectedIndex=mode;labelMenus()
 let legend=mode===2?[['#eb9662','填 1 层'],['#be5631','填 2 层'],['#499dce','下挖'],['#5ebbb7','开水面'],['#f3eddb','保持']]:[...heights.map((h,i)=>[h,i+' 层']),[storm,'水'],['#bf512f','新坡'],['#886c4d','旧坡']]
 if(!air&&!full)legend.push(['#ca3f20','起始视点'])
 if(full&&mode===0&&!old)legend.push(['#ad3d26','花阶'],['#006c67','日常环线'])
 $('legend').innerHTML=legend.map(([c,t])=>'<span><i class="key" style="background:'+c+'"></i>'+t+'</span>').join('')
 if(marker)locate(...marker)
 else $('pos').innerHTML='<strong>'+(full?'点编号进入街区，点其他格量距离':mode===2?'橙色抬高，蓝色下挖':j===5&&!old?(farm?'白框两行为留空格，虚线框按整件估算':'虚线为 16 × 16 分区，数字按整件估算'):'点任意一格，量到 A 点的距离')+'</strong>'+(full?'A 在友邻平台南沿外，B 在车站栈桥上岸处':(b[2]-b[0]+1)+' × '+(b[3]-b[1]+1)+' 格　·　'+(old?'百花溪原图':'半山花埠')+(mode===2?'　·　相对百花溪':'　·　上北下南'))
}
function locate(x,y){
 let m=pl(),k=K(x,y),o=m.used.get(k),v=m.h[k],h0=plans[0].h[k],step=v-h0,ci=sv(x,y),nm=place(o)||((x===89&&y===91)?'A · 起点':(x===34&&y===123)?'B · 栈桥':v===-2?'海面':v===-1?'沙滩':m.wet(k)?'水面':m.rd.has(k)?'道路':x>=79&&x<=98&&y>=64&&y<=90?'友邻平台':'草地')
 if(!old&&farm&&o?.kind==='farm'&&[0,1].includes(o.n))nm=o.n===0&&y===101||o.n===1&&y===98?'留空行':o.label.split(' ')[0]+' · 18 格'
 let info=o?.kind==='ramp'?'坡位 '+o.w+' × '+o.h+(o.rot===2?' 向北升':' 向南升'):v>=0?'第 '+v+' 层':''
 let dd=step?(step>0?'填高 ':'下挖 ')+Math.abs(step)+' 层':m.wet(k)!==plans[0].wet(k)?'新增水面':'地形未变'
 if(x===89&&y===91)dd='平台南沿外第一格为 0'
 $('pos').innerHTML='<strong>'+nm+'　 '+info+'</strong>距 A　'+ci+(old?'　·　旧版':'　·　'+dd)
}
function atMap(e){
 let b=box(),r=can.getBoundingClientRect();return [b[0]+Math.floor((e.clientX-r.left)/r.width*(b[2]-b[0]+1)),b[1]+Math.floor((e.clientY-r.top)/r.height*(b[3]-b[1]+1))]
}
can.onclick=e=>{let [x,y]=atMap(e)
 if(full){let n=scenes.findIndex(s=>Math.hypot(s.pin[0]-x,s.pin[1]-y)<3.4);if(n>=0){select(n);return}}
 handle([x,y])
}
can.onpointermove=e=>{if(e.pointerType==='mouse'&&!marker)locate(...atMap(e))}
can.onpointerleave=()=>{if(!marker)drawMap()}
click('anchor',()=>{full=true;mode=0;handle(starter)})
click('pin',()=>{full=false;handle(scenes[j].pin)})
click('mesh',()=>{grid=!grid;drawMap()})
click('full',()=>{full=true;handle(null)})
click('local',()=>{full=false;handle(null)})
click('download',()=>{let a=document.createElement('a');a.href=can.toDataURL();a.download=(old?'百花溪':'半山花埠')+'-'+(full?'全岛':scenes[j].name)+'-'+['布置','高度','挖填'][mode]+'.png';a.click()})
click('big',()=>{big=!big;$('mapcard').classList.toggle('big',big);document.body.style.overflow=big?'hidden':'';wr('big',big?'收起':'放大');mapSize()})
window.addEventListener('keydown',e=>{if(big&&e.key==='Escape')$('big').click()})
$('mode').onchange=e=>{mode=e.target.selectedIndex;if(mode===2&&old){old=0;refresh()}else drawMap()}
window.addEventListener('resize',mapSize)
if(window.ResizeObserver)new ResizeObserver(mapSize).observe($('mapHost'))
function opts(){return {old,air,walk,w:Math.min(1440,Math.max(800,Math.round(view.clientWidth*devicePixelRatio))),angle,tilt,slide,zoom,curve}}
function render(){
 if(!live||scheduled)return;scheduled=true
 requestAnimationFrame(()=>{scheduled=false;if(!live)return
 try{
  if(!cam)cam=setup(sc)
  cam(j,opts());sc.hidden=false
  wr('hint',air?'拖动旋转 · 滚轮缩放':'拖动环顾 · 滑块横移 · 滚轮变焦')
 }catch(e){console.warn(e);live=false;refresh();wr('hint','此设备无法使用 WebGL 2，当前显示同机位预渲染图。')}
 })
}
function sliders(){
 for(let [id,v] of [['shift',slide],['focal',zoom],['curve',curve]])$(id).value=v
 wr('posVal',slide.toFixed(1)+' 格');wr('fVal',zoom.toFixed(2)+'×');wr('curVal',curve.toFixed(2))
}
function reset(){walk=-1;angle=0;tilt=0;slide=0;zoom=1;curve=.38;sliders()}
const stops=[-1,9,12,16,29]
function walkUI(){
 let yes=j===0&&!old&&!air
 $('walkbar').hidden=!yes;$('walkslide').hidden=!live;$('stepHint').hidden=live
 $('walk').value=Math.max(0,walk)
 let dx=walk<0?'街口':(+walk.toFixed(1))+' / 29 格'
 wr('meters',dx)
 for(let v of stops)act('stop'+(v<0?'A':v),walk===v)
 if(walk>=0&&yes)wr('stamp','花市至院门　/　'+dx+' · 模型示意')
}
function move(v){
 angle=tilt=slide=0;zoom=1;walk=v;sliders()
 if(live){walkUI();drawMap();render();wr('flip',v<0?'看原版':'原版街口');if(v<0)wr('stamp','半山花埠　/　平视 · 模型示意')}
 else refresh()
}
for(let v of stops)click('stop'+(v<0?'A':v),()=>move(v))
click('dec',()=>move(Math.max(0,Math.round(walk)-1)))
click('inc',()=>move(Math.min(29,Math.round(walk)+1)))
$('walk').oninput=e=>move(+e.target.value)
function refresh(){
 const p=scenes[j];$('pic').src='views/'+(walk>=0&&stops.includes(walk)&&j===0&&!old&&!air?'walk'+walk:[j,old,+air].join('-'))+'.webp';sc.hidden=true
 $('pic').alt=p.name+' · '+(air?'透视斜视':'定点平视')+' · '+(old?'原版':'新案')
 wr('poi','0'+(j+1)+'　'+p.name);wr('title',old?'原版 · '+p.name:p.title)
 wr('desc',old?oldWords[j]:p.txt)
 $('start').innerHTML=old?'<strong>对照方法</strong>切回新案，回到同一位置看改造效果。':'<strong>找起点</strong>'+p.first
 wr('stamp',(old?'百花溪':'半山花埠')+'　/　'+(air?'透视斜视':'平视')+' · 模型示意')
 wr('flip',old?'看新案':walk>=0?'原版街口':'看原版');wr('live',live?'退出 3D':'实时 3D')
 act('old',old);act('now',!old);act('eye',!air);act('air',air);act('live',live)
 for(let i=0;i<6;i++)act('s'+i,i===j)
 view.classList.toggle('live',live);$('reset').hidden=!live;$('motion').hidden=!live;$('curveLabel').hidden=air;$('shiftLabel').hidden=air
 wr('hint',live?'正在生成视图…':'点「实时 3D」可转视角、左右移步')
 sliders();walkUI();render();drawMap()
}
function select(v){j=v;full=false;marker=null;reset();refresh()}
function version(v){if(walk>=0)reset();old=v;if(old&&mode===2)mode=0;refresh()}
scenes.forEach((p,i)=>{const b=document.createElement('button');b.id='s'+i;b.innerHTML='<b>0'+(i+1)+'</b>'+p.name;b.onclick=()=>select(i);$('sceneList').append(b)})
click('eye',()=>{air=false;reset();refresh()});click('air',()=>{air=true;reset();refresh()})
click('live',()=>{live=!live;if(!live)reset();refresh()});click('old',()=>version(1));click('now',()=>version(0));click('flip',()=>version(1-old));click('reset',()=>{reset();refresh()});click('next',()=>select((j+1)%6))
view.onpointerdown=e=>{if(live){drag=[e.clientX,e.clientY,angle,tilt];view.setPointerCapture(e.pointerId)}}
view.onpointermove=e=>{if(!live||!drag)return;let dx=(e.clientX-drag[0])/view.clientWidth,dy=(e.clientY-drag[1])/view.clientHeight
 angle=drag[2]-dx*(air?4.2:1.8);tilt=clamp(drag[3]+dy*(air?1.6:1.08),air?-.98:-.85,air?1.2:.95);render()}
view.onpointerup=view.onpointercancel=()=>drag=null
view.addEventListener('wheel',e=>{if(live){e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.68,1.8);sliders();render()}},{passive:false})
for(let k of ['shift','focal','curve'])$(k).oninput=()=>{slide=+$('shift').value;zoom=+$('focal').value;curve=+$('curve').value;sliders();render()}
sc.addEventListener('webglcontextlost',e=>{e.preventDefault();live=false;refresh();wr('hint','3D 已暂停，当前为预渲染图。')})
function peak(bank,t){
 let v=Object.entries(bank).filter(([key])=>key.split(',')[2]==t).map(([key,g])=>({key,v:Math.max(...g.map(q=>q.full))})).sort((a,b)=>b.v-a.v)
 return v[0]
}
function table(sync=true){
 $('sx').value=sx;$('sy').value=sy;act('rich',!farm);act('safe',farm)
 let q=budgets[[sx,sy,farm]]
 $('budget').innerHTML=q.map((b,i)=>'<tr><td>'+(i?'东区':'西区')+'</td><td>'+b.n+' 格</td><td>'+money(b.total)+'</td><td><b>'+money(b.full)+'</b></td><td class="'+(10000-b.full<500?'hot':'')+'">'+money(10000-b.full)+'</td></tr>').join('')
 let worst=peak(budgets,farm),pre=peak(previous,farm)
 $('risk').innerHTML='在东西、南北各偏移 0 至 2 格的 25 种组合里，调整外围花木和灯位后，两区最高值从 '+money(pre.v)+' 降到 <b class="hot">'+money(worst.v)+'</b>，最少剩 '+money(10000-worst.v)+' 点。'
 wr('reserve',farm?'日用田和同种田各留最南一行，白框共 12 格。平视和斜视仍展示满种布局。':'六块田和四棵田边树都在原位。界线没对准时，建议先按 77 格试种，留出两行。')
 if(sync){old=0;j=5;mode=0;full=false;marker=null;reset();refresh()}
}
for(let k of ['sx','sy']){
 for(let i=-2;i<=2;i++)$(k).add(new Option(i===0?'原位':((k==='sx'?(i<0?'西':'东'):(i<0?'北':'南'))+Math.abs(i)+' 格'),''+i))
 $(k).onchange=()=>{sx=+$('sx').value;sy=+$('sy').value;table()}
}
click('rich',()=>{farm=0;table()});click('safe',()=>{farm=1;table()});click('zero',()=>{sx=0;sy=0;table()})
click('worst',()=>{[sx,sy]=peak(budgets,farm).key.split(',').map(Number);table()})
click('atFarm',()=>{table();$('mapcard').scrollIntoView({behavior:'smooth',block:'center'})})
click('works',()=>{old=0;mode=2;full=true;marker=null;refresh();$('mapcard').scrollIntoView({behavior:'smooth',block:'center'})})

const params=new URLSearchParams(location.search)
j=clamp(parseInt(params.get('spot'))||0,0,5)
farm=Number(params.get('lite')==='1')
if(params.get('panel')==='earth'){full=true;mode=2}
profile($('profile'));table(false);refresh()
window.hillChoice=()=>({spot:j,old,air,farm})
if(params.get('panel')==='farm')requestAnimationFrame(()=>$('budget').scrollIntoView({block:'center'}))
if(params.get('panel')==='earth')requestAnimationFrame(()=>$('big').click())
