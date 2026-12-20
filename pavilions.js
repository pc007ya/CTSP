import {survey,at,roundRect,contour,PI,TAU,lerp,mix,edge,clamp} from './envelope.js?v=193';
const white='#f4f4ee',light='#e6e8e7',silver='#b3babe',cream='#f2e6d6',timber='#743b25',rust='#8e4c31',deep='#323a40',frame='#583729';
function lettering(label,w,x,y,z,h){
 for(let i=0;i<16;i++){
  const l=x-w*.5+w*i/16,r=l+w/16;
  label.q(white,[l,y-h*.5,z],[r,y-h*.5,z],[r,y+h*.5,z],[l,y+h*.5,z])
 }
}
export function taste(layer,T){
 const ctx=survey(125,layer,T),{body,glass,zh,rail}=ctx,{b,q,pipe,beam}=body;
 // The white stair in the distance belongs to a separate museum volume.
 // The pavilion sits astride the brow of a mound. One end runs down to a lower landing.
 const hill=(x,z)=>.08+clamp((x+6.5)/9.1)*clamp((Math.min(19,14.82+.0517*z)-x)/3.7)*clamp((19+x)/5)*clamp((18-Math.abs(z))/5)*2.8*Math.exp(-((x-6)**2/558+z*z/389));
 for(let j=-19;j<19;j++)for(let k=-18;k<18;k++){
  const P=(x,z)=>[x,hill(x,z),z];
  q('#87a056',P(j,k),P(j+1,k),P(j+1,k+1),P(j,k+1))
 }
 b('#9b6950',0,2.97,0,20.5,.27,10.37);
 b('#c7c1b5',0,7.85,0,20.87,.29,10.97);
 b(white,0,8.03,0,21.05,.12,11.12);
 for(let s of [-1,1]){
  for(let j=0;j<=9;j++){
   const x=-10+j*2.219;
   b(frame,x,4,s*5.15,.144,7.85,.157);
   b(timber,x,7.65,0,.105,.38,10.63)
  }
  for(let j=0;j<65;j++){
   const x=-10.06+j*.314;
   if(s===1&&x<-6.9||s===-1&&Math.abs(x)<1.42)continue;
   const foot=x<-6.71?.24:x<-2?.2+.18*(x+6.7):x<2.19?.5+.52*(x+2):2.86;
   b(j%4?timber:rust,x,(foot+7.8)/2,5.32*s,.101,7.8-foot,.192)
  }
  for(let j=0;j<35;j++){
   const z=-5.22+j*.314;
   if(s===-1&&Math.abs(z)<1.91)continue;
   const a=s===-1?.24:2.91;
   b(timber,10.21*s,(a+7.81)/2,z,.194,7.81-a,.102);
  }
  for(let y of [3.03,5.28,7.69]){
   b(frame,0,y,s*5.24,20.38,.138,.155);b(frame,s*10.12,y,0,.157,.142,10.41)
  }
 }
 // White piers, perimeter curb and landing under the timber screen.
 for(const x of [-10,-6.75,1.8,6.05,9.97]){
  b(white,x,1.55,5.07,.18,2.92,.22);
  b(white,x,1.55,-5.07,.18,2.92,.22)
 }
 b(white,5.92,2.89,5.28,8.52,.25,.34);
 b(white,10.06,2.89,0,.27,.25,10.88);
 b(frame,-8.52,3.08,5.27,3.42,.16,.17);
 for(let i=0;i<15;i++)b('#996246',-10.16+.236*i,.32,1.3,.224,.04,7.9);
 b('#bdb3a1',-8.5,.19,0,3.69,.22,11.41);
 for(let k=0;k<17;k++)b('#9e7c66',-6.6+k*.39,.3+k*.161,4.16,.41,.19,1.67);
 b(frame,-5.21,4.89,-1.12,.17,3.65,7.46);
 for(let j=0;j<4;j++){
  const x=-2.9+j*3.36;
  b('#c4a784',x,3.69,2.53,1.3,.081,1.15);
  pipe(deep,[x,3.06,2.53],[x,3.68,2.53],.08);
  for(let s of [-1,1]){
   b(cream,x+s*.86,3.55,2.56,.65,.18,.73);
   b(cream,x+s*1.14,3.83,2.56,.12,.54,.73)
  }
  for(let z of [-1.3,-3.73]){
   b('#d6b898',x,4,z,2.67,1.75,1.41);b(frame,x,4.85,z,2.72,.06,1.46)
  }
 }
 b('#eedcc2',-6.91,7.07,5.61,4.34,.71,.19);
 lettering(zh,4.13,-6.9,7.06,5.717,.61);
 for(let x of [-.79,.79]){
  pipe(silver,[x,8,0],[x,8.7,0],.147,10);pipe(silver,[x,8.7,0],[x*1.41,8.74,0],.17,10)
 }
 for(let x of [0,-.09])pipe(white,[x,8.1,-1],[x,9.92,-1],.075);
 // Loop at the taste garden, positioned relative to the pavilion, not a surveyed walk.
 for(let i=0;i<84;i++){
  const S=(j,d)=>{const a=j*TAU/84,x=1+(12.5+d)*Math.cos(a),z=20.15+(11.15+d)*Math.sin(a);return [x,hill(x,z)+.14,z]};
  q('#d6cebd',S(i,0),S(i,1.84),S(i+1,1.84),S(i+1,0));
  if(i%9===0&&Math.sin(i*TAU/84)>-.72){
   const [x,y,z]=S(i,2.66);pipe(white,[x,y,z],[x,y+3.46,z],.068);
   b(silver,x,y+3.53,z,.43,.14,.17)
  }
 }
 ctx.finish()
}
export function service(layer,T){
 const ctx=survey(120,layer,T),{body,glass,zh,en}=ctx,{b,q,pipe}=body;
 b('#c7c7bf',0,.13,8,55,.26,68);
 b('#d5dada',-5.3,5.69,-1,25.9,11.12,54);
 b('#d4d9da',12,4.65,-2,11.72,9.07,49);
 b(light,-5.37,11.26,-1,26.41,.25,54);
 b('#e4e6e4',13.04,9.24,-.75,10.62,.27,52);
 glass.b('#415964',12,2.27,23,11.4,4.48,.49);
 for(let k=0;k<9;k++)b(white,7.12+k*1.31,2.31,23.34,.104,4.3,.17);
 for(let k=0;k<162;k++){
  const x=-18.49+k*.163;
  b(white,x,5.76,26.37,.057,11.15,.56);
  if(k<108)b(white,8.14+k*.091,6.84,24.04,.039,4.61,.45);
  b(light,-18.47,5.74,25.84-k*.326,.32,11.09,.094)
 }
 for(let i=0;i<15;i++)b('#c1c8ca',-5.3,.54+i*.729,26.351,26.14,.049,.43);
 b(white,14.34,8.14,24.52,3.33,.55,.78);b(white,12.97,4.98,26.79,11.82,.23,8.35);
 for(let s of [-1,1])pipe(silver,[13+s*5.31,.21,30.18],[13+s*5.31,4.97,30.18],.105,9);
 for(let i=0;i<4;i++)b('#cdd1ce',-3,.25,27.47+i*2.34,41,.19,2.318);
 b('#909da2',-5.06,9.03,26.72,14.06,.94,.12);
 b('#84939c',-5.06,7.86,26.73,13.94,.54,.116);
 b('#9da8ac',-5.06,6.22,26.72,13.98,.95,.128);
 b(white,9.17,7.37,24.28,3.44,.4,1.4);
 b('#576469',9.17,7.03,24.21,3.26,.16,.69);
 b('#41aa8b',-11.41,5.96,26.76,1.38,.41,.19);
 b('#4096b1',-11.41,6.39,26.76,1.38,.39,.19);
 lettering(zh,13.93,-5.04,9.03,26.82,1.24);lettering(en,13.92,-5.04,7.86,26.83,.59);
 ctx.finish()
}

