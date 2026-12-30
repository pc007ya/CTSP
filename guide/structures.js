// Selected, unmodified CTSP layers, same channel order and pads as scene.js / terrain.js.
// Do not include distant layers or the flat 11000 parapets in place of the arch.
import * as T from '../three.js'
export async function unpack(url){
 const r=await fetch(new URL('../'+url,import.meta.url))
 if(!r.ok)throw Error('圖層未取得 '+url)
 return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
const pads={4900:[1914.6547065310845, 2543.324127665342],4901:[1875.610936151309, 2579.773873817152],4902:[1899.8119469485932, 2626.026561051406],5000:[1986.7932850611678, 2554.505607337505],5001:[1973.2450670933947, 2635.384812266199],5100:[1814.8934757220673, 2452.4715172049373],5101:[1844.045367045868, 2456.990060360127],4903:[1914.6547065310845, 2543.324127665342],5002:[1986.7932850611678, 2554.505607337505],4904:[1874.9883703365974, 2525.032551109289],5102:[1826.2577723398201, 2454.232983180689],5201:[1763.8504904135038, 2510.8420033326865],5202:[1825.11887217878, 2520.338602506304],5301:[2031.0003989042264, 2523.9158854416323],5700:[1914.6547065310845, 2543.324127665342],7100:[330, 2491],11200:[4431,483],11300:[4731,500],11501:[4315.5,51.1]}
export function nativeLayer(raw,keys,y,root){
 const end=4+new DataView(raw).getUint32(0,true)
 const [palette,trees,parts]=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,end-4)))
 const colors=palette.map(v=>new T.Color('#'+v))
 let offset=end
 function delta(n,batch){
  const s=new Uint8Array(raw,offset,4*n),a=new Int32Array(n)
  offset+=4*n
  for(let i=0;i<n;i++)a[i]=(i%batch?a[i-1]:0)+(s[i]|s[i+n]<<8|s[i+n*2]<<16|s[i+n*3]<<24)
  return a
 }
 for(const [id,n,f,k] of parts){
  if(!keys.includes(id)){offset+=12*n+14*f;continue}
  const v=delta(3*n,n),idx=delta(3*f,3*f),m=new DataView(raw,offset,2*f)
  offset+=2*f
  const pos=new Float32Array(9*f),col=new Float32Array(9*f)
  const pad=pads[id]&&y(...pads[id])
  for(let i=0;i<n;i++){
   const a=v[n+i]/k,t=pad==null?0:![4903,4904,5002,5102,5301,11300,11200,11501].includes(id)?1:T.MathUtils.clamp((a-.26)/(id===5301?4.8:4.12),0,1)
   v[n+i]+=Math.round(k*((pad||0)*t+(1-t)*y(v[i]/k,v[i+2*n]/k)))
  }
  for(let i=0;i<idx.length;i++){
   for(let j=0;j<3;j++)pos[3*i+j]=v[idx[i]+j*n]/k
   colors[m.getUint16(2*Math.floor(i/3),true)].toArray(col,i*3)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('color',new T.BufferAttribute(col,3))
  geo.computeVertexNormals()
  const item=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  item.name='CTSP '+id;item.receiveShadow=item.castShadow=true;root.add(item)
 }
 return trees
}
// 福安橋. Proportions approximated from city photos 1534971 / 1376796.
// The twin OSM road axes set alignment. No surveyed deck, cable pitch or lighting plan.
export function fuan(root,b,y){
 const xyz=(t,r,h)=>{
  const [x,z]=b.point(t*b.l,r)
  return new T.Vector3(x,y(x,z)+h,z)
 }
 const groups={},up=new T.Vector3(0,1,0)
 const beam=(a,c,w,d,mat)=>{
  const axis=c.clone().sub(a)
  const matrix=new T.Matrix4().compose(a.clone().lerp(c,.5),new T.Quaternion().setFromUnitVectors(up,axis.clone().normalize()),new T.Vector3(w,axis.length()+.025,d))
  ;(groups[mat]??=[]).push(matrix)
 }
 const h=t=>.25+18*4*t*(1-t)
 for(const sign of [-1,1]){
  const r=sign*10.3,s=sign*9.24
  for(let i=0;i<44;i++)beam(xyz(i/44,r,h(i/44)),xyz((i+1)/44,r,h((i+1)/44)),.85,.93,'rib')
  for(let i=1;i<16;i++){
   const t=i/16
   beam(xyz(t,r,h(t)),xyz(t,s,.45),.072,.072,'tie')
   if(i<15)beam(xyz(t,r,h(t)),xyz(t+1/16,s,.45),.077,.077,'wire')
  }
  for(const [a,w,mat] of [[.18,.43,'base'],[.5,.085,'base'],[1.16,.1,'rail']])beam(xyz(0,s,a),xyz(1,s,a),w,w,mat)
  for(let i=0;i<=160;i++)beam(xyz(i/160,s,.40),xyz(i/160,s,1.16),.065,.065,'rail')
 }
 for(let i=2;i<=14;i+=2){
  const t=i/16
  beam(xyz(t,-10.3,h(t)),xyz(t,10.3,h(t)),.68,.74,'rib')
 }
 beam(xyz(0,0,.12),xyz(1,0,.12),.34,.34,'base')
 const mat={rib:0x9db7ce,tie:0x879db1,wire:0xc78532,base:0xc9c4b9,rail:0xeee1be}
 const lights={rib:0x4764de,tie:0x526f85,wire:0xffbc4a,base:0x484554,rail:0xffba53}
 const glow=[]
 for(const [k,a] of Object.entries(groups)){
  const m=new T.MeshLambertMaterial({color:mat[k],emissive:lights[k],emissiveIntensity:0})
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),m,a.length)
  a.forEach((v,i)=>mesh.setMatrixAt(i,v));mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh)
  glow.push(m)
 }
 const plate=document.createElement('canvas');plate.width=512;plate.height=145
 const c=plate.getContext('2d')
 c.fillStyle='#e1ccb0';c.fillRect(0,0,512,145);c.fillStyle='#204660';c.fillRect(6,6,500,133)
 c.fillStyle='#ffdf91';c.font='bold 105px sans-serif';c.textAlign='center';c.fillText('福 安 橋',256,110)
 const map=new T.CanvasTexture(plate);map.colorSpace=T.SRGBColorSpace
 for(const [t,s] of [[.125,-1],[.875,1]]){
  const p=new T.Mesh(new T.PlaneGeometry(4.3,1.22),new T.MeshBasicMaterial({map}))
  p.position.copy(xyz(t,0,h(t)+.86));p.lookAt(xyz(t+s*.12,0,h(t)+.86));root.add(p)
 }
 return night=>glow.forEach(m=>m.emissiveIntensity=night?.88:0)
}
