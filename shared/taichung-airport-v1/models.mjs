import {project} from './api.mjs';
// Positive local Z faces the street. Explicit mesh buffers allow a single draw
// for all the opaque panels, curved ribs and railings of each building.
export function kit(T,root=new T.Group()){
 const xyz=[],rgb=[],pal=new Map(),V=(a)=>new T.Vector3(...a);
 function tri(c,a,b,d){
  if(!pal.has(c))pal.set(c,new T.Color(c).toArray());const p=pal.get(c);
  xyz.push(...a,...b,...d);rgb.push(...p,...p,...p)
 }
 const q=(c,a,b,d,e)=>{tri(c,a,b,d);tri(c,a,d,e)};
 function box(c,x,y,z,w,h,d,a=0){
  const m=Math.cos(a),s=Math.sin(a);
  const p=(i,j,k)=>[x+(i*w*m+k*d*s)/2,y+j*h/2,z+(k*d*m-i*w*s)/2];
  for(const u of [1,-1]){
   q(c,p(-1,-1,u),p(1,-1,u),p(1,1,u),p(-1,1,u));
   q(c,p(u,-1,-1),p(u,1,-1),p(u,1,1),p(u,-1,1));
   q(c,p(-1,u,-1),p(-1,u,1),p(1,u,1),p(1,u,-1))
  }
 }
 function rod(c,a,b,r,r2=r,n=7){
  const w=V(b).sub(V(a)).normalize(),u=w.clone().cross(Math.abs(w.y)<.9?V([0,1,0]):V([1,0,0])).normalize(),v=w.clone().cross(u);
  const p=(f,i,k)=>V(f).addScaledVector(u,Math.cos(i*6.283185307/n)*k).addScaledVector(v,Math.sin(i*6.283185307/n)*k).toArray();
  for(let i=0;i<n;i++)q(c,p(a,i,r),p(b,i,r2),p(b,i+1,r2),p(a,i+1,r))
 }
 function label(txt,x,y,z,w,h,c='white',bg=null,a=0){
  if(typeof document==='undefined')return;
  const cv=document.createElement('canvas');cv.width=1024;cv.height=Math.max(84,Math.round(1024*h/w));
  const g=cv.getContext('2d');if(bg){g.fillStyle=bg;g.fillRect(0,0,cv.width,cv.height)}
  g.fillStyle=c;g.font='bold '+cv.height*.83+'px Arial,"Noto Sans CJK TC",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,512,cv.height*.52,995);
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.15}));
  mesh.position.set(x,y,z);mesh.rotation.y=a;root.add(mesh)
 }
 function finish(){
  if(!xyz.length)return root;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);return root
 }
 return {box,q,tri,rod,label,finish,root}
}
const W='#e7e6df',stone='#b7b8b6',metal='#7c8587',ink='#242e35',sun='#ffbd0c',red='#ba2326',glaze=['#486579','#3c5869','#324854','#5c7886'];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function buildModel(T,f,spec){
 const {properties:P}=f,[X,,Z]=project(f.geometry.coordinates);
 const m=kit(T),{box:b,q,tri,rod:r,label,root}=m;
 root.position.set(X,0,Z);root.rotation.y=P.yaw;root.name=f.id;
 const {type}=spec;
 if(spec.setbackM)root.translateZ(-spec.setbackM);
 function windows(x,y,z,w,h,n,side=false){
  for(let i=0;i<n;i++){
   const u=(i+.5)*w/n-w/2;
   const panel=(col,du,dy,dz,width,height,depth)=>side?b(col,x+dz,y+dy,z+du,depth,height,width):b(col,x+du,y+dy,z+dz,width,height,depth);
   panel(glaze[i%4],u,0,0,w/n,h,.09);panel(ink,u-w/n/2,0,.07,.078,h,.09);
   panel('#87a6ae',u,h*.26,.055,w/n-.1,h*.17,.014);panel(ink,u,h*.18,.07,w/n,.06,.075)
  }
 }
 function arches(x,y,z,w,ang=0){
  const pt=(i,s)=>{let t=i*Math.PI/16,dx=(s*.232+.224*Math.cos(t))*w;
   return [x+Math.cos(ang)*dx,y+w*.68*Math.sin(t),z-Math.sin(ang)*dx]};
  for(let s of [-1,1])for(let j=0;j<16;j++)r(sun,pt(j,s),pt(j+1,s),w*.045,w*.045,7)
 }
 function sign(x,z,H,a=0){
  b('#333436',x,H/2,z,.32,H,.32);
  for(let angle of [a,a+Math.PI]){
   const o=(h,d)=>[x+d*Math.sin(angle),h,z+d*Math.cos(angle)];
   b('#bc1e27',...o(H,.1),3.1,.84,.25,angle);label('得來速',...o(H,.26),2.5,.58,W,null,angle);arches(...o(H+.38,.075),2.86,angle)
  }
 }
 if(type==='terminal'){
  const L=spec.length,D=spec.depth;
  b('#77858d',0,9,-D/2,L,18,D);b('#8f989c',0,17.7,-D/2,L+.3,2.2,D+.4);
  windows(0,8,.09,L,16,68);
  for(let k=0;k<3;k++){
   b(k===1?ink:'#a1a7ac',0,[5,10,14][k],.25,L,1.6,.57);
   for(let i=0;i<13;i++)b('#60686e',0,[4.26,9.23,13.26][k]+i*.12,.58,L,.032,.024)
  }
  for(let i=0;i<=68;i++)b(metal,-L/2+L*i/68,9,.56,.072,18,.14);
  // Arched transverse sections, space truss at the public gable.
  const arc=(x,t,dh=0)=>[x,16.5+5.55*Math.sin(t*Math.PI)**.83+dh,5.6-(D+11.2)*t];
  const A=L/2+13;
  for(let i=0;i<40;i++){
   let u=i/40,v=(i+1)/40;
   q('#bdc8cd',arc(-L/2,u),arc(A,u),arc(A,v),arc(-L/2,v));
   q('#899398',arc(A,u),arc(A,v),arc(A,v,-.42),arc(A,u,-.42));
   tri('#828d95',arc(L/2,u),arc(L/2,v),[L/2,16.5,-D/2]);
   for(let j=0;j<=6;j++){
    let x=L/2+j*13/6;
    r(ink,arc(x,u,-.46),arc(x,v,-.46),.082);
    if(j<6){r(metal,arc(x,u,-.46),arc(x+13/6,u,-.46),.075);r(ink,arc(x,u,-.46),arc(x+13/6,v,-.46),.044)}
   }
   if(i%2===0)r('#cfd7da',arc(-L/2,u,.08),arc(A,u,.08),.082)
  }
  for(let i=0;i<=16;i++){
   let x=-L/2+i*L/16;
   r(stone,[x,0,3.3],[x,16.55,3.3],.39,.3,9);r(ink,[x,12,3.3],[x+2.8,17,4.95],.11);
   r(ink,[x,12,3.3],[x-2.8,17,4.95],.11)
  }
  // Upper drop-off canopy, shaded lower walkway and offset piers
  b('#e6e8e5',0,5.12,6,L+8,.63,10.8);b('#778184',0,4.71,6,L+8,.24,10.8);
  b('#e3e6e5',0,5.79,11.32,L+8,.84,.18);
  for(let i=0;i<=14;i++)b(stone,-L/2+i*L/14,2.49,9,.73,4.98,1.2);
  for(let i=0;i<=50;i++)b('#c2ced3',-L/2+i*L/50,6.37,11.32,.053,.59,.062);
  b(metal,0,6.63,11.32,L+.2,.066,.074);
  // Double perimeter chord and diagonals of the open end truss.
  for(let i=0;i<30;i++){
   const a=i/30,t=(i+1)/30;
   r(ink,arc(A,a,-.68),arc(A,t,-.68),.125);
   r(ink,arc(A,a,-.68),arc(A-6,t,-1.66),.09);
   r(ink,arc(A-6,t,-.68),arc(A,a,-1.06),.077);
   r(metal,arc(A-6,a,-1.66),arc(A-6,t,-1.66),.103)
  }
  for(let j=0;j<4;j++){
   let y=4.3*j+4.1;
   b('#40464a',0,y,1.25,L+.52,.5,1.09)
  }
  const x=L/2;
  for(let i=0;i<13;i++)b(glaze[i%4],x+.08,5,-D*(i+.5)/13,.22,9.9,D/13);
  b('#9ca3a4',x+1.12,13.4,-D/2,2.05,7.83,D+2);
  b('#53595d',x+1.68,9.31,-D/2,2.08,.53,D+2.6);
  b('#888f94',x+1.68,6.12,-D/2,2.23,.61,D+.79);
  for(let k=0;k<46;k++)b('#899297',x+2.2,9.6+k*.168,-D/2,.05,.035,D+2);
  for(let i=0;i<8;i++)b(ink,x+1.3,4.8,-i*D/7,.56,9.6,.62);
  for(let i=0;i<2;i++)for(let j=0;j<7;j++)b('#90bdc2',x+2.23,14.55,-D*(.18+.5*i)-j*.96,.12,1.49,.89);
  for(let i=0;i<3;i++)r(ink,[x+1,12,-D/2+i*8],[x+5,22,-D/2+8*i-7],.17);
  label('TAICHUNG  INTERNATIONAL  AIRPORT',x+2.32,16.3,-D*.69,D*.53,1.35,'#1482a3',null,Math.PI/2);
  for(let i=0;i<5;i++){let z=-D*.1-i*D*.185;b('#dfe8e2',x+4.8,1.75,z,5.36,3.1,2.53);b('#1a474d',x+7.52,2.16,z,.11,1.44,2.31);for(let side of [-1,1]){b('#30515e',x+4.8,2.19,z+side*1.28,5,1.19,.045);for(let i=0;i<2;i++)b(ink,x+3.25+2.96*i,.52,z+side*1.16,.64,.84,.37)}
   b(i%2?'#7ebf4c':'#329eaa',x+7.52,.9,z,.1,.64,2.29)}
 }else if(type==='domestic'){
  // Only the public blue-glass frontage is evidenced.
  const L=spec.length;windows(0,5,0,L,10,49);
  for(let i=0;i<3;i++)b('#b3cdd3',0,1+4.35*i,.25,L,.44,.6);
  b('#c2ccc3',0,1.75,.28,L,3.5,.21);b(metal,0,3.52,.81,L,.18,1.64);
  windows(0,1.64,.49,12,3.21,6);
  for(let j=0;j<23;j++)b('#676f65',-L/2+j*L/22,1.77,.41,.093,3.48,.08);
  for(let j=0;j<28;j++)b('#565b60',-28+2*j,11.33,.06,.058,1.77,.06);
  b(W,0,10.48,.34,L+1,.62,1.8);label('臺 中 航 空 站    TAICHUNG  AIRPORT',0,11.95,.44,56,3,'#244771')
 }else if(type==='market'&&spec.variant==='flight'){
  const w=spec.width,dark='#314942',blue='#0862a4',green='#118245';
  // Only the photographed public face is built. An inset, simplified
  // shop window display provides depth without implying an interior plan.
  b('#99968d',0,.085,.17,w+.48,.14,3.9);
  b('#c6c7bc',0,1.42,-1.42,w,2.8,.12);
  b('#dedbd5',0,2.76,-.7,w,.12,1.52);
  for(let i=0;i<14;i++)b('#fffcec',-6+i*.91,2.68,-.87,.57,.035,.46);
  b('#b4cb3a',-4.69,1.48,-1.31,3.18,2.48,.12);
  b('#a6c92a',-1.47,2,-1.31,2.49,1.23,.12);
  label('FamilyMart',-1.47,2.25,-1.21,2.22,.42);
  for(let i=0;i<5;i++){
   let x=-1.77+1.74*i;
   for(let j=0;j<4;j++){
    const y=.26+j*.32;
    b('#64686b',x,y,-.56,1.69,.08,.53);b('#c9c8be',x,y+.039,-.29,1.66,.044,.024);
    for(let k=0;k<11;k++)b([red,'#a5c191','#ddb76a','#7890a2',W,'#df9341'][(i*5+j*9+k*k)%6],x-.741+k*.149,y+.151,-.41,.136,.211+(k%3)*.021,.17)
   }
  }
  for(let x of [-6.19,-2.93,3.39,6.17])b('#6b5f57',x,1.46,0,.31,2.8,.22);
  b('#524a45',0,3.26,0,w,.9,.24);
  for(let i=0;i<76;i++){
   for(let j=0;j<8;j++)b(['#71655f','#7a6c61','#756962'][(i*3+j*j+i)%3],-w/2+(i+.5)*w/76,2.85+(j+.5)*.102,.134,w/76-.008,.095,.036)
  }
  for(let i=0;i<3;i++){
   let [l,u,n]=[[-6.03,-3.08,3],[-2.78,3.24,5],[3.54,6.02,2]][i];
   for(let j=0;j<=n;j++)b('#b2afa8',l+(u-l)*j/n,1.46,.12,.054,2.66,.107);
   for(let h of [.18,2.775])b('#aeafad',(l+u)/2,h,.12,u-l,.09,.11);
   if(!i){
    b('#424543',-4.56,2.27,.145,2.97,.18,.14);b('#76876b',-4.56,1.3,.13,2.92,.053,.08);
    b('#19815e',-3.47,2.549,.35,.92,.46,.48);b('#d6cb63',-3.47,2.61,.607,.87,.29,.036);
    label('ATM',-3.47,2.4,.63,.62,.12,W)
   }else b('#326779',(l+u)/2,.77,.146,u-l,.106,.034)
  }
  b(dark,0,4.73,0,w,2.31,.36);
  for(let i=0;i<91;i++)b('#415b53',-w/2+(i+.5)*w/91,5.21,.21,.05,1.31,.11);
  b('#253732',0,5.9,.1,w+.12,.105,.49);
  b('#e9e5d9',0,4.113,.414,w-.23,1.124,.61);b(blue,0,3.586,.731,w-.22,.096,.062);
  b(green,0,4.558,.724,w-.22,.248,.061);
  label('全家 FamilyMart',.12,4.029,.755,4.72,.69,blue);
  label('沙鹿飛航店',5.45,3.84,.769,1.23,.221,blue);
  for(let i=0;i<8;i++)b('#fffce2',-5.5+i*1.57,3.545,.482,.249,.034,.16);
  for(let i=0;i<5;i++){
   const x=-6.12+.788*i;
   r('#303939',[x,2.81,.152],[x,3.23,1.46],.037);r('#252c2e',[x,3.24,.14],[x,3.24,1.47],.048);
  }
  b('#5a5c57',-4.55,3.264,.847,3.31,.07,1.39);
  for(let i=0;i<14;i++){
   const rim=t=>[3.264+.12*Math.sin(t*Math.PI),1.54+t*.37];
   let [y,z]=rim(i/14),[Y,Z]=rim((i+1)/14);
   q('#414747',[-6.21,y,z],[-2.9,y,z],[-2.9,Y,Z],[-6.21,Y,Z])
  }
  b('#283231',5.11,5.179,.386,.174,.61,.14);b('#2a3534',5.11,4.947,.55,.38,.152,.43)
 }else if(type==='restaurant'){
  const A=spec.variant==='daya',w=spec.width,d=spec.depth,H=spec.height;
  b('#adaba1',0,.03,0,w+7,.11,d+5);b(ink,0,1.86,-.84,w-1,3.68,d-1.68);
  windows(-.35,1.94,d/2-1.54,w-1.8,3.4,10);windows(w/2-.45,1.93,-.9,d-2.3,3.54,6,true);
  for(let i=0;i<=3;i++)b('#343837',-w/2+.44+i*(w-.88)/3,1.9,d/2-.32,.21,3.8,.24);
  b('#262b30',0,4.12,0,w,.95,d);
  b(W,0,3.57,0,w+.18,.18,d+.2);
  b('#485058',0,6.25,0,w-.4,3.4,d-.29);
  windows(0,6.02,d/2,w-.7,2.68,A?9:11);
  windows(w/2,6.02,0,d-.65,2.68,A?4:2,true);
  b(ink,0,7.84,0,w+.22,1,d+.21);
  for(let i=0;i<32;i++)b('#555a60',-w/2+i*w/32,4.05,d/2+.046,.035,.92,.08);
  if(A){
   b('#2c3438',w*.31,7,d*.28,w*.327,7.36,d*.53);
   windows(w*.31,7.32,d*.556,w*.31,4.8,3);windows(w*.48,7.32,d*.285,d*.51,4.8,3,true);
   b('#30353a',w*.31,H-.71,d*.28,w*.345,1.42,d*.57);
   b('#d3d7d3',w*.31,H-1.49,d*.28,w*.348,.14,d*.58);
   b(ink,-w*.293,7.58,d*.41,w*.55,.15,d*.5);b('#9f1a23',-w*.299,3.8,d/2+.18,3.46,.48,.45);
   arches(w*.345,3.98,d*.57,1.31);sign(-w*.67,d*.52,17.95);
   b('#595e5e',w*.61,5,-d*.25,w*.29,2.3,d*.66);
   b('#333635',w*.59,1.96,-d*.41,.36,3.95,.32);b('#34393b',w*.59,1.96,d*.064,.36,3.95,.32);
   b(ink,w*.61,6.25,-d*.25,w*.38,.21,d*.77);
   for(let i=0;i<7;i++)b('#60554b',w*.61,4.23,-d*.23+i*.48,.15,1.22,.08)
  }else{
   b('#343d43',0,H-.91,0,w+.25,1.82,d+.22);
   for(let k=0;k<15;k++)b('#475258',w/2+.15,H-.91,-d/2+k*d/15,.033,1.81,.04);
   for(let side of [-1,1])b(W,side*(w/2-.08),6.45,d/2+.126,.28,4.55,.26);
   b(ink,w/2+.14,6,0,.14,3.66,.4);sign(-w*.62,d*.69,13.24,.58);
   for(let i=-1;i<=1;i++)b('#6f797c',w/2+.145,7.04,3.42*i,.09,2.8,.08);
   b('#9e2229',w*.3,3.39,d*.5,3.6,.15,1.8);
   b('#848c90',w*.67,2.9,-d*.32,2.15,.72,5.25);b('#343a40',w*.67,1.32,-d*.37,1.78,2.64,2.73);b('#56777d',w*.724,1.7,-d*.37,.055,1.14,1.85);
   b('#4f5357',w*.67,1.11,-d*.14,.31,2.22,.48);
   r('#969e9f',[w*.67,2.92,-d*.14],[w*.67,4.77,-d*.14],.094);
   r('#969e9f',[w*.67,4.77,-d*.14],[w*.67,4.97,-d*.63],.082);
   r('#bd241a',[w*.67,5.08,-d*.63],[w*.67+.14,5.08,-d*.63],.99,.99,28);
   for(let i=0;i<28;i++){
    const disk=j=>[w*.67+.14,5.08+.99*Math.sin(j*Math.PI/14),-d*.63+.99*Math.cos(j*Math.PI/14)];
    tri('#bd241a',[w*.67+.14,5.08,-d*.63],disk(i),disk(i+1))
   }
   arches(w*.67+.21,4.57,-d*.63,1.3,1.57);
   label('得 來 速',w*.76,2.36,-d*.47,1.84,.55,W,red,1.57)
  }
  for(let i=0;i<3;i++){b('#c9c4b9',-.36+i*.84,1.36,d/2-1.402,.055,2.67,.12);b(W,-.41+i*.84,1.2,d/2-1.31,.045,.65,.044)}
 }else if(type==='greenway'){
  // Source path runs from the east approach to the west. The imagery
  // constrains colours and proportions, not the vertical profile.
  const w=spec.assumedWidth*.5,level=spec.assumedDeckY,H=spec.assumedTowerRise;
  const white='#d3d8cf',green='#1a543b',light='#447a50',yellow='#e8ae18',ochre='#b87c0c';
  const deck=P.deck.map(c=>{
   const [x,,z]=project(c),u=x-X,v=z-Z,C=Math.cos(P.yaw),S=Math.sin(P.yaw);
   return [u*C-v*S,u*S+v*C]
  });
  const at=(s,u=0,h=0)=>{
   let i=1;while(i<deck.length-1&&deck[i][1]>s)i++;
   const [x,a]=deck[i-1],[y,e]=deck[i];
   const t=Math.max(0,Math.min(1,(Math.abs(s)-48)/(s>0?85.51:100.28)));
   return [x+(y-x)*(s-a)/(e-a)+u,.24+(level-.24)*(1-t*t*(3-2*t))+h,s]
  };
  const lo=deck.at(-1)[1],hi=deck[0][1],steps=Math.ceil((hi-lo)/1.92);
  const plank=['#816b59','#796454','#846c5a','#725e50','#8a7361','#756152'];
  for(let i=0;i<steps;i++){
   const a=lo+(hi-lo)*i/steps,c=lo+(hi-lo)*(i+1)/steps;
   const surface=(col,x,y,h=0)=>q(col,at(x,-w,h),at(y,-w,h),at(y,w,h),at(x,w,h));
   if(Math.abs(a)<39){
    for(let j=0;j<13;j++){
     const s=a+j*(c-a)/13,t=a+(j+1)*(c-a)/13;
     surface(plank[(13*i+j)%6],s,t-.007);surface('#53453d',t-.007,t)
    }
   }else surface('#747b7a',a,c);
   surface('#686e69',a,c,-.74);
   if(Math.abs(a)<38){
    const shade=(u,v,t,h)=>q('#4c433d',at(u,t,.004),at(v,t,.004),at(v-.58,h,.004),at(u-.58,h,.004));
    for(let i=0;i<10;i++)shade(a+(c-a)*i/10,a+(c-a)*i/10+.026,-w,-w+.63);
    q('#54453f',at(a,-w+.61,.005),at(c,-w+.61,.005),at(c,-w+.68,.005),at(a,-w+.68,.005))
   }
   for(let side of [-1,1]){
    const u=w*side,col=a< -20&&a> -43?white:green;
    q('#b6b8ad',at(a,u),at(c,u),at(c,u,-.72),at(a,u,-.72));
    r(col,at(a,u),at(a,u,1.41),.061,.061,5);
    r(col,at(a,u,.07),at(c,u,.07),.038,.038,5);
    r(col,at(a,u,1.24),at(c,u,1.24),.044,.044,6);
    for(let j=1;j<12;j++){
     const s=a+(c-a)*j/12;r(col,at(s,u,.066),at(s,u,1.24),.013,.013,4)
    }
   }
  }
  for(const s of [-128,-101,-74,-47,-22,32,55,78,101,124]){
   const [x,y,z]=at(s);if(y<1)continue;
   b('#9da299',x,(y-.71)/2,z,1.19,y-.71,1.06);
   b('#a9ada6',x,y-1.04,z,w*1.79,.64,1.35)
  }
  const base=-19.7;
  const mast=t=>at(base+9.8*t*t,w+.29+1.56*t*t,H*(1.33*t-.33*t*t));
  for(let i=0;i<30;i++){
   const a=i/30,c=(i+1)/30;
   r(yellow,mast(a),mast(c),.43-a*.12,.43-c*.12,8);
   if(i%2===0)r(ochre,mast(a),mast(a+.0034),.455-a*.12,.455-a*.12,8)
  }
  const [x,y,z]=mast(1);
  b(yellow,x,y,z,.83,.43,.95);r('#585852',[x,y+.18,z],[x,y+3.02,z],.041,.026);
  for(let i=0;i<10;i++){
   const a=mast(.93+i*.0076),e=at(-13.88+i*4.44,w+.23,.08);
   r(yellow,a,e,.044,.054,7);r(ochre,e,mix(e,a,.07),.094,.079,7)
  }
  for(let i=-3;i<=5;i++){
   const [x,y,z]=at(i*21-8.9,-w-.14);
   r('#434b46',[x,y-.24,z],[x,y+3.13,z],.054,.041);
   r('#293832',[x,y+3.13,z],[x,y+3.44,z],.118,.183,8);
   r('#344037',[x,y+3.44,z],[x,y+3.68,z],.32,.048,8)
  }
  const [sx,sy,sz]=at(22.98,w-.13,1.46);
  b(green,sx,sy-.24,sz,.047,.56,.054);b(green,sx,sy,sz,.4,.188,.05);label('10.2K',sx,sy,sz+.027,.36,.146,W)
 }else if(type==='pedestrian'){
  const line=P.deck.map(c=>{const [x,,z]=project(c);return [x-X,0,z-Z]}),d=[0];
  for(let i=1;i<line.length;i++)d.push(d.at(-1)+Math.hypot(...line[i].map((a,j)=>a-line[i-1][j])));
  const at=(s,u=0,h=0)=>{
   let i=1;while(i<line.length-1&&d[i]<s)i++;
   const a=line[i-1],p=line[i],len=d[i]-d[i-1],v=mix(a,p,(s-d[i-1])/len);
   return [v[0]-(p[2]-a[2])*u/len,6.45+h+.83*Math.sin(s*Math.PI/d.at(-1)),v[2]+(p[0]-a[0])*u/len]
  };
  const length=d.at(-1);
  for(let j=0;j<95;j++){
   const a=j*length/95,h=(j+1)*length/95;
   q('#b8b5aa',at(a,-2.65),at(h,-2.65),at(h,2.65),at(a,2.65));
   q('#888783',at(a,-2.37,-.83),at(h,-2.37,-.83),at(h,2.37,-.83),at(a,2.37,-.83));
   for(let side of [-1,1]){
    const u=side*2.65;q(W,at(a,u,.21),at(h,u,.21),at(h,u*.9,-.83),at(a,u*.9,-.83));
    r(W,at(a,u),at(a,u,1.68),.058);r(W,at(a,u,1.68),at(a,u*.91,2.05),.045);
    for(let m=1;m<8;m++)r(m===7?W:'#919b9d',at(a,m===7?u*.91:u,.275*m),at(h,m===7?u*.91:u,.275*m),m===7?.042:.018)
   }
  }
  for(let s of [.11,.36,.55,.78,.95]){
   let [x,y,z]=at(length*s);
   r(stone,[x,0,z],[x,y-.64,z],1.14,1.76,10)
  }
  const pylon=t=>{const a=at(length*.55,-3.74);return [a[0]+1.3*t*t,a[1]+22.5*t,a[2]+7.3*t*t]};
  for(let i=0;i<26;i++){
   const v=i/26;
   r('#ecece7',pylon(v),pylon(v+1/26),1.48-v*1.14,1.48-(v+1/26)*1.14,10);
   const [x,y,z]=pylon(v);r('#b2b3b1',[x,y,z],[x,y+.092,z],1.52-v*1.14,1.52-v*1.14,10)
  }
  const foot=pylon(0);r(stone,[foot[0],0,foot[2]],foot,1.69,1.48,10);
  for(let i=0;i<11;i++)for(let side of [-1,1]){
   const z=.55+side*(.061+i*.032);
   r('#f5f4e7',pylon(.51+i*.048),at(length*z,-2.45,.21),.059)
  }
 }else if(type==='river'){
  // Channel crossing. Vertical datum and abutments are illustrative.
  const [a,c]=[project(P.deck[0]),project(P.deck.at(-1))];
  root.rotation.y=Math.atan2(c[0]-a[0],c[2]-a[2]);const L=spec.channel;
  b('#629da7',-6,.081,0,160,.04,L);
  for(let side of [-1,1]){
   b('#616971',-6,.092,side*45,31,.09,11);
   b('#636b71',-6,.122,side*19,129,.05,7.6);

   b('#d6d3cc',-6,.13,side*(L/2+.45),160,.31,.9);
   b('#c7c6bd',-6,1.18,side*(L/2+1.55),33,1.6,2.6);
   const u=-6+side*15.2;b('#cacac7',u,1.96,0,2.1,.28,L+6);
   for(let j=0;j<24;j++)b('#75868b',u,2.6,-L*.5+(j+.5)*L/24,.094,1.05,.084);
   b('#6d919d',u,3.17,0,.15,.135,L);
   for(let j=0;j<2;j++)b('#8caaad',u,2.36+.36*j,0,.09,.065,L)
  }
  b('#565e66',-6,1.26,0,31,1.45,L+3);
  for(let s of [-1,1]){
   for(let k=0;k<18;k++){
    const section=(x,i)=>{
     let z=14+i*2.8,t=Math.max(0,Math.min(1,1-(z-19.75)/45.84));
     return [x,.136+1.91*t*t*(3-2*t),z*s]
    };
    q('#565e66',section(-21.5,k),section(9.5,k),section(9.5,k+1),section(-21.5,k+1))
   }
  }
  for(let side of [-1,1]){
   for(let j=0;j<5;j++)b(W,-6+side*(2.4+j*2.56),2,side*(L/2+1.2),2.08,.021,.42);
   for(let j=0;j<8;j++)b(W,-6+side*6.9,2.12,j*3.15-10.7,.13,.019,1.64);
   b('#e2ac30',-6+side*.83,2.13,0,.16,.026,23)
  }
  for(let i=0;i<14;i++)b('#dbb352',-6,2.13,i*1.22-8,.15,.025,1.79,-.84)
 }
 return m.finish()
}

// A map symbol, deliberately distinct from a surveyed storefront.
export function locationSymbol(T,f){
 const k=kit(T),{box,rod,label}=k,[x,,z]=project(f.geometry.coordinates),p=f.properties;
 k.root.position.set(x,0,z);k.root.rotation.y=p.yaw;
 const hue=f.id==='family-flight'?'#177f82':f.id==='seven-honglai'?'#bf4c23':'#205f7d';
 rod(hue,[0,.06,0],[0,1.82,0],.014,.69,12);
 box(hue,0,2.63,0,5.4,1.84,.11);
 for(let a of [0,Math.PI]){
  const v=.067*Math.cos(a);
  label(p.name,0,2.98,v,4.95,.65,'white',null,a);
  label(p.modelStatus==='location-only'?'位置標示　·　外觀未核':'地圖轉接點',0,2.27,v,4.3,.43,'white',null,a)
 }
 return k.finish()
}