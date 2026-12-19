// Visitor atrium, interpreted from CJ STUDIO and INTERIOR (Sep 2021, pp. 194–196).
// Measurements, curve control points and materials below are visual estimates.
// https://interiormag-tw.com/upload/2023/05/20230517171249655.pdf
import {reception,roomPlan,far,blockedRear,buildReception} from './giant-reception.js?v=187';
const H=4.76;
// Coordinates digitised from the published small plan, +u toward reception.
// The conversion to metres is approximate. +x points away from the glass wall.
const plan=([u,v])=>[(100-v)*.206,(u-276)*.206];
const mix=([x,z],[u,v],t)=>[x+(u-x)*t,z+(v-z)*t];
const sections=[
 [[276,113],[276,86.6]],
 [[254,104.9],[254,86.6]],
 [[250,106.5],[242.25,91.775]],
 [[231,116.5],[223.25,101.775]]
].map(pair=>pair.map(plan));
const heights=[0,H/2,H/2,H];
// From the window-side stair cheek, around both lobes to the other cheek.
const curves=[
 [[235,124],[240,130.7],[251,130]],
 [[265,129.1],[274,115.5],[291,115.5]],
 [[302,115.5],[311,124.8],[323,124.8]],
 [[337,124.8],[347,113.4],[347,100]],
 [[347,86],[336,75.2],[323,75.2]],
 [[313,75.2],[308,81.7],[297,81.7]],
 [[285,81.7],[279,71.5],[259,71.5]],
 [[241,71.5],[219.6,83.5],[219.6,94.5]],
 [[219.6,98.2],[221.4,100.12],[223.25,101.775]]
];
const opening=[sections[3][0]];
// Small perspective correction at the two lobes. Keep the junctions
// with the upper flight fixed, including both tangent directions.
for(const [index,arc] of curves.entries()){
 const a=opening.at(-1),[b,c,d]=arc.map((p,i)=>{
  const [x,z]=plan(p);
  if(index===8&&i>=1||index===0&&i===0)return [x,z];
  return [x*.925,z*.95];
 });
 for(let i=1;i<=32;i++){
  const t=i/32,e=mix(b,c,t);
  opening.push(mix(mix(mix(a,b,t),e,t),mix(e,mix(c,d,t),t),t));
 }
}
const columns=[[-6.59,7.85],[-6.59,-1.44],[-6.59,-9.68],[8.8,5.6],[8.8,-6.6]];
const flights=[0,2];
const across=(i,t)=>sections[i].map((p,j)=>mix(p,sections[i+1][j],t));
const outline=sections.map(s=>s[0]).concat(sections.map(s=>s[1]).reverse());
const rails=sections[0].map((_,j)=>sections.map(s=>s[j]));
const stairMap=[...rails,...flights.flatMap(i=>Array.from({length:6},(_,j)=>across(i,j/5)))];
const inside=(path,x,z)=>{
 let hit=false;
 for(let i=0,j=path.length-1;i<path.length;j=i++){
  const [a,b]=path[i],[c,d]=path[j];
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit;
 }
 return hit;
};
function near(path,x,z,margin){
 for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],[c,d]=path[i];
  if(z<Math.min(b,d)-margin||z>Math.max(b,d)+margin)continue;
  const dx=c-a,dz=d-b;
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
  if((a+dx*t-x)**2+(b+dz*t-z)**2<margin*margin)return true;
 }
 return false
}
// Distance perpendicular to a riser. The wedge between the flights is level.
function rise(x,z){
 const [p]=sections[2],r=sections[3][0];
 const upper=((x-p[0])*(r[0]-p[0])+(z-p[1])*(r[1]-p[1]))/
  ((r[0]-p[0])**2+(r[1]-p[1])**2);
 const lower=z/sections[1][0][1];
 return H/2*(Math.min(1,Math.max(0,lower))+Math.min(1,Math.max(0,upper)));
}
export function floorAt(x,z,y=0){
 if(Math.abs(x)>11.4||blockedRear(x,z)||z< -14.55||columns.some(([a,b])=>Math.hypot(x-a,z-b)<.78))return null;
 if(rails.some(p=>near(p,x,z,.44)))return null;
 if(inside(outline,x,z)){
  const h=rise(x,z);
  return Math.abs(h-y)<.28?h:null;
 }
 if(y>H-.28)return inside(opening,x,z)||near(opening,x,z,.39)?null:H;
 if(y>.28||(z>8.86&&z<13.7&&(inside(reception,x,z)||near(reception,x,z,.32)))||near(sections[3],x,z,.34))return null;
 return 0;
}
export function atrium(T){
 const group=new T.Group(),pi=Math.PI,V=(...a)=>new T.Vector3(...a);
 const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,32);
 const std=(color,options={})=>new T.MeshStandardMaterial({color,roughness:.66,...options});
 const plain=(color,options={})=>new T.MeshBasicMaterial({color,...options});
 const white=std('#f3f2ef',{emissive:'#454448'}),ash=std('#706866'),bronze=std('#393333'),black=std('#353335',{roughness:.44,metalness:.21,emissive:'#1d1c20'}),al=std('#b4ac9e',{metalness:.4}),light=plain('#fff9f1',{toneMapped:false});
 const glass=plain('#afc5ce',{transparent:true,opacity:.205,side:T.DoubleSide,depthWrite:false});
 const batches=new Map(),transform=new T.Object3D();
 function add(geo,mat){const o=new T.Mesh(geo,mat);group.add(o);return o}
 function inst(geo,mat,x,y,z,w,h,d,angle=0){
  const key=geo.id+'-'+mat.id;
  if(!batches.has(key))batches.set(key,{geo,mat,poses:[]});
  transform.position.set(x,y,z);transform.rotation.set(0,angle,0);transform.scale.set(w,h,d);transform.updateMatrix();
  batches.get(key).poses.push(transform.matrix.clone());
 }
 const box=(...args)=>inst(cube,...args);
 function strip(a,b,material){
  const vertices=[],indices=[];
  for(let i=0;i<a.length;i++){
   vertices.push(...a[i],...b[i]);
   const k=i*2;if(k)indices.push(k-2,k-1,k,k,k-1,k+1);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('uv',new T.Float32BufferAttribute(a.flatMap((p,i)=>[p[0]/23,(p[2]-p[1])/32,b[i][0]/23,(b[i][2]-b[i][1])/32]),2));
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
  material.side=T.DoubleSide;return add(geo,material)
 }
 function line(points,r,mat){
  add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),Math.max(12,points.length),r,6,false),mat)
 }
 const samples=(a,b,n,fn)=>Array.from({length:n+1},(_,i)=>fn(a+i*(b-a)/n));
 function texture(w,h,paint){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  map.wrapS=map.wrapT=T.RepeatWrapping;return map
 }
 // Seamless mineral clouding at multiple scales and individual stone slabs.
 let seed=57;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const stone=texture(1024,1024,(g,w,h)=>{
  g.fillStyle='#918984';g.fillRect(0,0,w,h);
  for(const n of [6,14,34,76,168,356,720]){
   const layer=document.createElement('canvas');layer.width=layer.height=n;
   const ctx=layer.getContext('2d'),data=ctx.createImageData(n,n);
   for(let k=0;k<data.data.length;k+=4){
    const f=random()*310-16;
    data.data.set([f+9,f+2,f,255].map(v=>Math.max(0,Math.min(255,v))),k)
   }
   ctx.putImageData(data,0,0);g.globalAlpha=n<40?.41:n<100?.25:.14;g.drawImage(layer,0,0,w,h);
  }
  g.globalAlpha=1;
  for(let i=0;i<200;i++){
   let x=random()*w,y=random()*h;
   g.beginPath();g.moveTo(x,y);
   for(let k=0;k<24;k++){x+=random()*7;y+=random()*16-10;g.lineTo(x,y)}
   g.lineWidth=.5+random()*1.8;g.strokeStyle=i%3?'#fff9ec45':'#462d252e';g.stroke();
  }
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   g.fillStyle=random()<.48?'#53433e2e':'#fffcf52c';g.fillRect(i*128,j*128,128,128);
   g.strokeStyle='#392a252b';g.lineWidth=.75;g.strokeRect(i*128,j*128,128,128);
  }
  const data=g.getImageData(0,0,w,h);
  for(let i=0;i<data.data.length;i+=4)for(let c=0;c<3;c++)data.data[i+c]=143+(data.data[i+c]-136)*1.45;
  g.putImageData(data,0,0)
 });
 const treadMap=stone?.clone()||null;treadMap?.repeat.set(3.2,4.1);
 stone?.repeat.set(2.7,3.55);
 const steps=Array.from({length:7},(_,i)=>{
  const map=treadMap?.clone()||null;if(map)map.offset.set(i*.31,i*.17);
  return std('#e3ddda',{map,roughness:.45});
 });
 const timber=texture(512,256,(g,w,h)=>{
  g.fillStyle='#c59e7a';g.fillRect(0,0,w,h);
  for(let i=0;i<1100;i++){
   const x=random()*w*2-w;g.fillStyle=i%3?'#55332120':'#ffefcf55';
   g.fillRect(x,0,.25+random()*1.8,h)
  }
 });
 if(timber){timber.center.set(.5,.5);timber.rotation=-.69;timber.repeat.set(3,1)}
 const oak=std('#f7e3cc',{map:timber}),slat=std('#987358');
 // Glazed bays: a soft exterior view behind the frames.
 const garden=texture(1024,512,(g,w,h)=>{
  const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#e5f3ff');sky.addColorStop(.77,'#fff');sky.addColorStop(1,'#bec6bc');g.fillStyle=sky;g.fillRect(0,0,w,h);
  for(let i=0;i<28;i++){
   const x=random()*w,y=260+130*random();g.fillStyle='#959789';g.fillRect(x,y,3,476-y);
   for(let k=0;k<160;k++){g.fillStyle=['#d8e4c9a8','#77968566','#abbc9477','#f8fbef88'][k%4];g.beginPath();g.arc(x+random()*88-44,y+random()*94-52,random()*15,0,2*pi);g.fill()}
  }
 });
 const bright=plain('#ffffff',{map:garden,toneMapped:false});
 box(bright,-12,4.36,.5,.12,8.72,32);
 for(let i=-15;i<17;i+=1.44)box(black,-11.84,4.37,i,.135,8.74,.079);
 for(const y of [.1,2.7,3.43,5.1,7.3])box(black,-11.84,y,.5,.17,.135,32);
 for(let i=0;i<6;i++){
  const z=i*1.36-.65;
  box(black,-11.63,1.76,z,.23,3.52,.12);
  box(al,-11.52,1.27,z+.15,.05,.78,.041);
 }
 box(black,-11.55,3.2,2.6,.83,.58,8.4);
 box(std('#eaeff6',{emissive:'#646a75'}),0,8.83,.48,24,.22,32);
 box(ash,11.92,4.3,.5,.15,8.85,32);
 box(ash,0,2,-15.05,24,4,.18);box(bright,0,6.25,-15.05,24,5,.15);box(white,0,7.88,-14.9,24,1.7,.21);
 for(let x=-11.6;x<12;x+=1.4){
  box(bronze,x,2,-14.95,.022,4,.022);box(al,x,6.4,-14.92,.075,4.75,.09);
 }
 for(let z=-14.5;z<16;z+=1.23)box(bronze,11.83,4.35,z,.032,8.7,.023);
 const concrete=std('#a6a39f',{roughness:.87});
 for(const [x,z] of columns)inst(cyl,concrete,x,4.37,z,.96,8.74,.96);
 // Both floors and the cut-out are derived from one closed aperture. Only the
 // short edge at the upstairs landing is left open in the guard and fascia.
 const deck=std('#958d85',{map:stone});
 function polygon(points){
  const shape=new T.Shape();
  points.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));
  shape.closePath();return shape
 }
 const slab=polygon([[-12,-15],[12,-15],[12,16.4],[-12,16.4]]);
 slab.holes.push(polygon(opening));
 const floorGeo=new T.ExtrudeGeometry(slab,{depth:H-3.275,bevelEnabled:false});
 floorGeo.rotateX(-pi/2);
 const pos=floorGeo.getAttribute('position'),uv=floorGeo.getAttribute('uv');
 for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)/23,pos.getZ(i)/32);
 // ExtrudeGeometry groups both caps together. Give only the underside
 // the shadow colour seen through the ceiling gaps. Keep the upper slab intact.
 const shadow=std('#3a342f',{roughness:.94,emissive:'#19140e'});
 const ends=floorGeo.groups[0],n=ends.count/2;
 const lower=floorGeo.getAttribute('normal').getY(ends.start)<0;
 const walls=floorGeo.groups.slice(1);
 floorGeo.clearGroups();
 floorGeo.addGroup(ends.start,n,lower?2:0);floorGeo.addGroup(ends.start+n,n,lower?0:2);
 for(const g of walls)floorGeo.addGroup(g.start,g.count,g.materialIndex);
 add(floorGeo,[deck,white,shadow]).position.y=3.275;
 const row=(y,d=0)=>opening.map(([x,z],i)=>{
  const [a,b]=opening[Math.max(0,i-1)],[c,e]=opening[Math.min(i+1,opening.length-1)];
  const k=d/Math.hypot(c-a,e-b);
  return [x+(e-b)*k,y,z-(c-a)*k]
 });
 strip(row(3.115,.015),row(H,.015),white);
 strip(row(3.115,.015),row(3.115,-.135),white);
 strip(row(H,.015),row(H+.003,-.055),white);
 strip(row(H,-.04),row(H+1.04,-.04),glass);
 line(row(H+1.04,-.04),.016,al);line(row(3.125,.025),.036,light);
 strip(row(4.16,.037).slice(2,35),row(4.59,.037).slice(2,35),black);
 let prevPost=null;
 for(const [x,y,z] of row(H+.52,-.04)){
  if(!prevPost||Math.hypot(x-prevPost[0],z-prevPost[1])>1.29){
   box(al,x,y,z,.012,1.04,.012);prevPost=[x,z];
  }
 }
 // Separate timber battens run across the hall. The underside between them
 // is recessed and dark. Clip each side of a board to the existing curved rim.
 const grain=texture(512,64,(g,w,h)=>{
  const tone=g.createLinearGradient(0,0,0,h);
  tone.addColorStop(0,'#574136');tone.addColorStop(.46,'#956f54');tone.addColorStop(1,'#bb906d');
  g.fillStyle=tone;g.fillRect(0,0,w,h);
  for(let j=0;j<95;j++){
   g.strokeStyle=j%3?'#683c231f':'#fde3b32b';g.lineWidth=.28+(j%7)*.085;
   g.beginPath();const y=(j*37)%h;
   g.moveTo(0,y);g.bezierCurveTo(70,y-3,390,y+((j*7)%8)-2,w,y);g.stroke()
  }
 });
 const battens=['#ddc9b6','#d7bead','#d9c6b6'].map(color=>std(color,{map:grain,roughness:.81}));
 const endGrain=std('#ac8460',{roughness:.8}),lip=std('#d6b589',{emissive:'#503b2d'});
 function intervals(z){
  const hits=[-12,12];
  opening.forEach(([a,b],i)=>{
   const [c,d]=opening[(i+1)%opening.length];
   if((b>z)!==(d>z))hits.push(a+(z-b)*(c-a)/(d-b));
  });
  return hits.sort((a,b)=>a-b);
 }
 const pitch=.21,thickness=.028;
 for(let k=0;k<150;k++){
  const z=-14.92+k*pitch,half=thickness/2;
  const mid=intervals(z),lo=intervals(z-half),hi=intervals(z+half);
  if(mid.length!==lo.length||mid.length!==hi.length)continue;
  for(let i=0;i<mid.length;i+=2){
   const a=Math.max(lo[i],hi[i],mid[i])+.017,b=Math.min(lo[i+1],hi[i+1],mid[i+1])-.017;
   if(b-a<.09)continue;
   box(battens[k%3],(a+b)/2,3.191,z,b-a,.106,thickness);
   box(lip,(a+b)/2,3.135,z,b-a,.006,thickness);
   for(const x of [a,b])box(endGrain,x,3.19,z,.004,.101,thickness);
   // Narrow suspension clips stay visible from directly below.
   for(let x=Math.ceil(a/1.64)*1.64;x<b-.02;x+=1.64)
    box(black,x,3.259,z,.034,.04,.026);
  }
 }
 for(let k=5;k<149;k+=9)for(let x=-10.7;x<12;x+=2.3){
  const z=-14.92+(k+.5)*pitch;
  if(!inside(opening,x,z)&&!near(opening,x,z,.68)){
   box(bronze,x,3.224,z,.37,.102,.157);
   inst(cyl,light,x,3.169,z,.098,.012,.098);
  }
 }
 const reveal=y=>samples(-14.94,16.29,140,z=>[6.16-.0134*Math.max(0,z-1.2)**2,y,z]);
 strip(reveal(2.98),reveal(3.29),white);
 strip(reveal(2.98),reveal(2.98).map(([x,y,z])=>[x+.078,y,z]),white);
 for(let i=0;i<5;i++){
  const arc=x=>-11+i*5.3+2.1*Math.cos(x*.28+i*.67);
  line(samples(-11.6,11.6,80,x=>[x,8.70,arc(x)]),.042,i%2?light:bronze);
  if(i%2===0)for(let x=-10;x<11;x+=1.48)inst(cyl,light,x,8.631,arc(x),.108,.018,.108)
 }
 // The lower flight narrows on the window side. The second set of risers
 // rotates with the upper flight. Keep planar treads, nosings and cheek folds.
 const xyz=([x,z],y)=>[x,y,z],lift=(pair,y)=>pair.map(p=>xyz(p,y));
 const flightCount=14,riser=H/(2*flightCount);
 for(const i of flights){
  for(let k=0;k<flightCount;k++){
   const a=across(i,k/flightCount),b=across(i,(k+1)/flightCount);
   const h=heights[i]+(k+1)*riser,mat=steps[k%steps.length];
   strip(lift(a,h),lift(b,h),mat);
   strip(lift(a,h-riser),lift(a,h),mat);
   strip(lift(a,h+.002),lift(across(i,(k+.055)/flightCount),h+.002),al);
  }
 }
 strip(lift(sections[1],H/2),lift(sections[2],H/2),steps[0]);
 strip(lift(sections[3],0),lift(sections[3],H),black);
 for(const side of [0,1]){
  const path=(y,d)=>sections.map(([a,b],i)=>{
   const t=d/Math.hypot(a[0]-b[0],a[1]-b[1]);
   return xyz(mix(a,b,side?1+t:-t),heights[i]+y);
  });
  const inner=path(1.08,-.116),outer=path(1.08,.116);
  strip(path(-.02,-.116),inner,black);
  strip(outer.map(([x,,z])=>[x,0,z]),outer,black);
  strip(inner,outer,bronze);
  for(const k of [0,3]){
   const end=[inner[k],outer[k]];
   strip(end.map(([x,,z])=>[x,0,z]),end,black);
  }
  const rail=path(.91,-.158),mount=path(.91,-.087);
  for(const end of [0,3])line([rail[end],mount[end]],.022,al);
  for(let i=0;i<3;i++)line([rail[i],rail[i+1]],.022,al);
 }
 buildReception({H,T,group,box,cyl,inst,strip,texture,plain,std,oak,slat,al,bronze,black,light,bright});
 for(let i=0;i<6;i++){
  const z=2.55+i*2.06;
  box(ash,11.76,1.55,z,.11,3.1,1.83);box(al,11.66,1.24,z-.72,.12,.39,.03)
 }
 for(const [x,y,z,p] of [[0,3,9,10],[5,6.7,2,39],[-6,6,-1,26],[6,3,-11,19],[-2,5,12,35]]){
  const l=new T.PointLight('#ffe5c8',p,11,2);l.position.set(x,y,z);group.add(l)
 }
 for(const {geo,mat,poses} of batches.values()){
  const m=new T.InstancedMesh(geo,mat,poses.length);
  poses.forEach((pose,i)=>m.setMatrixAt(i,pose));group.add(m)
 }
 // Reflection of the opaque architecture below a translucent polished stone layer.
 const reflection=new T.Group();reflection.scale.y=-1;
 for(const o of group.children)if(o.isMesh&&!o.material.transparent)reflection.add(o.clone());
 group.add(reflection);
 const floor=add(new T.PlaneGeometry(24,32),plain('#fffaf5',{map:stone,transparent:true,opacity:.79,toneMapped:false}));
 floor.position.z=.5;floor.rotation.x=-pi/2;floor.renderOrder=3;
 for(const [cx,cz,r,w] of [[-10,-6,15,.045],[7,18,12,.047],[-10,-6,15.13,.015]]){
  const coords=d=>samples(0,2*pi,200,t=>[cx+(r+d)*Math.cos(t),.003,cz+(r+d)*Math.sin(t)]);
  strip(coords(-w),coords(w),plain('#e4dfd5'))
 }
 const spawn=[5.17,1.62,14.87],entry={title:"巨大集團｜訪客大廳",text:"依公開設計圖和照片推估。選下一站看大階梯，或拖曳轉向自由走動。",eye:spawn,clearStairs:true,target:[-1.78,1.62,.65],fov:58,framing:{horizon:.686,drop:.2},portrait:[3.49,1.62,10.19],aim:[-.6,2.56,-2.5]};
 const hotspots=[
  {...entry,eye:[5.51,1.62,15.46],target:[-2.5,1.62,.65],fov:53.6,framing:{horizon:.751,drop:.52},portrait:[4.2,1.62,14.6],aim:[1.2,3.6,.9],title:'入口望向大階梯',text:'下段靠窗一側向內收，走到平台後向左轉，可沿第二段石階抵達上層。'},
  {eye:[-3.66,1.62,1.14],target:[-.35,1.62,10.68],fov:63,framing:{horizon:.75,drop:.31},portrait:[-3.66,1.62,1.14],aim:[-.33,3.28,10.68],title:'接待台與弧形天花',text:'從樓梯旁回望接待台。挑空在中段束窄，到了接待台上方再向兩側展開。'},
  {eye:[-2.42,H+1.62,-11.72],target:[1.59,H+1.62,4.7],portrait:[-2.86,H+1.62,-13.65],aim:[1.83,1.89,-.9],fov:53.6,framing:{horizon:.294,drop:.29},title:'樓梯上回望大廳',text:'沿兩段階梯走回大廳，或在上層玻璃欄杆旁俯看接待台。樓層高度與轉角依圖面估算。'},
  {eye:[2.28,1.62,5.66],target:[-.64,2.74,-5.8],title:'沿階梯上樓',text:'按住前進可走到上層。下一站回到一樓看接待櫃檯。'},
  {eye:[3.2,1.62,7.08],target:[.15,1.15,11.02],portrait:[3.62,1.62,5.12],aim:[0,1.21,11.36],fov:56,title:'一樓｜弧形接待櫃檯',text:'正面的大圓弧接上兩側直段，端頭呈小段差。弧度與退縮量由公開照片推估。'},
  ...[0,H].flatMap((y,i)=>{
   const floor=i?'二樓':'一樓';
   return [
    {eye:[-1.61,y+1.62,14.48],target:[-1.34,y+1.45,19.02],fov:69,
     title:floor+'｜會議室入口',
     text:(i?'這間位於一樓會議室的正上方。':'從櫃檯後方走近會議室。')+'按住前進可入內。門位與尺度為示意。'},
    {eye:[-1.536,y+1.62,16.96],target:[.31,y+1.15,18.74],fov:76,
     title:floor+'｜會議室示意',
     text:'桌椅、燈具與室內陳設依比例示意。'+(i?'下一站為獨立創作的單車展廊。':'下一站切換至正上方的二樓會議室。')}
   ]
  })
 ];
 return {group,spawn,entry,hotspots,bounds:[-11.8,11.8,-14.9,far],reception,roomPlan,colliders:columns.map(([x,z])=>[x-.47,x+.47,z-.47,z+.47]),floorAt,opening,stairMap}
}
