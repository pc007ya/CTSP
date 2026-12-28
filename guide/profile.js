// CTSP LM2. One triangulation for pavement, abutments, junctions and camera.
// The local GLO-30 grid is the one used by ../terrain.js. See ../README.md.
export const step=5
export function heights(raw,roads){
 const grid=new Int16Array(raw)
 if(grid.length!==911*521)throw Error('高程資料長度異常')
 for(let i=0;i<grid.length;i++)grid[i]+=i%911?grid[i-1]:15000
 const clamp=(x,m=1)=>Math.max(0,Math.min(x,m))
 function interp(x,z,s,f){
  const a=Math.floor(x/s)*s,b=Math.floor(z/s)*s,u=(x-a)/s,v=(z-b)/s
  return u+v<=1?f(a,b)*(1-u-v)+f(a+s,b)*u+f(a,b+s)*v:
   f(a+s,b+s)*(u+v-1)+f(a+s,b)*(1-v)+f(a,b+s)*(1-u)
 }
 function rawGrid(x,z){return grid[clamp(x/10+130,910)+911*clamp(z/10+130,520)]*.01}
 const ground=(x,z)=>interp(x,z,10,rawGrid)
 const spans=[[1375,1283],[1518,1516]].map(([key,opposite])=>{
  const p=roads[key][0],q=roads[opposite][0],mid=i=>p.at(i).map((v,k)=>(v+q.at(-1-i)[k])/2)
  const [x,z]=mid(0),[X,Z]=mid(-1),l=Math.hypot(X-x,Z-z),u=(X-x)/l,v=(Z-z)/l
  const point=(d,r=0)=>[x+d*u-r*v,z+d*v+r*u]
  const from=ground(...point(-20)),to=ground(...point(l+20))
  return {key,x,z,u,v,l,point,from,to}
 })
 function vertex(x,z){
  const h=ground(x,z)
  for(const b of spans){
   const d=(x-b.x)*b.u+(z-b.z)*b.v,r=Math.abs((z-b.z)*b.u-(x-b.x)*b.v)
   const f=clamp((36-r)/20)*clamp((35+Math.min(d,b.l-d))/20)
   if(f>0)return h+(b.from+(b.to-b.from)*clamp((d+20)/(b.l+40))-h)*f
  }
  return h
 }
 const y=(x,z)=>interp(x,z,step,vertex)
 return {y,vertex,ground,spans}
}
export function gridCell(x,z,n,vertex){
 const pos=[],uv=[],idx=[],w=n/step
 for(let j=0;j<=w;j++)for(let i=0;i<=w;i++){
  const X=x+i*step,Z=z+j*step,k=j*(w+1)+i
  pos.push(X,vertex(X,Z),Z);uv.push(i/w,j/w)
  if(i<w&&j<w)idx.push(k,k+w+1,k+1,k+w+2,k+1,k+w+1)
 }
 return {pos,uv,idx}
}
