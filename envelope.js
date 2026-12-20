// Geometry shared by the district, the separate walk and the survey cameras.
// Local x runs along the facade; z points out; dimensions in metres.
export const PI=Math.PI,TAU=PI*2,clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x)),lerp=(a,b,t)=>a+(b-a)*t;
export const mix=(a,b,t)=>a.map((x,j)=>lerp(x,b[j],t));
export const frames={
 115:[4315.5,51.1,.807],116:[3860,-116,.06],122:[5370,2268,1.09],
 123:[4848,787,-1.391],124:[5124,833,-1.929],
 112:[4431,483,-.677],113:[4731,500,0],119:[4442,65,-.759],
 114:[5405,1593,1.5707963],120:[5319,1882,.119],125:[4633,546,0],126:[4654,867,0],127:[4716,1043,.59],128:[4348,220,.15],129:[4653,591,0],139:[5281,1875,1.39]
};
export function locateFrame(id,frame=frames[id]){
 const [x,z,a]=frame,c=Math.cos(a),s=Math.sin(a);
 return (u,v)=>[x+c*u-s*v,z+s*u+c*v]
}
export function survey(id,layer,T,frame=frames[id]){
 const point=locateFrame(id,frame),layers=new Map();
 function batch(k){
  if(!layers.has(k))layers.set(k,layer(id*100+10+k,point,frame.slice(0,2)));
  return layers.get(k)
 }
 function style(k){
  const q=(...args)=>batch(k).quad(...args),b=(...args)=>batch(k).box(...args);
  const tri=(c,p,a,d)=>q(c,p,a,d,p);
  function pipe(c,p,r,w=.04,n=5,w1=w){
   const diff=r.map((v,i)=>v-p[i]),L=Math.hypot(...diff);
   if(L<.00001)return;
   const [x,y,z]=diff.map(v=>v/L),d=Math.hypot(x,z),u=d>.0001?[z/d,0,-x/d]:[1,0,0];
   const v=[y*u[2],z*u[0]-x*u[2],-y*u[0]];
   const at=(p,j,w)=>p.map((t,i)=>t+w*(u[i]*Math.cos(TAU*j/n)+v[i]*Math.sin(TAU*j/n)));
   for(let j=0;j<n;j++)q(c,at(p,j,w),at(r,j,w1),at(r,j+1,w1),at(p,j+1,w))
  }
  function poly(c,points,proj=p=>[p[0],p[2]]){
   // The store imports only wall strips. Its reduced indoor renderer omits ShapeUtils.
   if(!T.ShapeUtils)return;
   const pts=points.map(p=>new T.Vector2(...proj(p)));
   for(const [a,b,d] of T.ShapeUtils.triangulateShape(pts,[]))tri(c,points[a],points[b],points[d])
  }
  function wall(c,pts,l,h,closed=true){
   for(let i=0;i<pts.length-(!closed?1:0);i++){
    const [x,z]=pts[i],[u,v]=pts[(i+1)%pts.length];
    q(c,[x,l,z],[u,l,v],[u,h,v],[x,h,z])
   }
  }
  function slab(c,pts,h,t=.2,bottom=c){
   wall(c,pts,h-t,h);poly(c,pts.map(([x,z])=>[x,h,z]));poly(bottom,pts.map(([x,z])=>[x,h-t,z]))
  }
  function beam(c,p,r,w,h=w){
   const dx=r[0]-p[0],dz=r[2]-p[2],L=Math.hypot(dx,dz);
   if(L<1e-5){b(c,p[0],(r[1]+p[1])/2,p[2],w,Math.abs(r[1]-p[1]),w);return}
   if(p[1]===r[1]){b(c,(p[0]+r[0])/2,p[1],(p[2]+r[2])/2,L,h,w,Math.atan2(dz,dx));return}
   const P=(t,s,y)=>[t[0]-s*dz/L*w*.5,t[1]+y*h*.5,t[2]+s*dx/L*w*.5];
   for(let s of [-1,1]){
    q(c,P(p,s,1),P(p,s,-1),P(r,s,-1),P(r,s,1));q(c,P(p,1,s),P(p,-1,s),P(r,-1,s),P(r,1,s))
   }
  }
  return {q,b,tri,poly,wall,slab,pipe,beam}
 }
 return {point,body:style(0),alloy:style(1),glass:style(2),rail:style(3),light:style(4),zh:style(5),en:style(6),finish(){for(const g of layers.values())g.finish()}}
}
// A bevel or arc joined to straight runs. Returns evenly sampled points
// with the outward normal, in order around the building.
export function contour(){
 const pts=[];
 function line(x,z,n=1){
  if(!pts.length)pts.push([x,z]);
  else{const p=pts.at(-1);for(let j=1;j<=n;j++)pts.push(mix(p,[x,z],j/n))}
  return api
 }
 function arc(x,z,r,a,b,n){
  for(let i=1;i<=n;i++){let t=lerp(a,b,i/n);pts.push([x+r*Math.cos(t),z+r*Math.sin(t)])}
  return api
 }
 function path(closed=true){
  if(closed&&Math.hypot(...pts.at(-1).map((v,i)=>v-pts[0][i]))<.001)pts.pop();
  const N=pts.length;
  return pts.map(([x,z],j)=>{
   const norm=(a,b)=>{let u=b[0]-a[0],v=b[1]-a[1],d=Math.hypot(u,v)||1;return [-v/d,u/d]};
   const u=norm(pts[j-1]||pts[N-1],pts[j]),v=norm(pts[j],pts[j+1]||pts[0]);
   if(!closed&&j===0)return [x,z,...v];if(!closed&&j===N-1)return [x,z,...u];
   const d=1+u[0]*v[0]+u[1]*v[1];return [x,z,(u[0]+v[0])/d,(u[1]+v[1])/d]
  })
 }
 const api={line,arc,path};return api
}
export const at=([x,z,u,v],y,r=0)=>[x+u*r,y,z+v*r];
export const edge=(pts,fn,closed=true)=>pts.forEach((p,i)=>{if(i+1<pts.length||closed)fn(p,pts[(i+1)%pts.length],i)});
export function roundRect(x,z,w,d,r,n=8){
 const a=x-w/2+r,b=x+w/2-r,c=z-d/2+r,e=z+d/2-r;
 return contour().line(a,e+r).line(b,e+r).arc(b,e,r,PI/2,0,n).line(b+r,c).arc(b,c,r,0,-PI/2,n).line(a,c-r).arc(a,c,r,-PI/2,-PI,n).line(a-r,e).arc(a,e,r,PI,PI/2,n).path()
}
export function materialFor(T,k){
 if(k===3)return new T.MeshPhongMaterial({color:0x8cb2be,side:T.DoubleSide,transparent:true,opacity:.32,depthWrite:false,shininess:70});
 if(k===4)return new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 if(k===0)return new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true});
 // Analytic sky, distant skyline and grazing highlights in metal & sealed glass.
 const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,flatShading:k!==1,shininess:k===1?28:84,specular:k===1?0x626569:0x384b5b});
 m.customProgramCacheKey=()=>'s192-'+k;
 m.onBeforeCompile=s=>{
  const key='#include <opaque_fragment>';
  s.fragmentShader=s.fragmentShader.replace(key,`
   vec3 rr=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   vec3 nn=inverseTransformDirection(normal,viewMatrix);
   float az=atan(rr.z,rr.x);
   float shine=pow(max(0.,dot(nn,normalize(vec3(-.949,.05,.315)))),8.);
   float high=clamp(rr.y*1.6+.2,0.,1.);
   vec3 skyColor=mix(vec3(.87,.90,.90),vec3(.27,.53,.77),high);
   float roof=.015+.105*fract(sin(floor(az*13.)*27.21)*321.81);
   float line=smoothstep(roof-.004,roof+.004,rr.y);
   vec3 horizon=mix(vec3(.074,.115,.147),skyColor,line);
   ${k===1?`outgoingLight=diffuseColor.rgb*(.09+.124*high+.42*shine+.34*smoothstep(-.45,.74,rr.z)+.14*max(0.,-rr.y))+.055*outgoingLight+vec3(.41,.38,.33)*pow(shine,11.)+vec3(.33,.37,.43)*pow(max(0.,dot(rr,normalize(vec3(-.85,-.45,.23)))),11.);`:
   `outgoingLight=.52*outgoingLight+diffuseColor.rgb*horizon*(.88+pow(1.-abs(dot(normal,normalize(vViewPosition))),2.));`}
   `+key)
 };
 return m
}

