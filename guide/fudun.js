// Display only. The two one-way bridge extents are staggered. Do not project
// a common rectangular deck or use this artwork as a traversal surface.
// Geometry anchor: streets17 1516/1518. Colour & rhythm: 2020-07-24 P7240109.
// Both edges use the same illustrative finish. All section sizes are estimates.
import * as T from '../three.js'
const sat=x=>Math.max(0,Math.min(1,x))
export function edges(db){
 return [1516,1518].map(index=>{
  const [p,w,title]=db.roads[index]
  if(title!=='福墩橋'||p.length!==2)throw Error('橋緣與底圖版本不符')
  const [[x,z],[a,b]]=p,L=Math.hypot(a-x,b-z),u=(a-x)/L,v=(b-z)/L
  const at=(d,r=0)=>[x+u*d-v*(w*.5+r),z+v*d+u*(w*.5+r)]
  return {index,L,at,w}
 })
}
// Keep water out of the widening gap between the two mapped carriageways.
// Draw the base BEFORE streets; no new lanes, road markings or routing edges.
export function paintBase(db,trace){
 const [n,s]=edges(db)
 trace([n.at(n.L,1.98),n.at(0,1.98),s.at(s.L,1.98),s.at(0,1.98)],0,'#c9c6b9')
 // Extend the backing along existing approach axes through both rounded joins.
 for(const k of [1517,1374,1695,1515]){
  const [p,w]=db.roads[k],i=k===1517||k===1515?0:p.length-1
  const a=p[i],b=p[i?i-1:1],t=Math.min(1,8/Math.hypot(a[0]-b[0],a[1]-b[1]))
  trace([a,a.map((x,j)=>x+(b[j]-x)*t)],w+1.75,'#c9c6b9')
 }
}
function inside(x,z,p){
 let flag=false
 for(let j=p.length-1,i=0;i<p.length;j=i++){
  const [a,b]=p[i],[c,d]=p[j]
  if((z<b)!==(z<d)&&x<(c-a)*(z-b)/(d-b)+a)flag=!flag
 }
 return flag
}
// For visual relief ONLY. The original profile, route and every triangle
// touching a paved edge stay unchanged. Never infer river level from GLO-30.
export function bankVertex(vertex,green,roads){
 const water=green[151]
 if(water?.color!=='#85c4dd'||water.p.length!==183)return vertex
 const segments=[]
 for(const {p,w} of roads)for(let i=1;i<p.length;i++){
  const [x,z]=p[i-1],[a,b]=p[i]
  if(Math.max(x,a)<2860||Math.min(x,a)>3060||Math.max(z,b)<2440||Math.min(z,b)>2630)continue
  segments.push([x,z,a-x,b-z,w/2])
 }
 return (x,z)=>{
  const h=vertex(x,z)
  if(x<=2905||x>=3020||z<=2480||z>=2590||!inside(x,z,water.p))return h
  let edge=100
  for(const [a,b,u,v,w] of segments){
   const t=sat(((x-a)*u+(z-b)*v)/(u*u+v*v||1))
   edge=Math.min(edge,Math.hypot(a+u*t-x,b+v*t-z)-w)
  }
  // One full 5 m cell diagonal plus 0.50 m apron. Blend out before the mask ends.
  let bank=10
  const p=water.p
  for(let i=0,j=p.length-1;i<p.length;j=i++){
   const [a,b]=p[j],u=p[i][0]-a,v=p[i][1]-b
   const t=sat(((x-a)*u+(z-b)*v)/(u*u+v*v||1))
   bank=Math.min(bank,Math.hypot(x-a-u*t,z-b-v*t))
  }
  return h-1.55*sat(bank/8)*sat((edge-7.6)/5)*sat(Math.min(x-2905,3020-x,z-2480,2590-z)/20)
 }
}
export function bridgeEdge(db,y){
 const pos=[],col=[],c=new T.Color()
 function face(a,b,d,e,paint,shade=1){
  pos.push(...a,...b,...d,...a,...d,...e)
  c.setHex(paint).multiplyScalar(shade)
  for(let i=0;i<6;i++)col.push(c.r,c.g,c.b)
 }
 const meta=[]
 for(const {L,at,index} of edges(db)){
  function point(d,r,h){
   const [x,z]=at(d,r)
   return [x,y(x,z)+h,z]
  }
  // Thin surface ribbons with an exposed fascia, no invented substructure.
  function section(a,b,left,right,lo,hi,paint,cap=true){
   const A=point(a,left,lo),B=point(b,left,lo),C=point(b,right,lo),D=point(a,right,lo)
   const E=point(a,left,hi),F=point(b,left,hi),G=point(b,right,hi),H=point(a,right,hi)
   face(E,H,G,F,paint)
   face(A,E,F,B,paint,.79);face(C,G,H,D,paint,.73)
   if(cap){face(A,D,H,E,paint,.87);face(B,F,G,C,paint,.87)}
  }
  const count=Math.round((L-.8)/2.55),pitch=(L-.8)/count
  meta.push({index,length:L,panels:count,pitch})
  for(let i=0;i<count;i++){
   const a=.4+i*pitch,b=a+pitch
   section(a,b,.08,2.03,-.31,.126,0xd2cbb9,false)
   section(a,b,.08,.29,.126,.156,0xaaa99e,false)
   section(a,b,1.78,2.06,.126,.235,0xb3b4a8,false)
   section(a,b,1.70,1.78,.126,.13,0x978f80,false)
   // Fine joint pattern along the light, paved strip, not on the road.
   for(const d of [a,a+pitch*.5])face(point(d,.29,.13),point(d,1.70,.13),point(d+.023,1.70,.13),point(d+.023,.29,.13),0xa7a394)
   // Simple vertical yellow bars and muted green posts, visible from the street.
   for(const h of [.325,1.215])section(a,b,1.879,1.961,h,h+.068,0xeeb528,false)
   for(let j=1;j<11;j++){
    const d=a+pitch*j/11
    section(d-.018,d+.018,1.902,1.938,.392,1.216,0xf1b933,true)
   }
  }
  for(let i=0;i<=count;i++){
   const d=.4+i*pitch
   section(d-.096,d+.096,1.814,2.026,.235,.342,0x526f61)
   section(d-.069,d+.069,1.85,1.99,.342,1.327,0x69876e)
   section(d-.083,d+.083,1.837,2.003,1.327,1.362,0x829b85)
  }
  // Close the ends on the same triangulated surface; no new ramps.
  for(const d of [.4,L-.4])face(point(d,.08,-.31),point(d,2.03,-.31),point(d,2.03,.126),point(d,.08,.126),0xa19d90)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
 const item=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 item.name='CTSP Fudun • illustrative edge';item.userData.panels=meta
 item.receiveShadow=item.castShadow=true
 return item
}
