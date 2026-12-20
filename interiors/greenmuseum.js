import {studio,freeAt} from './shuinan-kit.js?v=19';
// Approximate sections of the common lobby, museum ramp and library.
// The low elliptical pool, white veil, roof openings and light furniture
// reference the published SANAA project. Artworks and fittings are originals.
export function buildInterior(T){
 const bounds=[-22,23,-19,19];
 const {group,box,cyl,ball,rod,ribbon,guard,panel,shadow,slab,plant,exterior,windowWall,white,metal,ink,oak,glass,glow,block,colliders,circles,walkMap,stop,hotspots,finish,rnd,flat,mat}=studio(T,bounds,73);
 const pi=Math.PI,H=4.65,D=22+7*pi;
 const soft=mat('#f7f8f6',{emissive:'#8a8988'}),aqua=mat('#84aeb2',{emissive:'#405459',roughness:.21,metalness:.32});
 exterior(45,38,27);slab(.5,0,0,45,38,'#d8d9d7',2.3);
 for(const z of [-19,19])windowWall(.5,z,45,26.9);
 for(const x of [-22,23])windowWall(x,0,38,26.9,true);
 box(soft,.5,27.14,0,45,.48,38);
 for(let j=-9;j<=9;j++){
  box(white,j*2.2,26.26,0,.21,.92,38);box(glow,j*2.2,25.77,0,.096,.056,38)
 }
 // Rounded voids within the clerestory.
 const loop=(x,z,rx,rz,y)=>Array.from({length:81},(_,i)=>[x+rx*Math.cos(pi*i/40),y,z+rz*Math.sin(pi*i/40)]);
 for(const [x,z,rx,rz,y]of [[1,-3,11,12,11.2],[1,-2,10,11,17.5],[1,-1,11,11,23.7]]){
  const inside=loop(x,z,rx,rz,y),outside=inside.map(([u,v,w])=>{
   const k=Math.min(21.8/Math.abs(u-x),15.8/Math.abs(w-z));return [x+(u-x)*k,v,z+(w-z)*k]
  });
  ribbon(soft,inside,outside);ribbon(white,inside,loop(x,z,rx,rz,y+.49));
  ribbon(glass,loop(x,z,rx,rz,y+.49),loop(x,z,rx,rz,y+1.6));
  for(let j=0;j<80;j+=2){const [u,,w]=inside[j];cyl(metal,u,y+.95,w,.018,1.26)}
 }
 for(let x of [-20,-11,10.6,21.8])for(let z of [-17,-6,6,17]){
  if(x===10.6&&z===6)continue;
  cyl(white,x,13.5,z,.155,27);circles.push([x,z,.17]);shadow(x,0,z,1.5,1.5)
 }
 // A steel-edged mirror pool is shallow and oval in plan.
 ball(metal,.12,.16,4.8,8.32,.32,4.44);ball(aqua,.12,.277,4.8,7.91,.12,4.2);
 shadow(.12,0,4.8,10,6);walkMap.push(loop(.12,4.8,4.16,2.22,0).map(([x,,z])=>[x,z]));
 for(let i=0;i<4;i++){
  const verts=loop(-.88,4.55,.42+i*.205,.32+i*.16,.34);
  for(let j=0;j<80;j++)rod('#a6c6c8',verts[j],verts[j+1],.005)
 }
 // One continuous centreline provides ramp slope, plan and guard positions.
 function path(s,w=0,dh=0){
  const y=H*s/D+dh;
  if(s<14)return [-6-w,y,9-s];
  if(s>14+7*pi)return [8+w,y,-5+s-14-7*pi];
  const a=pi+(s-14)/7;return [1+(7+w)*Math.cos(a),y,-5+(7+w)*Math.sin(a)]
 }
 const rail=(w,h=0)=>Array.from({length:100},(_,i)=>path(i*D/99,w,h));
 ribbon(white,rail(-1.33),rail(1.33));ribbon(soft,rail(-1.33,-.265),rail(1.33,-.265));
 for(const w of [-1.33,1.33]){
  ribbon(white,rail(w),rail(w,-.265));guard(rail(w));
  walkMap.push(rail(w).map(([x,,z])=>[x,z]));
 }
 box(soft,14.5,H-.17,10.68,16,.33,15.36);
 for(const path of [[[6.5,H,3],[6.5,H,18.36],[22.5,H,18.36],[22.5,H,3],[9.36,H,3]]])guard(path);
 // Reading room with a low stack, book spines, suspended discs and birch chairs.
 const colors=['#dbc6a4','#607f8b','#b97858','#ece5d8','#564c4b','#9ca681','#7a9897','#c29b56'];
 function casework(x,z,height,n){
  const w=3.84;
  block(x,z,w,.62);shadow(x,0,z,5,1.39);
  for(let j=0;j<=4;j++)box(white,x-w/2+j*.96,height/2,z,.034,height,.56);
  for(let i=0;i<=n;i++){
   const y=.1+(height-.1)*i/n;box(white,x,y,z,w,.04,.58);if(i===n)break;
   for(let k=0;k<57;k++){
    const h=.189+rnd()*.086;
    box(colors[Math.floor(rnd()*colors.length)],x-1.858+k*.066,y+h/2+.023,z,.056,h,.46+rnd()*.055)
   }
  }
 }
 for(const z of [-14.3,-11.3,-8.3,-5.3,-2.3]){
  casework(13.7,z,1.12,3);casework(18.82,z,1.78,5)
 }
 for(let z of [1.2,5.7,10.4,14.8]){
  const x=16.64;
  block(x,z,6.75,2.63);shadow(x,0,z,9.2,3.6);
  box(oak,x,.74,z,6.58,.077,1.25);
  for(let i=-2;i<=2;i++){
   for(let side of [-1,1]){
    const u=x+i*1.24,v=z+side*1.018;
    box(i%2?'#9bac99':'#c2b5a6',u,.46,v,.49,.08,.45);
    box(oak,u,.717,v+side*.214,.476,.328,.042);
    for(let a of [-.19,.19])for(let b of [-.18,.18])cyl(oak,u+a,.23,v+b,.021,.46);
    box(white,u,.795,z+side*.27,.265,.026,.325,i*.09)
   }
   if(i%2===0){cyl(white,uCoord(i),.36,z,.073,.72);cyl(glow,uCoord(i),2.42,z,.38,.086);cyl(metal,uCoord(i),3.49,z,.008,2.12)}
  }
  function uCoord(i){return x+i*1.24}
 }
 box(white,16.5,5.82,-7.94,12.7,.29,21);
 for(let k=-7;k<=0;k++)box(glow,16.72,5.64,k*2.28,11.14,.038,.107);
 panel(16.45,3.07,.12,5,.63,0,'圖 書 館   ／   LIBRARY','#eef1ee','#2f474d');
 // Freestanding exhibition walls and sculptures, with a clear path on both sides.
 for(const [x,z] of [[-15,-14],[-16,-2],[-14,10]]){
  block(x,z,7.5,.36);box(soft,x,2.7,z,7.5,5.4,.34);
  box(ink,x,2.42,z+.189,4.87,2.93,.042);
  box('#e4ddcf',x,2.42,z+.22,4.76,2.82,.028);
  for(let i=0;i<8;i++){
   const h=.37+1.68*(1+Math.sin(i*.76+z))*.5;
   box(['#367778','#a6b09c','#c4825b','#e3b459'][(i+z+16)%4],x+(i-3.5)*.52,1.32+h/2,z+.249,.46,h,.02)
  }
  for(let a of [-2,0,2])cyl(glow,x+a,4.95,z+.84,.082,.14)
 }
 panel(-14,4.63,10.186,5,.58,0,'美 術 館   ／   ART MUSEUM','#f3f2ed','#293e45');
 for(let i=0;i<3;i++){
  const x=-15.4+i*1.55,z=4.5+i*.28;
  cyl(white,x,.32,z,.67,.64);circles.push([x,z,.73]);shadow(x,0,z,2.2,2.2);
  const ring=()=>new T.TorusGeometry(.69,.134,14,54);
  for(let j=0;j<2;j++){
   const m=new T.Mesh(ring(),mat(['#58868a','#bf6d41','#937a54'][i],{metalness:.48,roughness:.32}));
   m.rotation.y=j*1.08+.43;m.position.set(x,1.37+j*.57,z);m.rotation.z=i;group.add(m)
  }
 }
 for(const x of [-3.7,4.2]){
  box(oak,x,.44,13.9,3,.106,.75);block(x,13.9,3,.75);shadow(x,0,13.9,4.6,1.65);
  for(const a of [-1,1])cyl(white,x+a,.215,13.9,.089,.43)
 }
 function floorAt(x,z,h=0){
  if(!freeAt(x,z,bounds,[],circles))return null;
  let s,r;
  if(z< -5){s=14+7*(Math.atan2(z+5,x-1)+pi);r=Math.abs(Math.hypot(z+5,x-1)-7)}
  else if(x<1){s=9-z;r=Math.abs(x+6)}
  else{s=14+7*pi+z+5;r=Math.abs(x-8)}
  if(s>=0&&s<=D&&r<=1.606){
   const y=s/D*H;
   if(r<1.03&&Math.abs(h-y)<.14)return y;
   return null
  }
  if(h>H-.14)return x>=6.8&&x<=22.19&&z>=3&&z<18.04?H:null;
  if(h>.14||!freeAt(x,z,bounds,colliders)||((x-.12)/4.46)**2+((z-4.8)/2.52)**2<1)return null;
  return 0
 }
 const entry=stop('綠美圖｜共用大廳','從水池旁看通透的白色坡道，左側為美術館，右側通往圖書館。',[1.5,1.62,16.54],[.03,3,-2.5],70);
 hotspots.push(
  stop('鏡面水池','橢圓池緣前停步，仰看層疊挑空。池形、尺寸依照片推估。',[-3.62,1.62,9.36],[3.12,3.38,-4.77],73),
  stop('美術館｜沿坡道上行','按住前進登上坡道，再循彎道右轉。上方為多層挑空。',[-6,1.62,11.64],[-6,3.22,-6],70),
  stop('坡道轉彎處','透過玻璃欄杆回望大廳，留意樓板與水池的弧線。',path(14+3.5*pi,0,1.62),[.6,2,5.2],72),
  stop('共融平台','從上層看向挑空與左側的閱讀空間。',[9.13,H+1.62,6.75],[-5,1.5,-2.4],77),
  stop('美術館｜展間','沿獨立展牆繞行。畫作與環形雕塑是本次原創示意。',[-10.87,1.62,8.32],[-15,1.74,.96],66),
  stop('圖書館｜開架閱覽','從矮書架間往玻璃外看。書架與閱覽桌位置為示意。',[11.4,1.62,-.18],[18.3,1.14,-7.6],70),
  stop('圖書館｜窗邊長桌','木質長桌、淺色座椅與懸吊圓燈圍出閱讀區。',[11.5,1.62,13.08],[18.92,1.34,8.52],64)
 );
 return finish(entry,'公共空間推估 · 原創展品 · 非實測平面',floorAt)
}
