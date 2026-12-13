import {readFileSync} from 'node:fs'
import {routes} from './lanes.js?v=15'
import {strict as assert} from 'node:assert'
globalThis.location=new URL('https://pc007ya.github.io/CTSP/?terrain=1')
globalThis.fetch=async()=>new Response(readFileSync('dadu11.bin'))
const {ground,loadGround}=await import('./terrain.js?v=16')
await loadGround()
let samples=0,max=0
for(const [v] of routes){
 for(let j=1;j<v.length;j++){
  const [x,z]=v[j-1],dx=v[j][0]-x,dz=v[j][1]-z,L=Math.hypot(dx,dz),n=Math.ceil(L)
  let y=ground(x,z)
  for(let i=1;i<=n;i++){
   let h=ground(x+dx*i/n,z+dz*i/n)
   assert(h>60&&h<350)
   max=Math.max(max,Math.abs(h-y)*n/L)
   y=h;samples++
  }
 }
}
console.log({samples,max})
assert(max<.15)
