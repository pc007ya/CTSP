import * as T from '../three.js'
import {heights} from './profile.js'
import {nativeLayer,unpack,fuan} from './structures.js'
import {reliefMap,size} from './blocks3.js'
function dispose(group){
 group.traverse(o=>{
  if(o.isInstancedMesh)o.dispose()
  o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()
 })
 group.removeFromParent()
}
export async function walk(canvas,source){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:false})
 if(!gl)throw Error('WebGL2')
 const [raw,east,west]=await Promise.all(['dadu17.bin','shuinan17.bin','xitun16.bin'].map(unpack))
 const terrain=heights(raw,source.db.roads),{y}=terrain
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(62,1,.12,205)
 const root=new T.Group();scene.add(root)
 const trees=nativeLayer(east,[11200,11300,11500,11501],y,root)
 nativeLayer(west,[4900, 4901, 4902, 5000, 5001, 5100, 5101, 4903, 5002, 4904, 5102, 5201, 5202, 5301, 5700, 7100, 5200, 5203, 5204, 5300],y,root)
 const lights=fuan(root,terrain.spans[0],y)
 const build=reliefMap({...source,trees,terrain})
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true})
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 const ambient=new T.HemisphereLight(0xf6fbff,0xffefe1,1.9),sun=new T.DirectionalLight(0xfff7eb,1.9)
 scene.add(ambient,sun,sun.target)
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-79,right:79,bottom:-79,top:79,near:.1,far:260})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.05;sun.shadow.bias=-.00035
 const sky=new T.Mesh(new T.SphereGeometry(190,32,16),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{zen:{value:new T.Color()},rim:{value:new T.Color()}},
  vertexShader:'varying float h; void main(){h=position.y/190.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying float h;uniform vec3 zen,rim;
   void main(){gl_FragColor=vec4(mix(rim,zen,pow(clamp(h*1.45,0.,1.),.66)),1.);
   #include <colorspace_fragment>
   }`
 }))
 sky.renderOrder=-5;scene.add(sky);scene.fog=new T.Fog(0xdbe8ee,84,149)
 let shadowKey
 const live=new Map()
 function release(){
  for(const g of live.values())dispose(g)
  live.clear();renderer.renderLists.dispose()
 }
 function draw({point,ahead,behind,night,R,W,H,yaw,pitch,high}){
  const [x,z]=point
  const i=Math.floor(x/size),j=Math.floor(z/size)
  for(const [k,o] of live)if(Math.abs(o.userData.i-i)>1||Math.abs(o.userData.j-j)>1){dispose(o);live.delete(k)}
  for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
   const k=a+':'+b
   if(live.has(k))continue
   const obj=build(a,b);obj.userData={i:a,j:b};live.set(k,obj);scene.add(obj)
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
  const ground=y(x,z),angle=Math.atan2(ahead[1]-behind[1],ahead[0]-behind[0])+yaw
  const dx=Math.cos(angle),dz=Math.sin(angle),up=(y(x+dx*8,z+dz*8)-ground)/8
  camera.position.set(x,ground+(high?6.8:1.6),z)
  camera.lookAt(x+dx,camera.position.y+up+Math.tan(pitch)-(high?.31:.045),z+dz)
  sky.position.copy(camera.position)
  const tx=Math.round((x+dx*30)*5)/5,tz=Math.round((z+dz*30)*5)/5
  
  for(const object of root.children)if(object.name.startsWith('CTSP ')){
   const g=object.geometry
   if(!g.boundingBox)g.computeBoundingBox()
   object.visible=g.boundingBox.distanceToPoint(camera.position)<154
  }
  const key=[i,j,Math.floor(tx/12),Math.floor(tz/12),night].join(',')
  if(key!==shadowKey){
   sun.position.set(tx-54,ground+100,tz-37);sun.target.position.set(tx,ground,tz)
   renderer.shadowMap.needsUpdate=true;shadowKey=key
  }
  renderer.render(scene,camera)
  canvas.dataset.xyz=[x,ground,z].map(n=>n.toFixed(3)).join(',')
  canvas.dataset.calls=renderer.info.render.calls;canvas.dataset.faces=renderer.info.render.triangles
  canvas.dataset.cells=live.size;canvas.dataset.textures=renderer.info.memory.textures
 }
 return {draw,release,close(){release();dispose(root);sky.geometry.dispose();sky.material.dispose();sun.shadow.dispose();renderer.dispose()}}
}
