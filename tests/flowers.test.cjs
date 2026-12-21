'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {species,flowers,targets,recipes,trace,match,beds}=require('../flowers.js');

assert.deepEqual([species.length,flowers.length,targets.length,recipes.length],[13,87,48,49]);
assert.equal(new Set(flowers.map(f=>f.name)).size,87);
assert.equal(new Set(flowers.map(f=>f.icon)).size,87);
assert.equal(new Set(recipes.map(w=>[w.out.name,...[w.left.name,w.right.name].sort()].join('/'))).size,49);
for(const way of recipes){
 const {left,right,out}=way;
 for(const f of [left,right]){
  assert.equal(f.group,out.group);
  assert.ok(f.grade<out.grade);
 }
 const available=new Set(flowers.filter(f=>!f.grade));
 for(const node of trace(way)){
  const w=node.way;
  assert.ok(available.has(w.left)&&available.has(w.right));
  available.add(w.out);
 }
 assert.equal(trace(way).at(-1).way,way);
}
const find=name=>targets.find(f=>f.name===name);
assert.deepEqual(trace(find('黑绒月季').ways[0]).map(s=>[s.way.out.name,s.need]),[['紫霞月季',2],['黑绒月季',1]]);
assert.deepEqual(find('星漫风铃草').ways.map(w=>[w.self,trace(w).length]),[[true,3],[false,4]]);
assert.deepEqual(trace(find('寒霜冰凌花').ways[0]).map(s=>s.way.out.color),['奶黄','浅蓝','寒霜']);
assert.deepEqual(targets.filter(f=>match(f,'紫百子莲')).map(f=>f.name),['奶桃百子莲','黑绒百子莲']);
assert.equal(targets.filter(f=>match(f,'t31')).length,13);
for(const {rows} of beds){
 const cells=rows.join(''),n=rows[0].length;
 assert.ok(rows.every(r=>r.length===n));
 assert.ok(cells.includes('.')&&cells.includes('a')&&cells.includes('b'));
 for(let i=0;i<cells.length;i++){
  if(cells[i]==='.')continue;
  const nearby=[...cells].filter((_,j)=>Math.abs(i%n-j%n)<=1&&Math.abs(Math.floor(i/n)-Math.floor(j/n))<=1);
  assert.ok(nearby.includes('a')&&nearby.includes('b')&&nearby.includes('.'));
 }
}
for(const asset of ['buds','guide-1','guide-2','guide-3','guide-4']){
 const file=fs.readFileSync(path.resolve(__dirname,'../assets/flowers/'+asset+'.webp'));
 assert.equal(file.toString('ascii',8,12),'WEBP');
}
console.log('13 species, 48 targets, 49 recipes, full breeding paths and bed adjacency OK');
