import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {points,loadDistrict,locate,clearance} from './atlas.js?v=19';
import {catalog} from './interiors/viewer.js?v=19';
import {volumes,views,promenades,labels,visitor,overview,transit,footprint} from './shuinan.js?v=19';
import {addShuinan} from './shuinan-site.js?v=19';
import * as T from './three.js';

globalThis.Path2D=class {moveTo(){}lineTo(){}closePath(){}};
globalThis.fetch=async path=>new Response(readFileSync(path));
await loadDistrict();
assert.equal(points.length,122);
assert.deepEqual([transit,visitor,overview],[119,120,121]);
for(const i of [112,113,114,117,transit,visitor,overview]){
 const {x,z}=points[i];
 assert.equal(locate(x,z),i);
}
assert.equal(footprint.length,5);
assert.equal(locate(4446,64),transit);
assert.equal(locate(5318,1880),visitor);
assert(clearance(5318,1880)>0);
assert.equal(catalog['shuinan-transit'].title,points[transit].name);
assert.equal(catalog['park-visitor'].title,points[visitor].name);
for(let i=0;i<views.length;i++)assert.equal(views[i].length,labels[i].length);
assert.equal(new Set(volumes.map(v=>v[6])).size,5);
for(const [x,z] of volumes)assert.equal(locate(x,z),overview);
assert(promenades.length>=10);
for(const terrain of [()=>0,(x,z)=>.02*x-.03*z]){
 const parts=[],palette=[],trees=[];
 addShuinan(parts,palette,terrain,T,trees);
 assert(trees.length>100);
 assert.deepEqual(new Set(parts.map(p=>Math.floor(p.layer/100))),new Set([112,113,117,119,120,121]));
 for(const {v,f,n,indices,m} of parts){
  assert.equal(v.length,3*n);assert.equal(indices.length,3*f);assert.equal(m.length,f);
  assert(indices.every(i=>i<n));assert(m.every(i=>i<palette.length))
 }
}
console.log('Shuinan atlas, five zones, mesh ranges and terrain OK');