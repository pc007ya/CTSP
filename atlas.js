// East to the right, along Dongda Road towards the top. Local model metres.
export const points=[
 {name:'巨大集團全球總部',short:'巨大集團總部',kind:'企業總部',icon:'tower',x:18,z:21,y:78,r:216,a:1.93,e:.273,copy:'從東大路仰望，銀白外牆逐層退縮。沿著弧形裙樓繞行，可以看見斜切的屋冠與深藍窗帶。'},
 {name:'自行車文化探索館',kind:'文化地標',icon:'bike',x:24,z:108,y:22,r:120,a:1.08,e:.31,copy:'總部南側的白色展館，以互動展覽介紹自行車文化。從空中俯瞰，弧形屋頂圍出一道細長天窗。'},
 {name:'台積電十五 B 廠',short:'台積電 15B',kind:'半導體',icon:'chip',x:-213,z:167,y:50,r:505,a:2.26,e:.48,copy:'跨過新科路，五期廠房的黃綠格柵映入眼簾。沿立面向北看，弧形辦公棟與後排廠房相互交疊。'},
 {name:'台積電十五 A 廠',short:'台積電 15A',kind:'半導體',icon:'chip',x:308,z:-305,y:46,r:555,a:-.86,e:.47,copy:'從中科路口望向科雅六路，兩座淺灰廠房前後錯開。轉動視角，看看辦公棟如何沿街角轉彎。'},
 {name:'友達光電台中廠',short:'友達光電',kind:'光電產業',icon:'screen',x:318,z:209,y:34,r:589,a:-2.36,e:.6,copy:'東大路另一側是友達光電。這片街廓以簡化量體呈現，從空中可以比較面板廠與總部的建築尺度。'}
,
 {name:'台灣康寧台中廠',short:'台灣康寧',kind:'顯示玻璃',icon:'factory',x:901,z:991,y:40,r:315,a:1.62,e:.074,copy:'科園路 1 號。從山下往西看，東側大門外有三支旗桿。圓柱托起長雨棚，左側是玻璃梯塔，右上方有 CORNING 字樣。'},
 {name:'米平方商場',short:'米平方',kind:'商業空間',icon:'shop',x:624,z:1873,y:17,r:69,a:-.29,e:.46,copy:'國安一路與玉門路口。從紅色 M 進入開放中庭，兩側的玻璃立面、露台與連橋圍出一座戶外客廳。'},
 {name:'國聚之赫',kind:'住宅建築',icon:'tower',x:1022,z:2496,y:55,r:104,a:.288,e:-.088,copy:'福順路 566、568 號。兩道白框沿著折面玻璃上升，銅橘色直條在不同樓層交錯。從側面看，屋頂白框延伸成挑空構架。'},
 {name:'國聚之悅',kind:'住宅建築',icon:'tower',x:1111,z:2314,y:51,r:101,a:1.57,e:-.089,copy:'福科路 526 巷 1、3 號。巷子西側的 A、B 棟以折線飾帶、格柵陽台和開放屋冠相互呼應。弧形雨棚下是社區入口。'},
 {name:'家樂福西屯店',short:'家樂福',kind:'量販商場',icon:'shop',x:1175,z:2634,y:25,r:137,a:.36,e:.265,copy:'臺灣大道四段 1086 號，現為萬家福量販。模型保留家樂福時期的街角招牌、紅色雨棚與大型廣告牆。'},
 {name:'臺中榮民總醫院',short:'臺中榮總',kind:'醫療院區',icon:'hospital',x:131,z:2994,y:36,r:209,a:.84,e:.28,copy:'臺灣大道四段 1650 號。從主入口看門診大樓的弧形轉角，再升高視角，沿著空橋看向後方醫療大樓。'}

]
export const footprints=[
[[14,0,29,44],[1,13,28,30],[14,43,28,34],[9,62,26,20]],
[[3,83,43,51]],
[[-319,76,198,214],[-584,-51,211,211],[-584,181,211,212],[-298,308,114,62],[-541,415,128,64],[-543,-140,142,64]],
[[198,-360,181,207],[278,-600,185,209],[178,-542,70,140],[392,-309,43,118]],
[[196,12,231,87],[176,130,75,217],[277,184,148,135],[263,376,199,210],[485,206,211,391]]
]
// Precompile the cartographic layers once, shared by the map and locator.
let layers=[],buildingGrid=new Map()
const cell=(x,z)=>Math.floor(x/80)+100*Math.floor(z/80)
export async function loadDistrict(){
 const response=await fetch('./streets4.json')
 if(!response.ok)throw new Error('District data unavailable')
 const {roads,lots,green,landmarks}=await response.json()
 const group=(color,width=0,id=-1)=>{
  const path=new Path2D()
  layers.push({path,color,width,id})
  return path
 }
 function line(path,poly,close=true){
  path.moveTo(...poly[0])
  for(let j=1;j<poly.length;j++)path.lineTo(...poly[j])
  if(close)path.closePath()
 }
 function index(poly,h,id){
  let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity
  for(let [x,z] of poly){a=Math.min(a,x);b=Math.min(b,z);c=Math.max(c,x);d=Math.max(d,z)}
  for(let x=a-4;x<c+84;x+=80)for(let z=b-4;z<d+84;z+=80){
   let k=cell(x,z)
   if(!buildingGrid.has(k))buildingGrid.set(k,[])
   buildingGrid.get(k).push({poly,h,id})
  }
 }
 for(let [poly,color] of green)line(group(color),poly)
 for(let pass of [0,1,2]){
  const paths=new Map()
  for(let [poly,w,name] of roads){
   if(pass===2&&(!name||w<10))continue
   if(!paths.has(w))paths.set(w,group(['#cdd5cf','#fff','#f8dc95'][pass],[w+1.5,w,w*.30][pass]))
   line(paths.get(w),poly,false)
  }
 }
 const blocks=group('#cdd7dc')
 for(let [poly,h] of lots){line(blocks,poly);index(poly,h,-1)}
 for(let [id,list] of Object.entries(landmarks)){
  let path=group('#aabfd1',0,+id)
  for(let [poly,h] of list){line(path,poly);index(poly,h,+id)}
 }
}
function inside(poly,x,z){
 let hit=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [a,b]=poly[i],[c,d]=poly[j]
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
 }
 return hit
}
export function locate(x,z){
 for(let b of buildingGrid.get(cell(x,z))||[])if(b.id>=0&&inside(b.poly,x,z))return b.id
 // The entrance plazas and courtyards also belong to their complexes.
 for(let i of [6,7,8]){
  const p=points[i]
  if(Math.abs(x-p.x)<(i===8?22:12)&&Math.abs(z-p.z)<(i===8?16:15))return i
 }
 return -1
}
export function clearance(x,z){
 let height=3
 for(let b of buildingGrid.get(cell(x,z))||[]){
  if(inside(b.poly,x,z)||inside(b.poly,x+2,z)||inside(b.poly,x-2,z)||inside(b.poly,x,z+2)||inside(b.poly,x,z-2))
   height=Math.max(height,b.h+5)
 }
 return height
}
function district(ctx,id,mini,s){
 ctx.save()
 ctx.lineJoin='round';ctx.lineCap='round'
 for(let layer of layers){
  const {path,color,width}=layer
  if(width){
   if(mini&&width<8)continue
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(path)
  }else{
   ctx.fillStyle=layer.id===id?'#80b5ff':color;ctx.fill(path)
   if(layer.id>=0&&!mini){ctx.lineWidth=Math.min(2,1.3/s);ctx.strokeStyle=layer.id===id?'#2664dd':'#839bb2';ctx.stroke(path)}
  }
 }
 ctx.restore()
}
const streetNames=[
 [91,1520,'東大路一段',-1.52],[84,2280,'東大路一段',-1.56],[440,654,'科園路'],[423,1892,'國安一路',.125],[753,2059,'西屯路三段',.13],
 [740,2433,'福科路',-.215],[750,2565,'福順路',-.215],[1470,2592,'福順路',.155],[469,2886,'臺灣大道四段',-.57],[1430,2771,'臺灣大道四段',.18],
 [1136,2342,'福科路526巷',-1.52],[1074,2225,'福林路',-1.49],[1450,-69,'中科路',-.05],[577,1742,'玉門路',-1.49]
]

