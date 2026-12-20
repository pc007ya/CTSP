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
 const [manifest,routes,nodes,landmarks,models]=await Promise.all(['manifest.json','routes.geojson','nodes.geojson','landmarks.geojson','models.json'].map(get));
 return {manifest,routes,nodes,landmarks,models}
}