// Trace one-sided edges of the triangulated water and street layers, avoiding
// seams between adjacent triangles and preserving the paths in the source atlas.
export function banks(parts,layer){
 function boundaries(id,draw){
  const p=parts.find(e=>e.layer===id);if(!p)return;
  const {f,indices:v,n,scale}=p,edges=new Map();
  function P(i){return [p.v[i]/scale,p.v[i+2*n]/scale]}
  for(let i=0;i<f;i++){
   const a=P(v[3*i]),d=P(v[3*i+1]),e=P(v[3*i+2]);
   if(a[0]<4130||a[0]>5630||a[1]<0||a[1]>2340)continue;
   const dir=Math.sign((d[0]-a[0])*(e[1]-a[1])-(d[1]-a[1])*(e[0]-a[0]));
   for(const [u,w] of [[a,d],[d,e],[e,a]]){
    const key=[u.join(),w.join()].sort().join('|');
    if(edges.has(key))edges.delete(key);else edges.set(key,[u,w,dir])
   }
  }
  for(let [p,r,s] of edges.values()){
   const L=Math.hypot(r[0]-p[0],r[1]-p[1]);if(!s||L<.17)continue;
   const P=(t,y,d=0)=>[lerp(p[0],r[0],t)+s*(r[1]-p[1])*d/L,y,lerp(p[1],r[1],t)-s*(r[0]-p[0])*d/L];
   draw(P,L,p,r)
  }
 }
 const {box:b,quad:q,finish}=layer(11704,(x,z)=>[x,z],null);
 boundaries(1201,(P,L,[x,z])=>{
  if(Math.hypot(x-4745,z-1088)>200&&Math.hypot(x-4347,z-217)>77)return;
  const n=Math.ceil(L/4);
  for(let j=0;j<n;j++){
   const t=j/n,u=(j+1)/n;
   const ramp=(c,y,w,h,d)=>q(c,P(t,y,w),P(u,y,w),P(u,h,d),P(t,h,d));
   ramp('#63868b',.099,-.72,.12,-.18);ramp('#887c68',.12,-.18,.41,.43);
   ramp('#809557',.41,.43,.83,2.03);ramp('#8aa85f',.83,2.03,.14,4.31);
   const [a,,c]=P(t,.31,.11);
   for(let k=0;k<4;k++){
    const v=t+(u-t)*k/4,[x,,z]=P(v,.21,.041);
    b(k%2?'#948b79':'#807970',x,.32,z,.68,.323,.55,j+k*.7);
    q('#657b42',P(v,.36,.42),P(v+.015,.36,.47),P(v+.015,1.08+.41*Math.sin(j+k),.64),P(v,.64,.53))
   }
  }
 });
 // Only designed approaches receive a cross-section. No inferred lane counts.
 boundaries(1203,(P,L,[x,z],r)=>{
  if(L<4.1||L>130||![[5370,2268,77],[4442,65,118],[4431,483,203],[4731,500,101],[5124,833,94],[4848,787,84]].some(([a,d,w])=>Math.hypot(x-a,z-d)<w))return;
  const n=Math.ceil(L/4);
  for(let j=0;j<n;j++){
   const t=j/n,u=(j+1)/n,strip=(c,h,a,b)=>q(c,P(t,h,a),P(u,h,a),P(u,h,b),P(t,h,b));
   strip('#eeeeeb',.319,-.51,-.39);strip('#656865',.315,-.25,-.03);
   strip('#b7b8b4',.483,-.02,.21);strip('#c2c0b8',.472,.22,2.82);
   q('#999a95',P(t,.32),P(u,.32),P(u,.487),P(t,.487));
   strip('#b6a58e',.483,1.03,1.34);
   if(j%3===0)for(let k=0;k<6;k++)q('#454c51',P(t+.017*k,.347,-.24),P(t+.017*k,.347,-.04),P(t+.017*k+.008,.347,-.04),P(t+.017*k+.008,.347,-.24))
  }
 });
 finish()
}

