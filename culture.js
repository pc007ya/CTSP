// Public views only. The eight museum footprints use the atlas polygons.
// Study how the skins hang clear of the public route rather than extruding each lot.
import {survey,at,edge,contour,roundRect,mix,clamp,lerp,PI,TAU} from './envelope.js?v=193';
const frost='#e7ebec',white='#f5f6f5',silver='#bdc7ca',steel='#869399',deep='#344751',smoke='#627783',ivory='#ebe6dc';
export function museum(layer,T){
 const ctx=survey(113,layer,T),{body,light,glass,rail}=ctx,{slab,b,q,wall,pipe,beam,tri}=body;
 const plan=[[[-16.48,33.96],[-18.41,38.81],[-14.85,55],[7.43,53.33],[9.27,39.38],[4.34,33.35]],[[-33.54,6.9],[-42.3,29.79],[-18.59,38.59],[-9.96,15.72]],[[40.37,4.13],[46.29,22.06],[48.48,32.19],[73.13,26.35],[67.14,-1.22]],[[23.32,-4.59],[-2.78,15.74],[20.65,43.28],[46,22.06]],[[5.71,-15.07],[23.2,-5.01],[36.2,-21.27],[17.61,-33],[11.72,-26.53]],[[-16.9,-43.01],[-34.89,-11.5],[-5.88,6.5],[11.47,-26.52]],[[-65.35,-39.25],[-55.27,-18.86],[-40.84,-14.66],[-40.77,-14.97],[-47.03,-18.96],[-26.85,-30.82],[-15.34,-46.01],[-17.73,-54.27],[-25.97,-52.36],[-29.98,-52.16],[-35.72,-54],[-43.07,-52.08]],[[-54.78,-18.5],[-54.99,-18.28],[-53.62,-15.55],[-62.62,0.85],[-46.86,16.43],[-26.07,-5.56],[-39.24,-13.99]]];
 const heights=[22.6,26,34.1,36.47,31.4,30.5,28.7,29.75];
 // The western end carries a projecting stair. Clean up the acute notch in the atlas polygon.
 plan[6]=[[-65.35,-39.25],[-52.86,-14.31],[-40.84,-14.66],[-41.81,-19.92],[-25,-31],[-15.34,-46.01],[-17.73,-54.27],[-35.72,-54],[-43.07,-52.08]];
 plan[7]=[[-52.86,-14.31],[-62.62,.85],[-46.86,16.43],[-26.07,-5.56],[-39.24,-13.99]];
 const facades=[];
 for(let i=0;i<plan.length;i++){
  const path=plan[i],n=path.length,mean=path.reduce(([u,v],[x,z])=>[u+x/n,v+z/n],[0,0]);
  const sc=(p,r)=>mix(mean,p,r),h=heights[i],low=[5.3,5.31,5.39,5.4,5.4,5.4,5.4,0][i];
  const roofline=[];
  edge(path,(p,r,j)=>{
   const a=path[(j+n-1)%n],round=i===2&&(j===2||j===3)||i===6&&j===7;
   if(!round){roofline.push(p);return}
   const v=mix(p,a,.29),w=mix(p,r,.27);
   for(let t=0;t<=1;t+=.1)roofline.push(mix(mix(v,p,t),mix(p,w,t),t))
  });
  // Tapered opening under the gallery and independent circular columns.
  const base=roofline.map(p=>sc(p,i===0||i===1?.41:.78));
  slab('#b6bbb9',roofline,low+.31,.42,'#778286');slab(frost,roofline,h,.47);
  if(low>0){glass.wall(smoke,base,.07,low);slab('#d0cfca',roofline.map(p=>sc(p,1.035)),.16,.19)}
  const screen=roofline.map(p=>sc(p,.966));
  const gauze=i===1||i===5||i===7||i===3;
  const shell=gauze?'#c1cdd1':i===6?'#e1e5e8':'#efefef';
  wall(shell,screen,Math.max(.2,low),h-.3);
  const roofTop=[mean[0],h+1.02,mean[1]];
  facades.push(roofline);
  edge(roofline,(p,r,j)=>{
   const L=Math.hypot(p[0]-r[0],p[1]-r[1]),panels=Math.max(1,Math.round(L/2.38));
   const U=(t,y,s=1)=>{const [x,z]=sc(mix(p,r,t),s);return [x,y,z]};
   const quad=(obj,c,l,h,a=0,d=1,s=1)=>obj.q(c,U(a,l,s),U(d,l,s),U(d,h,s),U(a,h,s));
   if(low>0&&L>4)for(let k=0;k<Math.ceil(L/9);k++){
    const t=k/Math.ceil(L/9);pipe(white,U(t,0,.92),U(t,low,.92),.192,10)
   }
   if(L>4)for(let k=0;k<=panels;k++)beam(silver,U(k/panels,.07,i===0||i===1?.412:.782),U(k/panels,low,i===0||i===1?.412:.782),.052);
   if(i===1||i===5||i===3||i===4||i===7){
    for(let y=low+4.95;y<h-1.9;y+=5.4){
     if(i===1||i===3||i===4||i===5&&j!==0||i===7&&j>1){
      quad(body,i===1?'#a1b2b8':'#abb9c2',y-3.47,y-.2,.024,.976,.974);
      for(let k=0;k<panels;k++)quad(body,'#d6dcdc',y-3.47,y,k/panels,(k+.036)/panels,.977)
     }
     quad(body,'#e6eaed',y-.23,y,.015,.985,.98)
    }
   }
   if(i===2&&j>2&&j<14)for(let y of [12.1,18.6,25.1])quad(glass,deep,y,y+1.48,0,1,1.008);
   if(i===6&&j===8)quad(glass,smoke,14.87,17.08,.13,.85,1.006);
   // Continuous mesh veil with independent vertical joints and horizontal attachments.
   const ribs=Math.max(1,Math.round(L/.317));
   for(let k=0;k<ribs;k++)quad(body,i===1?'#e3e9ea':white,low,h,k/ribs,(k+(gauze?.32:.46))/ribs);
   for(let k=0;k<panels;k++)quad(body,silver,low,h,k/panels,(k+.035)/panels,1.002);
   for(let y=low+.18;y<h;y+=2.66)quad(body,'#c6ced1',y,y+.048,0,1,1.002);
   beam(white,U(0,h),U(1,h),.27,.29);beam(silver,U(0,low),U(1,low),.15,.18);
   if([0,3,6,7].includes(i)){
    tri(j%2?'#cfd4da':'#e1e5e7',U(0,h,.942),U(1,h,.942),roofTop);
    beam(frost,U(0,h+.043,.94),roofTop,.118)
   }
  });
  if(i===1||i===5||i===4){
   const [p,a,,d]=roofline;
   const P=(s,t)=>[p[0]+s*(a[0]-p[0])+t*(d[0]-p[0]),h+.16,p[1]+s*(a[1]-p[1])+t*(d[1]-p[1])];
   for(let j=0;j<10;j++)for(let k=0;k<9;k++){
    const x=.058+j*.088,z=.045+k*.1;
    q((k+j)%4?'#a5b6c2':'#b8c8d0',P(x,z),P(x+.08,z),P(x+.08,z+.094),P(x,z+.094))
   }
  }
 }
 for(let i=0;i<22;i++){
  const x=59.4+7.4*Math.cos(i*TAU/22),z=19.7+6*Math.sin(i*TAU/22);
  b(frost,x,33.7,z,1.4,1.5,1.4,i*TAU/22)
 }
 const p=plan[6][0],r=plan[6][1],S=(t,h,u)=>[lerp(p[0],r[0],t)-.895*u,h,lerp(p[1],r[1],t)+.447*u];
 const land=[[.346,17.96],[.52,17.96],[.639,20.22],[.669,20.22],[.791,22.6],[.852,22.6]];
 edge(land,([t,y],[u,v],i)=>{
  for(let w of [.12,2.47]){
   q('#435b67',S(t,y,w),S(u,v,w),S(u,v+2.06,w),S(t,y+2.06,w));
   for(let h of [0,2.12])beam(silver,S(t,y+h,w),S(u,v+h,w),.16,.35);
   for(let k=0;k<Math.ceil((u-t)*19);k++){const f0=k/Math.ceil((u-t)*19),z=lerp(t,u,f0),f=lerp(y,v,f0);beam(deep,S(z,f,w),S(z,f+2.1,w),.054)}
  }
  q('#384a50',S(t,y,.1),S(u,v,.1),S(u,v,2.4),S(t,y,2.4));
  if(v>y)for(let k=0;k<15;k++)beam(steel,S(lerp(t,u,k/15),lerp(y,v,k/15),.1),S(lerp(t,u,k/15),lerp(y,v,k/15),2.4),.31,.16)
 },false);
 for(const [t,y] of [land[0],land.at(-1)])beam(deep,S(t,y+.95,-.08),S(t,y+.95,2.4),.13,2);
 // Bridges under the screen. Their locations are only indicative.
 for(const [x,z,w,d,rot] of [[-26,1,11,16,.45],[3,8,14,10,.58],[-8,29,13,9,.5],[23,-12,14,15,.28]]){
  b('#b6c7cf',x,15,z,w,15,d,rot);
  for(let y=7.4;y<22.5;y+=4.75)b(frost,x,y,z,w+.17,.27,d+.2,rot)
 }
 slab('#c9c9c4',[[-71,-42],[-48,-59],[4,-45],[52,-15],[81,-6],[76,35],[4,61],[-44,43],[-69,9]],.135,.165);
 for(let i=-3;i<=3;i++)b('#d7d8d3',-5+i*1.71,.17,58,1.689,.16,15,-.081);
 ctx.finish()
}

