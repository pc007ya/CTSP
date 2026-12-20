import {docks,first,one,twins,taste,play,lake,north,cycle,stationBase,loop,cards} from './waterfront.js?v=193';
export function buildWaterfront(parts,trees,layer){
 // Replace only the two old placeholder batches, retaining the other four.
 for(let i=parts.length-1;i>=0;i--)if([11100,11105].includes(parts[i].layer))parts.splice(i,1);
 const tau=2*Math.PI,white='#f4f5ef',ivory='#eee9de',steel='#8998a1',dark='#253446',glass='#486176',leaf='#669655',wood='#9c6246',gold='#eba531',blue='#1755ac';
 const unit=(x,z)=>[x,z];
 function model(id,a=0){
  const {x,z}=cards[id-first],cs=Math.cos(a),sn=Math.sin(a);
  const point=(u,v)=>[x+cs*u-sn*v,z+sn*u+cs*v];
  const {quad:q,box:b,finish}=layer(id*100,point,[x,z]);
  // Flat-sided pipes are used for the climbing net, handrails and bicycles.
  function bar(c,p,r,w=.04,n=4){
   const diff=r.map((v,i)=>v-p[i]),L=Math.hypot(...diff);
   if(L<1e-5)return;
   const [x,y,z]=diff.map(v=>v/L),d=Math.hypot(x,z),u=d>.0001?[z/d,0,-x/d]:[1,0,0];
   const v=[y*u[2],z*u[0]-x*u[2],-y*u[0]];
   const at=(p,j)=>p.map((t,k)=>t+w*(u[k]*Math.cos(tau*j/n)+v[k]*Math.sin(tau*j/n)));
   for(let j=0;j<n;j++)q(c,at(p,j),at(r,j),at(r,j+1),at(p,j+1))
  }
  const ring=(x,y,z,r,j,n)=>[x+r*Math.cos(j*tau/n),y,z+r*Math.sin(j*tau/n)];
  function drum(c,x,y,z,r,h,r2=r,n=24){
   for(let j=0;j<n;j++){
    const a=ring(x,y+h,z,r2,j,n),v=ring(x,y+h,z,r2,j+1,n);
    q(c,ring(x,y,z,r,j,n),a,v,ring(x,y,z,r,j+1,n));
    q(c,a,v,[x,y+h,z],[x,y+h,z])
   }
  }
  return {q,b,bar,drum,ring,finish,point}
 }
 // Flying Melody. Open centre, bearing ring and radiating yellow fins,
 // as seen in the public footbridge and flume photographs.
 {
  const {b,q,bar,drum,ring,finish}=model(play);
  drum('#e1cfae',-7,.24,0,16.3,.11,16.35,48);drum('#e4e0d8',-7,.35,0,11.32,.05,11.41,48);
  const n=120,shadow='#4f525e',sand='#e5b55f';
  const R=(r,h,t)=>[-7+r*Math.cos(t),h,r*Math.sin(t)];
  const deck=a=>3.13+.13*Math.sin(a*2.0)+.08*Math.cos(a);
  for(let i=0;i<n;i++){
   const a=tau*i/n,c=tau*(i+1)/n,h=deck(a),k=deck(c);
   if(i%10===0){
    bar(shadow,R(5.43,.37,a),R(7.26,h,a+.136),.094,7);bar(shadow,R(5.43,.37,a),R(4.07,h,a-.178),.082,7);
    bar(shadow,R(5.43,.37,a),R(7.26,h,a-.156),.072,6)
   }
   q(i%2?'#9e9487':'#8e887d',R(7.57,h,a),R(7.57,k,c),R(4.1,k,c),R(4.1,h,a));
   for(let r of [4.02,7.59]){
    bar(shadow,R(r,h,a),R(r,k,c),.093);
    bar(steel,R(r,h+.985,a),R(r,k+.985,c),.059);
    bar(steel,R(r,h,a),R(r,h+.985,a),.024);
    if(i%2===0)bar(steel,R(r,h,a),R(r,k+.985,c),.014)
   }
   for(let j=1;j<=3;j++)bar(steel,R(7.71,h+j*.283,a),R(7.71,k+j*.283,c),.022);
   if(i>26&&i<34||i>62&&i<71)continue;
   const skin=i%4?sand:'#d7a448';
   b(skin,...R(7.81,h+.478,a),.139,1.03,.173,a);
   bar(skin,R(7.82,h+.992,a),R(3.16,h+2.69+.21*Math.cos(a*2),a),.108);
   if(i%2===0)bar('#39445d',R(4.05,h,a),R(3.81,.51,a+.29),.023)
  }
  // Climbing web under the platform, access grid, and projecting tubes.
  for(let j=0;j<8;j++)for(let i=0;i<24;i++){
   const r=j*.468+.29,a=i*tau/24,c=(i+1)*tau/24;
   const h=1.91-.81*Math.cos(a)*r/4+.084*j;
   bar(['#2c385a','#515377','#363443'][j%3],R(r,h,a),R(r,h,c),.024);
   if(i%2===0)bar('#35425e',R(.26,1.92,a),R(4.24,deck(a),a),.024)
  }
  for(let s of [-1,1]){
   const x=s===1?-2.67:-11.31;
   for(let j=0;j<2;j++)for(let t of [-1,1])bar(steel,[x+t*.91,3.1,-3.27+j*2.37],[x+t*.91,6.78,-3.27+j*2.37],.088);
   b('#9da9ad',x,6.87,-2.05,2.1,.105,2.56);
   b('#b2bac1',x,5.01,-2.05,2.14,.19,2.61);
   for(let k=-4;k<=4;k++)bar(white,[x+k*.25,3.16,-3.27],[x+k*.25,6.8,-3.27],.025)
  }
  function slide(fn){
   for(let i=0;i<38;i++){
    const a=fn(i/38),d=fn((i+1)/38);
    bar(i%4?'#c6cdd3':'#a0a8b3',a,d,.593,14);
    if(i%8===1)bar(steel,[d[0],.38,d[2]],d,.089)
   }
   bar(shadow,fn(.999),fn(1.009),.508,14)
  }
  slide(t=>[-11.31-5.96*Math.sin(t*2.23),5.87-4.77*(.5-.5*Math.cos(t*Math.PI)), -1.56+11.52*t+1.28*Math.sin(t*6)]);
  slide(t=>[-2.67+4.38*Math.sin(t*2.49),5.75-4.66*(.5-.5*Math.cos(t*Math.PI)), -1+12.9*t]);
  for(let j=0;j<16;j++)b('#a99a87',-7,.54+j*.178,13-j*.391,2.36,.202,.412);
  for(let i=0;i<18;i++){
   const x=-8.11+.131*i;
   bar(steel,[x,.56,13],[x,3.91,7.12],.026);bar(white,[x,3.91,7.12],[x,4.98,6.8],.021)
  }
  for(let s of [-1,1]){
   const x=11+s*1.86;
   b('#ba9977',x,.29,0,2.89,.28,34);
   for(let j=0;j<16;j++){
    const pos=t=>[x,4.54-.64*t-.42*Math.sin(Math.PI*t),-16+32*t];
    bar(dark,pos(j/16),pos((j+1)/16),.032);
    if(j===5){bar(dark,pos(5/16),[x,1.18,-6],.043);drum('#cf6033',x,1.12,-6,.31,.124)}
   }
   for(let end of [-1,1])for(let sign of [-1,1])bar('#3e816b',[x+1.62*sign,.3,end*16],[x,end<0?4.66:4.04,end*16],.11,6)
  }
  finish()
 }
 // Short timber decks at the two water bodies in the source map.
 for(const [id,x,z,a] of [[north,4348,220,.15],[lake,4716,1043,.59]]){
  const point=(u,v)=>[x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a)];
  const {box:b,finish}=layer(id*100,point,null);
  // At the old centre the model overhung the dry bank. Use a nearby
  // position wholly inside the atlas water polygon. This is not a surveyed location.
  if(id===lake){
   const dark='#34454b',bench='#5a6263',rail='#33484e';
   for(let j=0;j<=133;j++){
    const z=-4+j*.2;
    b(j%3?'#948473':'#a89b89',0,1.378,z,j<=40?9.64:2.5,.242,.192)
   }
   const fence=(x,z,X,Z)=>{
    const len=Math.hypot(X-x,Z-z),a=Math.atan2(Z-z,X-x),n=Math.ceil(len/.139);
    for(let h of [1.57,2.57])b(rail,(x+X)/2,h,(z+Z)/2,len+.045,.055,.05,a);
    for(let i=0;i<=n;i++){
     const d=i%9?.025:.049;
     b(rail,x+(X-x)*i/n,2.03,z+(Z-z)*i/n,d,1.1,d)
    }
   };
   fence(-4.77,-3.965,4.77,-3.965);
   for(let s of [-1,1]){
    fence(s*4.77,-3.96,s*4.77,4);
    fence(s*4.77,4,s*1.21,4);
    fence(s*1.21,4,s*1.21,20.69);
    for(let j=0;j<6;j++)b('#484a49',s*1.07,.63,4+j*3.34,.21,1.47,.21);
    for(let z of [-3.42,3.53])b(dark,s*4.23,.67,z,.31,1.45,.31)
   }
   for(let j=0;j<3;j++){
    const x=4.14-j*.76,z=y=>y+.76*j,h=2.13-j*.195;
    b(bench,x,h-.265,.09+z(0)/2,.731,.41,6.57-z(0));
    b('#849091',x,h,.09+z(0)/2,.726,.13,6.57-z(0));
    b(bench,1.38,h-.265,z(-3.47),5.86-j*.76,.41,.723);
    b('#849091',1.38,h,z(-3.47),5.86-j*.76,.115,.72)
   }
   b(dark,-.64,1.87,.37,1.53,.71,2.41);
   for(const s of [-1,1]){
    b(rail,-.64+s*.77,2.39,.37,.058,.314,2.46);
    b(rail,-.64,2.39,.37+s*1.23,1.63,.314,.058)
   }
   finish();continue
  }
  const dy=0;
  for(let i=0;i<73;i++)b(i%3===1?'#be8c58':'#ad7a4d',0,.88+dy,-4+i*.3,i>26?3.5:9.8,.34,.291);
  for(let s of [-1,1]){
   for(let j=0;j<=8;j++)b(dark,1.68*s,1.61+dy,4+j*1.68,.08,1.23,.08);
   {
    b('#45494c',s*4.81,1.63+dy,.02,.144,1.24,8.2);
    b('#52595e',s*3.28,1.61+dy,4.01,3.23,1.22,.11);
    b('#585b5c',s*2.41,1.62+dy,-3.94,4.82,1.21,.135)
   }
   for(let j=0;j<5;j++)b('#484c4e',s*1.7,1.33+dy+.18*j,10.74,.06,.045,13.61);
   b(white,s*1.68,2.17+dy,10.74,.095,.072,13.7);
   b(dark,s*3.57,1.34+dy,.35,.63,.66,3.34);
   b(wood,s*3.57,1.73+dy,.35,.71,.146,3.36)
  }
  for(let u of [-4.21,4.21])for(let v of [-3.4,3.3])b('#79583e',u,.39,v,.35,1.02+dy*2,.35);
  for(let v=4;v<=17;v+=4)for(let u of [-1.49,1.49])b('#79583e',u,.39,v,.23,1.02+dy*2,.23);
  for(let i=0;i<80;i++){
   const x=Math.sin(i*2.71)*(7+i%18),z=Math.cos(i*.77)*(8+i%10);
   if(Math.abs(x)<6)continue;
   b(i%2?'#7eab4a':'#a2b761',x,.59,z,.092,.71+(i%7)*.076,.091)
  }
  finish()
 }
 // Subdivide strips so they follow the elevations of both flat and relief modes.
 {
  const {quad:q,finish}=layer(cycle*100,unit,null);
  // Join both edges at a shared corner, including the closing seam.
  const edge=loop.slice(1).map(([u,v],i)=>{
   const a=Math.atan2(v-loop[i][1],u-loop[i][0]);return [-Math.sin(a),Math.cos(a)]
  });
  const joints=edge.map(([u,v],i)=>{
   const [a,b]=edge[(i+edge.length-1)%edge.length],d=1+a*u+b*v;
   return [(u+a)/d,(v+b)/d]
  });
  joints.push(joints[0]);
  for(let i=1;i<loop.length;i++){
   const [x,z]=loop[i-1],u=loop[i][0]-x,v=loop[i][1]-z,L=Math.hypot(u,v),n=Math.ceil(L/4);
   const p=(t,s,y)=>{
    const [a,b]=joints[i-1],[c,d]=joints[i];
    return [x+u*t+(a+(c-a)*t)*s,y,z+v*t+(b+(d-b)*t)*s]
   };
   for(let j=0;j<n;j++){
    const strip=(c,s,d,h)=>q(c,p(j/n,s,h),p(j/n,d,h),p((j+1)/n,d,h),p((j+1)/n,s,h));
    // Pale aggregate, expansion joints, and the two continuous white edges
    // visible in the City 2022 release. Side path varies with available width.
    strip(j%6===1?'#c3baa7':'#c8bfae',-1.89,1.89,.53);
    for(let sign of [-1,1])strip(white,1.766*sign,1.86*sign,.55);
    q('#8d8a7e',p(j/n,-1.765,.549),p(j/n,1.765,.549),p((j+.01)/n,1.765,.549),p((j+.01)/n,-1.765,.549));
    strip('#ded8c8',1.9,2.11,.53);
    const side=i<3||i>=10&&i<=16||i>=43;
    if(side){
     strip('#c2bba8',2.12,3.94,.524);
     if(i<3||i>=43){
      const tt=(j+.33)/n;
      for(let m=0;m<20;m++){
       const disk=a=>p(tt+.56/L*Math.sin(a),3.06+.56*Math.cos(a),.542);
       q('#889b52',p(tt,3.06,.542),disk(m*tau/20),disk((m+1)*tau/20),p(tt,3.06,.542));
      }
      const s=(j+.89)/n;
      q('#8b9656',p(s,2.13,.541),p(s-.88/L,3.94,.541),p(s-.74/L,3.94,.541),p(s+.14/L,2.13,.541))
     }
    }
   }
  }
  finish()
 }
 // Docks use the same simplified bicycle in every station. The number of
 // display bicycles does not correspond to availability or station capacity.
 docks.forEach((row,i)=>{
  const {b,q,bar,finish}=model(stationBase+i,row[8]);
  b('#c9c8bc',0,.15,0,10.8,.27,3.61);
  b(steel,-4.69,1.59,-.22,.13,2.65,.13);b(gold,-4.69,2.53,-.22,1.31,.91,.17);
  for(const s of [-1,1])bar(white,[-4.69,2.34,-.12],[-4.69+s*.27,2.78,-.12],.051);
  for(let k=0;k<9;k++){
   const x=k-3.69;
   b(steel,x,.75,-.8,.142,1,.18);b(gold,x,1.27,-.8,.18,.22,.24);
   if(k!==1&&k!==5&&k!==8){
    const tire=(z,j)=>[x,.609+.322*Math.sin(j*tau/16),z+.322*Math.cos(j*tau/16)];
    for(let z of [-.42,.66])for(let j=0;j<16;j++){
     const a=tire(z,j),v=tire(z,j+1);
     q(dark,a,v,[v[0],.609+(v[1]-.609)*.864,z+(v[2]-z)*.864],[a[0],.609+(a[1]-.609)*.864,z+(a[2]-z)*.864]);
     if(j%4===0)bar(steel,[x,.609,z],a,.008)
    }
    const l=(a,c,col=gold,w=.033)=>bar(col,[x,...a],[x,...c],w);
    l([.61,-.42],[1.27,-.23]);l([1.14,-.27],[.58,.23]);l([.58,.23],[.61,.66]);l([.61,.66],[.99,.4]);l([.58,.23],[1.19,.45],white);
    l([1.24,-.22],[1.46,-.31],steel,.027);
    bar(dark,[x-.291,1.47,-.31],[x+.291,1.47,-.31],.031);
    for(let s of [-1,1]){
     const y=.751+s*.131,z=.199-s*.096;
     bar(steel,[x,.751,.199],[x+s*.089,y,z],.025);b(dark,x+s*.121,y,z,.108,.036,.061);
     for(let k=0;k<4;k++)b('#b5bfc3',x+s*.199,1.14+k*.062,-.566,.021,.024,.29)
    }
    b(dark,x,1.19,.45,.186,.066,.22);
    b(steel,x,1.32,-.24,.48,.05,.086);b('#536060',x,1.17,-.566,.4,.25,.305);b('#f7b933',x,1.25,-.71,.39,.078,.051)
   }
  }
  finish()
 });
 // Prevent tree crowns intersecting a pavilion or a bicycle user.
 const cleared=p=>cards.some(({x,z},i)=>Math.hypot(x-p[0],z-p[1])<([9,0,0,15,22,0,0,0][i]??6));
 for(let i=trees.length-1;i>=0;i--){
  const p=trees[i];if(p[0]<3700||p[0]>5980||p[1]<-30||p[1]>2480)continue;
  if(cleared(p)||Math.hypot(4734-p[0],1063-p[1])<19||Math.hypot(4348-p[0],220-p[1])<12||loop.some(([x,z],j)=>{
   if(j===0)return false;
   const a=loop[j-1],u=a[0]-x,v=a[1]-z,t=Math.max(0,Math.min(1,((p[0]-x)*u+(p[1]-z)*v)/(u*u+v*v)));
   return Math.hypot(p[0]-x-u*t,p[1]-z-v*t)<3.8
  }))trees.splice(i,1)
 }
}