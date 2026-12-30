// Public street display. All original world coordinates, per-instance tints,
// triangle order within each pass and shadow casters are preserved.
import * as T from '../three.js'

// Bounds cover complete faces, not just their centroids. Two index windows
// let the light draw off-screen casters without sending them to the rider.
// Input meshes are unindexed, immutable and already in world coordinates.
export function partition(mesh) {
 const g=mesh.geometry,p=g.attributes.position
 if(g.index||p.count<360||mesh.isInstancedMesh)return
 const groups=[]
 const chunk=36
 for(let first=0;first<p.count;first+=chunk){
  const end=Math.min(first+chunk,p.count),box=new T.Box3(),v=new T.Vector3()
  for(let i=first;i<end;i++)box.expandByPoint(v.fromBufferAttribute(p,i))
  groups.push({box:box.expandByScalar(.005),first,end,mask:0})
 }
 const n=p.count,cast=mesh.castShadow
 const index=new T.BufferAttribute(new (n>=65535?Uint32Array:Uint16Array)(cast?n*2:n),1)
 index.setUsage(T.DynamicDrawUsage)
 g.setIndex(index)
 let lightCount=0,viewCount=0
 mesh.onBeforeShadow=()=>g.setDrawRange(n,lightCount)
 mesh.onAfterShadow=()=>g.setDrawRange(0,viewCount)
 // The camera and light have their own conservative culls below.
 mesh.frustumCulled=false
 mesh.userData.select=(view,light,active=true)=>{
  if(!active){mesh.visible=false;return}
  let change=0
  for(const r of groups){
   const mask=(view.intersectsBox(r.box)?1:0)|
     (cast&&light?(light.intersectsBox(r.box)?2:0):(r.mask>0?r.mask&2:0))
   change|=mask^r.mask;r.mask=mask
  }
  const fill=(bit,offset)=>{
   let len=0
   for(const r of groups)if(r.mask&bit){
    for(let i=r.first;i<r.end;i++)index.array[offset+len++]=i
   }
   if(len){index.addUpdateRange(offset,len);index.needsUpdate=true}
   return len
  }
  if(change&1)viewCount=fill(1,0)
  if(cast&&light&&(change&2))lightCount=fill(2,n)
  mesh.castShadow=cast&&!!light&&lightCount>0
  mesh.visible=viewCount>0||mesh.castShadow
  g.setDrawRange(0,viewCount)
 }
}

// One visible and one shadow-only instance list per tree part across all
// nine cells. The source matrices stay in their owning tile until eviction.
export function forest(scene){
 const types=new Map(),tmp=new T.Matrix4()
 function absorb(group){
  const rows=group.userData.trees=[]
  for(const mesh of [...group.children]){
   if(!mesh.isInstancedMesh)continue
   const key=mesh.instanceColor?'crown':'trunk'
   let part=types.get(key)
   if(!part){
    const g=mesh.geometry
    g.computeBoundingSphere()
    part={key,g,m:mesh.material,passes:[]};types.set(key,part)
   }else{
    if(mesh.geometry!==part.g)mesh.geometry.dispose()
    if(mesh.material!==part.m)mesh.material.dispose()
   }
   const a=mesh.instanceMatrix.array,c=mesh.instanceColor?.array
   for(let i=0;i<mesh.count;i++){
    const bound=part.g.boundingSphere.clone().applyMatrix4(tmp.fromArray(a,i*16))
    bound.radius+=.005
    rows.push({part,bound,a,c,i})
   }
   group.remove(mesh);mesh.dispose()
  }
 }
 function pass(part,s,capacity){
  const old=part.passes[s]
  if(old&&old.instanceMatrix.count>=capacity)return old
  if(old){scene.remove(old);old.dispose()}
  const mesh=new T.InstancedMesh(part.g,part.m,Math.max(64,T.MathUtils.ceilPowerOfTwo(capacity)))
  mesh.frustumCulled=false;mesh.name='street '+part.key+(s?' shade':'')
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  if(part.key==='crown'){
   mesh.setColorAt(0,new T.Color())
   mesh.instanceColor.setUsage(T.DynamicDrawUsage)
  }
  mesh.castShadow=!!s;mesh.receiveShadow=!s;mesh.count=0
  if(s){
   mesh.onBeforeShadow=()=>{mesh.count=mesh.userData.size}
   mesh.onAfterShadow=()=>{mesh.count=0}
  }
  mesh.userData.order=[]
  part.passes[s]=mesh;scene.add(mesh)
  return mesh
 }
 function update(live,view,light){
  for(const p of types.values()){
   let count=0
   for(const tile of live.values())count+=tile.userData.trees.length/2
   for(const s of [0,1]){
    if(!count||s&&!light){if(p.passes[s])p.passes[s].visible=false;continue}
    const mesh=pass(p,s,count),order=mesh.userData.order,f=s?light:view
    const A=mesh.instanceMatrix,C=mesh.instanceColor
    let n=0,first=Infinity,last=0
    for(const tile of live.values())for(const r of tile.userData.trees){
     if(r.part!==p||!f.intersectsSphere(r.bound))continue
     if(order[n]!==r){
      first=Math.min(first,n);last=n+1;order[n]=r
      for(let j=0;j<16;j++)A.array[16*n+j]=r.a[16*r.i+j]
      if(C)for(let j=0;j<3;j++)C.array[3*n+j]=r.c[3*r.i+j]
     }
     n++
    }
    order.length=n
    if(first<last)for(const b of [A,C])if(b){
     b.clearUpdateRanges()
     b.addUpdateRange(first*b.itemSize,(last-first)*b.itemSize);b.needsUpdate=true
    }
    mesh.visible=n>0;mesh.userData.size=n;mesh.count=s?0:n
   }
  }
 }
 function dispose(){
  for(const p of types.values()){
   for(const mesh of p.passes)if(mesh){scene.remove(mesh);mesh.dispose();mesh.userData.order.length=0}
   p.g.dispose();p.m.dispose()
  }
  types.clear()
 }
 return {absorb,update,dispose}
}

// Each 150 m pavement uses a 30x30 grid. Keep the native face order.
// An index run covers five adjacent quads and ALL their heights. Reject
// only when a common camera plane excludes every vertex. No caster here.
export function pavementWindow(g){
 const index=g.index,src=index.array.slice(),p=g.attributes.position
 if(src.length!==5400||p.count!==961)throw Error('街景網格規格已變更')
 const groups=[],v=new T.Vector3()
 for(let j=0;j<src.length;j+=30){
  const box=new T.Box3()
  for(let k=0;k<30;k++)box.expandByPoint(v.fromBufferAttribute(p,src[j+k]))
  groups.push({box:box.expandByScalar(.005),start:j,active:true})
 }
 index.setUsage(T.DynamicDrawUsage)
 g.setDrawRange(0,src.length)
 return frustum=>{
  if(!frustum.intersectsBox(g.boundingBox))return false
  let dirty=false
  for(const run of groups){
   const inside=frustum.intersectsBox(run.box)
   if(inside!==run.active){run.active=inside;dirty=true}
  }
  if(dirty){
   let k=0
   for(const {active,start} of groups)if(active)
    for(let j=start;j<start+30;j++)index.array[k++]=src[j]
   g.setDrawRange(0,k)
   if(k){index.clearUpdateRanges();index.addUpdateRange(0,k);index.needsUpdate=true}
  }
  return g.drawRange.count!==0
 }
}
