import * as T from './three.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {displayHeight,project,withAirportLoop} from './shared/taichung-airport-v1/api.mjs'
import {buildModel} from './shared/taichung-airport-v1/models.mjs'
import {makeRoads} from './airport-scene.js'
const get=n=>JSON.parse(fs.readFileSync('shared/taichung-airport-v1/'+n))
const routes=get('routes.geojson'),landmarks=get('landmarks.geojson'),manifest=get('manifest.json'),models=get('models.json'),context=get('context.json')
const {lines,place}=makeRoads({routes,landmarks,manifest,models,context})
const height=displayHeight(routes)
assert.deepEqual(lines.full.ids,withAirportLoop(manifest))
assert.ok(Math.abs(lines.full.length-lines.main.length-lines.loop.length)<1e-5)
assert.ok(Math.hypot(...lines.loop.point(0).map((a,i)=>a-lines.loop.point(lines.loop.length)[i]))<1e-6)
for(let e of routes.features.filter(f=>f.properties.layer>0)){
 for(let pt of e.geometry.coordinates){
  const [x,,z]=project(pt)
  assert.ok(height(x,z)>.35)
 }
}
for(let f of landmarks.features){
 if(!f.properties.modelId)continue
 const model=buildModel(T,f,models[f.id])
 model.updateMatrixWorld(true)
 const bounds=new T.Box3().setFromObject(model)
 assert.ok(Number.isFinite(bounds.min.y)&&bounds.max.y>1)
 const ray=new T.Raycaster()
 let count=0,hit=0
 for(let k of lines.full.knots){
  const a=place(k.a),b=place(k.b),path=new T.Line3(new T.Vector3(...a),new T.Vector3(...b))
  const [x,,z]=project(f.geometry.coordinates),nearest=path.closestPointToPoint(new T.Vector3(x,0,z),true,new T.Vector3())
  if(Math.hypot(nearest.x-x,nearest.z-z)>180)continue
  for(let j=0;j<k.len;j+=3){
   const eye=path.at(j/k.len,new T.Vector3())
   eye.y=height(eye.x,eye.z)+2.45
   ray.set(eye,new T.Vector3(k.dx,0,k.dz));ray.far=Math.min(k.len-j,3.001)
   if(ray.intersectObject(model).length)hit++
   count++
  }
 }
 console.log(f.id,count,'samples',hit,'camera hits')
 assert.equal(hit,0)
}
console.log('Full traversal and bridge preview relief verified')
const zq=landmarks.features.find(f=>f.id==='zhongqing-cycle')
const span=buildModel(T,zq,models[zq.id]);span.updateMatrixWorld(true)
for(const c of zq.properties.crossings){
 const route=lines[c.itinerary==='airportLoop'?'loop':'main'],a=route.point(c.chainageM),b=project(c.coordinates);
 assert.ok(Math.hypot(a[0]-b[0],a[2]-b[2])<.02)
 const ray=new T.Raycaster(new T.Vector3(...place(a)),new T.Vector3(0,1,0))
 const hits=ray.intersectObject(span)
 assert.ok(hits.length&&hits[0].distance>4.5)
 console.log(c.itinerary,'crosses beneath cycle bridge without a routing join')
}
