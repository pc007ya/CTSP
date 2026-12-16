import {strict as assert} from 'node:assert'
import {fixtures,shopId,shop,slug,door,world,local,step,canStand,beginWalk,heading,shopMap} from './giant-liv.js?v=182'
import {readFileSync as read} from 'node:fs'
const map=JSON.parse(read('streets17.json'))
const old74=JSON.stringify(map.landmarks[74])
shopMap(map.lots,map.landmarks)
assert.equal(JSON.stringify(map.landmarks[74]),old74)
assert.equal(shopId,118)
assert.equal(slug,'giant-liv')
assert.equal(map.landmarks[118][0][0].length,4)
assert.deepEqual(world(0,0),door)
const uv=f=>local(f.x,f.z)
for(const phone of [false,true]){
 const f=beginWalk(phone)
 assert(uv(f)[1]>4)
 for(let i=0;i<91;i++)step(f,0,.1)
 assert(Math.abs(uv(f)[1]+4.3)<1e-5)
 f.a=heading+Math.PI
 step(f,0,8.8)
 assert(uv(f)[1]>4.4)
 for(const u of [-9,-3.73,-1.12,-.95,.95,1.2,2.3]){
  const p=beginWalk(phone)
  step(p,u,0)
  step(p,0,50)
  assert(uv(p)[1]>.8,'window, jamb and column must block '+u)
 }
 const g=beginWalk(phone)
 step(g,0,99);assert(uv(g)[1] < -4 && uv(g)[1]>=-11.45)
 step(g,-50,0);assert(uv(g)[0]>=-10.09)
 step(g,50,0);assert(uv(g)[0]<=2.67)
 assert(!canStand(2.28,.85)&&!canStand(-9.7,.85))
 for(const [l,r,b,t] of fixtures)assert(!canStand((l+r)/2,(b+t)/2))
 for(let i=0;i<1200;i++){
  f.a=i*1.573
  step(f,Math.cos(i),2*Math.sin(i*.41));assert(canStand(...uv(f)))
 }
}
console.log('Doorway, both directions, glazing, posts, jambs, rack, walls and slide collision OK')
