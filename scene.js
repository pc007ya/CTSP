import {surface} from './envelope.js?v=193';
import {addShuinan} from './shuinan-site.js?v=193'
import {quality} from './quality.js?v=10'
import {ground,relief,loadGround,slopeScene} from './terrain.js?v=17'
import {traffic} from './traffic.js?v=17'
import * as T from './three.js'
export async function start(canvas,bytes){
 async function decode(packed,extra){
 
 const raw=await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const end=4+new DataView(raw).getUint32(0,true)
 const [palette,trees,segments]=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,end-4)))
 let cursor=end
 const take=n=>{let d=new Uint8Array(raw,cursor,n);cursor+=n;return d}
 function delta(n,reset){
  let data=take(n*4),out=new Int32Array(n),sum=0
  for(let j=0;j<n;j++){
   if(j%reset===0)sum=0
   out[j]=sum+=data[j]|data[j+n]<<8|data[j+2*n]<<16|data[j+3*n]<<24
  }
  return out
 }
 const colors=palette.map(val=>{
  if(extra)return new T.Color('#'+val)
  let [key,r,g,b]=val
  let c=new T.Color(r,g,b)
  const swaps={G01:0x175266,G02:0x165069,G03:0x215c6d,G04:0x164351,G05:0x205466,G06:0x4b8490,G07:0x2d4259,L01:0x84aa66,L21:0x93b580,D02:0x83af6a,P05:0x5c6670,D06:0x596673,T09:0x346581}
  if(swaps[key])c.setHex(swaps[key])
  return c
 })

 const parts=segments.map(([layer,n,f,scale,anchor,glass])=>({layer,n,f,scale,anchor,glass,v:delta(n*3,n),indices:delta(f*3,f*3),m:extra?new Uint16Array(take(2*f).slice().buffer):take(f)}))
 return {parts,colors,trees,glass:extra?-1:palette.findIndex(p=>p[0]==='G06')}
 }
 const [old,district,guoan,east,hospital,store]=await Promise.all(['park11.bin','xitun91.bin','xitun16.bin','shuinan17.bin','chengching181.bin','giant-liv182.bin'].map(async(file,i)=>decode(bytes?.[i]??await (await fetch(new URL(file,location.href))).arrayBuffer(),i)))
 // V16 reuses the V9 palette prefix and replaces entire affected batches.
 const replaced=new Set([26,600,601,574,575,924,944,945,946,947,948,586,587,598,599,589,590,602,603])
 district.parts=district.parts.filter(p=>!replaced.has(p.layer)).concat(guoan.parts.filter(p=>p.layer!==601),east.parts.filter(p=>p.layer!==10900))
 district.colors=east.colors
 district.trees=east.trees
 // Only the prefix of batch 927 is the old J Town mass. Keep adjacent shops and layer 7400.
 const host=district.parts.find(p=>p.layer===927)
 if(host?.f===16425&&host.n===16006){
  host.indices=host.indices.slice(3708*3);host.m=host.m.slice(3708);host.f-=3708
 }
 for(const part of district.parts)for(let i=0;i<part.m.length;i++)part.m[i]+=old.colors.length
 const parts=old.parts.concat(district.parts),colors=old.colors.concat(district.colors),trees=old.trees.filter(([x,z])=>!(x>660||z>625&&x>0)).concat(district.trees)
 // In terrain mode the ground mesh replaces the old site-wide grass quad.
 if(relief){
  const lawn=parts.find(p=>p.layer===4)
  if(lawn&&lawn.f>=12&&lawn.v[lawn.indices[0]+lawn.n]===-Math.round(1.17*lawn.scale)){
   lawn.indices=lawn.indices.slice(36);lawn.m=lawn.m.slice(12);lawn.f-=12
  }
 }
 await loadGround();slopeScene(parts,colors,T)
 // Each hospital mesh already includes its final elevation and driveway grade.
 const building=hospital.parts[relief?1:0]
 for(let i=0;i<building.m.length;i++)building.m[i]+=colors.length
 colors.push(...hospital.colors)
 parts.push(building)
 const offset=colors.length
 colors.push(...store.colors)
 for(const p of store.parts){
  const {n,v,scale,anchor}=p,base=anchor?ground(...anchor):null
  for(let i=0;i<n;i++)v[n+i]+=Math.round(scale*(base??ground(v[i]/scale,v[i+2*n]/scale)))
  for(let i=0;i<p.f;i++)p.m[i]+=offset
  parts.push(p)
 }
 addShuinan(parts,colors,ground,T,trees)
 const gl=canvas.getContext('webgl2',{antialias:true,powerPreference:'high-performance',alpha:true})
 if(!gl){
  const {software}=await import('./raster.js?v=17')
  return software(canvas,parts.filter(p=>!p.glass),trees,colors,T)
 }
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,powerPreference:'high-performance',alpha:true})
 const scene=new T.Scene(),perspective=new T.PerspectiveCamera(44,1,.55,16000)
 const vertical=new T.OrthographicCamera(-1,1,1,-1,.1,16000)
 let camera=perspective
 const mobile=innerWidth<760||matchMedia('(pointer:coarse)').matches&&innerHeight<760
 const haze=0xd9edf8
 scene.fog=new T.FogExp2(haze,.00102)
 const hemi=new T.HemisphereLight(0xe4f1ff,0xd7daca,1.98)
 const sun=new T.DirectionalLight(0xfff1dc,2.19)
 sun.position.set(390,610,175)
 scene.add(sun,hemi)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 sun.castShadow=true;sun.shadow.mapSize.setScalar(mobile?2048:4096)
 Object.assign(sun.shadow.camera,{left:-575,right:575,top:575,bottom:-575,near:1,far:1750})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.16;sun.shadow.bias=-.00012
 const neighbors={}
 let currentRoom=0
 const clickable=[],material=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})
 for(let {layer,n,f,scale,v,indices,m,glass:pane} of parts){
  // Share vertices within a material. Flat shading uses face derivatives.
  const used=new Map(),idx=new Uint32Array(f*3)
  for(let j=0;j<idx.length;j++){
   const token=indices[j]*colors.length+m[Math.floor(j/3)]
   let slot=used.get(token)
   if(slot===undefined){slot=used.size;used.set(token,slot)}
   idx[j]=slot
  }
  const xyz=new Float32Array(used.size*3),col=new Uint8Array(used.size*3)
  used.forEach((slot,token)=>{
   const index=Math.floor(token/colors.length),i=slot*3,c=colors[token%colors.length]
   xyz[i]=v[index]/scale;xyz[i+1]=v[index+n]/scale;xyz[i+2]=v[index+2*n]/scale
   col[i]=Math.round(c.r*255);col[i+1]=Math.round(c.g*255);col[i+2]=Math.round(c.b*255)
  })
  const geo=new T.BufferGeometry()
  geo.setIndex(new T.BufferAttribute(used.size<65536?new Uint16Array(idx):idx,1))
  geo.setAttribute('position',new T.BufferAttribute(xyz,3));geo.setAttribute('color',new T.BufferAttribute(col,3,true))
  geo.computeVertexNormals();geo.computeBoundingBox()
  let paint=surface(T,layer,geo,material)
  if(pane){
   paint=new T.MeshLambertMaterial({color:0x74b7cd,transparent:true,opacity:.21,depthWrite:false,side:T.DoubleSide})
   paint.forceSinglePass=true
  }
  if((layer===2||layer===3)&&m.includes(old.glass)){
   // Give guard glazing its own transparent draw pass. Keep the frames opaque.
   const solid=[],glass=[]
   for(let j=0;j<f;j++){
    const a=m[j]===old.glass?glass:solid
    a.push(idx[j*3],idx[j*3+1],idx[j*3+2])
   }
   geo.index.array.set(solid);geo.index.array.set(glass,solid.length)
   geo.addGroup(0,solid.length,0);geo.addGroup(solid.length,glass.length,1)
   const balustrade=new T.MeshLambertMaterial({side:T.DoubleSide,color:0x7cabbc,transparent:true,opacity:.32,depthWrite:false})
   balustrade.forceSinglePass=true;paint=[material,balustrade]
  }
  let mesh=new T.Mesh(geo,paint)
  if(layer===799||layer===798)neighbors[layer-791]=mesh
  mesh.castShadow=!pane&&![4,5,10,999].includes(layer)&&!(layer>=100&&layer<300||layer>=1000&&layer<1200);mesh.receiveShadow=true
  mesh.userData.poi=({1:0,2:0,3:1,7:3,17:3,8:2,18:2,9:4,25:5,26:6,27:7,28:8,29:9,30:10,31:11,32:12,33:13,34:14,35:15,36:16,37:17,38:18})[layer]??(layer>=1300?Math.floor(layer/100):undefined)
  if(layer>=6100&&layer%100===88){mesh.userData.room=mesh.userData.poi;mesh.visible=false}
  if(mesh.userData.poi!==undefined)clickable.push(mesh)
  scene.add(mesh)
 }
 const floor=new T.Mesh(new T.PlaneGeometry(16500,12500,132,100),new T.MeshLambertMaterial({color:0x87ad73}))
 floor.rotation.x=-Math.PI/2;floor.position.y=-.11;floor.receiveShadow=true;scene.add(floor)
 let seed=35;function rng(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 const temp=new T.Object3D(),color=new T.Color()
 function mesh(geo,count,shadow=true){
  let ins=new T.InstancedMesh(geo,new T.MeshLambertMaterial({flatShading:true}),count)
  ins.castShadow=shadow;ins.receiveShadow=true;scene.add(ins);return ins
 }
 function place(ins,i,x,y,z,w,h,d,hex,angle=0,pitch=0){
  temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(pitch,angle,0,"YXZ");temp.updateMatrix()
  ins.setMatrixAt(i,temp.matrix);ins.setColorAt(i,color.setHex(hex))
 }
 const box=new T.BoxGeometry(),trunks=mesh(new T.CylinderGeometry(.085,.16,1,5),trees.length,false)
 const leaf=mesh(new T.IcosahedronGeometry(1,0),trees.length*4)
 const hues=[0x59974e,0x3d8458,0x80ac58,0x4b9261,0x6a9c47,0x8cb754,0x32765b,0x98b95c]
 trees.forEach(([x,z,h],j)=>{
  place(trunks,j,x,ground(x,z)+h*.29,z,h*.19,h*.58,h*.19,0x725644)
  let k=Math.floor(rng()*hues.length)
  for(let l=0;l<4;l++){
   let a=l*2.094+j,b=l===3?0:h*.185,r=h*(.21+rng()*.075)
   place(leaf,j*4+l,x+Math.cos(a)*b,ground(x,z)+h*(l===3?.79:.52+rng()*.12),z+Math.sin(a)*b,r,r*1.15,r,hues[l===3?(k+2)%8:k],a)
  }
 })
 // A distant soft skyline outside the model boundary.
 let blocks=mesh(box,850,false)
 for(let i=0;i<850;i++){
  let angle=rng()*6.283,r=1050+rng()*1170,h=12+rng()**3* 90
  let xx=Math.cos(angle)*r,zz=Math.sin(angle)*r;if(xx>-180&&zz>-235){xx+=165;zz+=3370}
  if(zz>2640&&zz<4000&&xx>-1070&&xx<1450)zz+=1600
  place(blocks,i,xx,ground(xx,zz)+h/2-1,zz,25+52*rng(),h,23+64*rng(),[0xaec1ca,0xb3bbbc,0xe2ddce,0xd3e2e3][i%4])
 }
 const sky=new T.Mesh(new T.SphereGeometry(15000,36,18),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;
  void main(){vec3 d=normalize(v);float y=d.y;
   vec3 c=mix(vec3(.78,.90,.98),vec3(.22,.56,.90),smoothstep(0.,.51,y));
   c+=.19*pow(max(0.,dot(d,normalize(vec3(.8,.32,.45)))),7.);
   float t=atan(d.x,d.z);
   for(int i=0;i<3;i++){float a=t+float(i)*1.71;float h=.068-float(i)*.018+.014*sin(a*12.)+.008*sin(a*27.)+.003*sin(a*60.)+.001*sin(a*171.);
   c=mix(c,vec3(.61,.76,.86)+float(i)*.037,1.-smoothstep(h-.003,h,y));}
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`}))
 sky.renderOrder=-1;scene.add(sky)
 const fleet=mesh(box,9800,false)
 fleet.frustumCulled=false
 function cars(cam){
  let i=0
  traffic(cam,(...args)=>place(fleet,i++,...args))
  fleet.count=i;fleet.instanceMatrix.needsUpdate=true
  if(fleet.instanceColor)fleet.instanceColor.needsUpdate=true
 }
 const still=quality(renderer,mobile)
 let qualityActive=false
 function illumination(cam,span){
  const shadow=sun.shadow.camera
  Object.assign(shadow,{left:-span,right:span,top:span,bottom:-span})
  shadow.updateProjectionMatrix()
  sun.target.position.set(cam.x,ground(cam.x,cam.z),cam.z)
  sun.target.updateMatrixWorld()
  sun.position.copy(sun.target.position).add(new T.Vector3(390,610,175))
  renderer.shadowMap.needsUpdate=true
 }
 let ray=new T.Raycaster(),point=new T.Vector3()
 return {
  samples:mobile?6:12,
  beginQuality(cam,focus){
   still.begin();qualityActive=true
   fleet.castShadow=true
   const span=cam.span||2*focus.r*Math.tan((cam.fov||perspective.fov)*Math.PI/360)
   illumination(focus,Math.min(830,Math.max(115,span*.68*Math.max(1,innerWidth/innerHeight))))
  },
  endQuality(){
   if(!qualityActive)return
   still.end();qualityActive=false;fleet.castShadow=false
   illumination(camera.position,575)
  },
  resize(w,h){renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.6:1.4));renderer.setSize(w,h,false);perspective.aspect=w/h;perspective.fov=w<h?54:44;perspective.updateProjectionMatrix()},
  render(cam,t,wide,sample=0){
   camera=cam.span?vertical:perspective
   if(cam.span){
    const h=cam.span/2,w=h*innerWidth/innerHeight
    Object.assign(vertical,{left:-w,right:w,top:h,bottom:-h})
    vertical.updateProjectionMatrix()
   }
   const room=cam.room||0
   if(currentRoom!==room){
    currentRoom=room
    for(const child of scene.children)if(child.isMesh&&child!==sky)child.visible=(child.userData.room||0)===room
    renderer.shadowMap.needsUpdate=true
   }
   if(!room)for(const [id,node] of Object.entries(neighbors))if(node.visible===(cam.facade===+id)){node.visible=cam.facade!==+id;renderer.shadowMap.needsUpdate=true}
   if(!sample&&Math.hypot(cam.x-sun.target.position.x,cam.z-sun.target.position.z)>410){
    sun.target.position.set(Math.round(cam.x/320)*320,ground(cam.x,cam.z),Math.round(cam.z/320)*320)
    sun.target.updateMatrixWorld()
    sun.position.copy(sun.target.position).add(new T.Vector3(390,610,175))
    renderer.shadowMap.needsUpdate=true
   }
   const near=cam.walk ? .075 : .55
   if(!cam.span&&camera.near!==near){camera.near=near;camera.updateProjectionMatrix()}
   let fov=cam.fov||(innerWidth<innerHeight?54:44);if(!cam.span&&fov!==camera.fov){camera.fov=fov;camera.updateProjectionMatrix()}
   if(!cam.span){
    if(cam.shift)camera.setViewOffset(innerWidth,innerHeight,0,-cam.shift*innerHeight,innerWidth,innerHeight);
    else if(camera.view?.enabled)camera.clearViewOffset()
   }
   camera.position.set(cam.x,cam.y,cam.z);camera.rotation.order='YXZ';camera.rotation.set(-cam.e,cam.a,0)
   scene.fog.density=cam.span?0:wide||cam.y>750?Math.min(.00046,.53/Math.max(1,cam.y-ground(cam.x,cam.z))):.00091
   if(sample)scene.fog.density*=.59
   sky.visible=!cam.span;sky.position.copy(camera.position)
   cars(cam);if(sample)still.sample(scene,camera,sample);else renderer.render(scene,camera)
  },
  project(x,y,z){point.set(x,y,z).project(camera);return point.z>1||point.z< -1?null:[(point.x+1)*innerWidth/2,(1-point.y)*innerHeight/2]},
  pick(x,y){ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},camera);return ray.intersectObjects(clickable.filter(mesh=>mesh.visible),false)[0]?.object.userData.poi}
 }
}
