'use strict';
// The planner and the pier share a canvas, renderer, meshes and user-placed objects.
// Only the lens and camera position change. No visibility keyframes are used for the tree.
function createPierCamera(canvas,render,restore){
 const $=s=>document.querySelector(s);
 const dialog=$('#pier'),frame=$('#pierFrame'),slide=$('#pierSlide'),height=$('#pierHeight');
 const play=$('#pierPlay'),reveal=$('#pierReveal'),extras=$('#pierThings'),save=$('#pierSave');
 const stops=Array.from(dialog.querySelectorAll('[data-stop]'));
 let cx,cy,title,gate=false,shot=null,whole=false,ridge=false,street=true;
 const surround=document.createElement('button');
 surround.id='stSurround';surround.type='button';surround.hidden=true;
 $('#stWhole').after(surround);
 const rail=$('#stCamera'),back=$('#stBack'),tilt=$('#stTilt');
 function resetShot(){
  if(!shot)return;
  if(!whole&&shot.unique){
    const [d,a,h,u]=(ridge?StrollCamera.hillPortraits:StrollCamera.portraits)[shot.i];
    back.value=d;tilt.value=a;height.value=h;manual(u);return
  }
  const preset=whole?[0,ridge&&street?StrollCamera.streetPitch(shot):shot.pitch||39]:shot.plot?[StrollCamera.steps[shot.i],shot.i===27?22:7,0,0,0,1.85]:StrollCamera.poses[shot.i];
  [back.value,tilt.value]=preset;
  height.value=preset[5]??height.defaultValue;manual(preset[6]||0)
 }
 function configure(scene,planName){
   shot=scene;title=planName;
   whole=!!(whole&&shot?.plot);
   ridge=!!(shot?.plot&&typeof RidgePlots!=='undefined'&&Stroll.ridge?.[shot.i]===shot);
   surround.hidden=!whole||!ridge;
   surround.textContent=street?'单院看':'连街看';
   surround.title=street?'只看这座院子':'把山坡、街巷和邻院一起放进画面';
   $('#stWhole').hidden=!shot?.plot;
   $('#stWhole').textContent=whole?'进院平视':ridge&&street?'连街 3D':'全院 3D';
   back.min=whole?-5:0;
   back.parentNode.firstChild.textContent=whole?'远近 ':'后退 ';
   tilt.min=whole?23:-20;tilt.max=whole?72:45;
   $('.pier-head>span').textContent=title;
   dialog.classList.toggle('inStroll',!!shot);
   rail.hidden=!shot;
   if(shot){
    $('#pierTitle').lastChild.textContent=whole?(ridge&&street?'连街 3D':'全院 3D'):'3D 平视';
    $('#stEyePick').value=String(shot.i);
    frame.setAttribute('aria-label',Stroll.label(shot)+(whole?'全院，拖动转动庭院':'平视，左右拖动切换机位'));
    $('.pier-foot p').textContent=whole?(ridge&&street?'山街与邻院　·　'+shot.rooms+'　·　拖动旋转看高差':shot.plot.slice(2).join(' × ')+' 格　'+shot.rooms+'　·　拖动旋转看全院'):shot.lens;
    resetShot();
   }
 }
 $('#arcPreview').oninput=()=>update();
 back.oninput=tilt.oninput=()=>{run(null);update()};
 $('#stReset').onclick=resetShot;
 function flip(){
   if(!shot?.plot)return;
   whole=!whole;hash=hash.replace(/\/(eye|yard)$/,'')+(whole?'/yard':'/eye');
   history.replaceState(null,'',hash);configure(shot,title)
 }
 $('#stWhole').onclick=flip;
 surround.onclick=()=>{street=!street;configure(shot,title)};
 $('#stStand').onclick=()=>{if(whole)flip();back.value=tilt.value=0;height.value=height.defaultValue;manual(0)};
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=x=>Math.max(-4,Math.min(4,x));
 const smooth=t=>t*t*(3-2*t);
 let x=-4,remove=false,drag=null,raf=0,motion=null,queued=false,returnTo=null,hash='',failure=null;
 function camera(){
   if(gate){
     const f=(x+4)/8;
     return {width:frame.clientWidth,height:frame.clientHeight,eye:[34,123-22*f,+height.value],
       gaze:[34,90],slope:($('#arcPreview').checked ? .042 : -.03)-.058*f*f,tan:1.08-.21*Math.sin(Math.PI*f),removeScreen:false,showExtras:extras.checked};
   }
   return {width:frame.clientWidth,height:frame.clientHeight,eye:[cx+x,cy,+height.value],
     removeScreen:remove,showExtras:extras.checked,
     ...(shot?StrollCamera.pose(shot,x,+back.value,+tilt.value,frame.clientWidth,frame.clientHeight,+height.value,whole,ridge&&street):{})};
 }
 function labels(){
   if(shot){$('#stDist').textContent=(+back.value).toFixed(1)+' 格';$('#stAngle').textContent=tilt.value+'°'}
   const side=gate?'北行 '+Math.round((x+4)*2.75)+' 格':whole?'转角 '+Math.round((x*.115+StrollCamera.angle(shot,ridge&&street))*180/Math.PI)+'°':Math.abs(x)<.025?'中机位':(shot?(x<0?'左移 ':'右移 '):(x<0?'向西 ':'向东 '))+Math.abs(Number(x.toFixed(2)))+' 格';
   slide.value=x;
   slide.setAttribute('aria-valuetext',side);
   $('#pierPosition').textContent=side;
   $('#pierH').textContent=Number(height.value).toFixed(2)+' 格';
   stops.forEach(b=>b.setAttribute('aria-pressed',String(Math.abs(x-(+b.dataset.stop))<.025)));
   reveal.setAttribute('aria-pressed',String(remove));
   reveal.textContent=remove?'放回隔板':'移开隔板';
 }
 function schedule(){
   if(!raf&&dialog.open&&!document.hidden)raf=requestAnimationFrame(tick);
 }
 function update(){
   queued=true;
   schedule();
 }
 function run(value){
   motion=value;
   const auto=motion?.auto===true;
   play.setAttribute('aria-pressed',String(auto));
   play.querySelector('span').textContent=auto?'暂停往返':'自动往返';
   play.querySelector('path').setAttribute('d',auto?'M6 5H9V19H6ZM15 5H18V19H15Z':'M7 5 19 12 7 19Z');
   if(motion)schedule();
 }
 function manual(pos){
   run(null);x=clamp(pos);update();
 }
 function tick(now){
   raf=0;
   if(!dialog.open||document.hidden)return;
   if(motion){
     const m=motion;
     if(m.start===null)m.start=now;
     const t=Math.max(0,Math.min(1,(now-m.start)/m.duration));
     const next=m.from+(m.to-m.from)*smooth(t);
     if(next!==x){x=next;queued=true}
     if(t===1){
       x=m.to;
       if(m.auto){
         const dir=x===4?-1:x===-4?1:m.dir;
         motion={from:x,to:x+4*dir,dir,start:now+(x===0?720:1000),duration:gate?5200:2050,auto:true};
       }else run(null);
     }
   }
   if(queued){
     queued=false;labels();
     try{render(camera(),false)}catch(err){failure=err;close();return}
   }
   if(motion)schedule();
 }
 function select(p){
   if(reduce.matches||Math.abs(x-p)<.025){manual(p);return}
   run({from:x,to:p,start:null,duration:260+105*Math.abs(p-x)});
 }
 play.onclick=()=>{
   if(motion?.auto){run(null);return}
   const dir=x>=4?-1:1,to=x<0||x>=4?0:4;
   run({from:x,to,dir,start:null,duration:Math.max(210,Math.abs(to-x)*(gate?1300:515)),auto:true});
 };
 stops.forEach(b=>b.onclick=()=>select(+b.dataset.stop));
 slide.oninput=()=>manual(+slide.value);
 slide.onpointerdown=()=>run(null);
 height.oninput=update;
 $('#pierReset').onclick=()=>{height.value=height.defaultValue;update()};
 extras.onchange=update;
 reveal.onclick=()=>{remove=!remove;update()};
 frame.onpointerdown=e=>{
   if(e.button!==0||drag||e.target.closest('button'))return;
   run(null);
   drag={id:e.pointerId,start:e.clientX,x};
   frame.setPointerCapture(e.pointerId);frame.classList.add('moving');
 };
 frame.onpointermove=e=>{
   if(drag?.id===e.pointerId)manual(drag.x+10*(e.clientX-drag.start)/frame.clientWidth);
 };
 frame.onlostpointercapture=frame.onpointercancel=frame.onpointerup=e=>{
   if(drag?.id!==e.pointerId)return;
   drag=null;frame.classList.remove('moving');
 };
 document.addEventListener('keydown',e=>{
   if(!dialog.open||e.target===height||e.target===back||e.target===tilt||e.target.tagName==='SELECT'||e.ctrlKey||e.metaKey||e.altKey)return;
   const step=e.shiftKey?1:.2;
   const pos={ArrowLeft:x-step,ArrowRight:x+step,Home:-4,End:4}[e.key];
   if(pos!==undefined){e.preventDefault();manual(Math.round(pos*100)/100)}
 });
 save.onclick=async()=>{
   run(null);save.disabled=true;
   try{
     render(camera(),true);
     const label=$('#pierPosition').textContent;
     const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
     if(!blob)throw Error('snapshot');
     const a=document.createElement('a');
     a.href=URL.createObjectURL(blob);a.download=title+(whole?(ridge&&street?'-连街-':'-全院-'):reveal.hidden?'-平视-':'-候船亭-')+label+'.png';
     dialog.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
   }catch{
     save.title='导出未完成，请重试';save.querySelector('span').textContent='重新保存';
   }finally{save.disabled=false;if(dialog.open&&document.activeElement===document.body)save.focus({preventScroll:true});update()}
 };
 new ResizeObserver(update).observe(frame);
 document.addEventListener('visibilitychange',()=>{
   if(!dialog.open)return;
   if(document.hidden){run(null);cancelAnimationFrame(raf);raf=0}
   else update();
 });
 function finish(){
   if(!returnTo||dialog.open)return;
   run(null);drag=null;frame.classList.remove('moving');
   cancelAnimationFrame(raf);raf=0;
   returnTo.parentNode.replaceChild(canvas,returnTo);returnTo=null;
   if(location.hash===hash)history.replaceState(null,'',hash.replace(/\/(eye|yard)$/,''));
   restore(failure);failure=null;
 }
 function close(){
   if(dialog.open)dialog.close();
   finish();
 }
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
 dialog.addEventListener('close',finish);
 return {
   get open(){return dialog.open},
   get yard(){return whole},
   close,
   changeScene(scene,planName,url){
     if(!dialog.open||!shot)return;
     hash=url;history.replaceState(null,'',hash);
     configure(scene,planName)
   },
   openAt(offset,hasExtras,center,planName,scene=null,wide=false,throughGate=false){
     if(dialog.open)return;
     gate=throughGate;
     stops.forEach((el,i)=>el.textContent=(gate?['车站','穿门','池前']:['左机位','中机位','右机位'])[i]);
     slide.setAttribute('aria-label',gate?'从车站走到照秋池':'左右移动机位');
     [cx,cy]=center;whole=wide;street=true;configure(scene,planName);
     if(!shot)x=clamp(offset);
     remove=false;
     extras.parentElement.hidden=!hasExtras;extras.checked=true;
     if(!shot)height.value=height.defaultValue;
     hash=location.hash.replace(/\/(eye|yard)$/,'')+(whole?'/yard':'/eye');
     if(location.hash!==hash)history.replaceState(null,'',hash);
     returnTo=document.createComment('map canvas');canvas.replaceWith(returnTo);
     frame.prepend(canvas);canvas.hidden=false;
     labels();dialog.showModal();update();
   }
 };
}
