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
  blocked(0,11);blocked(-6.59,7.85);blocked(2.68,-1);blocked(0,6,4.76);
  // The arc blocks the centre and returns, leaving room to round each end.
  blocked(0,9.33);blocked(-2,11.3);blocked(1.65,12.52);blocked(0,13.25);
  free(0,8.9);blocked(1.88,9.56);free(1.88,9.18);free(-2.59,11.32);free(2.5,11.32);free(0,13.68);
  // Inspect the same footprint that drives the minimap and walk boundary.
  const rim=main.reception;
  for(const end of [0,52]){
   const dir=end?-1:1;
   const [u,v]=rim[end],[x,z]=rim[end+dir],[a,b]=rim[end+dir*2];
   assert.equal(x,u);assert.equal(z,b);
   assert(Math.abs(x-a)>.58&&v-z>1.2,'square-ended straight returns');
   blocked(x,z);blocked(x,(v+z)/2);
   free(x+Math.sign(x)*.36,(v+z)/2);
  }
  const arc=rim.slice(2,51),[cx,tip]=arc[24];
  const [a,b]=arc[0],rise=b-tip,r=((a-cx)**2+rise**2)/(2*rise);
  assert(r>2.7&&r<4.5);
  for(const [x,z] of arc){
   assert(Math.abs(Math.hypot(x-cx,z-tip-r)-r)<.001);
   blocked(x,z);free(x,z-.39);
  }
  // Walk through both doorways, turn at the rear and pass back into the lobby.
  for(const y of [0,4.76]){
   const open=(x,z)=>assert.equal(floorHeight(main,x,z,y),y,'passage '+[x,z,y]);
   for(const [x,z] of [[-.38,16.34],[.57,16.34],[1.94,16.34],[2.3,18.5],
    [.3,18.34],[-.64,19.1],[1.47,17.7],[-1.5,20.18]])blocked(x,z,y);
   for(let i=0;i<=110;i++){
    const z=14.48+Math.min(i,110-i)*.097;
    open(-1.61+(z-14.48)*.27/4.54,z);
   }
   for(let i=-42;i<=42;i++)open(i*.1,14.82);
  }
  const rooms=world.hotspots.filter(s=>s.title.includes('會議室'));
  assert.equal(rooms.length,4);
  for(let j=0;j<2;j++){
   const [x,y,z]=rooms[j].eye;
   assert.deepEqual(rooms[j+2].eye,[x,y+4.76,z]);
  }
  // Both cheeks, the flat landing, and the open/balcony sides of the waist.
  for(const [x,z] of [[-.93,-4.53],[2.68,-4.53],[-1.23,-5.35],[1.51,-6.8]])blocked(x,z,2.38);
  for(const [x,z] of [[0,-6],[.7,-5]])assert.equal(floorHeight(main,x,z,2.38),2.38);
  assert.equal(floorHeight(main,-4,3,4.76),4.76);
  blocked(-4,9,4.76);blocked(0,13.6,4.76);
  assert.equal(floorHeight(main,0,14.6,4.76),4.76);
  for(const [x,z] of main.opening)blocked(x,z,4.76);
  const stairs=world.hotspots.find(s=>s.title==='沿階梯上樓');
  for(const path of [
   [[0,1],[0,0],[.87,-4.53],[.16,-6.08],[-1.93,-10],[-2.44,-11]],
   // Long-press forward from the guided view, then back down.
   [stairs.eye,stairs.target].map(([x,,z],j)=>j?[x+(x-stairs.eye[0])*.5,z+(z-stairs.eye[2])*.5]:[x,z])
  ]){
   let y=0;
   for(const points of [path,[...path].reverse()]){
    for(let i=1;i<points.length;i++){
     const [a,b]=points[i-1],[c,d]=points[i];
     const n=Math.ceil(Math.hypot(c-a,d-b)/.08);
     for(let j=1;j<=n;j++){
      const prev=y;
      y=floorHeight(main,a+(c-a)*j/n,b+(d-b)*j/n,y);
      assert(y!==null&&Math.abs(y-prev)<.05,'stair continuity');
     }
    }
    assert.equal(y,points===path?4.76:0);
   }
  }
 }else if(site==='corning'){
  blocked(0,4.88);blocked(-3.4,4.21);blocked(0,-1.5);blocked(7,5.9);
  for(const side of [-1,1])for(let j=0;j<50;j++)free(side*5,3+j*.035);
  const dry=buildInterior(T,{water:false});
  assert.equal(floorHeight(dry,0,4.88),0);
 }else if(site==='tsmc'){
  blocked(0,-2.45);blocked(2.44,-2.45);free(2.3,-.4);
  for(const side of [-1,1])for(const z of [-3.55,-8.45])blocked(side*8.12,z);
  blocked(0,-11.22);
 }
 if(site==='shuinan-transit'){
  blocked(0,0);blocked(4,0,5.7);blocked(8,0,8.55);free(-1.3,10);
  for(const [x,z,d,h] of [[-1.4,9,-1,0],[6.6,-6.6,1,5.7]]){
   let level=h;
   for(let j=0;j<=390;j++){
    const t=j>195?390-j:j;
    level=floorHeight(main,x,z+d*t*.08,level);
    assert(level!==null&&Math.abs(level-h-t*5.7/195)<1e-5,'two-way stair continuity');
   }
  }
 }
 if(site==='greenmuseum'){
  blocked(.12,4.8);blocked(-15,-14);blocked(0,6,4.65);free(-6,9);
  let level=0;
  for(let j=0;j<=1100;j++){
   const d=22+7*Math.PI,s=(j>550?1100-j:j)/550*d,a=(s-14)/7;
   const [x,z]=s<=14?[-6,9-s]:s>=d-8?[8,3+s-d]:[1-7*Math.cos(a),-5-7*Math.sin(a)];
   level=floorHeight(main,x,z,level);
   assert(level!==null&&Math.abs(level-4.65*s/d)<.001,'two-way museum slope');
  }
 }
 if(site==='ticec'){blocked(0,11);blocked(-20,2);blocked(6,0);blocked(11.6,2);free(-12,7);free(15,7)}
 if(site==='park-visitor'){blocked(7.34,9.4);blocked(9.46,-5);blocked(1.3,-.82);free(2.7,-8);free(0,16)}
 if(site==='film'){blocked(4.42,6.38);blocked(4,-11.8);blocked(0,3.24);free(11.5,5);free(0,-8)}
 if(site==='giant-flagship'){
  blocked(-4,6);blocked(2.54,3);blocked(-.25,-8.58);blocked(1,6,4.1);
  for(let i=0;i<265;i++){const z=12.56-.05*i;free(0,z);free(.75,z)}
  let y=0;
  for(let i=0;i<=520;i++){
   const z=3.6-Math.min(i,520-i)*.05;
   const h=floorHeight(main,5.55,z,y);
   assert(h!==null&&Math.abs(h-y)<.03,'flagship stair continuity');
   y=h;if(i===260)assert.equal(y,4.1)
  }
  assert.equal(y,0);
  for(const x of [3.9,5.55])assert.equal(floorHeight(main,x,-9,4.1),4.1)
 }
 if(site==='funkyland'){
  for(let i=0;i<330;i++)free(0,13.42-i*.05);
  blocked(3.2,5);blocked(-2,-4.72);blocked(5.69,2.05)
 }
 console.log(site,world.hotspots.length,'stops: desktop + portrait reachability and collisions OK');
}