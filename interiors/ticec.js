import {studio} from './shuinan-kit.js?v=19';
export function buildInterior(T){
 const {box,cyl,ball,rod,panel,shadow,slab,plant,exterior,windowWall,white,metal,ink,oak,glass,glow,block,circles,walkMap,stop,hotspots,finish,rnd}=studio(T,[-28,28,-19,19],41);
 const sea='#12666e',orange='#c65927',slate='#285569',mist='#d3dbdd';
 exterior(56,38,17);slab(0,0,0,56,38,'#b4babb',1.8);
 windowWall(0,19,56,12);windowWall(-28,0,38,13,true);windowWall(28,0,38,13,true);
 box(mist,0,7,-19,56,14,.18);
 // Entrance gallery. Individual inclined steel boughs meet a rolling canopy.
 for(let i=0;i<57;i++){
  const x=i-28,h=10+.87*Math.sin(x*.39);
  box(white,x,h,13,1.04,.24,12);
  box(metal,x,h-.19,13,.055,.16,12);
  if(i%3===0)box(glow,x,h-.29,13,.084,.037,9);
 }
 for(let x=-25;x<26;x+=10){
  cyl(white,x,2.1,16.9,.24,4.2);circles.push([x,16.9,.25]);
  for(const d of [-1,1])for(const z of [11,18.8]){
   const u=x+4.94*d;
   rod(white,[x,4,16.9],[u,10+.87*Math.sin(u*.39),z],.14)
  }
  shadow(x,0,16.9,3,3);
 }
 // Partition doors remain open from the concourse.
 function wall(x,z,w,h,d,c=mist){
  box(c,x,h/2,z,w,h,d);block(x,z,w,d)
 }
 for(const [x,w] of [[-21.5,13],[1,20],[23.5,9]]){
  wall(x,7,w,10.85,.3,white);
  for(let j=-w/2+.22;j<w/2;j+=.32)box(oak,x+j,2.63,7.21,.17,5.26,.16)
 }
 wall(6,-6,.22,13,26,white);
 for(const [x,title] of [[-12,'A  展覽館   ↑|EXHIBITION HALL'],[15,'B  會議廳   ↑|CONFERENCE']]){
  box(mist,x,8.2,7,8,6,.32);
  panel(x,4.5,7.32,6,1.27,0,title,x<0?sea:slate);
  for(let s of [-1,1]){
   const ux=x+s*(x<0?3:4);
   box(metal,ux,2,7.14,.14,4,.38);plant(ux+s*.7,0,8,1.3);circles.push([ux+s*.7,8,.48])
  }
 }
 for(const x of [-23,-3,5,22]){
  panel(x,7.32,7.27,4.6,2.17,0,'TAICHUNG|INTERNATIONAL  EXHIBITION',x>0?sea:orange)
 }
 cyl(ink,0,.065,11,3.08,.13);cyl(oak,0,.58,11,3,1.02);cyl(white,0,1.12,11,3.12,.09);shadow(0,0,11,9,9);circles.push([0,11,3.12]);
 for(let x of [-1,1]){
  box(ink,x,1.42,12,.12,.52,.12);box(ink,x,1.58,12,.85,.48,.067)
 }
 panel(0,3.97,11,5.4,1.14,0,'報到處  /  REGISTRATION',sea);
 for(let x of [-2,2])cyl(metal,x,6.8,11,.012,5.6);
 // Clear span hall with parallel lattice trusses, low demonstration islands and aisle markings.
 box('#545e66',-11,13.2,-6,34,.4,26);
 for(let z=-18;z<=6;z+=4){
  for(const y of [11,12.85])rod(white,[-28,y,z],[6,y,z],.078);
  for(let i=0;i<17;i++){
   const x=-28+i*2;
   rod(mist,[x,i%2?11:12.85,z],[x+2,i%2?12.85:11,z],.059);
   if(i%3===0){box(glow,x,10.88,z,1.55,.08,.42);rod(metal,[x,12.85,z],[x,12.85,z+4],.043)}
  }
 }
 box(sea,-12,.009,-5,5.3,.015,24);
 for(const x of [-14.5,-9.5])box(white,x,.02,-5,.05,.01,24);
 for(const [i,x] of [-20,-4].entries())for(let j=0;j<3;j++){
  const z=2-j*7.65,c=(i+j)%2?sea:orange,sign=['FORM','MAKER','LIGHT'][j];
  block(x,z,6,4.2);shadow(x,.01,z,9,6);
  box(white,x,.12,z,6,.21,4.2);box(c,x,1.89,z-2,6,3.44,.2);
  for(const k of [-1,1])box(metal,x+2.91*k,1.86,z+2,.12,3.5,.12);
  box(white,x,3.59,z,6,.21,4.2);
  panel(x,3.33,z+2.12,6,.82,0,sign+'   /   0'+(j+1+3*i),c);
  for(let k=-2;k<=2;k++){
   const h=1.15+.41*Math.cos(k*2+j);
   cyl(white,x+k,h/2,z,.41,h);
   ball(k%2?c:metal,x+k,h+.39,z,.78,.81,.78);
   box(glow,x+k,3.46,z,.7,.04,.25)
  }
 }
 panel(-12,5.8,-18.82,22,5.5,0,'設計與城市|DESIGN   IN   TAICHUNG     /     A',sea);
 // Flexible conference room, individually placed orange chairs and ceiling battens.
 box(oak,17,3,-18.8,22,6,.35);box(white,17,6,-6,22,.25,26);
 for(let i=0;i<55;i++)box(oak,6.22+i*.4,5.81,-6,.28,.19,26);
 for(let j=0;j<6;j++)for(let x of [11,17,23])box(glow,x,5.649,5-j*3.9,4.97,.11,.09);
 panel(17,3,-18.56,9.2,3.57,0,'臺中國際會展中心|TAICHUNG   /   CONFERENCE',slate);
 box('#81644e',17,.18,-16.8,20,.36,3.6);block(17,-16.8,20,3.6);
 for(let j=0;j<6;j++)for(let x of [11.6,22.4]){
  const z=2-j*2.67;block(x,z,7,1.83);
  box(oak,x,.76,z-.47,7,.1,.68);box('#675247',x,.46,z-.75,7,.49,.07);
  for(let s of [-3,0,3])box(metal,x+s,.35,z-.5,.09,.71,.34);
  for(let i=-3;i<4;i++){
   const u=x+i*.95;
   cyl(ink,u,.24,z+.44,.043,.48);cyl(ink,u,.032,z+.44,.21,.055);
   box(orange,u,.51,z+.44,.6,.13,.54);box(orange,u,.8,z+.67,.62,.64,.12);shadow(u,0,z+.44,1,1);
   box(white,u,.824,z-.42,.34,.02,.22)
  }
 }
 const entry=stop('會展前廳','從樹狀鋼柱下進入，報到處左方是展館，右方是會議空間。',[-8.35,1.62,18.25],[-5.75,3.18,6],75,[-9.37,1.62,18.27],[-11.68,3.22,6.59]);
 hotspots.push(stop('大樹之門','仰看分岔柱與起伏的簷下格柵。',[10,1.62,9],[-1,5.1,17],77),
 stop('展覽入口','沿藍綠色走道穿過兩列展位。',[-12,1.62,10],[-12,2.9,-10],71),
 stop('無柱展場','仰望大跨距屋架，展台和展品為虛構配置。',[-12,1.62,2],[-12,4,-12],80,[-12,1.62,5.87],[-11.98,3.21,-17.2]),
 stop('展位近看','觀察展台的模組、燈條與樣品。',[-14,1.62,5.8],[-20,1.72,2],66),
 stop('會議空間','從中央走道看向講台、投影幕與橘色座椅。',[17,1.62,5],[17,2.23,-12],70),
 stop('講台側','從側邊回望採光面與分組桌列。',[8.2,1.62,-14],[18,1.5,-3],73));
 return finish(entry,'公共空間縮尺示意，展位與會議配置為虛構。')
}
