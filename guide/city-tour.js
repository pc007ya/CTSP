// Display itineraries only. Endpoints are exact shared vertices of the CTSP-LM1 polylines.
// A repeated position can have distinct cumulative stations and exit directions.
const J={han:3671153262,north:2386180197,liming:2625569502,wen:1167824027,xian:2386180264}
const same=(p,q)=>p[0]===q[0]&&p[1]===q[1]
const D=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x))
export function itinerary(db,key){
 const routes={
  direct:[['main',null,null,'福科路至水湳']],
  via:[['main',null,J.han,'福科路至黎明路'],['han',J.han,J.north,'漢翔路'],['north',J.north,J.liming,'福星北路'],['main',J.liming,null,'黎明路至水湳']],
  loop:[['main',null,J.han,'福科路至黎明路'],['han',J.han,J.north,'漢翔路'],['han',J.north,J.wen,'漢翔路與文華路'],['park',J.wen,J.xian,'西安街'],['north',J.xian,J.north,'福星路與福星北路'],['north',J.north,J.liming,'福星北路'],['main',J.liming,null,'黎明路至水湳']]
 }
 const table=routes[key]
 if(!table)throw Error('無此導覽')
 const nodes=new Map(db.link.junctions.map(([id,p])=>[id,p]))
 const line=[],pts=[],legs=[],edges=[],joins=[]
 let len=0,lastAngle
 for(const [path,from,to,name] of table){
  const p=db.paths[path],road=[],stations=[0]
  for(const id of db.link.paths[path]){
   const seg=db.roads[Math.abs(id)][0]
   for(let j=1;j<seg.length;j++)road.push(id)
  }
  if(road.length!==p.length-1)throw Error('底圖索引異常')
  for(let j=1;j<p.length;j++)stations.push(stations.at(-1)+D(p[j-1],p[j]))
  function index(node,other){
   if(!node)return other
   const q=nodes.get(node)
   const idx=q?p.findIndex(pt=>same(q,pt)):-1
   if(idx<0||idx!==p.findLastIndex(pt=>same(q,pt)))throw Error('缺少唯一的交接點 '+node)
   return idx
  }
  const start=index(from,0),end=index(to,p.length-1),dir=Math.sign(end-start)
  if(!dir)throw Error('無長度的轉接')
  if(line.length&&!same(line.at(-1),p[start]))throw Error('道路端點不同，拒絕跨越')
  if(!line.length)line.push(p[start])
  else joins.push({node:from,s:len,point:p[start]})
  const leg={path,name,start:len,local:stations[start],endLocal:stations[end],dir,from,to}
  legs.push(leg)
  for(let i=start;i!==end;i+=dir){
   const a=p[i],b=p[i+dir],l=D(a,b),id=dir*road[Math.min(i,i+dir)]
   if(!l)continue
   if(id<0&&db.link.ways[-id]?.[4]==='yes')throw Error('不能反向拼接單向圖線')
   let angle=Math.atan2(b[1]-a[1],b[0]-a[0])
   if(pts.length)angle=lastAngle+wrap(angle-lastAngle)
   lastAngle=angle
   pts.push({a,b,l,len,id,angle,leg})
   if(edges.at(-1)?.id!==id)edges.push({id,p:[a]})
   edges.at(-1).p.push(b)
   line.push(b);len+=l
  }
  leg.end=len
 }
 return {key,line,pts,len,edges,legs,joins}
}
export function current(t,s){
 let lo=0,hi=t.pts.length-1
 while(lo<hi){const mid=(lo+hi+1)>>1;if(t.pts[mid].len<=s)lo=mid;else hi=mid-1}
 return t.pts[lo]
}
export function position(t,s){
 const {a,b,l,len}=current(t,s)
 if(s<=len)return a
 if(s>=len+l)return b
 const u=(s-len)/l
 return [a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])]
}
// Blend the unwrapped headings only. The eye stays on the source centreline.
export function azimuth(t,s){
 let theta=t.pts[0].angle
 for(let i=1;i<t.pts.length;i++){
  const q=t.pts[i],ds=s-q.len
  if(ds<=-15)break
  if(ds>=11)theta=q.angle
  else theta+=(q.angle-t.pts[i-1].angle)*smooth((ds+15)/26)
 }
 return theta
}
export function advance(t,s,sec,speed){
 const dt=Math.min(.28,Math.max(0,sec))
 let next=Math.min(t.len,s+speed*dt)
 if(!t.key)return next
 const stop=t.joins.find(j=>j.s>s&&j.s<=next)
 if(stop)next=stop.s
 // Slow the camera near sharp turns, even when a software-rendered frame is late.
 const turnLimit=Math.min(.13,dt*1.05),theta=azimuth(t,s)
 if(Math.abs(azimuth(t,next)-theta)>turnLimit){
  let lo=s,hi=next
  for(let k=0;k<12;k++){
   const mid=(lo+hi)*.5
   if(Math.abs(azimuth(t,mid)-theta)>turnLimit)hi=mid
   else lo=mid
  }
  next=lo
 }
 return next
}
