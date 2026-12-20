// Huang Ming-Wei, Taiwan Architect Institute bulletin 63, pp.55–57;
// west elevation, curtain-wall development, ground plan and architect's sections.
// Values in metres are scaled estimates. A short return joins the long west front.
import {PI,TAU,clamp,mix,lerp,contour,edge,at,survey} from './envelope.js?v=192';
const front=10.48,corner=-8.12,rad=6.72;
export const henanOutline=()=>contour().line(corner,front).line(12.37,front,22)
 .arc(12.37,7.98,2.5,PI/2,0,5).line(14.87,-1.2,10)
 .arc(9.87,-1.2,5,0,-1.075,7).line(3,-10.62,10).line(-9.27,-10.62,13)
 .arc(-9.27,-8.45,2.17,-PI/2,-2.95,4).line(-14.72,2.52,12)
 .arc(corner,3.76,rad,PI+.186,PI/2,15).path();
const silver='#c4cdd0',white='#ebeff1',dark='#1e292e',lintel='#3a474c',metal='#7b8b94',light='#d0d5d6';
const onCorner=(a,r,y)=>[corner+r*Math.cos(a),y,3.76+r*Math.sin(a)];
// Centreline of the documented outside test ride, from east side past
// the south service core, rising back around the curved shopfront.
export function rampNodes(){
 const p=contour().line(-9.01,-9.82).line(1.32,-9.82,12).arc(1.32,-6.32,3.5,-PI/2,-1.08,4)
 .line(10.56,-5.36,9).arc(8.31,-1.15,4.78,-1.08,0,10).line(13.09,7.22,9)
 .arc(11.32,7.22,1.77,0,PI/2,7).line(-7.21,8.99,22).arc(-7.21,2.77,6.22,PI/2,PI,16).path(false);
 let s=0;
 for(const [j,v] of p.entries()){
  if(j)s+=Math.hypot(v[0]-p[j-1][0],v[1]-p[j-1][1]);
  v[4]=s
 }
 for(const p0 of p){p0[2]*=-1;p0[3]*=-1;p0[5]=.67+3.98*clamp((p0[4]-1)/(s-10))}
 return p
}
export function henan(layer,T){
 const ctx=survey(122,layer,T),{body,alloy,glass,rail,light:lit}=ctx;
 const {q,b,pipe,beam,slab}=body;
 const pts=henanOutline();
 // Top edge of each box, then lower edge of the following one, read
 // separately from the unfolded elevation. The reveals do not run parallel.
 function levels(p){
  const [x,z,n,v]=p,t=clamp((x+8.12)/20.5),west=clamp((z+8)*.114),ret=clamp((z+10)/19);
  const w=clamp(1.12*west*t+(1-west)*clamp((x+13)/27));
  return [[6.83-1.15*w,9.64-.61*w],[10.61-.77*w,13.16],
   [14.91-1.41*w+.46*clamp((t-.69)*4),18.17-.78*w],[18.76-.84*w,21.27-.44*w],
   [21.91-.60*w,25.8],[26.99,29.14]].map(([y,h],j)=>{
    const rev=[.44,.51,1.28,.67,.87,1.19][j];
    const a=(1-west)*(1-clamp(n));
    return [lerp(y,h-rev-.64*(1-ret),a),h]
   })
 }
 const paint=['#ced4d5','#cad1d3','#c9d1d4','#cbd2d5','#cad2d5'];
 edge(pts,(p,r,i)=>{
  const L=levels(p),R=levels(r),W=p[3]>.98,S=p[2]>.93;
  const pol=(mat,c,h,k,H,K,d=0,D=d)=>mat.q(c,at(p,h,d),at(r,k,d),at(r,K,D),at(p,H,D));
  function strip(mat,c,h,k,w,d){pol(mat,c,h,k,h+w,k+w,d)}
  function bars(n,y,u,h,k,d=0){
   for(let j=0;j<n;j++){
    const a=lerp(y,h,(j+.37)/n),v=lerp(u,k,(j+.37)/n);
    pol(alloy,'#839097',a,v,a+.055,v+.055,d,d+.135);
    strip(body,'#b2bcbc',a+.041,v+.041,.043,d+.135)
   }
  }
  // Actual recessed strips, dark soffits and a shadow return at every fold.
  for(let j=0;j<6;j++){
   const [y,h]=L[j],[u,k]=R[j],depth=[1.86,1.31,1.42,.72,.63,.57][j];
   const top=j===5?-.59:0;
   const back=j?L[j-1][1]:3.9,backR=j?R[j-1][1]:3.9;
   pol(glass,j<3?'#465c68':'#243843',back-.09,backR-.09,y+.06,u+.06,-depth);
   beam('#212a2e',at(p,back,-depth+.043),at(p,y,-depth+.043),.044,.054);
   pol(body,j===0?'#465257':'#2d383e',y,u,y,u,0,-depth-.12);
   if(j)pol(body,'#667177',back,backR,back,backR,-depth,0);
   pol(alloy,paint[(i*23+j*7)%5],y,u,h,k,0,top);
   pol(body,'#49585f',y,u,y+.027,u+.027,.002);
   if(j!==5){
    const a=lerp(y,h,j===0?.38:.33),v=lerp(u,k,j===0?.38:.33);
    strip(body,'#808f94',a,v,.018,.01);
    if(j===2)strip(body,'#91a0a6',h-.62,k-.62,.015,.011)
   }
   const x=at(p,y,.01),z=at(p,h,top+.01);
   // Narrow panel joints on the true curvature, including the sloping parapet.
   q('#6f8087',x,mix(x,at(r,u,.01),.014),mix(z,at(r,k,top+.01),.014),z);
   if(j===5){
    pol(alloy,'#c7cfd0',h,k,h,k,top,top-.18);
    pol(body,'#67787f',h,k,26.91,26.91,top-.18,top-.18);bars(4,back,backR,y,u,-.12)
   }
   if(W&&j===4&&i<16){
    pol(body,dark,back-.63,backR-.63,y,u,.025);
    bars(7,back-.59,backR-.59,y,u,.051)
   }
   if(W&&j===3&&i>=4&&i<=19){
    pol(body,dark,back,backR,y+.36,u+.36,.023);
    bars(4,back,backR,y+.36,u+.36,.035)
   }
   if(j>0&&j<5&&S&&p[1]<4.9&&p[1]>-1.2){
    pol(body,'#1e2d37',back-.68,backR-.68,y+.77,u+.77,.064);
    bars(10,back-.7,backR-.7,y+.77,u+.77,.08)
   }
  }
  // Clerestory of the second-storey showroom.
  pol(glass,'#577483',3.5,3.5,7.18,7.18,-1.86);
  beam(lintel,at(p,3.6,-1.821),at(p,7,-1.821),.065);
  strip(body,metal,5.94,5.94,.049,-1.79)
 });
 slab('#839094',pts.map(p=>{const [x,,z]=at(p,27.06,-.74);return [x,z]}),27.06,.3);
 b('#9da9ad',6,27.8,-2,9.7,1.8,5.2);
 // Ramp: perforated deck underside, folded apron, posts, glass guard, twin rails.
 const path=rampNodes();
 edge(path,(p,r,i)=>{
  const y=p[5],h=r[5],f=(m,c,a,d,l,t)=>m.q(c,at(p,y+a,l),at(r,h+a,l),at(r,h+d,t),at(p,y+d,t));
  f(body,'#a4a6a6',0,0,-.94,1.15);f(body,'#465157',-.48,-.48,1.15,-.94);
  f(body,'#7d8d92',-.48,0,-.94,-.94);
  f(alloy,silver,-.5,.36,1.15,1.15);f(alloy,'#a4afb2',.36,.36,1.15,1.05);
  f(rail,'#98b3ba',.36,1.36,1.08,1.08);
  if(p[1]>8&&p[0]>-5.97){f(body,'#70808b',.42,.45,1.115,1.115);f(body,'#9aa3a5',1.33,1.39,1.115,1.115)}
  for(let a of [.4,1.34])beam('#cececa',at(p,y+a,1.09),at(r,h+a,1.09),.078);
  beam(lintel,at(p,y+.32,1.1),at(p,y+1.37,1.1),.056);
  beam('#79878d',at(p,y-.5,1.151),at(p,y+.36,1.151),.017);
  if(i%6===0&&y>1&&p[0]>-1.6)pipe(metal,at(p,0,.6),at(p,y-.48,.6),.13,10)
 },false);
 // Lower turn is a separate, two-row aluminium box with a curved shop sign.
 const turn=contour().line(-14.84,3.76).arc(corner,3.76,rad,PI,PI/2,19).line(-6.11,front,2).path(false);
 edge(turn,(p,r)=>{
  for(let [a,c] of [[3.07,4.09],[4.1,5.08]])alloy.q(silver,at(p,a),at(r,a),at(r,c),at(p,c));
  q(metal,at(p,4.08),at(r,4.08),at(r,4.11),at(p,4.11));
  q('#536166',at(p,3.07),at(r,3.07),at(r,3.07,-2.55),at(p,3.07,-2.55));

  beam('#222c34',at(p,3.06),at(p,3.06,-2.55),.012);
  beam('#899399',at(p,3.08,.008),at(p,5.08,.008),.019)
 },false);
 // Recess at the main door; the ribbon above continues past it.
 const wall=contour().line(-12.92,3.76).arc(corner,3.76,4.8,PI,PI/2,11).line(-7.82,8.56)
  .line(-7.82,7.34).line(-3.93,7.34,3).line(-3.93,8.56).line(11.46,8.56,12)
  .arc(11.46,7.52,1.04,PI/2,0,3).line(12.5,-1.3,6)
  .line(9.4,-5.22,4).line(2,-8.77,7).line(-9.9,-8.77,9).line(-12.92,3.76,11).path(false);
 slab('#616e73',wall,4.29,.35);
 edge(wall,(p,r,i)=>{
  const entry=p[1]===7.34&&r[1]===7.34;
  const f=(m,c,y,h,d=0)=>m.q(c,at(p,y,d),at(r,y,d),at(r,h,d),at(p,h,d));
  f(body,i>33?'#a5abab':'#758188',0,.59);
  if(i>33){f(body,silver,.55,4.1);return}
  if(!entry||i!==14)f(glass,entry?'#394649':'#718085',.59,3.98);
  else f(glass,'#203a46',.58,3.98,-.45);
  for(let h of [.64,1.87,2.52,3.87])if(!entry||h>2.5)f(body,light,h,h+.047,.027);
  beam(entry?metal:dark,at(p,.58,.024),at(p,3.98,.024),entry?.078:.038)
 },false);
 for(let x of [-6.5,-5.26]){
  rail.q('#819dab',[x-.57,.63,7.52],[x+.57,.63,7.52],[x+.57,2.95,7.52],[x-.57,2.95,7.52]);
  beam('#b5bbba',[x-.56,.64,7.52],[x+.56,.64,7.52],.08)
 }
 for(let x of [-7.62,-6.47,-5.32,-4.17]){
  beam(silver,[x,.61,7.44],[x,3.16,7.44],.081);
  beam(silver,[x,2.93,7.44],[x+1.15,2.93,7.44],.079)
 }
 for(let j=0;j<4;j++)b('#adaba4',-5.88,.126+j*.137,11.52-j*.47,4.3,.19,.55);
 b('#68737b',-5.49,3.082,8.945,4.9,.145,2.84);alloy.b('#b8c2c6',-4.61,3.58,10.364,3.09,1.095,.118);
 alloy.b('#adb9bd',-6.122,3.59,10.3,.08,1.12,.37);
 for(let i=0;i<4;i++)b('#8a999f',-6.11+i,3.64,10.432,.015,1.21,.016);
 for(let x of [-7.36,-6.21,-5.1,-4.21])pipe(dark,[x,2.98,9.9],[x,3.04,9.9],.094,14);
 for(let x of [-6.51,-5.23]){
  b(metal,x,1.82,7.53,.092,2.4,.17);b('#d7dad9',x,1.68,7.69,.058,.71,.057)
 }
 b('#b5b6b1',-5.88,.56,8.92,4.3,.14,2.58);
 for(let s of [-1,1]){
  const x=-5.88+s*1.92;
  rail.q('#99b2bb',[x,.56,8],[x,.56,10.26],[x,1.54,10.26],[x,1.54,8]);
  for(let z of [8.04,9.21,10.27,11.5])pipe(metal,[x,.16,z],[x,1.59-Math.max(0,z-10.25)*.31,z],.035,8);
  beam(silver,[x,1.59,8],[x,1.59,10.26],.063);
  beam(silver,[x,1.59,10.26],[x,1.2,11.54],.063)
 }
 for(let i=0;i<7;i++){
  const a=PI/2+i*.225;
  pipe(dark,onCorner(a,5.87,3.056),onCorner(a,5.87,3.074),.11,12);
  pipe('#e6e0ca',onCorner(a,5.87,3.051),onCorner(a,5.87,3.059),.074,12)
 }
 pipe(silver,[-10.47,.39,6.58],[-10.47,7.1,6.58],.41,20);
 pipe(metal,[-8,29.13,1.7],[-8,30.65,1.7],.03);
 for(let i=0;i<11;i++){
  b('#c4c3bc',-1,.07,10.51+i*.55,34,.12,.545);
  b('#bfc1bc',-15.13-i*.52,.07,0,.516,.12,21.42)
 }
 b('#a1a49f',-1,.111,16.52,34,.21,.22);
 b('#ababa7',-20.79,.11,.76,.21,.18,24);
 for(let j=-5;j<=5;j++)b('#eeeeeb',-23.5+j*1.29,.18,17.43,.55,.035,4.85);
 // Narrow perforated return and the second row of soffit joints.
 edge(pts,(p,r,i)=>{
  if(p[1]<2.45)return;
  const [lo]=levels(p)[0],[hi]=levels(r)[0];
  for(let j=0;j<5;j++)for(let k=0;k<3;k++){
   const P=(a,b)=>mix(at(p,lo-.026,-b),at(r,hi-.026,-b),a);
   const t=.1+j*.19,u=.14+k*.099;
   q('#131b20',P(t,u),P(t+.037,u),P(t+.037,u+.041),P(t,u+.041))
  }
  beam('#212c34',at(p,lo-.018,0),at(p,lo-.018,-1.85),.021);
 });
 branding(ctx);
 ctx.finish()
}
// Polygonal letters follow the tangent around the northwest corner.
// Small bilingual legends are optional on renderers without a canvas.
function branding(ctx){
 const {body,light}=ctx;
 function mark(map,s=1,legend=0){
  const P=(x,y,h)=>map((x-.243*y)*s,-y*s,h);
  const blue='#085cab',edgeColor='#082752';
  function stroke(path){
   for(let j=1;j<path.length;j++){
    const [a,b,c,d]=path[j-1],[e,f,g,h]=path[j];
    light.q(blue,P(a,b,.123),P(e,f,.123),P(g,h,.123),P(c,d,.123));
    body.q(edgeColor,P(a,b,.025),P(e,f,.025),P(e,f,.122),P(a,b,.122));
    body.q(edgeColor,P(c,d,.025),P(g,h,.025),P(g,h,.122),P(c,d,.122));
   }
  }
  const rect=(x,y,r,t)=>stroke([[x,y,x,t],[r,y,r,t]]);
  for(const sign of [-1,1]){
   const w=[];
   for(let j=0;j<=24;j++){
    const a=j*PI/24,x=Math.cos(a)*.64;
    w.push([x-.13*Math.sin(a)*sign,.5+sign*.63*Math.sin(a),x,.5-.125*Math.sin(x*4.91)+sign*.083*Math.sin(a)])
   }
   stroke(w)
  }
  const loop=[];
  for(let j=0;j<=32;j++){
   const a=-.34-j*(TAU-.57)/32;
   loop.push([1.65+.838*Math.cos(a),.5+.563*Math.sin(a),1.65+.407*Math.cos(a),.5+.248*Math.sin(a)])
  }
  stroke(loop);rect(1.6,.41,2.466,.651);rect(2.55,0,2.98,1);
  stroke([[3.10,1,3.53,1],[3.6,0,4.09,0]]);
  stroke([[3.63,0,4.14,0],[4.09,1,4.56,1]]);
  rect(3.46,.63,4.23,.857);rect(4.71,0,5.081,1);rect(5.84,0,6.25,1);
  stroke([[4.72,0,5.16,0],[5.76,1,6.207,1]]);
  rect(6.36,0,7.89,.294);rect(6.87,.23,7.32,1);
  if(legend){
   for(let j=0;j<18;j++){
    const polar=(h,r)=>P(7.73+Math.cos(h*TAU/18)*r,.84+Math.sin(h*TAU/18)*r,.124);
    light.q(blue,polar(j,.107),polar(j+1,.107),polar(j+1,.082),polar(j,.082))
   }
   rect(7.68,.78,7.71,.91);rect(7.71,.78,7.77,.814);rect(7.71,.84,7.77,.861);
   const label=ctx[legend===5?'zh':'en'];
   for(let i=0;i<16;i++){
    const a=4.06+i*.22,b=a+.22;
    const U=(u,v)=>map((u-.19)*s,-(v+.085)*s,.13);
    label.q('#ffffff',U(a,1.595),U(b,1.595),U(b,1.155),U(a,1.155))
   }
  }
 }
 mark((x,y,d)=>onCorner(2.67-x/rad,rad+d,4.67+y),.664,5);
 mark((x,y,d)=>[6.29+x,28.45+y,10.48-(28.45+y-26.99)*.274+d],.715,6);
 mark((x,y,d)=>[-11.54-d-x*.276,28.44+y,-6.91+x*.98],.78);
}
