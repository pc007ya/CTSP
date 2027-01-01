import {forest,partition} from './city-batch.js?v=city3'
import {additions} from './fudun-lots.js'
import * as T from '../three.js'
import {bridgeEdge} from './fudun.js'
import {heights} from './profile.js'
import {nativeLayer,unpack,fuan} from './structures.js?v=city2'
import {reliefMap,size} from './blocks3.js?v=city3'
function dispose(group){
 group.traverse(o=>{
  if(o.isInstancedMesh)o.dispose()
  o.userData.recycle?.()
  if(o.name==='ground'&&o.material?.map?.image){
   const src=o.material.map.image;src.width=src.height=1
  }
  o.geometry?.dispose()
  if(!o.userData.shared){o.material?.map?.dispose();o.material?.dispose()}
 })
 group.removeFromParent()
}
const devices=new WeakMap()
export function forget(canvas){
 const renderer=devices.get(canvas)
 if(renderer){devices.delete(canvas);renderer.dispose()}
}
export async function walk(canvas,source,cancelled=()=>false){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:false})
 if(!gl||gl.isContextLost())throw Error('WebGL2')
 const [raw,city]=await Promise.all(['dadu17.bin','guide/city-layers.bin'].map(unpack))
 if(cancelled()||gl.isContextLost())return
 const start=4+new DataView(city).getUint32(0,true)
 const [layers,trees]=JSON.parse(new TextDecoder().decode(new Uint8Array(city,4,start-4)))
 if(layers.length!==24||trees.length!==12824)throw Error('街區資料不完整')
 const loaded=new Map()
 const terrain=heights(raw,source.db.roads),{y}=terrain
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(62,1,.12,205)
 const root=new T.Group();scene.add(root)
 const woods=forest(scene),shared=new Map()
 function register(o,key){
  if(shared.has(key)){o.material.dispose();o.material=shared.get(key)}
  else shared.set(key,o.material)
  o.userData.shared=true
  partition(o)
 }
 // Only this display mesh is streamed. Its source is the same immutable road data.
 let edgeMesh=null
 const mid=terrain.spans[1].point(terrain.spans[1].l/2)
 function releaseEdge(){if(edgeMesh){dispose(edgeMesh);edgeMesh=null}}
 function refresh(x,z){
  const radius=Math.hypot(x-mid[0],z-mid[1])
  if(radius<226&&!edgeMesh){edgeMesh=bridgeEdge(source.db,y);root.add(edgeMesh)}
  if(radius>257)releaseEdge()
  canvas.dataset.bridgeEdge=edgeMesh?'1':'0'
  for(const [id,o,n,a,b,c,d]of layers){
   const D=Math.hypot(x-T.MathUtils.clamp(x,a,c),z-T.MathUtils.clamp(z,b,d))
   if(D>217&&loaded.has(id)){
    dispose(loaded.get(id));loaded.delete(id)
   }else if(D<178&&!loaded.has(id)){
    const before=root.children.length
    nativeLayer(city.slice(start+o,start+o+n),[id],y,root)
    register(root.children[before],'native')
    loaded.set(id,root.children[before])
   }
  }
  canvas.dataset.layers=loaded.size
 }

 // Only verified public exterior footprints. Keep baseline 2D coverage and route immutable.
 let extra=[]
 try{
  const r=await fetch(new URL('./corridor3f.json?v=city2',import.meta.url),{signal:globalThis.AbortSignal?.timeout?.(5500)})
  if(r.ok)extra=await r.json()
 }catch(e){console.warn('增補外廓暫無法讀取',e)}
 if(cancelled()||gl.isContextLost())return
 const lights=fuan(root,terrain.spans[0],y)
 const blocks=source.blocks.slice()
 extra=extra.concat(additions)
 const taken=new Map()
 for(const [fid,floors,p]of extra){
  const c=[0,1].map(j=>p.reduce((s,q)=>s+q[j]/p.length,0))
  const r=Math.max(...p.map(v=>Math.hypot(v[0]-c[0],v[1]-c[1])))
  blocks.push({id:fid,new:true,height:floors*3.18,p,c,r})
  for(let i=Math.floor((c[0]-r-10)/48);i<=Math.floor((c[0]+r+10)/48);i++)
   for(let j=Math.floor((c[1]-r-10)/48);j<=Math.floor((c[1]+r+10)/48);j++){
    const k=i+':'+j
    if(!taken.has(k))taken.set(k,[])
    taken.get(k).push(p)
   }
 }
 function distanceToFootprint([x,z],p){
  let dist=Infinity
  let inside=false
  for(let i=0,j=p.length-1;i<p.length;j=i++){
   const [a,b]=p[i],[u,v]=p[j],dx=u-a,dz=v-b
   const t=T.MathUtils.clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1)
   dist=Math.min(dist,Math.hypot(a+t*dx-x,b+t*dz-z))
   if((b>z)!==(v>z)&&x<(z-b)*dx/dz+a)inside=!inside
  }
  return inside?0:dist
 }
 const keep=[]
 let limited=0
 for(const q of trees){
  const [x,z,h]=q
  let gap=Infinity
  const nearby=taken.get(Math.floor(x/48)+':'+Math.floor(z/48))||[]
  for(const p of nearby)gap=Math.min(gap,distanceToFootprint(q,p))
  if(gap<.5)continue
  // Only taper intersecting crowns in the display mesh. Never move anchor or alter height.
  const factor=Math.min(1,(gap-.035)/(.41*h))
  if(factor<1)limited++
  keep.push([x,z,h,factor])
 }
 canvas.dataset.tapered=limited
 canvas.dataset.added=extra.length
 const build=reliefMap({...source,blocks,trees:keep,terrain,gl:canvas.getContext?.('webgl2')})
 // Retain the renderer's four neutral texture handles and its depth programs
 // with the single document context. Never cache city tiles or live scene objects here.
 const renderer=devices.get(canvas)||new T.WebGLRenderer({canvas,context:gl,antialias:true})
 devices.set(canvas,renderer)
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 const ambient=new T.HemisphereLight(0xf6fbff,0xffefe1,1.9),sun=new T.DirectionalLight(0xfff7eb,1.9)
 scene.add(ambient,sun,sun.target)
 sun.castShadow=true;sun.shadow.mapSize.setScalar(
   matchMedia('(pointer:coarse)').matches&&Math.min(innerWidth,innerHeight)<=540&&Math.max(innerWidth,innerHeight)<=1080?768:1024)
 Object.assign(sun.shadow.camera,{left:-79,right:79,bottom:-79,top:79,near:.1,far:260})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.05;sun.shadow.bias=-.00035
 const sky=new T.Mesh(new T.SphereGeometry(190,32,16),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{zen:{value:new T.Color()},rim:{value:new T.Color()}},
  vertexShader:'varying float h; void main(){h=position.y/190.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}',
  fragmentShader:`varying float h;uniform vec3 zen,rim;
   void main(){gl_FragColor=vec4(mix(rim,zen,pow(clamp(h*1.45,0.,1.),.66)),1.);
   #include <colorspace_fragment>
   }`
 }))
 sky.renderOrder=5;scene.add(sky);scene.fog=new T.Fog(0xdbe8ee,84,149)
 let shadowKey
 const live=new Map(),frustum=new T.Frustum(),vp=new T.Matrix4()
 // One outstanding frame. All UI actions remain independent of GPU polling.
 let fence=null
 function retireFence(){
  if(fence){gl.deleteSync(fence);fence=null}
 }
 function ready(){
  if(gl.isContextLost())throw Error('WebGL context lost')
  if(!fence)return true
  const state=gl.clientWaitSync(fence,0,0)
  if(state===gl.TIMEOUT_EXPIRED)return false
  retireFence()
  if(state!==gl.ALREADY_SIGNALED&&state!==gl.CONDITION_SATISFIED)throw Error('WebGL fence wait failed')
  if(gl.isContextLost())throw Error('WebGL context lost')
  return true
 }
 function release(){
  retireFence()
  releaseEdge()
  for(const g of live.values())dispose(g)
  live.clear();build.clearPool()
  for(const mesh of loaded.values())dispose(mesh)
  loaded.clear();woods.dispose()
  for(const m of shared.values())m.dispose()
  shared.clear();renderer.renderLists.dispose()
  canvas.dataset.layers=canvas.dataset.cells=canvas.dataset.textures=canvas.dataset.pavement='0'
  canvas.dataset.released='1'
 }
 function draw({point,ahead,behind,night,R,W,H,yaw,pitch,high,heading}){
  const [x,z]=point
  const i=Math.floor(x/size),j=Math.floor(z/size)
  for(const [k,o] of live)if(Math.abs(o.userData.i-i)>1||Math.abs(o.userData.j-j)>1){dispose(o);live.delete(k)}
  for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
   const k=a+':'+b
   if(live.has(k))continue
   const obj=build(a,b);obj.userData={i:a,j:b}
   woods.absorb(obj)
   for(const o of obj.children)if(o.name!=='ground')register(o,o.name||'shells')
   live.set(k,obj);scene.add(obj)
  }
  const tint=night?0x253a54:0xdce9ef
  scene.fog.color.setHex(tint);sky.material.uniforms.rim.value.setHex(tint)
  sky.material.uniforms.zen.value.setHex(night?0x090f22:0x528cc8)
  sun.intensity=night?.53:1.95;ambient.intensity=night?1.08:1.87
  ambient.color.setHex(night?0x94b4ee:0xe9f3ff);ambient.groundColor.setHex(night?0xa49182:0xffefe1)
  sun.color.setHex(night?0xffc897:0xfff6e3);lights(night)
  const width=Math.round(W*R),height=Math.round(H*R)
  if(canvas.width!==width||canvas.height!==height)renderer.setSize(width,height,false)
  camera.aspect=W/H;camera.fov=Math.max(49,Math.min(74,69-camera.aspect*7));camera.updateProjectionMatrix()
  const ground=y(x,z),angle=(heading??Math.atan2(ahead[1]-behind[1],ahead[0]-behind[0]))+yaw
  const dx=Math.cos(angle),dz=Math.sin(angle),up=(y(x+dx*8,z+dz*8)-ground)/8
  camera.position.set(x,ground+(high?6.8:1.6),z)
  camera.lookAt(x+dx,camera.position.y+up+Math.tan(pitch)-(high?.31:.045),z+dz)
  sky.position.copy(camera.position)
  refresh(x,z)
  camera.updateMatrixWorld()
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  let visible=0
  for(const group of live.values())group.children[0].userData.mark(frustum)
  // Reclaim matching warm maps first. New tiles must not overwrite a
  // resident neighbour before it has a chance to reclaim its texture.
  for(const group of live.values())group.children[0].userData.reclaim()
  for(const group of live.values())if(group.children[0].userData.prepare())visible++
  canvas.dataset.pavement=visible
  delete canvas.dataset.released
  const tx=Math.round((x+dx*30)*5)/5,tz=Math.round((z+dz*30)*5)/5
  

  const key=[i,j,Math.floor(tx/12),Math.floor(tz/12),night].join(',')
  if(key!==shadowKey){
   sun.position.set(tx-54,ground+100,tz-37);sun.target.position.set(tx,ground,tz)
   renderer.shadowMap.needsUpdate=true;shadowKey=key
  }
  let light=null
  if(renderer.shadowMap.needsUpdate){
   sun.updateMatrixWorld();sun.target.updateMatrixWorld();sun.shadow.updateMatrices(sun)
   light=sun.shadow.getFrustum()
  }
  // Fudun's edge is streamed separately from native layers. Restore the
  // original cut beyond the 149 m end of street fog, also on the return.
  if(edgeMesh){
   const g=edgeMesh.geometry
   if(!g.boundingBox)g.computeBoundingBox()
   edgeMesh.visible=g.boundingBox.distanceToPoint(camera.position)<154
  }
  for(const o of loaded.values()){
   const g=o.geometry
   if(!g.boundingBox)g.computeBoundingBox()
   const active=g.boundingBox.distanceToPoint(camera.position)<154
   if(o.userData.select)o.userData.select(frustum,light,active)
   else o.visible=active
  }
  for(const group of live.values())for(const o of group.children)o.userData.select?.(frustum,light)
  woods.update(live,frustum,light)
  renderer.render(scene,camera)
  retireFence()
  fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  if(!fence||gl.isContextLost())throw Error('WebGL fence unavailable')
  gl.flush()
  canvas.dataset.heading=angle.toFixed(7)
  canvas.dataset.eye=[camera.position.x,camera.position.y,camera.position.z].map(n=>n.toFixed(4)).join(',')
  canvas.dataset.frames=String(1+Number(canvas.dataset.frames||0))
  canvas.dataset.xyz=[x,ground,z].map(n=>n.toFixed(3)).join(',')
  canvas.dataset.calls=renderer.info.render.calls;canvas.dataset.faces=renderer.info.render.triangles
  canvas.dataset.cells=live.size;canvas.dataset.textures=renderer.info.memory.textures
 }
 return {draw,ready,release,close(){release();build.end();dispose(root);sky.geometry.dispose();sky.material.dispose();sun.shadow.dispose()
  if(!gl.isContextLost()){renderer.setSize(1,1,false);renderer.resetState()}}}
}
