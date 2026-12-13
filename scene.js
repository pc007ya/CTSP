import * as T from './three.js'
export async function start(canvas,bytes){
 async function decode(packed,extra){
 
 const raw=await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const end=4+new DataView(raw).getUint32(0,true)
 const [palette,trees,segments]=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,end-4)))
 if(!extra)for(let tree of trees){let [x,z]=tree;if(Math.abs(z+44)<18&&x> -135)tree[1]=z> -44?-25:-64;if(Math.abs(x-75)<16)tree[0]=x>75?92:57}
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
  const swaps={G01:0x2a536f,G02:0x214866,G03:0x385e79,G04:0x1d4869,G05:0x29435f,G06:0x7196ae,G07:0x2d4259,L01:0x84aa66,L21:0x93b580,D02:0x83af6a,P05:0x5c6670,D06:0x596673,T09:0x346581}
  if(swaps[key])c.setHex(swaps[key])
  return c
 })

 const parts=segments.map(([layer,n,f,scale])=>({layer,n,f,scale,v:delta(n*3,n),indices:delta(f*3,f*3),m:extra?new Uint16Array(take(2*f).slice().buffer):take(f)}))
 return {parts,colors,trees}
 }
 const [old,district]=await Promise.all(['park.bin','xitun4.bin'].map(async(file,i)=>decode(bytes?bytes[i]:await (await fetch(new URL(file,location.href))).arrayBuffer(),i)))
 for(const part of district.parts)for(let i=0;i<part.m.length;i++)part.m[i]+=old.colors.length
 const parts=old.parts.concat(district.parts),colors=old.colors.concat(district.colors),trees=old.trees.filter(([x,z])=>!(x>660||z>625&&x>0)).concat(district.trees)
 const gl=canvas.getContext('webgl2',{antialias:true,powerPreference:'high-performance',alpha:true})
 if(!gl){
  const {software}=await import('./raster.js?v=4')
  return software(canvas,parts,trees,colors,T)
 }
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,powerPreference:'high-performance',alpha:true})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,1,.55,16000)
 const mobile=innerWidth<760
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
 const clickable=[],material=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})
 for(let {layer,n,f,scale,v,indices,m} of parts){
  let xyz=new Float32Array(f*9),col=new Uint8Array(f*9)
  for(let j=0;j<f*3;j++){
   let index=indices[j],i=j*3,c=colors[m[Math.floor(j/3)]]
   xyz[i]=v[index]/scale;xyz[i+1]=v[index+n]/scale;xyz[i+2]=v[index+2*n]/scale
   col[i]=Math.round(c.r*255);col[i+1]=Math.round(c.g*255);col[i+2]=Math.round(c.b*255)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(xyz,3));geo.setAttribute('color',new T.BufferAttribute(col,3,true))
  geo.computeVertexNormals();geo.computeBoundingBox()
  let mesh=new T.Mesh(geo,material)
  if(layer===799||layer===798)neighbors[layer-791]=mesh
  mesh.castShadow=![4,5,10].includes(layer);mesh.receiveShadow=true
  mesh.userData.poi=({1:0,2:0,3:1,7:3,17:3,8:2,18:2,9:4,25:5,26:6,27:7,28:8,29:9,30:10})[layer]
  if(mesh.userData.poi!==undefined)clickable.push(mesh)
  scene.add(mesh)
 }
 const floor=new T.Mesh(new T.PlaneGeometry(9500,9500),new T.MeshLambertMaterial({color:0x87ad73}))
 floor.rotation.x=-Math.PI/2;floor.position.y=-.11;floor.receiveShadow=true;scene.add(floor)
 let seed=35;function rng(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 const temp=new T.Object3D(),color=new T.Color()
 function mesh(geo,count,shadow=true){
  let ins=new T.InstancedMesh(geo,new T.MeshLambertMaterial({flatShading:true}),count)
  ins.castShadow=shadow;ins.receiveShadow=true;scene.add(ins);return ins
 }
 function place(ins,i,x,y,z,w,h,d,hex,angle=0){
  temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(0,angle,0);temp.updateMatrix()
  ins.setMatrixAt(i,temp.matrix);ins.setColorAt(i,color.setHex(hex))
 }
 const box=new T.BoxGeometry(),trunks=mesh(new T.CylinderGeometry(.085,.16,1,5),trees.length,false)
 const leaf=mesh(new T.IcosahedronGeometry(1,0),trees.length*4)
 const hues=[0x59974e,0x3d8458,0x80ac58,0x4b9261,0x6a9c47,0x8cb754,0x32765b,0x98b95c]
 trees.forEach(([x,z,h],j)=>{
  place(trunks,j,x,h*.29,z,h*.19,h*.58,h*.19,0x725644)
  let k=Math.floor(rng()*hues.length)
  for(let l=0;l<4;l++){
   let a=l*2.094+j,b=l===3?0:h*.185,r=h*(.21+rng()*.075)
   place(leaf,j*4+l,x+Math.cos(a)*b,h*(l===3?.79:.52+rng()*.12),z+Math.sin(a)*b,r,r*1.15,r,hues[l===3?(k+2)%8:k],a)
  }
 })
 // A distant soft skyline outside the model boundary.
 let blocks=mesh(box,850,false)
 for(let i=0;i<850;i++){
  let angle=rng()*6.283,r=1050+rng()*1170,h=12+rng()**3* 90
  let xx=Math.cos(angle)*r,zz=Math.sin(angle)*r;if(xx>-180&&zz>-235){xx+=165;zz+=3370}
  place(blocks,i,xx,h/2-1,zz,25+52*rng(),h,23+64*rng(),[0xaec1ca,0xb3bbbc,0xe2ddce,0xd3e2e3][i%4])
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
 const fleet=mesh(box,108,false),paints=[0xf7fafc,0x2760a2,0xe4e9ed,0x364355,0xf6f7f7,0xd34e39,0xf6c143]
 function cars(t){
  for(let i=0;i<36;i++){
   let side=i%2===0?1:-1,car=i%3===0,u=((i*131.8+t*(9+i%9))%1350)-675
   let x=car?u*side:75+side*(i%4<2?3.8:8),z=car?-44+side*6:-u*side
   let a=car?Math.PI/2:0,c=paints[i%7]
   place(fleet,i*3,x,.72,z,1.95,.95,4.6,c,a)
   place(fleet,i*3+1,x,1.35,z,1.76,.64,2.85,0x29455a,a)
   place(fleet,i*3+2,x,1.71,z,1.74,.12,2.33,c,a)
  }
  fleet.instanceMatrix.needsUpdate=true
 }
 let ray=new T.Raycaster(),point=new T.Vector3()
 return {
  resize(w,h){renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.6:1.4));renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w<h?54:44;camera.updateProjectionMatrix()},
  render(cam,t,wide){
   for(const [id,node] of Object.entries(neighbors))if(node.visible===(cam.facade===+id)){node.visible=cam.facade!==+id;renderer.shadowMap.needsUpdate=true}
   if(Math.hypot(cam.x-sun.target.position.x,cam.z-sun.target.position.z)>410){
    sun.target.position.set(Math.round(cam.x/320)*320,0,Math.round(cam.z/320)*320)
    sun.target.updateMatrixWorld()
    sun.position.copy(sun.target.position).add(new T.Vector3(390,610,175))
    renderer.shadowMap.needsUpdate=true
   }
   let fov=cam.fov||(innerWidth<innerHeight?54:44);if(fov!==camera.fov){camera.fov=fov;camera.updateProjectionMatrix()}
   camera.position.set(cam.x,cam.y,cam.z);camera.rotation.order='YXZ';camera.rotation.set(-cam.e,cam.a,0)
   scene.fog.density=wide?Math.min(.00046,.53/cam.y):.00091
   sky.position.copy(camera.position)
   cars(t);renderer.render(scene,camera)
  },
  project(x,y,z){point.set(x,y,z).project(camera);return point.z>1||point.z< -1?null:[(point.x+1)*innerWidth/2,(1-point.y)*innerHeight/2]},
  pick(x,y){ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},camera);return ray.intersectObjects(clickable,false)[0]?.object.userData.poi}
 }
}
