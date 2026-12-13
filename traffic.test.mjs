import {routes} from './lanes.js?v=15'
import {network,plans} from './traffic.js'
import assert from 'node:assert/strict'
assert.equal(routes.length,32)
assert.equal(plans.length,17)
for(const [path,speed,signals] of routes){
 let prev=0
 const length=path.slice(1).reduce((sum,[x,z],i)=>sum+Math.hypot(x-path[i][0],z-path[i][1]),0)
 for(const [node,phase,start,end] of signals){
  assert(plans[node].times[phase])
  assert(start>prev+2.27 && start<end && end<length, 'stop line outside available approach')
  prev=end
 }
}
const net=network()
const issues={}
let pairs=0,count=0,max=0,min=1000
const rect=(c,u,v)=>Math.abs(u*Math.sin(c.a)+v*Math.cos(c.a))*c.length/2+Math.abs(u*Math.cos(c.a)-v*Math.sin(c.a))*c.width/2
function check(a,b){
 const x=b.x-a.x,z=b.z-a.z
 if(Math.abs(x)>6||Math.abs(z)>6)return
 pairs++
 let sep=-Infinity
 for(let c of [a,b]){
  let u=Math.sin(c.a),v=Math.cos(c.a)
  for(let [s,t] of [[u,v],[v,-u]])sep=Math.max(sep,Math.abs(x*s+z*t)-rect(a,s,t)-rect(b,s,t))
 }
 min=Math.min(min,sep)
 if(sep<0){count++;let p=[a.i,b.i].sort().join("-");issues[p]=(issues[p]||0)+1}
}
for(let j=0;j<20*3600;j++){
 net.step()
 let cars=net.positions().sort((a,b)=>a.x-b.x)
 max=Math.max(max,cars.length)
 for(let i=0;i<cars.length;i++)for(let k=i+1;k<cars.length&&cars[k].x-cars[i].x<6;k++)check(cars[i],cars[k])
}
console.log(plans.map(p=>p.cycle),net.stats,{pairs,count,min,max,issues})
assert.equal(count,0)
assert.equal(net.stats.violations,0)
assert(net.stats.entries>1000&&net.stats.stops>200&&net.stats.exits>700)
