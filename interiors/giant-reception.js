// Guest-facing details based on the published reception photo and small floor
// plans in INTERIOR, Sept. 2021. The paired rooms are an illustrative section.
// Dimensions, partitions, openings, fittings and the furniture are interpretive.
const pi=Math.PI;
const sample=(a,b,n,fn)=>Array.from({length:n+1},(_,i)=>fn(a+(b-a)*i/n));
// The public plan and photographs show straighter returns and a shallow
// rebate below the counter cap. Radius, offsets and taper are estimates.
// The front circular span sits between two straight shoulders. Each turns
// through a square corner into a return, without rounding the entire desk.
const screen=(t,d=0)=>[(2.23+d)*Math.cos(t),11.22+(2.04+d)*Math.sin(t)];
const screenEdge=fn=>sample(.65,pi,52,fn);
const fieldWidth=1.27, radius=3.06;
function counterEdge(width,tip,back){
 const span=Math.asin(fieldWidth/radius);
 const arc=sample(-span,span,48,t=>[radius*Math.sin(t),tip+radius*(1-Math.cos(t))]);
 const z=arc[0][1];
 return [[-width,back],[-width,z],...arc,[width,z],[width,back]];
}
// Dimensions in the same local frame as the lobby. The lower ledge wraps
// continuously round the corners, with the biggest exposed area at each end.
const ledge=counterEdge(2.062,9.34,11.27);
const upper=counterEdge(1.972,9.363,11.14);
const cap=counterEdge(2.012,9.315,11.14);
export const reception=ledge.map(([x,z],i)=>[x,Math.min(z,cap[i][1])]);
reception.push(...screenEdge(t=>screen(t,.035)),reception[0]);
export const rear=16.34,far=20.4,half=2.32;
const door=-.78;
export const roomPlan=[
 [[-11.8,rear],[-half,rear],[-half,far],[half,far],[half,rear],[11.8,rear]],
 [[door,rear],[half,rear]],
 [[-.78,17.22],[1.79,17.22],[1.79,19.4],[-.78,19.4],[-.78,17.22]]
];
export function blockedRear(x,z){
 if(z<rear-.41)return false;
 if(Math.abs(x)>half-.36||z>far-.38)return true;
 if(z<rear+.4&&x>door-.31)return true;
 return z>16.91&&z<19.72&&x> -1.09;
}
export function buildReception({H,T,group,box,cyl,inst,strip,texture,plain,std,oak,slat,al,bronze,black,light,bright}){
 const graphite=std('#424145',{metalness:.22,roughness:.37});
 const pewter=std('#726c69',{metalness:.11,roughness:.55});
 const panel=std('#827e7a',{roughness:.67});
 const champagne=std('#b39372',{roughness:.4,metalness:.48});
 const trim=std('#b38e6a'),shade=std('#514942');
 const lit=plain('#ffefcf',{toneMapped:false});
 const faceMap=oak.map?.clone()||null;
 if(faceMap){faceMap.rotation=0;faceMap.repeat.set(1,1)}
 const veneer=std('#fff2e0',{map:faceMap,roughness:.46,emissive:'#372716'});
 // Run the UV coordinates along the arc so the grain follows both returns.
 function skin(a,b,mat){
  const geo=strip(a,b,mat).geometry,uv=geo.getAttribute('uv');
  for(let i=0;i<a.length;i++){
   const u=i/(a.length-1);
   uv.setXY(2*i,u*4.5+a[i][1]*.58,a[i][1]);
   uv.setXY(2*i+1,u*4.5+b[i][1]*.58,b[i][1]);
  }
 }
 // Keep the two corners sharp, with continuous normals only on the bowed face.
 // Use distance along the panel for the diagonal veneer (not the point index).
 const lift=(p,y)=>p.map(([x,z])=>[x,y,z]);
 const shell=(bottom,y0,top,y1,material)=>{
  const a=lift(bottom,y0),b=lift(top,y1),last=a.length-1;
  let length=0;
  for(const [i,j] of [[0,1],[1,2],[2,last-2],[last-2,last-1],[last-1,last]]){
   const tilt=material===veneer&&y0>.6&&(i===0||j===last)?-.53:.57;
   const uv=strip(a.slice(i,j+1),b.slice(i,j+1),material).geometry.getAttribute('uv');
   for(let k=i;k<=j;k++){
    if(k>i)length+=Math.hypot(a[k][0]-a[k-1][0],a[k][2]-a[k-1][2]);
    uv.setXY((k-i)*2,length*.67+y0*tilt,y0);
    uv.setXY((k-i)*2+1,length*.67+y1*tilt,y1)
   }
  }
 };
 function tier(low,high,inner,y0,y1,mat){
  shell(low,y0,high,y1,mat);shell(inner,y0,inner,y1,shade);
  for(const i of [0,low.length-1]){
   const uv=strip(lift([low[i],inner[i]],y0),lift([high[i],inner[i]],y1),mat).geometry.getAttribute('uv');
   const u=inner[i][0]*.67;
   uv.setXY(0,low[i][0]*.67-y0*.47,y0);uv.setXY(1,high[i][0]*.67-y1*.47,y1);
   uv.setXY(2,u-y0*.47,y0);uv.setXY(3,u-y1*.47,y1);
  }
 }
 const base=counterEdge(1.918,9.487,11.27);
 const kick=counterEdge(1.843,9.548,11.27);
 const inner=counterEdge(1.41,9.98,11.27);
 const staff=counterEdge(1.48,9.82,11.14);
 const top=(a,b,y,mat)=>strip(lift(a,y),lift(b,y),mat);
 tier(kick,kick,inner,.005,.038,graphite);
 top(kick,base,.038,shade);
 tier(base,ledge,inner,.038,.706,veneer);
 top(ledge,inner,.706,std('#5c4839',{roughness:.85}));
 tier(upper,cap,staff,.706,.979,veneer);
 tier(cap,cap,staff,.979,1.006,graphite);
 top(cap,staff,1.006,graphite);
 // The inner worktop is lower than the visitor ledge.
 box(shade,0,.741,10.38,2.4,.052,.67);
 for(const x of [-.63,.57]){
  box(black,x,1.049,10.45,.535,.312,.048);
  box(al,x,.875,10.44,.055,.223,.052);
  box(black,x,.783,10.5,.251,.035,.17);
  box(black,x,.80,10.628,.404,.017,.121);
  box(black,x,.48,11.31,.516,.106,.53);
  box(black,x,.774,11.565,.515,.652,.078);
  inst(cyl,black,x,.22,11.31,.066,.44,.066);
  inst(cyl,graphite,x,.05,11.31,.51,.056,.51)
 }
 // Rear screen and low credenza share an arc with a break on the entry side.
 const back=(y,d)=>screenEdge(t=>{const [x,z]=screen(t,d);return [x,y,z]});
 skin(back(.062,-.07),back(.71,.012),veneer);
 skin(back(.062,-.49),back(.724,-.49),shade);
 strip(back(.723,.022),back(.723,-.49),graphite);
 strip(back(.71,.012),back(.723,.022),graphite);
 for(const i of [0,52])strip([back(.06,-.07)[i],back(.71,.012)[i]],[back(.06,-.49)[i],back(.723,-.49)[i]],oak);
 for(let i=0;i<=8;i++){
  const [x,z]=screen(.65+(pi-.65)*i/8,-.032);
  box(black,x,1.795,z,.029,2.15,.031)
 }
 for(let j=0;j<13;j++){
  const points=screenEdge(t=>screen(t));
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i];
   box(slat,(x+u)/2,.84+j*.156,(z+v)/2,Math.hypot(u-x,v-z)+.003,.037,.082,Math.atan2(z-v,u-x));
  }
 }
 // Continue the wall into two stacked meeting bays, leaving the same clear
 // passage at each level. No other office or restricted circulation is modelled.
 const felt=std('#676967',{roughness:.94}),wall=std('#d0c5b4');
 const seat=[std('#997765'),std('#45606a')];
 const rug=[std('#847769'),std('#686f76')];
 const linen=std('#ede6d9',{roughness:.72,emissive:'#494439'});
 const wood=std('#bd9771'),tint=plain('#9fb2b9',{opacity:.14,transparent:true,depthWrite:false});
 const glow=texture(128,256,(g,w,h)=>{
  const a=g.createRadialGradient(w/2,0,0,w/2,0,w/2);a.addColorStop(0,'#ffe7bd');a.addColorStop(.55,'#ffd09b65');a.addColorStop(1,'#ffc58d00');
  g.scale(1,3.8);g.fillStyle=a;g.fillRect(0,0,w,h)
 });
 const wash=plain('#ffebd3',{map:glow,transparent:true,opacity:.45,depthWrite:false});
 const sign=(level)=>plain('#fff',{map:texture(512,152,(g,w,h)=>{
  g.fillStyle='#39393b';g.fillRect(0,0,w,h);
  g.fillStyle='#fff3dc';g.font='bold 55px sans-serif';g.fillText(level+'F',29,68);
  g.font='500 44px sans-serif';g.fillText('會議室',177,66);
  g.font='24px sans-serif';g.fillText('MEETING   ROOM',181,113);
  g.fillStyle='#cda978';g.fillRect(141,22,3,107);
 }),toneMapped:false});
 // Bevel the table and upholstery as continuous surfaces, including the ends.
 const forms=new Map();
 function rounded(mat,x,y,z,w,h,d,r,tilt=0){
  const key=[w,h,d,r,tilt].join('/');
  if(!forms.has(key)){
   const shape=new T.Shape(),b=Math.min(.014,h*.21),u=w/2-b,v=d/2-b;
   shape.moveTo(-u+r,-v);shape.lineTo(u-r,-v);
   shape.quadraticCurveTo(u,-v,u,-v+r);shape.lineTo(u,v-r);
   shape.quadraticCurveTo(u,v,u-r,v);shape.lineTo(-u+r,v);
   shape.quadraticCurveTo(-u,v,-u,v-r);shape.lineTo(-u,-v+r);
   shape.quadraticCurveTo(-u,-v,-u+r,-v);
   const g=new T.ExtrudeGeometry(shape,{depth:h-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:9});
   g.rotateX(-pi/2);g.translate(0,b-h/2,0);
   const pos=g.getAttribute('position'),uv=g.getAttribute('uv');
   for(let j=0;j<pos.count;j++)uv.setXY(j,pos.getX(j)/w+.5,pos.getZ(j)/d+.5);
   if(tilt)g.rotateZ(tilt);
   forms.set(key,g)
  }
  const geo=forms.get(key);
  inst(geo,mat,x,y,z,1,1,1);
 }
 const contact=plain('#231d19',{map:texture(96,96,(g,w,h)=>{
  const grad=g.createRadialGradient(48,48,0,48,48,48);
  grad.addColorStop(0,'#ffffffda');grad.addColorStop(.5,'#ffffff79');grad.addColorStop(1,'#ffffff00');
  g.fillStyle=grad;g.fillRect(0,0,w,h)
 }),transparent:true,opacity:.62,depthWrite:false});
 function shadow(x,y,z,w,d){
  const o=new T.Mesh(shadowPlane,contact);o.position.set(x,y,z);o.scale.set(w,d,1);o.rotation.x=-pi/2;group.add(o)
 }
 const shadowPlane=new T.PlaneGeometry(1,1);
 const weave=texture(256,256,(g,w,h)=>{
  const data=g.createImageData(w,h);let state=97;
  for(let k=0;k<data.data.length;k+=4){
   state=(Math.imul(1664525,state)+1013904223)>>>0;
   const p=190+(state>>>26);
   data.data.set([p,p,p,255],k)
  }
  g.putImageData(data,0,0)
 });
 weave?.repeat.set(5,5);
 const cobalt=std('#466471'),paper=std('#f9f5ed'),leather=std('#6c4a37');
 // Carpet and table remain behind the sidelight. Use a wide rounded end for
 // the table and slim frames with separate seats, backs and armrests.
 function furnish(y,level){
  rug[level].map=weave;
  shadow(.46,y+.034,18.32,3.5,3.8);
  box(rug[level],0,y+.016,18.35,4.61,.032,4.11);
  box(linen,0,y+3.12,18.35,4.69,.13,4.17);
  for(const s of [-1,1]){
   box(panel,s*half,y+1.55,18.36,.11,3.15,4.13);
   box(bronze,s*(half-.065),y+.08,18.36,.021,.11,4.1);
   for(let i=0;i<5;i++){
    const z=16.84+i*.746;
    box(s>0?felt:pewter,s*(half-.073),y+1.58,z,.057,2.87,.725);
   }
  }
  box(wall,0,y+1.56,far,4.64,3.14,.13);
  for(let i=0;i<19;i++)box(wood,-2.21+i*.064,y+1.53,far-.092,.037,3.03,.042);
  box(bronze,.48,y+1.53,far-.097,2.05,1.2,.084);
  box(stdScreen,.48,y+1.53,far-.148,1.996,1.143,.024);
  box(wood,.48,y+.41,far-.22,2.48,.56,.31);
  box(graphite,.48,y+.712,far-.222,2.53,.034,.356);
  for(const x of [-.34,.48,1.28])box(bronze,x,y+.41,far-.377,.011,.557,.01);
  for(const z of [17.72,18.9]){
   inst(cyl,graphite,.46,y+.412,z,.103,.684,.103);
   inst(cyl,graphite,.46,y+.062,z,.64,.046,.64)
  }
  rounded(level?linen:oak,.46,y+.769,18.31,1.08,.066,level?1.8:2.3,level?.51:.39);
  box(graphite,.46,y+.805,18.31,.127,.009,.47);
  for(const z of [17.78,18.74]){
   box(level?cobalt:leather,.716,y+.818,z,.238,.023,.303);
   box(paper,.716,y+.833,z,.212,.01,.284);
   box(al,.735,y+.842,z+.037,.012,.01,.178,.72);
  }
  for(const side of [-1,1])for(const z of level?[17.88,18.74]:[17.61,18.31,19.01]){
   const x=.46+side*.896;
   shadow(x,y+.036,z,1.1,1.18);
   inst(cyl,black,x,y+.267,z,.063,.359,.063);
   for(let i=0;i<3;i++){
    box(graphite,x,y+.091,z,.586,.035,.036,i*pi/3);
    for(const t of [-1,1])inst(cyl,black,x+t*.261*Math.cos(i*pi/3),y+.054,z+t*.261*Math.sin(i*pi/3),.066,.044,.066);
   }
   rounded(seat[level],x,y+.485,z,.523,.097,.50,.105);
   rounded(seat[level],x+side*.233,y+.728,z,.079,.496,.497,.025,-side*.12);
   for(const s of [-1,1]){
    box(graphite,x,y+.59,z+s*.244,.038,.213,.028);
    rounded(graphite,x,y+.68,z+s*.244,.305,.031,.043,.009)
   }
  }
  if(level){
   box(cobalt,.46,y+2.48,18.31,.17,.077,1.68);
   box(lit,.46,y+2.438,18.31,.146,.012,1.63);
   for(const z of [17.71,18.91])inst(cyl,black,.46,y+2.781,z,.013,.55,.013)
  }
  for(const x of [-1.46,1.68]){
   box(shade,x,y+3.043,18.35,.114,.053,3.55);
   box(light,x,y+3.011,18.35,.068,.018,3.49);
  }
  const lamp=new T.PointLight(level?'#e4efff':'#fff0d7',14,5.5,2);
  lamp.position.set(.23,y+2.66,18.2);group.add(lamp);
 }
 const stdScreen=std('#25323c',{roughness:.28,metalness:.31,emissive:'#14232c'});
 for(let level=0;level<2;level++){
  const y=level*H,h=level?3.96:3.29;
  furnish(y,level);
  // Shadow gaps between the matte metal wall panels above and beside the door.
  for(const side of [-1,1]){
   const wing=12-half;
   box(shade,side*(half+wing/2),y+h/2,rear+.01,wing,h,.142);
   for(let j=0;j<8;j++){
    const x=side*(half+(j+.5)*wing/8),isWindow=j===3||j===4;
    box(isWindow?bright:j%2?pewter:panel,x,y+1.524,rear-.08,wing/8-.018,3.034,.046);
    box(pewter,x,y+(3.05+h)/2,rear-.08,wing/8-.016,h-3.05,.049);
    if(isWindow){
     box(graphite,x,y+1.54,rear-.13,.042,3.05,.052);
     box(graphite,x,y+2.43,rear-.13,wing/8,.043,.05);
    }else if(j===1||j===6){
     box(graphite,x,y+1.22,rear-.12,1.06,2.44,.048);
     box(pewter,x,y+1.207,rear-.148,.998,2.402,.027);
     box(al,x+side*.383,y+1.09,rear-.176,.029,.343,.036);
    }else if(j===0||j===5){
     box(wash,x,y+1.92,rear-.127,1.21,2.26,.014);
     inst(cyl,lit,x,y+3.026,rear-.35,.134,.032,.134);
    }
   }
   box(black,side*(half+wing/2),y+.051,rear-.125,wing,.095,.022);
  }
  box(pewter,0,y+(h+2.51)/2,rear,2*half,h-2.51,.17);
  box(bronze,0,y+2.506,rear-.026,2*half,.052,.193);
  box(lit,-1.54,y+2.47,rear-.026,1.42,.022,.056);
  box(pewter,1.88,y+1.25,rear,.88,2.5,.166);
  box(pewter,-.373,y+1.25,rear,.814,2.5,.166);
  box(sign(level+1),-.365,y+1.565,rear-.1,.688,.204,.038);
  for(const x of [-half,door,.034,.735,1.436,half])box(graphite,x,y+1.26,rear,.049,2.52,.202);
  box(tint,.735,y+1.25,rear,1.37,2.49,.031);
  for(const a of [1.094,1.156])box(linen,.735,y+a,rear-.027,1.36,.021,.015);
  box(graphite,.735,y+.059,rear,1.4,.095,.12);
  box(graphite,0,y+.025,rear-.005,4.6,.03,.066);
  if(level)box(panel,0,y+3.58,18.35,4.8,.79,4.16);
  else box(panel,0,4.02,18.37,4.75,1.48,4.19);
 }
}
