// 漫遊中科 | 康寧展廳（虛擬示意，非廠區平面圖）
// Technology themes: official public Corning pages. All exhibit/lobby geometry is original.
const SOURCES = [
 'https://www.ctsp.gov.tw/files/40367fba-72f0-4930-8509-34eed8f25b32.pdf#page=20',
 'https://www.corning.com/worldwide/en/about-us/news-events/news-releases/2018/03/corning-and-auo-launch-solar-panel-project-to-generate-green-power.html',
 'https://www.corning.com/tw/zh_tw/products/display-glass/our-legacy/fusion-for-the-future.html',
 'https://www.corning.com/tw/zh_tw/products/display-glass/products/corning-astra-glass.html',
 'https://www.corning.com/tw/zh_tw/about-us/company-profile/corning-in-taiwan.html',
];
const BLUE=0x185a77, DARK=0x112732, ICE=0xa9d3dd, WHITE=0xf5f4ed, WOOD=0xb4916a;
const bounds=[-10.16,10.16,-15.89,11.57];
const colliders=[
 [4.74,9.88,5.21,6.63], [-9.69,-7.68,4.56,6.01],[-9.68,-7.79,7.03,8.36],[-7.63,-6.77,5.96,6.84], [-10.1,-9.04,8.9,10.1],
 [-1.86,1.86,-2.72,-.28], [-7.84,-3.97,-2.94,-.54], [3.96,7.85,-3.05,-.66],
 [-9.86,-8.7,-10.38,-5.87], [-1.8,1.8,-10.85,-8.75], [7.56,9.73,-11.95,-6.75],
 [-2.04,2.04,-15.63,-14.38], [8.94,10.12,8.76,10.0],
];
const hotspots=[
 {eye:[2.3,1.65,9.64],portrait:[0,1.65,11.17],target:[0,2.12,4.54],title:'康寧｜水幕大廳',text:'2014 年參訪紀錄提及水幕大廳。橘色牆面取自團照背景，水幕造型、方位與尺寸均為推估，現況未核實。'},
 {eye:[.77,1.65,2.57],portrait:[0,1.65,3.55],target:[0,1.34,-1.5],title:'01　看得見的玻璃邊',text:'正面容易看穿一片透明玻璃；走到它旁邊，就能看見更明顯的玻璃邊緣與反光。這座多片展架是原創教育模型，不代表尺寸、配方或實際生產設備。'},
 {eye:[-5.9,1.65,.87],portrait:[-5.92,1.65,2.6],target:[-5.92,1.29,-1.80],fov:47,title:'02　顯示玻璃基板',text:'顯示器用玻璃基板是承載面板結構的平整玻璃，不等於面板外側手摸到的保護玻璃。展示的分層間隔為示意，非任何一款產品的實際截面。'},
 {eye:[5.92,1.65,.91],portrait:[5.92,1.65,2.7],target:[5.92,1.34,-1.91],fov:47,title:'03　透明與反射',text:'繞著斜置的玻璃走一圈。不同觀察角度下會看到板邊高光與背景色；玻璃可同時透過、反射一部分光。這裡不模擬實測穿透率。'},
 {eye:[0,1.65,-6.15],target:[0,1.78,-9.78],title:'04　熔融下拉原理',text:'康寧公開資料展示，熔融玻璃從槽體兩側向下流動，在下端會合成玻璃片。展台只表達原理，不對應台中的產線設備、工藝條件或廠內位置。'},
 {eye:[4.64,1.65,-8.94],portrait:[2.24,1.65,-9.56],target:[8.93,1.95,-9.53],title:'05　顯示材料的用途',text:'從平板、筆電到高解析度大型顯示器，面板都需要平整穩定的材料。此展牆參考康寧公開 Astra 玻璃資料，不代表台中廠各線別的型號。'},
 {eye:[0,1.65,-11.48],portrait:[-3.14,1.65,-8.74],aim:[-1.87,2.68,-15.91],target:[0,2.54,-15.91],fov:65,title:'06　從材料走到產品',text:'看完材料展示，可沿左側或右側走廊返回虛擬入口。照片與真實建築對照只適用於外觀；這裡的室內裝修與配置都是示意。'}
];
const CJK='"Noto Sans CJK TC","PingFang TC","Microsoft JhengHei","sans-serif"';
function tex(T,w,h,paint,color=true){
 if(typeof document==='undefined'&&typeof OffscreenCanvas==='undefined')return null;
 const c=typeof document==='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');if(!g)return null;paint(g,w,h);
 const t=new T.CanvasTexture(c);if(color)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
