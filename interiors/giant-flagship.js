import {studio,freeAt} from './shuinan-kit.js?v=191';
import {showroomBikes} from './showroom-bikes.js?v=191';
// A continuous public walking surface from the pavement through a clear doorway.
// The address and storeys are from GIANT. Fittings and floor geometry are estimates.
export function buildInterior(T){
 const bounds=[-7,7,-12,13],H=4.1,u=5.55;
 const kit=studio(T,bounds,117);
 const {box,rod,cyl,ball,slab,windowWall,block,guard,stair,panel,plant,exterior,shadow,white,metal,ink,oak,glass,glow,colliders,hotspots,stop,finish,mat}=kit;
 const bike=showroomBikes(T,kit),blue='#004ba1',navy='#152638',black='#252a33',top=[];
 const obstacle=(y,x,z,w,d)=>y===0?block(x,z,w,d):top.push([x-w/2,x+w/2,z-d/2,z+d/2]);
 exterior(28,29,11);
 slab(0,0,-3,14,18,'#aaaeb0',1.23);slab(0,0,10,40,8,'#c2bfb8',1.05);
 box('#454b55',0,-.11,17,44,.17,6);
 for(let x=-18;x<19;x+=4)box(white,x,-.015,17,1.86,.02,.12);
 box(blue,0,3.73,6.33,14,1.63,.49);panel(0,3.74,6.587,8.23,1.48,0,'G I A N T',blue);
 panel(5.57,3.69,6.589,2.36,.89,0,'台中旗艦店|TAICHUNG   117',blue);
 panel(-5.48,3.71,6.59,2.45,.85,0,'BICYCLES|GEAR   /   SERVICE',blue);
 box(ink,0,8.42,6.14,14,.56,.36);windowWall(0,6,13.96,3.83,false,4.35,2.2);
 for(let s of [-1,1]){
  box(ink,s*6.91,4.23,-3,.2,8.56,18.26);
  windowWall(s*4.19,6,5.55,3.06,false,0,1.86);block(s*4.19,6,5.55,.17);
  box(metal,s*1.42,1.55,6.08,.128,3.1,.19);box(ink,s*6.87,1.57,6.13,.26,3.14,.3);
  // Sliding leaves retracted alongside the fixed panes.
  box(glass,s*2.15,1.43,6.17,1.38,2.79,.043);box(metal,s*2.82,1.43,6.18,.04,2.8,.04);
  box(blue,s*4.17,1.23,6.215,5.41,.064,.027);
  plant(s*6,0,7.12,1.28);block(s*6,7.12,.9,.9);
  for(let k=0;k<4;k++){
   const x=s*(8.3+2.8*k);box('#a39581',x,5,-3,2.81,10,18);
   box('#4c6176',x,1.53,6.04,2.56,2.95,.19);box(white,x,3.65,6,2.81,1.21,.24)
  }
 }
 box(ink,0,.008,5.84,2.7,.015,1.27);
 // Two halls and an open stair bay on the right.
 box(white,-1.35,H-.16,-3,11.3,.30,18);
 box(white,5.7,H-.16,3.85,2.6,.3,4.3);box(white,5.7,H-.16,-10,2.6,.3,4);
 slab(-1.35,H,-3,11.3,18,'#bca489',1.12);slab(5.7,H,3.85,2.6,4.3,'#bca489');
 slab(5.7,H,-10,2.6,4,'#bca489');
 stair(u,1.7,-8,0,H,2.3,26);guard([[4.38,H,-8],[4.38,H,1.7],[6.84,H,1.7]]);
 box(navy,0,4.15,-11.97,14,8.3,.18);box(ink,0,8.24,-3,14,.25,18);
 const tones=['#0056b0','#ed633c','#528a88','#c69c52','#8d4a7c','#b8d5d1'];
 function stand(x,h,z,k,angle=0){
  const mt=k%3===1;
  shadow(x,h,z,3.2,1.66);box(ink,x,h+.091,z,2.38,.182,1.06);
  box(metal,x,h+.186,z,2.36,.025,1.05);box(glow,x,h+.11,z+.534,2.18,.024,.007);
  bike(x,h+.20,z,tones[k%tones.length],mt?'MTB':'ROAD',angle);
  obstacle(h,x,z,2.41,1.16);
  panel(x,h+.108,z+.541,.95,.143,0,(mt?'TRAIL':'ROAD')+'    /    0'+(k+1),black)
 }
 for(let j=0;j<2;j++){
  const h=j*H;
  for(let i=0;i<11;i++)box(black,-1.5,h+3.64,5.53-i*1.63,11.14,.074,.073);
  for(let x of [-5.5,-2.45,.55,3.17,5.63]){
   if(!j&&x>4)continue;
   box(black,x,h+3.65,-3,.068,.081,17.7);
   for(let i=0;i<6;i++){
    box(glow,x,h+3.582,4.56-i*2.91,.067,.02,1.69);
    cyl(ink,x,h+3.45,5.47-i*2.91,.091,.28);cyl(glow,x,h+3.299,5.47-i*2.91,.088,.031)
   }
  }
  for(let k=0;k<5;k++){
   const z=3.67-k*2.94;
   box(j?oak:metal,-6.73,h+1.65,z,.124,3.14,2.885);
   if(k%2===0){
    for(let y of [.4,1.76]){box(ink,-6.26,h+y,z,.9,.085,2.51);bike(-6.16,h+y+.05,z,tones[(k+j+(y>1?1:0))%6],'ROAD',Math.PI/2)}
   }else{
    for(let row=0;row<4;row++){
     const y=h+.57+row*.576;
     box(oak,-6.4,y,z,.74,.066,2.71);
     for(let m=0;m<5;m++){
      ball(tones[(m+row)%6],-6.25,y+.174,z-1.04+m*.5,.32,.26,.345);
      box(ink,-6.075,y+.16,z-1.04+m*.5,.013,.067,.22)
     }
    }
   }
   obstacle(h,-6.29,z,1,2.84)
  }
  panel(-.41,h+2.59,-11.85,6.92,1.44,0,j?'PERFORMANCE|ROAD     /     FITTING':'G I A N T|TAICHUNG   FLAGSHIP     •     河南路二段 117 號',j?black:blue);
  for(let k=0;k<3;k++){
   stand(-3.45,h,3-k*3.83,k+2*j,-.20);stand(2.54,h,3-k*3.83,5-k+j,.18)
  }
 }
 // Service island, wall tools, and a trainer upstairs.
 box(oak,-1,.59,-8.58,5.8,1.17,1.1);box(ink,-1,1.21,-8.58,6,.13,1.22);
 panel(-1,.67,-8.01,3.18,.51,0,'SERVICE    /    顧客服務',navy);block(-1,-8.58,6,1.22);
 for(let x of [-2.7,.6]){box(black,x,1.52,-8.54,.69,.38,.077);cyl(metal,x,1.36,-8.57,.04,.25)}
 for(let x of [4.44,6.29])cyl(metal,x,3.61,1.76,.017,.59);
 panel(5.37,3.21,1.75,2.35,.52,0,'↑    2F    /    單車體驗',blue);
 for(let i=0;i<12;i++){
  const x=2.31+i*.34;
  rod(metal,[x,1.16,-11.61],[x,1.74+i%3*.11,-11.61],.024);
  box(tones[i%6],x,1.19,-11.61,.077,.19,.1)
 }
 box(black,-1,H+.043,-9,4.9,.085,2.11);
 bike(-1,H+.09,-9,'#eb5042','ROAD');obstacle(H,-1,-9,4.99,2.14);
 box(ink,.9,H+1.31,-9,.09,1.57,.98);cyl(metal,.91,H+.31,-9,.053,.62);
 box(blue,-1.57,H+.19,-9,.45,.34,.39);
 function floorAt(x,z,h=0){
  if(!freeAt(x,z,bounds,[]))return null;
  if(z>=-8&&z<=1.7&&x>4.1){
   const y=(1.7-z)*H/9.7;
   return Math.abs(x-u)<.8&&Math.abs(y-h)<.14?y:null
  }
  if(h>H-.14)return z<5.62&&freeAt(x,z,bounds,top)?H:null;
  return h<.14&&freeAt(x,z,bounds,colliders)?0:null
 }
 const entry=stop('河南路二段 117 號','沿正前方的人行道穿過開啟的玻璃門。左側是車架和配件，右側樓梯通往二樓。',[0,1.62,12.56],[0,2.04,2.7],71,[0,1.62,12.63],[0,2.18,1.3]);
 hotspots.push(stop('一樓｜從入口看展車','沿中央走道直走到服務台，展車及配件依比例創作。',[0,1.62,5.16],[-.4,1.35,-5.1],79),
 stop('車架與安全帽','透過前後輪、花鼓、車架三角及曲柄看車身結構。',[-.32,1.62,4.56],[-3.47,.99,3],57),
 stop('售後服務','櫃台和工具區位置為示意。',[-.36,1.62,-4.92],[-.82,1.74,-9.9],68),
 stop('沿右側階梯上樓','向前走至平台，向左轉入二樓。',[5.55,1.62,4.14],[5.55,5.5,-7.21],74),
 stop('二樓｜單車體驗','訓練台與展示車為虛擬配置。',[-3.35,H+1.62,-6.55],[-1,H+1.18,-9],68),
 stop('二樓｜回看街景','穿過中央走道，可由玻璃帷幕望向河南路。',[-.63,H+1.62,-4.53],[.28,H+1.24,5.36],78),
 stop('回到人行道','直行穿過店門回到戶外。',[.25,1.62,1.16],[0,1.61,10],69));
 return finish(entry,'河南路 117 號一、二樓 · 店裝與陳列為推估',floorAt)
}
