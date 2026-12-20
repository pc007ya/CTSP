import {studio,freeAt} from './shuinan-kit.js?v=19';
export function buildInterior(T){
 const {paint,flat,add,colliders,box,cyl,ball,rod,panel,shadow,slab,plant,exterior,windowWall,white,metal,ink,oak,glass,glow,block,circles,walkMap,stop,hotspots,finish,rnd}=studio(T,[-15,15,-19,16],62);
 const plum='#351c2c',ruby='#a72338',gold='#c59b58',night='#121722',navy='#293149',warm=flat('#ffd282');
 exterior(30,38,11);slab(0,0,9.6,30,12.8,'#514c4e',1.45);
 windowWall(0,16,30,7);
 for(let s of [-1,1])windowWall(15*s,9.6,12.8,7,true);
 box(ink,0,7,9.6,30,.19,12.8);
 for(let i=0;i<76;i++)box(i%7?gold:warm,i*.4-15,6.81,9.6,.12,.32,12.8);
 // Gold band above the foyer, with two rows of film perforations.
 for(let j=0;j<49;j++){
  const x=(j-24)*.62,z=7.1-1.87*Math.cos(x*.39),a=-Math.atan(.73*Math.sin(x*.39));
  box(gold,x,4.91,z,.817,2.05,.19,a);
  for(let h of [4.21,5.61])box(night,x, h,z+.122,.32,.21,.064,a);
  box(warm,x,3.89,z,.81,.045,.2,a)
 }
 const wall=(c,x,z,w,h,d)=>{box(c,x,h*.5,z,w,h,d);block(x,z,w,d)};
 wall(night,0,3.24,20,10,.36);
 for(let s of [-1,1]){
  wall(navy,14*s,3.24,2,10,.36);
  box(night,11.5*s,7.81,3.24,3,4.38,.36);
  panel(11.5*s,5.94,3.49,2.91,.76,0,'01    /    影廳  ↑',plum);
  for(let x of [10.06,12.92])box(warm,s*x,2.78,3.45,.043,5.56,.076);
 }
 for(let i=0;i<4;i++){
  const x=-8+2.2*i,c=[ruby,'#3d6577','#c16e41','#3b3766'][i];
  box(gold,x,1.96,3.56,1.74,2.84,.21);box(c,x,1.96,3.695,1.62,2.72,.06);
  for(let j=0;j<5;j++)ball(j%2?plum:gold,x+.16*Math.sin(j+i),2.77-.23*j,3.75,1.1-j*.15,.65,.037);
  panel(x,.99,3.769,1.52,.36,0,['熱 帶','光 景','星 芒','尋 夢'][i],c)
 }
 block(4.42,6.38,7.47,1.48);shadow(4.42,0,6.38,10,3.5);
 box(plum,4.42,.6,6.38,7.42,1.19,1.45);box(oak,4.42,1.22,6.38,7.51,.082,1.5);
 for(let j=0;j<53;j++)box(gold,.8+j*.14,.58,7.14,.034,1.03,.085);
 for(let x of [2,4.4,6.8]){
  box(ink,x,1.55,6.57,.65,.45,.14);box(metal,x,1.37,6.59,.12,.29,.12);
  panel(x,2.86,3.5,2.31,1.11,0,'售票  /  TICKETS|TAICHUNG    CINEMA',plum)
 }
 panel(0,3.23,8.88,5.08,.94,0,'臺中流行影音中心|CINEMA  CONCEPT',night,'#efcd94');
 for(const x of [-2.35,2.35])cyl(ink,x,5.22,8.86,.029,3.32);
 // A single illustrative cinema. Raked side aisles and a level back concourse.
 const level=z=>Math.min(2.24,Math.max(0,(z+13)*.16));
 box(night,0,5.3,-19,30,10.6,.28);box(night,0,10.53,-7.97,30,.23,22.4);
 for(const s of [-1,1]){
  box(navy,s*14.94,5.24,-7.95,.17,10.49,22.4);
  for(let j=0;j<20;j++){
   const z=2.55-j*1.1;
   box(j%2?plum:ink,s*14.77,4.22,z,.2,8.4,1.04);
   box(j%4?gold:warm,s*14.65,4.42,z,.045,7.4,.052)
  }
 }
 for(let j=0;j<82;j++){
  const z=3.07-(j+.5)*.27,y=level(z);
  box(night,0,y-.08,z,30,.16,.274);
  for(let x of [-10,0,10])box(j%4===0?warm:plum,x,y+.011,z,1.45,.015,j%4===0?.039:.187)
 }
 for(let j=0;j<8;j++){
  const z=-11.8+j*1.66,y=level(z);
  for(const s of [-1,1]){
   const centre=s*5.14;
   block(centre,z,7.79,1.05);box(navy,centre,y-.005,z,7.72,.17,1.05);
   for(let i=0;i<9;i++){
    const x=s*(1.74+i*.85);
    box(ink,x,y+.31,z,.63,.49,.65);
    box(ruby,x,y+.51,z,.71,.21,.74);box(ruby,x,y+.88,z+.31,.733,.97,.23);
    ball(ruby,x,y+1.33,z+.31,.736,.34,.25);
    for(let k of [-1,1])box('#613043',x+k*.38,y+.65,z,.074,.28,.68)
   }
  }
 }
 // Original projected landscape, drawn locally.
 const map=paint(1600,704,(g,w,h)=>{
  let sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#184362');sky.addColorStop(1,'#e6aa7d');g.fillStyle=sky;g.fillRect(0,0,w,h);
  g.fillStyle='#ffe4a9';g.beginPath();g.arc(1050,263,109,0,7);g.fill();
  for(let i=0;i<5;i++){
   g.fillStyle=['#8a7e89','#645d79','#43506d','#213958','#142441'][i];
   g.beginPath();g.moveTo(0,h);
   for(let x=0;x<=w;x+=4)g.lineTo(x,310+i*83+64*Math.sin(.007*x+i*1.44)+26*Math.cos(.016*x+i));g.lineTo(w,h);g.fill()
  }
  g.fillStyle='#fff4e1';g.font='500 75px sans-serif';g.fillText('水   湳    /    暮   色',153,245);g.font='27px sans-serif';g.fillText('S H U I N A N    ·    T W I L I G H T',156,307)
 });
 box(ink,0,5.02,-18.51,20.62,8.79,.45);
 const screen=add(new T.PlaneGeometry(19.65,8.23),flat('#ffffff',{map,toneMapped:false}));screen.position.set(0,5.02,-18.22);
 block(0,-18.5,20.62,.65);
 // Behind the auditorium, two public stairs descend to the foyer.
 // The return path is an inclined exhibit model, not an egress plan.
 const floorAt=(x,z)=>{
  if(!freeAt(x,z,[-15,15,-19,16],colliders))return null;
  if(z>=3.24&&Math.abs(x)>10&&Math.abs(x)<13)return Math.max(0,2.24-(z-3.24)*.32);
  if(z>=3.24)return 0;
  return level(z)
 };
 for(let s of [-1,1]){
  for(let i=0;i<16;i++){
   const z=10.24-(i+.5)*7/16,h=(i+1)*.14;
   box(night,11.5*s,h/2,z,3,h,7/16);box(warm,11.5*s,h+.015,z+.19,2.99,.028,.052)
  }
  for(let x of [9.98,13.02]){
   rod(gold,[s*x,1,10.24],[s*x,3.24,3.24],.047);
   block(s*x,6.66,.15,7.12);
   for(let i=0;i<6;i++)cyl(metal,s*x,.50+i*.226,10.15-i*1.4,.033,1.0+i*.45)
  }
 }
 const entry=stop('影音中心｜概念大廳','沿著金色膠卷看向售票區。左右階梯均可上至影廳。',[-1,1.62,14.23],[.4,2.85,4.23],78,[.1,1.62,15.38],[.01,2.59,4.27]);
 hotspots.push(stop('原創海報','四張以幾何色塊創作的電影海報。',[-8.3,1.62,8.5],[-5.1,1.93,3.61],70),
 stop('進入影廳','按住前進，走上亮著踏步燈的側梯。',[11.5,1.62,12.95],[11.5,4.5,1],73),
 stop('觀眾席','從中央走道看向原創銀幕。僅示意一間影廳，未核實裝修。',[0,3.86,1.94],[0,4.73,-17],72),
 stop('側廊看台','兩組斜排座位與側牆的吸音板。',[11.73,1.62+level(-6),-6],[-3.2,2.62,-8],77),
 stop('銀幕下回望','沿兩側或中央走道返回後排，再從側梯下樓。',[-3.6,1.62,-15.18],[1,2.88,-2],76));
 return finish(entry,'影廳規劃概念 · 空間與座位為創作示意',floorAt)
}