import {studio} from './shuinan-kit.js?v=19';
export function buildInterior(T){
 const {flat,box,cyl,ball,rod,panel,shadow,slab,plant,exterior,windowWall,white,metal,ink,oak,glass,glow,block,circles,walkMap,stop,hotspots,finish,rnd}=studio(T,[-13,13,-16,25],53);
 const orange='#f29129',blue='#1853ac',cloud='#a9d7e7',aqua=flat('#95edff'),night='#24485e';
 exterior(28,49,6);slab(0,0,0,26,32,'#cdc8bc');slab(0,-.006,20.5,26,9,'#cfcdc2');
 box(white,0,4.29,0,26,.28,32);box(white,0,2.1,-16,26,4.2,.2);
 windowWall(-13,0,32,4.2,true);windowWall(13,0,32,4.2,true);
 for(const s of [-1,1]){
  windowWall(s*7.5,16,11,4.2);block(s*7.5,16,11,.16);
  for(let i=0;i<4;i++){
   const x=s*(4.6+i*2.39),z=21.6+(i%2)*1.75;
   cyl('#bcbcb2',x,.18,z,1.04,.36);cyl('#719451',x,.37,z,.94,.05);
   cyl('#79593d',x,2.06,z,.11,3.4);circles.push([x,z,1.06]);
   for(let j=0;j<7;j++)ball(['#7d994e','#51835c','#95b96d'][j%3],x+Math.sin(j),3.58+rnd()*1.5,z+Math.cos(j),2.9,2.53,2.4)
  }
  box(oak,s*6,.5,18.8,4,.16,.54);block(s*6,18.8,4,.54);
  for(const i of [-1,1])box(white,s*6+i*1.75,.22,18.8,.13,.44,.46)
 }
 box(white,0,4.12,17.33,26,.21,3.2);
 for(let i=-52;i<=52;i++)box(i%11===0?glow:metal,i*.246,3.9,10,.089,.33,12);
 function wall(c,x,z,w,d){box(c,x,2.08,z,w,4.16,d);block(x,z,w,d)}
 wall('#ece9de',-5,4,10,.22);wall(white,9.3,4,7.4,.22);
 for(let j=0;j<2;j++){
  const z=9.14+j*2.48;
  for(const s of [-1,1])for(let i=0;i<4;i++){
   const x=-7.5+i*1.11;
   box(i%2?orange:'#b9a596',x,.33,z+s*.44,1.09,.58,.8);box(orange,x,.68,z+s*.118,1.09,.51,.18)
  }
  block(-5.84,z,4.44,1.65);shadow(-5.84,0,z,6.5,2.43)
 }
 panel(-5,2.49,4.14,7.4,1.13,0,'水湳機場記憶  ←|SHUINAN AIRFIELD     /     航空體驗  →','#e9e6dc',night);
 cyl(oak,7.34,.59,9.4,2.42,1.16);cyl(white,7.34,1.19,9.4,2.5,.101);circles.push([7.34,9.4,2.52]);
 panel(7.34,2.95,9.4,4.34,.88,0,'遊客服務   /   INFORMATION',night);
 for(let x of [6.6,8.13]){box(ink,x,1.48,10,.51,.4,.09);cyl(metal,x,1.28,10,.063,.11)}
 plant(11,0,10,1.42);circles.push([11,10,.49]);
 // Interpretive timeline with original airfield diagrams.
 wall('#c8c9c9',-5,-3.54,10,.24);
 for(let i=0;i<7;i++){
  const x=-8.7+1.27*i;
  box(ink,x,1.95,-3.373,1.03,.79,.07);box('#e6dfcc',x,1.95,-3.318,.95,.71,.034);
  box(i%2?'#49939b':'#bd6a3e',x,1.98,-3.28,.83,.28,.03);
  panel(x,1.14,-3.365,1,.23,0,['01   飛行','02   跑道','03   航站','04   機坪','05   遷建','06   轉型','07   公園'][i],night);
  cyl(glow,x,4,-2.2,.11,.16)
 }
 // Two entrances into the cabin, from a continuous circulation loop.
 for(const s of [-1,1]){
  const x=2.7+s*2.56;
  wall('#d3dce0',x,-6.8,.18,15.4);
  for(let i=0;i<8;i++){
   const z=-.4-1.68*i;
   ball(white,x-s*.11,1.49,z,.13,.88,.72);ball(aqua,x-s*.16,1.49,z,.113,.69,.54);
   ball('#7297b2',x-s*.19,1.36,z,.076,.38,.52)
  }
  for(let i=0;i<7;i++){
   const z=-.82-1.73*i;
   for(let j=0;j<2;j++){
    const u=2.7+s*(1.02+j*.77);
    box(ink,u,.25,z,.47,.49,.39);box(blue,u,.51,z,.69,.18,.67);
    box(blue,u,.96,z+.31,.72,1.01,.19);ball(blue,u,1.42,z+.31,.72,.39,.25);
    box('#385b84',u,.97,z+.419,.50,.37,.025);box(metal,u+s*.34,.69,z,.071,.077,.63)
   }
   block(2.7+s*1.43,z,1.62,.88);shadow(2.7+s*1.43,.009,z,2.3,1.46)
  }
  ball(white,2.7+s*1.89,2.52,-6.57,1.76,1.04,16.69);box(aqua,2.7+s*1.12,2.42,-6.56,.069,.095,15.68)
 }
 box(aqua,2.7,2.86,-6.62,5.14,.2,16.13);box(night,2.7,.007,-6.65,5.21,.013,15.65);
 wall('#afc9d4',2.7,-14.48,5.23,.19);block(2.7,-15.25,5.23,1.5);panel(2.7,1.55,-14.36,2,.79,0,'水 湳|SHUINAN',night);
 panel(2.7,3.31,.96,4.68,.88,0,'機艙體驗   /   BOARDING',night);
 // Fuselage nose and runway thresholds.
 wall(cloud,9.13,-7,7.55,.2);ball(white,9.46,.35,-5.64,6.44,4.86,6.2);shadow(9.46,.012,-4.5,8.7,6);block(9.46,-5.25,5.87,5.33);
 for(let i=-1;i<=1;i++)box(night,9.46+i*1.09,1.86,-3.15-i*i*.19,1.036,.55,.23,i*.34);
 for(let x of [8,11])for(let j=0;j<4;j++)box(white,x+.23*j,.014,-1,.135,.018,2.18);
 // The other side of the gallery is closed in this public sample.
 block(-5,-9.84,10.05,12.36);block(-11.61,-9.86,3.2,12.28);wall(white,-11.55,-3.55,3.1,.23);
 block(9.1,-11.54,7.9,9);
 const entry=stop('中央公園｜林蔭廣場','從兩排樹之間走進遊客中心。服務台右後方通往機艙。',[.2,1.62,23.55],[.23,1.84,10.3],70);
 hotspots.push(stop('旅客服務','長條格柵下的橘色座椅和淺色服務台，參考市府照片。',[.6,1.62,14.99],[.69,1.6,7.4],92),
 stop('水湳機場記憶','用原創色塊和七幅圖卡，串起機場到公園的轉變。',[-8.69,1.62,1.36],[-4,1.66,-3.3],67),
 stop('跑道與機鼻','白色機鼻、深色駕駛艙窗及地面跑道記號。',[6.49,1.62,2.76],[9.45,1.39,-4.24],65),
 stop('登機口','沿著藍色座椅之間的通道前進。',[2.7,1.62,3.55],[2.7,1.45,-5],74),
 stop('機艙體驗','舷窗、藍色座椅與頂部收納艙依展場照片推估。',[2.7,1.62,-1.49],[2.7,1.31,-7.61],83),
 stop('回到中央公園','回望窗外的樹影，穿過中間的入口便能走回廣場。',[.98,1.62,6.65],[.4,1.81,17.49],77));
 return finish(entry,'公共展區示意 · 展板為原創，非實際展覽內容')
}