export function surface(T,layer,geo,material){
 if(layer<11210||layer>12918||layer%100<10||layer%100>16)return material;
 const k=layer%100-10;
 if(k===1){
  // Weld only near-parallel neighbours. Retain the edge along the soffit.
  const p=geo.attributes.position,n=geo.attributes.normal,vertices=new Map();
  for(let j=0;j<p.count;j++){
   const key=[p.getX(j),p.getY(j),p.getZ(j)].map(v=>Math.round(v*100)).join('/');
   const normal=new T.Vector3().fromBufferAttribute(n,j);
   if(!vertices.has(key))vertices.set(key,[]);
   const shared=vertices.get(key);
   let ptr=shared.find(bucket=>bucket.v.dot(normal)>.91);
   if(!ptr)shared.push(ptr={v:normal.clone(),sum:new T.Vector3(),rows:[]});
   ptr.sum.add(normal);ptr.rows.push(j)
  }
  for(const shared of vertices.values())for(const {sum,rows} of shared){
   sum.normalize();for(const j of rows)n.setXYZ(j,sum.x,sum.y,sum.z)
  }
 }
 if(k<5)return materialFor(T,k);
 const cn=k===5;
 const c=document.createElement('canvas');c.width=1024;c.height=128;
 const ctx=c.getContext('2d');ctx.fillStyle='#fffcee';ctx.strokeStyle='#19212b';ctx.lineWidth=14;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=cn?'900 108px sans-serif':'italic 900 118px sans-serif';
 const title=layer===12015?'臺中中央公園遊客中心':layer===12016?'Taichung Central Park Visitor Center':layer===12515?'Funkyland':cn?'捷安特 台中旗艦店':'B I C Y C L E S';
 if(layer===12016){ctx.font='bold 116px sans-serif';ctx.lineWidth=6}
 ctx.strokeText(title,512,65,1005);ctx.fillText(title,512,65,1005);
 const u=new Float32Array(geo.attributes.position.count*2);
 for(let j=0;j<16;j++)u.set([j/16,0,(j+1)/16,0,(j+1)/16,1,j/16,1],j*8);
 geo.setAttribute('uv',new T.BufferAttribute(u,2));
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
 return new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,alphaTest:.38})
}
