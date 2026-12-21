'use strict';
(() => {
 const {species,flowers,recipes,targets,sheets,grades,beds,trace,match}=window.FlowerAtlas;
 const $=id=>document.getElementById(id);
 const svg=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
 function art(f){
  const i=f.icon;
  return '<i class="fg-bud" style="background-position:'+((i%10)*100/9)+'% '+(Math.floor(i/10)*100/8)+'%" aria-hidden="true"></i>';
 }
 const badge=f=>'<span class="fg-rank rank'+f.grade+'">'+grades[f.grade]+'</span>';
 const summary=$('fgTotal'),list=$('fgList'),query=$('fgQuery'),family=$('fgSpecies'),quality=$('fgGrade'),missing=$('fgMissing');
 const detail=$('fgDetail'),article=$('fgArticle'),album=$('fgAlbum'),pages=$('fgSheet');
 const storeKey='goostar.flowers.v1';
 let initialized=false,level=0,onlyMissing=false,collection=new Set(),bedIndex=0,step=0,routeIndex=0,selected=null,steps=[];
 const iconOf=name=>flowers.find(f=>f.name===name);
 document.querySelector('.fg-bunch').innerHTML=['寒霜冰凌花','炽霞帝王花','紫霞月季'].map(name=>art(iconOf(name))).join('');
 function warn(){
  $('fgNotice').hidden=false;
  $('fgNotice').textContent='当前浏览器无法保存收集记录，本次勾选只在页面打开期间有效。';
 }
 function read(){
  try{
   const names=JSON.parse(localStorage.getItem(storeKey)||'[]');
   collection=new Set(targets.filter(f=>Array.isArray(names)&&names.includes(f.name)));
  }catch{warn()}
 }
 function toggle(f){
  if(collection.has(f))collection.delete(f);else collection.add(f);
  try{localStorage.setItem(storeKey,JSON.stringify([...collection].map(x=>x.name)))}catch{warn()}
  render();
  if(detail.open)refreshMark();
 }
 function press(el,on){el.setAttribute('aria-pressed',on?'true':'false')}
 function mark(f){
  const yes=collection.has(f);
  return '<button class="fg-tick" data-collect="'+f.icon+'" aria-label="标记已收集'+f.name+'" aria-pressed="'+yes+'" title="'+(yes?'取消收集':'标记已收集')+'">'+svg('fg-check')+'</button>';
 }
 function formula(way){
  const token=(f,result=false)=>'<span class="fg-part'+(result?' fg-child':'')+'">'+art(f)+'<span>'+f.color+'</span></span>';
  return '<span class="fg-formula">'+token(way.left)+'<span class="fg-cross">×</span>'+token(way.right)+svg('fg-arrow')+token(way.out,true)+'</span>';
 }
 function card(f){
  const main=f.ways[0],done=collection.has(f),extra=f.ways.length>1;
  return '<article class="fg-card rank'+f.grade+(done?' fg-done':'')+'">'+
   '<button class="fg-recipe" data-recipe="'+f.icon+'" aria-haspopup="dialog" aria-label="查看'+f.name+'的培育步骤和摆法">'+
   '<span class="fg-name">'+badge(f)+'<b>'+f.name+'</b></span>'+
   formula(main)+'<span class="fg-foot"><span class="'+(extra?'fg-dual':'')+'">'+(extra?'自交或杂交 · 2 种配法':(main.self?'同色自交':'异色杂交'))+'</span>'+
   '<b>步骤与摆法'+svg('chev')+'</b></span></button>'+mark(f)+'</article>';
 }
 function render(){
  const q=query.value.trim(),n=collection.size,items=targets.filter(f=>
   (!family.value||f.group.name===family.value)&&(!level||f.grade===level)&&(!onlyMissing||!collection.has(f))&&match(f,q));
  for(const btn of list.children)press(btn,btn.dataset.species===family.value);
  for(const btn of quality.children)press(btn,+btn.dataset.grade===level);
  press(missing,onlyMissing);
  $('fgProgress').max=targets.length;$('fgProgress').value=n;
  $('fgCount').textContent=n+' / '+targets.length;
  $('fgCompact').textContent='已收集 '+n+' / '+targets.length;
  const filtered=!!(q||level||onlyMissing||family.value);
  $('fgReset').hidden=!filtered;
  const groups=species.filter(g=>items.some(f=>f.group===g));
  const count=items.reduce((sum,f)=>sum+f.ways.length,0);
  summary.textContent=filtered?items.length+' 个花色 · '+count+' 条配方':species.length+' 种花 · '+targets.length+' 个新花色 · '+recipes.length+' 条配方';
  $('fgResults').innerHTML=groups.map(g=>{
   const cards=items.filter(f=>f.group===g).map(card);
   return '<section class="fg-group"><div class="fg-title"><h2>'+g.name+'</h2><span>'+svg('pin')+g.origin+'</span></div>'+
    '<div class="fg-grid">'+cards.join('')+'</div></section>';
  }).join('')||'<div class="fg-empty">'+svg('fg-plant')+'<h2>'+(onlyMissing&&n===targets.length?'48 个花色都收集齐了':'没有符合条件的花色')+'</h2><button data-clear>查看全部配方</button></div>';
 }
 function seeFilters(){
  const pos=document.querySelector('.fg-filter').getBoundingClientRect().top;
  if(pos<0)window.scrollBy(0,pos-14);
 }
 function clear(){
  family.value='';level=0;query.value='';onlyMissing=false;render();seeFilters();
 }
 function init(){
  read();
  const options=[{name:'',label:'全部花种',targets},...species];
  for(const g of options)family.add(new Option(g.label||g.name,g.name));
  list.innerHTML=options.map(g=>'<button data-species="'+g.name+'">'+
   (g.name?art(g.targets[0]):svg('grid'))+(g.label||g.name)+'<small>'+g.targets.length+'</small></button>').join('');
  quality.innerHTML=['全部品质',...grades.slice(1)].map((name,i)=>'<button class="rank'+i+'" data-grade="'+i+'">'+name+'</button>').join('');
  list.onclick=e=>{
   const b=e.target.closest('[data-species]');if(!b)return;
   family.value=b.dataset.species;render();seeFilters();
  };
  quality.onclick=e=>{
   const b=e.target.closest('[data-grade]');if(!b)return;
   level=+b.dataset.grade;render();seeFilters();
  };
  family.onchange=()=>{render();seeFilters()};
  missing.onclick=()=>{onlyMissing=!onlyMissing;render();seeFilters()};
  query.oninput=render;
  $('fgReset').onclick=clear;
  $('fgResults').onclick=e=>{
   const button=e.target.closest('button');if(!button)return;
   if(button.hasAttribute('data-clear'))return clear();
   if(button.dataset.recipe)openDetail(flowers[+button.dataset.recipe]);
   if(button.dataset.collect){
    const i=button.dataset.collect;
    toggle(flowers[+i]);
    const again=document.querySelector('[data-collect="'+i+'"]');
    (again||missing).focus({preventScroll:true});
   }
  };
  $('fgLearn').onclick=()=>openDetail(null);
  $('fgTop').onclick=()=>{seeFilters();query.focus({preventScroll:true})};
  window.addEventListener('scroll',()=>{$('fgTop').hidden=scrollY<650},{passive:true});
  window.addEventListener('storage',e=>{if(e.key===storeKey||e.key===null){read();render();refreshMark()}});
  sheets.forEach((sheet,i)=>pages.add(new Option((i+1)+' · '+sheet.map(g=>g[0]).join('、'),String(i+1))));
  $('fgSheets').onclick=()=>{
   const current=species.find(g=>g.name===family.value);
   pages.value=String(current?.sheet||1);
   updateSheet();album.showModal();
  };
  pages.onchange=updateSheet;
 }
 function updateSheet(){
  const page=$('fgPage'),save=$('fgSave');
  page.src=save.href='assets/flowers/guide-'+pages.value+'.webp';
  page.alt=sheets[pages.value-1].map(g=>g[0]).join('、')+'杂交配方';
  save.download='星布谷地-花色杂交0'+pages.value+'.webp';
  page.parentElement.scrollTop=0;
 }
 function refreshMark(){
  const b=$('fgCollected');if(!b||!selected)return;
  const done=collection.has(selected);
  press(b,done);b.innerHTML=svg('fg-check')+(done?'已收集':'标记已收集');
 }
 function showBed(){
  const w=steps[step].way,bed=beds[bedIndex],plants=bed.rows.join('').split('').filter(c=>c!=='.').map(c=>c==='a'?w.left:w.right);
  const counts=[...new Set(plants)].map(f=>f.name+' × '+plants.filter(x=>x===f).length).join('　');
  const cells=bed.rows.join('').split('').map(c=>'<span>'+(c==='.'?'':art(c==='a'?w.left:w.right))+'</span>');
  for(const b of article.querySelectorAll('[data-bed]'))press(b,+b.dataset.bed===bedIndex);
  for(const b of article.querySelectorAll('[data-step]'))press(b,+b.dataset.step===step);
  $('fgSow').innerHTML='<div class="fg-matrix" style="--cols:'+bed.rows[0].length+'" aria-hidden="true">'+cells.join('')+'</div>'+
   '<div class="fg-stock"><b>'+counts+'</b><p>'+bed.tip+'</p></div>';
  $('fgStage').textContent=w.out.name+'的摆法';
 }
 function showSteps(){
  steps=trace((selected||iconOf('紫霞月季')).ways[routeIndex]);
  step=steps.length-1;
  for(const b of article.querySelectorAll('[data-way]'))press(b,+b.dataset.way===routeIndex);
  $('fgSteps').innerHTML=steps.map(({way:w,need},i)=>
   '<button data-step="'+i+'"><span>'+(i+1)+'</span><span>'+w.left.name+' × '+w.right.name+svg('fg-arrow')+'<b>'+w.out.name+'</b>'+
   (need>1?'<em>留 2 株</em>':'')+'</span>'+art(w.out)+'</button>').join('');
  showBed();
 }
 function openDetail(f){
  selected=f;bedIndex=routeIndex=0;
  $('fgHeading').innerHTML=f?art(f)+f.name+badge(f):svg('fg-plant')+'花田怎么摆';
  const ways=f&&f.ways.length>1?'<div class="fg-tabs">'+f.ways.map((w,i)=>'<button data-way="'+i+'">'+(w.self?'同色自交':'异色杂交')+'</button>').join('')+'</div>':'';
  article.innerHTML=(f?'<p class="fg-rule">基础花种来自'+f.group.origin+'。点选任一步，查看这一步的用花与摆法。</p>':
   '<p class="fg-rule">用同一花种的两株成花配对。上下、左右和斜角都算相邻。同色配方也需要两株。下面用紫霞月季示范。</p>')+
   ways+'<div id="fgSteps"></div><h3 id="fgStage"></h3>'+
   '<div class="fg-tabs">'+beds.map((b,i)=>'<button data-bed="'+i+'">'+b.title+'</button>').join('')+'</div>'+
   '<div id="fgSow" aria-live="polite"></div>'+
   '<p class="fg-rule">给亲本浇水，第二天再看。没长新花时，先检查周围有没有空地，再继续浇水。新花成熟后才能接着配。</p>'+
   '<div class="fg-bottom"><a href="#plan/bloom/17">'+svg('map')+'百花溪 · 六畦育种圃'+svg('chev')+'</a>'+(f?'<button id="fgCollected"></button>':'')+'</div>';
  showSteps();refreshMark();detail.showModal();detail.scrollTop=0;
 }
 article.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.way){routeIndex=+b.dataset.way;showSteps()}
  if(b.dataset.step){step=+b.dataset.step;showBed()}
  if(b.dataset.bed){bedIndex=+b.dataset.bed;showBed()}
  if(b.id==='fgCollected')toggle(selected);
 });
 window.openFlowerGuide=()=>{
  if(!initialized){init();initialized=true}
  $('fgTop').hidden=true;render();
 };
})();
