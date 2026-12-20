// One local metre per scene unit. X east, Y up, Z south. Ignore unknown altitude.
export const origin=[120.62,24.23], mx=101560, my=110760;
export function project([lon,lat,height]){return [(lon-origin[0])*mx,height??0,(origin[1]-lat)*my]}
export function unproject([x,y,z]){return [x/mx+origin[0],origin[1]-z/my,y]}
export function assemble(routes,ids){
 const all=new Map(routes.features.map(f=>[f.id,f])),out=[];
 let prev;
 for(const id of ids){
   const f=all.get(id);
   if(!f||f.geometry?.type!=='LineString'||f.properties.bicycle==='prohibited')throw Error('Not traversable: '+id);
   const c=f.geometry.coordinates;
   if(prev&&(prev.properties.to!==f.properties.from||out.at(-1)[0]!==c[0][0]||out.at(-1)[1]!==c[0][1])) throw Error('Gap: '+id);
   out.push(...c.slice(prev?1:0));prev=f;
 }
 return out
}
export async function readPackage(base=new URL('./',import.meta.url)){
 const get=async n=>{const r=await fetch(new URL(n,base));if(!r.ok)throw Error(n);return r.json()};
 const [manifest,routes,nodes,landmarks,models,context,bicycle]=await Promise.all(['manifest.json','routes.geojson','nodes.geojson','landmarks.geojson','models.json','context.json','bicycle.json'].map(get));
 return {manifest,routes,nodes,landmarks,models,context,bicycle}
}

// Only the spatial topology is sourced. Render-only relief, never a race gradient.
export function displayHeight(routes){
 const spans=routes.features.filter(f=>f.properties.layer===1&&f.properties.bridge).flatMap(f=>{
  const p=f.geometry.coordinates.map(project);
  return p.slice(1).map(([u,,v],i)=>{
   const [x,,z]=p[i],a=u-x,b=v-z;
   return {x,z,a,b,l:a*a+b*b,h:f.properties.name==='牛埔橋'?1.91:Math.min(1.45,f.properties.lengthM*.047)}
  })
 });
 return (x,z)=>{
  let rise=0;
  for(const t of spans){
   const dx=x-t.x,dz=z-t.z;
   if(Math.abs(dx)>Math.abs(t.a)+50||Math.abs(dz)>Math.abs(t.b)+50)continue;
   const m=Math.max(0,Math.min(1,(dx*t.a+dz*t.b)/t.l));
   const d=Math.max(0,Math.hypot(dx-t.a*m,dz-t.b*m)-1.4);
   const k=Math.max(0,1-d/(24*t.h));
   rise=Math.max(rise,t.h*k*k*(3-2*k))
  }
  return .18+rise
 }
}
export function withAirportLoop(manifest){
 const {main,airportLoop}=manifest.itineraries;
 const cut=main.indexOf(manifest.loopAfter)+1;
 if(!manifest.closed||!cut||!airportLoop.length)throw Error('No closed loop');
 return [...main.slice(0,cut),...airportLoop,...main.slice(cut)]
}
