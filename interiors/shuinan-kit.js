// Shared fittings and small primitives for the public interiors at Shuinan.
// Distances in metres. Coordinates are local to each interpretive walkthrough.
export function studio(T,bounds,seed=19){
 const group=new T.Group(),colliders=[],circles=[],walkMap=[],hotspots=[];
 const batches=new Map(),materials=new Map(),unit=new T.BoxGeometry(),round=new T.CylinderGeometry(.5,.5,1,24),orb=new T.SphereGeometry(.5,16,10),leaf=new T.IcosahedronGeometry(.5,1);
 const V=(...a)=>new T.Vector3(...a),PI=Math.PI,up=V(0,1,0);
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const mat=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.73,...o});
 const flat=(color,o={})=>new T.MeshBasicMaterial({color,...o});
 const white=mat('#f1f1ef',{emissive:'#505057'}),metal=mat('#a4b0b6',{metalness:.34,roughness:.4});
 const ink=mat('#273441'),glow=flat('#fffdf3',{toneMapped:false}),glass=flat('#c0deea',{transparent:true,opacity:.18,side:T.DoubleSide,depthWrite:false});
 const material=m=>{if(typeof m!=='string')return m;if(!materials.has(m))materials.set(m,mat(m));return materials.get(m)};
 const add=(geo,m)=>{const mesh=new T.Mesh(geo,material(m));group.add(mesh);return mesh};
 const dummy=new T.Object3D();
 function inst(geo,m,x,y,z,w,h,d,a=0){
  m=material(m);const k=geo.id+'-'+m.id;
  if(!batches.has(k))batches.set(k,{geo,m,poses:[]});
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
  if(typeof a==='number')dummy.rotation.set(0,a,0);else dummy.quaternion.copy(a);
  dummy.updateMatrix();batches.get(k).poses.push(dummy.matrix.clone());
 }
 const box=(...a)=>inst(unit,...a),ball=(...a)=>inst(orb,...a);
 const cyl=(m,x,y,z,r,h)=>inst(round,m,x,y,z,r*2,h,r*2);
 const rod=(m,p,q,r=.025,w=0)=>{
  const a=V(...p),b=V(...q),v=b.clone().sub(a),len=v.length();if(len<.0001)return;
  const c=a.lerp(b,.5);
  inst(w?unit:round,m,c.x,c.y,c.z,w||r*2,len,r*2,new T.Quaternion().setFromUnitVectors(up,v.normalize()));
 };
 function ribbon(m,a,b){
  const verts=[],faces=[];
  for(let i=0;i<a.length;i++){let k=i*2;verts.push(...a[i],...b[i]);if(i)faces.push(k-2,k-1,k,k,k-1,k+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(faces);g.computeVertexNormals();
  const mx=material(m);mx.side=T.DoubleSide;return add(g,mx)
 }
 const block=(x,z,w,d)=>colliders.push([x-w/2,x+w/2,z-d/2,z+d/2]);
 const stop=(title,text,eye,target,fov=64,portrait,aim)=>({title,text,eye,target,fov,portrait,aim});
 function paint(w,h,draw){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m
 }
 function panel(x,y,z,w,h,a,lines,bg='#193b46',fg='#ffffff'){
  const width=1024,height=Math.max(64,Math.round(width*h/w));
  let map=paint(width,height,(g,u,v)=>{
   g.fillStyle=bg;g.fillRect(0,0,u,v);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
   let rows=lines.split('|');
   rows.forEach((s,i)=>{
    let fs=(rows.length===1?.62:i===0?.40:.205)*v;
    g.font='600 '+fs+'px "Noto Sans CJK TC",sans-serif';
    g.fillText(s,u/2,v*(rows.length===1?.46:i===0?.33:.78),u*.92);
   });
  });
  const mesh=add(new T.PlaneGeometry(w,h),flat(map?'#ffffff':bg,{map,toneMapped:false}));mesh.position.set(x,y,z);mesh.rotation.y=a;
 }
 const timber=paint(512,256,(g,w,h)=>{
  g.fillStyle='#c5a17a';g.fillRect(0,0,w,h);
  for(let j=0;j<450;j++){
   let y=(j*47)%h;g.strokeStyle=j%3?'#804c201b':'#fffadb46';g.lineWidth=.3+j%6*.2;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(110,y+(j%11)-6,340,y+3,w,y);g.stroke()
  }
 });
 const oak=mat('#fff3e3',{map:timber,roughness:.51});
 function slab(x,y,z,w,d,tint='#c6c8c7',size=1.6){
  const map=paint(512,512,(g,u,v)=>{
   g.fillStyle=tint;g.fillRect(0,0,u,v);
   for(let i=0;i<10500;i++){g.fillStyle=i%2?'#ffffff29':'#1518151c';g.fillRect((i*37.51)%u,(i*157.357+(i*i)%768)%v,1+i%3,1+i%2)}
   g.strokeStyle='#28364642';g.lineWidth=1.4;
   for(let i=0;i<512;i+=128)for(let j=0;j<512;j+=128)g.strokeRect(i,j,128,128);
  });
  if(map){map.wrapT=map.wrapS=T.RepeatWrapping;map.repeat.set(w/(4*size),d/(4*size))}
  const mesh=add(new T.PlaneGeometry(w,d),mat(map?'#ffffff':tint,{map,roughness:.42,metalness:.08}));
  mesh.rotation.x=-PI/2;mesh.position.set(x,y,z)
 }
 const shadowMap=paint(128,128,g=>{
  const c=g.createRadialGradient(64,64,0,64,64,64);c.addColorStop(0,'#000000e0');c.addColorStop(.57,'#00000090');c.addColorStop(1,'#00000000');g.fillStyle=c;g.fillRect(0,0,128,128);
 });
 const shadowMat=flat('#352e29',{transparent:true,depthWrite:false,opacity:.34,map:shadowMap}),quad=new T.PlaneGeometry(1,1);
 const down=new T.Quaternion().setFromAxisAngle(V(1,0,0),-PI/2);
 const shadow=(x,y,z,w,d)=>inst(quad,shadowMat,x,y+.009,z,w,d,1,down);
 const trace=(m,pts,r)=>{for(let i=1;i<pts.length;i++)rod(m,pts[i-1],pts[i],r)};
 function guard(pts,opaque=false){
  const strip=h=>pts.map(([x,y,z])=>[x,y+h,z]);
  ribbon(opaque?white:glass,strip(.04),strip(1.04));trace(metal,strip(.05),.034);trace(opaque?white:metal,strip(1.06),.034);
  for(let i=0;i<pts.length-1;i++){
   const a=V(...pts[i]),b=V(...pts[i+1]),n=Math.ceil(a.distanceTo(b)/1.8);
   if(i%3===0||n>1)for(let j=0;j<n;j++){const p=a.clone().lerp(b,j/n);cyl(metal,p.x,p.y+.54,p.z,.017,1.04)}
  }
 }
 function plant(x,y,z,s=1){
  cyl('#d3cfc8',x,y+.32*s,z,.325*s,.64*s);cyl('#69503b',x,y+.65*s,z,.30*s,.03);
  for(let j=0;j<15;j++){
   const t=j*2.4,h=(.85+rnd()*.95)*s,r=(.12+rnd()*.3)*s,px=x+r*Math.cos(t),pz=z+r*Math.sin(t);
   rod('#587755',[x,y+.6*s,z],[px,y+h,pz],s*.009);
   inst(leaf,['#4a8057','#75934a','#335f40'][j%3],px,y+h,pz,.33*s,.12*s,.22*s,t)
  }
  shadow(x,y,z,1.4*s,1.4*s)
 }
 function exterior(w,d,h){
  const sky=paint(1536,512,(g,u,v)=>{
   const grad=g.createLinearGradient(0,0,0,v);grad.addColorStop(0,'#8cbfda');grad.addColorStop(.66,'#f6f9f7');grad.addColorStop(1,'#d3e4cf');
   g.fillStyle=grad;g.fillRect(0,0,u,v);
   for(let j=0;j<65;j++){let x=(j*239)%u,y=318+(j*59)%118;g.fillStyle=['#b3c8ce','#c2d0d4','#d1d8d9'][j%3];g.fillRect(x,y,36,v-y);g.fillStyle='#9fb9c073';for(let k=y+4;k<v;k+=9)g.fillRect(x,k,33,3)}
   for(let j=0;j<640;j++){
    const x=(j*237)%u,y=420+(j*31)%90;g.fillStyle=['#94ab75','#87a66f','#9eb68b','#bed298'][j%4];g.beginPath();g.arc(x,y,15+j%17,0,PI*2);g.fill()
   }
  });
  const wall=flat('#ffffff',{map:sky,side:T.DoubleSide,toneMapped:false});
  for(const s of [-1,1]){
   box(wall,0,17,s*(d/2+16),w+33,40,.2);
   box(wall,s*(w/2+16),17,0,.2,40,d+33);
  }
  box('#91ae77',0,-.24,0,w+32,.3,d+32);
  box('#c9c8bf',0,-.14,0,w+7,.2,d+7);
  for(let i=0;i<82;i++){
   const x=i%2?(w/2+5+rnd()*8)*(i%4===1?1:-1):(rnd()-.5)*(w+12);
   const z=i%2?(rnd()-.5)*(d+12):(d/2+5+rnd()*8)*(i%4===0?1:-1);
   const h=3.1+rnd()*3.2;cyl('#716658',x,h/2,z,.118,h);
   for(let j=0;j<6;j++)inst(leaf,['#718f49','#80a456','#b1c97f','#648555'][j%4],x+rnd()*3-1.5,h+rnd()*2,z+rnd()*3-1.5,3.2,2.8,3.5,j);
  }
 }
 function windowWall(x,z,w,h,side=false,y=0,pitch=2.55){
  const put=(m,u,v,l,k,t)=>side?box(m,x,y+v,z+u,t,k,l):box(m,x+u,y+v,z,l,k,t);
  put(glass,0,h/2,w,h,.03);
  const n=Math.ceil(w/pitch);
  for(let j=0;j<=n;j++)put(metal,w*(j/n-.5),h/2,.054,h,.135);
  for(let v of [.08,2.75,h-.06])put(metal,0,v,w,.065,.14)
 }
 function stair(x,z0,z1,y0,y1,w,count,rails=true){
  const tread=(z1-z0)/count,rise=(y1-y0)/count;
  for(let j=0;j<count;j++){
   const y=y0+(j+1)*rise,z=z0+(j+.5)*tread;
   box('#b4bdc0',x,y-rise/2-.06,z,w,rise+.12,Math.abs(tread)+.003);
   box('#e6e5e2',x,y-.018,z,w,.036,Math.abs(tread)+.012);
   box('#606866',x,y+.002,z-tread*.38,w,.005,.025);
  }
  walkMap.push([[x-w/2,z0],[x-w/2,z1],[x+w/2,z1],[x+w/2,z0]]);
  for(let s of [-1,1]){
   const edge=x+s*(w/2-.04),p=[edge,y0,z0],q=[edge,y1,z1];
   if(rails)guard([p,q]);rod(white,[edge,y0-.14,z0],[edge,y1-.14,z1],.09,.17)
  }
 }
 function finish(entry,notice,floorAt){
  for(const {geo,m,poses} of batches.values()){
   const mesh=new T.InstancedMesh(geo,m,poses.length);poses.forEach((pose,i)=>mesh.setMatrixAt(i,pose));group.add(mesh)
  }
  return {group,entry,spawn:entry.eye,hotspots,colliders,circles,bounds,walkMap,notice,floorAt,portraitFov:87,sky:'#d7e9f1'}
 }
 return {group,inst,mat,flat,add,box,cyl,ball,rod,ribbon,guard,stair,paint,panel,shadow,plant,slab,exterior,windowWall,white,metal,ink,oak,glass,glow,block,colliders,circles,walkMap,stop,hotspots,finish,rnd}
}
export function freeAt(x,z,bounds,rects,rounds=[],r=.30){
 return x>=bounds[0]+r&&x<=bounds[1]-r&&z>=bounds[2]+r&&z<=bounds[3]-r&&
  !rects.some(([a,b,c,d])=>x>a-r&&x<b+r&&z>c-r&&z<d+r)&&
  !rounds.some(([u,v,t])=>(x-u)**2+(z-v)**2<(t+r)**2)
}