export function drawMap(ctx,w,h,cx,cz,s,id,mini=false,cam=null){
 ctx.save();ctx.scale(ctx.canvas.width/w,ctx.canvas.height/h)
 ctx.fillStyle='#e3eddc';ctx.fillRect(0,0,w,h)
 ctx.translate(w/2,h/2);ctx.scale(s,s);ctx.translate(-cx,-cz)
 const rect=(x,z,b,d,color,r=0)=>{ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,z,b,d,r);ctx.fill()}
 const path=(p,color,width)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(new Path2D(p))}
 rect(-606,-153,494,658,'#eff0ee',20);rect(163,-621,322,506,'#efefeb',12);rect(169,-10,533,632,'#efefeb',12)
 rect(-2,-7,51,157,'#f6f3ed',5)
 rect(-57,-733,105,667,'#c3e1bf',10)
 rect(94,-750,65,1370,'#b6dbb4',8);rect(-102,41,47,252,'#bfdfb8',5)
 rect(49,-17,7,161,'#9acedf')
 if(!mini){
  let seed=36
  const rng=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
  const grove=(x,z,b,h,n)=>{for(let i=0;i<n;i++){
   const xx=x+b*rng(),zz=z+h*rng(),r=3+5*rng()
   if(Math.abs(xx-cx)*s>w/2+14||Math.abs(zz-cz)*s>ctx.canvas.height/2+14)continue
   rect(xx,zz,r*2,r*2,rng()>.5?'#b2d4ac':'#c2e0bf',r)
  }}
  grove(100,-810,45,745,420);grove(100,-9,45,627,420);grove(-102,48,30,230,85);grove(-350,-750,315,530,315);grove(-630,-700,240,460,152)
 }
 let roads=[['M75 -1740 V457',27],['M-166 -44 H682',22],['M-630 -162 H-276 C-149 -150 -178 -12 -115 -12 Q-50 -12 -50 36 V257 Q-50 299 -7 299 H75',14],['M526 -1600 V-44 M75 -638 H526',20],['M707 -44 V653 M-88 299 V1600 M-630 538 H-88',16]]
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
 district(ctx,id,mini,s)
 if(!mini){
  function label(x,z,str,a=0){ctx.save();ctx.translate(x,z);ctx.rotate(a);ctx.scale(1/s,1/s);ctx.font='600 13px system-ui';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='white';ctx.strokeText(str,0,4);ctx.fillStyle='#667581';ctx.fillText(str,0,4);ctx.restore()}
  if(s>.32)for(let q of streetNames)label(...q)
  if(s>.32)for(let z=-660;z<=720;z+=Math.max(160,330/s))label(75,z,'東 大 路',-Math.PI/2)
  if(s>.32){label(320,-44,'中 科 路');label(-50,180,'新 科 路',-Math.PI/2);label(526,-388,'科 雅 六 路',-Math.PI/2)}
 }else{
  points.forEach((p,j)=>{ctx.beginPath();ctx.arc(p.x,p.z,(j===id?4:2.3)/s,0,7);ctx.fillStyle=j===id?'#1345d5':'#718bb0';ctx.fill()})
  ctx.translate(cam.x,cam.z);ctx.rotate(-cam.a);ctx.scale(1/s,1/s)
  ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,36,-2.15,-1);ctx.closePath();ctx.fillStyle='#2563ef45';ctx.fill()
  path('M0 -9 L7 7 L0 4 L-7 7Z','#fff',3);ctx.fillStyle='#1958ed';ctx.fill(new Path2D('M0 -9 L7 7 L0 4 L-7 7Z'))
 }
 ctx.restore()
}
