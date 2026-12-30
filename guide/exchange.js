// Ordinary street finish only, no new routes or elevations. CTSP / OSM linework.
// Local road widths govern all joins. The 2024 orthophoto and City photographs
// establish surface types, not surveyed limits or today's traffic rules.
const near=(x,z,l,t,r,b)=>x+151>=l&&z+151>=t&&x-1<=r&&z-1<=b
const at=([x,z],[u,v],t)=>[x+(u-x)*t,z+(v-z)*t]
export function streetGround(trace,x,z,R){
 if(near(x,z,4590,212,4960,477)){
  const p=R[1678][0],q=R[1862][0]
  // Open land inside the road arcs. A muted earth patch, not a car-park plan.
  trace([q[4],q[3],[4718,228],[4650,246]],0,'#879963')
  trace([[4665,289],[4736,260],[4786,320],[4740,335],[4699,330]],0,'#a8a579')
  trace([p[0],p[1],p[2],[4862,379],[4935,457],[4817.81,481.05],[4680.68,394]],0,'#869c69')
  trace([[4674,368],[4739,371],[4737,379],[4686,377]],0,'#9f9c89')
  // Differentiated verges along the two opposing road edges. Original
  // plaza strips are composited above these, before any carriageway.
  for(const line of [p.slice(0,3),q.slice(3)]){
   trace(line,18,'#d8cab4');trace(line,14.4,'#889660');trace(line,11,'#cfc6b6')
  }
 }
 if(near(x,z,4800,136,5025,370)){
  const p=R[1377][0]
  trace([p[0],p[4],[4842,253],[4805,300]],0,'#849763')
  trace([p[0],p[4],[4918,321],[4879,365]],0,'#8ea06c')
  trace([p[4],p[8],[4902,209],[4864,263]],0,'#acac83')
  trace([p[8],p[12],[4994,221],[4962,272]],0,'#92a26c')
  trace(p,9.8,'#d1c8b8')
 }
 if(near(x,z,4005,1520,4184,1658)){
  const p=R[1302][0]
  // North-side open block east of the minor street. Do not paint over
  // the hospital, infer its frontage or generate an access path.
  trace([p[2],p[1],[4152,1524],[4085,1542]],0,'#8c9e70')
  trace([p[4],[4065,1605],[4059,1580],[4082,1575]],0,'#aba682')
  trace(p.slice(0,8),15,'#d4cbb9')
  trace(R[1530][0].slice(7,14),14,'#d4cbb9')
 }
}
// Crossings indicate the visual break at an intersection. They generate no
// navigable edges. Width and cadence are illustrative in model metres.
function crossing(trace,a,b,w){
 const len=Math.hypot(a[0]-b[0],a[1]-b[1])
 const u=(b[0]-a[0])/len,v=(b[1]-a[1])/len
 const pt=(d,r)=>[a[0]+d*u-r*v,a[1]+d*v+r*u]
 const n=Math.floor((w-.5)/.86)
 for(let j=0;j<n;j++){
  const r=.86*(j-(n-1)*.5)
  trace([pt(-1.28,r),pt(1.28,r)],.47,'#e5e2d4')
 }
}
export function streetFinish(trace,offset,x,z,R,asphalt){
 const dash=line=>trace(line,.16,'#f3efe2',[3.6,5.4])
 const yellow=line=>{for(const side of [-.18,.18])trace(offset(line,side),.15,'#edbb4b')}
 if(near(x,z,4650,325,4838,376)){
  const [p,w]=R[1678],[q]=R[1862],a=p[1],b=p[2]
  const o=at(q[4],q[3],(a[0]-q[4][0])/(q[3][0]-q[4][0]))
  const r=at(q[4],q[3],(b[0]-q[4][0])/(q[3][0]-q[4][0]))
  trace([p[0],a,b,r,o,q[4]],0,asphalt)
  yellow([at(a,o,.5),at(b,r,.5)])
  for(const [l,m,side] of [[a,b,1],[o,r,-1]]){
   dash(offset([l,m],-.5*side))
   trace(offset([l,m],side*(w/2-.29)),.15,'#edece4')
  }
  const mid=at(a,o,.5)
  crossing(trace,at(mid,at(p[0],q[4],.5),.19),mid,w+Math.hypot(a[0]-o[0],a[1]-o[1]))
 }
 if(near(x,z,4840,130,5035,350)){
  const [p,w]=R[1377]
  for(const [l,m] of [[2,3],[5,7],[10,12],[14,16]]){
   yellow(p.slice(l,m+1))
   for(const side of [-1,1])trace(offset(p.slice(l,m+1),side*(w/2-.25)),.14,'#eeeadd')
  }
  for(const j of [1,7,10,12])crossing(trace,p[j],p[j+1],w)
 }
 if(near(x,z,4150,1920,4200,2005)){
  const [p,w]=R[1372]
  crossing(trace,p[4],p[5],w);crossing(trace,p[6],p[7],w)
  // Leave the actual 西安街 turn clear to the edges of its two crossings.
  yellow([p[3],at(p[3],p[4],.63)])
  yellow([at(p[6],p[7],.36),p[7]])
 }
 if(near(x,z,4010,1548,4178,1640)){
  for(const [id,l,r]of [[1530,8,9],[1302,5,4],[1530,11,12],[1302,2,1]]){
   const [p,w]=R[id],line=[p[l],p[r]],side=id===1530?1:-1
   trace(offset(line,-side*(w/2-.28)),.15,'#edba4d')
   trace(offset(line,side*(w/2-.32)),.15,'#edece4')
   dash(line)
  }
  for(const [id,j,k]of [[1530,8,9],[1302,5,4]]){
   const [p,w]=R[id];crossing(trace,at(p[j],p[k],-.045),p[k],w)
  }
 }
}
