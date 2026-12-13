'use strict';
(() => {
const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const bundled = {};
const asset = url => bundled[url] || url;
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const clamp = (value, lo, hi) => Math.max(lo, Math.min(hi, value));
const two = i => String(i).padStart(2, '0');
const [stage, tiles, zoneSelect] = [$('#stage'), $('#tiles'), $('#zone')];

// Model coordinates. North is up. Only the displayed coordinates are relative to the gate.
const A = [20,105], B = [75,80], margin = 8;
const zones = [
  ['全岛总图',72,64,1,'从西南的天门出发，沿溪过主桥到广场。北行游湖、看梯田，东行回自宅，沿南岸看花。'],
  ['双瀑天门',20,115,3.2,'从南岸朝北看。沿石路两边种金叶树，低灯靠树干。两道水帘之间，留出正对红枫的视线。'],
  ['照秋池',20,93,6,'从 A 点向北数 12 格，种下红枫。近岸略向右开，左边摆长椅，右边留出转向主桥的路。'],
  ['枫桥水市',44,99,4.5,'从主桥西端向东看。北侧屋檐与南侧摊位夹出赶集街，街尾不要用大树封住。'],
  ['友邻广场',75,80,4.2,'广场中心是 B 点。西边通集市，北面通湖岸，东边接自宅，南边去育花院。先留出四面通路。'],
  ['湖心樱洲',60,59,3.2,'先架一座木桥通往小洲。聚种几棵粉樱，桥头与近岸留低草，让树冠在水里有完整倒影。'],
  ['松林茶径',10,66,3,'从西岸小路的转弯处朝西北看。亭子放左边，高松种在外侧，让右边低一点，转身能看见河水。'],
  ['金色梯田',26,29,2.5,'从湖边向西北看，把田埂分成三道起伏的金线。坡脚低、坡顶高，小径沿着田边折上去。'],
  ['松岭水源',70,23,3.5,'先定水源与入湖的落差，再向两侧接松岭。水口处只放矮草，远远也能看清山上的落水。'],
  ['三层住宅',107,29,2.5,'山脚、半坡、山顶分住十户。从 08 与 09 两家之间向北看，前排屋檐要让出台阶尽头的大门。'],
  ['东岸果林',124,77,3.1,'沿自宅东侧留采摘通路，果树分组排布。靠海一侧留缺口，穿过果林后可以顺路下到花岬。'],
  ['自家菜园',99,75,3.1,'站在菜畦南端看向西北。把低矮作物种在门前，左边能看到广场，右边用果树收住视线。'],
  ['南岸育花院',72,114,3.3,'把育花地与观赏花带分开。在田块中间留出操作道，往北接广场，向东一路走到海边。'],
  ['海风花岬',111,115,2.7,'贴着南岸种出弯曲的花带。近处放矮花，远处用暖色树丛转弯，临海这边给天空和海平线留空。']
];
// Each strip of three paintings is paired with eye-level views rendered from the island model.
const scenes = [
  [1,'双瀑天门','shot0'], [6,'林间茶亭','tea'], [7,'湖畔金田','shot4'],
  [2,'照秋池','shot1'], [3,'桥头集市','shot2'], [5,'湖心樱洲','shot3'],
  [9,'三层住宅','shot5'], [11,'自家菜园','shot6'], [13,'海风花岬','shot7']
];
const layers = [
  ['水系高地','#82cfcf'],['道路与桥梯','#e9ae62'],['种植区','#bed166'],
  ['房屋建筑','#ca7759'],['树木','#569c5a'],['花木与灯椅','#ec96ae'],['坐标网格','#b6ced0']
];
const names = zones.map(([s],i) => (i ? two(i)+'　' : '') + s);
names.forEach((s,i) => zoneSelect.add(new Option(s,i)));
const locationKey = 'goostar.island.notes.v1';
let pins = [], pinEls = [], initialized = false, activePane = 'layers';
let cur = A.slice(), origin = A.slice(), ref = 0, waiting = false;
let zoom = 1, ox = 0, oy = 0, scale = 1, cw = 0, ch = 0;
let mapImages = [];
const toggle = (button,on) => {
  button.classList.toggle('on',on);
  button.setAttribute('aria-pressed',String(on));
};
const valid = p => Array.isArray(p) && p.length === 2 && p.every(Number.isInteger) &&
  p[0]>=0 && p[0]<=143 && p[1]>=0 && p[1]<=127;
const sign = x => x > 0 ? '+'+x : String(x);
const coord = p => '（'+sign(p[0]-A[0])+'，'+sign(A[1]-p[1])+'）';
const dir = (d,negative,positive) => (d<0?negative:positive)+' '+Math.abs(d);
const rel = p => dir(p[0]-origin[0],'西','东')+'　'+dir(origin[1]-p[1],'南','北');
const baseName = () => ['A','B','自选点'][ref];

function readout(p) {
  const line = waiting ? '点击地图选起点' : '距 '+baseName()+'　'+rel(p)+' 格';
  if ($('#readout').textContent !== line) $('#readout').textContent = line;
}
function describe() {
  readout(cur);
  $('#result strong').textContent = waiting ? '点选起点' : rel(cur)+' 格';
  $('#result small').textContent = waiting ? '再点一次地图，读取两点的横纵距离。' :
    '选中点相对 A '+ coord(cur) + (ref===2?'。起点 '+coord(origin):'');
  $('#locateBase').disabled = waiting;
  $('#noteLabel').textContent = '相对 A '+coord(cur);
}
function chooseBase(n) {
  ref=n; waiting=n===2;
  if (!waiting) origin = (n ? B : A).slice();
  $('#baseHelp').textContent = [
    'A 在天门最后一排金树外的第一格，取石路正中。点击地图，查看相对距离。',
    'B 为友邻广场的中心。点击地图，查看相对广场的距离。',
    '依次点选起点和终点。再按一次「自选」可更换起点。'
  ][ref];
  all('[data-base]').forEach(el=>toggle(el,+el.dataset.base===n));
  describe(); draw();
}
function selectPoint(p) {
  if (!valid(p)) return;
  cur = p.slice();
  if (waiting) {origin=cur.slice(); waiting=false;}
  describe(); draw();
}
function switchPane(pane) {
  activePane=pane;
  pick(-1);
  all('[data-tab]').forEach(b=>toggle(b,b.dataset.tab===pane));
  all('[data-pane]').forEach(el=>el.hidden=el.dataset.pane!==pane);
  if (pane!=='measure' && waiting) chooseBase(0);
  $('.panes').scrollTop=0;
  draw();
}
all('[data-tab]').forEach(el=>el.onclick=()=>switchPane(el.dataset.tab));
all('[data-base]').forEach(el=>el.onclick=()=>chooseBase(+el.dataset.base));

// A single projection is shared by every layer, the cursor and the local markers.
function fitScale() {return Math.min(cw/160,(ch-(cw<650?74:88))/144);}
function mid() {return [cw/2,ch/2+7];}
function forward([x,y]) {return [ox+(x+margin)*scale,oy+(y+margin)*scale];}
function inverse([x,y]) {return [(x-ox)/scale-margin,(y-oy)/scale-margin];}
function position(el,p) {
  const [x,y]=forward(p);
  el.style.left=x+'px'; el.style.top=y+'px';
}
function align(world,screen=mid()) {
  scale=fitScale()*zoom;
  ox=screen[0]-(world[0]+margin)*scale;
  oy=screen[1]-(world[1]+margin)*scale;
}
function draw() {
  if (!initialized || !cw || !ch) return;
  ox=clamp(ox,cw*.38-160*scale,cw*.62);
  oy=clamp(oy,ch*.38-144*scale,ch*.62);
  tiles.style.transform='translate3d('+ox+'px,'+oy+'px,0) scale('+(scale/18)+')';
  position($('#selection'),cur);
  const from=$('#measureFrom');
  from.hidden=activePane!=='measure' || waiting || (origin[0]===cur[0] && origin[1]===cur[1]);
  if (!from.hidden) position(from,origin);
  pinEls.forEach((el,i)=>position(el,pins[i].p));
  $('#percent').value=Math.round(zoom*100)+'%';
  $('#minus').disabled=zoom<=1;
  $('#plus').disabled=zoom>=12;
}
function resize() {
  if (!initialized || !stage.clientWidth || !stage.clientHeight) return;
  const center = cw && ch ? inverse(mid()) : zones[0].slice(1,3);
  cw=stage.clientWidth; ch=stage.clientHeight;
  align(center); draw();
}
function hideHover() { $('.hoverpoint').hidden=true; readout(cur); }
function focusPoint(p,z) {zoom=z; align(p); hideHover(); draw();}
function jump(i) {
  const area=zones[i];
  zoneSelect.value=String(i);
  const scene=scenes.findIndex(a=>a[0]===i);
  $('#zoneInfo').innerHTML='<h3>'+icon('pin')+names[i]+'</h3><p>'+area[4]+'</p>'+
     (scene>=0?'<button data-gallery="'+scene+'">'+icon('camera')+'查看地面视角</button>':'');
  if (i) cur=area.slice(1,3);
  focusPoint(area.slice(1,3),area[3]);
  describe();
}
function changeZoom(factor,screen=mid(),fixed=inverse(screen)) {
  zoom=clamp(zoom*factor,1,12);
  if(zoom===1) {if(zoneSelect.value!=='0') changeZone(0); else jump(0); return;}
  align(fixed,screen); hideHover(); draw();
}
$('#plus').onclick=()=>changeZoom(1.5);
$('#minus').onclick=()=>changeZoom(1/1.5);
$('#locateBase').onclick=()=>focusPoint(origin,Math.max(zoom,3.5));
function changeZone(i) {
  history.replaceState(null,'',i?'#plan/'+i:'#plan');
  jump(i);
}
$('#fit').onclick=()=>changeZone(0);
zoneSelect.onchange=()=>changeZone(+zoneSelect.value);
new ResizeObserver(resize).observe(stage);

function matchStep() {
  const checks=all('#layers input');
  all('[data-step]').forEach(b=>{
    const end=[0,0,1,3,5][+b.dataset.step];
    toggle(b,checks.every(box=>box.checked===(+box.value<=end || +box.value===6)));
  });
}
function setStep(n) {
  const end=[0,0,1,3,5][n];
  all('#layers input').forEach(box=>{
    box.checked=+box.value<=end || +box.value===6;
    mapImages[box.value].hidden=!box.checked;
  });
  matchStep();
}
function loadMap() {
  initialized=true;
  tiles.style.width='2880px'; tiles.style.height='2592px';
  $('#loading').hidden=false;
  let count=0, failed=false;
  mapImages=layers.map(([name,color],i)=>{
    const img=new Image();
    img.alt=''; img.draggable=false;
    img.onload=()=>{if(++count===layers.length && !failed) $('#loading').hidden=true;};
    img.onerror=()=>{failed=true; $('#loading').textContent='图层加载失败，请刷新重试';};
    img.src=asset('assets/island/layer-'+i+'.webp');
    tiles.append(img);
    if(i) {
      const label=document.createElement('label');
      label.style.setProperty('--sw',color);
      label.textContent=name;
      const input=document.createElement('input');
      input.type='checkbox'; input.value=i; input.checked=true;
      input.onchange=()=>{img.hidden=!input.checked; matchStep();};
      label.append(input); $('#layers').append(label);
    }
    return img;
  });
  $('#result').innerHTML='<strong></strong><small></small>';
  loadNotes(); initThings(); resize(); switchPane('layers'); chooseBase(0); setStep(4);
}
all('[data-step]').forEach(b=>b.onclick=()=>setStep(+b.dataset.step));
$('#reset').onclick=()=>{
  cur=A.slice(); setStep(4); switchPane('layers'); chooseBase(0); changeZone(0);
};

// Pointer events support dragging, a tap to select and two-finger zoom.
const contacts=new Map();
let tap=null;
function local(e) {
  const r=stage.getBoundingClientRect();
  return [e.clientX-r.left,e.clientY-r.top];
}
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function gesture() {
  const [a,b]=contacts.values();
  return b ? [[(a[0]+b[0])/2,(a[1]+b[1])/2],Math.max(distance(a,b),1)] : [a,1];
}
stage.addEventListener('wheel',e=>{
  e.preventDefault();
  changeZoom(Math.exp(-e.deltaY*(e.deltaMode===1 ? .037 : .0017)),local(e));
},{passive:false});
stage.onpointerdown=e=>{
  if(e.button!==0 || contacts.size>=2) return;
  stage.setPointerCapture(e.pointerId);
  stage.focus({preventScroll:true}); hideHover();
  const p=local(e);
  contacts.set(e.pointerId,p);
  tap=contacts.size===1?p:null;
};
stage.onpointermove=e=>{
  const p=local(e);
  if(!contacts.has(e.pointerId)) {
    if(contacts.size || e.pointerType==='touch') return;
    const q=inverse(p).map(Math.round);
    if(!valid(q)){ hideHover(); return; }
    readout(q);
    const hover=$('.hoverpoint');
    hover.hidden=false;
    hover.style.width=hover.style.height=Math.max(8,scale)+'px';
    position(hover,q); return;
  }
  if(tap && distance(tap,p)<5) return;
  tap=null;
  stage.classList.add('dragging');
  const [oldCenter,oldDist]=gesture();
  contacts.set(e.pointerId,p);
  const [newCenter,newDist]=gesture();
  if(contacts.size===2) {
    changeZoom(newDist/oldDist,newCenter,inverse(oldCenter));
  } else {
    ox+=newCenter[0]-oldCenter[0]; oy+=newCenter[1]-oldCenter[1]; draw();
  }
};
function release(e) {
  if(!contacts.has(e.pointerId)) return;
  const p=local(e);
  if(tap && e.type==='pointerup' && distance(p,tap)<5) {
    const cell=inverse(p).map(Math.round);
    selectPoint(cell); put(cell);
  }
  contacts.delete(e.pointerId);
  tap=null;
  if(!contacts.size) stage.classList.remove('dragging');
}
stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=release;
stage.onpointerleave=hideHover;
stage.onkeydown=e=>{
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(d) {
    e.preventDefault();
    const p=cur.map((v,i)=>v+d[i]*(e.shiftKey?5:1));
    if(!valid(p)) return;
    selectPoint(p);
    const [x,y]=forward(p);
    if(x<24||y<64||x>cw-50||y>ch-52) focusPoint(p,zoom);
  } else if(e.key==='Enter') put(cur);
  else if(e.key==='Escape') pick(-1);
  else if(e.key==='+'||e.key==='=') changeZoom(1.5);
  else if(e.key==='-') changeZoom(1/1.5);
};

// User additions are independent of the reference layers. Keep all object centers on the same grid.
const treeArt = (leaf,light) =>
  '<path d="M13 9 Q19 -1 28 7 Q38 6 37 17 Q44 26 33 32 Q30 39 22 37 Q11 42 7 30 Q-1 23 5 16 Q4 10 13 9" fill="'+leaf+'"/>'+
  '<path fill="'+light+'" stroke="none" d="M6 21 Q6 12 14 12 Q18 4 26 10 L30 13 Q20 12 19 22 Q13 18 6 21"/>'+
  '<circle fill="#645439" cx="21" cy="21" r="2.6" stroke="#fff8cd"/>';
function propUrl(body) {
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 42 42" stroke="#455d41" stroke-width="1.2" stroke-linejoin="round">'+body+'</svg>');
}
const objects=[
 ['红枫',6,treeArt('#e65735','#ff9d57')],
 ['金叶',4,treeArt('#f1b632','#ffe688')],
 ['粉樱',5,treeArt('#f4a6b6','#ffd4cb')],
 ['青松',4,'<path fill="#337357" d="m21 2 8 8 9 5-2 14-7 9-15 1L4 28 3 15 12 8Z"/><path fill="#73a35f" d="m21 7 12 18-12 6-12-6Z"/><circle fill="#345740" cx="21" cy="21" r="3"/>'],
 ['花丛',2,'<circle fill="#80a84d" cx="21" cy="21" r="18"/>'+[[14,14],[28,19],[17,29]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="7" fill="#fffbe9"/><circle cx="'+x+'" cy="'+y+'" r="3" fill="#ffab48" stroke="none"/>').join('')],
 ['灯笼',1.8,'<path d="M21 2 40 21 21 40 2 21Z" fill="#985733"/><path d="M21 8 34 21 21 34 8 21Z" fill="#ffc455"/><circle fill="#fff7ae" stroke="none" cx="21" cy="21" r="6"/>'],
 ['长椅',3.5,'<rect x="3" y="12" width="36" height="18" rx="3" fill="#aa6945"/><path d="M5 18h32M5 24h32" stroke="#f3d891" stroke-width="3"/>'],
 ['小屋',8,'<rect x="2" y="4" rx="2" width="38" height="31" fill="#ffefcd"/><rect x="4" y="5" width="34" height="27" fill="#408577"/><path fill="none" d="M4 18h34M4 5l10 13-10 14m34-27L28 18l10 14"/><path d="m17 35 4 6 4-6" fill="#bc5532"/>']
].map(([name,size,art])=>({name,size,src:propUrl(art)}));
let picked=-1, things=[], undos=[], writable=true;
const storeKey='goostar.island.objects.v1';
const historyText = () => writable?'':'当前仅在本次浏览有效。';
function pick(n) {
  picked=n;
  all('#props button').forEach((b,i)=>toggle(b,n===i));
  toggle($('#eraser'),n===-2);
  stage.classList.toggle('placing',activePane==='place' && n!==-1);
  $('#propHelp').textContent=n===-1?'选一种摆设，再点地图放置。再点同一图标可结束摆放。新增摆设保存在当前浏览器。':
    n===-2?'点击新增的摆设中心即可移除。原始方案请在「图层」里切换。':
    '正在摆放「'+objects[n].name+'」。点地图可连续放置，再点一次图标结束。';
}
objects.forEach(({name,src},i)=>{
  const b=document.createElement('button'), im=new Image();
  im.src=src; im.alt='';
  b.append(im,name);
  b.onclick=()=>pick(picked===i?-1:i);
  $('#props').append(b);
});
function displayThings(note='') {
  all('#tiles .addition').forEach(x=>x.remove());
  const batch=document.createDocumentFragment();
  for(const {p,k} of things) {
    const im=new Image(), obj=objects[k];
    im.src=obj.src; im.className='addition'; im.alt='';
    im.style.width=im.style.height=obj.size*18+'px';
    im.style.left=(p[0]+margin)*18+'px';
    im.style.top=(p[1]+margin)*18+'px';
    batch.append(im);
  }
  tiles.append(batch);
  $('#undo').disabled=!undos.length;
  $('#propStatus').textContent=note+' 已添加 '+things.length+' 件。'+historyText();
}
function initThings() {
  try {
    const list=JSON.parse(localStorage.getItem(storeKey)||'[]');
    if(Array.isArray(list)) things=list.filter(v=>v && valid(v.p) && Number.isInteger(v.k) && objects[v.k]);
  } catch { writable=false; }
  displayThings();
}
function saveThings(message) {
  try {localStorage.setItem(storeKey,JSON.stringify(things));writable=true;}
  catch {writable=false;}
  displayThings(message);
}
function put(p) {
  if(!valid(p) || activePane!=='place' || picked===-1) return;
  const old=things.findIndex(t=>distance(t.p,p)===0);
  let list=things.slice(), msg='';
  if(picked===-2) {
    let idx=old, best=Infinity;
    if(idx===-1) things.forEach((t,i)=>{
      const d=distance(t.p,p);
      if(d<=Math.max(1,objects[t.k].size/2) && d<best) {best=d;idx=i;}
    });
    if(idx===-1) return displayThings('此处没有新增的摆设。');
    msg='已移除'+objects[list[idx].k].name+'。'; list.splice(idx,1);
  } else {
    if(old!==-1 && things[old].k===picked) return;
    if(old!==-1) list.splice(old,1);
    list.push({p:p.slice(),k:picked});
    msg=objects[picked].name+' '+coord(p)+'。';
  }
  undos.push(things);
  if(undos.length>60) undos.shift();
  things=list; saveThings(msg);
}
$('#eraser').onclick=()=>pick(picked===-2?-1:-2);
$('#undo').onclick=()=>{if(undos.length){things=undos.pop(); saveThings('已撤销。');}};

// Snapshots use the native 18 px per cell and include the whole island, even when zoomed.
$('#saveMap').onclick=async()=>{
  const button=$('#saveMap');
  button.disabled=true;
  try {
    const visible=mapImages.filter(im=>!im.hidden);
    const extras=all('#tiles .addition'), markers=pins.map(t=>({...t}));
    await Promise.all([...visible,...extras].map(im=>im.decode()));
    const canvas=document.createElement('canvas');
    canvas.width=2880;canvas.height=2592+(markers.length?Math.ceil(markers.length/3)*62+54:0);
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#a8dade';ctx.fillRect(0,0,2880,2592);
    for(const im of visible) ctx.drawImage(im,0,0);
    for(const im of extras) {
      const size=parseFloat(im.style.width);
      ctx.drawImage(im,parseFloat(im.style.left)-size/2,parseFloat(im.style.top)-size/2,size,size);
    }
    ctx.fillStyle='#fffdf1';ctx.fillRect(0,2592,2880,canvas.height-2592);
    ctx.textBaseline='middle';ctx.font='bold 26px sans-serif';
    markers.forEach(({p,name},i)=>{
      const x=(p[0]+margin)*18, y=(p[1]+margin)*18;
      ctx.fillStyle='#ffdc6b';ctx.strokeStyle='#70471b';ctx.lineWidth=3;
      ctx.beginPath();ctx.arc(x,y,23,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.fillStyle='#3f361d';ctx.textAlign='center';ctx.fillText(i+1,x,y,40);
      ctx.fillStyle='#164f50';ctx.textAlign='left';
      ctx.fillText((i+1)+'   '+name+'  '+coord(p),62+940*(i%3),2648+62*Math.floor(i/3),892);
    });
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    if(!blob) throw Error();
    const link=document.createElement('a');
    link.href=URL.createObjectURL(blob); link.download='双瀑天门-我的全岛布置图.png';
    document.body.append(link); link.click(); link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  } catch {
    $('#readout').textContent='导出未完成，请检查图层加载后重试';
  } finally {button.disabled=false;}
};

function loadNotes() {
  try {
    const list=JSON.parse(localStorage.getItem(locationKey)||'[]');
    if(Array.isArray(list)) pins=list.filter(n=>n && valid(n.p) && typeof n.name==='string');
  } catch { $('#pinStatus').textContent='无法读取本地存储，标记可在本次浏览中使用。'; }
  renderPins();
}
function persist(message) {
  try {localStorage.setItem(locationKey,JSON.stringify(pins));}
  catch { message='当前无法写入本地存储，标记只在本次浏览有效。'; }
  $('#pinStatus').textContent=message;
  renderPins();
}
function renderPins() {
  pinEls.forEach(el=>el.remove());
  const list=$('#pins');
  list.replaceChildren();
  pinEls=pins.map((item,i)=>{
    const pin=document.createElement('div');
    pin.className='map-pin'; pin.textContent=i+1;
    stage.append(pin);
    const row=document.createElement('div'), pan=document.createElement('button');
    const coords=document.createElement('small');
    pan.textContent=(i+1)+'　'+item.name;
    coords.textContent='相对 A '+coord(item.p);
    pan.append(coords);
    pan.onclick=()=>{
      selectPoint(item.p); focusPoint(cur,Math.max(zoom,4));
    };
    const remove=document.createElement('button');
    remove.textContent='删除';
    remove.setAttribute('aria-label','删除标记 '+item.name);
    remove.onclick=()=>{pins.splice(i,1);persist('已移除标记。');};
    row.append(pan,remove); list.append(row);
    return pin;
  });
  draw();
}
$('#noteForm').onsubmit=e=>{
  e.preventDefault();
  const name=$('#note').value.trim();
  if(!name) {$('#note').focus();return;}
  const old=pins.find(pin=>pin.p[0]===cur[0]&&pin.p[1]===cur[1]);
  if(old) old.name=name;
  else pins.push({name,p:cur.slice()});
  $('#note').value='';
  persist(old?'已更新此处的标记。':'已保存在当前浏览器。');
};

const gallery=$('#gallery');
let selected=0, model=false;
const artClass=i=>'art art-'+Math.floor(i/3)+' row-'+i%3;
scenes.forEach(([,name],i)=>{
  const b=document.createElement('button');
  b.innerHTML='<span class="'+artClass(i)+'"></span><small>'+two(i+1)+'</small>';
  b.setAttribute('aria-label',name); b.title=name;
  b.onclick=()=>showScene(i); $('#film').append(b);
});
function showScene(i) {
  selected=(i+scenes.length)%scenes.length;
  const [id,title,file]=scenes[selected];
  const scenic=$('#scenic');
  toggle($('#model'),model); toggle($('#concept'),!model);
  scenic.className=model?'art model':artClass(selected);
  scenic.style.backgroundImage=model?'url("'+asset('assets/scenes/'+file+'.webp')+'")':'';
  scenic.setAttribute('aria-label',title+(model?'，全岛模型地面视角':'，地面氛围参考'));
  $('#viewName').textContent=two(selected+1)+' / 09　'+title;
  $('#caption').textContent=zones[id][4];
  $('#goTo').href='#plan/'+id;
  all('#film button').forEach((b,n)=>toggle(b,n===selected));
  if(!gallery.open) gallery.showModal();
  const film=$('#film'), target=film.children[selected];
  film.scrollLeft=target.offsetLeft-film.offsetLeft-(film.clientWidth-target.clientWidth)/2;
}
$('#concept').onclick=()=>{model=false; showScene(selected);};
$('#model').onclick=()=>{model=true; showScene(selected);};
$('#prev').onclick=()=>showScene(selected-1);
$('#next').onclick=()=>showScene(selected+1);
gallery.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight') {
    e.preventDefault(); showScene(selected+(e.key==='ArrowLeft'?-1:1));
  }
};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-gallery]');
  if(b) showScene(+b.dataset.gallery);
});
$('#legendOpen').onclick=()=>$('#legend').showModal();
all('dialog').forEach(dialog=>{
  dialog.querySelector('.dismiss').onclick=()=>dialog.close();
  dialog.onclick=e=>{
    if(e.target!==dialog) return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom) dialog.close();
  };
});

function route() {
  const match=location.hash.match(/^#plan(?:\/(\d+))?$/);
  const plan=!!match;
  all('dialog[open]').forEach(el=>el.close());
  document.body.classList.toggle('planning',plan);
  $('#cover').hidden=plan; $('#planner').hidden=!plan;
  document.title='双瀑天门 · '+(plan?'交互布置':'星布谷地造岛图鉴');
  ['home','plan'].forEach(key=>{
    const nav=$('.nav-'+key), active=plan===(key==='plan');
    nav.classList.toggle('active',active);
    if(active) nav.setAttribute('aria-current','page');
    else nav.removeAttribute('aria-current');
  });
  window.scrollTo(0,0);
  if(plan) {
    if(!initialized) loadMap();
    else pick(-1);
    resize();
    const id=Number(match[1]) || 0;
    jump(zones[id]?id:0);
  }
}
$('#goTo').onclick=e=>{
  e.preventDefault(); gallery.close();
  const hash=e.currentTarget.hash;
  if(location.hash===hash) route();
  else location.hash=hash;
};
$('.nav-plan').onclick=()=>{if(location.hash==='#plan') route();};
window.addEventListener('hashchange',route);
route();
})();
