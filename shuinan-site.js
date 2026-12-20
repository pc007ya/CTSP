import {buildWaterfront} from './waterfront-site.js?v=191';
import {sitePoint,hub,promenades,volumes} from './shuinan.js?v=191';
// Generate the same indexed triangles for WebGL, picking and the CPU rasterizer.
// Locations use streets17 coordinates. Preserve the two reference buildings.
export function addShuinan(parts,colors,ground,T,trees){
 const old=parts.find(p=>p.layer===1207);
 if(old){
  const {n,v,scale,indices,m}=old;
  let out=0;
  const isStation=i=>{
   const x=v[i]/scale-hub[0],z=v[i+2*n]/scale-hub[1];
   return Math.abs(.7256*x-.688*z)<58&&Math.abs(.688*x+.7256*z)<63
  };
  for(let i=0;i<old.f;i++){
   if(isStation(indices[3*i])&&isStation(indices[3*i+1])&&isStation(indices[3*i+2]))continue;
   for(let j=0;j<3;j++)indices[out*3+j]=indices[i*3+j];m[out++]=m[i]
  }
  old.f=out;old.indices=indices.slice(0,out*3);old.m=m.slice(0,out)
 }
 const palette=new Map();
 function tint(c){if(!palette.has(c))palette.set(c,colors.push(new T.Color(c))-1);return palette.get(c)}
 const silver='#c8d0d3',edge='#e9edeb',dark='#394d5a',glass='#527283',steel='#7e929c',paving='#b9bcb5';
 function layer(id,point,anchor){
  const vs=[],ix=[],ms=[],base=anchor?ground(...anchor):0;
  function quad(c,...p){
   let n=vs.length;
   for(const [u,y,v] of p){
    const [x,z]=point(u,v),blend=!anchor?0:Math.min(1,Math.max(0,(y-.3)/4));
    vs.push([x,y+base*blend+ground(x,z)*(1-blend),z])
   }
   ix.push(n,n+1,n+2,n,n+2,n+3);ms.push(tint(c),tint(c))
  }
  function box(c,x,y,z,w,h,d,a=0){
   const l=w/2,b=h/2,t=d/2,co=Math.cos(a),si=Math.sin(a);
   const p=[[-l,-t],[l,-t],[l,t],[-l,t]].map(([u,v])=>[x+u*co-v*si,y-b,z+u*si+v*co]);
   const q=p.map(([u,v,r])=>[u,v+h,r]);
   for(let j=0;j<4;j++)quad(c,p[j],p[(j+1)%4],q[(j+1)%4],q[j]);
   quad(c,...q);quad(c,...p.reverse())
  }
  function finish(){
   const n=vs.length,v=new Int32Array(n*3);
   vs.forEach((p,i)=>p.forEach((q,j)=>v[j*n+i]=Math.round(q*1000)));
   parts.push({layer:id,scale:1000,n,v,indices:new Uint32Array(ix),m:new Uint16Array(ms),f:ms.length})
  }
  return {box,quad,finish}
 }
 function plaza(b,x,z,rows,spacing,a=0){
  for(let i=0;i<rows;i++){
   const u=x+i*spacing*Math.cos(a),v=z+i*spacing*Math.sin(a);
   b(paving,u,.47,v,3.4,.72,3.4);
   b('#8aa66d',u,.96,v,3,.48,3);b('#7c634d',u,2.39,v,.24,3,.24);
   for(let j=0;j<3;j++)b(['#789c51','#639059','#9fb96b'][j],u+Math.cos(j*2),4.4+j*.45,v+Math.sin(j*2),2.68,2.56,2.67,j*.86)
  }
 }
 // Folded envelope following the four high and low corners of the public renderings.
 {
  const {box:b,quad:q,finish}=layer(11900,sitePoint,hub);
  b(paving,2,.14,3,123,.30,131);b(dark,0,11,0,91,22,92);
  for(let j=0;j<4;j++){
   const h=6.2*j;
   b(edge,0,h+.46,0,105,.75,111);
   for(const s of [-1,1]){
    for(let i=-5;i<=5;i++){
     b(silver,i*9.85,h+3.56,s*52,1.07,5.86,.98);
     b(silver,s*49.5,h+3.56,i*10.3,1,5.86,1.07);
     if(j===0)for(let u=-1;u<=1;u++){
      b(glass,i*8.15+u*2.7,3.28,s*46.22,2.5,4.88,.38);
      b(glass,s*45.67,3.28,i*8.15+u*2.7,.38,4.88,2.5)
     }
    }
    if(j>0){
     b(steel,0,h+1.26,s*55.14,104,.84,.24);b(steel,s*52.22,h+1.26,0,.24,.84,109);
     for(let i=-51;i<=51;i+=.88){
      b(edge,i,h+1.31,s*55.31,.094,1.05,.089);
      b(edge,s*52.41,h+1.31,i,.1,1.05,.1)
     }
    }
   }
  }
  for(const s of [-1,1])for(let i=0;i<2;i++){
   const ramp=(t,y,z)=>[s*(47-t*94),y+6.2*(i+t),s*z];
   q(edge,ramp(0,.62,57),ramp(1,.62,57),ramp(1,1.71,57),ramp(0,1.71,57));
   q(steel,ramp(0,.62,57),ramp(1,.62,57),ramp(1,.62,49),ramp(0,.62,49));
   q(edge,ramp(0,1.32,57.1),ramp(1,1.32,57.1),ramp(1,1.46,57.1),ramp(0,1.46,57.1))
  }
  const apex=[0,25.5,0],corners=[[-55,32,-57],[55,21,-57],[55,32,57],[-55,21,57]];
  const mix=(a,b,t)=>a.map((v,i)=>v*(1-t)+b[i]*t);
  for(let i=0;i<4;i++){
   const a=corners[i],b=corners[(i+1)%4],mid=mix(a,b,.5),low=[mid[0],15.5,mid[2]];
   q(silver,a,b,low,low);
   const p=(u,t,y=0)=>{const r=mix(apex,mix(a,b,t),u);r[1]+=y;return r};
   q(steel,a,b,apex,apex);
   for(let k=0;k<30;k++)for(let j=0;j<9;j++){
    const u=j*.097+.102,v=u+.089,t=k/30,l=t+.0307;
    q(['#3a5063','#566c7c','#536480'][i%3],p(u,t,.1),p(u,l,.1),p(v,l,.1),p(v,t,.1))
   }
   for(let k=0;k<67;k++){
    const top=mix(a,b,k/67),bottom=mix(k<34?a:b,low,Math.min(1,k<34?k/33:(67-k)/33));
    const dx=top[0]*.004,dz=top[2]*.004;
    const line=(v,x)=>[v[0]+dx+x*(b[0]-a[0]),v[1],v[2]+dz+x*(b[2]-a[2])];
    q(edge,line(top,0),line(top,.003),line(bottom,.003),line(bottom,0))
   }
   q(edge,p(1,0,.28),p(1,1,.28),p(1,1,-.23),p(1,0,-.23))
  }
  for(let k=0;k<8;k++){
   b('#618659',50,7.66,-42+12*k,2.2,.79,6.1);b('#87a963',50,8.17,-42+12*k,2.36,.46,5.4)
  }
  b(steel,54,5.5,9,19,.58,33);
  for(let j=-2;j<=2;j++)b(edge,61,2.93,9+7.6*j,.29,5.18,.29);
  for(let z of [-32,35])for(let j=0;j<2;j++){
   const x=39+j*9;
   b('#e8eceb',x,2.17,z,2.7,2.92,11);b('#2c475b',x,2.7,z,2.77,1.23,10.6);b('#268a8b',x,1.31,z,2.77,.5,11.05)
  }
  plaza(b,-45,62,10,10);plaza(b,59,-51,5,8,Math.PI/2);finish()
 }
 // Retain the existing curved grid roof. Add a forecourt with branching columns.
 {
  const {box:b,quad:q,finish}=layer(11201,(x,z)=>[4431+.7795*x+.6264*z,483-.6264*x+.7795*z],[4431,483]);
  b('#c1c5c0',0,.18,58,301,.32,25);
  for(let x=-150;x<=150;x+=15){
   b(steel,x,4.12,60,.46,7.55,.46);
   for(let s of [-1,1])q(edge,[x-.32,4,60],[x+.32,4,60],[x+4*s+.39,7.73,60],[x+4*s-.39,7.73,60]);
   b(steel,x,8.01,57,.22,.16,13);
   if(x%60===0)for(let j=0;j<8;j++)b(edge,x,.362,66+j*.94,6,.04,.49)
  }
  for(let j=-4;j<=4;j++)if(j!==0)plaza(b,j*32,69,3,6);
  for(let i=-15;i<=15;i++){
   if(Math.abs(i)<3)continue;
   b(steel,i*8,3.28,67,.106,5.9,.106);b(i%2?'#137b82':'#bd603b',i*8+1.01,4.43,67,1.92,2.68,.086)
  }
  finish()
 }
 // Frame the park approach and wrap the eight existing masses in fine vertical ribs.
 {
  const {box:b,quad:q,finish}=layer(11301,(x,z)=>[x,z],[4731,500]);
  const halls=[[[[4714.517,533.955],[4712.592,538.81],[4716.148,555.005],[4738.428,553.328],[4740.265,539.378],[4735.337,533.352]],23],[[[4697.461,506.905],[4688.701,529.788],[4712.409,538.591],[4721.039,515.722]],27],[[[4771.368,504.13],[4777.287,522.056],[4779.478,532.189],[4804.126,526.346],[4798.143,498.783]],28],[[[4754.323,495.408],[4728.224,515.741],[4751.647,543.284],[4777.001,522.063]],35],[[[4736.707,484.929],[4754.198,494.992],[4767.201,478.728],[4748.606,467.001],[4742.722,473.469]],25],[[[4714.102,456.989],[4696.111,488.496],[4725.116,506.499],[4742.471,473.479]],30],[[[4665.648,460.745],[4675.729,481.145],[4690.158,485.339],[4690.231,485.026],[4683.968,481.037],[4704.148,469.179],[4715.664,453.993],[4713.274,445.73],[4705.033,447.639],[4701.018,447.841],[4695.285,446.003],[4687.928,447.919]],36.47],[[[4676.216,481.496],[4676.01,481.721],[4677.382,484.452],[4668.376,500.846],[4684.141,516.434],[4704.93,494.443],[4691.762,486.006]],23]];
  for(const [poly,h] of halls){
   const mean=poly.reduce(([u,v],[x,z])=>[u+x/poly.length,v+z/poly.length],[0,0]);
   const offset=([x,z],r)=>[mean[0]+(x-mean[0])*r,mean[1]+(z-mean[1])*r];
   for(let i=0;i<poly.length;i++){
    const a=offset(poly[i],1.012),d=offset(poly[(i+1)%poly.length],1.012);
    const len=Math.hypot(d[0]-a[0],d[1]-a[1]),n=Math.ceil(len/.83),start=6.15;
    const at=(t,y)=>[a[0]+t*(d[0]-a[0]),y,a[1]+t*(d[1]-a[1])];
    for(let j=0;j<n;j++)q('#d8dfe3',at(j/n,start),at((j+.13)/n,start),at((j+.13)/n,h-.45),at(j/n,h-.45));
    q('#c5cdd0',at(0,start),at(1,start),at(1,start+.245),at(0,start+.245))
   }
  }
  for(let j=0;j<6;j++){
   b('#d4d5cb',4720+j*.32,.16,555+j*4.1,12,.30,4.19,-.079)
  }
  plaza(b,4709,550,5,7.2,1.48);plaza(b,4734,559,4,7.1,1.48);
  for(let j=0;j<12;j++){b(edge,4693+j*5,.58,542-1.5*j,3.2,.49,.65,-.29)}
  finish()
 }

 // Path ribbons, lakeside boardwalks and planting. Keep the road grid visible.
 {
  const {box:b,quad:q,finish}=layer(11701,(x,z)=>[x,z],null);
  function strip(a,d,w,c,h){
   const f=Math.atan2(d[1]-a[1],d[0]-a[0]),x=Math.sin(f)*w/2,z=-Math.cos(f)*w/2;
   q(c,[a[0]-x,h,a[1]-z],[a[0]+x,h,a[1]+z],[d[0]+x,h,d[1]+z],[d[0]-x,h,d[1]-z])
  }
  let seed=913;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  promenades.forEach((path,k)=>{
   for(let i=1;i<path.length;i++){
    const a=path[i-1],d=path[i],u=d[0]-a[0],v=d[1]-a[1],L=Math.hypot(u,v);
    const timber=k===3||k===4,w=k?3.7:6.4,h=timber?1.5:.37;
    const p=(t,s)=>[a[0]+u*t-s*v/L,a[1]+v*t+s*u/L];
    let n=Math.ceil(L/7);
    for(let j=0;j<n;j++){
     const start=p(j/n-.0006,0),end=p((j+1)/n+.0006,0);
     strip(start,end,w,timber?'#b98558':k?'#e7dac3':'#dcbd96',h);
     if(timber)for(const s of [-1,1]){
      const [x,z]=p(j/n,s*w/2);
      b(dark,x,h+.48,z,.115,1.1,.115);
      strip([x,z],p((j+1)/n,s*w/2),.18,edge,h+1)
     }
     if(j%2||timber)continue;
     for(const s of [-1,1]){
      const [x,z]=p(j/n,s*(w+3+10*rnd()));
      if((z>711&&z<770)||(z>1324&&z<1390)||(z>1981&&z<2060)||Math.hypot(x-5319,z-1882)<40)continue;
      trees.push([x,z,5+rnd()*8])
     }
    }
    if(!timber&&i%3===1){
     const [x,z]=p(.51,w/2+1.1),r=Math.atan2(v,u);
     b('#9a613f',x,.79,z,4.2,.23,.8,r);b(edge,x,.47,z,3.6,.57,.66,r);
     b(steel,x+2.9,2.59,z,.15,5,.15);b(edge,x+2.9,5.12,z,.61,.22,.61)
    }
   }
  });
  // Abstract installations along the sensory walk. Locations are interpretive.
  for(const [i,[x,z]] of [[4700,647],[4760,828],[4659,934],[4887,1192],[4820,1307],[4869,1443],[4979,1517],[5062,1583],[5165,1714],[5356,1819],[5178,2093],[5230,2340]].entries()){
   const r=i%3===1?11:8;
   for(let j=0;j<24;j++){
    const a=j*Math.PI/12,px=x+r*Math.cos(a),pz=z+r*Math.sin(a);
    const u=x+r*Math.cos(a+.262),v=z+r*Math.sin(a+.262);
    q('#dedacb',[x,.48,z],[px,.48,pz],[u,.48,v],[x,.48,z]);
    if(j<3||j>20)continue;
    if(i%3===0)b(edge,px,2.35,pz,.26,4.76,.4,a);
    if(i%3===1)b(j%2?'#b6663e':'#db9546',px,1.15+.93*Math.sin(a*3),pz,.44,2+1.86*Math.sin(a*3),1.4,a);
    if(i%3===2)strip([px,pz],[u,v],2.8,edge,4.5);
    if(i%3===2&&j%3===0)b(steel,px,2.25,pz,.26,4.5,.26)
   }
  }
  finish()
 }
 // Existing visitor centre footprint with a white skin, brise-soleil and apron.
 {
  const {box:b,finish}=layer(12000,(x,z)=>[5319+x*.993-z*.119,1882+x*.119+z*.993],[5319,1882]);
  b(paving,0,.21,8,55,.42,68);
  b(edge,-1,6.85,0,36,7.63,55);b(glass,-1,2.42,1,36.33,4.14,53.4);
  b('#e9edee',-1,10.76,0,37,.32,56);
  b('#bfd0c8',-3,11.02,-3,29,.26,42);
  for(let i=-8;i<=7;i++){
   b(edge,i*2,2.72,27.92,.16,4.21,.17);
   if(i!==0&&i!==1)b(silver,i*2,7.24,27.63,.15,5.7,.17)
  }
  for(let j=-12;j<13;j++)b(edge,-19.26,2.65,j*2,.14,4.2,.17);
  b(edge,-1,4.99,30,33,.24,7.2);
  for(const x of [-16,-9,8,14])b(silver,x,2.64,33,.24,4.76,.24);
  for(let i=-6;i<6;i++)b(edge,i*2,4.45,28,.95,.54,.21);
  plaza(b,-24,-21,9,7,Math.PI/2);plaza(b,23,-22,8,7.8,Math.PI/2);finish()
 }
 // Generalised urban context, with a separate footprint per volume for the map.
 {
  const {box:b,finish}=layer(12100,(x,z)=>[x,z],null);
  for(const [x,z,w,d,h,a,t] of volumes){
   const face=['#bec9bf','#81a8b7','#788c9d','#849596','#caa487'][t];
   const frame=['#ece8dc','#d9ddd5','#c4c6c8','#d5c6b8','#ece2c7'][t];
   b(frame,x,3,z,w,6,d,a);b(face,x,h/2+2,z,w-3,h-4,d-3,a);
   b(frame,x,h,z,w-2,.82,d-2,a);
   b(steel,x,h+1.39,z,w*.38,1.96,d*.43,a);
   for(let j=9;j<h-1;j+=t===0?3.55:4.32)b(frame,x,j,z,w-2,.55,d-2,a);
   for(const s of [-1,1]){
    const u=w*.31*s;
    b(frame,x+Math.cos(a)*u,h/2,z+Math.sin(a)*u,1.18,h,d-1.85,a)
   }
  }
  finish()
 }
 buildWaterfront(parts,trees,layer)
}
