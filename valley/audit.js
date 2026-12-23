'use strict';
// Query the active editor so moving a plot or adding a tree is reflected here.
(()=>{
 const root=document.getElementById('live');
 if(parent===window)return;
 let read;
 try{read=parent.forestLoads}catch{return}
 if(typeof read!=='function')return;
 const fmt=n=>n.toLocaleString('zh-CN'),offset=(x,y)=>[
  x?(x<0?'西':'东')+Math.abs(x)+' 格':'',y?(y<0?'北':'南')+Math.abs(y)+' 格':''
 ].filter(Boolean).join('、')||'默认区界';
 const scan=(x,y)=>{
  const report=read(x,y);
  if(!report)return;
  let valley=null,island=null;
  for(const r of report.rows.values()){
   if(r.x<=55&&r.x+16>25&&r.y<=46&&r.y+16>16&&(!valley||r.total>valley.total))valley=r;
   if(!island||r.total>island.total)island=r;
  }
  return {x,y,valley,island};
 };
 const now=scan(0,0);
 if(!now)return;
 root.hidden=false;
 root.innerHTML='<div class="eyebrow">当前布置　/　含个人改动</div><h2>分区负荷试算</h2>'+
 '<div class="liveCols"><div><span>谷区 · 默认区界</span><strong id="currentTotal"></strong></div>'+
 '<div><span>谷区 · 移动区界后最高</span><strong id="valleyMax"></strong></div>'+
 '<div><span>全岛 · 移动区界后最高</span><strong id="islandMax"></strong></div></div>'+
 '<p id="progress" role="status">检查 256 种区界位置…</p>'+
 '<div class="liveTools"><label>横向 <select aria-label="区界东西偏移" id="offsetX"></select></label><label>纵向 <select aria-label="区界南北偏移" id="offsetY"></select></label>'+
 '<button id="normal" class="a">复位</button><button id="peakV" class="a" disabled>谷区峰值</button><button id="peakI" class="a" disabled>全岛峰值</button></div>'+
 '<div id="regionRead"></div><p class="muted">按 16 × 16 格计算，与谷区相交的分区包含界内原有物件。手动补计跟随分区编号，移动橙线后需再核实。漫游和施工格图展示预设。</p>';
 const el=id=>root.querySelector('#'+id),x=el('offsetX'),y=el('offsetY');
 function mark(id,value){
  const node=el(id);node.textContent=fmt(value)+' / 10,000';node.classList.toggle('over',value>10000)
 }
 const best=r=>r?.total||0;
 mark('currentTotal',best(now.valley));
 for(let d=-8;d<8;d++){
  x.add(new Option(d?offset(d,0):'原位',d));y.add(new Option(d?offset(0,d):'原位',d));
 }
 function pick(s,target='valley'){
  if(!s)return;
  x.value=s.x;y.value=s.y;
  const r=s[target],box=el('regionRead');
  box.replaceChildren();
  const row=document.createElement('b');
  row.textContent=offset(s.x,s.y)+'　谷区最高 '+fmt(best(s.valley))+'　全岛最高 '+fmt(best(s.island));
  box.append(row);
  if(!r)return;
  const detail=document.createElement('p'),items=Array.from(r.parts.values(),p=>p.name+' '+fmt(p.value));
  if(r.count)items.push('农田 '+r.count+' 格');
  if(r.extra)items.push('补计 '+fmt(r.extra));
  detail.textContent=(target==='valley'?'谷区':'全岛')+'最高分区，西北角距坡顶 P31 '+(r.x===40&&r.y===46?'0 格':offset(r.x-40,r.y-46))+'。'+items.join('、')+'。';
  box.append(detail);
 }
 x.onchange=y.onchange=()=>pick(scan(+x.value,+y.value));
 el('normal').onclick=()=>pick(now);
 pick(now);
 let area=now,whole=now,count=0,excessV=0,excessI=0;
 function batch(){
  const start=performance.now();
  do{
   const s=scan(count%16-8,Math.floor(count/16)-8);
   if(!s)return;
   if(best(s.valley)>best(area.valley))area=s;
   if(best(s.island)>best(whole.island))whole=s;
   if(best(s.valley)>10000)excessV++;
   if(best(s.island)>10000)excessI++;
   count++;
  }while(count<256&&performance.now()-start<14);
  if(count<256){setTimeout(batch,0);return}
  mark('valleyMax',best(area.valley));mark('islandMax',best(whole.island));
  el('progress').textContent='已检查 256 种区界位置，谷区超限 '+excessV+' 种，全岛超限 '+excessI+' 种。';
  el('peakV').disabled=el('peakI').disabled=false;
  el('peakV').onclick=()=>pick(area);
  el('peakI').onclick=()=>pick(whole,'island');
 }
 if(!('IntersectionObserver' in window)||panel==='farm')setTimeout(batch,0);
 else {
  const obs=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){obs.disconnect();batch()}},{rootMargin:'160px'});
  obs.observe(root);
 }
})();
