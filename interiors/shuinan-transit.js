import {studio,freeAt} from './shuinan-kit.js?v=19';
// East ticket hall and a public slice of levels 2 and 3. No live timetable.
export function buildInterior(T){
 const bounds=[-17,17,-17,17],H=5.7;
 const {box,cyl,ball,rod,panel,shadow,slab,plant,exterior,windowWall,guard,stair,white,metal,ink,oak,glass,glow,block,colliders,stop,hotspots,finish}=studio(T,bounds,41);
 const teal='#226a70',gold='#e8ae48',gray='#747e83',navy='#243b4a',cement='#bac0be';
 const obstacles=[colliders,[],[]];
 function seatBank(x,z,level,n=5){
  const y=level*H;
  obstacles[level].push([x-n*.306,x+n*.306,z-.38,z+.4]);
  box(metal,x,y+.29,z,.61*n,.072,.08);
  for(const side of [-1,1])box(ink,x+side*.61*(n/2-.68),y+.16,z,.082,.29,.46);
  for(let i=0;i<n;i++){
   const u=x+(i-(n-1)*.5)*.61,c=i===n-1?gold:level===1?teal:navy;
   box(c,u,y+.438,z,.56,.076,.51);box(c,u,y+.704,z-.247,.56,.52,.065);
   box(metal,u-.275,y+.55,z,.033,.19,.35);
  }
  shadow(x,y,z,n*.84,1.46)
 }
 function coach(x,y,z,color){
  box('#e8eee9',x,y+1.67,z,2.55,2.66,11.7);
  box(ink,x,y+2.12,z,2.62,1.34,11.65);box(color,x,y+.92,z,2.64,.45,11.62);
  box('#c8ced0',x,y+3.09,z,2.2,.36,7.6);
  for(const s of [-1,1]){
   for(let i=-5;i<=5;i++)box('#35505c',x+s*1.317,y+2.14,z+i, .045,1.03,.94);
   for(let j of [-3.45,3.63]){
    const side=x+1.26*s;
    for(const [m,r,t]of [[ink,.53,0],[metal,.315,.043]])rod(m,[side,y+.55,z+j],[side+s*(.13+t),y+.55,z+j],r)
   }
   box(ink,x,y+1.82,z+s*5.88,2.4,1.24,.04);
   for(const dx of [-.85,.85])box(glow,x+dx,y+.83,z+s*5.89,.49,.13,.045)
  }
  shadow(x,y,z,4,15)
 }
 exterior(44,34,19);slab(0,0,0,34,34,'#aaaead');
 for(const s of [-1,1]){
  windowWall(s*17,0,34,17.45,true);windowWall(0,s*17,34,17.45);
  for(let j=0;j<3;j++){
   const y=H*j;
   box(cement,s*20.8,y-.17,0,7.6,.30,34);
   for(const z of [-8.25,8.25])coach(s*20.65,y,z,[teal,gold,'#a64135'][j]);
   for(let k=-2;k<=2;k++)box(white,s*16.76,y+2.75,k*7,.19,5.5,.23)
  }
 }
 // Two opposing public stairs meet at the shared concourse.
 stair(0,9,-6.6,0,H,5.8,36);stair(8,-6.6,9,H,2*H,5.4,36);
 for(let i=0;i<2;i++){
  const y=i*H,x=i?8:0,a=i?-6.6:9,b=i?9:-6.6;
  rod(metal,[x,y+.94,a],[x,y+H+.94,b],.047);
  for(let k=0;k<=12;k++)cyl(metal,x,y+.5+H*k/12,a+(b-a)*k/12,.026,.98)
 }
 // Overhead decks are the same rectangles used by the floor solver.
 const decks=[[],[[-17,17,-17,-6.6],[-17,-3,-6.6,17],[11,17,-6.6,17]],[[-17,17,9,17],[-17,-3,-17,9],[11,17,-17,9]]];
 for(let i=1;i<=2;i++){
  const y=i*H;
  for(const [a,b,c,d] of decks[i]){
   box(white,(a+b)/2,y-.18,(c+d)/2,b-a,.34,d-c);
   slab((a+b)/2,y,(c+d)/2,b-a,d-c,'#a7adab')
  }
  const v=i===1?-6.6:9,t=i===1?17:-17;
  for(const x of [-3,11])guard([[x,y,v],[x,y,t]]);
  for(const [a,b] of i===1?[[2.92,5.28],[10.72,11]]:[[-3,5.28],[10.72,11]])guard([[a,y,v],[b,y,v]]);
  for(const z of [-12,0,12])for(const x of [-14,-8,14]){
   if(x===14&&z===0)continue;
   seatBank(x,z,i,5)
  }
  for(const z of [-14,-5,4,13]){
   box(ink,-16.18,y+1.37,z,.68,2.74,.97);
   panel(-15.827,y+1.88,z,.89,.74,Math.PI/2,(i+1)+'F  →|客運月台','#174851');
  }
  const s=i===1?1:-1;
  box(navy,0,y+2.89,-s*15.85,8.9,.99,.22);
  panel(0,y+2.89,-s*15.72,8.8,.962,s===1?0:Math.PI,(i+1)+'F   國道客運   ／   COACHES','#1c414b');
  for(const x of [-9,1,13])for(const z of [-14,14])box(glow,x,y-.37,z,6,.05,.20);
 }
 for(const x of [-15.4,-5.4,13.65])for(const z of [-15.45,-8.5,6.6,14.5]){
  box(cement,x,8.66,z,.65,17.32,.65);
  for(let j=0;j<3;j++){
   obstacles[j].push([x-.33,x+.33,z-.33,z+.33]);
   box(teal,x,H*j+1.48,z,.677,.39,.677);
  }
 }
 for(let j=0;j<3;j++)for(const x of [-15.3,-10,-5,13.7])for(let z=-14;z<17;z+=6)box(glow,x,j*H+5.19,z,.115,.048,4.6);
 box('#d7d9d5',0,17.7,0,35,.5,35);
 for(let k=-16;k<=16;k++)box(k%4===0?glow:'#87969a',k,17.06,0,.085,.35,34);
 for(let z=-16;z<17;z+=4)box(cement,0,16.76,z,34,.38,.35);
 // Ticket desk, information and passenger seating.
 box('#d9ded7',-11.42,2.6,1.5,9.1,5.2,.6);
 box(teal,-11.42,1.69,1.88,8.66,2.64,.19);
 box(oak,-11.42,.53,3.26,8.42,1.06,1.09);box(ink,-11.42,1.09,3.26,8.54,.082,1.17);
 block(-11.42,2.52,9.1,2.72);shadow(-11.42,0,3.7,11,2.1);
 panel(-11.42,3.59,1.82,8.62,.89,0,'售票服務   TICKETS      /      資訊  i','#123543');
 for(let j=0;j<4;j++){
  const x=-14.5+j*2.04;
  panel(x,2.44,2.01,1.47,.61,0,'0'+(j+1),'#ebbb52','#173541');
  box(ink,x,1.38,3.3,.64,.4,.084);box(ink,x,1.2,3.3,.18,.21,.12)
 }
 for(let z of [-12,-9,-5])for(let x of [-13,-8,13])seatBank(x,z,0,4);
 for(let z of [4.5,8.3])seatBank(12.4,z,0,5);
 for(const x of [-7.05,7.15]){
  plant(x,0,11.3,1.48);block(x,11.3,1,1)
 }
 box(navy,0,5.79,8.22,6.08,1.32,.22);
 panel(0,5.79,8.343,6.01,1.29,0,'↑   2F  ·  3F    國道客運    |COACH DEPARTURES     ／     水 湳  SHUINAN','#193745');
 for(let x of [-2.82,2.82])cyl(metal,x,11.87,8.19,.033,10.86);
 for(let x of [-3,0,3])box(gold,x,.014,10.35,2.91,.02,.24);
 for(let z=-12;z<14;z+=.27)box(gold,4.1,.013,z,.24,.02,.22);
 const stairs=[[0,9,-6.6,0,2.9],[8,-6.6,9,H,2.7]];
 function floorAt(x,z,h=0){
  if(!freeAt(x,z,bounds,[]))return null;
  for(const [u,a,b,y,r] of stairs){
   const t=(z-a)/(b-a),dh=t*H+y;
   if(t>=0&&t<=1&&Math.abs(x-u)<r-.31){
    if(Math.abs(dh-h)<.155&&Math.abs(x-u)>.32)return dh;
    if(y===0||h>1)return null
   }
  }
  if(h<.16){
   if(Math.abs(x)<3.17&&z>=-6.89&&z<9)return null;
   return freeAt(x,z,bounds,colliders)?0:null
  }
  const i=Math.round(h/H);
  if(!decks[i]||Math.abs(i*H-h)>.16)return null;
  if(!decks[i].some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d))return null;
  if(z>(i===1?-6.6:-17)&&z<(i===1?17:9)&&x>-3.3&&x<11.3)return null;
  return freeAt(x,z,bounds,obstacles[i])?i*H:null
 }
 const entry=stop('東側入口｜水湳轉運中心','左側為售票服務，前方大階梯可通往樓上候車區。',[-3.58,1.62,16.16],[.1,3.2,.8],75,[-.69,1.62,16.53],[-.53,3.42,.8]);
 hotspots.push(
  stop('一樓｜售票大廳','四座服務窗與資訊標示為示意，未連接售票系統。',[-7.95,1.62,10.2],[-11.4,1.76,3.3]),
  stop('一樓｜市區公車','沿玻璃側廊看停靠區。車輛與月台配置為示意。',[9,1.62,1.6],[18,1.83,-3.1]),
  stop('大階梯｜往二樓','按住前進上樓，中央扶手將梯段分成兩側。',[-1.45,1.62,11.4],[-1.45,6.58,-7.6],69),
  stop('二樓｜候車大廳','在有座椅的一側走向玻璃帷幕，可看見外側客運。',[-11.93,H+1.62,-8.05],[-12.31,H+1.39,3.45],69),
  stop('轉折平台｜往三樓','由二樓平台回轉，沿第二段大階梯向上。',[6.7,H+1.62,-10.7],[6.7,2*H+1.7,10],70),
  stop('三樓｜回望大廳','在欄杆內回望上下交錯的兩段階梯。',[3.4,H*2+1.62,10.31],[.3,6.6,-3.6],76),
  stop('三樓｜窗邊候車','車站層次依公開設計推估，無即時班次或乘車指引。',[-6.97,H*2+1.62,7.8],[-15,H*2+1.37,-3],65)
 );
 return finish(entry,'公共空間示意 · 非實際乘車動線',floorAt)
}
