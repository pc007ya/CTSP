// CTSP display geometry. The two 0.47 m margins already exist in the
// ground texture. A low, bevelled edge occupies only 0.12–0.36 m of each.
// Section, kerbs, shading and material are illustrative; not a sidewalk
// survey, bike lane, new graph edge or navigation clearance.
import * as T from '../three.js'
const len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])
const point=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
function d2(p,a,b){
 const x=b[0]-a[0],z=b[1]-a[1],u=p[0]-a[0],v=p[1]-a[1]
 const t=Math.max(0,Math.min(1,(x*u+z*v)/(x*x+z*z||1)))
 return (u-x*t)**2+(v-z*t)**2
}
const turn=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])
function intersects(a,b,c,d,r){
 if(Math.max(a[0],b[0])+r<Math.min(c[0],d[0])||Math.max(a[1],b[1])+r<Math.min(c[1],d[1])
  ||Math.min(a[0],b[0])-r>Math.max(c[0],d[0])||Math.min(a[1],b[1])-r>Math.max(c[1],d[1]))return false
 return (turn(a,b,c)*turn(a,b,d)<0&&turn(c,d,a)*turn(c,d,b)<0)
  ||Math.min(d2(a,c,d),d2(b,c,d),d2(c,a,b),d2(d,a,b))<r*r
}
function obstructed(a,b,{c,r,p},margin){
 if(d2(c,a,b)>(r+margin)**2)return false
 let inside=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const A=p[i],B=p[j]
  if(intersects(a,b,A,B,margin))return true
  if((A[1]>a[1])!==(B[1]>a[1])&&a[0]<A[0]+(a[1]-A[1])*(B[0]-A[0])/(B[1]-A[1]))inside=!inside
 }
 return inside
}
function normal(a,b){
 const l=len(a,b)||1
 return [(a[1]-b[1])/l,(b[0]-a[0])/l]
}
function joint(n,m){
 const dot=n[0]*m[0]+n[1]*m[1]
 // Never let acute mitres cut across a junction.
 return dot<.5?n:[(n[0]+m[0])/(1+dot),(n[1]+m[1])/(1+dot)]
}
const plus=(a,n,r)=>[a[0]+n[0]*r,a[1]+n[1]*r]
const names=new Set(['福科路','黎明路三段','漢翔路','漢翔東路','福星北路','福星路','西安街','文華路','逢甲路','中科路','經貿八路','凱旋七路'])
export function edgeLayer({db,streets,stock,trees,green,y,size}){
 const keys=new Set(Object.values(db.link.paths).flat().map(Math.abs))
 const eligible=streets.filter(q=>keys.has(q.index)&&names.has(db.roads[q.index][2])&&db.link.ways[q.index]?.[2]!=='yes')
 const bridges=new Set([1283,1375,1516,1518])
 const water=green.filter(g=>g.color==='#85c4dd'||g.color==='#94cede')
 // Keep identical endpoints across the 150 m streaming cells. Only the cell
 // owning the piece midpoint emits its vertices. No material or mesh cache.
 return (root,i,j,close)=>{
  const lanes=streets.filter(close),solids=stock.filter(close).concat(water.filter(close))
  const x=i*size,z=j*size
  const roots=trees.filter(a=>a[0]>x-4&&a[0]<x+size+4&&a[1]>z-4&&a[1]<z+size+4)
  const pos=[],color=[],paint=new T.Color()
  function face(a,b,c,d,hex,tone){
   pos.push(...a,...b,...c,...a,...c,...d)
   paint.setHex(hex).multiplyScalar(tone)
   for(let k=0;k<6;k++)color.push(paint.r,paint.g,paint.b)
  }
  function clear(a,b){
   for(const road of lanes){
    const {p,w,c,r}=road
    const pad=w/2+(bridges.has(road.index)?2.38:.164)
    if(d2(c,a,b)>(r+pad)**2)continue
    for(let h=1;h<p.length;h++)if(intersects(a,b,p[h-1],p[h],pad))return false
   }
   for(const obj of solids)if(obstructed(a,b,obj,.32))return false
   return !roots.some(t=>d2(t,a,b)<.42**2)
  }
  const foot=(p,h)=>[p[0],y(...p)+h,p[1]]
  function section(a,n,s){
   const edge=r=>plus(a,n,s*(r-.24))
   return [foot(edge(.12),-.048),foot(edge(.12),.076),foot(edge(.154),.106),foot(edge(.36),.106),foot(edge(.36),-.048)]
  }
  // Cap cut ends only. Matched sections share identical profiles; capping
  // every joint would add two internal quads per break in the ground.
  const ends=new Map()
  function endcap(v){
   const k=Math.round(v[0][0]*1000)+':'+Math.round(v[0][2]*1000)
   if(!ends.delete(k))ends.set(k,v)
  }
  function part(a,b,n,m,s,tone,depth=0){
   const mid=point(a,b,.5)
   if(depth<3&&Math.abs(y(...mid)-(y(...a)+y(...b))*.5)>.014){
    const u=point(n,m,.5)
    part(a,mid,n,u,s,tone,depth+1);part(mid,b,u,m,s,tone,depth+1);return
   }
   const A=section(a,n,s),B=section(b,m,s)
   endcap(A);endcap(B)
   face(A[0],B[0],B[1],A[1],0x776f65,tone)
   face(A[1],B[1],B[2],A[2],0xe8dcc5,tone)
   face(A[2],B[2],B[3],A[3],0xcec7b6,tone)
   face(A[3],B[3],B[4],A[4],0x938a7c,tone)
  }
  for(const {index,p,w} of eligible){
   for(let k=1;k<p.length;k++){
    const a=p[k-1],b=p[k]
    if(Math.max(a[0],b[0])<x-12||Math.min(a[0],b[0])>x+size+12||
       Math.max(a[1],b[1])<z-12||Math.min(a[1],b[1])>z+size+12||len(a,b)<.1)continue
    const v=normal(a,b),n=k>1?joint(v,normal(p[k-2],a)):v,m=k+1<p.length?joint(v,normal(b,p[k+1])):v
    for(const s of [-1,1]){
     // #1678 has a marked centre opposite #1862 for this straight only.
     // Preserve its outer kerb and the fork, avoid an invented central island.
     if(index===1678&&s===-1&&k<=2)continue
     const A=plus(a,n,s*(w/2+.24)),B=plus(b,m,s*(w/2+.24))
     if((B[0]-A[0])*(b[0]-a[0])+(B[1]-A[1])*(b[1]-a[1])<=0)continue
     const count=Math.ceil(len(A,B)/2.3)
     for(let j=0;j<count;j++){
      const mid=point(A,B,(j+.5)/count)
      if(mid[0]<x||mid[0]>=x+size||mid[1]<z||mid[1]>=z+size)continue
      const a=point(A,B,j/count),b=point(A,B,(j+1)/count)
      if(!clear(a,b))continue
      const t=.94+.02*((index+k+j)%5)
      part(a,b,point(n,m,j/count),point(n,m,(j+1)/count),s,t)
     }
    }
   }
  }
  if(!pos.length)return
  const count=pos.length/72
  for(const v of ends.values())face(v[0],v[1],v[3],v[4],0x827b71,1)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  mesh.userData.sections=count;mesh.name='Illustrative kerbs';mesh.receiveShadow=true;root.add(mesh)
 }
}
