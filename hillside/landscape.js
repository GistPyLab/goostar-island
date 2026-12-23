import * as T from './three.min.js'
const tour=globalThis.forestTour,data=tour||{...HillReference,now:HillPlan}
export const W=169,H=140,K=(x,y)=>y*W+x,XY=i=>[i%W,Math.floor(i/W)]
export const earlier=[
 {name:'桥头花阶',title:'赶早市，转上切花台',at:[71.43,92.83,71.91,76,5,80],air:[70,78.9,32,.515,.78],box:[57,61,82,96],txt:'桥东留出两格宽的巷口。早花和种子摊仍在平街，切花摊搬上第 2 层。正阶旁落一小道水，到切花台向左折，再上 05 号花院。',pin:[70,87],first:'从 A 向南 2 格，到晒谷场后向西 19 格，再向北 6 格到正阶脚。'},
 {name:'西岸院落',title:'两处院落共用一条花廊',at:[48.6,91,49.5,76,4,89],air:[50,80,35,.52,.72],box:[36,65,65,94],txt:'06 和 10 号共享西岸花台。把木料林一侧抬起来，院前做一条花廊。东坡上、西坡下，去木工院可以一直沿低街走。',pin:[53,87],first:'从花市桥西端向西 7 格，正对西院东坡。先放两个坡脚，再收房前的花边。'},
 {name:'东池茶湾',title:'花园看水，茶摊看花',at:[135.36,74.21,133,61,-3,78],air:[134,65,36,.52,.83],box:[116,47,149,87],txt:'把池岸和茶摊一起降一层。岸边留长凳，沿两侧坡道回到花色展园。先试岸线再接北侧来水。窄水口不能落水时，保持封闭池塘。',pin:[130,76],first:'从田口向东 18 格，接东路向北 15 格，再东 2 格、北 2 格到西阶上沿。'},
 {name:'北街花圃',title:'回家走北街，分苗在坡脚',at:[88.56,62.67,88.6,47,8,88],air:[87,42,61,-.29,1.07],box:[66,15,110,67],txt:'02、03 号北移 5 格，门前一道坡直下北街，01、04 号留在低街。六畦育种圃再高一层，分苗桌留在坡下。每畦第二行留给新花。',pin:[88,62],first:'从友邻平台北沿中点直上北街，先放正中的直阶。沿左院西边的路北行，到横街便是育种圃坡脚。'},
 {name:'野餐坡',title:'把吃饭的桌子摆到田埂上方',at:[132.02,99.1,140,102.7,-1,88],air:[136,101,32,-.41,.86],box:[119,86,150,115],txt:'野餐桌分在坡顶两边，中间的台地当作防风背坡。桌椅避开了原田区。东侧直路保持原高，赶路不必翻过野餐坡。',pin:[135,110],first:'从田口往东 18 格接东路，向南 17 格，在支路向东 7 格。'},
 {name:'四树田园',title:'留给日常的一块平地',at:[113.1,105,113.5,92,0,86],air:[110,95,40,-.08,1.03],box:[86,74,132,110],txt:'田口、灶前、家门和商店保持同层。田间四棵树、六块田不动。满种前先量分区线，细田埂左右分别核算。',pin:[110,93],first:'从 A 南行 2 格，向东 12 格到灶前，再东 9 格到田口。田口东边第 3 格为细田埂。'}]
