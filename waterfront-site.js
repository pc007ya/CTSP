import {docks,first,one,twins,taste,play,lake,north,cycle,stationBase,loop,cards} from './waterfront.js?v=191';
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
 // Rounded four-sided terraces. The single tower undulates on all sides.
 // Each of the two others uses a paired chevron and a bifurcated metal crown.
 for(const id of [one,twins]){
  const pair=id===twins;
  const {q,b,finish,point}=model(id,pair?-1.929:.18);
  const width=pair?66:31;
  b('#c7c8bd',0,.12,0,width+6,.34,34);
  b(glass,0,4.43,0,width-3,8.85,24);
  b(dark,0,4.45,0,width-2,.26,24.5);
  for(let k=-1;k<=1;k++)b(white,0,8.91+k*.22,0,width+.42,.22,26);
  for(const s of [-1,1]){
   for(let j=-width/2+1.7;j<=width/2;j+=3.95){
    b(j%2?ivory:white,j,4.54,s*12.4,.63,8.75,.62);
    b(steel,j+1.89,4.54,s*12.09,.11,8.75,.15)
   }
   for(let z=-11;z<=11;z+=4)b(white,s*(width/2-.99),4.57,z,.77,8.7,.84);
   b(white,0,5.78,13.55*s,11.23,.83,4.21);
   for(let x of [-5,5])b(white,x,3.13,s*15,.71,5.66,.69);
   b('#be9862',0,5.24,15.5*s,9.2,.16,.21)
  }
  for(let i=-width/2+1;i<width/2;i+=1.86){
   for(let s of [-1,1])b(leaf,i,9.64,s*12,1.88,.92,1.21);
   if(Math.abs(i)>6&&Math.floor(i)%3===0)for(const s of [-1,1])trees.push([...point(i,s*15.8),5.5+Math.sin(i)])
  }
  for(const dx of pair?[-17.47,17.47]:[0]){
   const N=pair?56:64,level=pair?3.45:3.47,count=pair?27:29;
   const footprint=Array.from({length:N},(_,j)=>{
    const a=tau*j/N,u=Math.cos(a),v=Math.sin(a),p=pair?5:4.35;
    const t=(Math.abs(u)**p+Math.abs(v)**p)**(-1/p);
    const k=Math.abs(u*t),m=Math.abs(v*t);
    const cut=r=>pair?Math.max(0,1-r/.74)*.218:.205*Math.exp(-((r/.33)**2));
    return [(pair?12.29:13.43)*u*t*(1-cut(m)),(pair?12.54:13.04)*v*t*(1-cut(k))]
   });
   const at=(j,y,r=1)=>[dx+footprint[j%N][0]*r,y,footprint[j%N][1]*r];
   const band=(j,y,t,r,v,c)=>q(c,at(j,y,r),at(j+1,y,r),at(j+1,t,v),at(j,t,v));
   for(let j=0;j<N;j++){
    for(let i=0;i<count;i++){
     const y=9.15+i*level;
     band(j,y,y+level,.891,.891,j%3===1?'#435b6c':'#344551');
     band(j,y,y,.89,1.01,ivory);band(j,y,y+.49,1.01,1.01,white);
     band(j,y+.49,y+1.36,1,1,j%4?'#758b9c':'#627f8f');
     band(j,y+1.36,y+1.44,1.003,1.003,'#dbe1e0');
     band(j,y+level-.13,y+level,1.01,.89,steel);
     if(j%5===0){const p=at(j,y+level*.55,.899);b('#b4baba',...p,.15,level*.9,.14)}
     if(j%7===3&&(i+j)%3!==1){
      const p=at(j,y+1.34,.97);b(leaf,...p,.81,.59,.77)
     }
    }
    const h=9.15+level*count;
    const roof=j=>h+2.6+Math.pow(Math.sin(j*tau*2/N),2)*(pair?4.6:5.2)+.87*Math.cos(j*tau/N);
    const p=at(j,roof(j)),v=at(j+1,roof(j+1));
    q(j%2?'#d9dddb':'#c1c9cb',at(j,h),at(j+1,h),v,p);
    q(white,p,v,at(j+1,roof(j+1)+.26),at(j,roof(j)+.26));
    q('#b9c3c5',p,v,[dx,h+1,0],[dx,h+1,0])
   }
  }
  finish()
 }
 // A glazed two-storey retail frontage on the Henan Road sidewalk.
 {
  const {b,q,bar,finish}=model(first,Math.PI-.31);
  b('#c7c7c0',0,.16,1.42,16,.28,6.2);
  b(glass,0,4.17,-.8,14,8.14,3);
  b(blue,0,3.91,1.04,14.12,1.55,.64);
  for(let j=-5;j<=5;j++){
   b(steel,j*1.36,6.5,.81,.083,3.59,.15);
   if(Math.abs(j)>0)b(steel,j*1.36,1.71,.81,.092,3.09,.14)
  }
  b(dark,0,1.72,.812,2.55,2.9,.039);
  b(steel,0,8.24,.82,14,.32,.36);
  // Low window displays help identify the open entrance from across the road.
  for(const s of [-1,1]){
   b('#2e4859',s*4.08,1.69,.786,5.25,2.78,.1);
   b('#b4c2c2',s*4.08,.55,.98,5.19,.35,.6);
   b(white,s*4.08,2.98,.93,5.17,.082,.14);
   b('#6b9baf',s*1.14,1.72,.97,.072,2.78,.12);
   b(white,s*1.22,1.47,1.09,.042,.76,.064);
   for(const x of [s*2.69,s*5.44]){
    const pts=[[x-.62,1.13,1],[x-.14,1.83,1],[x-.05,1.1,1],[x+.44,1.65,1],[x+.62,1.13,1]];
    for(const k of [0,4]){
     const wheel=(i,r)=>[pts[k][0]+Math.cos(i*tau/22)*r,1.13+Math.sin(i*tau/22)*r,1];
     for(let i=0;i<22;i++){
      q('#141d27',wheel(i,.397),wheel(i+1,.397),wheel(i+1,.351),wheel(i,.351));
      if(!(i%4))bar(steel,pts[k],wheel(i,.359),.009)
     }
    }
    for(const [a,c] of [[0,1],[1,2],[2,0],[1,3],[2,3],[3,4]])bar(x<0?gold:'#7ac4ff',pts[a],pts[c],.035);
    b(dark,x-.14,1.87,1,.32,.083,.17);
    b(white,x+.46,1.78,1,.25,.056,.29)
   }
   for(let j=0;j<2;j++){
    const x=s*(2.39+2.93*j);
    b('#92adbb',x,6.62,.78,2.49,.068,.117);
    b('#bbd1d7',x,7.93,.79,2.47,.055,.113)
   }
  }
  b(blue,0,3.19,1.27,3.48,.119,1.2);b(white,0,3.1,1.65,3.2,.067,.095);
  const glyphs=['11111/10000/10111/10001/11111','111/010/010/010/111','01110/10001/11111/10001/10001','10001/11001/10101/10011/10001','11111/00100/00100/00100/00100'];
  let x=-2.5;
  for(const glyph of glyphs){
   const rows=glyph.split('/');
   rows.forEach((line,j)=>[...line].forEach((v,k)=>{if(v==='1')b(white,x+k*.18-.048*j,4.26-.175*j,1.38,.186,.184,.035)}));
   x+=(rows[0].length+1)*.18
  }
  finish()
 }
 // Taste pavilion: timber fins, pale canopy and an outdoor stair.
 {
  const {b,finish}=model(taste);
  b(wood,0,.32,0,20,.57,13.7);b(white,0,6.16,0,20.51,.26,14);
  b('#563f31',0,2.84,-3,19.78,5.18,6.52);
  for(let x=-9.8;x<10;x+=.38)if(Math.abs(x)>1.56)b(wood,x,3.24,6.8,.108,5.68,.42);
  for(let s of [-1,1]){
   for(let z=-6.6;z<7;z+=.38)b(wood,9.94*s,3.24,z,.26,5.68,.12);
   for(let j=0;j<3;j++)b(wood,0,1.67+j*1.79,6.66,20,.12,.19);
   for(let i=0;i<3;i++){b('#c1a780',s*(4.5+1.68*i),1.21,4.74,1.29,1.21,.73)}
  }
  b(white,-13.63,3.21,-1.05,6.74,6.1,11.78);
  for(let j=0;j<21;j++)b('#7ababc',-16.17+j*.276,.61+.23*j,5.73,.32,.25,1.76);
  b('#e6dbc4',0,4.58,7.08,4.8,.96,.21);
  for(let i=-4;i<=4;i++)b(wood,i*.386,4.53,7.21,.16,.35,.069);
  for(let j=0;j<4;j++){
   b('#d5c6b4',0,.3,8.07+j*2.3,2.95,.17,2.43);
   for(const s of [-1,1]){
    b(wood,s*6,.84,10.42+j*1.67,1.25,.09,.88);
    b(steel,s*6,.51,10.42+j*1.67,.085,.68,.085)
   }
  }
  finish()
 }
 // Children's flying saucer, welded tubular flumes, rope bridge, twin cable ride.
 {
  const {b,q,bar,drum,ring,finish}=model(play);
  drum('#debd8b',-7,.24,0,16.7,.11,16.8,48);drum('#9dbeb9',-7,.35,0,11.1,.05,11.2,48);
  const n=72;
  for(let i=0;i<n;i++){
   const a=tau*i/n;
   const R=(r,h,j=i)=>ring(-7,h,0,r,j,n);
   const h=4.25+.61*Math.sin(2*a);
   if(i%8===0){bar(steel,R(2,.34),R(6.96,h),.139,6);bar(steel,R(2,.34),R(6.96,h,i+9),.14,6)}
   const k=4.25+.61*Math.sin(2*tau*(i+1)/n);
   q(steel,R(7,h),R(7,k,i+1),R(4,k,i+1),R(4,h));
   bar(white,R(7,h),R(7,k,i+1),.088);
   bar(gold,R(7,h+.09),R(6.66,h+1.54),.089);
   bar(gold,R(6.66,h+1.54),R(6.66,k+1.54,i+1),.062);
   if(i%2===0)bar('#39596f',R(4,.4),R(4,h,i+3),.022);
  }
  drum(steel,-7,6.68,0,2.69,.28);drum('#40899d',-7,7,0,2.36,1.4,2.21);drum(white,-7,8.4,0,2.63,.31,1.4);
  for(let j=0;j<10;j++)bar(steel,ring(-7,.37,0,2.01,j,10),ring(-7,7.1,0,2.15,j,10),.094);
  function slide(fn){
   for(let i=0;i<26;i++){
    const a=fn(i/26),c=fn((i+1)/26);
    bar(i%5?'#c4d2d7':'#859daa',a,c,.61,12);
    if(i%7===2)bar(steel,[c[0],.38,c[2]],c,.09)
   }
  }
  slide(t=>[-7-10*t,7.91-6.7*t,2+7*t+1.56*Math.sin(t*Math.PI*2)]);
  slide(t=>[-4+3*t,4.87-3.6*t,5+9*t]);
  for(let j=0;j<19;j++)b(white,-6,.54+j*.211,-13+j*.393,1.87,.22,.414);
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
 for(const [id,x,z,a] of [[north,4348,220,.15],[lake,4734,1063,.59]]){
  const point=(u,v)=>[x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a)];
  const {box:b,finish}=layer(id*100,point,null);
  const dy=id===lake?.45:0;
  for(let i=0;i<73;i++)b(i%3===1?'#be8c58':'#ad7a4d',0,.88+dy,-4+i*.3,i>26?3.5:9.8,.34,.291);
  for(let s of [-1,1]){
   for(let j=0;j<=8;j++)b(dark,1.68*s,1.61+dy,4+j*1.68,.08,1.23,.08);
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
    strip('#338981',-1.89,1.89,.53);
    if(j%2)strip('#e5e7ac',-.047,.047,.547);
    for(let sign of [-1,1])strip(white,1.78*sign,1.86*sign,.55)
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