// Ke-Nan. Retain the graded roadway. Only the old pylon and fan are replaced.
// Four hollow-looking box legs, crossheads and paired stays from the published
// bridge study. Heights follow the 72 m tower, other dimensions are estimates.
export function harp(layer,T){
 const ctx=survey(115,layer,T),{b,q,pipe}=ctx.body;
 const off='#dfdfda',edge='#faf9f4',sky='#e4e9ed',foot='#c2c2c0',shield='#465765';
 function zAt(y){
  const t=(y-1.1)/72;
  return 17.05-.7*t-4.15*t*t-12.2*Math.pow(t,6.3)
 }
 function xAt(y){return 4.71-.0434*Math.max(0,y-7)}
 for(const side of [-1,1]){
  b(foot,0,3.52,17.06*side,19.64,7.06,7.12);
  for(let j=-4;j<=4;j++)b('#abadad',j*1.88,3.6,20.63*side,.041,6.81,.035);
  for(const sign of [-1,1]){
   const P=(y,i,j)=>[sign*(xAt(y)+i*1.397),y,side*(zAt(y)+j*(1.86+.66*(y/73)**4))];
   for(let k=0;k<61;k++){
    const u=6.99+66.11*k/61,v=6.99+66.11*(k+1)/61;
    for(let t of [-1,1]){
     q(t>0?edge:off,P(u,t,-1),P(u,t,1),P(v,t,1),P(v,t,-1));
     q(t>0?sky:edge,P(v,-1,t),P(v,1,t),P(u,1,t),P(u,-1,t))
    }
   }
   for(let i=0;i<13;i++){
    const y=28.12+3.247*i,x=sign*(xAt(y)+1.34),z=side*zAt(y);
    const reach=sign*(29.7+i*9.64);
    for(let n of [-1,1]){
     const a=[x,y+.47*n,z],d=[reach+n*sign*1.31,11.52,side*14.19];
     pipe(sky,a,d,.068,6);
     const section=f=>a.map((k,i)=>k+(d[i]-k)*f);
     pipe('#cdd2d2',a,section(2.14/Math.abs(x-reach)),.271,8,.172);
     pipe('#969fa0',d,section(1-2.48/Math.abs(x-reach)),.159,7);
    }
    b(off,reach,11.05,side*14.18,4.13,.93,1.31);
   }
  }
  for(let j=0;j<5;j++){
   const y=16.37+8.81*j;
   b(off,0,y,side*zAt(y),2*xAt(y),1.83,3.62);
   for(const t of [-1,1])for(const r of [-1,1]){
    const a=t*(xAt(y)-1.18);
    q(sky,[a,y-.84,side*zAt(y)+r*1.78],[a,y-2.37,side*zAt(y-1.58)+r*1.78],[a-t*1.17,y-.84,side*zAt(y)+r*1.78],[a,y-.84,side*zAt(y)+r*1.78])
   }
  }
  for(let j=0;j<23;j++){
   const y=52.18+j*.823;
   b(off,0,y,side*zAt(y),xAt(y)*2,.838,3.43)
  }
  // Parapet toe, rail and spaced deck posts below the stays.
  for(let j=-56;j<56;j++){
   const x=j*2.71,z=side*12.63;
   b('#b6b8b6',x,10.86,z,2.72,.64,.47);
   b('#737e86',x,11.52,z,.095,1.24,.114);
   for(let h of [11.27,11.72,12.09])b('#aab3b6',x,h,z,2.72,.071,.083)
  }
  // A vertical edge screen runs along the outside of the deck.
  for(let j=-56;j<56;j++){
   const x=j*2.71,t=side*13.65;
   b(shield,x,11.39,t,2.7,1.81,.115);
   b('#76858f',x,11.39,t+.083*side,.081,1.97,.11);
   b('#e2e1de',x,10.28,t,2.71,.41,.21)
  }
 }
 b(off,0,68.69,0,6.9,2.31,8.13);
 for(let j=0;j<9;j++)b(sky,0,69.81+j*.36,0,6.9-j*.39,.364,8.14-j*.87);
 pipe('#929495',[0,73.04,0],[0,75.54,0],.081);
 ctx.finish()
}