// Long enclosed hall and shorter park-side conference wing. The lattice
// descends to the forecourt at the west end, lifting over the glazed gap.
// Measured against the long eave in the architect's image and the city's
// corner view. Stations are a photo fit, not construction elevations.
const lipStations=[
 [-188,35.88,39.45,10.23],[-169,35.31,39.78,8.58],[-145,36.42,39.6,7.74],
 [-119,37.84,39.23,7.83],[-95,39.69,39.29,9.08],[-76,42.94,39.94,12.62],
 [-60,44.95,40.14,12.42],[-44,46.10,40.4,9.91],[-25,44.72,39.33,23.24],
 [3,41.74,37.71,32.42],[32,40.17,37.08,32.39],[58,40.41,37.94,31.28],
 [98,41.89,40.30,31.51],[128,40.91,40.95,32.32],[164,37.95,40.11,30.69],[188,36.22,38.1,29.43]
];
function stationValue(x,j){
 const k=Math.max(1,lipStations.findIndex(p=>p[0]>=Math.min(188,x)));
 const u=lipStations[k-1],v=lipStations[k],r=lipStations[k-2]||u,s=lipStations[k+1]||v;
 const len=v[0]-u[0],t=clamp((x-u[0])/len),a=(v[j]-r[j])*len/(v[0]-r[0]),d=(s[j]-u[j])*len/(s[0]-u[0]);
 return lerp(u[j],v[j],t*t*(3-2*t))+t*(1-t)*(a*(1-t)-d*t)
}
export function exhibitionSection(x,z){
 const v=clamp((z+66)/132),s=v*v*(3-2*v);
 const y=lerp(stationValue(x,2),stationValue(x,1),s)+1.97*Math.sin(Math.PI*v)-4.47*clamp((-x-143)/45)*(1-s);
 const skirt=lerp(lerp(30.99,8.84,clamp((-x-170)/18)),stationValue(x,3),s);
 const west=clamp((-x-16)/68);
 const nose=clamp((-x-80)/108)*s;
 return {x:x+5.1*nose,z:z+8.3*nose,y,skirt,
  u:lerp(x,-129,west*(.285+.19*(1-s)**5))+clamp((x-122)/66)*-8,
  v:z*(.88-.255*west-.095*west*s)}
}
export function exhibition(layer,T){
 const ctx=survey(112,layer,T),{body,glass,rail,alloy,light}=ctx,{b,q,wall,beam,tri,pipe,slab}=body;
 const top=(x,z)=>exhibitionSection(x,z).y;
 b('#b4b6ae',0,.12,1,352,.25,124);
 for(let i=0;i<32;i++){
  const x=-183+i*11;
  b('#bbb8ae',x,.31,83,10.999,.29,7);
  if(i%2===0){
   pipe('#777578',[x,0,83],[x,8,83],.117,7);
   b(white,x,8.1,83,.33,.18,3.36);
  }
 }
 // Glass base with independent long horizontal fins and sunken loading bays.
 const long=roundRect(76,-1,188,94,3.8);
 glass.wall('#4c5d68',long,.18,30);
 slab('#b6c0c5',long,30,.62);
 for(let s of [-1,1]){
  b('#393f43',77,16.2,s*47.42-1,184,21.3,.44);
  for(let j=0;j<56;j++)b(j%4?'#5a5957':'#777470',77,5.9+.382*j,s*47.83-1,185,.122,.51);
  for(let j=0;j<=37;j++){
   const x=-15+j*4.94;
   b('#373d42',x,16.23,s*48.16-1,.14,21.28,.32);
   b(silver,x,2.85,s*48.12-1,.144,5.45,.23)
  }
  for(let i=0;i<=18;i++)pipe(silver,[-15+i*10,29,s*43],[-15+i*10,top(-15+i*10,s*43)-1.85,s*50],.26,6)
 }
 for(let j=0;j<10;j++)b(j%2?frost:'#b2c2c6',170.3,j*2.8+2.6,-1,.78,.71,86);
 // Stepped ribbon rises along the short end, crossing the overlapping terraces.
 const side=roundRect(-109,-19,97,51,6);
 glass.wall(smoke,side,.28,30.3);slab(frost,side,30.26);
 for(let h of [5,9.63,14.7,19.85,24.75,29.2]){
  slab('#c4ccce',roundRect(-109,-19,101,52,7),h,.86,'#747b7e');
  for(let i=0;i<4;i++)b(silver,-159.2,h+.41+i*.33,-20,.48,.108,49)
 }
 for(let j=0;j<25;j++)b(silver,-156.4,15,-43+j*2.04,.57,29,.16);
 const rise=[[ -148,3.8,-44],[-164,6,-30],[-164,14.3,8],[-154,16.35,14],[-69,21,14],[-31,26.4,34]];
 edge(rise,(p,r)=>{beam(frost,p,r,3.44,.82);beam(silver,p.map((x,j)=>j===1?x+1.1:x),r.map((x,j)=>j===1?x+1.1:x),3.4,.132)},false);
 const wing=roundRect(-123,27,70,47,16);
 glass.wall('#344e59',wing,.15,9.3);slab(silver,wing,9.3,.42);
 for(let i=0;i<10;i++){
  const x=-60+i*4.23;
  b(smoke,x,11,2.47,4.34,21.6,28);b('#2f3f47',x,16.11,16.79,.19,11,1.14)
 }
 // Wide, open paved terrace with a free edge and planted islands.
 const apron=contour().line(-152,74).line(-73,74).line(-43,61).line(-22,55).line(-16,42).line(-66,41).line(-100,18).line(-179,19).arc(-179,26,7,-PI/2,-PI,8).line(-186,40).arc(-152,40,34,PI,PI/2,18).path();
 slab(white,apron,7.38,.81,'#a6a6a4');
 edge(apron,(p,r,i)=>{
  const n=Math.ceil(Math.hypot(r[0]-p[0],r[1]-p[1])/12);
  beam(steel,at(p,8.42),at(r,8.42),.067);
  rail.q(silver,at(p,7.4),at(r,7.4),at(r,8.39),at(p,8.39));
  if(i>6&&i%4)return;
  for(let j=0;j<n;j++){
   const a=mix(at(p,.2,-2.31),at(r,.2,-2.31),j/n);
   pipe(frost,a,[a[0],7,a[2]],.437,10)
  }
 });
 for(let [x,z,l] of [[-175,32,7],[-157,59,9],[-103,62,7],[-53,51,5]]){
  const p=roundRect(x,z,l*2,l*1.53,l*.68);
  slab('#80945e',p,7.68,.34);
  edge(p,(v,w)=>beam(frost,at(v,8.25),at(w,8.25),.91,.68))
 }
 for(let i=0;i<40;i++)b(frost,-81+i*.322,7.31-i*.174,69,.33,.26,7.83);
 // A spatial truss with a second, offset chord. Perforation densities are visual estimates.
 const roofTint=['#e8e8e5','#d1d5d3','#a6aaab','#959897','#dcded9'];
 const roof=(x,z)=>{const p=exhibitionSection(x,z);return [p.x,p.y,p.z]};
 const N=70,M=24;
 for(let j=0;j<N;j++)for(let i=0;i<M;i++){
  const X=(u,v)=>roof(-188+(j+u)*376/N,-66+(i+v)*132/M);
  const a=X(0,0),d=X(1,0),e=X(1,1),f=X(0,1);
  const t=mix(a,e,.5);t[1]-=2.72;
  tri('#c5cacb',a,d,e);
  tri('#d8d9d8',a,f,e);
  if((i<4||i>M-5||j<6||j>N-5)||i%4===0){
   for(const p of [a,d,e,f])beam(silver,t,p,.147);
   beam(steel,a,d,.108);beam(frost,d,e,.139)
  }
 }
 // The chords meet at common corner nodes on all four sides.
 const flare=(p,r,u,t,offset=0)=>{
  const [x,z]=mix(p,r,u),d=exhibitionSection(x,z),j=t*(1.71-.71*t);
  return [lerp(d.x,d.u,j+offset),lerp(d.y,d.skirt,t)-offset*9,lerp(d.z,d.v,j+offset)]
 };
 const edges=[[-188,66],[188,66],[188,-66],[-188,-66]];
 edge(edges,(p,r,i)=>{
  const n=i%2?M:N;
  const rows=9;
  for(let l=0;l<rows;l++){
   const o=l%2?.5:0;
   const knot=(u,level,back=0)=>flare(p,r,clamp(u/n),level/rows,back);
   for(let j=-1;j<n;j++){
    const a=knot(j+o,l),d=knot(j+1+o,l),e=knot(j+.5+o,l+1),f=knot(j+1.5+o,l+1);
    const back=knot(j+.5+o,l+.24,.071);
    const base=[a,d,e],side=[d,e,f];
    for(const [v,w] of [[a,d],[a,e],[d,e]]){
     if(Math.hypot(...v.map((t,k)=>t-w[k]))>.035)beam(l%2?silver:frost,v,w,.134,.17)
    }
    if(j<0&&o===0)continue;
    beam(steel,back,e,.115);beam('#9ba5a9',back,d,.124);
    if(l===0)beam(frost,a,d,.45,.54);
    if(l===rows-1)beam(silver,e,f,.29,.36);
    // Some triangular fields have metal insets. Keep open cells transparent.
    for(const [v,w,u] of [base,side]){
     const st=clamp((28-v[1])/26),inset=.08+st*.145;
     if((j+2*l+(u===f?1:0))%4===0)continue;
     const m=mix(mix(v,w,.5),u,1/3);
     tri(roofTint[Math.abs(j+3*l)%5],mix(v,m,inset),mix(w,m,inset),mix(u,m,inset))
    }
   }
  }
 });
 // Street edge
 for(let j=0;j<44;j++)b('#c3c2bd',-170+8*j,.3,76,7.985,.27,5.43);
 for(let k=0;k<3;k++)for(let i=0;i<17;i++){
  const a=PI*i/24,d=PI*(i+1)/24,u=22+4*k;
  beam('#ac9778',[-137+u*Math.sin(a),.6+k*.33,56+u*Math.cos(a)],[-137+u*Math.sin(d),.6+k*.33,56+u*Math.cos(d)],1.74,.54)
 }
 ctx.finish()
}

