// Visitor atrium, interpreted from CJ STUDIO and INTERIOR (Sep 2021, pp. 194–196).
// Measurements, curve control points and materials below are visual estimates.
const H=4.76, run=4.48, landing=1.42, top=2*run+landing;
const half=z=>3.22-.91*Math.min(1,Math.max(0,-z/top));
const height=z=>H/2*(Math.min(1,Math.max(0,-z/run))+Math.min(1,Math.max(0,(-z-run-landing)/run)));
const edge=(s,z)=>s*(5.55+1.54*Math.sin(.47*z+s*.64)+.48*Math.cos(z*.76)-1.9*Math.max(0,(z-8)/4)-(s>0?1.24*Math.max(0,Math.min(1,(z+3)/6)):-1.48*Math.exp(-((z-5)**2)/18)));
const columns=[[-9,4],[-9,-6],[9,-6],[9,6],[-9,13]];
// An upper and a lower point can share x,z. Limit changes in elevation so
// stepping off the balcony or crossing a stair cheek can't select the other floor.
export function floorAt(x,z,y=0){
 const a=Math.abs(x),side=Math.sign(x)||1;
 if(a>11.4||z>15.9||z< -14.55||columns.some(([cx,cz])=>Math.hypot(x-cx,z-cz)<.78))return null;
 if(z<=.29&&z>=-top-.34&&a<half(z)+.49){
  if(a>half(z)-.43)return null;
  const h=height(z);return Math.abs(h-y)<.28?h:null;
 }
 if(y>H-.28){
  if(z<-top-.32||z>13.35||a>Math.abs(edge(side,z))+.38)return H;
  return null;
 }
 if(y>.28||x> -8.66&&x< -3.18&&z>6.85&&z<10.69)return null;
 return 0;
}
export function atrium(T){
 const group=new T.Group(),pi=Math.PI,V=(...a)=>new T.Vector3(...a);
 const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,32);
 const std=(color,options={})=>new T.MeshStandardMaterial({color,roughness:.66,...options});
 const plain=(color,options={})=>new T.MeshBasicMaterial({color,...options});
 const white=std('#f3f2ef',{emissive:'#454448'}),ash=std('#706866'),bronze=std('#393333'),black=std('#201e20',{roughness:.39,metalness:.25}),al=std('#b4ac9e',{metalness:.4}),light=plain('#fff9e8',{toneMapped:false});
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
  geo.setAttribute('uv',new T.Float32BufferAttribute(a.flatMap((p,i)=>[p[0]/23,p[2]/32,b[i][0]/23,b[i][2]/32]),2));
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
 const treadMap=stone?.clone()||null;treadMap?.repeat.set(.88,.08);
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
 box(white,0,8.83,.48,24,.22,32);
 box(ash,11.92,4.3,.5,.15,8.85,32);box(ash,0,4.3,16.34,24,8.85,.18);
 box(ash,0,2,-15.05,24,4,.18);box(bright,0,6.25,-15.05,24,5,.15);box(white,0,7.88,-14.9,24,1.7,.21);
 for(let x=-11.6;x<12;x+=1.4){
  box(bronze,x,2,-14.95,.022,4,.022);box(al,x,6.4,-14.92,.075,4.75,.09);
  box(bronze,x,4.35,16.23,.015,8.7,.016);
 }
 for(let z=-14.5;z<16;z+=1.23)box(bronze,11.83,4.35,z,.032,8.7,.023);
 const concrete=std('#a6a39f',{roughness:.87});
 for(const [x,z] of columns)inst(cyl,concrete,x,4.37,z,.96,8.74,.96);
 // Mezzanine ledge, glass balustrade, luminous perimeter and timber ceiling.
 const deck=std('#958d85',{map:stone});
 for(const side of [-1,1]){
  const row=(y,offset=0)=>samples(-top,13,108,z=>[edge(side,z)+side*offset,y,z]);
  const outer=y=>samples(-top,13,108,z=>[side*12,y,z]);
  strip(row(3.32),row(H),white);strip(row(H),outer(H),deck);
  strip(row(3.48),outer(3.48),bronze);
  strip(row(H,.05),row(H+1.05,.05),glass);
  line(row(H+1.05,.05),.016,al);line(row(3.33,-.034),.043,light);
  for(let z=-top;z<13;z+=1.32)box(al,edge(side,z)+side*.05,H+.53,z,.013,1.06,.013);
  for(let z=-top;z<13;z+=.219){
   const x=edge(side,z)+side*.13;
   box(slat,(x+side*12)/2,3.415,z,12-Math.abs(x),.135,.064);
  }
  for(let z=-9.7;z<13;z+=1.96)inst(cyl,light,side*9.7,3.31,z,.133,.019,.133);
 }
 for(const [z,end] of [[-top,-15],[13,16.4]]){
  const dir=Math.sign(z),mid=(z+end)/2,d=Math.abs(end-z);
  box(white,0,4.09,mid,24,1.34,d);
  box(deck,0,H-.003,mid,24,.007,d);
  box(bronze,0,3.43,mid,24,.05,d);
  for(let x=-10.7;x<11;x+=1.77)inst(cyl,light,x,3.265,z+dir*1.13,.116,.016,.116);
  for(let s=.08;s<d;s+=.219)box(slat,0,3.37,z+dir*s,24,.16,.069);
  box(light,0,3.33,z-dir*.012,24,.064,.045);
  for(const side of [-1,1]){
   const inner=z<0?half(z):0,outer=Math.abs(edge(side,z));
   box(glass,side*(inner+outer)/2,H+.52,z+dir*.06,outer-inner,1.04,.028);
   box(al,side*(inner+outer)/2,H+1.04,z+dir*.06,outer-inner,.025,.035)
  }
 }
 for(let i=0;i<5;i++){
  const arc=x=>-11+i*5.3+2.1*Math.cos(x*.28+i*.67);
  line(samples(-11.6,11.6,80,x=>[x,8.70,arc(x)]),.067,i%2?light:bronze);
  if(i%2===0)for(let x=-10;x<11;x+=1.48)inst(cyl,light,x,8.631,arc(x),.108,.018,.108)
 }
 // Broad double flight, shallow landing and folded metal flanks.
 for(let i=0;i<28;i++){
  const z=-.32*(i+.5)-(i>=14?landing:0),y=(i+1)*.17,w=2*half(z);
  box(steps[i%7],0,y/2,z,w,y,.321);box(ash,0,y-.016,z+.157,w,.019,.018);
  box(al,0,y+.001,z+.117,w-.08,.003,.015);
 }
 box(steps[0],0,H/4,-run-landing/2,2*half(-run),H/2,landing+.003);
 for(const side of [-1,1]){
  const route=[0,-run,-run-landing,-top];
  const path=(y,d)=>route.map(z=>[side*(half(z)+d),height(z)+y,z]);
  const inWall=path(1.08,-.115),outWall=path(1.08,.115);
  strip(path(-.18,-.115),inWall,black);strip(path(-.18,.115),outWall,black);
  strip(inWall,outWall,bronze);strip(path(.04,.115),path(-.18,.115),black);
  for(let i=0;i<3;i++){
   const a=path(.91,-.165)[i],b=path(.91,-.165)[i+1];
   line([a,b],.032,al);
  }
  box(black,side*half(0),.54,0,.23,1.08,.045);
  for(let i=0;i<34;i++){
   const z=-(i+.5)*top/34;
   box(black,side*(half(z)+.06),height(z)/2,z,.1,height(z),top/34+.012,-side*.087);
  }
 }
 // Pale jambs, panel reveals and recessed wall lighting.
 for(const x of [-9.3,-6.9,-4.5,-2.1,.3,2.7,5.1,7.5,9.9]){
  box(black,x,1.64,16.14,2.13,3.28,.09);
  box(x<-3.5||x>7?bright:ash,x,1.57,16.08,2,3.08,.05);
  box(al,x,1.54,16.04,.026,3.07,.025);
  box(bronze,x,6.45,16.19,2.28,3.22,.075);
 }
 for(let i=0;i<6;i++){
  const z=2.55+i*2.06;
  box(ash,11.76,1.55,z,.11,3.1,1.83);box(al,11.66,1.24,z-.72,.12,.39,.03)
 }
 // Angled grain faceted reception, returns, desk details and an open bent screen.
 const counter=(x,z,w,d,angle)=>{
  const body=new T.BoxGeometry(w,.93,d);
  const pos=body.getAttribute('position');
  for(let i=0;i<pos.count;i++)if(pos.getY(i)>.1){
   pos.setX(i,pos.getX(i)*1.075);pos.setZ(i,pos.getZ(i)*1.15)
  }
  const panel=add(body,oak);panel.position.set(x,.48,z);panel.rotation.y=angle;box(black,x,.963,z,w*1.075+.026,.044,d*1.15+.027,angle);
  box(bronze,x,.045,z,w-.1,.09,d-.1,angle)
 };
 counter(-5.91,7.67,3.53,.67,.07);counter(-4.12,8.49,.68,1.89,-.12);
 counter(-7.82,8.57,.61,2.14,.17);counter(-6.08,9.84,3.95,.65,-.047);
 for(const x of [-7.08,-5.7]){
  box(black,x,1.172,8.04,.528,.335,.05,-.1);box(al,x,1.034,8.13,.046,.19,.053);
  box(black,x,.55,8.79,.52,.15,.52);box(black,x,.88,9,.52,.71,.082);
 }
 for(let i=0;i<17;i++){
  const a=i*pi/16;
  const x=-6+2.23*Math.cos(a),z=9.04+1.21*Math.sin(a);
  if(i%2===0)box(black,x,1.55,z,.028,3.1,.029);
  for(let j=0;i<16&&j<14;j++){
   const angle=a+.099;
   box(slat,-6+2.23*Math.cos(angle),.15+j*.208,9.04+1.21*Math.sin(angle),
    .198*Math.hypot(2.23*Math.sin(angle),1.21*Math.cos(angle)),.043,.063,Math.atan2(1.21*Math.cos(angle),2.23*Math.sin(angle)))
  }
 }
 for(const [x,y,z,p] of [[-6,3,7,10],[5,6.7,2,39],[-6,6,-1,26],[6,3,-11,19],[-2,5,12,35]]){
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
 const spawn=[3.35,1.62,15.42],entry={title:"巨大集團｜訪客大廳",text:"依公開照片推估空間。選下一站看大階梯，或拖曳轉向自由走動。",eye:spawn,target:[-3.65,3.86,1.5],fov:63,portrait:[.75,1.62,12.9],aim:[0,2.62,-1]};
 const hotspots=[
  {...entry,eye:[2.6,1.62,14.35],target:[-3.58,3.8,1.5],title:'入口望向大階梯',text:'左側為淺木接待台與落地窗。沿黑色側板之間的石階可以走到上層。'},
  {eye:[-3.92,1.62,-1.18],target:[-6.48,3.08,8.3],portrait:[-2.95,1.62,1.9],title:'接待台與弧形天花',text:'從樓梯旁回望接待台。木格柵沿著挑空邊緣轉彎，下方的石材地坪映出燈帶。'},
  {eye:[.94,H+1.62,-10.84],target:[-2.37,1.88,4.7],aim:[-3.16,1.75,4.25],fov:61,title:'樓梯上回望大廳',text:'沿兩段階梯走回大廳，或在上層玻璃欄杆旁俯看接待台。樓層高度與尺寸依照片估算。'},
  {eye:[0,1.62,5.66],target:[0,2.74,-5.8],title:'沿階梯上樓',text:'按住前進鍵可走到上層。下一站將切換至獨立創作的單車展廊。'}
 ];
 return {group,spawn,entry,hotspots,bounds:[-11.8,11.8,-14.9,16.2],colliders:[[-8.35,-3.5,7.17,10.38],...columns.map(([x,z])=>[x-.47,x+.47,z-.47,z+.47])],floorAt}
}
