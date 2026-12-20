import {studio} from './shuinan-kit.js?v=191';
// Interpretive café pavilion. The louvres and seating face a park lawn.
export function buildInterior(T){
 const {box,cyl,ball,rod,block,circles,shadow,white,ink,oak,glow,metal,slab,plant,exterior,panel,stop,hotspots,rnd,finish}=studio(T,[-10,10,-8,14],42);
 const rust='#85442e',cream='#efe0c2',brown='#693a28',warm='#d9b27c',sage='#60867a';
 exterior(22,28,8);box('#7fa45e',0,-.082,3,31,.12,24);slab(0,0,-1.4,19.9,13.2,'#c5b095',1.27);
 slab(0,0,9.6,3,8.8,'#dfd9ce',.97);
 box(cream,0,5.64,-1.42,20.4,.24,13.8);
 for(let j=0;j<17;j++){
  const x=-9.6+1.2*j;
  box(brown,x,5.42,-1.42,.119,.24,13.52);
  for(let z of [-7.8,4.97])if(z<0||Math.abs(x)>1.51)box(rust,x,2.77,z,.145,5.54,.174)
 }
 for(let s of [-1,1]){
  for(let j=0;j<38;j++)box(rust,s*9.86,2.73,-7.88+j*.347,.18,5.48,.072);
  for(let j=0;j<22;j++)box(rust,s*(1.87+j*.377),2.76,5.03,.072,5.52,.21);
  box(rust,s*5.77,2.76,5,8.37,.13,.21);
  block(s*5.82,5,8.6,.24);
  box(brown,s*1.56,2.72,5.07,.14,5.44,.22);
 }
 box(cream,0,4.16,5.12,4.85,1.12,.35);
 panel(0,4.16,5.312,4.71,1.03,0,'Funkyland',cream,brown);
 for(let i=-17;i<=17;i++){
  const x=i*.57;
  box(rust,x,2.78,-7.77,.15,5.56,.29);
  if(Math.abs(x)<1.51)box(brown,x,4.91,4.93,.17,1.06,.21);
 }
 // The central portal stays open from pavement to counter.
 box('#e3c993',0,2.69,-7.49,11.1,5.38,.24);
 box(oak,-.12,.58,-4.72,7.86,1.12,1.16);box(cream,-.12,1.18,-4.72,8.02,.12,1.33);block(-.12,-4.72,8.02,1.33);
 for(let i=0;i<65;i++)box(brown,-3.98+i*.121,.62,-4.116,.045,1.04,.054);
 panel(0,2.95,-7.33,5.24,1.09,0,'Funkyland|CENTRAL   PARK     /     TAICHUNG',brown,cream);
 for(let i of [-1,1]){
  for(let k=0;k<3;k++){
   const x=i*4.01,y=1.57+.57*k;
   box(brown,x,y,-7.12,2.02,.048,.44);
   for(let j=-3;j<4;j++)cyl([rust,cream,sage][(j+k+3)%3],x+j*.243,y+.154,-7.05,.081,.26)
  }
  for(let j=0;j<2;j++){plant(i*(5.62+j*2.19),0,-6.82,1.51);circles.push([i*(5.62+j*2.19),-6.82,.49])}
 }
 box(metal,-1.96,1.54,-4.69,1.23,.54,.53);box(ink,-1.96,1.62,-4.405,1.11,.21,.072);
 for(let j=0;j<6;j++)cyl(cream,.85+.28*j,1.37,-4.59,.108,.26);
 for(let x of [-5.4,0,5.4])for(let z of [-3.09,1.91]){
  cyl(brown,x,4.45,z,.017,2.2);cyl(glow,x,3.46,z,.17,.31);
  for(let j=0;j<30;j++){
   const a=j*Math.PI/15;
   rod(warm,[x+.13*Math.sin(a),3.98,z+.13*Math.cos(a)],[x+.46*Math.sin(a),3.32,z+.46*Math.cos(a)],.027)
  }
  for(let i=0;i<5;i++)cyl(warm,x,3.31-i*.029,z,.46,.015)
 }
 for(let s of [-1,1]){
  const x=5.69*s;
  for(let j=0;j<4;j++){
   const z=4.27-j*2.81;
   for(let u=0;u<8;u++)box(u%2?cream:'#e2c8a4',9.44*s+Math.cos(u*1.46)*.1,2.69,z+u*.047,.1,5.38,.077);
  }
  for(let j=0;j<2;j++){
   const z=2.05-j*4.15;
   cyl('#c69769',x,.02,z,1.88,.04);cyl(cream,x,.045,z,1.68,.03);
   cyl(oak,x,.35,z,.25,.64);cyl(oak,x,.69,z,.67,.075);circles.push([x,z,.7]);
   cyl(white,x,.78,z,.095,.16);cyl(brown,x,.862,z,.085,.01);
   box(oak,x+2.14*s,.29,z,.96,.5,2.96);box(cream,x+2.14*s,.6,z,.93,.23,2.94);
   box(cream,x+2.52*s,.97,z,.25,.84,3.05);block(x+2.14*s,z,1.15,3.04);
   for(let k of [-1,0,1])box([rust,warm,sage][k+1],x+2.24*s,.98,z+.94*k,.28,.56,.69,.08*k);
   for(let k of [-1,1]){
    const a=x-1.14*s,b=z+k*.65;
    cyl(warm,a,.3,b,.417,.51);cyl('#e3c096',a,.567,b,.42,.056);circles.push([a,b,.44]);shadow(a,0,b,1.44,1.44);
   }
  }
  for(let x of [2.53,8.87]){
   plant(x*s,0,4.26,1.25);circles.push([x*s,4.26,.46])
  }
  for(let j=0;j<2;j++){
   const u=(3.86+3.57*j)*s,v=8.89+j*1.75;
   cyl(oak,u,.69,v,.65,.079);cyl(metal,u,.344,v,.04,.68);
   for(let k of [-1,1]){box(oak,u+k,.44,v,.49,.064,.51);box(cream,u+k,.23,v,.34,.44,.38)}
   block(u,v,2.5,1.36)
  }
 }
 const entry=stop('味覺體驗區｜Funkyland','由草坡步道進入木格柵圍出的半戶外休憩空間。',[0,1.62,13.42],[0,2.38,4.91],71);
 hotspots.push(stop('穿過格柵','兩側是自然採光座席與垂墜布幔，入口中央可以通行。',[0,1.62,4.16],[1.12,1.86,-2.74],81),
 stop('咖啡吧台','咖啡機、杯具與層架為模型配置。',[-.93,1.62,-1.76],[-1.15,1.82,-5.7],70),
 stop('窗邊座席','藤編圓凳、木桌和布靠墊，參考市府的開幕照片。',[2.46,1.62,-.52],[5.93,1.1,1.65],71),
 stop('草坪遠望','由室內穿過中央開口回到草坪。',[-1.56,1.62,-1.54],[.32,1.43,6],79));
 return finish(entry,'味覺體驗區 · 半戶外咖啡廳與座位示意')
}
