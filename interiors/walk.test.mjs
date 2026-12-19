import assert from 'node:assert/strict';
import * as T from './three-indoor-r187.js';
import {catalog, floorHeight} from './viewer.js';

// Explore actual walking surfaces, including both storeys at shared coordinates.
// A legal photo position on a disconnected island would still fail this check.
function walk(area,start,stops,eye){
 const step=.16, queue=[[0,0,0]], seen=new Set();
 const poses=stops.flatMap(s=>[s.eye,s.portrait].filter(Boolean));
 for(const [x,y,z] of poses){
  const h=floorHeight(area,x,z,y-eye);
  assert(h!==null&&Math.abs(h+eye-y)<.01,'blocked viewpoint '+[x,y,z]);
 }
 const pending=new Set(poses);
 for(let head=0;head<queue.length&&pending.size;head++){
  const [i,j,h]=queue[head],x=start[0]+i*step,z=start[2]+j*step;
  for(const p of pending)if(Math.hypot(x-p[0],h+eye-p[1],z-p[2])<.18)pending.delete(p);
  for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const a=x+di*step,b=z+dj*step;
   const next=floorHeight(area,a,b,h);
   if(next===null)continue;
   assert(Math.abs(next-h)<.12,'unexpected level jump');
   const key=[i+di,j+dj,Math.round(next*100)].join('/');
   if(!seen.has(key)){seen.add(key);queue.push([i+di,j+dj,next])}
  }
 }
 assert.deepEqual([...pending],[],'unreachable viewpoints');
}
for(const [site,meta] of Object.entries(catalog)){
 const {buildInterior}=await meta.module(),world=buildInterior(T);
 const main=world.zones?.lobby||world;
 const blocked=(x,z,h)=>assert.equal(floorHeight(main,x,z,h),null,site+' collision '+[x,z,h]);
 const free=(x,z)=>assert.notEqual(floorHeight(main,x,z),null);
 walk(main,world.spawn,[world.entry,...world.hotspots.filter(s=>!s.zone)],world.spawn[1]);
 const [x1,x2,z1,z2]=main.bounds;
 for(const [x,z] of [[x1,1],[x2,1],[0,z1],[0,z2]])blocked(x,z);
 if(site==='giant'){
  const gallery=world.zones.gallery,bikes=world.hotspots.filter(s=>s.zone);
  walk(gallery,bikes[0].eye,bikes,world.spawn[1]);
  for(const stop of bikes)assert.equal(floorHeight(gallery,stop.target[0],stop.target[2]),null);
  blocked(-6,8);blocked(-9,4);blocked(3,-1);blocked(0,6,4.76);
  let y=0;
  for(let i=0;i<=300;i++){
   const z=1-Math.min(i,300-i)*.084,prev=y;
   y=floorHeight(main,0,z,y);
   assert(y!==null&&Math.abs(y-prev)<.05);
   if(i===150)assert.equal(y,4.76);
  }
  assert.equal(y,0);
 }else if(site==='corning'){
  blocked(0,4.88);blocked(-3.4,4.21);blocked(0,-1.5);blocked(7,5.9);
  for(const side of [-1,1])for(let j=0;j<50;j++)free(side*5,3+j*.035);
  const dry=buildInterior(T,{water:false});
  assert.equal(floorHeight(dry,0,4.88),0);
 }else{
  blocked(0,-2.45);blocked(2.44,-2.45);free(2.3,-.4);
  for(const side of [-1,1])for(const z of [-3.55,-8.45])blocked(side*8.12,z);
  blocked(0,-11.22);
 }
 console.log(site,world.hotspots.length,'stops: desktop + portrait reachability and collisions OK');
}