import {taste,service,banks,harp} from './pavilions.js?v=193';
import {museum,exhibition,station,cinema} from './culture.js?v=193';
import {residence} from './residences.js?v=193';
import {henan} from './henan.js?v=193';
import {buildWaterfront} from './waterfront-site.js?v=193';
import {sitePoint,hub,promenades,volumes} from './shuinan.js?v=193';
// Generate the same indexed triangles for WebGL, picking and the CPU rasterizer.
// Locations use streets17 coordinates. Keep routing and terrain tied to the original atlas.
export function addShuinan(parts,colors,ground,T,trees){
 const old=parts.find(p=>p.layer===1207);
 if(old){
  const {n,v,scale,indices,m}=old;
  let out=0;
  const isStation=i=>{
   const x=v[i]/scale-hub[0],z=v[i+2*n]/scale-hub[1];
   return Math.abs(.7256*x-.688*z)<58&&Math.abs(.688*x+.7256*z)<63
  };
  for(let i=0;i<old.f;i++){
   if(isStation(indices[3*i])&&isStation(indices[3*i+1])&&isStation(indices[3*i+2]))continue;
   for(let j=0;j<3;j++)indices[out*3+j]=indices[i*3+j];m[out++]=m[i]
  }
  old.f=out;old.indices=indices.slice(0,out*3);old.m=m.slice(0,out)
 }
 const palette=new Map();
 function tint(c){if(!palette.has(c))palette.set(c,colors.push(new T.Color(c))-1);return palette.get(c)}
 const silver='#c8d0d3',edge='#e9edeb',dark='#394d5a',glass='#527283',steel='#7e929c',paving='#b9bcb5';
 function layer(id,point,anchor){
  const vs=[],ix=[],ms=[],base=anchor?ground(...anchor):0;
  function quad(c,...p){
   let n=vs.length;
   for(const [u,y,v] of p){
    const [x,z]=point(u,v),blend=!anchor?0:Math.min(1,Math.max(0,(y-.3)/4));
    vs.push([x,y+base*blend+ground(x,z)*(1-blend),z])
   }
   ix.push(n,n+1,n+2,n,n+2,n+3);ms.push(tint(c),tint(c))
  }
  function box(c,x,y,z,w,h,d,a=0){
   const l=w/2,b=h/2,t=d/2,co=Math.cos(a),si=Math.sin(a);
   const p=[[-l,-t],[l,-t],[l,t],[-l,t]].map(([u,v])=>[x+u*co-v*si,y-b,z+u*si+v*co]);
   const q=p.map(([u,v,r])=>[u,v+h,r]);
   for(let j=0;j<4;j++)quad(c,p[j],p[(j+1)%4],q[(j+1)%4],q[j]);
   quad(c,...q);quad(c,...p.reverse())
  }
  function finish(){
   const n=vs.length,v=new Int32Array(n*3);
   vs.forEach((p,i)=>p.forEach((q,j)=>v[j*n+i]=Math.round(q*1000)));
   parts.push({layer:id,scale:1000,n,v,indices:new Uint32Array(ix),m:new Uint16Array(ms),f:ms.length})
  }
  return {box,quad,finish}
 }
 station(layer,T);harp(layer,T);
 exhibition(layer,T);
 for(let j=parts.length-1;j>=0;j--)if([11300,11200,11400,11501].includes(parts[j].layer))parts.splice(j,1);
 museum(layer,T);cinema(layer,T);
 // Path ribbons, lakeside boardwalks and planting. Keep the road grid visible.
 {
  const {box:b,quad:q,finish}=layer(11701,(x,z)=>[x,z],null);
  function strip(a,d,w,c,h){
   const f=Math.atan2(d[1]-a[1],d[0]-a[0]),x=Math.sin(f)*w/2,z=-Math.cos(f)*w/2;
   q(c,[a[0]-x,h,a[1]-z],[a[0]+x,h,a[1]+z],[d[0]+x,h,d[1]+z],[d[0]-x,h,d[1]-z])
  }
  let seed=913;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  promenades.forEach((path,k)=>{
   for(let i=1;i<path.length;i++){
    const a=path[i-1],d=path[i],u=d[0]-a[0],v=d[1]-a[1],L=Math.hypot(u,v);
    const timber=k===3||k===4,w=k?3.7:6.4,h=timber?1.5:.37;
    const p=(t,s)=>[a[0]+u*t-s*v/L,a[1]+v*t+s*u/L];
    let n=Math.ceil(L/7);
    for(let j=0;j<n;j++){
     const start=p(j/n-.0006,0),end=p((j+1)/n+.0006,0);
     strip(start,end,w,timber?'#b98558':k?'#e7dac3':'#dcbd96',h);
     if(timber)for(const s of [-1,1]){
      const [x,z]=p(j/n,s*w/2);
      b(dark,x,h+.48,z,.115,1.1,.115);
      // Leave the mapped junction to the viewing deck open.
      if(k===3&&i===2&&s===-1&&j===2){
       strip([x,z],p(.286,s*w/2),.18,edge,h+1);
       strip(p(.334,s*w/2),p((j+1)/n,s*w/2),.18,edge,h+1)
      }else strip([x,z],p((j+1)/n,s*w/2),.18,edge,h+1)
     }
     if(j%2||timber)continue;
     for(const s of [-1,1]){
      const [x,z]=p(j/n,s*(w+3+10*rnd()));
      if((z>711&&z<770)||(z>1324&&z<1390)||(z>1981&&z<2060)||Math.hypot(x-5319,z-1882)<40)continue;
      trees.push([x,z,5+rnd()*8])
     }
    }
    if(!timber&&i%3===1){
     const [x,z]=p(.51,w/2+1.1),r=Math.atan2(v,u);
     b('#9a613f',x,.79,z,4.2,.23,.8,r);b(edge,x,.47,z,3.6,.57,.66,r);
     b(steel,x+2.9,2.59,z,.15,5,.15);b(edge,x+2.9,5.12,z,.61,.22,.61)
    }
   }
  });
  // Abstract installations along the sensory walk. Locations are interpretive.
  for(const [i,[x,z]] of [[4700,647],[4760,828],[4659,934],[4887,1192],[4820,1307],[4869,1443],[4979,1517],[5062,1583],[5165,1714],[5356,1819],[5178,2093],[5230,2340]].entries()){
   const r=i%3===1?11:8;
   for(let j=0;j<24;j++){
    const a=j*Math.PI/12,px=x+r*Math.cos(a),pz=z+r*Math.sin(a);
    const u=x+r*Math.cos(a+.262),v=z+r*Math.sin(a+.262);
    q('#dedacb',[x,.48,z],[px,.48,pz],[u,.48,v],[x,.48,z]);
    if(j<3||j>20)continue;
    if(i%3===0)b(edge,px,2.35,pz,.26,4.76,.4,a);
    if(i%3===1)b(j%2?'#b6663e':'#db9546',px,1.15+.93*Math.sin(a*3),pz,.44,2+1.86*Math.sin(a*3),1.4,a);
    if(i%3===2)strip([px,pz],[u,v],2.8,edge,4.5);
    if(i%3===2&&j%3===0)b(steel,px,2.25,pz,.26,4.5,.26)
   }
  }
  finish()
 }
 banks(parts,layer);service(layer,T);taste(layer,T);
 // Generalised urban context, with a separate footprint per volume for the map.
 {
  const {box:b,finish}=layer(12100,(x,z)=>[x,z],null);
  for(const [x,z,w,d,h,a,t] of volumes){
   const face=['#bec9bf','#81a8b7','#788c9d','#849596','#caa487'][t];
   const frame=['#ece8dc','#d9ddd5','#c4c6c8','#d5c6b8','#ece2c7'][t];
   b(frame,x,3,z,w,6,d,a);b(face,x,h/2+2,z,w-3,h-4,d-3,a);
   b(frame,x,h,z,w-2,.82,d-2,a);
   b(steel,x,h+1.39,z,w*.38,1.96,d*.43,a);
   for(let j=9;j<h-1;j+=t===0?3.55:4.32)b(frame,x,j,z,w-2,.55,d-2,a);
   for(const s of [-1,1]){
    const u=w*.31*s;
    b(frame,x+Math.cos(a)*u,h/2,z+Math.sin(a)*u,1.18,h,d-1.85,a)
   }
  }
  finish()
 }
 buildWaterfront(parts,trees,layer)
 // Only the seven-sided 20.1 m placeholder and its window faces in lot 1237.
 const site=parts.find(p=>p.layer===1237)
 if(site){
  const {n,v,scale,f,indices,m}=site;let count=0;
  const onSite=i=>{
   const vx=v[i]/scale-5319,vz=v[2*n+i]/scale-1882;
   if(Math.abs(vx)<29&&Math.abs(vz)<30)return true;
   const u=v[i]/scale-5370,z=v[2*n+i]/scale-2268;
   const x=.48*u+.877*z,y=.48*z-.877*u;
   return x>-15.5&&x<17.3&&y>-12.74&&y<9.92
  }
  for(let j=0;j<f;j++){
   if(onSite(indices[3*j])&&onSite(indices[3*j+1])&&onSite(indices[3*j+2]))continue;
   for(let k=0;k<3;k++)indices[3*count+k]=indices[3*j+k];m[count++]=m[j]
  }
  site.f=count;site.indices=indices.slice(0,3*count);site.m=m.slice(0,count)
 }
 for(let j=trees.length-1;j>=0;j--)if(Math.hypot(trees[j][0]-5370,trees[j][1]-2268)<21)trees.splice(j,1)
 // Plant selected circular tree pits along the demonstration edge.
 for(const j of [1,3,6,9,11,13]){
  const t=(j+.33)/15;trees.push([4653-3*t+3.04,591-58*t-.16,4.18+j%4*.48])
 }
 // Clear only procedurally planted trees in the visitor forecourt, stair and taste loop.
 for(let i=trees.length-1;i>=0;i--){
  const [x,z]=trees[i];
  if((Math.abs(x-5319)<20&&z>1902&&z<1952)||(x>5324&&x<5398&&z>1641&&z<1697)||(Math.abs(x-4633)<13&&z>551&&z<578)||(Math.abs(x-4578)<5&&Math.abs(z-111)<8))trees.splice(i,1)
 }
 henan(layer,T)
 residence(layer,T,123);residence(layer,T,124)
}
