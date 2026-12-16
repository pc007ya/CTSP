// Metres at the open A2 doorway. +u is right when facing the shop, +v is towards Fulin Rd.
export const shopId=118,slug='giant-liv'
export const door=[1072.41944,1898.11799],floor=.47
const nx=.963415180932,nz=.268013412258
export const heading=Math.atan2(nx,nz)
export function world(u,v){return [door[0]+u*nz+v*nx,door[1]-u*nx+v*nz]}
export function local(x,z){
 const dx=x-door[0],dz=z-door[1]
 return [dx*nz-dz*nx,dx*nx+dz*nz]
}
export const shop={
 name:'GIANT & Liv 捷安特中科店',short:'捷安特中科店',kind:'自行車門市 · 福林路',brand:'自行車',icon:'bike',
 address:'西屯區福林路 407 號 A 棟 A2 店鋪',info:'https://www.giant-bicycles.com/tw/ebike-test-store',
 copy:'福林路西側，景棠 J TOWN 一樓。從人行道經雙色招牌下方進店。門寬、陳設和室內尺度為估計。',x:door[0],z:door[1],y:6.8,a:heading,e:.01,r:12
}
export function shopMap(lots,landmarks){
 // Retain the shared building footprint as background and keep the 7-ELEVEN pin.
 const host=lots[1269]
 if(host?.[0][0][0]===974.3)host[1]=40.75
 landmarks[shopId]=[[[world(-10.65,.58),world(3.09,.58),world(3.09,-12),world(-10.65,-12)],5.1]]
}
export const shotNames=['正面','福林路','入口','鳥瞰']
export const cameraList=[[1071.43047,1901.67299,2.864,1.299466,-0.021,10.96,51],[1071.67154,1901.17955,3.3,1.762466,-0.028,14.78,40],[1072.35287,1898.61846,2.38,1.234466,-0.061,5.972,53],[1060.92006,1903.1501,13.237,1.789466,0.488,99.7,51]]
export function shopView(k,phone){
 let [x,z,y,a,e,r,fov]=cameraList[k]
 if(phone){
  fov=[97,91,84,93][k]
  r*=[1.48,1.39,1.1,1.31][k]
 }
 return {x,z,y,a,e,r,fov}
}
// Simplified measured-in-model clearance around walls, glazing, columns, racks and open door frames.
// A 26 cm body radius is included in the navigable parts of the shop and pavement.
export const fixtures=[[-8.46,-6.34,-6.78,-5.1],[-10.07,-9.62,-10.59,-6.36],[-10.1,-6.58,-11.79,-11.34],[-6.51,2.81,-11.81,-11.12],[1.4,2.71,-4.41,-3.22],[1.35,2.61,-6.62,-5.23],[1.41,2.7,-8.53,-7.32]]
export function canStand(u,v){
 if(!Number.isFinite(u+v))return false
 const street=u>=-9.53&&u<=2.10&&v>=.81&&v<=5.04
 const room=u>=-10.08&&u<=2.66&&v>=-11.44&&v<=-.66
 const opening=Math.abs(u)<=.83&&v>=-.7&&v<=.85
 if(!(street||room||opening))return false
 for(const [left,right,back,front] of fixtures)if(u>left-.26&&u<right+.26&&v>back-.26&&v<front+.26)return false
 return true
}
export function beginWalk(phone){
 const [x,z]=world(0,4.8)
 return {walk:true,x,z,y:floor+1.62,a:heading,e:-.07,fov:phone?88:72,facade:0,room:0}
}
export function step(f,side,front){
 const s=Math.sin(f.a-heading),c=Math.cos(f.a-heading)
 let [u,v]=local(f.x,f.z)
 const len=Math.hypot(side,front)
 if(!len||!Number.isFinite(len))return
 // Resolve one axis at a time in small increments so a wheel or slow frame cannot skip a wall.
 const n=Math.ceil(len/.045),du=(c*side-s*front)/n,dv=(-s*side-c*front)/n
 for(let i=0;i<n;i++){
  if(canStand(u+du,v))u+=du
  if(canStand(u,v+dv))v+=dv
 }
 const [x,z]=world(u,v)
 f.x=x;f.z=z
}