export const scenes=tour?.scenes||earlier
export const plans=[data.old,data.now],diff=data.dif
for(const q of plans){
 q.h=Array.from(q.land,c=>c==='X'?-2:c==='B'?-1:c>='a'?c.charCodeAt(0)-97:+c)
 q.wet=n=>q.land[n]>='a'&&q.land[n]<='i'
 q.rd=new Set(q.roads);q.used=new Map()
 for(const u of q.units)for(let x=u.x;x<u.x+u.w;x++)for(let y=u.y;y<u.y+u.h;y++)q.used.set(K(x,y),u)
}
let pos,col,kind,seed,type
const tau=Math.PI*2,{cos,sin,abs,round,min,max}=Math
function R(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const C=(n,d=1)=>{if(typeof n==='string')n=parseInt(n.slice(1),16);return [(n>>16&255)*d/255,(n>>8&255)*d/255,(n&255)*d/255]},M=(a,b)=>a.map(v=>v*b)
function tri(a,b,c,i,j=i,k=i){pos.push(...a,...b,...c);col.push(...i,...j,...k);kind.push(type,type,type)}
function quad(a,b,c,d,i,j=i,k=i,l=i){tri(a,b,c,i,j,k);tri(a,c,d,i,k,l)}
function box(x,y,z,w,d,h,c){
 const a=[x-w/2,y-d/2,z],b=[x+w/2,y-d/2,z],e=[x-w/2,y+d/2,z],f=[x+w/2,y+d/2,z],l=t=>[t[0],t[1],z+h]
 quad(l(a),l(b),l(f),l(e),c)
 for(let [m,n] of [[a,b],[b,f],[f,e],[e,a]])quad(m,n,l(n),l(m),M(c,.83),M(c,.83),c,c)
}
function ball(x,y,z,w,d,h,c,n=7,v=4,rough=.1){
 let past,ang=R()*tau
 for(let j=0;j<=v;j++){let lat=(j/v-.5)*Math.PI,cur=[]
 for(let i=0;i<n;i++){let a=(i+.5*(j%2))/n*tau+ang,r=cos(lat)*(1+rough*(R()-.5)),X=r*cos(a),Y=r*sin(a),Z=sin(lat)
 cur.push([[x+w*X,y+d*Y,z+h*Z],M(c,.97-.088*X+.14*Z)])}
 if(past)for(let i=0;i<n;i++){let ii=(i+1)%n,a=past[i],b=past[ii],e=cur[ii],f=cur[i];quad(a[0],b[0],e[0],f[0],a[1],b[1],e[1],f[1])}
 past=cur
 }
}
function rod(a,b,r,c,r2=r,n=6){
 const t=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize(),S=new T.Vector3(0,.99,.12).cross(t).normalize(),P=t.clone().cross(S).normalize()
 let m,l
 for(let j=0;j<=n;j++){
 let d=j/n*tau,p=S.clone().multiplyScalar(cos(d)).addScaledVector(P,sin(d)).toArray(),u=a.map((v,i)=>v+r*p[i]),v=b.map((v,i)=>v+r2*p[i])
 if(j)quad(m,l,v,u,c)
 m=u;l=v
 }
}
function tree(x,y,z,u){
 const a=tour?(u.kind==="rowtree"?.82:1.02+R()*.17):u.kind==='rowtree'?.73:1,bark=C(0x925336)
 rod([x,y,z],[x,y,z+2.88*a],.23*a,bark,.12)
 if(tour&&u.kind==='pine'){
  for(let j=0;j<5;j++){
   let z0=z+.7+j*.72,lo=1.4-j*.206,c=C([0x165947,0x206d50,0x287855,0x378961,0x469452][j])
   for(let i=0;i<14;i++){
    let a=i*tau/14,b=(i+1)*tau/14,h=z0+1.42
    const v=t=>[x+lo*cos(t),y+lo*sin(t),z0+.12*sin(t*7+1.2)]
    tri(v(a),v(b),[x,y,h],M(c,.8),M(c,.94),M(c,1.3))
    tri(v(b),v(a),[x,y,z0+.27],M(c,.68))
   }
  }
  return
 }
 let base=C(u.kind==='pine'||u.kind==='timber'?0x358466:0x639a3f)
 if(tour)base=C([0x417d40,0x61993f,0x72a63d,0x35854b][(u.x+u.y*3)%4])
 for(let l=0;l<8;l++){
 let b=tau*l/8,xx=x+a*cos(b)*1.03,yy=y+a*sin(b)*1.04,h=z+a*(2.54+.39*R())
 rod([x,y,z+1.1*a],[xx,yy,h],.113*a,bark,.037)
 ball(xx,yy,h,a*.99,a*.95,a*.82,M(base,.82+.3*R()),8,5,.22)
 if(u.kind==='fruit')ball(xx+a*cos(b)*.79,yy+a*sin(b)*.79,h-.43,.18,.17,.18,C(u.paint))
 }
 ball(x,y,z+3.5*a,1.55*a,1.46*a,1.26*a,M(base,1.17),10,6,.24)
 for(let i=0;i<(tour?24:53);i++){
 let t=R()*tau,r=R()*1.92*a,w=(.14+.34*R())*a
 ball(x+r*cos(t),y+r*sin(t),z+4.62*a-.421*r*r/a-.29*R(),w,w,.8*w,M(base,1.08+.38*R()),5,3,.23)
 }
}
function flower(x,y,z,c){
 if(tour)z+=.025
 let green=C(0x578e35)
 if(tour)ball(x,y,z+.17,.49,.44,.23,M(green,.95+R()*.28),8,4,.28)
 for(let i=0;i<6;i++){
 let a=i*tau/6
 const leaf=(r,t,h)=>[x+r*cos(a+t),y+r*sin(a+t),z+h]
 quad(leaf(0,0,0),leaf(.29,-.46,.16),leaf(.47,0,.27+.15*R()),leaf(.24,.5,.23),M(green,.65),green,M(green,1.5),green)
 }
 for(let i=0;i<(tour?6:4);i++){
  let b=i*2.4,X=x+(i?.29*cos(b):0),Y=y+(i?.26*sin(b):0),h=z+.51+R()*.12+(i?0:.18),r=tour?(i?.235:.315):i?.189:.258
  rod([x,y,z],[X,Y,h],.035,green,.021,4)
  for(let j=0;j<7;j++){
   let f=j*tau/7+b,S=(u,t,d=0)=>[X+r*u*cos(f+t),Y+r*(u*sin(f+t)*.72+d),h+r*(u*sin(f+t)*.68+d*.85)]
   quad(S(0,0),S(.79,-.44,.12),S(1.1,0,.35),S(.79,.44,.1),M(c,.76),c,M(c,1.21),c)
  }
  ball(X,Y+.03,h+.047,r*.37,r*.36,r*.32,C(0xf2ad27),5,3)
 }
}
function house(x,y,z,o){
 const w=o.w,d=o.h,cream=C(0xffeac3),oak=C(0x80452b),tile=C(o.label==='05'?0xcb5735:o.label==='06'?0x308274:o.label==='10'?0xe68e27:o.paint||'#c46b35'),h=o.kind==='hub'?3.45:2.46,f=y+d/2
 box(x,y,z,w-.44,d-.42,.29,C(0xac805d));box(x,y,z+.29,w-.64,d-.55,h,cream)
 const Z=z+h+.28,top=Z+w*.34
 for(let s of [-1,1]){
  tri([x-w*.44,y+s*(d/2-.275),Z],[x+w*.44,y+s*(d/2-.275),Z],[x,y+s*(d/2-.275),top],cream)
  for(let q of [-1,1])box(x+s*(w*.5-.35),y+q*(d*.5-.23),z+.18,.14,.17,h+.1,oak)
  const pt=(t,u,v=0)=>[x+w*s*t*.507,y+u,top-w*.382*t+v]
  for(let r=0;r<10;r++){
   let a=r/10,b=(r+1)/10
   for(let i=0;i<16;i++){
    let A=d*(i/16-.5),B=A+d/16
    quad(pt(a,A),pt(b,A,.076),pt(b,B,.076),pt(a,B),M(tile,.95+.13*R()))
    quad(pt(b,A),pt(b,B),pt(b,B,.076),pt(b,A,.076),M(tile,.775))
   }
   for(let q of [-1,1])rod(pt(a,q*d*.5),pt(b,q*d*.5),.102,M(tile,.68))
  }
 }
 rod([x,f,top],[x,f-d,top],.135,M(tile,.88))
 box(x+w*.236,y-.6,Z,.49,.58,w*.269,cream);box(x+w*.236,y-.6,Z+w*.269,.67,.73,.18,oak)
 function win(X,Z,b){
  box(X,f-.21,Z,b,.14,b,oak);box(X,f-.126,Z+.09,b-.16,.06,b-.16,C(0xffce70))
  for(let s of [-1,1])box(X+s*b*.585,f-.14,Z,b*.18,.088,b,M(tile,.94))
  box(X,f-.08,Z,.054,.05,b,oak);box(X,f-.09,Z+b/2,b,.052,.043,oak)
  box(X,f-.107,Z-.1,b+.44,.36,.108,oak)
 }
 for(let s of [-1,1])win(x+s*.267*w,z+.99,.92)
 win(x,Z+.17,.81)
 box(x,f-.23,z+.13,1.16,.29,2.01,oak);box(x,f-.068,z+.19,.91,.109,1.85,C(0x377969))
 box(x,f+.012,z+1.24,.52,.097,.48,C(0xffc360))
 box(x,f-.183,z,1.55,.66,.18,C(0xdbad72))
}
function stall(x,y,z,o){
 const w=o.w*.98,d=o.h*.85,oak=C(0x804421),cot=C(0xfff2cc),paint=C(tour&&o.book?0x246e62:tour&&o.label==='花茶摊'?0x247567:o.label==='切花'?0xd76130:o.label==='早花'?0x287767:o.label==='种子'?0xe99125:0xa94f32)
 for(let i of [-1,1])for(let j of [-1,1])box(x+i*(w*.456),y+j*(d*.441),z,.09,.1,1.98,oak)
 box(x,y+.28,z,w*.87,d*.55,.8,C(0xb97242));box(x,y+.28,z+.8,w*.95,d*.61,.112,C(0xe3ac66))
 for(let j=0;j<9;j++){
  let l=x-w*.5+w*j/9,r=l+w/9,c=j%2?cot:paint
  for(let s of [-1,1]){
   let a=y+s*d/2
   quad([l,y,z+2.46],[r,y,z+2.46],[r,a,z+1.94],[l,a,z+1.94],c)
   quad([l,a,z+1.94],[r,a,z+1.94],[r,a,z+1.754],[l,a,z+1.754],c)
   tri([l,a,z+1.754],[r,a,z+1.754],[(l+r)/2,a,z+1.62],c)
  }
 }
 if(o.book){
  const edge=C(0x794329)
  for(let z0 of [.02,.58,1.12])box(x,y-.76,z+z0,3.65,.52,.08,edge)
  for(let j=-1;j<=1;j++)box(x+j*1.78,y-.76,z,.094,.5,1.7,edge)
  for(let j=0;j<17;j++)for(let f of [0,1,2,3]){
   if((j+f)%7===0)continue
   let X=x+(j-8)*.19,Y=f===3?y+.32:y-.76,H=.29+.16*R(),Z=z+(f===3?.92:.10+.54*f)
   box(X,Y,Z,.17,.34,H,C([0xe3a83f,0xb64f35,0xeed09a,0x429690,0x724c42,0x748352][(j+f*3)%6]))
   box(X,Y+.178,Z+.06,.158,.017,.028,cot)
  }
  return
 }
 for(let j=-1;j<=1;j++){
  let X=x+j*w*.286
  box(X,y+.46,z+.89,.81,.62,.2,C(0x854b27))
  flower(X,y+.43,z+1.05,C([0xffaf21,0xfff7ec,0xff603c][j+1]))
 }
}
function make(p,site,air,unit){
 let S=tour&&p===plans[0]?earlier[site]:scenes[site],X=(S.box[0]+S.box[2])/2,Y=(S.box[1]+S.box[3])/2,rz=(air?0:tour?8:15),A=max(0,S.box[0]-rz),B=min(W-1,S.box[2]+rz),F=max(0,S.box[1]-rz),G=min(H-1,S.box[3]+rz)
 seed=8;type=0;pos=[];kind=[];col=[]
 const wet=p.wet,h=p.h,at=(a,b)=>a<A||a>B||b<F||b>G?-2.75:h[K(a,b)]*unit-(wet(K(a,b))?.13:0)
 for(let y=F;y<=G;y++)for(let x=A;x<=B;x++){
  let k=K(x,y),z=at(x,y),q=h[k],a=x-.5,b=x+.5,f=y-.5,g=y+.5,t=p.used.get(k)
  if(q<0)continue
  seed=(k*1828331)>>>0
  let road=p.rd.has(k)&&!wet(k),grass=C([0x96be65,0x91bc57,0x88b65b,0x93b956][q]||0x7ca863,.979+.062*R()),color=wet(k)?C(0x39c3cf):road?C(0xf4d299,.98+.05*R()):grass
  type=wet(k)?2:road?4:1
  quad([a,f,z],[b,f,z],[b,g,z],[a,g,z],color)
  if(road){
   for(let j=0;j<3;j++)for(let i=0;i<2;i++){
    let u=a+i*.5,v=f+j/3,d=.489,e=.323,Z=z+.007
    quad([u,v,Z],[u+d,v,Z],[u+d,v+e,Z],[u,v+e,Z],M(color,.89+.123*R()))
   }
  }else if(!wet(k)&&!t&&!air){
   for(let i=0;i<4;i++){let u=a+R(),v=f+R(),w=.077+.072*R(),c=M(grass,.77+.45*R())
    tri([u-.054,v,z+.005],[u+.053,v,z+.006],[u+w*.56,v+.071,z+w],c,c,M(c,1.19))}
  }
  for(let [l,m] of [[1,0],[0,1],[-1,0],[0,-1]]){
   let low=at(x+l,y+m);if(low>=z-.01)continue
   const pt=(s,h,r=0)=>[x+l*(.5+r)-m*s,y+m*(.5+r)+l*s,h]
   const band=(u,v,c,d=c,o=0,O=o)=>quad(pt(-.5,u,o),pt(.5,u,o),pt(.5,v,O),pt(-.5,v,O),c,c,d,d)
   type=0
   if(z-low<.25){band(low,z,M(grass,.53),grass);continue}
   if(wet(k)&&wet(k+l+m*W)&&low>0-unit*.85){
    type=3
    for(let j=0;j<12;j++){let s=j/12-.5,e=s+1/12,fade=.86+R()*.2
     let P
     for(let [d,t,c] of [[-.045,z+.006,0xa7fbf2],[.04,z+.018,0xf9ffff],[.15,z-.13,0x9cedf3],[.224,low+.34,0x43b9d6],[.3,low+.05,0xb8f7f7]]){
       let Q=[pt(s,t,d),pt(e,t,d),C(c,fade)];if(P)quad(P[0],P[1],Q[1],Q[0],P[2],P[2],Q[2],Q[2]);P=Q
     }
     ball(...pt(s,low+.08,.36),.15,.21,.08+R()*.16,C(0xedfffc),5,3)
    }
    continue
   }
   let top=z-.164,c=C(0xdeab77,.965+.08*R())
   band(low,top,M(c,.58),c)
   const count=max(1,round((z-low)/unit))
   for(let j=0;j<count;j++){
    let e=(top-low)/count,U=low+e*j
    for(let l=0;l<5;l++){
     let col=M(c,[.64,.86,.94,.97,.91][l])
     band(U+e*l/5,U+e*(l+1)/5,col,M(col,1.09),.003)
    }
    for(let j=0;j<6;j++){
     let t=R()-.48,v=U+R()*e,d=R()*.2+.05
     quad(pt(t,v,.008),pt(min(.5,t+d),v,.008),pt(min(.5,t+d),v+.063,.008),pt(t+.02,v+.077,.008),M(c,.79+.22*R()))
    }
   }
   band(top,z-.056,M(grass,.62),grass,.009,.03);band(z-.056,z,grass,M(grass,1.12),.03,0)
  }
 }
 for(let u of p.units){
  const {w,h:d,kind:k}=u,x=u.x+w*.5-.5,y=u.y+d*.5-.5,i=K(u.x,u.y),z=h[i]*unit
  if(u.x>B||u.x+w-1<A||u.y>G||u.y+d-1<F)continue; if(air&&(u.x<A||u.x+w-1>B||u.y<F||u.y+d-1>G))continue
  seed=i*6842783>>>0;type=5
  if(k==='farm'&&tour&&p===plans[1]&&tour.lite&&u.n<2){u={...u,h:u.h-1}}
  if(k==='house'||k==='hub')house(x,y,z,u)
  else if(k==='stall')stall(x,y,z,u)
  else if(['rowtree','pine','leaf','sakura','gold','timber','fruit'].includes(k))tree(x,y,z,u)
  else if(k==='bed'||k==='flowers')for(let i=0;i<w;i++)flower(u.x+i,u.y,z,C(u.petal||[0xfff7dd,0xf49c26,0xff8e45][u.x%3]))
  else if(k==='farm'){
   let rows=u.h;box(x,y+(rows-d)/2,z,w-.05,rows-.05,.06,C(0x9b6338))
   for(let a=0;a<w;a++)for(let b=0;b<rows;b++){
    let X=u.x+a,Y=u.y+b
    for(let j=0;j<5;j++)ball(X+.15*cos(j*tau/5),Y+.15*sin(j*tau/5),z+.23,.179,.177,.126,C(0x59a03f),5,3)
    ball(X,Y,z+.38,.178,.176,.183,C([0x9ac35e,0x86528a,0xf1bf32,0xd9693a,0xfc813c,0x9ab530][u.n]))
   }
  }else if(k==='ramp'){
   let g=u.rot===2?1:-1,base=g>0?z-unit:z,Y=y+g*d*.5,span=d-1,n=d*3
   for(let j=0;j<n;j++){
    let yy=Y-g*(j+.5)*span/n
    box(x,yy,base,w-.035,span/n+.005,(j+1)/n*unit+.012,C(j%2?0xdfa669:0xf1c087))
   }
   for(let s of [-1,1]){let X=x+s*(w/2-.065)
    rod([X,Y,base+.63],[X,Y-span*g,base+unit+.63],.067,C(0x9a5127))
    for(let q=0;q<=4;q++)box(X,Y-g*q*span/4,base+q*unit/4,.107,.108,.68,C(0x894221))
   }
  }else if(k==='bridge'){
   const b=C(0x995736),hh=U=>z+.23*sin((U+.5)*Math.PI)
   for(let j=0;j<3*w;j++){let u=(j+.5)/(3*w)-.5;box(x+w*u,y,hh(u)-.105,.319,d,.157,C(j%2?0xdf9d62:0xc7804b))}
   for(let l of [-1,1])for(let j=0;j<=6;j++){
    let xx=x-w/2+j*w/6,Y=y+l*(d/2-.052),Z=hh(j/6-.5)
    box(xx,Y,Z,.105,.105,.66,b);if(j)rod([xx-w/6,Y,hh((j-1)/6-.5)+.63],[xx,Y,Z+.63],.064,b)
   }
  }else if(k==='lamp'){
    box(x,y,z,.139,.139,1.98,C(0x495749));box(x,y,z+1.75,.352,.36,.51,C(0xffdb75));box(x,y,z+2.26,.48,.47,.141,C(0x86462b))
  }else if(k==='bench'||k==='table'){
    let Z=z+(k==='table'?.79:.43)
    for(let i of [-1,1])for(let j of [-1,1])box(x+i*w*.368,y+j*d*.309,z,.1,.1,Z-z,C(0x514539))
    box(x,y,Z,w-.09,d-.16,.11,C(0xa65e34))
    if(k==='bench')box(x,y-d*.39,Z+.13,w-.09,.12,.56,C(0xbe6f3d))
    else if(tour){
      for(let l=0;l<8;l++)box(x-w*.5+(l+.5)*w/8,y,Z+.114,w/8-.025,d-.19,.024,C(0xe89453,.86+R()*.18))
      box(x+.63,y,Z+.127,1.28,d-.11,.015,C(0xffefc5))
      rod([x+.43,y,Z+.13],[x+.43,y,Z+.52],.16,C(0x27958a),.22,12)
      rod([x+.43,y,Z+.52],[x+.43,y,Z+.53],.18,C(0x703020),.18,12)
      rod([x+.58,y,Z+.45],[x+.8,y,Z+.37],.044,C(0x27958a))
      rod([x+.58,y,Z+.2],[x+.8,y,Z+.37],.044,C(0x27958a))
    }else box(x+.56,y,Z+.14,.29,.28,.32,C(0x64a682))
  }else if(tour&&k==='crate'){
    for(let h=0;h<5;h++)box(x,y,z+h*.17,w-.19,d-.19,.157,C(h===4?0xca8449:0xab6532))
    for(let v of [-1,1])for(let j of [-1,1])box(x+v*(w*.5-.11),y+j*(d*.5-.11),z,.125,.137,.886,C(0x774128))
    box(x,y+d*.5-.088,z+.35,.4,.11,.175,C(0xe9bb6a))
  }else box(x,y,z,w-.16,d-.16,.8,C(0xaa6944))
 }
 let g=new T.BufferGeometry()
 for(let [n,v,b] of [['position',pos,3],['clr',col,3],['kind',kind,1]])g.setAttribute(n,new T.Float32BufferAttribute(v,b))
 pos=col=kind=null
 return {g,rect:[A,B,F,G]}
}
export function stop(t){
 let x=t<=13?70:t<15?70-(t-13):t<=24?68:68+(t-24),y=t<=13?93-t:t<15?80:t<=24?80-(t-15):71
 let keys=[[0,6,5],[4,7,6],[8,9,6],[10,25,5],[12,55,0],[13,38,-2],[14,-9,1],[15,0,3],[16,4,5],[20,11,7],[22,27,8],[24,117,-7],[25.5,132,-9],[27,150,-12],[28,173,-18],[29,194,-18]]
 let i=keys.findIndex(a=>a[0]>=t)
 if(i<1)i=1
 let [lo,a,b]=keys[i-1],[hi,c,d]=keys[i],r=(t-lo)/(hi-lo)
 let h=1+min(1,max(0,(86.5-y)/5))+min(1,max(0,(77.5-y)/5))
 return [x,y,h,((1-r)*a+r*c)*Math.PI/180,(1-r)*b+r*d]
}
export function setup(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
 const cam=new T.PerspectiveCamera(48,1.78,.06,230),lightC=new T.OrthographicCamera(-41,41,41,-41,2,210)
 const size=1536,map=new T.WebGLRenderTarget(size,size,{depthTexture:new T.DepthTexture(size,size,T.UnsignedIntType)})
 const depth=new T.MeshBasicMaterial({side:T.DoubleSide})
 const U={eye:{value:new T.Vector2()},drop:{value:.004},sunM:{value:new T.Matrix4()},depthMap:{value:map.depthTexture},air:{value:0}}
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,vertexShader:`
  attribute vec3 clr;attribute float kind;varying vec3 co,p;varying float K;
  varying vec4 sc;uniform mat4 sunM;uniform float drop;uniform vec2 eye;
  void main(){
   co=clr;K=kind;p=position;sc=sunM*vec4(p,1.);vec2 d=position.xy-eye;
   vec3 Q=p;Q.z-=dot(d,d)*drop;gl_Position=projectionMatrix*viewMatrix*vec4(Q,1.);
  }`,fragmentShader:`
  varying vec3 co,p;varying float K;varying vec4 sc;uniform sampler2D depthMap;uniform float air;
  float hash(vec2 p){return fract(sin(dot(p,vec2(117.7,354.3)))*4515.473);}
  float noise(vec2 p){vec2 a=floor(p),u=smoothstep(0.,1.,fract(p));return mix(mix(hash(a),hash(a+vec2(1.,0.)),u.x),mix(hash(a+vec2(0.,1.)),hash(a+vec2(1.)),u.x),u.y);}
  void main(){
   vec3 v=co,N=-normalize(cross(dFdx(p),dFdy(p)));vec3 L=normalize(vec3(-.63,.59,1.));
   float diff=max(0.,dot(N,L));vec3 sh=sc.xyz*.5+.5;float shadow=0.;
   for(int i=0;i<8;i++){float a=float(i)*2.41;vec2 d=vec2(sin(a),cos(a))*sqrt(.24+float(i))*.00037;
    shadow+=smoothstep(.00015,.00056,sh.z-.00042*(1.-diff)-texture2D(depthMap,sh.xy+d).r);}
   shadow=shadow*.125;
   if(K<.5)v*=.914+.14*noise(vec2(p.x+p.y,2.*p.z))+.04*noise(vec2(p.x+p.y,p.z)*13.);
   if(K>.5&&K<1.5)v*=.885+.17*noise(p.xy*.8)+.085*noise(p.xy*16.);
   if(K>1.5&&K<2.5){
    float a=noise(p.xy*vec2(1.5,12.));float b=noise(p.xy*vec2(.7,6.));
    v=mix(vec3(.09,.56,.64),vec3(.27,.85,.788),b)*(1.-shadow*.24)+.39*smoothstep(.686,.89,a)*b;
   }else if(K>2.5&&K<3.5)v*=.91+.22*noise(vec2(p.x*18.,p.z));
   else v=v*(vec3(.565,.649,.743)+N.z*.073+(1.-shadow*.96)*(.14+.86*diff)*vec3(.7,.58,.39));
   v=mix(v,vec3(.92,.968,.91),smoothstep(11.,43.,length(cameraPosition-p))*.45*(1.-air));
   gl_FragColor=vec4(v,1.);
  }`})
 const s=new T.Scene();let ob,label
 let c=document.createElement('canvas');c.width=1280;c.height=720
 const ctx=c.getContext('2d'),sky=ctx.createLinearGradient(0,0,0,690)
 sky.addColorStop(0,'#50afe5');sky.addColorStop(.52,'#c4ecf6');sky.addColorStop(1,'#fff5cf')
 ctx.fillStyle=sky;ctx.fillRect(0,0,1280,720)
 ctx.filter='blur(4px)';seed=151
 for(let j=0;j<11;j++){let x=R()*1380-80,y=R()*220+18
  for(let k=0;k<13;k++){let t=R()-.5,w=R()*33+17;ctx.beginPath();ctx.ellipse(x+t*251,y+abs(t)*39,w*1.5,w*.56,0,0,tau);ctx.fillStyle='#fffffff0';ctx.fill()}}
 if(tour){
 m.fragmentShader=m.fragmentShader.replace('gl_FragColor=vec4(v,1.);',[
 'float foliage = smoothstep(.22,.83,.69*noise(p.xy*.72)+.31*noise(p.xy*4.6));',
 'if(K<1.5 || K>3.5) v *= mix(vec3(.79,.89,.95),vec3(1.18,1.11,1.02),foliage);',
 'v=clamp((v-.43)*1.09+.44,0.,1.);',
 'v+=vec3(.035,.025,.01)*(1.-shadow); gl_FragColor=vec4(v,1.);'].join('\n'))
 }
 let texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace
 return function show(j,opts={}){
 let S=tour&&opts.old?earlier[j]:scenes[j],{old=0,air=false,w=1120,angle=0,tilt=0,slide=0,zoom=1,curve=.38,unit=2.15}=opts
 let [a,b,tx,ty,t,fov]=S.at,[x,y,span,ang,elev]=S.air,pl=plans[old?0:1]
 if(tour)tour.lite=opts.lite;let key=[j,old,air,unit,tour&&opts.lite].join('-')
 let H=round(w*9/16)
 if(canvas.width!==w||canvas.height!==H)renderer.setSize(w,H,false)
 if(label!==key){
  if(ob){s.remove(ob);ob.geometry.dispose()}
  ob=new T.Mesh(make(pl,j,air,unit).g,m);ob.frustumCulled=false;s.add(ob);label=key
  lightC.up.set(0,0,1);lightC.position.set(x-50,y+46,83);lightC.lookAt(x,y,2);lightC.updateMatrixWorld()
  U.sunM.value.multiplyMatrices(lightC.projectionMatrix,lightC.matrixWorldInverse)
  s.background=null;s.overrideMaterial=depth;renderer.setRenderTarget(map);renderer.render(s,lightC);renderer.setRenderTarget(null);s.overrideMaterial=null
 }
 U.air.value=+air;U.drop.value=air?0:curve*.01
 cam.aspect=w/H;cam.up.set(0,0,1)
 if(air){
  let e=min(1.562,max(.27,elev+tilt)),u=ang+angle,d=span*1.53/zoom
  cam.position.set(x+sin(u)*cos(e)*d,y+cos(u)*cos(e)*d,2.35+sin(e)*d)
  cam.lookAt(x,y,2.35);cam.fov=42;s.background=new T.Color('#f6efdb')
 }else{
  let r=Math.atan2(tx-a,b-ty)+angle,elev=pl.h[K(round(a),round(b))];if(j===0&&!old&&opts.walk>=0){let v=stop(opts.walk);a=v[0];b=v[1];elev=v[2];r=v[3]+angle;t=v[4];fov=89}
  if(opts.pose){const v=opts.pose;a=v.x;b=v.y;r=v.yaw*Math.PI/180+angle;t=v.tilt;fov=v.fov||87;elev=v.grade}
  let xx=a+slide*cos(r),yy=b+slide*sin(r),z=elev*unit+1.57
  U.eye.value.set(xx,yy)
  cam.position.set(xx,yy,z);cam.lookAt(xx+sin(r),yy-cos(r),z+Math.tan(t*Math.PI/180+tilt))
  cam.fov=360/Math.PI*Math.atan(Math.tan(fov*Math.PI/360)/cam.aspect/zoom);s.background=texture
 }
 cam.updateProjectionMatrix();cam.projectionMatrix.elements[0]*=-1;renderer.render(s,cam)
 }
}
export const budgets=data.budget
export const previous=data.previous