// Tree Gate. Two opposed peaks, two folded end screens, an open corner
// facing the bridge and independent ramps behind the outer screen.
// The end of each return is faceted toward the drive. At each low corner
// two panels share a full-height seam. Coordinates are photogrammetric estimates.
export const stationPoles=[[53,31.1,56],[-53,26.2,56],[-53,31.1,-56],[53,26.2,-56]];
export function stationFace(j){
 const a=stationPoles[j],d=stationPoles[(j+1)%4];
 const low=j%2?a:d,high=j%2?d:a;
 const foot=mix(low,high,j%2?26/112:26/106);
 foot[1]=14.73;
 const side=j%2?0:2;
 foot[side]+=Math.sign(foot[side]);
 const returnPoint=[Math.sign(low[0])*54,14.73,Math.sign(low[2])*67.8];
 return {high,low,foot,returnPoint}
}
// Equally spaced ribs parallel to the return seam. Cross bars follow
// the base edge and end at the diagonal. Nine cells along the sill.
export function infillPoint(left,ridge,right,u,v){
 return left.map((a,k)=>a+(right[k]-a)*u+(ridge[k]-right[k])*v)
}
export function station(layer,T){
 const ctx=survey(119,layer,T),{body,glass,light}=ctx,{b,q,tri,slab,wall,beam,pipe}=body;
 const paving='#c4c2bc',alum='#e1e1dc',shade='#737572',dark='#303c43';
 b(paving,0,.115,2,124,.232,132);
 // Street section is illustrative. Keep it within the existing access forecourt.
 for(let side=0;side<2;side++){
  const rect=(c,u,v,y,w,d,h)=>b(c,side?v:u,y,side?u:v,side?d:w,h,side?w:d);
  rect('#595d62',4,side?73.8:76,.31,147,17,.053);
  for(let k=-7;k<=7;k++){
   const u=k*9;
   rect('#d8d4c8',u,side?63.2:65.4,.287,8.97,3.6,.17);
   for(let d of [0,4,-4])rect(d?'#eeeae3':'#efd390',u,side?73.8+d:76+d,.356,d?4:8.96,.118,.02);
   rect('#f5f2eb',u,side?65.4:67.68,.353,8.99,.13,.024)
  }
  for(let j=0;j<12;j++)rect('#f6f4e7',53+j*1.01,side?73.8:76,.376,.59,15,.022)
 }
 const inner=[[-38,-36],[-38,34],[-12,39],[27,39],[39,29],[39,-35]];
 glass.wall('#344148',inner,.26,18.95);slab(shade,inner,19.1,.42);
 for(let i=0;i<3;i++){
  const y=.39+i*6.22;
  const floor=[[-52,-55],[-52,53],[-45,55],[41,55],[52,45],[52,-55]];
  slab(i===0?'#929594':'#cbcaca',floor,y,.58,'#555857');
  for(const s of [-1,1]){
   for(let k=-4;k<=4;k++){
    const x=10.49*k,z=11.62*k;
    b('#ccc8c1',x,y+2.95,s*47.75,.73,6.16,.86);
    b('#c1c0b8',s*47,y+2.95,z,.86,6.16,.73);
    for(let d of [-1,1,0]){
     b(silver,x+3.4*d,y+2.82,s*39.17,.118,5.55,.143);b(silver,s*39.19,y+2.82,z+3.52*d,.148,5.55,.12)
    }
   }
   for(let j=0;j<2;j++){
    const at=(u,h,d)=>j?[s*d,y+h,s*u]:[s*u,y+h,s*(d+3)];
    const P=(l,h,w,z)=>q(w,at(-51,l,z),at(51,l,z),at(51,h,z),at(-51,h,z));
    if(i===0){P(4.98,5.65,shade,41.31);continue}
    P(-.48,.22,frost,52);P(.22,1.09,'#8a8880',51.5);
    for(let k=-50;k<=50;k++)beam(alum,at(k,.18,52),at(k,1.26,52),.079);
    for(let h of [.28,1.22])beam(white,at(-51,h,52),at(51,h,52),.103);
    for(let k=-50;k<=47;k+=3.88)beam(steel,at(k,1.4,41),at(k,5.72,41),.13)
   }
  }
 }
 // Perimeter runs and intermediate flat returns at each level.
 for(const s of [-1,1])for(let k=0;k<2;k++){
  if(s>0)continue;
  const R=(u,y,z)=>[s*(44-88*u)*(k?-1:1),.59+y+6.22*(k+u),s*z];
  q(shade,R(0,0,47),R(1,0,47),R(1,0,55.6),R(0,0,55.6));
  for(let z of [47,55.6]){
   q('#939999',R(0,-.49,z),R(1,-.49,z),R(1,1.06,z),R(0,1.06,z));
   beam(frost,R(0,-.24,z),R(1,-.24,z),.27,.52);
   beam(frost,R(0,1.18,z),R(1,1.18,z),.12);
   for(let j=0;j<90;j++)beam(alum,R(j/90,.13,z),R(j/90,1.16,z),.071)
  }
 }
 const poles=stationPoles,centre=[0,32.02,0];
 function frameScreen(left,ridge,right){
  const P=(u,v)=>infillPoint(left,ridge,right,u,v);
  tri('#878884',left,ridge,right);
  const n=9;
  for(let i=1;i<n;i++){
   const t=i/n;
   beam('#fdfaf1',P(t,0),P(t,t),.163,.142)
  }
  for(let j=1;j<=4;j++){
   const v=j/5;beam('#e9e5dd',P(v,v),P(1,v),.104,.094)
  }
  // Dense folded mesh behind the main structural grid.
  for(let i=1;i<n*9;i++){
   if(i%9===0)continue;
   const t=i/(n*9);
   beam('#bfc1bc',P(t,0),P(t,t),.043,.052)
  }
  for(const [u,v] of [[left,right],[ridge,left],[right,ridge]])beam(frost,u,v,.29,.33);
 }
 edge(poles,(a,d,j)=>{
  const P=(u,v,h=0)=>{const p=mix(mix(a,d,u),centre,v);p[1]+=h;return p};
  tri('#bac0c0',a,d,centre);
  // Linked horizontal rows of collectors end cleanly at the hip.
  for(let k=0;k<28;k++)for(let l=0;l<11;l++){
   const u=k/28,v=l/11;
   q((k+l)%3?'#76869f':'#68798d',P(u,v,.114),P(u+.033,v,.114),P(u+.033,v+.082,.114),P(u,v+.082,.114))
  }
  beam(white,a,centre,.23,.23);
  const {high,low,foot,returnPoint}=stationFace(j);
  frameScreen(foot,low,returnPoint);
  tri('#bfc6d1',high,low,foot);
  for(let k=0;k<=46;k++){
   const u=k/46;
   beam('#c9cdd2',mix(high,foot,u),mix(high,low,u),.057,.057);
  }
  beam('#897b6e',high,low,.39,.37);
  beam('#948b85',low,returnPoint,.41,.31);
  beam(frost,foot,high,.21,.18);
  for(let k=0;k<=7;k++){
   const u=k*.089;
   const x=mix(high,low,u),top=mix(high,foot,u/.77);
   pipe(silver,[x[0]*.943,12.97,x[2]*.943],[x[0]*.943,Math.max(19,top[1]),x[2]*.943],.242,8)
  }
  // Recessed sill, bus exit header and individual screen fins.
  const u=mix(foot,returnPoint,.01),v=mix(foot,returnPoint,.95);
  const drop=(p,h,o)=>[p[0]*o,h,p[2]*o];
  q('#aba69f',drop(u,9.08,.973),drop(v,9.08,.973),drop(v,14.6,.973),drop(u,14.6,.973));
  beam('#e2dfda',u,v,.59,.53);
  for(let k=0;k<=35;k++){
   const p=mix(u,v,k/35);
   beam('#675a54',drop(p,9.01,1.01),drop(p,14.18,1.01),.385)
  }
  beam(white,drop(u,8.54,1.01),drop(v,8.54,1.01),1.13,.81)
 });
 for(let s of [-1,1]){
  // Open tier under the ridge, projecting garden on the return.
  b(alum,31.3*s,19.05,34*s,41.33,.64,40.6);
  b('#43494b',31*s,15.9,36*s,27.31,5.57,19.31);
  b('#6e7a81',s*40,21.84,s*42,13.3,4.94,10.63);
  for(let j=0;j<8;j++){
   const x=10.45+5.6*j;
   for(let k=0;k<2;k++){
    const w=s*(k?51.09:x),d=s*(k?x+3:54);
    b('#e0e1da',w,16.17,d,.67,5.75,.73);
    b('#667449',w,19.69,d,k?1.7:5.61,.95,k?5.61:1.7);
    b(j%2?'#9fad5d':'#cc7564',w,20.23,d,k?1.4:5.43,.36,k?5.43:1.4);
    if(j%2===1)pipe(white,[w,19.41,d],[w,30.95-(51-x)*.22,d],.22,6)
   }
  }
  b(shade,35*s,19.71,55.46*s,36.34,.64,.59);
  b(white,36*s,20.26,55.64*s,35,.11,.15);
  b(frost,-34*s,12.71,s*49.2,36.2,.71,8.9);
  for(let k=0;k<31;k++){
   const x=s*(-50+1.03*k);
   b(k%3?'#5d7e48':'#89a857',x,13.59,s*53.2,1.42,.91+.21*Math.sin(k*2.13),1.61);
   b(k%4?'#829646':'#c67768',x,14.17,s*53.1,1.07,.29,.76)
  }
  for(let k=0;k<=37;k++)b('#7e7e76',s*(17+k*.85),9.33,42.81*s,.19,3.66,.38,.45)
 }
 for(let k=0;k<2;k++){
  const x=-34+k*9;
  b(frost,x,1.97,57,2.54,3.11,11.4);b(dark,x,2.62,57,2.57,1.46,11.47);b('#298a89',x,1.26,57,2.58,.58,11.47);
  for(let s of [-1,1])for(let z of [53,60.75])pipe(dark,[x+s*1.32,.78,z],[x+s*1.18,.78,z],.53,12)
 }
 // Outline of a coach at the exit for scale. Waiting areas remain schematic.
 b('#edeae2',52,1.98,-43,11.83,3.04,2.61);b('#22363a',52,2.54,-43,11.9,1.34,2.66);
 b('#277769',52,1.37,-43,11.91,.39,2.67);
 for(let a of [-1,1])for(let u of [48.7,55.12])pipe('#242424',[u,.81,-43+1.19*a],[u,.81,-43+1.39*a],.504,11);
 for(let i=-6;i<=6;i++){
  b(frost,54,.56,i*8,.36,1.24,.36)
 }
 for(const s of [-1,1]){
  for(let k=-5;k<=5;k++){
   const x=k*10.4;
   b(paving,x,.39,s*61,10.37,.16,7);
   if(k===-2||k>2)continue;
   const z=s*62.8;
   pipe('#6f6256',[x,.4,z],[x,4.95,z],.138,7);
   for(let i=0;i<5;i++){
    const u=x+1.44*Math.cos(i*2.3),v=z+1.55*Math.sin(i*2.3);
    pipe(i%2?'#7d9b56':'#5b834d',[u,3.2,v],[u,5.39+i*.36,v],.44,7,2.04);
    pipe(i%2?'#8bac62':'#668952',[u,5.39+i*.36,v],[u,7.03+i*.36,v],2.04,7,.46)
   }
  }
 }
 ctx.finish()
}

