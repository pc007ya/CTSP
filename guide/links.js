// CTSP LM1. A display layer, independent of clearance, traffic, paths and permissions.
export function pathOf(roads,ids) {
 const points=[]
 for(const id of ids){
  const q=roads[Math.abs(id)][0],p=id>0?q:[...q].reverse()
  if(points.length&&points.at(-1).some((x,k)=>x!==p[0][k]))throw Error('公開道路接點不合')
  points.push(...p.slice(points.length?1:0))
 }
 return points
}
export function combine(raw,link,blocks){
 if(raw.length!==2027||link.version!=='CTSP-LM1'||blocks.version!==link.version||blocks.records.length!==1160||link.junctions.length!==54)throw Error('街區資料版本不合')
 const roads=raw.slice()
 for(const [key,points] of Object.entries(link.replace)){
  const [orig,w,n]=raw[key]
  if(!link.ways[key]||[0,-1].some(j=>Math.hypot(...orig.at(j).map((v,i)=>v-points.at(j)[i]))>.011))throw Error('原圖幅端點不合')
  roads[key]=[points,w,n]
 }
 for(const [,p,ids] of link.junctions)for(const id of ids)
   if(!roads[id][0].some(q=>q[0]===p[0]&&q[1]===p[1]))throw Error('未能核對路口')
 const paths=Object.fromEntries(Object.entries(link.paths).map(([k,v])=>[k,pathOf(roads,v)]))
 const lots=blocks.records.map(([,levels,p])=>[p,levels*3.18])
 return {roads,lots,paths,link,blocks}
}
export async function supplement(raw){
 const signal=globalThis.AbortSignal?.timeout?.(4500)
 const get=async file=>{
  const response=await fetch(new URL(file,import.meta.url),{signal})
  if(!response.ok)throw Error('連接區資料無法讀取')
  return response.json()
 }
 return combine(raw,...await Promise.all(['link-road.json','link-blocks.json'].map(get)))
}