function round(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function paintSign(g,w,h,{cap='',heading='',sub='',dark=false,accent='#2594aa',variant='sign'}={}){
 const pal=dark?{paper:'#142b36',ink:'#f5fbfc',muted:'#b4d4d9'}:{paper:'#edf2f1',ink:'#123442',muted:'#3d626c'};
 g.fillStyle=pal.paper;g.fillRect(0,0,w,h);
 if(variant==='lobby'){
  const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#123641');q.addColorStop(1,'#326e82');g.fillStyle=q;g.fillRect(0,0,w,h);
  for(let i=0;i<9;i++){g.strokeStyle=i%3===0?'#a6d5d94d':'#afdbdf30';g.lineWidth=3;g.beginPath();g.moveTo(w*.56+i*w*.035,h);g.lineTo(w*.79+i*w*.035,0);g.stroke();}
 }
 const inset=Math.round(w*.058);
 g.fillStyle=accent;g.fillRect(inset,h*.165,w*.062,Math.max(2,h*.022));
 g.fillStyle=pal.muted;g.font='600 '+Math.round(h*.105)+'px '+CJK;g.fillText(cap,inset,h*.355,w-2*inset);
 g.fillStyle=pal.ink;g.font='700 '+Math.round(h*.264)+'px '+CJK;g.fillText(heading,inset,h*.65,w-2*inset);
 g.fillStyle=pal.muted;g.font='400 '+Math.round(h*.116)+'px '+CJK;g.fillText(sub,inset,h*.843,w-2*inset);
}
function displayGraphic(g,w,h,i){
 const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#123848');gr.addColorStop(.53,i%2?'#50878a':'#355975');gr.addColorStop(1,i%2?'#daa875':'#b9d5c9');g.fillStyle=gr;g.fillRect(0,0,w,h);
 for(let a=0;a<7;a++){
  g.strokeStyle=a%2?'#f4effd66':'#c4feec45';g.lineWidth=2+a;
  g.beginPath();g.moveTo(-20,h*.53+a*12);
  g.bezierCurveTo(w*.23,h*.11+a*28,w*.54,h*.85-a*27,w+20,h*.28+a*20);g.stroke();
 }
 g.fillStyle='#123440c9';round(g,w*.045,h*.08,w*.29,h*.12,8);g.fill();
 g.font='600 '+Math.round(h*.06)+'px '+CJK;g.fillStyle='#e9f4ef';g.fillText(['NOTEBOOK','TABLET','LARGE DISPLAY'][i%3],w*.07,h*.16,w*.24);
}
export function buildInterior(T,ctx={}){
 const group=new T.Group();group.name='康寧｜虛擬玻璃展廳';
 group.userData={illustrative:true,sources:[...SOURCES],building:'corning'};
 const stoneMap=tex(T,256,256,(g,w,h)=>{
  g.fillStyle='#dbdbd2';g.fillRect(0,0,w,h);
  for(let i=0;i<1050;i++){const x=(i*53.871)%w,y=(i*23.907)%h,r=.2+(i%10)*.099;g.fillStyle=i%2?'#66665027':'#fff9dc60';g.fillRect(x,y,r*(i%4+1),r);}
  for(let i=0;i<6;i++){g.lineWidth=1;g.strokeStyle='#f2eedf34';g.beginPath();g.moveTo(0,30+i*39);g.bezierCurveTo(70,74+i*39,120,-10+i*39,256,20+i*39);g.stroke();}
 });
 const maple=tex(T,256,128,(g,w,h)=>{
  const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#c5a787');gr.addColorStop(.55,'#b19374');gr.addColorStop(1,'#c5a182');g.fillStyle=gr;g.fillRect(0,0,w,h);
  for(let i=0;i<150;i++){g.strokeStyle=i%6?'#5f4a3221':'#f9edd45c';g.lineWidth=(i%9+2)*.12;g.beginPath();const y=(i*5.413)%h;g.moveTo(0,y);g.bezierCurveTo(52,y-2.8,166,y+3.6,256,y-.6);g.stroke();}
 });
 const mats={};
 const std=(key,color,rough=.65,metal=0,extra={})=>mats[key]=new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,...extra});
 const basic=(key,color,extra={})=>mats[key]=new T.MeshBasicMaterial({color,...extra});
 std('stone',WHITE,.43,.06,stoneMap?{map:stoneMap}:{});std('wood',0xfff8ec,.56,.01,maple?{map:maple}:{color:WOOD});
 std('wall',0xf5f4ef,.82);std('chalk',0xf2eee3,.77);std('ceiling',0xebebe4,.97,0,{emissive:0x5f6b70,emissiveIntensity:.41});
 std('greige',0xa7a49a,.78);std('joint',0x898e8a,.68);std('slate',0x314852,.62);
 std('ocean',BLUE,.48,.08);std('ink',DARK,.56,.12);std('alum',0x495455,.48,.47);std('pall',0x9baeb0,.37,.56);
 std('seat',0x345965,.9);std('seat2',0x4b7680,.92);std('green',0x527752,.9);std('green2',0x799478,.9);
 std('soil',0x645747,.95);std('sand',0xa6b29b,.95);
 basic('light',0xffefcf);basic('cool',0x92edff);basic('mark',0xd1f9ff);
 basic('surface',0x8bbdcc,{transparent:true,opacity:.12,side:T.DoubleSide,depthWrite:false});
 basic('glaze',0xc8e6e8,{transparent:true,opacity:.06,side:T.DoubleSide,depthWrite:false});
 basic('smoke',0x2677a0,{transparent:true,opacity:.17,side:T.DoubleSide,depthWrite:false});
 basic('ice',ICE,{transparent:true,opacity:.33,side:T.DoubleSide,depthWrite:false});
 basic('filt',0x633ae0,{transparent:true,opacity:.24,side:T.DoubleSide,depthWrite:false});
 basic('warmf',0xffad60,{transparent:true,opacity:.24,side:T.DoubleSide,depthWrite:false});
 const cache={}, batches=new Map(), dummy=new T.Object3D();
 let objectCount=0, lampCount=0;
 const geo=(key,fn)=>cache[key]??(cache[key]=fn());
 const unit=geo('box',()=>new T.BoxGeometry());
 const box=(x,y,z,w,h,d,m='wall',rotation=0)=>place(unit,m,x,y,z,w,h,d,0,rotation,0);
 let device=null;
 function place(geometry,m,x,y,z,sw=1,sh=1,sd=1,ax=0,ay=0,az=0){
  // Scale the entire sample around its base, including hinge, keys and screen.
  if(device){
   const {cx,cz,k}=device;
   x=cx+(x-cx)*k;y=.96+(y-.96)*k;z=cz+(z-cz)*k;
   sw*=k;sh*=k;sd*=k;
  }
  const material=typeof m==='string'?mats[m]:m;
  if(!material)throw Error('Unknown material: '+m);
  if(material.transparent){const u=new T.Mesh(geometry,material);u.position.set(x,y,z);u.scale.set(sw,sh,sd);u.rotation.set(ax,ay,az);group.add(u);objectCount++;return u;}
  const key=geometry.id+':'+material.id;let b=batches.get(key);if(!b)batches.set(key,b={geometry,material,items:[]});
  dummy.position.set(x,y,z);dummy.scale.set(sw,sh,sd);dummy.rotation.set(ax,ay,az);dummy.updateMatrix();
  b.items.push(dummy.matrix.clone());objectCount++;
 }
 function soft(x,y,z,w,h,d,r,m='wood',a=0){
  const key=['soft',w,h,d,r].join(':');
  const sh=geo(key,()=>{
   const s=new T.Shape();const e=w/2-r;const j=d/2-r;
   s.moveTo(-e,-d/2);s.lineTo(e,-d/2);s.quadraticCurveTo(w/2,-d/2,w/2,-j);
   s.lineTo(w/2,j);s.quadraticCurveTo(w/2,d/2,e,d/2);s.lineTo(-e,d/2);s.quadraticCurveTo(-w/2,d/2,-w/2,j);
   s.lineTo(-w/2,-j);s.quadraticCurveTo(-w/2,-d/2,-e,-d/2);
   const b=new T.ExtrudeGeometry(s,{depth:h,steps:1,curveSegments:5,bevelEnabled:false});
   b.rotateX(-Math.PI/2);b.translate(0,-h/2,0);return b;
  });return place(sh,m,x,y,z,1,1,1,0,a);
 }
 function cylinder(x,y,z,rt,rb,h,m,segments=16){
  return place(geo(['cy',rt,rb,h,segments].join(':'),()=>new T.CylinderGeometry(rt,rb,h,segments)),m,x,y,z);
 }
 function edge(a,b,r,m='cool',s=6){
  const d=new T.Vector3(...b).sub(new T.Vector3(...a)),n=d.length();if(n<1e-5)return;
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
  const e=new T.Euler().setFromQuaternion(q);
  return place(geo('edge'+s,()=>new T.CylinderGeometry(1,1,1,s)),m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,n,r,e.x,e.y,e.z);
 }
 function panel(spec,x,y,z,w,h,a=0,fontHeight=320){
  const g=geo('plane',()=>new T.PlaneGeometry()),map=tex(T,Math.round(fontHeight*w/h),fontHeight,(p,W,H)=>paintSign(p,W,H,spec));
  const m=new T.MeshBasicMaterial(map?{map,toneMapped:false}:{color:spec.dark?DARK:WHITE});
  place(g,m,x,y,z,w,h,1,0,a);return m;
 }
 function picture(index,x,y,z,w,h,a=0){
  const map=tex(T,768,432,(p,W,H)=>displayGraphic(p,W,H,index)),m=new T.MeshBasicMaterial(map?{map,toneMapped:false}:{color:0x448ea3});
  place(geo('plane',()=>new T.PlaneGeometry()),m,x,y,z,w,h,1,0,a);
 }
 function roofLight(x,z,l,w=.085,a=0){
  box(x,5.76,z,w+.035,.078,l,'alum',a);box(x,5.716,z,w,.015,l*.993,'light',a);
 }
 function lamp(x,y,z,color,energy,d){
  const n=new T.PointLight(color,energy,d,2);n.position.set(x,y,z);group.add(n);lampCount++;
 }
 function heading(x,z,number,title,sub){
  box(x,1.155,z,.58,.135,.026,'ink');
  panel({cap:number,heading:title,sub,dark:true},x,1.156,z+.015,.55,.127,0,192);
 }
 function glassSlab(x,y,z,w,h,t,a=0,kind='surface',outline=true){
  box(x,y,z,w,h,t,kind,a);
  if(outline){
   const c=Math.cos(a),s=Math.sin(a),tr=(u,v)=>[x+u*c,y+v,z-u*s];
   const p=[tr(-w/2,-h/2),tr(w/2,-h/2),tr(w/2,h/2),tr(-w/2,h/2)];
   for(let i=0;i<4;i++)edge(p[i],p[(i+1)%4],i%2?.011:.009,i===1?'pall':'mark');
   edge(tr(-w*.44,h*.29),tr(w*.45,h*.405),.0028,'mark');
  }
 }
 // Room shell: one intentionally invented public-oriented level, no access-security features.
 box(0,-.065,-2.24,21.4,.126,28.3,'stone');
 for(let x=-10;x<=10;x+=1.25)box(x,.0001,-2.24,.011,.001,28.2,'joint');
 for(let z=-16;z<12;z+=1.5)box(0,.00025,z,21.35,.001,.01,'joint');
 box(0,2.92,-16.31,21.4,5.84,.22,'wall');
 box(10.68,2.92,-2.2,.22,5.84,28.2,'wall');
 box(-10.68,2.92,-10.16,.22,5.84,12.3,'wall');
 box(-10.68,2.93,4.0,.22,5.86,15.9,'glaze');
 box(0,5.92,-2.2,21.6,.18,28.45,'ceiling');
 box(0,5.68,-2.2,21.1,.18,.135,'ceiling');
 for(let a of [-1,1]){
  box(a*6.4,2.92,11.85,8.5,5.84,.16,'wall');
  box(a*2.07,2.92,11.81,.14,5.84,.18,'alum');
  box(a*10.54,.075,-2.2,.065,.15,28.15,'alum');
 }
 box(0,4.73,11.86,4.02,2.18,.18,'wall');
 box(0,3.58,11.79,4.25,.16,.32,'alum');
 box(0,.025,10.96,4.14,.05,1.12,'slate');
 panel({cap:'CTSP STUDIO',heading:'回到街景',sub:'RETURN TO MAP',dark:true},0,3.48,11.6,2.3,.40,Math.PI);
 for(let z=-3.75;z<12;z+=1.72){
  box(-10.56,2.8,z,.13,5.51,.064,'alum');box(-10.48,2.8,z,.035,5.51,.025,'pall');
 }
 for(let z of [2.53,10.42])box(10.40,2.87,z,.36,5.75,.40,'chalk');
 for(let y of [.14,2.0,3.62,5.53])box(-10.55,y,4.04,.13,.084,15.8,'alum');
 for(let z of [8.1,3.5,-1.2]){
  box(-10.39,2.87,z,.38,5.75,.40,'chalk');if(z<0)box(10.40,2.87,z,.36,5.75,.40,'chalk');
 }
 // An invented, decor-only pocket courtyard to give the west glass visual depth.
 box(-12.6,-.085,4,4.1,.14,15.9,'sand');
 box(-14.62,1.38,4,.16,2.75,15.9,'chalk');
 for(let z of [-1.5,2.45,7.3,10.2]){
  cylinder(-12.27,.76,z,.10,.15,1.53,'wood');
  for(let k=0;k<10;k++){
   const a=k*Math.PI*.73,rad=.29+(k%5)*.11;
   place(geo('foliage',()=>new T.IcosahedronGeometry(1,2)),k%3?'green':'green2',-12.27+Math.cos(a)*rad,1.95+k*.09,z+Math.sin(a)*rad,.48,.44,.58,k*.2,a,0);
  }
 }
 // Ceiling louvres and coves. Kept clear of view and bundled as instances.
 for(let z=-15.3;z<11.7;z+=2.28){
  box(0,5.785,z,21.1,.20,.11,'chalk');
  for(let x of [-7.7,-3.9,3.9,7.7]){cylinder(x,5.67,z,.095,.095,.108,'alum',12);cylinder(x,5.613,z,.067,.067,.018,'light',12);}
 }
 for(let x of [-8.8,-5.0,-2,2,5.0,8.8]){roofLight(x,-9.3,12.7,.066);roofLight(x,4.0,12.22,.066);}
 for(let z of [11.32,3.03,-5.42,-15.62])roofLight(0,z,16.95,.064,Math.PI/2);
 const ambient=new T.HemisphereLight(0xd8f5ff,0xb8b6ab,1.03);group.add(ambient);
 const sun=new T.DirectionalLight(0xf4f9ff,2.08);sun.position.set(-8,5,7);group.add(sun);
 for(const v of [[-5.4,4.62,7.6,0xffe6c6,18,13],[5.9,4.62,6.8,0xffeac7,26,13],[-.5,4.63,-.2,0xb5e9ff,26,12],[0,4.66,-10.15,0xd4f1ff,30,14],[6.0,4.58,-11.6,0xf6f8e8,14,12],[-5.5,4.65,-9.7,0xe1eaf0,15,12]])lamp(...v);
 // Very soft furniture contact gradients use tiny shared procedural textures, no shadow maps.
 const ao=tex(T,128,128,(g,w,h)=>{
   const gr=g.createRadialGradient(w/2,h/2,w*.28,w/2,h/2,w*.5);
   gr.addColorStop(0,'rgba(14,24,25,.19)');gr.addColorStop(.62,'rgba(14,24,25,.085)');gr.addColorStop(1,'rgba(14,24,25,0)');
   g.fillStyle=gr;g.fillRect(0,0,w,h);
 });
 if(ao){const am=new T.MeshBasicMaterial({map:ao,transparent:true,depthWrite:false});
  for(const [x,z,w,d] of [[7.36,5.92,6.4,2.37],[-8.50,7.5,2.8,1.92],[-8.55,5.22,2.8,1.92],[0,-1.51,5.1,3.57],[-5.92,-1.8,5.1,3.23],[5.92,-1.91,5.1,3.23],[0,-9.78,5.0,3.26],[8.65,-9.38,3.4,6.58],[-9.24,-8.13,2.5,5.89],[0,-14.98,4.97,2.2]]){
   const n=place(geo('plane',()=>new T.PlaneGeometry()),am,x,.0017,z,w,d,1,-Math.PI/2);n.renderOrder=2;
  }
 }
 // Entrance and reception, sightline opens to a translucent central sculpture.
 box(10.516,2.6,6.55,.12,4.15,7.1,'ink');
 for(let z=3.18;z<10;z+=.17)box(10.426,2.57,z,.112,4.07,.030,'wood');
 panel({cap:'CTSP WALKTHROUGH / CORNING',heading:'康寧｜玻璃展廳',sub:'虛擬示意・非實景或廠區配置',dark:true,variant:'lobby'},10.30,3.13,6.32,5.98,1.75,-Math.PI/2);
 soft(7.30,.51,5.92,4.87,1.02,1.26,.15,'wood');
 soft(7.30,.10,5.92,4.78,.20,1.20,.14,'ink');
 soft(7.30,1.047,5.92,5.06,.076,1.33,.15,'chalk');
 box(7.30,.645,6.572,4.46,.027,.008,'light');
 box(8.19,1.18,5.81,.28,.027,.20,'alum');
 box(8.21,1.35,5.83,.19,.24,.033,'pall');
 box(8.17,1.49,5.86,.49,.31,.036,'ink');
 picture(0,8.17,1.49,5.88,.455,.275);
 box(6.48,1.10,6.04,.36,.04,.27,'chalk');
 box(6.47,1.13,6.05,.31,.009,.23,'ocean');
 soft(9.36,.48,9.51,.75,.96,.80,.13,'stone');
 plant(9.36,.91,9.51,.57);
 // Soft seating with armrests, seams and a literal magazine detail.
 function chair(x,z,a=0){
  const u=(dx,dz)=>[x+dx*Math.cos(a)+dz*Math.sin(a),z-dx*Math.sin(a)+dz*Math.cos(a)];
  let q=u(0,0);soft(q[0],.375,q[1],1.55,.32,.83,.12,'seat',a);
  q=u(0,-.40);soft(q[0],.72,q[1],1.55,.63,.15,.06,'seat2',a);
  for(let k of [-1,1]){q=u(k*.72,.02);soft(q[0],.62,q[1],.15,.19,.76,.055,'seat',a);
   for(let d of [-.29,.29]){q=u(k*.61,d);box(q[0],.12,q[1],.055,.24,.055,'alum',a);}}
  q=u(0,-.305);box(q[0],.575,q[1],1.28,.015,.006,'slate',a);
 }
 function plant(x,y,z,s=1){
  cylinder(x,y+.245*s,z,.28*s,.22*s,.49*s,'greige');
  cylinder(x,y+.475*s,z,.246*s,.246*s,.02*s,'soil');
  for(let i=0;i<10;i++){
   const a=i*2.39996, l=(.24+.027*(i%4))*s,m=[x+Math.cos(a)*l,y+(.74+.053*i)*s,z+Math.sin(a)*l];
   edge([x,y+.48*s,z],m,.010*s,'green');
   place(geo('leaf',()=>new T.SphereGeometry(1,8,6)),i%3?'green':'green2',...m,.17*s,.09*s,.055*s,.4,a,i*.39);
  }
 }
 chair(-8.74,7.66,.24);chair(-8.56,5.31,2.88);
 cylinder(-7.20,.37,6.40,.42,.42,.065,'wood',24);cylinder(-7.20,.185,6.40,.027,.077,.34,'alum');
 box(-7.13,.415,6.32,.30,.023,.21,'ocean',-.24);box(-7.13,.403,6.32,.285,.008,.195,'chalk',-.24);
 plant(-9.60,0,9.50,1.12);
 // The 2014 CTSP visit mentions a water curtain. Geometry, placement and
 // present appearance are unknown. This entire installation can be disabled.
 const showWater=ctx.water!==false;
 const blocks=colliders.map(c=>[...c]);
 let animate;
 if(showWater){
  blocks.push([-4.34,4.34,4.01,4.48],[-2.28,2.28,4.45,5.08]);
  std('terra',0xbf601e,.48);std('terra2',0xcd6a27,.52);
  std('jamb',0x884320,.51);
  box(0,2.32,4.22,8.64,4.64,.32,'jamb');
  for(const s of [-1,1]){
   for(let k=0;k<6;k++)box(s*3.39,.386+k*.77,4.38,1.85,.754,.11,k%3?'terra':'terra2');
   for(let j=0;j<3;j++){
    box(s*(2.09+.148*j),2.34,4.49,.139,4.58,.087,'ice');
    box(s*(2.17+.148*j),2.34,4.506,.014,4.58,.08,'pall');
   }
   box(s*1.99,2.34,4.46,.051,4.58,.144,'ink');
   box(s*3.36,.064,4.49,1.9,.128,.058,'alum');
  }
  const backing=tex(T,512,512,(g,w,h)=>{
   const gr=g.createLinearGradient(0,0,0,h);
   for(const [s,col] of [[0,'#d6f4f2'],[.12,'#8fbdbc'],[.43,'#5d8a8d'],[.7,'#37636c'],[.96,'#204750'],[1,'#86bbbe']])gr.addColorStop(s,col);
   g.fillStyle=gr;g.fillRect(0,0,w,h);
   for(let i=0;i<400;i++){g.fillStyle=i%3?'#0d273315':'#ffffff29';g.fillRect((i*53.8)%w,0,1+i%4,h)}
  });
  basic('pool',0x437176);basic('waterBase',0xffffff,{map:backing,toneMapped:false});
  box(0,2.28,4.444,3.95,3.97,.068,'waterBase');
  const streams=[];
  let seed=781;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<2;i++){
   const flow=tex(T,768,768,(g,w,h)=>{
    for(let k=0;k<5800;k++){
     const x=rnd()*w,y=rnd()*h,l=4+33*rnd()**2,dx=rnd()*2-1;
     g.strokeStyle=k%5?'rgba(235,255,255,'+(.17+rnd()*.6)+')':'#12343d9c';
     g.lineWidth=.45+rnd()*1.9;
     for(const yy of [y,y-h]){
      g.beginPath();g.moveTo(x,yy);g.quadraticCurveTo(x+dx*2,yy+l*.55,x+dx,yy+l);g.stroke()
     }
    }
   });
   if(!flow)continue;
   flow.wrapT=T.RepeatWrapping;flow.repeat.y=1.35+i*.37;streams.push(flow);
   const mat=basic('stream'+i,0xffffff,{map:flow,transparent:true,opacity:i?.69:.48,depthWrite:false,toneMapped:false});
   place(geo('plane',()=>new T.PlaneGeometry()),mat,0,2.286,4.505+i*.041,3.88,3.9);
  }
  box(0,4.43,4.45,4,.41,.43,'alum');box(0,4.219,4.57,3.92,.018,.073,'light');
  soft(0,.147,4.64,4.54,.294,.87,.122,'ink');
  soft(0,.30,4.64,4.45,.052,.81,.113,'pall');
  soft(0,.337,4.64,4.27,.031,.68,.095,'pool');
  for(let k=0;k<285;k++){
   const r=.007+.026*rnd();
   place(geo('drop',()=>new T.SphereGeometry(1,5,4)),k%4?'mark':'cool',(rnd()-.5)*3.89,.35+rnd()**4*.116,4.547+rnd()*.16,r,r*.85,r*1.8)
  }
  let last=0;
  animate=(now,x,z,yaw)=>{
   if(now-last<50||z<4.4||(z-4.5)*Math.cos(yaw)+x*Math.sin(yaw)<-2)return false;
   last=now;streams.forEach((map,i)=>map.offset.y=now*(.00064+i*.00036)%1);return true;
  };
  const logo=tex(T,768,224,(g,w,h)=>{
   g.fillStyle='#fff9ed';g.font='bold 113px Georgia,serif';g.textAlign='center';g.fillText('CORNING',w/2,134,w-40);
   g.font='38px '+CJK;g.fillText('台 中  ·  水 幕 大 廳 示 意',w/2,203);
  });
  place(geo('plane',()=>new T.PlaneGeometry()),basic('letters',0xffffff,{map:logo,transparent:true,toneMapped:false}),-3.38,2.68,4.448,1.66,.485);
  // Abstract activity cards, no visitor portraits.
  for(let j=0;j<6;j++){
   const x=3.035+(j%2)*.678,y=2.79-Math.floor(j/2)*.51;
   box(x,y,4.47,.621,.437,.056,'chalk');picture(j%3,x,y,4.502,.568,.357);
  }
  lamp(0,4.34,5.77,0xb1eef3,9,6);
 }
 // 01: custom gallery sculpture: spaced thin glass fins, chamfered plinth and metal clamps.
 soft(0,.23,-1.51,3.66,.46,2.37,.23,'slate');
 soft(0,.46,-1.51,3.53,.042,2.24,.22,'pall');
 box(0,.481,-1.51,3.22,.016,.045,'cool');
 for(let i=0;i<8;i++){
  let x=(i-3.5)*.348,h=1.73+Math.sin(i*.67)*.42,z=-1.5+Math.cos(i*.64)*.19;
  glassSlab(x,.54+h/2,z,1.04,h,.028,Math.PI*.38,i%4===2?'smoke':'surface');
  for(let j of [-1,1])box(x+j*.12,.546,z+j*.37,.075,.128,.081,'alum',Math.PI*.38);
 }
 panel({cap:'01 / WALK AROUND',heading:'透光玻璃陣列',sub:'TRANSMISSION & EDGE LIGHT',dark:true},0,.40,-.33,1.59,.346);
 // Continuous but low-contrast floor inlay near the sculpture; not a queue.
 for(let s of [-1,1]){
  box(s*1.91,.001,-1.51,.009,.001,2.66,'pall');
  box(0,.001,-1.51+s*1.34,3.84,.001,.009,'pall');
 }
 // Repeated paneled gallery openings, but the walkable central and side aisles stay clear.
 for(let x of [-9.47,9.47]){
  box(x,4.70,-4.56,.30,.21,1.61,'slate');
  box(x,4.574,-4.56,.10,.012,1.49,'cool');
 }
 box(0,4.987,-5.2,19.25,.216,.14,'slate');
 panel({cap:'MATERIALS GALLERY',heading:'從玻璃到顯示',sub:'概念展廳・示意展示',dark:true},0,4.93,-5.122,3.95,1.12);
 // 02 & 03 display tables; inspect from either side.
 function demoTable(x,z,variant){
  soft(x,.463,z,3.8,.92,2.17,.16,'chalk');
  soft(x,.08,z,3.65,.16,2.06,.16,'slate');
  soft(x,.94,z,3.86,.056,2.21,.18,'stone');
  box(x,1.003,z,3.18,.024,.033,'cool');
  if(variant===0){
   for(let i=0;i<5;i++){const k=(i-2)*.41;
    box(x+k,1.02,z,.11,.128,.49,'alum');
    glassSlab(x+k,1.38+i*.018,z,.93,.64+i*.035,.016,Math.PI*.38,['ice','surface','filt','smoke','surface'][i]);
    box(x+k,1.005,z+.61,.26,.012,.23,'slate');
   }
   heading(x,z+1.095,'02','顯示玻璃基板','SUBSTRATE');
  }else{
   glassSlab(x-.40,1.712,z,1.48,1.31,.045,Math.PI*.25,'surface');
   glassSlab(x+.18,1.54,z-.21,1.15,.98,.042,-Math.PI*.15,'warmf');
   glassSlab(x+.59,1.37,z+.11,.9,.64,.04,-Math.PI*.33,'smoke');
   for(let i=0;i<3;i++)box(x-.53+i*.57,1.03,z+.16,.13,.142,.14,'alum');
   heading(x,z+1.095,'03','透明與反射','REFLECTION');
  }
 }
 demoTable(-5.92,-1.80,0);demoTable(5.92,-1.91,1);
 // Left wall milestones: layered display-ready placards, glass sheet samples behind panels.
 for(let i=0;i<4;i++){
  const z=-6.45-i*2.03;
  box(-10.50,1.90,z,.16,3.15,1.93,'slate');
  box(-10.405,1.11,z,.033,.80,1.58,'chalk');
  panel({cap:'MATERIAL STUDY 0'+(i+1),heading:['玻璃基板','表面平整','透光特性','材料應用'][i],sub:['DISPLAY','FLATNESS','LIGHT','APPLICATIONS'][i]},-10.38,1.12,z,1.46,.64,Math.PI/2);
  glassSlab(-10.27,2.38,z,1.11,.97,.022,Math.PI/2,['surface','ice','smoke','surface'][i],true);
  box(-10.22,1.841,z,.42,.03,1.4,'pall');
 }
 soft(-9.24,.45,-8.13,1.07,.90,4.54,.09,'wood');
 soft(-9.24,.921,-8.13,1.13,.045,4.59,.09,'chalk');
 box(-9.28,.94,-8.13,.61,.021,3.92,'slate');
 for(let i=0;i<8;i++){
  const z=-9.77+i*.47;
  glassSlab(-9.30,1.27,z,.38,.63,.018,Math.PI/1.82,['smoke','surface','ice'][i%3],true);
 }
 // 04: open exhibit model of the publicly described idea, deliberately no scale or plant geometry.
 soft(0,.38,-9.78,3.54,.76,2.08,.19,'slate');
 soft(0,.78,-9.78,3.48,.05,2.02,.19,'chalk');
 const cross=new T.Shape();cross.moveTo(-.86,.45);cross.lineTo(-.73,.27);cross.lineTo(0,-.53);cross.lineTo(.73,.27);cross.lineTo(.86,.45);cross.lineTo(.64,.45);cross.lineTo(.57,.32);cross.lineTo(0,-.30);cross.lineTo(-.57,.32);cross.lineTo(-.64,.45);cross.closePath();
 const xe=new T.ExtrudeGeometry(cross,{steps:1,depth:.57,bevelEnabled:false});xe.translate(0,0,-.284);
 place(xe,'alum',0,2.58,-9.86);
 for(let side of [-1,1]){
  const pts=[[side*.90,3.07,-9.85],[side*.69,2.89,-9.85],[side*.36,2.53,-9.85],[0,2.12,-9.85]];
  for(let j=0;j<pts.length-1;j++) edge(pts[j],pts[j+1],.036,'cool');
  box(side*.89,1.65,-9.88,.08,1.76,.10,'pall');
  box(side*.89,2.34,-9.88,.38,.067,.10,'pall');
 }
 glassSlab(0,1.56,-9.85,1.51,1.06,.024,0,'smoke');
 for(let q of [-.68,-.43,-.19,.19,.43,.68])edge([q,2.034,-9.824],[q,1.09,-9.824],.006,'mark');
 heading(0,-8.74,'04','熔融下拉原理','FUSION DRAW');
 // 05: real-scale screen *examples*, not replicas of any vendor products.
 soft(8.65,.45,-9.38,2.1,.90,5.18,.12,'wood');
 soft(8.65,.93,-9.38,2.16,.060,5.23,.12,'chalk');
 for(let i=0;i<3;i++){
  const z=[-8.09,-9.16,-10.58][i],x=[8.13,8.23,8.92][i],w=[1.05,.75,1.45][i],h=[.62,.49,.82][i];
  device={cx:x,cz:z,k:[.34,.36,1][i]};
  if(i===0){
   // Small notebook with actual keyboard and hinge, not a desktop monitor icon.
   soft(x-.30,1.00,z,.59,.039,1.11,.025,'alum');
   box(x-.337,1.022,z,.35,.012,.92,'ink');
   for(let u=0;u<5;u++)for(let k=0;k<12;k++)box(x-.247-u*.052,1.031,z+(k-5.5)*.065,.044,.008,.052,'slate');
   box(x-.538,1.024,z,.105,.009,.29,'pall');
   edge([x-.052,1.022,z-w*.49],[x-.052,1.022,z+w*.49],.027,'alum');
   box(x,1.015+h/2,z,.061,h+.05,w+.04,'ink');picture(i,x-.033,1.015+h/2,z,w,h,-Math.PI/2);
  }else if(i===1){
   box(x+.067,.996,z,.36,.041,.48,'alum');box(x+.065,1.231,z,.104,.493,.065,'pall');
   soft(x,1.40,z,.044,.53,w+.045,.019,'ink');picture(i,x-.026,1.40,z,w,.482,-Math.PI/2);
   box(x-.024,1.397,z+w*.509,.011,.018,.02,'pall');
  }else{
   box(x,.991,z,.58,.047,w*.42,'alum');box(x,1.116,z,.072,.27,.081,'alum');
   box(x,1.251+h/2,z,.10,h+.055,w+.062,'ink');
   picture(i,x-.052,1.251+h/2,z,w,h,-Math.PI/2);
   box(x-.052,1.24,z,.012,.009,.065,'pall');
  }
  device=null;
  box(x-(i===2?.65:.37),.978,z,.17,.022,.27,'slate');
 }
 panel({cap:'05 / FROM MATERIAL TO DEVICE',heading:'顯示材料的用途',sub:'平板・筆電・高解析度顯示器',dark:true,variant:'lobby'},10.49,3.12,-9.28,5.50,1.42,-Math.PI/2);
 // End wall and reserve turning area with two clear return aisles.
 box(0,2.55,-16.12,17.3,4.45,.20,'ink');
 for(let i=0;i<22;i++) {
  let x=-8.2+i*.78;box(x,2.55,-15.995,.055,4.42,.035,'pall');box(x+.02,4.53,-15.967,.015,.38,.012,'cool');
 }
 panel({cap:'06 / GLASS IN EVERYDAY LIFE',heading:'從材料，走到產品',sub:'沿左右走道返回入口・室內配置為虛擬示意',dark:true,variant:'lobby'},0,2.75,-15.91,8.98,1.98);
 soft(0,.260,-14.98,3.98,.52,1.22,.22,'chalk');
 soft(0,.523,-14.98,3.97,.019,1.20,.22,'seat');
 for(const {geometry,material,items} of batches.values()){
  if(items.length===1){
   const m=new T.Mesh(geometry,material);items[0].decompose(m.position,m.quaternion,m.scale);group.add(m);
  }else{
   const m=new T.InstancedMesh(geometry,material,items.length);
   for(let i=0;i<items.length;i++)m.setMatrixAt(i,items[i]);
   m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();group.add(m);
  }
 }
 group.userData.stats={geometryInstances:objectCount,materialBatches:batches.size,lights:lampCount+2};
 const spawn=[0,1.65,10.93];
 const entry={eye:spawn,target:[0,2.09,4.42],title:'水幕大廳｜2014 年參訪紀錄',text:'水幕位置、尺寸與造型為示意。從兩側繞行可前往虛擬玻璃展區。'};
 if(!showWater){entry.title='玻璃主題展廳';entry.text='虛擬科普展示';}
 return {group,spawn,entry,animate,notice:showWater?'水幕位置及造型為推估 · 展區為虛擬示意':'虛擬展廳 · 非實際配置',bounds:[...bounds],colliders:blocks,hotspots:hotspots.slice(showWater?0:1)};
}
