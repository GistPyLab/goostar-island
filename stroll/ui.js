'use strict';
// One set of scene IDs joins the gallery, map markers, locator and shared street camera.
function createStrollPanel(api){
 let scenes=Stroll.scenes;
 const {chapters,stories,art,num,label,chapter,leg,catalog,object,get,zone}=Stroll;
 const $=q=>document.querySelector(q),panel=$('#strollPanel'),pins=$('#strollPins'),line=pins.querySelector('svg');
 const book=$('#strollBook'),details=$('#stDetails'),photos=$('#stPhotos'),group=$('#stGroup'),search=$('#stSearch');
 const fmt=n=>n.toLocaleString('zh-CN'),wrap=n=>scenes[(n+36)%36];
 let shot,plan,showPins=true,onlyStar=false,star=new Set(),audio,route=false,mark;
 const cache=new WeakMap();
 try{star=new Set(JSON.parse(localStorage.getItem('goostar.stroll.favorite')||'[]'))}catch{}
 const viewOptions=()=>chapters.map(([name],g)=>'<optgroup label="'+name+'">'+scenes.slice(6*g,6*g+6).map(s=>'<option value="'+s.i+'">'+label(s)+'</option>').join('')+'</optgroup>').join('');
 const opts=viewOptions();
 $('#stEyePick').innerHTML=opts;
 $('#stEyePick').onchange=e=>api.go(scenes[+e.target.value],true);
 $('#stToMap').onclick=()=>api.exit();
 for(const b of document.querySelectorAll('[data-scene-step]'))b.onclick=()=>api.go(wrap(shot.i+Number(b.dataset.sceneStep)),true);
 group.add(new Option('全部街区',''));
 chapters.forEach(([name],i)=>group.add(new Option(name,i)));
 const marks=scenes.map(s=>{
   const b=document.createElement('button');
   b.type='button';b.dataset.spot=s.i;b.textContent=num(s.i);b.title=label(s);b.setAttribute('aria-label','定位 '+label(s));b.style.setProperty('--spot',chapter(s)[4]);
   b.onclick=()=>api.go(scenes[s.i]);pins.append(b);return b;
 });
 const dot=document.createElement('span');dot.textContent='A';pins.append(dot);
 const selected=document.createElement('span');selected.textContent='P';pins.append(selected);
 function coord(b,x,y){b.style.left=x+'px';b.style.top=y+'px'}
 function render({forward,cw,ch,zoom,show}){
  pins.hidden=!plan||!show||!showPins;
  if(pins.hidden)return;
  const compact=cw<640||ch<440,r=compact?11:15,boxes=[],overview=zoom<2.25;
  let svg='';
  const visible=(x,y)=>x>=r&&x<=cw-r&&y>=r&&y<=ch-r;
  function path(points,color,weight=3,dash=''){
    if(points.some(t=>!t.every(Number.isFinite)))return;
    svg+='<polyline points="'+points.map(a=>a.slice(0,2).join(',')).join(' ')+'" stroke="'+color+'" stroke-width="'+weight+'" stroke-dasharray="'+dash+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  dot.hidden=selected.hidden=true;
  if(shot&&!overview){
    const [x,y]=forward(shot.p), [u,v]=forward(shot.a);
    if(visible(x,y)){selected.hidden=false;coord(selected,x,y);boxes.push([x,y])}
    if(visible(u,v)){
      dot.hidden=false;coord(dot,u,v);boxes.push([u,v])
    }
    const run=shot.toCam.map(p=>forward(p));
    path(run,'#fff9e7',5);path(run,'#2b6698',3,'6 5');
    const gaze=forward(shot.b);
    path([[x,y],gaze],'#316b97',2,'2 6');
  }
  if(route&&shot){const run=shot.path.map(p=>forward(p));path(run,'white',6);path(run,'#c04531',3.5)}
  if(overview)for(const s of scenes)path(s.path.map(p=>forward(p)),chapter(s)[4],2.4,'3 4');
  for(let i=0;i<36;i++){
   const b=marks[i],s=scenes[i],[x,y]=forward(s.p);b.hidden=true;
   if(!overview&&shot===s||!Number.isFinite(x+y)||x<0||y<0||x>cw||y>ch)continue;
   if(!overview&&shot&&Math.hypot(s.p[0]-shot.p[0],s.p[1]-shot.p[1])<6)continue;
   const size=2*r+2;
   let pos;
   for(let j=0;j<=45;j++){
    const h=j*2.4,dx=j?Math.sqrt(j)*r*.75:0,a=Math.round(x+Math.cos(h)*dx),d=Math.round(y+Math.sin(h)*dx);
    if(a>=r&&a<cw-r&&d>50+r&&d<ch-10-r&&boxes.every(([l,t])=>Math.hypot(a-l,d-t)>=size)){pos=[a,d];break}
   }
   if(!pos)continue;
   if(Math.hypot(pos[0]-x,pos[1]-y)>3)path([[x,y],pos],'#264b47',1.4);
   boxes.push(pos);b.hidden=false;coord(b,...pos)
  }
  if(shot?.plot&&!overview&&!api.spatial()){
    const [X,Y,w,h]=shot.plot,a=X-.5,b=Y-.5;
    const edge=[[0,0],[w,0],[w,h],[0,h],[0,0]].map(([i,j])=>forward([a+i,b+j]));
    path(edge,'#fffced',4);path(edge,chapter(shot)[4],2.3,'7 5');
  }else if(shot&&!overview&&!api.spatial()&&api.visible()){
    // Outline only furniture from this courtyard, even when neighbours share a palette.
    for(const o of plan.model().units)if(o.kind==='vignette'&&o.shot===shot.i){
     const a=o.x-.5,b=o.y-.5;
     path([[0,0],[o.w,0],[o.w,o.h],[0,o.h],[0,0]].map(([i,j])=>forward([a+i,b+j])),'#f2b047',1.6);
    }
  }
  if(mark&&shot){
    const o=object(shot,mark-1),a=o.x-.5,b=o.y-.5;
    path([[0,0],[o.w,0],[o.w,o.h],[0,o.h],[0,0]].map(([i,j])=>forward([a+i,b+j,api.level(o)])),'#f46534',3);
  }
  line.innerHTML=svg;
 }
 function heart(s){return '<button class="st-fav" data-star="'+s.i+'" aria-label="收藏 '+s.title+'" aria-pressed="'+star.has(s.i)+'">'+(star.has(s.i)?'♥':'♡')+'</button>'}
 const photo=s=>'<img loading="lazy" src="'+art(s)+'" alt="'+s.title+' · 概念图" width="504" height="504">';
 const button=(s,eye=false,text='定位')=>'<button class="'+(eye?'st-main':'')+'" data-goto="'+s.i+'" '+(eye?'data-eye':'')+'>'+text+'</button>';
 const whole=(s,text='全院 3D')=>s.plot?'<button data-goto="'+s.i+'" data-yard>'+text+'</button>':'';
 const size=s=>s.plot?s.plot[2]+' × '+s.plot[3]+' 格':'';
 // Six sheets exported from the same clean 89-cell plan. Edits are visible
 // in the live 3D renderer, never baked into these shared album thumbnails.
 const thumbnail=s=>!s.plot?photo(s):'<span role="img" class="st-plot" aria-label="'+label(s)+' 预设全院" style="background-image:url(stroll/plots/'+(1+Math.floor(s.i/6))+'.webp);background-position:'+s.i%3*50+'% '+(s.i%6<3?0:100)+'%"></span>';
 function gallery(){
  photos.classList.toggle('st-yards',plan.gardens);
  $('#strollTitle').textContent=plan.gardens?'沐雪季 36 景 · 预设全院图':'花市后街 · 沐雪季 36 景';
  const key=search.value.replace(/\s/g,'');
  $('#stStar').textContent='♥ '+star.size;$('#stStar').setAttribute('aria-pressed',onlyStar);
  photos.innerHTML=chapters.map(([name,_,time,text,color],g)=>{
   if(group.value!==''&&+group.value!==g)return '';
   const list=scenes.slice(g*6,g*6+6).filter(s=>(!onlyStar||star.has(s.i))&&[label(s),s.anchor,s.story,s.rooms||'',...s.props.map(o=>o[0])].join('').replace(/\s/g,'').includes(key));
   if(!list.length)return '';
   return '<section style="--spot:'+color+'"><h3>'+time+'　'+name+'</h3><p>'+text+'</p><div class="st-grid">'+list.map(s=>
    '<article><button class="st-image" title="查看概念图与布置说明" data-large="'+s.i+'">'+thumbnail(s)+'<strong>'+label(s)+(s.plot?'<small>'+size(s)+'</small>':'')+'</strong></button>'+heart(s)+
    '<div>'+button(s)+whole(s,'全院 3D')+button(s,true,s.plot?'平视':'3D 平视')+'</div></article>').join('')+'</div></section>'
  }).join('')||'<p class="st-empty">没有匹配的庭院。<button data-clear>查看全部 36 景</button></p>';
 }
 function browse(){
   if(!plan)return;
   gallery();if(!book.open)book.showModal()
 }
 book.addEventListener('close',()=>{
   if(!book.open&&/^#plan\/stroll(?:77)?\/album$/.test(location.hash))history.replaceState(null,'',location.hash.slice(0,-6));
 });
 function close(){details.close();book.close()}
 group.onchange=search.oninput=()=>{gallery();photos.scrollTop=0};
 $('#stStar').onclick=()=>{onlyStar=!onlyStar;gallery()};
 function large(s){
   $('#stFullTitle').textContent=label(s)+' · 概念图';
   $('#stDetailBody').innerHTML=photo(s)+'<div><b>'+s.anchor+(s.plot?' · '+size(s):'')+'</b><p>'+s.story+'</p><p>'+s.lens+'</p><p class="st-mute">AI 概念图供配色和取景参考。实际预览使用布置图中的地形和简化模型。</p><div class="st-actions">'+button(s,false,'地图定位')+whole(s)+button(s,true,'3D 平视')+'</div></div>';
   if(!details.open)details.showModal();
 }
 function display(planNow,i){
  plan=planNow?.stroll?planNow:null;panel.hidden=!plan;scenes=plan?.gardens?Stroll.yards:Stroll.scenes;shot=plan?get(i,plan):null;route=false;mark=0;
  $('#planner').classList.toggle('stroll',!!plan);
  if(!plan){panel.replaceChildren();pins.hidden=true;return}
  const s=shot||scenes[0],m=plan.model();
  const has=j=>m.units.some(o=>o.kind==='vignette'&&o.shot===s.i&&o.slot===j);
  const all=s.props.map((_,j)=>object(s,j)),picked=all.filter((_,j)=>has(j));
  const extra=picked.reduce((v,o)=>v+o.load,0);
  const [seq,title,story]=stories.find(t=>t[0].includes(s.i+1));
  const max=Math.max(...m.loads.values());
  const ref=shot?chapter(s)[0]+' · '+s.anchor:'塔法 · '+(plan.lite?77:89)+' 格田园';
  const galleryBar='<div class="st-head"><button id="stBrowse">36 景相册 ›</button><button id="stPinsToggle" aria-pressed="'+showPins+'">'+(showPins?'隐藏':'显示')+'机位</button><button id="stAll">全岛</button></div>';
  const compare='#plan/'+(plan.gardens?'pocket':'stroll')+(plan.lite?'77':'')+(shot?'/s'+num(s.i):'')+(api.spatial()?'/3d':'');
  const stat=shot&&s.plot?size(s)+' · '+s.plot[2]*s.plot[3]+' 格院界':plan.gardens?'大庭院 · '+(plan.lite?77:89)+' 格农田':'原紧凑版';
  const switcher='<div class="st-scope"><span>'+stat+'</span><a href="'+compare+'">'+(plan.gardens?'看原紧凑版':'看大庭院')+' ⇄</a></div>';
  const corners=s.plot&&shot?'<div class="st-corners">'+[0,1].map((j)=>'<button data-corner="'+j+'">'+(j?'② ':'① ')+s.rooms.split('·')[j*2]+'</button>').join('')+'</div>':'';
  panel.innerHTML=galleryBar+
   '<div class="st-nav"><button id="stPrev" aria-label="上一景">‹</button><select id="stPick" aria-label="选择小场景"><option value="">选择小场景 · 全岛 36 景</option>'+opts+'</select><button id="stNext" aria-label="下一景">›</button></div>'+
   switcher+(shot?'<div class="st-current"><button class="st-cover" data-large="'+s.i+'">'+photo(s)+'<span>概念图</span></button><div><strong>'+ref+'</strong><p>'+s.story+'</p></div>'+heart(s)+'</div>':
    '<div class="st-first"><h3>从第一束花，走到海边散场</h3><p>'+(plan.gardens?'点景号看院界，进全院 3D 看布局。试试 23 号云朵邮局的茶庭、秋千和写信角。':'点地图上的景号，或从相册选一处小景。')+'</p><div>'+[0,8,14,22,29,35].map(j=>button(scenes[j],false,photo(scenes[j])+'<span>'+num(j)+'</span>')).join('')+'</div></div>')+
   '<div class="st-actions">'+button(s,false,shot?(s.plot?'定位全院':'定位 P 点'):'从车站出发')+whole(shot?s:scenes[22],shot?'全院 3D':'邮局全院')+button(s,true,shot?'3D 平视':'第一景平视')+'</div>'+corners+
   (shot?'<p class="st-guide"><b>从 '+s.anchor+' 出发</b><br>'+leg(s.toCam)+' 到 P 点。'+s.lens+'</p>'+
   (!s.plot&&(s.i===13||s.i===23)?'<p class="st-guide">'+(s.i===13?'先把两座花架脚下各垫高一层，接平右侧小路。':'先把流水台和旁边盆栽脚下各垫高一层，接平南侧苔石。')+'</p>':'')+
   '<div class="st-actions"><button id="stStart">找起点</button><button id="stPath">到下一景 · '+s.dist+' 格</button></div>'+
   '<p id="stPathNote" hidden>'+leg(s.path)+'。到 '+label(wrap(s.i+1))+'。'+(s.alt?'跳过下一景可走 '+leg(s.alt)+'。':'')+'</p>'+
   (s.i===22?'<div class="st-actions"><button data-play="1">♫ 回家</button><button data-play="-1">♫ 出门</button><small>合成试听</small></div>':'')+
   '<details id="stList" open><summary>新增摆件 '+picked.length+' / '+all.length+'　·　+'+fmt(extra)+'</summary><p class="st-mute">点名称定位，取消勾选收起。预留占地按整格算。</p>'+
   all.map((o,j)=>'<div class="st-item"><input type="checkbox" aria-label="摆放'+o.label+'" data-slot="'+j+'" '+(has(j)?'checked':'')+'><button data-find="'+j+'"><b>'+(j+1)+'</b>'+o.label+'</button><span>'+o.w+'×'+o.h+'　'+o.load+'</span></div>').join('')+
   '<p class="st-error" role="status"></p><p>'+s.decor+'</p></details>'+
   '<details><summary>连拍 · '+title+'</summary><p>'+story+'</p><div class="st-pair">'+seq.filter(t=>t!==s.i+1).map(n=>button(scenes[n-1],false,label(scenes[n-1]))).join('')+'</div></details>':'')+
   '<details id="stBudget"><summary>分区负荷 · 当前最高 '+fmt(max)+'</summary><p>按 16 × 16 格滑动分区，家具跨区时各记整件。包含本版本编辑及手动补计，实际以游戏内橙线为准。</p><div id="stPeak"></div></details>'+
   '<p class="st-mute">概念图用于配色，3D 为规划模型。'+(plan.gardens?'院界面积包含房屋、道路和原有地形。两版各自保存，切换不会覆盖。图案铺地可用现有路面近似。':'预设腾出 33 格花带和 1 张餐凳，收起摆件后原地留空。14、24 景垫高各 2 格，另调整 4 棵树和 1 盏灯的位置。')+'<a href="https://wiki.biligame.com/xbgd/家具筛选" target="_blank" rel="noopener">家具图鉴 ↗</a></p>';
  $('#stPick').value=shot?String(s.i):'';
  $('#stBudget').ontoggle=()=>{if($('#stBudget')?.open)scan()};
  if(shot){$('#pierOpen span').textContent=num(shot.i)+' 景';$('#pierOpen').title=$('#pierOpen').ariaLabel=label(s)+' · 3D 平视'}
  else{$('#pierOpen span').textContent='36 景';$('#pierOpen').title=$('#pierOpen').ariaLabel='36 景 · 3D 平视'}
 }
 function scan(){
  const p=plan,m=p.model(),el=$('#stPeak'),current=shot;
  if(cache.has(m)){done(cache.get(m));return}
  const r={global:0,local:Array(36).fill(0)};
  const zones=scenes.map(s=>{
    if(!s.plot)return s.props.map((_,j)=>object(s,j));
    const [x,y,w,h]=s.plot;return [{x,y,w,h}];
  });
  let n=0;
  function done(r){
   el.innerHTML='256 种区界最高 <b>'+fmt(r.global)+' / 10,000</b>'+(current?'<br>本景附近最高 <b>'+fmt(r.local[current.i])+'</b>':'')+
    '<br>余量最少 '+fmt(10000-r.global)+' 点。区界偏移后请复核手动补计。';
   el.classList.toggle('st-error',r.global>10000)
  }
  function tick(){
   if(!el.isConnected||p.model()!==m||!$('#stBudget').open)return;
   const at=performance.now();
   do{
    const {rows}=p.audit((n%16)-8,(n>>4)-8);
    for(const v of rows.values()){
     r.global=Math.max(r.global,v.total);
     for(let i=0;i<36;i++)if(v.total>r.local[i]&&zones[i].some(o=>v.x<o.x+o.w&&v.y<o.y+o.h&&v.x+v.w>o.x&&v.y+v.h>o.y))r.local[i]=v.total;
    }
    n++;
   }while(n<256&&performance.now()-at<13);
   if(n<256){el.textContent='已检查 '+n+' / 256';requestAnimationFrame(tick)}
   else{cache.set(m,r);done(r)}
  }
  tick()
 }
 function play(reverse){
  try{
   audio=audio||new AudioContext();audio.resume();
   (reverse?[784,659.25,523.25]:[523.25,659.25,784]).forEach((f,i)=>{
    const k=reverse?5-i:3+i;
    if(!plan.model().units.some(o=>o.shot===22&&o.slot===k))return;
    const tone=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+.41*i;
    tone.frequency.value=f;tone.connect(gain);gain.connect(audio.destination);
    gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(.1,t+.026);gain.gain.exponentialRampToValueAtTime(.001,t+.64);
    tone.start(t);tone.stop(t+.67);
   })
  }catch{$('.st-error').textContent='当前浏览器无法试听'}
 }
 function action(e){
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if(d.goto!=null){close();showPins=true;api.go(scenes[+d.goto],d.yard!=null?'yard':d.eye!=null);return}
  if(d.corner!=null&&shot?.plot){
   mark=0;showPins=true;sync();api.focus(shot.stops[+d.corner]);return;
  }
  if(d.large!=null){large(scenes[+d.large]);return}
  if(d.star!=null){
   const i=+d.star;star.has(i)?star.delete(i):star.add(i);
   try{localStorage.setItem('goostar.stroll.favorite',JSON.stringify([...star]))}catch{}
   if(book.open)gallery();
   if(shot?.i===i)panel.querySelector('.st-fav').outerHTML=heart(shot);
   return;
  }
  if(d.find!=null){
   const o=object(shot,+d.find);mark=+d.find+1;showPins=true;sync();
   api.focus([o.x,o.y]);return;
  }
  if(d.play!=null){play(+d.play<0);return}
  if(d.clear!=null){onlyStar=false;search.value=group.value='';gallery();return}
  switch(b.id){
   case 'stBrowse':browse();break;
   case 'stAll':showPins=true;api.all();break;
   case 'stPrev':api.go(wrap(shot?shot.i-1:35));break;
   case 'stNext':api.go(wrap(shot?shot.i+1:0));break;
   case 'stStart':api.start();break;
   case 'stPinsToggle':showPins=!showPins;sync();api.draw();break;
   case 'stPath':
    route=!route;$('#stPathNote').hidden=!route;
    showPins=true;sync();if(route)api.frame(shot.path);else api.go(shot);break;
  }
 }
 function sync(){const b=$('#stPinsToggle');b.textContent=showPins?'隐藏机位':'显示机位';b.setAttribute('aria-pressed',String(showPins))}
 for(const el of [panel,photos,$('#stDetailBody')])el.addEventListener('click',action);
 panel.onchange=e=>{
  const b=e.target;
  if(b.id==='stPick'){showPins=true;if(b.value==='')api.all();else api.go(scenes[+b.value])}
  if(b.dataset.slot!=null){
   let msg=plan.setPiece(shot,+b.dataset.slot,b.checked);
   if(msg){b.checked=!b.checked;panel.querySelector('.st-error').textContent=msg;return}
   const top=$('.panes').scrollTop;api.changed();$('.panes').scrollTop=top;
  }
 };
 return {display,render,browse,get pinsVisible(){return showPins},get shot(){return shot},audit(){const d=$('#stBudget');d.open=true;d.scrollIntoView({block:'nearest'})}};
}

