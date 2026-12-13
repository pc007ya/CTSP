// Copernicus GLO-30 N24 E120. Local grid, cm. See README for processing & attribution.
export const relief=new URLSearchParams(globalThis.location?.search).get('terrain')==='1'
const width=431,height=521
let grid
export async function loadGround(){
 if(!relief||grid)return
 let r=await fetch('./dadu11.bin')
 if(!r.ok)throw Error('高程資料載入失敗')
 const g=new Int16Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
 if(g.length!==width*height)throw Error('高程資料長度異常')
 for(let i=0;i<g.length;i++)g[i]+=i%width?g[i-1]:15000
 grid=g
}
export function ground(x,z){
 if(!grid)return 0
 let u=Math.max(0,Math.min(429.9999,x*.1+130)),v=Math.max(0,Math.min(519.9999,z*.1+130))
 let a=Math.floor(u),b=Math.floor(v),i=b*width+a
 u-=a;v-=b
 return .01*(u+v<1?grid[i]*(1-u-v)+grid[i+1]*u+grid[i+width]*v:grid[i+width+1]*(u+v-1)+grid[i+1]*(1-v)+grid[i+width]*(1-u))
}
// Keep residential floors horizontal. One reference point per tower.
const pads={"3100": [588.89, 1958.73], "3101": [627.33, 1946.69], "3900": [669.13, 1948.88], "3901": [680.18, 1975.0], "3902": [651.93, 1971.95], "3200": [710.19, 1955.66], "3201": [745.21, 1959.58], "3202": [705.57, 1994.27], "3203": [739.83, 1997.57], "3300": [781.19, 1999.34], "3301": [820.75, 1967.54], "3302": [784.51, 1963.19], "3303": [816.95, 2003.24], "3400": [861.2, 1970.57], "3401": [902.36, 1974.55], "3402": [856.0, 2009.23], "3403": [899.04, 2011.73], "4000": [931.99, 1978.09], "4001": [958.64, 1981.86], "4002": [927.47, 2015.46], "4003": [954.33, 2018.2], "4100": [979.9, 1982.77], "4101": [1004.74, 1985.32], "4102": [976.42, 2014.57], "4103": [1002.05, 2017.37], "3500": [1043.75, 2001.14], "3600": [989.1825690755124, 2047.6792793397576], "3601": [1035.6036417861717, 2052.660039404446]}
export function slopeScene(parts,colors,T){
 if(!grid)return
 // Long triangles on roads and paths must follow the same height function as the car centres.
 for(let part of parts){
  let {layer:k,n,f,scale:s,v,indices,m}=part
  if(k===4||k===10||k>=33&&k<100||k>=300&&k<500||k===793){
   let xyz=[],faces=[],mats=[]
   function split(a,b,c,color,limit){
    const d=(u,w)=>(u[0]-w[0])**2+(u[2]-w[2])**2
    let ab=d(a,b),ac=d(a,c),bc=d(b,c)
    let len=Math.max(ab,ac,bc)
    if(len>limit){
     if(len===ac)[a,b,c]=[c,a,b]
     else if(len===bc)[a,b,c]=[b,c,a]
     const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]
     split(a,mid,c,color,limit);split(mid,b,c,color,limit)
    }else{
     let ix=xyz.length/3
     xyz.push(...a,...b,...c);faces.push(ix,ix+1,ix+2);mats.push(color)
    }
   }
   const vert=j=>[v[j]/s,v[j+n]/s,v[j+2*n]/s]
   for(let j=0;j<f;j++){
    let a=vert(indices[j*3]),b=vert(indices[j*3+1]),c=vert(indices[j*3+2])
    if((k===10||k===4)&&[a,b,c].some(([x,y,z])=>Math.abs(x)>1270||Math.abs(z)>1270))continue
    const lim=k>=100&&k<300||k===37||k===38?12:k>=300||k===10||k===4?32:21
    split(a,b,c,m[j],lim*lim)
   }
   n=part.n=xyz.length/3;part.f=mats.length
   part.indices=new Uint32Array(faces);part.m=new Uint16Array(mats)
   v=part.v=new Int32Array(n*3)
   for(let i=0;i<n;i++)for(let j=0;j<3;j++)v[i+n*j]=Math.round(xyz[i*3+j]*s)
  }
  const pad=pads[k] && ground(...pads[k])
  for(let j=0;j<n;j++){
   let x=v[j]/s,z=v[j+2*n]/s
   v[j+n]+=Math.round((pad??ground(x,z))*s)
  }
 }
 const idx=colors.length
 colors.push(new T.Color(0x83a86c))
 // Tiles stay separate for frustum culling on mobile.
 for(let x=0;x<430;x+=40)for(let z=0;z<520;z+=40){
  let w=Math.min(430-x,40)+1,h=Math.min(520-z,40)+1,n=w*h
  const v=new Int32Array(n*3),ix=[]
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   let p=j*w+i
   v[p]=(x+i-130)*1000;v[p+n]=grid[(z+j)*width+x+i]-29;v[p+n*2]=(z+j-130)*1000
   if(i&&j)ix.push(p-w-1,p-1,p-w,p,p-w,p-1)
  }
  parts.push({layer:999,n,f:ix.length/3,scale:100,v,indices:new Uint32Array(ix),m:new Uint16Array(ix.length/3).fill(idx)})
 }
}
