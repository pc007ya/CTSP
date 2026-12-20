import * as T from './three.js'
import {project,assemble,displayHeight,withAirportLoop} from './shared/taichung-airport-v1/api.mjs'
import {kit,buildModel,locationSymbol} from './shared/taichung-airport-v1/models.mjs'
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),add=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z]
export function makeRoads(pkg){
 const {routes,landmarks,manifest,context,models}=pkg;
 const edges=new Map(routes.features.map(f=>[f.id,f])),{main,airportLoop:loop}=manifest.itineraries;
 const trips={main,loop,full:withAirportLoop(manifest)}
 function profile(ids){
  const knots=[],parts=[];let length=0;
  assemble(routes,ids);
  for(const id of ids){
   const f=edges.get(id),p=f.properties;
   parts.push({s:length,name:p.name,id,bridge:p.bridge,role:p.roles.length>1?'shared':p.role});
   const coords=f.geometry.coordinates.map(project);
   for(let i=0;i<coords.length-1;i++){
    const a=coords[i],b=coords[i+1],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz);
    knots.push({a,b,s:length,len:l,dx:dx/l,dz:dz/l,id});length+=l
   }
  }
  function point(d){
   d=clamp(d,0,length);let lo=0,hi=knots.length;
   while(lo+1<hi){let mid=(lo+hi)>>1;if(knots[mid].s<=d)lo=mid;else hi=mid}
   const {a,s,dx,dz}=knots[lo];
   return [a[0]+dx*(d-s),0,a[2]+dz*(d-s)]
  }
  return {ids,length,parts,point,knots}
 }
 const lines=Object.fromEntries(Object.entries(trips).map(([k,v])=>[k,profile(v)]));
 const height=displayHeight(routes);
 function place(a){return [a[0],height(a[0],a[2]),a[2]]}
 function decorate(group){
  const ground=new T.Mesh(new T.PlaneGeometry(18500,18500,112,112),new T.MeshLambertMaterial({color:'#a8be91'}));
  ground.rotation.x=-Math.PI/2;group.add(ground);
  const batches={};
  function block(x,z){let id=Math.floor(x/410)+':'+Math.floor(z/410);return batches[id]??=kit(T)}
  for(let [levels,ring] of context.buildings){
   const [x,z]=ring[0],{q,tri}=block(x,z),h=Math.max(3,Math.min(58,levels*3.2)),col=['#d2c9b4','#d5d6d2','#cdc5b9','#c0c9cc'][Math.floor(Math.abs(x+z))%4];
   const up=ring.map(([a,c])=>[a,h,c]);for(let i=0;i<ring.length;i++){
    const a=up[i],b=up[(i+1)%ring.length];
    q(col,a,b,[b[0],0,b[2]],[a[0],0,a[2]])
   }
   for(let [i,j,k] of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[]))tri('#adb3ae',up[i],up[j],up[k])
  }
  for(let [major,path] of context.roads){
   for(let i=1;i<path.length;i++){
    let [x,z]=path[i-1],[u,v]=path[i],l=Math.hypot(x-u,z-v);
    block(x,z).box('#7a8283',(x+u)*.5,.036,(z+v)*.5,major?9:5,.04,l+1.4,Math.atan2(u-x,v-z))
   }
  }
  let marker=0;
  const clear=landmarks.features.filter(f=>f.properties.modelId||f.properties.modelStatus==='location-only'||f.properties.nodeId).map(f=>[...project(f.geometry.coordinates),({'rmq-t2':140,'rmq-t1':68,gongming:97,'zhongqing-cycle':92,niupu:53}[f.id]||42)]);
  for(let f of routes.features){
   const prop=f.properties,pts=f.geometry.coordinates.map(project);
   const width=prop.highway==='primary'?5.4:prop.highway==='primary_link'?3.6:4.1;
   const paint=prop.roles.length>1?'#ae682e':prop.role==='main'?'#28ad9c':'#5072ce';
   let rem=8,lamp=19;
   for(let j=1;j<pts.length;j++){
    const [x,,z]=pts[j-1],[u,,v]=pts[j],{q,rod,box}=block(x,z),L=Math.hypot(x-u,z-v),dx=(u-x)/L,dz=(v-z)/L;
    const at=(d,w,h=0)=>[x+d*dx-w*dz,height(x+d*dx,z+d*dz)+h,z+d*dz+w*dx];
    const strip=(col,a,b,w1,w2,h)=>q(col,at(a,w1,h),at(b,w1,h),at(b,w2,h),at(a,w2,h));
    const sections=Math.ceil(L/8);
    for(let k=0;k<sections;k++){
     const a=k*L/sections,b=(k+1)*L/sections;
     strip('#b4b2a7',a-.21,b+.21,-width-1.1,width+1.1,-.05);
     strip('#535d66',a-.32,b+.32,-width,width,.001+(prop.role==='main'?.004:0));
     strip('#eceddf',a,b,width-.4,width-.29,.026);
     strip(prop.oneway==='yes'?'#f5e6b0':'#e9bf60',a,b,-width+.3,-width+.44,.026);
     if(prop.oneway!=='yes')strip('#e4b454',a,b,-.074,.074,.034);
     else strip('#f7f9ed',a,a+(b-a)*.49,-.69,-.55,.043);
     if(prop.bridge&&prop.name!=='牛埔橋'){
      for(let sign of [-1,1]){
       const d=sign*(width+.68);
       q('#969c9f',at(a,d,-.035),at(b,d,-.035),at(b,d,-.43),at(a,d,-.43));
       rod('#bdc6c6',at(a,d,.91),at(b,d,.91),.064);
       for(let j=0;j<3;j++){let x=a+(b-a)*j/3;rod('#9aa3a4',at(x,d,-.08),at(x,d,.91),.053)}
      }
     }
     strip(paint,a,b,1.31,1.51,.052)
    }
    for(;rem<L;rem+=27){
     const a=rem;
     for(let s of [-1,1])q('#f5f8ea',at(a,1.4,.069),at(a-1.28,1.4+s*.72,.069),at(a-1.63,1.4+s*.72,.069),at(a-.36,1.4,.069))
    }
    rem-=L;
    for(;lamp<L;lamp+=38){
     const a=at(lamp,width+1.19),[X,Y,Z]=a;
     if(prop.bridge||clear.some(([p,,q,r])=>Math.hypot(p-X,q-Z)<r))continue;
     if(marker++%2===0){
      const top=add(a,0,6.5,0);rod('#8c9492',a,top,.103,.067,5);rod('#899695',top,at(lamp,width-.35,6.85),.075,.075,4);box('#e0e0d4',...at(lamp,width-.4,6.82),.65,.12,.35)
     }
     const h=3.1+1.3*Math.sin(X),t=at(lamp,width+3.7);
     rod('#716247',t,add(t,0,h,0),.18,.12,5);
     const c=['#649060','#6a9951','#487957'][marker%3];
     rod(c,add(t,0,h-.52,0),add(t,0,h+.62,0),1.24,2.48,7);rod(c,add(t,0,h+.62,0),add(t,0,h+3.77,0),2.48,.12,7)
    }
    lamp-=L
   }
  }
  const streets=new T.Group();streets.name='streets';for(let m of Object.values(batches))streets.add(m.finish());group.add(streets);
  for(let f of landmarks.features){
   const {modelId}=f.properties;
   if(!modelId){
    if(f.properties.modelStatus==='location-only'||['ctsp','shuinan','airport-junction'].includes(f.id)){
     const marker=locationSymbol(T,f);marker.name=f.id;
     if(f.properties.nodeId||f.id==='daya-bridge'){
      const d=f.properties.chainageM,pt=lines.main.point(d-12),at=lines.main.point(d+5),a=Math.atan2(pt[0]-at[0],pt[2]-at[2]);
      marker.position.y=height(marker.position.x,marker.position.z);marker.rotation.y=a;marker.position.x+=8*Math.cos(a);marker.position.z-=8*Math.sin(a);
      if(f.id==='daya-bridge'){
       const [x,,z]=lines.main.point(d);marker.rotation.y=Math.atan2(x-marker.position.x,z-marker.position.z);
       marker.scale.setScalar(.66);marker.position.y+=.85
      }
     }
     group.add(marker)
    }
    continue
   }
   const g=buildModel(T,f,models[modelId]);group.add(g)
  }
 }
 return {lines,decorate,place}
}