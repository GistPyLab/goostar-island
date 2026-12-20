'use strict';
function createConstruction(api){
 const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
 const {id,centre,structures,ramps,names,catalog}=Terrace;
 const modes=$('#buildModes'),kit=$('#kit'),face=$('#face'),marks=$('#buildMarks'),note=$('#buildNote');
 const group=t=>structures.includes(t)?'house':ramps.includes(t)?'ramp':catalog[t]?'bridge':'ground';
 const earth={up:'垫高一层',down:'削低一层',dig:'挖水面',fill:'填水面',undoCell:'还原此格'};
 let plan,kind='bridge',skip=-1,issue=-1,test,tool,near=[],idx=0,current='',shown=false;
 const base=m=>m.key==='bloom'?'百花溪':m.key==='tafa'?'塔法':'禾夏对照';
 function setMode(k,t){
  kind=k;skip=-1;near=[];idx=0;note.textContent='';
  for(const b of modes.children)b.setAttribute('aria-pressed',String(b.dataset.kind===k));
  const survey=k==='survey';
  $('#workCounts').classList.toggle('survey',survey);
  $('#confirmBuild').parentElement.hidden=survey;
  const types=k==='garden'||survey?[]:k==='ground'?Object.keys(earth):Object.keys(catalog).filter(a=>group(a)===k);
  kit.replaceChildren(...types.map(a=>new Option(earth[a]||catalog[a][0]+' · '+catalog[a][1]+(k==='bridge'?' 格宽':'×'+catalog[a][2]),a)));
  if(t)kit.value=t;
  $('#fieldMove').hidden=k!=='garden';kit.parentElement.hidden=k==='garden'||survey;
  face.hidden=k!=='house';$('#near').hidden=k==='ground'||k==='house'||k==='garden';
  $('#buildHelp').textContent={
   survey:'对照塔法初始图。格子颜色对应上方四项，同格有两种改动时左右分色。点任意格查看原高与目标高度。切换到桥梁、斜坡、建筑或地形即可编辑。',
   bridge:'点水面或低谷，自动匹配方向、跨度与两端。绿框可试放，红框需调整。点已有桥可移动或移除。',
   ramp:'点直崖边缘的高地或低地，自动识别上坡方向。每段只跨一层，高端嵌入崖面。',
   house:'点占地的西北角，再选门向。门外浅色方框要留空。选中已有建筑可换房型、方向或位置。',
   garden:'用箭头整片微调，或点地图指定西北角第一株。四畦和十字田埂一起移动，外围另留一圈。白框提示要避开的格子。田口保留为街道路标。',
   ground:'点一格预览，确认后再计入工程量。抬高与削低按格层计，挖水和填水按格计。数据与初始底图比较。'
  }[k]+' 改动保存在本浏览器。';
 }
 function stats(){
  const m=plan.model(),n=m.issues.length;
  $('#checkTitle').textContent=base(m)+' · '+(n?n+' 处需复核':'未见格位冲突');
  $('#nextIssue').hidden=!n;$('#issueNote').hidden=!n;
  $('#issueNote').textContent=n?(issue>=0?(issue+1)+' / '+n+'　'+m.issues[issue].o.label+' · '+m.issues[issue].reason:'红色区域有地形或通行冲突，点「下一处」逐个定位。'):'';
  $('#workCounts').innerHTML=['垫高','削低','填水','挖水'].map((a,i)=>'<span style="--change:'+Bloom.legend[i]+'">'+a+'<b>'+m.cost[i]+'</b>'+(i<2?'格层':'格')+'</span>').join('');
  $('#buildNow span').textContent='施工检查 · '+(n?n+' 处需复核':m.key==='bloom'?'地形对照与工程量':'桥梁 / 斜坡 / 建筑');
  $('#terraSummary').textContent=(m.key==='bloom'?'对照塔法初始图统计净改动。桌椅、箱子和花木为布置示意。':m.key==='tafa'?'塔法社区初始图，按平台南沿定位。未读取个人存档。':'沿用塔法布局对照禾夏。红色区域需重新选址。')+
   ' 菜园 55 格 · '+m.anchors.bridge.length+' 桥 '+m.anchors.ramp.length+' 坡 · 改动 '+plan.edited()+' 格。';
  $('#buildUndo').disabled=!plan.undoable();
  const peak=Math.max(0,...m.loads.values());
  $('#buildRules').textContent='已知物件单区最高估算 '+peak+' / 10000。参考 16 × 16 分区，按中心归区，仅计桥坡和建筑。花木、摊位、作物和自有家具未计，实际负荷以游戏为准。';
 }
 function init(p){
  plan=p;issue=-1;$('#cutInfo').hidden=p.key!=='bloom';modes.querySelector('[data-kind=survey]').hidden=p.key!=='bloom';
  if(p.key==='bloom')setMode('survey');else setMode('bridge','teak');stats();
  for(const a of all('.landPick a'))a.classList.toggle('on',a.hash==='#plan/'+p.key);
  for(const a of all('.landPick a'))a.onclick=e=>{
   e.preventDefault();const dest=a.hash.slice(6);if(plan.key!==dest)api.swap(dest)
  };
 }
 function status(p){
  if(!plan)return;
  const m=plan.model(),j=m.used.get(id(...p)),hit=m.units[j],editable=!!hit?.type;
  if(kind==='survey'){
   const info=$('#buildResult');
   info.className='buildResult';info.replaceChildren();
   const title=document.createElement('b');
   title.textContent=hit?hit.label:m.roads.has(id(...p))?'预留通道':'整地顺序';
   info.append(title,document.createTextNode(hit?.type?catalog[hit.type][0]+' · '+hit.w+' × '+hit.h+' 格。切换工具后可移位。':'先做广场周边和菜园，再通车站与西岸，最后整理北台地和东池。'));
   current={o:{x:p[0],y:p[1],w:1,h:1},reason:''};
   return;
  }
  const selected=editable&&skip===-1&&kind!=='garden';
  tool=kind==='garden'?'garden':kit.value;
  test=plan.simulate(tool,p,face.selectedIndex,skip);
  const o=test.o,info=$('#buildResult');
  let desc='',tip='';
  if(selected){
   desc=hit.label===catalog[hit.type][0]?hit.label:hit.label+' · '+catalog[hit.type][0];
   tip=hit.kind==='bridge'?'净跨 '+(Math.max(hit.w,hit.h)-2)+' 格，桥宽 '+Math.min(hit.w,hit.h)+' 格':hit.kind==='ramp'?'向'+names[hit.rot]+'上一层':hit.w+' × '+hit.h+' 格，门朝'+names[hit.rot];
   const issue=m.issues.find(a=>a.o===hit);if(issue)tip=issue.reason;
   info.className='buildResult '+(issue?'bad':'');
  }else{
   desc=skip>=0?'移动 '+m.units[skip].label+' · 再点新位置':test.reason?'此处需调整':'可以试放';
   if(test.reason)tip=test.reason;
   else if(kind==='garden')tip='55 格菜地 · 含外围 15 × 13 格全同层';
   else if(kind==='bridge')tip=(o.orient?'南北':'东西')+'向 · 净跨 '+(Math.max(o.w,o.h)-2)+' 格，'+Math.min(o.w,o.h)+' 格宽，两端同高';
   else if(kind==='ramp')tip='向'+names[o.rot]+'上一层 · 占地 '+o.w+' × '+o.h;
   else if(kind==='house')tip=o.w+' × '+o.h+' 格 · 正门朝'+names[o.rot];
   else tip=earth[tool]+' → '+(/^[a-i]$/.test(test.v)?'水面 '+(test.v.charCodeAt(0)-97):'地面 '+test.v)+' 层';
   info.className='buildResult '+(test.reason?'bad':'ok');
  }
  info.replaceChildren();const head=document.createElement('b');head.textContent=desc;info.append(head,document.createTextNode(tip));
  $('#confirmBuild').textContent=kind==='ground'?'确认改造':kind==='garden'?'移动菜园':skip>=0?'确认移放':'确认摆放';
  $('#confirmBuild').disabled=!!test.reason||selected;
  $('#editMove').disabled=!selected&&skip<0;$('#editMove').textContent=skip>=0?'取消':'移动';
  $('#take').disabled=!selected;$('#near').textContent=near.length?'下一个 '+idx+'/'+near.length:'找可放处';
  current=selected?{o:hit,reason:m.issues.some(a=>a.o===hit)}:test;
 }
 function render(visible,building,point,screen,scale,width,height){
  marks.hidden=!visible;
  if(!visible){shown=false;return}
  if(building&&(!shown||current?.key!==point.join(','))){status(point);current.key=point.join(',')}
  shown=building;
  const dpi=Math.min(2,devicePixelRatio||1);
  if(marks.width!==Math.round(width*dpi)||marks.height!==Math.round(height*dpi)){marks.width=Math.round(width*dpi);marks.height=Math.round(height*dpi)}
  const g=marks.getContext('2d');g.setTransform(dpi,0,0,dpi,0,0);g.clearRect(0,0,width,height);
  function shape(o,c){
   const {x,y,w,h}=o,mid=centre(o).map(Math.round),at=screen(mid);
   const one=screen([mid[0]+.1,mid[1]]),two=screen([mid[0],mid[1]+.1]);
   const pts=[[x-.5,y-.5],[x+w-.5,y-.5],[x+w-.5,y+h-.5],[x-.5,y+h-.5]];
   g.beginPath();
   for(const [u,v] of pts){
    const [a,b]=at.map((val,i)=>val+(one[i]-val)*10*(u-mid[0])+(two[i]-val)*10*(v-mid[1]));
    g.lineTo(a,b);
   }
   g.closePath();g.lineWidth=2.2;g.fillStyle=c+'52';g.strokeStyle=c;g.fill();g.stroke();
  }
  const m=plan.model();
  if(building)for(const k of m.changed){const [x,y]=Terrace.xy(k);shape({x,y,w:1,h:1},'#da9823')}
  for(const {o} of m.issues)shape(o,'#d23628');
  if(building&&current){
   const o=current.o;shape(o,current.reason?'#d23628':'#008559');
   if(o.kind==='garden')for(const cell of current.blocked)shape(cell,'#ffffff');
   if(o.kind==='house'){
    const [x,y]=plan.door(o);shape({x,y,w:1,h:1},'#f79b21');
   }
  }
 }
 function update(){status(api.point());api.redraw()}
 function change(msg){
  skip=-1;issue=-1;near=[];idx=0;shown=false;api.changed();stats();update();
  note.textContent=msg+(plan.saved()?'':' 存储不可用，仅本次打开有效。');
 }
 function moveTo(o){
  const p=centre(o).map(Math.floor);
  api.select(p,6);status(p);api.redraw();
 }
 modes.onclick=e=>{if(e.target.dataset.kind){setMode(e.target.dataset.kind);if(kind==='garden'){const f=plan.model().field;api.select([f.x,f.y],4.3)}update()}};
 $('#fieldMove').onclick=e=>{
  const delta=e.target.dataset.shift;if(!delta)return;
  const [dx,dy]=delta.split(',').map(Number),[x,y]=api.point(),f=plan.model().field;
  const pt=dx||dy?[x+dx,y+dy]:[f.x,f.y];
  if(pt[0]<0||pt[0]>=169||pt[1]<0||pt[1]>=140)return;
  api.select(pt,4.3);update();
 };
 kit.onchange=()=>{near=[];idx=0;note.textContent='';update()};
 face.onchange=update;
 $('#nextIssue').onclick=()=>{
  const m=plan.model();issue=(issue+1)%m.issues.length;stats();moveTo(m.issues[issue].o)
 };
 $('#near').onclick=()=>{
  if(!near.length){
   const [u,v]=api.point(),dist=o=>Math.hypot(o.x-u,o.y-v);
   const raw=plan.hints(kit.value,skip).sort((a,b)=>dist(a)-dist(b));
   near=raw.filter((o,i)=>!raw.slice(0,i).some(r=>Math.hypot(o.x-r.x,o.y-r.y)<2&&o.orient===r.orient));
  }
  if(!near.length){note.textContent='未找到满足条件的位置，请换一个宽度。';return}
  const o=near[idx%near.length];idx=idx%near.length+1;
  moveTo(o);note.textContent='第 '+idx+' 个候选 · 仅预览，点确认后才会摆放。'
 };
 $('#editMove').onclick=()=>{
  if(skip>=0){skip=-1;note.textContent='已取消移动';near=[];update();return}
  const j=plan.model().used.get(id(...api.point())),o=plan.model().units[j];if(!o?.type)return;
  setMode(group(o.type),o.type);face.selectedIndex=o.rot||0;skip=j;
  if(o.kind==='house')api.select([o.x,o.y],6);update();
 };
 $('#confirmBuild').onclick=()=>{
  status(api.point());if(test.reason)return;
  plan.apply(tool,test,skip);change(kind==='ground'?'已更新地形和工程量。':'已更新布置。');
 };
 $('#take').onclick=()=>{
  const t=plan.simulate('remove',api.point());if(t.reason)return;
  plan.apply('remove',t);change('已移除，可撤销。');
 };
 $('#buildUndo').onclick=()=>{plan.undo();change('已撤销上一步施工。')};
 $('#restoreBuild').onclick=()=>{plan.apply('reset',{});change('已恢复预设，保留摆设与标记。')};
 const routes=[
  ['42 格 · 回家做饭','从家门向南 12 格到田口，向西 9 格到灶前，再向北 12 格、向东 9 格回家。虚线外的田内作业距离另计。',3,[[110,81],[110,93],[101,93],[101,81],[110,81]],['家门','田口','灶前','回巷','']],
  ['双桥环线 · 花市与南圃','从车站进入，顺坡上西岸，经花市桥穿过花摊。沿育花畦回到低地，从归田板桥折返。',6,[[34,123],[34,116],[52,116],[52,87],[70,87],[70,93],[73,93],[73,117],[52,117],[52,116]],['车站','','','西岸','','花摊','','南圃','','']],
  ['北街 · 山脚串门','从晒谷场经东侧小巷北上，折向西侧山脚小屋。正门前不种大树，给后排房屋留视线。',14,[[89,93],[101,93],[101,62],[78,62],[78,86],[70,86],[70,93],[89,93]],['晒谷场','灶前','','北街','河巷','','花摊','']]
 ];
 function showRoute(i){
  const full=plan.key==='bloom',choices=full?[routes[0],...Bloom.routes,routes[1]]:routes;
  const dialog=$('#walkBook'),[name,text,zone,points,labels]=choices[i],c=$('#pathView'),g=c.getContext('2d');
  if(!dialog.open)dialog.showModal();
  $('#walkHead').textContent=name;$('#walkDesc').textContent=text;
  const tabs=$('#walkTabs');
  if(tabs.children.length!==choices.length){
    tabs.replaceChildren(...(full?['去收菜','北台地','西岸','东池','南街','逛花市']:['去收菜','逛花市','串门']).map(label=>{
     const b=document.createElement('button');b.textContent=label;return b;
    }));
  }
  [...tabs.children].forEach((b,j)=>{b.classList.toggle('on',i===j);b.onclick=()=>showRoute(j)});
  const bounds=()=>{
   const xs=points.map(a=>a[0]),ys=points.map(a=>a[1]),l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),d=Math.max(...ys);
   const ratio=c.height/c.width,w=Math.max(r-l+22,(d-t+18)/ratio);
   return [(r+l+1-w)/2,(t+d+1-w*ratio)/2,w];
  };
  const [x,y,w]=full&&i?bounds():[[92,73,37],[25,79,66],[58,54,75]][i],s=c.width/w;
  g.fillStyle='#82cdd9';g.fillRect(0,0,c.width,c.height);
  for(const layer of api.images().slice(0,6))g.drawImage(layer,-x*s,-y*s,169*s,140*s);
  const pt=([u,v])=>[(u-x+.5)*s,(v-y+.5)*s];
  g.beginPath();for(const p of points)g.lineTo(...pt(p));
  g.strokeStyle='#fffcee';g.lineWidth=15;g.lineJoin='round';g.stroke();
  g.strokeStyle='#ba4126';g.lineWidth=8;g.setLineDash([14,8]);g.stroke();g.setLineDash([]);
  g.textAlign='center';g.textBaseline='middle';g.font='bold 28px sans-serif';
  points.forEach((p,j)=>{if(!labels[j])return;const [u,v]=pt(p);
   g.fillStyle='#193f3a';g.fillRect(u-58,v-64,116,46);g.fillStyle='#fff9e5';g.fillText(labels[j],u,v-40);
   g.beginPath();g.arc(u,v,12,0,7);g.fill();g.strokeStyle='#b64426';g.lineWidth=6;g.stroke()});
  $('#walkCheck').textContent=plan.model().issues.length?'当前底图有待核查位置，请在施工页逐一定位。':'按预设路口量格。移动房屋后请重新核对门前距离。';
  $('#walkGo').onclick=()=>{dialog.close();api.zone(zone)};
 }
 $('#routesNow').onclick=()=>showRoute(0);
 all('[data-view]').forEach(b=>b.onclick=()=>api.zone(+b.dataset.view));
 return {init,render,showRoute,survey:()=>kind==='survey',refresh:()=>{shown=false;near=[];idx=0}};
}
