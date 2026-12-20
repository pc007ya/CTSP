import fs from 'node:fs';import {createHash} from 'node:crypto';import assert from 'node:assert/strict';import {assemble,project,unproject} from './api.mjs';
let get=n=>JSON.parse(fs.readFileSync(new URL(n,import.meta.url)));
const m=get('manifest.json'),r=get('routes.geojson'),n=get('nodes.geojson'),l=get('landmarks.geojson'),models=get('models.json'),{main,airportLoop}=m.itineraries;
const checksums = fs.readFileSync(new URL('SHA256SUMS',import.meta.url),'utf8').trim().split('\n');
const files = new Map(checksums.map(line=>line.split('  ').reverse()));
assert.deepEqual([...files.keys()].sort(),[...Object.keys(m.files),'manifest.json'].sort());
for(const [name,digest] of files){
 assert.match(name,/^[\w.-]+$/);
 const buf=fs.readFileSync(new URL(name,import.meta.url));
 assert.equal(createHash('sha256').update(buf).digest('hex'),digest,name);
 if(name!=='manifest.json')assert.deepEqual(m.files[name],{bytes:buf.length,sha256:digest})
}
console.log(files.size,'checksums verified');
const edges=new Map(r.features.map(f=>[f.id,f])),nodes=new Map(n.features.map(f=>[f.id,f.geometry.coordinates]));
assert.equal(edges.size,r.features.length);assert.equal(nodes.size,n.features.length);
for(const f of r.features){
 const p=f.properties,c=f.geometry.coordinates;assert.equal(f.id,p.id);
 assert.deepEqual(nodes.get(p.from),c[0]);assert.deepEqual(nodes.get(p.to),c.at(-1));
 assert.equal(p.gradeSource,null);assert.ok(['primary','primary_link','secondary','tertiary'].includes(p.highway));
 assert.ok(['unknown','push','permitted'].includes(p.bicycle));
 for(let a of c){assert.equal(a[2],null);assert.ok(Math.hypot(...unproject(project(a)).slice(0,2).map((v,k)=>v-a[k]))<1e-9)}
}
for(let f of l.features){assert.equal(f.id,f.properties.id);if(f.properties.modelId)assert.ok(models[f.properties.modelId])}
const a=assemble(r,airportLoop);assert.ok(a.length>2);assert.deepEqual(a[0],a.at(-1));assert.equal(new Set(a.map(x=>x.join())).size,a.length-1);
assert.deepEqual(nodes.get(m.loopJunction),a[0]);assert.ok(main.includes(m.loopAfter));const i=main.indexOf(m.loopAfter)+1;
for(const [name,ids] of Object.entries({...m.itineraries,combined:[...main.slice(0,i),...airportLoop,...main.slice(i)]})){
 const line=assemble(r,ids).map(project);let d=0;
 for(let k=1;k<line.length;k++){const s=Math.hypot(...line[k].map((v,j)=>v-line[k-1][j]));assert.ok(s>0);d+=s}
 assert.ok(Math.abs(d-(m.distanceM[name]??m.distanceM.main+m.distanceM.airportLoop))<.025);console.log(name,ids.length,line.length,d.toFixed(2))
}
assert.ok(!r.features.some(f=>f.properties.sources.includes('https://www.openstreetmap.org/way/442091782')));
assert.equal(l.features.find(f=>f.id==='gongming').properties.traversable,false);
assert.ok(l.features.find(f=>f.id==='niupu').properties.layer===1);console.log('Topology, joins, layers, projection, stationing OK');
const review=get('bicycle.json');
assert.equal(review.version,m.version);
assert.deepEqual(Object.keys(review.audit.byRoute).sort(),[...edges.keys()].sort());
const wayIds=new Set(),samples=new Set();
for(const [id,edge] of edges){
 const row=review.audit.byRoute[id];assert.equal(row.bicycle,edge.properties.bicycle);
 assert.deepEqual(row.ways,edge.properties.sources.map(url=>Number(url.split('/').at(-1))));
 row.ways.forEach(w=>wayIds.add(w));edge.geometry.coordinates.forEach(p=>samples.add(p.join()));
}
assert.equal(wayIds.size,review.audit.wayCount);
assert.equal(samples.size,review.audit.nodeCount);
for(const link of review.bridgeUse){
 const f=l.features.find(f=>f.id===link.id);assert.equal(f.properties.layer,1);
 assert.equal(f.properties.bicycle,'unknown');assert.equal(f.properties.traversable,false);
 assert.ok(!edges.has(f.id));assert.ok(!f.properties.deck.some(p=>samples.has(p.join())));
 for(const cross of f.properties.crossings||[]){
  assert.equal(edges.get(cross.routeId).properties.layer,0);
  assert.ok(m.itineraries[cross.itinerary].includes(cross.routeId));
 }
}
for(const id of ['seven-honglai','daya-bridge']){
 const p=l.features.find(f=>f.id===id).properties;
 assert.equal(p.modelId,null);assert.equal(p.modelStatus,'location-only')
}
console.log('Bicycle audit, disconnected spans and location-only entries verified')
