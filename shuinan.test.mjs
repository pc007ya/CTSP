import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {points,loadDistrict,locate,clearance} from './atlas.js?v=193';
import {catalog} from './interiors/viewer.js?v=193';
import {volumes,views,promenades,labels,visitor,overview,transit,footprint} from './shuinan.js?v=193';
import {addShuinan} from './shuinan-site.js?v=193';
import * as T from './three.js';

globalThis.Path2D=class {moveTo(){}lineTo(){}closePath(){}};
globalThis.fetch=async path=>new Response(readFileSync(path));
await loadDistrict();
assert.equal(points.length,155);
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
 assert.deepEqual(new Set(parts.map(p=>Math.floor(p.layer/100))),new Set([112,113,115,114,117,119,120,121,...points.slice(122).map((p,i)=>i+122)]));
 for(const {v,f,n,indices,m} of parts){
  assert.equal(v.length,3*n);assert.equal(indices.length,3*f);assert.equal(m.length,f);
  assert(indices.every(i=>i<n));assert(m.every(i=>i<palette.length))
 }
}
console.log('Shuinan atlas, five zones, mesh ranges and terrain OK');
const {cards,docks,length,sample,cyclePose,stationBase,loop,first,keys,shots}=await import('./waterfront.js?v=193');
assert.equal(cards.length,points.length-first);
assert.equal(new Set(keys).size,cards.length);
assert.equal(new Set(docks.map(d=>d[0])).size,25);
for(let i=0;i<cards.length;i++){
 const {x,z}=cards[i];assert.equal(locate(x,z),first+i);assert(shots[i].every(s=>s.every(Number.isFinite)));
 if(i+first>=stationBase)assert.equal(keys[i],'yb-'+docks[i+first-stationBase][0])
}
for(const [i,[num,name,addr,cap,lat,lng,x,z,a]] of docks.entries()){
 assert.equal(+(num),Number(keys[i+stationBase-first].slice(3)));
 for(let u=-6;u<=6;u+=2)for(let v=-2;v<=2;v++){
  assert(clearance(x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a))<=8,'station edge '+name)
 }
 for(const [u,v,y,t,e,r] of shots[i+stationBase-first].slice(0,3)){
  for(let j=0;j<=r*1.45;j+=.4)assert(clearance(u+j*Math.sin(t),v+j*Math.cos(t))<=8,'blocked station view '+name)
 }
}
assert.deepEqual(loop.at(-1),loop[0]);
assert(length>3900&&length<4800);
for(let i=0;i<length;i+=.5){
 const [x,z]=sample(i),[u,v]=sample(i+.5);
 assert(Math.hypot(x-u,z-v)<.501);
 assert.equal(clearance(x,z),3,'building near cycle track at '+i);
 const pose=cyclePose(i);assert(Number.isFinite(pose.a));
 assert.notEqual(locate(x,z),125,'path through cafe');
 assert(![122,123,124,126].includes(locate(x,z)));
 assert(locate(x,z)<stationBase,'path through station');
 assert(Math.hypot(x-4633,z-546)>15,'cafe stair clearance')
}
assert.equal(locate(4848,787),123);assert.equal(locate(5118,816),124);
console.log('Flagship, tower replacement, park destinations, 25 stations and continuous loop OK');

import {surveyShots,surveyPose} from './survey-views.js?v=193';
import {rampNodes} from './henan.js?v=193';
import {locateFrame} from './envelope.js?v=193';
for(const [id,angles] of Object.entries(surveyShots)){
 for(const [j,s] of angles.entries()){
  if(!s)continue;
  const [,,x,y,z]=s,[u,v]=locateFrame(+id)(x,z);
  const pose=surveyPose(id,j,false);
  for(const phone of [true,false]){
   const p=surveyPose(id,j,phone);
   assert(Object.values(p).every(Number.isFinite));
   assert(p.r>0&&p.fov>0&&p.fov<110);
  }
  const {a,e,r}=pose;
  assert(Math.hypot(u-pose.x-r*Math.sin(a)*Math.cos(e),v-pose.z-r*Math.cos(a)*Math.cos(e),y-pose.y-r*Math.sin(e))<.00001);
 }
}
const ramp=rampNodes();
assert.equal(ramp[0][5],.67);
assert(Math.abs(ramp.at(-1)[5]-4.65)<.00001);
assert(ramp.at(-1)[4]>60);
for(let j=1;j<ramp.length;j++){
 assert(ramp[j][4]>ramp[j-1][4]);
 assert(ramp[j][5]>=ramp[j-1][5])
}
console.log('V19.3 reference cameras and continuous original design ramp OK');

import {exhibitionSection,stationFace,infillPoint} from './culture.js?v=193';
import {entrance} from './henan.js?v=193';
const close=(a,b,eps=1e-5)=>assert(Math.abs(a-b)<eps,a+' vs '+b);
for(let j=0;j<4;j++){
 const {low,foot,returnPoint:r}=stationFace(j);
 for(let i=0;i<=9;i++){
  const t=i/9,s=infillPoint(foot,low,r,t,0),d=infillPoint(foot,low,r,t,t);
  for(let k=0;k<3;k++){
   close(d[k],foot[k]+(low[k]-foot[k])*t);
   close(s[k],foot[k]+(r[k]-foot[k])*t);
  }
 }
}
for(let z of [-66,0,66]){
 for(let x=-188;x<=188;x+=.25){
  const section=exhibitionSection(x,z);
  assert(Object.values(section).every(Number.isFinite));
  assert(section.skirt<section.y);
 }
 for(let x of [-169,-145,-119,-95,-76,-60,-44,-25,3,32,58,98,128,164]){
  const a=exhibitionSection(x-.0001,z),b=exhibitionSection(x,z),c=exhibitionSection(x+.0001,z);
  for(let k of ['y','skirt'])close(b[k]-a[k],c[k]-b[k],1e-7)
 }
}
close(entrance.wall-entrance.plane,.88);
close(entrance.leaf*2,2.29);
assert(entrance.post>entrance.leaf&&entrance.postRadius<entrance.handRadius);
console.log('V19.3 exhibition section continuity, triangular screen edges and entrance dimensions OK');
