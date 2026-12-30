import {pavementTexture,cpuRasterizer} from './pavement.js'
import {edgeLayer} from './sidewalk.js?v=city3'
import {pavementWindow} from './city-batch.js?v=city3'
import {paintPlaza} from './plaza.js'
import {streetGround,streetFinish} from './exchange.js'
import {avenue} from './avenue.js'
import {bankVertex,paintBase} from './fudun.js'
// Street display only. Never mutate lots, route, traffic graph or ground heights.
import * as T from '../three.js'
import {envelope,wallCoords} from './cladding.js'
import {gridCell,step} from './profile.js'
const clamp=(n,min=0,max=1)=>Math.min(max,Math.max(min,n))
const dist=([x,z],[a,b])=>Math.hypot(x-a,z-b)
const at=([x,z],[a,b],t)=>[x+(a-x)*t,z+(b-z)*t]
function near([x,z],p){
 let best=Infinity,edge
 for(let i=1;i<p.length;i++){
  const [a,b]=p[i-1],[c,d]=p[i],u=c-a,v=d-b,l=Math.hypot(u,v)
  if(l<.001)continue
  const t=clamp(((x-a)*u+(z-b)*v)/(l*l))
  const D=Math.hypot(a+t*u-x,b+t*v-z)
  if(D<best){best=D;edge=[a,b,-v/l,u/l]}
 }
 return [best,edge]
}
// Trim only the display shells that conflict with LM1's modeled road width.
const overlaps={2032:1294,2049:1482,2134:1294,2138:1294,2139:1294,2165:1912,2166:1912,2209:1900}
export function outline(q,roads){
 let p=q.p
 if(!q.land&&!q.new&&overlaps[q.id]){
  const [line,w]=roads[overlaps[q.id]]
  for(let i=1;i<line.length;i++){
   const [D,e]=near(q.c,line.slice(i-1,i+1))
   if(!e||D>q.r+w/2+.3)continue
   const [x,z,u,v]=e,d=([a,b])=>(a-x)*u+(b-z)*v,sign=Math.sign(d(q.c))||1
   const clipped=[]
   for(let j=0;j<p.length;j++){
    const a=p[j],b=p[(j+1)%p.length],da=d(a)*sign-w*.5-.06,db=d(b)*sign-w*.5-.06
    if(da>=0)clipped.push(a)
    if((da>=0)!==(db>=0))clipped.push(at(a,b,da/(da-db)))
   }
   p=clipped
  }
 }
 return p.length>1&&dist(p[0],p.at(-1))<.001?p.slice(0,-1):p
}
export function onRoad(pt,roads){
 return roads.some(q=>dist(pt,q.c)<q.r+q.w/2+1&&near(pt,q.p)[0]<q.w*.5+.48)
}
export const size=150
const gradeSeparated=/高速公路|交流道|快速公路/
export const atGrade=(q,db)=>![1258,1259].includes(q.index)&&!gradeSeparated.test(db.roads[q.index][2])
export function reliefMap({db,blocks,green,roads,trees,terrain,gl}){
 const asphalt='#626972',S=7,P=7,N=size*S+2*P
 const streets=roads.filter(q=>atGrade(q,db))
 const stock=blocks.filter(q=>![49,50,51,52,53,57,71,112,113,115].includes(q.land))
 const {y}=terrain,sampleTerrain=bankVertex(terrain.vertex,green,roads)
 // Keep native tree order and tints. Only sourced, separated street additions.
 trees=trees.concat(avenue)
 const kerbs=edgeLayer({db,streets,stock,trees,green,y,size})
 // Bins keep original record order and ownership, even at a negative grid edge.
 const byTile=new Map()
 function bin([x,z]){
  const key=Math.floor(x/size)+':'+Math.floor(z/size)
  if(!byTile.has(key))byTile.set(key,{trees:[],lots:[]})
  return byTile.get(key)
 }
 for(const q of stock)bin(q.c).lots.push(q)
 for(const t of trees)bin(t).trees.push(t)
 const noise=document.createElement('canvas');noise.width=noise.height=128
 const pen=noise.getContext('2d'),pic=pen.createImageData(128,128)
 let seed=42
 for(let i=0;i<pic.data.length;i+=4){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  pic.data[i]=pic.data[i+1]=pic.data[i+2]=seed>>>24;pic.data[i+3]=8
 }
 pen.putImageData(pic,0,0)
 // Reuse a small pool of full-resolution pavement maps when changing streets.
 // Only store the immutable geometry and material, never an instance
 // buffer or tile. forest.dispose owns cleanup when the walk closes.
 // CPU path shares one painter. Retain the full native texture on unknown
 // or accelerated renderers. Nothing here reads back the WebGL framebuffer.
 const scratch=gl&&cpuRasterizer(gl)?document.createElement('canvas'):null
 if(scratch)scratch.width=scratch.height=N
 const shapes=[]
 const available=new Map()
 function discard(tex){
  tex.dispose()
  if(tex.isDataTexture){tex.mipmaps.length=0;tex.image.data=null}
  else tex.image.width=tex.image.height=1
 }
 function clearPool(){
  for(const tex of available.values())discard(tex)
  available.clear();shapes.length=0
 }
 function pavement(root,x,z,close){
  // World UV apron around each tile prevents cracks at mip boundaries.
  const texture=()=>{
  const id=x+':'+z
  const hit=available.get(id)
  if(hit){available.delete(id);return hit}
  const spare=available.size?available.values().next().value:null
  if(spare)available.delete(available.keys().next().value)
  const cv=scratch||spare?.image||document.createElement('canvas')
  if(!scratch&&!spare)cv.width=cv.height=N
  const c=cv.getContext('2d',{alpha:false,willReadFrequently:!!scratch})
  c.resetTransform();c.setLineDash([]);c.fillStyle='#c9c6b9';c.fillRect(0,0,N,N)
  c.setTransform(S,0,0,S,P-x*S,P-z*S);c.lineJoin=c.lineCap='round'
  function trace(p,w,col,dash=[]){
   if(p.length<2)return
   c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length;i++)c.lineTo(...p[i])
   if(w){c.lineWidth=w;c.strokeStyle=col;c.setLineDash(dash);c.stroke()}
   else{c.fillStyle=col;c.fill()}
  }
  streetGround(trace,x,z,db.roads)
  for(const q of green)if(close(q)){
   // Fade a narrow inner band within the mapped water. Retain the original
   // Fudun treatment below. The path and the elevation mesh do not move.
   if(q.color==='#85c4dd'||q.color==='#94cede'){
    c.save()
    trace(q.p,0,q.color==='#85c4dd'?'#6a999f':'#79a8ad')
    c.clip()
    trace(q.p,5,'#b8b59147');trace(q.p,1.8,'#a8a07880')
    c.restore()
   }else trace(q.p,0,q.color)
  }
  // Desaturate the existing water fill locally. Blend at the boundary, with a
  // soft, clipped bank stroke. No extra stream, buildings or new alignments.
  if(x<=3030&&x+size>=2890&&z<=2610&&z+size>=2460&&green[151]?.color==='#85c4dd'){
   const water=green[151].p
   c.save()
   const fade=c.createRadialGradient(2960,2536,32,2960,2536,69)
   fade.addColorStop(0,'#709999');fade.addColorStop(1,'#70999900')
   trace(water,0,fade);c.clip()
   for(const [width,rgb]of [[6,'#8d9274'],[3,'#aca999']]){
    const edge=c.createRadialGradient(2960,2536,32,2960,2536,69)
    edge.addColorStop(0,rgb);edge.addColorStop(1,rgb+'00')
    trace(water,width,edge)
   }
   c.restore();paintBase(db,trace)
  }
  paintPlaza(trace,x,z)
  const rr=streets.filter(close)
  for(const [d,col] of [[.94,'#85857d'],[.70,'#c2c0b3'],[.36,'#a59f92'],[.16,'#444c51'],[0,asphalt]]){
   for(const q of rr)trace(q.p,q.w+d,col)
  }
  function offset(p,r){
   return p.map(([a,b],i)=>{
    const [u,v]=p[Math.max(0,i-1)],[U,V]=p[Math.min(i+1,p.length-1)],l=Math.hypot(U-u,V-v)||1
    return [a-(V-v)*r/l,b+(U-u)*r/l]
   })
  }
  c.lineCap='butt'
  for(const {p,index,w} of rr){
   if(index===1372){ // 福星路 2024 street work. Stop before intersections.
    for(const s of [-1,1]){
     for(const line of [p.slice(1,4),p.slice(7,-2)]){
      trace(offset(line,s*(w/2-.75)),1.5,'#49896e')
      trace(offset(line,s*(w/2-1.5)),.16,'#f2efe2')
      trace(offset(line,s*(w/2-.1)),.16,'#c05548')
      trace(offset(line,s*.19),.15,'#efbc49')
     }
    }
   }
   if(index===1375||index===1283){
    trace(offset(p,-w*.5+.42),.16,'#fdc14c')
    trace(offset(p,w*.5-.25),.16,'#eeeade')
    trace(p,.15,'#f7f4eb',[4,6])
   }
  }
  streetFinish(trace,offset,x,z,db.roads,asphalt)
  // Foot of each shell has contact shading. No image assets or inferred extra lots.
  for(const q of stock)if(close(q)&&q.p.length>=3&&!q.land)trace(outline(q,db.roads),.92,'#20293232')
  // World-lock the texture at tile seams, including the 1 m mip apron.
  c.resetTransform();c.translate(P-x*S,P-z*S)
  c.fillStyle=c.createPattern(noise,'repeat');c.fillRect(x*S-P,z*S-P,N,N)
  const map=scratch?pavementTexture(c,N,spare):spare||new T.CanvasTexture(cv);map.needsUpdate=true;map.colorSpace=T.SRGBColorSpace;map.flipY=false
  map.anisotropy=4;map.offset.setScalar(P/N);map.repeat.setScalar(size*S/N)
  return map
  }
  // Generate a padded tile exactly once. Read the centre out of it instead
  // of interpolating 961 duplicate elevations during a cell transition.
  const halo=gridCell(x-step,z-step,size+step*2,sampleTerrain)
  const stride=size/step+3
  const vertex=(X,Z)=>halo.pos[3*((1+(Z-z)/step)*stride+1+(X-x)/step)+1]
  const g=new T.BufferGeometry(),{pos,uv,idx}=gridCell(x,z,size,vertex)
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx)
  // Shared normals need all six adjacent triangles, including the next cell.
  // Only the centre grid is uploaded. UVs, vertex heights and indices are immutable.
  const h=new T.BufferGeometry()
  h.setAttribute('position',new T.Float32BufferAttribute(halo.pos,3));h.setIndex(halo.idx)
  h.computeVertexNormals()
  const w=size/step+1,normals=new Float32Array(w*w*3)
  for(let row=0;row<w;row++){
   const j=((row+1)*(w+2)+1)*3
   normals.set(h.attributes.normal.array.subarray(j,j+w*3),row*w*3)
  }
  g.setAttribute('normal',new T.BufferAttribute(normals,3))
  g.computeBoundingBox()
  const material=new T.MeshLambertMaterial()
  const mesh=new T.Mesh(g,material)
  mesh.name='ground';mesh.receiveShadow=true;root.add(mesh)
  mesh.userData.recycle=()=>{
   const map=material.map
   material.map=null
   if(!map)return
   available.set(x+':'+z,map)
   if(available.size>5){
    const [key,old]=available.entries().next().value
    available.delete(key);discard(old)
   }
  }
  const within=pavementWindow(g)
  mesh.userData.reclaim=()=>{
   if(!mesh.visible||material.map)return
   const key=x+':'+z
   if(available.has(key)){
    material.map=available.get(key);available.delete(key)
    material.needsUpdate=true
   }
  }
  mesh.userData.mark=frustum=>{
   mesh.visible=within(frustum)
   if(!mesh.visible&&material.map)mesh.userData.recycle()
  }
  mesh.userData.prepare=()=>{
   if(mesh.visible&&!material.map){
    material.map=texture()
    material.needsUpdate=true
   }
   return mesh.visible
  }
 }
 function shells(root,lots){
  const xyz=[],uv=[],colors=[],tmp=new T.Color()
  const tri=(a,b,c,col,shade=1)=>{
   xyz.push(...a,...b,...c);tmp.setHex(col).multiplyScalar(shade)
   for(let i=0;i<3;i++)colors.push(tmp.r,tmp.g,tmp.b)
  }
  const quad=(a,b,c,d,col,s=1)=>{tri(a,b,c,col,s);tri(a,c,d,col,s)}
  const palette=[0xccc7b9,0xb6b7b4,0xebddca,0xc3cbd0,0xd5c8ba,0xdaccb6,0xbbb8ad]
  for(const q of lots){
   const p=outline(q,db.roads)
   if(p.length<3)continue
   const roof=y(...q.c)+q.height,paint=palette[q.id%palette.length]
   const commercial=near(q.c,db.roads[1372][0])[0]<24&&q.height>4
   const pt=(a,H)=>[a[0],H,a[1]]
   for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length],h1=y(...a),h2=y(...b)
    if(a[0]===b[0]&&a[1]===b[1])continue // shared centimetre-rounded vertex
    const A=pt(a,h1-1.8),B=pt(b,h2-1.8)
    const band=(lo,hi,col,s)=>quad(pt(a,lo),pt(b,lo),pt(b,hi),pt(a,hi),col,s)
    const bot=Math.min((h1+h2)/2+(commercial?2.85:.45),roof)
    quad(A,B,pt(b,bot),pt(a,bot),commercial?0x4d6268:paint,.63)
    if(roof>bot){
     const offset=xyz.length
     band(bot,roof,paint,1)
     if(!commercial&&!q.land&&((q.c[0]>=2820&&q.c[1]<=2640)||(q.c[0]>=60&&q.c[0]<370&&near(q.c,db.roads[659][0])[0]<74))){
      while(uv.length<offset)uv.push(0)
      wallCoords(uv,bot,roof,(h1+h2)/2,roof,dist(a,b)*[1,.84,1.12,.94][q.id%4])
     }
    }
    if(commercial&&roof>bot+1){
     // Freestanding ground-floor glazing, lintel and abstract bays on the public commercial strip.
     const type=q.id%4
     const length=dist(a,b),bays=Math.max(1,Math.round(length/[3.4,4.1,3.1,3.75][type]))
     const glass=[0x57737c,0x49606b,0x667577,0x4d6665][type]
     const gap=[.15,.23,.11,.18][type],sash=[.50,.57,.40,.50][type]
     if(length<.35)continue
     const u=(a[1]-b[1])/length,v=(b[0]-a[0])/length
     const normal=Math.sign((a[0]-q.c[0])*u+(a[1]-q.c[1])*v)||1
     function panel(lo,hi,start,end,w,col){
      const out=t=>{const [x,z]=at(a,b,t);return [x+u*w*normal,z+v*w*normal]}
      const l=out(start),r=out(end)
      quad(pt(l,lo),pt(r,lo),pt(r,hi),pt(l,hi),col)
     }
     panel(bot,bot+.64,0,1,.08,[0x50767a,0x9b5348,0xa88955,0xb8b8af][q.id%4])
     for(let j=0;j<bays;j++){
      const left=j/bays
      panel(bot-3.5,bot,left,left+.09/bays,.085,0xbbb8ae)
      panel(bot-2.5,bot-.17,left+.1/bays,left+.94/bays,.045,glass)
      panel(bot-2.5,bot-.17,left+.5/bays,left+.52/bays,.085,0x394850)
      for(let h=bot+1.2;h+1.16<roof;h+=3.18){
       panel(h,h+1.04,left+gap/bays,left+(1-gap)/bays,.06,glass)
       panel(h-.08,h,left+.11/bays,left+.89/bays,.12,0x8c8c86)
       panel(h,h+1.04,left+(sash-.012)/bays,left+(sash+.012)/bays,.11,0x9facad)
      }
     }
    }
   }
   for(const [a,b,c] of T.ShapeUtils.triangulateShape(p.map(v=>new T.Vector2(...v)),[]))tri(pt(p[a],roof),pt(p[b],roof),pt(p[c],roof),0xaaa9a6)
  }
  if(!xyz.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
  while(uv.length<xyz.length)uv.push(0)
  g.setAttribute('wallUV',new T.Float32BufferAttribute(uv,3))
  // Use existing bays only. Sill, mullions and reflected sky are generic
  // material cues. No building enlargement, signs, photography or added maps.
  const material=envelope(),baseShader=material.onBeforeCompile
  material.onBeforeCompile=s=>{
   baseShader(s)
   s.fragmentShader=s.fragmentShader.replace('vec3 finish=mix(cladding,glass,pane*.88);',`
    float inset=min(min(uv.x-.15,.85-uv.x),min(uv.y-.22,.7-uv.y));
    float rim=smoothstep(-.026,-.016,inset)*(1.-smoothstep(-.008,.006,inset));
    float sill=smoothstep(.158,.174,uv.y)*(1.-smoothstep(.204,.226,uv.y))*step(.126,uv.x)*step(uv.x,.874);
    float fade=1.-smoothstep(25.,70.,length(vViewPosition));
    float head=smoothstep(.56,.70,uv.y);
    // The schematic bays follow the existing wall UV, with no new storefronts.
    float reveal=smoothstep(.62,.70,uv.y)*step(uv.y,.71);
    float tie=1.-smoothstep(.006,.022,abs(uv.x-.50));
    float lip=smoothstep(.172,.193,uv.y)*step(uv.y,.219);
    vec3 facade=cladding*(1.-.41*rim*fade+.18*sill*fade-.13*lip*fade);
    vec3 glazing=glass*(1.-.43*head*fade+.07*step(.5,uv.x)-.14*reveal*fade-.10*tie*fade+.13*fade*uv.y);
    vec3 finish=mix(facade,glazing,pane*.89);
   `)
  }
  material.customProgramCacheKey=()=>'CTSP streets wall 2'
  const item=new T.Mesh(g,material)
  item.receiveShadow=item.castShadow=true;root.add(item)
 }
 function grove(root,local,close){
  const rr=streets.filter(close),chosen=local.filter(p=>!onRoad(p,rr))
  if(!chosen.length)return
  for(const crown of [false,true]){
   const key=+crown
   if(!shapes[key]){
    const geometry=crown?new T.IcosahedronGeometry(1,1):new T.CylinderGeometry(.075,.13,1,6),material=new T.MeshLambertMaterial({color:crown?0xffffff:0x645142})
    if(crown){
     const p=geometry.attributes.position
     for(let j=0;j<p.count;j++){
      const x=p.getX(j),z=p.getZ(j),Y=p.getY(j)
      const f=1+.11*Math.cos(x*7+Y*4)*Math.sin(10*z-Y*9)+.07*Math.cos(z*8+x*7-Y)
      p.setXYZ(j,x*f,Y*f,z*f)
     }
     // One baked colour per crown vertex. Smooth the silhouette lighting while
     // keeping the original outer envelope, location, count and vertex count.
     const normals=geometry.attributes.normal,shade=new Float32Array(p.count*3)
     const v=new T.Vector3()
     for(let j=0;j<p.count;j++){
      v.fromBufferAttribute(p,j).normalize()
      normals.setXYZ(j,v.x,v.y,v.z)
      const tone=.88+.22*v.y+.08*Math.sin(v.x*5+v.z*6)
      shade.set([tone*.99,tone,tone*.96],j*3)
     }
     geometry.setAttribute('color',new T.BufferAttribute(shade,3));material.vertexColors=true
    }
    shapes[key]=[geometry,material]
   }
   const mesh=new T.InstancedMesh(...shapes[key],chosen.length)
   const o=new T.Object3D()
   chosen.forEach(([x,z,h,r=1],i)=>{
    o.position.set(x,y(x,z)+h*(crown?.71:.26),z)
    o.rotation.y=x;o.scale.set(...(crown?[h*.34*r,h*.33,h*.3*r]:[1,h*.61,1]))
    o.updateMatrix();mesh.setMatrixAt(i,o.matrix)
    if(crown)mesh.setColorAt(i,new T.Color([0x536e44,0x6f8844,0x467658,0x79894c][i%4]))
   })
   mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
  }
 }
 const build=(i,j)=>{
  const x=i*size,z=j*size,local=bin([x,z])
  const close=q=>Math.abs(q.c[0]-x-size/2)<size/2+q.r+20&&Math.abs(q.c[1]-z-size/2)<size/2+q.r+20
  const group=new T.Group()
  pavement(group,x,z,close);shells(group,local.lots);grove(group,local.trees,close)
  kerbs(group,i,j,close)
  return group
 }
 build.clearPool=clearPool
 build.end=()=>{if(scratch)scratch.width=scratch.height=1}
 return build
}
