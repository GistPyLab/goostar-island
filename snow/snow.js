'use strict';
(() => {
 const $ = selector => document.querySelector(selector);
 const selectAll = selector => Array.from(document.querySelectorAll(selector));
 const places=selectAll('[data-which]'), views=selectAll('[data-mode]');
 const notes=[
  {
   style:'山谷汤乡',spot:'西北花池',anchor:'花心',size:'47 × 46 格水面范围',pieces:'寒梅盆景、案几、蒲团与鹤香炉',
   near:['花心茶席 · 清晨','沿红色花砖走进两池之间，梅枝刚好遮住远处的屋檐。把茶席压低，坐下时便能看见热气从水面升起来。'],
   sky:['五瓣雪泉','五座圆池各自独立，红色小径穿过花瓣间的空隙。把开花的树留在外圈，茶庭里只放一盆梅。'],
   map:['从早市走到梅园','出车站向北，经过早市后沿斜路进入梅园。茶庭往东连着松竹小院和钓鱼湖，南边的八块菜地留给日常收成。'],
   grid:['先定五个池心','以图中的白点为池心，分别挖直径 17 格的圆池。先开南侧两池，保留中间两格花径，再向北补齐三池。'],
   gridHint:'青色为水，红色为花径砖路',count:'水面 985 格 · 花径砖路 290 格',measure:'花心 (57, 45)'
  },
  {
   style:'冰晶峡谷',spot:'东北雪花水道',anchor:'南枝',size:'49 × 57 格水面范围',pieces:'萤雪岩原矿组、宝石组与沙发',
   near:['萤石溪口 · 晴午','从南岸贴着水面往里看，左边的大块萤石把视线带到溪心。对岸只留一间暖窗小屋，衬出雪地里的蓝。'],
   sky:['一朵会流动的雪花','六条水道从中心伸出，每条再分出两层短枝。把晶簇放在凹口，杉树退到外围，给枝尖让出一圈雪地。'],
   map:['沿六边形步道绕行','从热贝尔的小屋出发，绕过东北角的雪晶水道，再去西湖边的杉林。南岸留出十五块菜地和一片苹果园。'],
   grid:['先开南北主枝','以白点为中心，竖向两端分别在第 15 行和第 71 行。先做一侧的斜枝，左右镜像后再核对两层分叉。'],
   gridHint:'亮青色为水，深蓝色为外围环道',count:'水面 1,139 格 · 蓝色棋格路 476 格',measure:'雪花中心 (117, 43)'
  },
  {
   style:'玩具小镇',spot:'北部玩偶广场',anchor:'南侧摊位',size:'56 × 44 格熊脸范围',pieces:'毛绒偶憩玩偶台、玩偶筐与旅行车',
   near:['玩偶摊前 · 日落','从摊位之间往前看，篮子里的小熊和地面的大熊刚好同框。把摊位放在下巴两侧，给笑脸留一条完整的视线。'],
   sky:['铺在广场上的小熊','木纹砖铺脸，粉色棋格路填耳朵和腮红。周围用小块花田拼出被面，让广场看起来像一床铺开的玩偶毯。'],
   map:['找一找第二只熊','从北面的玩偶街沿东侧住宅走到湖边，湖岸还藏着一对熊耳。两组菜地在南侧接成果园，西边的小湖适合垂钓。'],
   grid:['先铺眼睛和鼻尖','中轴在第 83 和 84 列之间。用深色路定好表情，再铺口鼻与脸颊。两只眼睛的高光都留在左上角。'],
   gridHint:'仅显示熊脸铺装，留白处不用铺路',count:'6 种路砖共 1,840 格',measure:'熊脸左上角 (56, 12)'
  },
  {
   style:'雪夜港湾',spot:'西侧月牙湖',anchor:'内湾星台',size:'42 × 63 格水面范围',pieces:'灿烂月亮椅、星灯瓶与五角星灯柱',
   near:['月亮椅 · 入夜','把椅子转向湖面的开阔处。先点亮对岸的弧线，再给星台补两盏低灯，让金色倒影一直延伸到脚边。'],
   sky:['弯月怀里的星星','外岸的灯勾出月弧，星台落在内湾陆地上。开口朝向住宅街，从家里走来就能坐到月亮椅上。'],
   map:['沿南岸的灯火回家','从车站旁的夜市顺着灯线走，向西绕进月湾，向东经过友邻中心和果园。东侧留一片安静的钓鱼湖。'],
   grid:['用两个圆挖出月牙','大圆半径 31 格，小圆圆心向右移 15 格，半径 29 格。只挖大圆内、小圆外的部分。星台留在陆地上。'],
   gridHint:'蓝色为水，黄色为星台，白点标圆心',count:'水面 1,079 格 · 星台铺装 251 格',measure:'圆心 (54, 52) 和 (69, 52)'
  },
  {
   spot:'南岸候船亭',size:'全岛 144 × 128 格',pieces:'蓝木隔板、两只空花箱和远处的红树',
   near:['等鲸眨眼 · 候船亭','对着湖心向右横移。树冠先从左花箱里长出来，经过中间时藏在隔板后面，最后落进右花箱。先在游戏里试拍，按树冠调整隔板高度。'],
   sky:['独树洲是鲸鱼的眼睛','湖岸从西侧的圆头收向东侧的双尾。北岸的两股溪水像鲸的呼吸，独树洲只留一棵红树。'],
   map:['从双瀑天门沿岸入岛','从 A 走到候船亭，向东经过早市和友邻中心。南面留给菜地和果园，沿东岸绕过船湾和静湾，通往山上的十户人家。'],
   grid:['先用三条视线定鲸眼','从 A 向东 14 格、向北 25 格定中机位。向北 8 格放隔板，再向北 24 格种树。两侧机位距中心各 4 格，花箱距隔板各 3 格。'],
   gridHint:'每 5 格一条粗线，数字相对 A',count:'双瀑入口 · 鲸湖 · 十户山居',measure:'北向朝上'
  }
 ];
 const tips=[
  ['从南侧两池之间向北拍，让花径对准茶席','花池外围留一圈空地，方便绕行','车站 → 早市 → 梅园 → 松竹小院'],
  ['从南岸朝北，镜头贴近水面','每个枝尖先放一组矿石，留出水道轮廓','萤石小屋 → 环道 → 西湖杉林'],
  ['站在玩偶摊之间，略微俯拍地面','两侧花田留出空隙，避免挡住熊耳','玩偶街 → 东街小屋 → 熊耳湖'],
  ['从内湾向西，月亮椅和对岸灯影同框','先点亮两个月尖，再补上内外弧灯线','车站 → 南岸夜市 → 星台 → 住宅街'],
  ['从左机位向右平移，平视试拍','湖心留一棵红树，树后保持开阔','双瀑天门 → 候船亭 → 早市 → 友邻中心']
 ];
 const viewer=$('#winter'), space=$('#space'), paper=$('#canvas');
 const select=(els,predicate)=>Math.max(0,els.findIndex(predicate));
 const clamp=(val,a,b)=>Math.max(a,Math.min(val,b));
 let current=0, mode=0,zoom=1, dx=0, dy=0, fitW,fitH;
 const refs=['near','sky','map','grid'];
 function imageFor(n,view){
  const code=places[n].dataset.which;
  const whale=code==='whale';
  if(whale&&view===3)return WhalePlan.preview();
  const src=whale?'assets/whale/'+['near','sky','plan'][view]+'.webp':['snow/art/'+code+'.webp','snow/art/sky.webp','snow/plans/'+code+'.webp','snow/plans/'+code+'.svg'][view];
  const img=new Image();
  img.className=view===1?(whale?'whaleSky':'quadrant'):refs[view];
  if(!whale&&view===1){img.style.setProperty('--xx',n%2);img.style.setProperty('--yy',Math.floor(n/2))}
  img.alt=places[n].textContent+' · '+views[view].textContent+' · '+notes[n][refs[view]][0];
  img.draggable=false;
  img.src=src;
  return img;
 }
 function show(n,m){
  current=(n+places.length)%places.length; mode=(m+views.length)%views.length;
  const item=notes[current], code=places[current].dataset.which, title=places[current].textContent;
  const whale=code==='whale';
  const key=refs[mode], [heading,description]=item[key];
  places.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
  views.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)));
  $('#subject').textContent=heading;
  $('#words').textContent=description;
  $('#detail').textContent=[item.spot+' · '+item.pieces,item.size+' · '+item.count,whale?'双瀑天门改造 · 144 × 128 格 · 北向朝上':'禾夏 · 169 × 140 格 · 北向朝上',item.measure+' · '+item.gridHint][mode];
  $('#get').href=whale?'assets/whale/plan.webp':'snow/plans/'+code+'.json';
  $('#get').download=whale?'等鲸眨眼-全岛布局与机位.webp':'沐雪季-'+title+'.json';
  $('#get span').textContent=whale?'布局与机位图':'JSON 图纸';
  $('#openPlan').href='#plan/'+code+(whale?['/2','','','/2/start'][mode]:mode===2?'':'/1');
  $('#bigTitle').textContent=title;
  if(!viewer.open)viewer.showModal();
  present();
 }
 const browse=show;
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-winter]');
  if(b)show(select(places,p=>p.dataset.which===b.dataset.winter),0);
 });
 $('#openPlan').onclick=()=>viewer.close();
 places.forEach((b,i)=>b.onclick=()=>browse(i,mode));
 views.forEach((b,i)=>b.onclick=()=>browse(current,i));
 function transform(){
  const limitX=Math.max(0,(fitW*zoom-space.clientWidth)/2), limitY=Math.max(0,(fitH*zoom-space.clientHeight)/2);
  dx=clamp(dx,-limitX,limitX);dy=clamp(dy,-limitY,limitY);
  paper.style.transform='translate(-50%,-50%) translate('+dx+'px,'+dy+'px) scale('+zoom+')';
  paper.style.cursor=zoom>1?'grab':'zoom-in';
  $('#scale').textContent=Math.round(100*zoom)+'%';
  $('#more').disabled=zoom>=6;
  $('#less').disabled=zoom<=1;
 }
 function resize(){
  if(!viewer.open)return;
  const ratio=places[current].dataset.which==='whale'?[1.5,1.5,2880/2172,WhalePlan.width/WhalePlan.height][mode]:mode<2?1.5:mode===2?169/140:[70.5/65.5,70.5/75.5,65.5/55.5,65.5/80.5][current];
  fitW=Math.min(space.clientWidth,space.clientHeight*ratio);fitH=fitW/ratio;
  paper.style.width=fitW+'px';paper.style.height=fitH+'px';
  transform();
 }
 function zoomTo(z,x=0,y=0){
  z=clamp(z,1,6);
  dx=x+(dx-x)*z/zoom; dy=y+(dy-y)*z/zoom;
  zoom=z;transform();
 }
 function present(){
  paper.replaceChildren(imageFor(current,mode));
  dx=dy=0;zoom=1;resize();
 }
 $('#wPrev').onclick=()=>browse(current,mode-1);
 $('#wNext').onclick=()=>browse(current,mode+1);
 $('#more').onclick=()=>zoomTo(zoom*1.5);
 $('#less').onclick=()=>zoomTo(zoom/1.5);
 $('#scale').onclick=()=>zoomTo(1);
 const contacts=new Map();
 let dragged=false, pinch=0, start;
 const loc=e=>{const r=space.getBoundingClientRect();return [e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2]};
 function pair(){const [a,b]=Array.from(contacts.values());return Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))}
 space.onpointerdown=e=>{
  if(e.button!==0 || contacts.size>=2)return;
  space.setPointerCapture(e.pointerId);
  const p=loc(e);contacts.set(e.pointerId,p);
  if(contacts.size===1){start=p;dragged=false}
  else {dragged=true;pinch=pair()}
 };
 space.onpointermove=e=>{
  if(!contacts.has(e.pointerId))return;
  const prev=contacts.get(e.pointerId),p=loc(e);contacts.set(e.pointerId,p);
  if(contacts.size===2){
   const [a,b]=Array.from(contacts.values()),d=pair();
   zoomTo(zoom*d/pinch,(a[0]+b[0])/2,(a[1]+b[1])/2);pinch=d;
  }else{
   if(Math.hypot(p[0]-start[0],p[1]-start[1])>6)dragged=true;
   if(dragged&&zoom>1){dx+=p[0]-prev[0];dy+=p[1]-prev[1];transform()}
  }
 };
 space.onpointerup=e=>{
  if(!contacts.has(e.pointerId))return;
  contacts.delete(e.pointerId);
  if(contacts.size||pinch){if(!contacts.size)pinch=0;return}
  const [x,y]=loc(e);
  if(!dragged)zoomTo(zoom===1?2.25:1,x,y);
  else if(zoom===1 && Math.abs(x-start[0])>55 && Math.abs(x-start[0])>Math.abs(y-start[1]))browse(current,mode+(x<start[0]?1:-1));
 };
 space.onpointercancel=()=>{contacts.clear();pinch=0};
 viewer.onclose=()=>{contacts.clear();pinch=0;paper.replaceChildren()};
 space.addEventListener('wheel',e=>{e.preventDefault();zoomTo(zoom*Math.exp(-e.deltaY*.0025),...loc(e))},{passive:false});
 addEventListener('resize',resize);

 viewer.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
  if(viewer.open){
   if(e.key==='+'||e.key==='=')zoomTo(zoom*1.5);
   if(e.key==='-')zoomTo(zoom/1.5);
   if(e.key==='0')zoomTo(1);
  }
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  const step=e.key==='ArrowLeft'?-1:1;
  e.preventDefault();
  if(places.includes(e.target)){
   browse(current+step,mode);places[current].focus();
  }else{
   browse(current,mode+step);if(views.includes(e.target))views[mode].focus();
  }
 });
})();
