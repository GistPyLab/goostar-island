'use strict';
// 31×31 lake replacement. Both the editor and the walkthrough apply this same patch.
const Valley=(()=>{
 const rows=[
  '1111111112222222222222222222221',
  '1111112222333333333332222222222',
  '1111122333333333333333322222222',
  '1122233333333ddddd3333333222222',
  '122333333333ddddddd333333332222',
  '223333333333ddddddd333333333222',
  '2333333333333ddddd3333333333322',
  '233332ccccccccccccccccccc233332',
  '2332ccccccccccccccccccccccc2332',
  '233ccccccccccccccccccccccccc332',
  '333cccc222222ccccc222222ccccccc',
  '333cccc222222bbbbb222222ccccccc',
  '333ccccbbb22bbbbbbb22bbbccccccc',
  '333ccccbbbbbbbbbbbbbbbbbccccccc',
  '333ccccbbbbbbbbbbbbbbbbbccccccc',
  '33322221bbbbbb111bbbbbb12cccccc',
  '222222111bbb1111111bbb11122cccc',
  '22222111111111111111111111222cc',
  '2222211111111111111111111122222',
  '2222111111222211111111111112222',
  '2222111122222211122222211112222',
  '2222111122222211122222211112222',
  '2222111122222211122222211112222',
  '2222111122222111122222211112222',
  '2222211222221111111222211222222',
  '2222222222221111111222222222222',
  '2222222222222111112222222222222',
  '2222222222222111112222222222222',
  '1122222222222222222222222222222',
  '1111222222222222222222222222222',
  '1111122222222222222222222222222'
 ];
 const roads=[7814,7645,6462,6293,6124,5955,5786,5617,5448,5279,7815,7646,6463,6294,6125,5776,5777,5778,5779,5780,5781,5782,5783,5784,5785,5787,5788,5789,5790,5791,5792,5793,5794,5795,5945,7128,7129,7130,7131,7132,7133,7134,7303,7472,7641,7642,7643,7644,7647,7648,7649,7650,7651,7652,7653,7654,7655,7656,7657,7488,7319,7150,6981,6812,6643,6644,6645,6646,5964,7147,7146,7145,7144,7313,7482,6965,6796,6795,6794,6975,6806,6637,6636,6635,7127,7126,7125,7124,6955,6786,6617,6448,6279,5096,4927,4758,4589,4420,4251,4082,3913,3744,3745,3746,3747,3578,3579,3580,3581,3582,3583,3414,3415,3416,6474,6305,6136,6137,6138];
 const units=[
  {"kind":"ramp","x":40,"y":39,"w":2,"h":6,"label":"入谷阶","type":"hillStep","rot":0,"fresh":true},
  {"kind":"ramp","x":30,"y":36,"w":2,"h":6,"label":"西回阶","type":"hillStep","rot":0,"fresh":true},
  {"kind":"ramp","x":48,"y":36,"w":2,"h":6,"label":"东回阶","type":"hillStep","rot":0,"fresh":true},
  {"kind":"ramp","x":26,"y":31,"w":2,"h":6,"label":"泉顶阶","type":"hillStep","rot":2,"fresh":true},
  {"kind":"stall","x":33,"y":37,"w":4,"h":3,"label":"切花"},
  {"kind":"bench","x":44,"y":38,"w":3,"h":1,"label":"观瀑凳","face":"N"},
  {"kind":"crate","x":32,"y":40,"w":2,"h":2,"label":"收纳箱"},
  {"kind":"bench","x":53,"y":35,"w":3,"h":1,"label":"湖边凳","face":"N"},
  {"kind":"crate","x":53,"y":37,"w":2,"h":2,"label":"钓具箱"},
  {"kind":"leaf","x":32,"y":19,"w":1,"h":1},
  {"kind":"leaf","x":36,"y":18,"w":1,"h":1},
  {"kind":"leaf","x":45,"y":20,"w":1,"h":1},
  {"kind":"leaf","x":51,"y":22,"w":1,"h":1},
  {"kind":"leaf","x":27,"y":26,"w":1,"h":1},
  {"kind":"leaf","x":54,"y":24,"w":1,"h":1},
  {"kind":"leaf","x":34,"y":26,"w":1,"h":1},
  {"kind":"leaf","x":46,"y":26,"w":1,"h":1},
  {"kind":"leaf","x":27,"y":38,"w":1,"h":1},
  {"kind":"leaf","x":34,"y":44,"w":1,"h":1},
  {"kind":"leaf","x":44,"y":44,"w":1,"h":1},
  {"kind":"leaf","x":50,"y":38,"w":1,"h":1},
  {"kind":"leaf","x":54,"y":43,"w":1,"h":1},
  {"kind":"pine","x":28,"y":21,"w":1,"h":1},
  {"kind":"pine","x":40,"y":17,"w":1,"h":1},
  {"kind":"pine","x":48,"y":18,"w":1,"h":1},
  {"kind":"pine","x":25,"y":29,"w":1,"h":1},
  {"kind":"pine","x":28,"y":33,"w":1,"h":1},
  {"kind":"pine","x":32,"y":37,"w":1,"h":1},
  {"kind":"pine","x":49,"y":44,"w":1,"h":1},
  {"kind":"pine","x":51,"y":33,"w":1,"h":1},
  {"kind":"pine","x":44,"y":41,"w":1,"h":1},
  {"kind":"pine","x":37,"y":38,"w":1,"h":1},
  {"kind":"bed","x":35,"y":22,"w":3,"h":1,"label":"花带","petal":"#fff4d6","fresh":true},
  {"kind":"bed","x":43,"y":22,"w":3,"h":1,"label":"花带","petal":"#fff4d6","fresh":true},
  {"kind":"bed","x":35,"y":28,"w":2,"h":1,"label":"花带","petal":"#fff4d6","fresh":true},
  {"kind":"bed","x":44,"y":28,"w":2,"h":1,"label":"花带","petal":"#fff4d6","fresh":true},
  {"kind":"bed","x":33,"y":36,"w":2,"h":1,"label":"花带","petal":"#fff4d6","fresh":true},
  {"kind":"bed","x":46,"y":36,"w":2,"h":1,"label":"花带","petal":"#fff4d6","fresh":true},
  {"kind":"bed","x":38,"y":33,"w":2,"h":1,"label":"花带","petal":"#fff4d6","fresh":true},
  {"kind":"bed","x":41,"y":33,"w":2,"h":1,"label":"花带","petal":"#fff4d6","fresh":true},
  {"kind":"bed","x":32,"y":43,"w":2,"h":1,"label":"花带","petal":"#fff4d6","fresh":true},
  {"kind":"bed","x":54,"y":40,"w":2,"h":1,"label":"花带","petal":"#fff4d6","fresh":true},
  {"kind":"bed","x":27,"y":28,"w":1,"h":1,"label":"花带","petal":"#fff4d6","fresh":true},
  {"kind":"bed","x":49,"y":22,"w":2,"h":1,"label":"花带","petal":"#fff4d6","fresh":true},
  {"kind":"bed","x":30,"y":22,"w":3,"h":1,"label":"花带","petal":"#ff684e","fresh":true},
  {"kind":"bed","x":32,"y":27,"w":3,"h":1,"label":"花带","petal":"#ff684e","fresh":true},
  {"kind":"bed","x":30,"y":31,"w":2,"h":1,"label":"花带","petal":"#ff684e","fresh":true},
  {"kind":"bed","x":35,"y":36,"w":2,"h":1,"label":"花带","petal":"#ff684e","fresh":true},
  {"kind":"bed","x":31,"y":33,"w":3,"h":1,"label":"花带","petal":"#ff684e","fresh":true},
  {"kind":"bed","x":37,"y":42,"w":1,"h":1,"label":"花带","petal":"#ff684e","fresh":true},
  {"kind":"bed","x":28,"y":39,"w":1,"h":1,"label":"花带","petal":"#ff684e","fresh":true},
  {"kind":"bed","x":29,"y":19,"w":1,"h":1,"label":"花带","petal":"#ff684e","fresh":true},
  {"kind":"bed","x":33,"y":22,"w":2,"h":1,"label":"花带","petal":"#fb86ac","fresh":true},
  {"kind":"bed","x":35,"y":27,"w":2,"h":1,"label":"花带","petal":"#fb86ac","fresh":true},
  {"kind":"bed","x":27,"y":29,"w":1,"h":1,"label":"花带","petal":"#fb86ac","fresh":true},
  {"kind":"bed","x":29,"y":31,"w":1,"h":1,"label":"花带","petal":"#fb86ac","fresh":true},
  {"kind":"bed","x":34,"y":33,"w":2,"h":1,"label":"花带","petal":"#fb86ac","fresh":true},
  {"kind":"bed","x":38,"y":37,"w":1,"h":1,"label":"花带","petal":"#fb86ac","fresh":true},
  {"kind":"bed","x":38,"y":39,"w":1,"h":1,"label":"花带","petal":"#fb86ac","fresh":true},
  {"kind":"bed","x":35,"y":35,"w":2,"h":1,"label":"花带","petal":"#fb86ac","fresh":true},
  {"kind":"bed","x":38,"y":36,"w":1,"h":1,"label":"花带","petal":"#fb86ac","fresh":true},
  {"kind":"bed","x":37,"y":35,"w":2,"h":1,"label":"花带","petal":"#fb86ac","fresh":true},
  {"kind":"bed","x":37,"y":41,"w":1,"h":1,"label":"花带","petal":"#fb86ac","fresh":true},
  {"kind":"bed","x":27,"y":40,"w":2,"h":1,"label":"花带","petal":"#fb86ac","fresh":true},
  {"kind":"bed","x":34,"y":43,"w":2,"h":1,"label":"花带","petal":"#fb86ac","fresh":true},
  {"kind":"bed","x":46,"y":22,"w":3,"h":1,"label":"花带","petal":"#ffbe25","fresh":true},
  {"kind":"bed","x":46,"y":27,"w":3,"h":1,"label":"花带","petal":"#ffbe25","fresh":true},
  {"kind":"bed","x":49,"y":31,"w":1,"h":1,"label":"花带","petal":"#ffbe25","fresh":true},
  {"kind":"bed","x":43,"y":36,"w":3,"h":1,"label":"花带","petal":"#ffbe25","fresh":true},
  {"kind":"bed","x":45,"y":33,"w":3,"h":1,"label":"花带","petal":"#ffbe25","fresh":true},
  {"kind":"bed","x":50,"y":32,"w":2,"h":1,"label":"花带","petal":"#ffbe25","fresh":true},
  {"kind":"bed","x":42,"y":36,"w":1,"h":1,"label":"花带","petal":"#ffbe25","fresh":true},
  {"kind":"bed","x":42,"y":38,"w":1,"h":1,"label":"花带","petal":"#ffbe25","fresh":true},
  {"kind":"bed","x":43,"y":40,"w":1,"h":1,"label":"花带","petal":"#ffbe25","fresh":true},
  {"kind":"bed","x":51,"y":37,"w":1,"h":1,"label":"花带","petal":"#ffbe25","fresh":true},
  {"kind":"bed","x":53,"y":42,"w":2,"h":1,"label":"花带","petal":"#ffbe25","fresh":true},
  {"kind":"bed","x":43,"y":27,"w":3,"h":1,"label":"花带","petal":"#ae91ed","fresh":true},
  {"kind":"bed","x":47,"y":21,"w":2,"h":1,"label":"花带","petal":"#ae91ed","fresh":true},
  {"kind":"bed","x":48,"y":32,"w":2,"h":1,"label":"花带","petal":"#ae91ed","fresh":true},
  {"kind":"bed","x":43,"y":33,"w":2,"h":1,"label":"花带","petal":"#ae91ed","fresh":true},
  {"kind":"bed","x":42,"y":37,"w":1,"h":1,"label":"花带","petal":"#ae91ed","fresh":true},
  {"kind":"bed","x":42,"y":39,"w":1,"h":1,"label":"花带","petal":"#ae91ed","fresh":true},
  {"kind":"bed","x":47,"y":43,"w":2,"h":1,"label":"花带","petal":"#ae91ed","fresh":true},
  {"kind":"bed","x":51,"y":42,"w":1,"h":1,"label":"花带","petal":"#ae91ed","fresh":true}
 ];
 const inside=(x,y)=>x>=25&&x<=55&&y>=16&&y<=46;
 function patch(base){
  const land=Array.from(base.land);
  rows.forEach((row,j)=>land.splice(169*(16+j)+25,31,...row));
  return {land:land.join(''),
   roads:[...base.roads.filter(k=>!inside(k%169,Math.floor(k/169))),...roads],
   units:[...base.units.filter(o=>!inside(o.x,o.y)),...units.map(o=>({...o}))]};
 }
 function design(zones,lite){
  const result=Forest.design(zones,lite,patch(ForestPlan));
  zones[0][4]='西北渔湖改成开扇谷。点「开扇谷」看三面瀑布，南面二层外街直通花圃桥。其余六处保留原版林间花市。';
  zones[15]=['开扇谷 · 白花口',40,35,3.55,'从渔湖坡顶左侧第一格 P31 向北走 8 格到坡脚 P23，再走 3 格到白花口 P20。西侧山嘴多伸一格，东瀑先出现。两翼回阶通往二层外街。'];
  return result;
 }
 const route=['开扇谷 · 走过三面瀑布','从坡顶下到白花口。沿西路上到花摊旁，经南街去东阶，回到亲水台。赶路直接走南街。',15,
  [[40,46],[40,34],[30,34],[30,42],[36,42],[36,45],[46,45],[46,42],[49,42],[49,34],[40,34],[40,31]],
  ['坡顶','','西回阶','','','','','','','东回阶','','亲水台']];
 return {patch,units,inside,design,route,get districts(){return [[15,'开扇谷'],...Forest.districts.filter(([k])=>k!==15)]}};
})();
if(typeof islandPlans!=='undefined'){
 islandPlans.valley=Terrace.makePlan('valley',true);
 islandPlans.valley89=Terrace.makePlan('valley89',true);
}
