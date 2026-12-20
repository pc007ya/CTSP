// Plan outlines digitised from the public unit key plans. No internal plans or
// pre-sale imagery are shipped. The two projects use unrelated balcony sections.
import {survey,contour,edge,at,mix,lerp,clamp,TAU} from './envelope.js?v=193';
const light='#f5f5ed',silk='#f2f4f4',dark='#172230',recess='#263543',bronze='#908573';
const onePlan=[[111,305],[120,314],[151,315],[185,314],[230,315],[249,308],[252,289],[249,254],[260,245],[296,245],[307,233],[310,195],[301,164],[300,132],[304,101],[289,84],[266,83],[244,86],[227,84],[188,83],[168,98],[164,111],[169,143],[160,151],[129,153],[113,162],[108,178],[110,219],[115,240],[112,275]];
const twinPlan=[[128,197],[133,190],[128,165],[128,126],[134,122],[130,77],[140,59],[155,56],[178,65],[208,65],[229,57],[247,61],[258,79],[255,97],[251,117],[256,125],[269,124],[280,117],[293,116],[309,126],[312,145],[305,186],[309,218],[312,245],[302,259],[286,264],[264,257],[233,257],[215,268],[198,270],[179,257],[177,230],[182,201],[176,194],[142,197]];
function perimeter(T,p,n){
 const curve=new T.CatmullRomCurve3(p.map(([x,z])=>new T.Vector3(x,0,z)),true,'catmullrom',.37);
 const pts=curve.getSpacedPoints(n).slice(0,n);
 for(let i=0;i<3;i++){
  const a=pts.map((p,j)=>p.clone().multiplyScalar(.56).addScaledVector(pts[(j+n-1)%n],.22).addScaledVector(pts[(j+1)%n],.22));
  pts.splice(0,n,...a)
 }
 const path=contour();for(const {x,z} of pts)path.line(x,z);return path.path()
}
export function residence(layer,T,id){
 const ctx=survey(id,layer,T),{body,glass,alloy,light:lights}=ctx,{q,b,slab,pipe,beam}=body;
 const pair=id===124;
 const keyPlan=pair?twinPlan.map(([x,z])=>[(282-z)*.15-.78,(x-219)*.147]):onePlan.map(([x,z])=>[(x-207)*.146,(z-200)*.139]);
 // Uniformly scale each digitised key plan. The pair keeps the keyed notch
 // at the back, with a slightly deeper return at the two forward corners.
 const scale=pair?1.205:1.193;
 const footprint=keyPlan.map(([x,z])=>[
  x*scale+(pair?1.45:0),
  z*scale-(pair&&z>10?Math.max(0,1-Math.abs(x-13.2)/6.4)*2.75:0)
 ]);
 // Start with the forward end of the balcony, traversed clockwise.
 if(pair)footprint.reverse();
 const height=pair?3.34:3.42,n=pair?27:29,base=pair?10.63:11.38,top=base+n*height;
 const white=pair?'#f2f0e8':'#f9f9f9';
 function blade(pts,h,c=light){
  const plan=pts.map(([x,z])=>[x,z]);slab(c,plan,h,.34,'#4c5962')
 }
 for(const s of pair?[1,-1]:[1]){
  const ring=perimeter(T,footprint,pair?68:76);
  const pts=s===1?ring:ring.map(([x,z,n,v])=>[-x,z,-n,v]).reverse();
  const centre=pair?(17.61*scale+1.45)*s:0;
  const inner=pts.map(([x,z])=>[centre+(x-centre)*.834,z*.83]);
  // Silhouette stations run around the floorplate. Peaks sit on separate
  // lobes. Each return wraps down to the exposed terrace behind it.
  const keys=pair?[[0,4.6],[12,4.8],[16,3.51],[18,3.9],[21,5.2],[23,5.46],[26,3.49],[27,2.29],[28,5.64],[31,8.62],[32,9.54],[33,9.76],[34,8.61],[36,5.82],[37,2.16],[38,.67],[39,4.84],[42,6.71],[44,7.29],[48,8.2],[51,7.11],[56,5.24],[68,4.6]]:
   [[0,6.6],[3,5.02],[6,.94],[9,.82],[10,2.46],[11,8.16],[12,11.05],[13,12.27],[14,12.49],[15,12.06],[16,10.81],[17,8.67],[18,.91],[19,.67],[20,.72],[21,1.1],[22,3.4],[23,6.73],[24,7.41],[25,7.13],[26,6.1],[28,5.27],[31,1.29],[33,1.18],[34,6.79],[37,9.84],[39,9.14],[42,6.14],[46,2.05],[51,6.31],[55,5.8],[57,1.2],[62,6.6],[67,7],[71,2.2],[76,6.6]];
  const crown=j=>{
   const t=pair&&s===-1?pts.length-1-j:j;
   const k=keys.findIndex(([u])=>u>t);
   const [x0,a]=keys[k-1],[x1,b]=keys[k],f=(t-x0)/(x1-x0);
   return top+lerp(a,b,f*f*(3-2*f));
  };
  const roof=pts.map(([x,z],j)=>[lerp(x,centre,.011),z*.991,crown(j)]);
  if(!pair){
   // Separate inner roof screen visible in the saddle, with two slit openings.
   for(let l=0;l<3;l++){
    const y=top+2.11+l*4.62;
    const path=pts.map(([x,z])=>[x*.46+1.62,z*.46+1.35]);
    slab('#e5e8e8',path,y,.41);
    if(l<2)body.wall('#c4cacc',path.map(([x,z])=>[x*.95,z*.95]),y,y+4.27);
   }
  }
  const core=pts.map(([x,z])=>[centre+(x-centre)*.77,z*.76]);
  slab(recess,core,top+.7,.56);
  blade(pts,base-.04);
  // Two storey portico. Opening width and column line come from the render.
  body.wall('#4c5861',inner,0,base);
  edge(pts,(p,r,j)=>{
   const [x,z]=p,[u,v]=r;
   const P=(h,d=0)=>at(p,h,d),R=(h,d=0)=>at(r,h,d);
   const band=(obj,c,l,h,d=0,f=d)=>obj.q(c,P(l,d),R(l,d),R(h,f),P(h,f));
   const i=inner[j],k=inner[(j+1)%pts.length];
   const I=(h)=>[i[0],h,i[1]],K=h=>[k[0],h,k[1]];
   glass.q('#273640',I(.35),K(.35),K(top+.04),I(top+.04));
   if(j%2===0)b('#49505b',...I((top+base)/2),.145,top-base,.148);
   if(j%3===0)b(white,x,.5*base,z,.73,base,.74);
   if(j%4===1)pipe('#a7987d',I(.36),I(base-.5),.094);
   for(let l=0;l<n;l++){
    const y=base+l*height;
    const gap=pair?.78:1.01;
    band(body,'#909fa8',y-.16,y-.16,-.045,-1.8);
    band(body,white,y-.16,y+gap,0,.02);
    band(body,'#dce2e2',y+gap,y+gap,.024,-.19);
    band(glass,pair?'#334854':'#8598a3',y+gap,y+1.44,-.17,-.17);
    band(body,'#d6d9d6',y+1.43,y+1.54,-.15);
    band(body,'#232b34',y+height-.32,y+height-.145,-1.72,.01);
    if(j%2===0)beam('#627280',P(y+gap,-.16),P(y+1.47,-.16),.042);
    if(l%4!==0&&(pair?([7,12,15,22,29,35,40,52].includes(j)):([0,5,11,13,17,24,31,45,52,63,71].includes(j)))){
     const a=P(y+1.32,-.23),d=R(y+1.32,-.23);
     beam('#577546',a,d,.44,.33);
     for(let m=0;m<3;m++){
      const [U,V,W]=mix(a,d,(m+.23)/3);
      b(['#759448','#658239','#839f55'][(l+m)%3],U,V+.16+.12*Math.sin(l*3+j*m),W,.57,.35+.11*m,.46,j*.54+l)
     }
    }
   }
   const [a,d,h]=roof[j],[A,D,H]=roof[(j+1)%roof.length];
   const ep=(t,o=0)=>[a+o*p[2],t,d+o*p[3]],er=(t,o=0)=>[A+o*r[2],t,D+o*r[3]];
   q(pair?'#a2a0a1':'#e0e5e6',ep(top),er(top),er(H),ep(h));
   // Louvered crown, stepped down around the valley between each pair of wings.
   const rows=pair?18:11;
   for(let l=0;l<rows;l++){
    const Y=lerp(top,h,l/rows),U=lerp(top,H,l/rows);
    const lip=pair?'#d6d6d4':'#fafcfe',t=pair?.108:.164;
    (pair?body:lights).q(lip,ep(Y,.047),er(U,.047),er(U+t,.206),ep(Y+t,.206))
   }
   q(white,ep(h),er(H),er(H+.17),ep(h+.17));
   q(white,ep(h+.17),er(H+.17),er(H+.17,-.23),ep(h+.17,-.23))
  });
  blade(pts,top);blade(pts,5.01);
  for(const [x,z] of pts.filter((p,i)=>i%7===0)){
   b('#506c42',x,5.53,z,2.22,1.21,.87,.2);pipe('#606f41',[x,5.93,z],[x+.5,7.1,z],.64,7,1.2)
  }
 }
 for(let j=0;j<(pair?8:5);j++){
  const x=pair?(j-3.5)*9.39:15-j*7.86,z=pair?20.55:20.42;
  if(pair&&Math.abs(x)<6)continue;
  const h=7+1.7*Math.sin(j*9.31);
  pipe('#726152',[x,.2,z],[x,h*.8,z],.135,6,.08);
  for(let i=0;i<8;i++){
   const t=i*2.4,u=x+1.3*Math.sin(t),v=z+1.54*Math.cos(t),y=h+i%3*1.21;
   pipe('#78634b',[x,2.6,z],[u,y-.8,v],.07,5,.041);
   const c=['#526c44','#759454','#89a75a','#71924f'][(i+j)%4];
   pipe(c,[u,y-2,v],[u,y,v],.27,7,1.64);pipe(c,[u,y,v],[u,y+1.6,v],1.64,7,.46)
  }
 }
 const w=pair?83:37;
 b('#bfbcb3',0,.22,0,w+4,.44,43);
 for(const sign of [-1,1])b('#747f57',sign*(w*.5-.88),.68,0,1.49,1.13,39);
 if(pair){
  b('#303842',0,5.29,12.79,51.6,10.1,.49);
  for(let j=-23;j<=23;j++)b('#5d6870',j*1.1,5.26,13.13,.076,9.97,.17);
  for(let j of [-24,-12.6,-5.77,5.77,12.6,24]){
   b(light,j,5.2,13.8,1.01,10.26,2.4);
   b(bronze,j,5.2,15.021,.28,10.25,.043)
  }
  b(white,0,10.49,13.9,49.04,.67,2.95);
  for(let j=-6;j<=6;j++)b('#69696b',j*.74,4.49,14.04,.075,8.23,.091);
  b('#bac3c9',0,9.78,14.6,10.31,.59,.95);
  for(let s of [-1,1])b('#252e32',s*5.19,5.08,14.86,.21,9.36,.29);
  for(let i=0;i<6;i++)b('#d7d4cf',0,.46-i*.06,15.9+i*.38,11.8,.14,.42)
 }else{
  for(const [x,z] of [[6.22,6.49],[6.22,15.5],[14.15,6.49],[-4,15.48],[14.12,-4.51]].map(p=>p.map(v=>v*scale))){
   b(white,x,5.76,z,.94,11.21,1.13);
   for(let i=-1;i<=1;i++)b('#cccdcb',x+i*.29,5.74,z+.57,.073,11.07,.073)
  }
  for(let y of [4.87,10.94]){
   b(white,10.22,y,18.51,14.09,.77,1.1);b(white,16.91,y,12.98,1.16,.76,12.17)
  }
  b('#465762',4.5,2.51,6.36,4.2,4.8,.18);
  b('#ebe9e0',10.14,5.2,10.65,8.53,.62,9.31);
  b('#587e48',10.28,6.25,10.2,4.58,1.99,3.74)
 }
 ctx.finish()
}