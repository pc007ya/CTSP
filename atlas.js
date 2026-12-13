// East to the right, along Dongda Road towards the top. Local model metres.
export const points=[
 {name:'巨大集團全球總部',short:'巨大集團總部',kind:'企業總部',icon:'tower',x:18,z:21,y:78,r:216,a:1.93,e:.273,copy:'從東大路仰望，銀白外牆逐層退縮。沿著弧形裙樓繞行，可以看見斜切的屋冠與深藍窗帶。'},
 {name:'自行車文化探索館',kind:'文化地標',icon:'bike',x:24,z:108,y:22,r:120,a:1.08,e:.31,copy:'總部南側的白色展館，以互動展覽介紹自行車文化。從空中俯瞰，弧形屋頂圍出一道細長天窗。'},
 {name:'台積電十五 B 廠',short:'台積電 15B',kind:'半導體',icon:'chip',x:-213,z:167,y:50,r:505,a:2.26,e:.48,copy:'跨過新科路，五期廠房的黃綠格柵映入眼簾。沿立面向北看，弧形辦公棟與後排廠房相互交疊。'},
 {name:'台積電十五 A 廠',short:'台積電 15A',kind:'半導體',icon:'chip',x:308,z:-305,y:46,r:555,a:-.86,e:.47,copy:'從中科路口望向科雅六路，兩座淺灰廠房前後錯開。轉動視角，看看辦公棟如何沿街角轉彎。'},
 {name:'友達光電台中廠',short:'友達光電',kind:'光電產業',icon:'screen',x:318,z:209,y:34,r:589,a:-2.36,e:.6,copy:'東大路另一側是友達光電。這片街廓以簡化量體呈現，從空中可以比較面板廠與總部的建築尺度。'}
]
export const footprints=[
[[14,0,29,44],[1,13,28,30],[14,43,28,34],[9,62,26,20]],
[[3,83,43,51]],
[[-319,76,198,214],[-584,-51,211,211],[-584,181,211,212],[-298,308,114,62],[-541,415,128,64],[-543,-140,142,64]],
[[198,-360,181,207],[278,-600,185,209],[178,-542,70,140],[392,-309,43,118]],
[[196,12,231,87],[176,130,75,217],[277,184,148,135],[263,376,199,210],[485,206,211,391]]
]
export function drawMap(ctx,w,h,cx,cz,s,id,mini=false,cam=null){
 ctx.save();ctx.scale(ctx.canvas.width/w,ctx.canvas.height/h)
 ctx.fillStyle='#e3eddc';ctx.fillRect(0,0,w,h)
 ctx.translate(w/2,h/2);ctx.scale(s,s);ctx.translate(-cx,-cz)
 const rect=(x,z,b,d,color,r=0)=>{ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,z,b,d,r);ctx.fill()}
 const path=(p,color,width)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(new Path2D(p))}
 for(let x=-2250;x<2200;x+=230)for(let z=-2160;z<2000;z+=195){
  if(x>-980&&x<820&&z>-1050&&z<770)continue
  rect(x,z,212,178,'#cfe3cc',9)
 }
 rect(-606,-153,494,658,'#eff0ee',20);rect(163,-621,322,506,'#efefeb',12);rect(169,-10,533,632,'#efefeb',12)
 rect(-2,-7,51,157,'#f6f3ed',5)
 rect(-57,-733,105,667,'#c3e1bf',10)
 rect(94,-750,65,1490,'#b6dbb4',8);rect(-102,41,47,252,'#bfdfb8',5)
 rect(49,-17,7,161,'#9acedf')
 if(!mini){
  let seed=36
  const rng=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
  const grove=(x,z,b,h,n)=>{for(let i=0;i<n;i++){
   const xx=x+b*rng(),zz=z+h*rng(),r=3+5*rng()
   if(Math.abs(xx-cx)*s>w/2+14||Math.abs(zz-cz)*s>ctx.canvas.height/2+14)continue
   rect(xx,zz,r*2,r*2,rng()>.5?'#b2d4ac':'#c2e0bf',r)
  }}
  grove(100,-810,45,745,420);grove(100,-9,45,810,420);grove(-102,48,30,230,85);grove(-350,-750,315,530,315);grove(-630,-700,240,460,152)
 }
 let roads=[['M75 -1740 V1820',27],['M-166 -44 H1612',22],['M-630 -162 H-276 C-149 -150 -178 -12 -115 -12 Q-50 -12 -50 36 V257 Q-50 299 -7 299 H75',14],['M526 -1600 V-44 M75 -638 H526',20],['M707 -44 V1600 M-88 299 V1600 M-630 538 H-88',16]]
 for(let [d,t] of roads)path(d,'#c6d2cc',t+2)
 for(let [d,t] of roads)path(d,'#fff',t)
 path(roads[0][0],'#f8dc95',5);path(roads[1][0],'#f8dc95',4)
 footprints.forEach((areas,j)=>{
  const selected=j===id
  for(let [x,z,b,d] of areas){
   rect(x+2,z+3,b,d,'#afbdc6',4)
   rect(x,z,b,d,selected?'#91b9fc':'#c5d0db',4)
   rect(x+1.6,z+1.6,b-3.2,d-3.2,selected?'#b5d4ff':'#d9e1e8',3)
   if(b>130)for(let k=0;k<4;k++)rect(x+10+k*b*.235,z+9,b*.174,d-18,selected?'#a4c7ff':'#cdd8e2',2)
  }
 })
 path('M-182 67 V42 C-182 -12 -264 30 -264 -35 V-50 Q-264 -77 -293 -77 H-312',id===2?'#86b3fa':'#c0cfdb',24)
 path('M319 -143 H416 Q449 -143 449 -176 V-291',id===3?'#86b3fa':'#c0cfdb',21)
 if(!mini){
  function label(x,z,str,a=0){ctx.save();ctx.translate(x,z);ctx.rotate(a);ctx.scale(1/s,1/s);ctx.font='600 13px system-ui';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='white';ctx.strokeText(str,0,4);ctx.fillStyle='#667581';ctx.fillText(str,0,4);ctx.restore()}
  for(let z=-660;z<=720;z+=Math.max(160,330/s))label(75,z,'東 大 路',-Math.PI/2)
  label(320,-44,'中 科 路');label(-50,180,'新 科 路',-Math.PI/2);label(526,-388,'科 雅 六 路',-Math.PI/2)
 }else{
  points.forEach((p,j)=>{ctx.beginPath();ctx.arc(p.x,p.z,(j===id?4:2.3)/s,0,7);ctx.fillStyle=j===id?'#1345d5':'#718bb0';ctx.fill()})
  ctx.translate(cam.x,cam.z);ctx.rotate(-cam.a);ctx.scale(1/s,1/s)
  ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,36,-2.15,-1);ctx.closePath();ctx.fillStyle='#2563ef45';ctx.fill()
  path('M0 -9 L7 7 L0 4 L-7 7Z','#fff',3);ctx.fillStyle='#1958ed';ctx.fill(new Path2D('M0 -9 L7 7 L0 4 L-7 7Z'))
 }
 ctx.restore()
}
