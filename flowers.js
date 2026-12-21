'use strict';
// 花色、亲本、品质按图册的页序排列。名称只在同一个花种内解析。
// 同一目标有多条配方时，保留每一条路线，收集时只计一次。
(function(root){
 const sheets=[
  [
   ['月季','禾夏',['蓝 粉 紫霞 1','青 青 奶黄 1','紫霞 紫霞 黑绒 2']],
   ['帝王花','塔法',['白 紫 奶桃 1','红 红 瑰茶 1','瑰茶 瑰茶 炽霞 2']],
   ['百合','禾夏',['黄 白 灿黄 1','青 青 紫霞 1','紫霞 紫霞 黑绒 2']],
   ['雏菊','禾夏',['青 青 青夏 1','白 黄 淡粉 1','淡粉 青夏 堇紫 2']]
  ],
  [
   ['大花马齿苋','塔法 T31',['白 紫 嫣红 1','黄 紫 炽橙 1','白 嫣红 奶桃 2','奶桃 奶桃 霞粉 3','黄 奶桃 绮霞 3']],
   ['百子莲','塔法 T31',['白 蓝 蓝白 1','白 紫 奶桃 1','蓝白 白 摇蓝 2','奶桃 紫 黑绒 2']],
   ['朱顶红','塔法',['橘 橘 雀黄 1','白 红 奶桃 1','雀黄 雀黄 青夏 2']]
  ],
  [
   ['紫罗兰','禾夏 H83 · 沐雪季 H84',['紫 粉 嫣红 1','粉 青 鹅黄 1','紫 嫣红 嫣夜 2','嫣夜 嫣夜 雾绒 3','嫣夜 鹅黄 星什 3']],
   ['小丽花','禾夏 H83 · 沐雪季 H84',['黄 橙 淡粉 1','黄 青 奶黄 1','淡粉 淡粉 嫣紫 2','奶黄 淡粉 奶桃 2']],
   ['向日葵','塔法',['黄 红 炽橙 1','绿 绿 奶黄 1','炽橙 奶黄 淡粉 2']]
  ],
  [
   ['冰凌花','沐雪季 · 禾夏 H84',['白 橙 奶黄 1','白 红 奶桃 1','白 奶黄 浅蓝 2','白 浅蓝 寒霜 3']],
   ['风铃草','禾夏 H83 · 沐雪季 H84',['黄 青 淡蓝 1','白 白 浅粉 1','黄 浅粉 绯粉 2','绯粉 绯粉 星漫 3','绯粉 淡蓝 星漫 3']],
   ['美人蕉','塔法 T31',['红 橙 奶桃 1','黄 黄 炽金 1','炽金 炽金 玉金 2','奶桃 玉金 香槟 3']]
  ]
 ];
 const species=[],flowers=[],recipes=[],targets=[];
 const grades=['基础','蓝品','紫品','金品'];
 sheets.forEach((page,index)=>{
  let row=0;
  for(const [name,origin,lines] of page){
   const group={name,origin,sheet:index+1,targets:[]}, colors=new Map();
   species.push(group);
   function flower(color,col){
    if(!colors.has(color)){
     const fullName=name==='紫罗兰'&&color==='紫'?name:color+name;
     const f={name:fullName,group,color,grade:0,icon:flowers.length,row,col,ways:[]};
     colors.set(color,f);flowers.push(f);
    }
    return colors.get(color);
   }
   for(const line of lines){
    const [a,b,c,g]=line.split(' ');
    const left=flower(a,0),right=flower(b,1),out=flower(c,2);
    if(!out.ways.length){
     out.grade=Number(g);
     targets.push(out);group.targets.push(out);
    }
    const way={left,right,out,self:left===right};
    out.ways.push(way);recipes.push(way);row++;
   }
  }
 });
 // 依赖只展开一次。相同的两株仍要在对应步骤中明确标出。
 function trace(way){
  const order=new Map();
  function add(w,n){
   const prev=order.get(w.out);
   if(prev){prev.need=Math.max(prev.need,n);return}
   for(const parent of new Set([w.left,w.right])){
    if(parent.ways.length)add(parent.ways[0],w.self?2:1);
   }
   order.set(w.out,{way:w,need:n});
  }
  add(way,1);return [...order.values()];
 }
 function match(f,query){
  const norm=s=>s.toLowerCase().replace(/[\s·]/g,'');
  const q=norm(query);
  return !q||[f.name,f.group.origin,...f.ways.flatMap(w=>[w.left.name,w.right.name])].some(s=>norm(s).includes(q));
 }
 const beds=[
  {title:'两株起步',rows:['....','.ab.','....'],tip:'把两株种在一起，周围留出能长花的空地。'},
  {title:'四角围种',rows:['a.a','.b.','a.a'],tip:'四角各放一株，中间一株与它们斜向相邻。四边留空。'},
  {title:'百花溪一畦',rows:['abababa','.......'],tip:'沿第一行种满 7 格，第二行整排留空。不同配方分畦种。'}
 ];
 const atlas={sheets,species,flowers,targets,recipes,grades,trace,match,beds};
 if(typeof module==='object'&&module.exports)module.exports=atlas;
 else root.FlowerAtlas=atlas;
})(globalThis);