// Cinema, study of the contractor's stepped terrace and gold ribbon.
// Local x points south, toward the outdoor stair at the end of the strip.
export function cinema(layer,T){
 const ctx=survey(114,layer,T),{body,glass,alloy,rail}=ctx,{b,beam,pipe,q,slab}=body;
 const gold='#d9ac4f',sun='#f0cd77',cream='#f6f3eb',dark='#282e33',seat='#a9a39c';
 b('#cfcfc9',5,.21,0,172,.37,112);
 for(let j=0;j<18;j++)b('#d8d3c8',82+1.63*j,.237,17,1.632,.29,78);
 for(let k=0;k<32;k++){
  const a=k*PI/16; q('#a89e93',[83,.394,29],[83+10*Math.cos(a),.394,29+10*Math.sin(a)],[83+10*Math.cos(a+PI/16),.394,29+10*Math.sin(a+PI/16)],[83,.394,29])
 }
 b(cream,-51,19.45,18,42.5,38.9,49.3);
 b(gold,-57,19.54,41.1,31.5,39,5);
 b(gold,-72.62,19.54,16.2,1.31,39,54.58);
 b(white,-60,19.44,43.4,1.24,39,1.81);
 for(let i=0;i<89;i++)b('#bc9041',-57,.58+.43*i,43.67,30.49,.032,.13);
 for(let z of [-5.43,34.6]){
  glass.b(smoke,-73.43,18.91,z,.43,37.61,4.51);
  for(let k=0;k<10;k++)b(white,-73.67,2+3.71*k,z,.09,.092,4.61);
 }
 // The dark ribbon tapers to meet the public steps.
 const roof=t=>32.09-24.64*Math.pow(t,1.32);
 const floor=t=>14.6-7.2*Math.pow(t,1.5)+4.67*Math.exp(-t*97);
 const under=t=>Math.min(floor(t)-.85,8.26+1.26*Math.cos(t*6.2)-Math.max(t-.36,0)*9.98);
 const X=t=>-43+100*t;
 for(let i=0;i<79;i++){
  const a=i/79,d=(i+1)/79;
  const P=(t,y,z=44.47)=>[X(t),y,z];
  const face=(c,low,high,z)=>q(c,P(a,low(a),z),P(d,low(d),z),P(d,high(d),z),P(a,high(a),z));
  face(cream,t=>t>.67?.33:7.51,roof,40.5);
  face(dark,floor,t=>roof(t)-.61,44.94);
  face('#34383c',floor,t=>roof(t)-.61,41.53);
  face(cream,under,floor,44.83);
  face(gold,t=>under(t)+.46,t=>floor(t)-.39,44.91);
  for(let [c,fn,z,w] of [[cream,roof,42.89,5.83],[white,under,44.56,4.14],[cream,floor,44.9,.76]]){
   beam(c,P(a,fn(a),z),P(d,fn(d),z),w,.61)
  }
  if(i%2===0)beam('#41434a',P(a,floor(a),44.98),P(a,roof(a)-.33,44.98),.059);
  if(i>21&&i<70)b('#5d803b',X(a),roof(a)+.54,39.89,1.55,1.15,3.29,.09)
 }
 glass.b('#587584',-10,4.73,44.09,62,7.19,.23);
 for(let k=0;k<33;k++)b(silver,-41+k*1.84,4.56,44.34,.117,6.52,.35);
 for(let k=0;k<8;k++)b('#bbb8b2',-12,1.65-k*.176,43.4+k*.48,74,.18,.54);
 b(cream,-30,9.68,46.21,27,.83,9);for(let i=0;i<8;i++)b(seat,-33,1.56-i*.151,48+i*.48,31,.206,.54);b(white,-30,9.62,50.72,27,.81,.34);
 for(let i=0;i<33;i++){
  const a=i/32;
  b(gold,-16.6+a*29,9.84-a*6.43,46.25,1,.47,8.3);
  b(white,-16.6+a*29,9.43-a*6.43,50.35,1,.65,.45)
 }
 for(let j=0;j<20;j++){
  const y=9.91+j*.23;
  b('#bc8d40',-30,y,44.988,25,.023,.13)
 }
 b(cream,-45.8,18.9,45.5,1.03,37.7,5.23);
 b(gold,-49.86,18.9,44.23,6.4,37.77,3.41);
 for(let i=-4;i<=4;i++)for(let j=0;j<4;j++)pipe('#544939',[-30+i*2.65,9.23,43+j*2.12],[-30+i*2.65,9.31,43+j*2.12],.34,12);
 // Outdoor amphitheatre on the plinth. The east volume is recessed at street level.
 b(cream,-4,4.07,-8,127,7.65,88);
 b('#748c4d',0,7.98,-6,79,.16,48);
 b(cream,47,17.36,.13,49,22.63,33.74);
 b(cream,42.4,17.36,-30.6,39.8,22.63,28.8);
 b(cream,66.7,25.66,-17.9,9.63,5.97,26.23);
 b(cream,66.7,4.35,2.25,9.58,8.6,29.47);
 b(cream,61.09,3.52,-20.08,6.2,6.71,41);
 for(let j=0;j<3;j++){
   const y=6.02+j*3.81;
   b(cream,69.27,y,2.64,11.36,.69,10.16);
   glass.b(smoke,71.24,y+1.13,2.64,6.6,1.457,10.05);
   b(dark,74.62,y+1.92,2.64,.132,.124,10.11);
   for(let k=0;k<9;k++)b(steel,74.52,y+.88,-2.33+1.24*k,.082,1.77,.072)
 }
 b(cream,44,4.6,-4,39,8.98,45);
 b(cream,68.6,19.43,-23.1,8.21,18.16,24.1);
 b(cream,75.26,13.49,-6.18,8.1,15.29,6.24);
 b(white,75.26,21.21,-6.18,8.17,.25,6.31);
 b(cream,73.65,21.26,2.25,4.46,.62,10.84);
 b(cream,71.71,18.02,2.58,.4,6.1,10.29);
 b(cream,72.05,19.07,2.87,1.22,4.4,10.28);
 b(cream,73.65,18.23,-.9,4.46,5.48,5.02);
 b(cream,75.78,18.23,3.64,.28,5.48,4.74);
 b(cream,76.01,13.47,-2.65,9.5,15.66,1.36);
 b(cream,76.01,21.33,-5.1,9.5,.16,6.26);
 b(cream,71.89,4.01,3.35,.76,3.8,10.29);
 for(let k=0;k<3;k++){glass.b(smoke,68.83,12.25+k*4.36,-17.88,.14,3.04,16.91);b(white,69,10.63+k*4.36,-17.88,.97,.77,17.4)}
 b(cream,72.17,18.23,-34.3,4.45,19.16,8.17);
 b(cream,70.41,27.82,-26.09,7.49,.89,30.13);
 b(cream,56,20.53,-38,37,14.8,14.3);
 b(cream,-39,20,12,13.58,24,54.33);
 b(dark,-31.94,23,2,.774,10.6,31.47);
 pipe(cream,[-9,6,3],[-9,30,3],9,38);
 for(let j=0;j<5;j++){
  const y=9.76+j*4.018,x=67.1+kink(j);
  function kink(j){return j%3*.18}
  glass.b(smoke,x,y,-19,7.72,2.95,15);
  b(white,x,y+1.64,-19,8.02,.64,15)
 }
 for(let i=0;i<38;i++){
  const x=78-i*.697,y=.51+i*.197;
  const joint=i%12===0;
  if(joint)b('#bcb5a9',x,y+.081,28,.69,.12,19.11);
  b(seat,x,y,28,.71,.21,19);
  for(let z of [17.95,23.45,31.65,38.05])b(ivory,x,y+.073,z,.71,.29,1.45)
 }
 for(let z of [18.62,22.4,28.37,33.7,38.85]){
  beam(steel,[77,1.43,z],[51.09,8.78,z],.086);
  for(let j=0;j<12;j++)b(steel,77-j*2.19,1+j*.624,z,.073,1.06,.073)
 }
 for(let j=0;j<6;j++)b(j%2?'#537040':'#768e46',24.16,8.72+j*2.45,14,2.54,2.49,13.5);
 b(cream,40,13.21,20,37,.65,6.64);
 // Return across the stepped side of the auditorium. Above the entrance
 // the high planting bed wraps the cylinder, set back from the white canopy.
 pipe(cream,[36,8,37],[36,25,37],3.46,30);
 for(let k=0;k<14;k++){
  const z=24+k*1.02,top=23.6-.44*k;
  b('#334127',49.8,(top+13.1)/2,z,3,top-13.1,1.38);
  for(let l=0;l<5;l++)b(['#667b32','#6b8037','#374624','#4a602b','#556832'][(k+2*l)%5],51.32,13.3+(top-13.3)*(l+.5)/5,z,.24,(top-13.3)/5,1.36)
 }
 b('#3a4225',51.5,16.1,30.5,.26,.23,13.8);
 b(cream,52.08,10.1,37.87,.53,5.91,.44);
 b(cream,65.1,4.41,39.84,1.03,.84,.88);
 // A sloped frame from the front plaza to the roof garden.
 beam(cream,[78.4,.53,39.82],[32,17.33,44.7],.91,1.12);
 q(cream,[78,.18,39.9],[61,.18,41.72],[61,6.61,41.72],[78,.53,39.9]);
 for(let j=0;j<23;j++)b(j%3?'#6a803e':'#627436',77.5-1.97*j,1.29+.721*j,39.33+.206*j,2.01,.79,.87);
 b(cream,32,8.65,44.72,1.05,17.31,.92);
 b(cream,43,8.41,37.1,17.8,.67,12.76);
 b(cream,48,4.63,38.17,.73,8.9,.91);
 for(let i=0;i<14;i++){
  const x=28+1.68*i,top=24.7-i*.49;
  b(i%2?'#476034':'#65813e',x,(top+8)/2,28,1.72,top-8,8.1);
  b('#3e5030',x,13.4,32.13,1.72,.21,.23);
  for(let j=0;j<5;j++)b((j+i)%2?'#667a32':'#58702c',x,13.8+(top-14)*(.1+j*.2),32.25,1.7,(top-14)*.2,.38)
 }
 for(let i=0;i<22;i++){
   let t=i/21;
   b(i%2?'#72913e':'#548035',55+21*t,7.98-6.43*t,38.7,1.11,1.15,1.97);
   b('#5c7e3a',77+2*Math.cos(i),.95,42+2*Math.sin(i),1.28,1.43,1.4);
   b(i%2?'#436c37':'#7c963c',26,8.1+14*t,22.2,3.65,1.19,6.7)
 }
 for(let z of [20.37,22.22,24.12,25.93,27.71,29.65,31.58,33.55,35.51,37.39])b(white,52.04,10.24,z,.29,4.57,.15);
 glass.b(smoke,51.8,10.24,28,.17,4.61,19.85);b(cream,53.17,12.92,28,4.54,.57,20.57);b(cream,52.27,10.17,24.05,.25,4.98,12.33);for(let j=0;j<4;j++)b(deep,52.29,10.12,30.42+j*.82,.16,4.1,.085);b(deep,52.28,11.15,31.74,.11,.11,3.21);b(cream,52.27,10.17,36.01,.25,4.98,4.4);b(white,55.48,12.94,28,.21,.64,20.64);for(let j=0;j<9;j++)pipe(dark,[54.56,12.6,19+j*2.26],[54.56,12.67,19+j*2.26],.1);b(cream,58.38,10.57,20.11,.72,5.82,6.55);beam(cream,[53,7.95,40],[78,.47,40],1.15,1.46);
 glass.b(smoke,30.2,10.32,18.08,14.3,5.46,.24);
 for(let j=0;j<9;j++)b(frost,23.49+j*1.71,10.62,18.29,.16,5.41,.16);
 for(let i=-7;i<20;i++){
  const x=-30+2.5*i;
  b('#d9d6ce',x,.35,49.12,2.491,.19,8.44);
  if(i%2===0)b('#869a60',x,.63,53,2.83,.52,1.43)
 }
 ctx.finish()
}
