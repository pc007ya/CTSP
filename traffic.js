import {ground,relief,loadGround,slopeScene} from './terrain.js?v=17'
import {routes,lamps} from './lanes.js?v=17'
// Fixed-step, one queue per path. Each movement has its own receiving lane.
const dt=.05, half=2.27, gap=2*half+2.1
const paths=routes.map(([v,s,g,h])=>{
 let d=[0]
 for(let i=1;i<v.length;i++)d.push(d[i-1]+Math.hypot(v[i][0]-v[i-1][0],v[i][1]-v[i-1][1]))
 function at(u){
  let j=1
  while(j<d.length-1&&u>d[j])j++
  const t=(u-d[j-1])/(d[j]-d[j-1]),[x,z]=v[j-1],[X,Z]=v[j]
  return [x+(X-x)*t,z+(Z-z)*t]
 }
 return {d:d.at(-1),s,g,h,at}
})
// Estimated arrivals per hour, protected phases and distance-dependent clearance.
export const plans=[[720,400,360],[580,270],[640,450],...Array.from({length:14},(_,i)=>i===0||i===1?[700,380]:[530,460])].map((flow,node)=>{
 const times=flow.map((q,i)=>{
  const runs=paths.flatMap(p=>p.g.filter(([n,k])=>n===node&&k===i).map(a=>(a[3]-a[2]+2*half)/p.s))
  return [Math.max(10,Math.ceil(49*q/flow.reduce((a,b)=>a+b))),3,Math.max(2,Math.ceil(Math.max(...runs))-2)]
 })
 return {times,cycle:times.flat().reduce((a,b)=>a+b)}
})
export function network(){
 let tick=0,serial=0
 const queues=paths.map(()=>[]),next=paths.map((p,i)=>1+i%4),stats={entries:0,violations:0,stops:0,exits:0}
 const lights=plans.map((p,i)=>({i,phase:0,stage:0,left:p.times[0][0]*20}))
 function light(node,phase){
  const l=lights[node],p=plans[node].times
  if(phase===l.phase&&l.stage<2)return [l.stage,Math.ceil(l.left/20)]
  let t=l.left/20
  for(let j=l.stage+1;j<3;j++)t+=p[l.phase][j]
  for(let k=(l.phase+1)%p.length;k!==phase;k=(k+1)%p.length)t+=p[k][0]+p[k][1]+p[k][2]
  return [2,Math.ceil(t)]
 }
 function add(i,s){
  const p=paths[i]
  queues[i].push({i,s,v:0,id:serial++,length:4.54,width:1.91,cruise:p.s*(1-(serial%5)*.028),brake:false})
 }
 for(let i=0;i<paths.length;i++){
  let p=paths[i]
  for(let s=p.d-16-i*2;s>0;s-=46+(serial*13%39)){
   if(p.g.some(([,k,u,v])=>s>u-6&&s<v+10))continue
   add(i,s)
  }
 }
 function occupied(node,phase){
  return paths.some((p,i)=>p.g.some(([n,k,u,v])=>node===n&&phase===k&&queues[i].some(c=>c.s+half>u&&c.s-half<v)))
 }
 function step(){
  tick++
  for(let l of lights){
   if(--l.left>0)continue
   if(l.stage===2&&occupied(l.i,l.phase)){l.left=1;continue}
   const t=plans[l.i].times
   if(++l.stage===3){l.stage=0;l.phase=(l.phase+1)%t.length}
   l.left=t[l.phase][l.stage]*20
  }
  for(let i=0;i<paths.length;i++){
   const p=paths[i],q=queues[i]
   if(tick>=next[i]&&(!q.length||q.at(-1).s>16)){
    add(i,0);next[i]=tick+(i<4?132:i<8?251:i<12?124:i<16?165:i<18?118:160)+serial*7%48
   }
   let leader
   for(const c of q){
    let limit=leader?leader.s-gap:Infinity
    for(let [n,k,u,v] of p.g){
     if(c.s+half>u)continue
     let l=lights[n]
     if(l.phase!==k||l.stage!==0||l.left*dt<.2)limit=Math.min(limit,u-half-.72)
     if(c.s+half<u&&leader&&leader.s<v+gap&&leader.v<.8&&leader.s>u)limit=Math.min(limit,u-half-.72)
     break
    }
    let dist=Math.max(0,limit-c.s)
    let desired=Math.min(c.cruise,Math.sqrt(2*3.1*dist),dist*1.55)
    let v=Math.min(c.v+dt*2.55,Math.max(c.v-4.6*dt,desired),dist/dt)
    c.brake=v<c.v-.02||v<.5
    if(c.v>=.1&&v<.1)stats.stops++
    let s=c.s+dt*v
    for(const [n,k,u] of p.g)if(c.s+half<=u&&s+half>u){
     stats.entries++
     if(lights[n].phase!==k||lights[n].stage===2)stats.violations++
    }
    c.s=s;c.v=v;leader=c
   }
   if(q.length&&q[0].s>=p.d){q.shift();stats.exits++}
  }
 }
 function positions(){
  let a=[]
  for(let i=0;i<paths.length;i++)for(let c of queues[i]){
   const p=paths[i],[x,z]=p.at(c.s),[u,v]=p.at(c.s-1.2),[r,s]=p.at(c.s+1.2)
   c.x=x;c.z=z;c.y=(p.h<0?.38+10*Math.max(0,Math.min(1,(x-3562)/210,(252-z)/111)):p.h)+.035;c.a=Math.atan2(r-u,s-v)
   a.push(c)
  }
  return a
 }
 function advance(time){const goal=Math.round(time*20);while(tick<goal)step()}
 advance(12)
 return {step,advance:t=>advance(t+12),positions,light,lights,stats}
}
export const sim=network()
const colors=[0xf4f3ed,0x305482,0xedeff1,0x485160,0xb93e2e,0xf0bd39,0xcbd1ce,0x242e3b]
export function traffic(cam,emit){
 for(const c of sim.positions()){
  let {x,y,z,a,id,brake}=c
  let d=Math.hypot(cam.x-x,cam.z-z,cam.y-ground(x,z))
  if(d>630)continue
  const u=Math.cos(a),v=Math.sin(a),paint=colors[id%colors.length],h=id%4===2?.77:.61
  const ramp=(x,z)=>c.i<34?0:10*Math.max(0,Math.min(1,(x-3562)/210,(252-z)/111))
  const H=(x,z)=>ground(x,z)+ramp(x,z)
  const pitch=relief||c.i>=34?-Math.atan((H(x+1.42*v,z+1.42*u)-H(x-1.42*v,z-1.42*u))/2.84):0
  function part(dx,dy,dz,w,h,l,color){emit(x+dx*u+dz*v,y+dy+ground(x+dx*u+dz*v,z-dx*v+dz*u),z-dx*v+dz*u,w,h,l,color,a,pitch)}
  part(0,.605,0,1.85,.73,4.46,paint)
  part(0,.93+h/2,-.16,1.71,h,2.78,0x243745)
  part(0,.93+h,-.19,1.7,.095,2.54,paint)
  if(d>260)continue
  part(0,.49,2.236,1.35,.21,.034,0x272b2d)
  for(let k of [-1,1]){
   for(let j of [-1,1])part(k*.82,.32,j*1.42,.255,.64,.67,0x242529)
   part(.86*k,1.14,-.03,.047,h,.17,paint)
   part(k*.626,.778,2.24,.44,.154,.055,0xfff7ce)
   part(k*.617,.74,-2.24,.54,.21,.055,brake?0xff1609:0x861e17)
  }
 }
 for(let [x,z,a,n,k,y] of lamps){
  if(Math.hypot(cam.x-x,cam.z-z)>600)continue
  let dx=Math.cos(a),dz=Math.sin(a),state=sim.light(n,k)[0]
  // Signals are suspended over each approach. Lenses face the driver.
  const box=(i,j,h,w,t,d,col)=>emit(x+dx*i-dz*j,y+h+ground(x,z),z+dz*i+dx*j,w,t,d,col,Math.PI/2-a)
  box(1,0,6.06,2.03,.84,.51,0x202934)
  box(1,0,6.91,.13,1,.13,0x49525b)
  const normal=n>=13&&k===1?(n===14?1.96:2.57):n===0?(Math.abs(dx)>.7?18-Math.abs(z+40):16.5-Math.abs(x-75)):7.64-((n===1&&k===1&&dx<-.6)?4.78:2.02)
  box(1,(normal-1.7)/2,7.4,normal+1.7,.18,.18,0x49525b)
  box(1,normal,3.7,.19,7.4,.19,0x596574)
  for(let r=0;r<3;r++)box(.704,(r-1)*.61,6.06,.49,.49,.13,r===state?[0x13ff90,0xffc824,0xff2317][r]:0x3a4441)
 }
}
