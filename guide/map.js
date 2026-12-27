import {points,footprints,promenades,loop,drop,extra} from './data.js'
const layers=[]
export function prepare({roads,lots,green,landmarks}){
 if(layers.length)throw Error('duplicate load')
 lots=lots.filter((_,i)=>!drop.includes(i))
 Object.assign(landmarks,extra)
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
 for(let [poly,color] of green)line(group(color),poly)
 for(const p of promenades)line(group('#f3e5c3',4.8),p,false)
 for(let pass of [0,1,2]){
  const paths=new Map()
  for(let [poly,w,name] of roads){
   if(pass===2&&(!name||w<10))continue
   if(!paths.has(w))paths.set(w,group(['#cdd5cf','#fff','#f8dc95'][pass],[w+1.5,w,w*.30][pass]))
   line(paths.get(w),poly,false)
  }
 }
 line(group('#278b7a',4.3),loop,false)
 const blocks=group('#cdd7dc')
 for(let [poly,h] of lots){line(blocks,poly)}
 for(let [id,list] of Object.entries(landmarks)){
  let path=group(({YouBike:'#de8a22',水湳:'#c6b09b',醫院:'#dd9da3',道路:'#dbc588',星巴克:'#42816a',全家:'#3688bd','7-ELEVEN':'#e88743',麥當勞:'#d75346',商場:'#d6ae74'})[points[id]?.brand]||([46,48].includes(+id)?'#89b974':'#aabfd1'),0,+id)
  for(let [poly,h] of list){line(path,poly)}
 }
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
   if(layer.id===110)ctx.globalAlpha=layer.id===id?.46:.15
   ctx.fillStyle=layer.id===id?'#80b5ff':color;ctx.fill(path)
   if(layer.id>=0&&!mini){ctx.lineWidth=Math.min(2,1.3/s);ctx.strokeStyle=layer.id===id?'#2664dd':'#839bb2';ctx.stroke(path)}
   if(layer.id===110)ctx.globalAlpha=1
  }
 }
 ctx.restore()
}
const streetNames=[
 [2777,2553,'福科路',-.07],[3830,-113,'廣福陸橋',-.04],[4305,47,'科湳愛琴橋',.81],[4944,563,'中科路',.56],[5300,1166,'經貿路一段',1.14],[3597,2681,'黎明路三段',1.28],[5060,763,'月牙灣',-.35],[4812,1112,'中央公園',1.2],
 [51,3280,'約農路',-1.46],[420,3408,'力行路',-.14],[-259,3663,'文理大道',-.02],[1640,2160,'西屯路三段',.14],
 [310,1793,'國祥街',-1.455],[256,1740,'國安二路',.045],[777,-236,'科雅路',-1.55],[643,-318,'科雅一路',.059],
 [91,1520,'東大路一段',-1.52],[84,2280,'東大路一段',-1.56],[440,654,'科園路'],[423,1892,'國安一路',.125],[860,1941,'國安一路',.102],[852,2494,'福順路',-.225],[1069,2019,'福林路',1.42],[753,2059,'西屯路三段',.13],
 [740,2433,'福科路',-.215],[750,2565,'福順路',-.215],[1470,2592,'福順路',.155],[469,2886,'臺灣大道四段',-.57],[1430,2771,'臺灣大道四段',.18],
 [1136,2342,'福科路526巷',-1.52],[1074,2225,'福林路',-1.49],[1450,-69,'中科路',-.05],[568,1832,'玉門路',-1.49],[734,1807,'國安二路',.06],[472,3110,'東海南路',-1.55]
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
 let roads=[['M75 -1740 V-630',27],['M693 -45 H766',22],['M-630 -162 H-276 C-149 -150 -178 -12 -115 -12 Q-50 -12 -50 36 V257 Q-50 299 -7 299 H75',14],['M526 -1600 V-44 M75 -638 H526',20],['M707 -44 V653 M-88 299 V1600 M-630 538 H-88',16]]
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
  // Campus overlays retain the same orientation and scale as the 3D tracks.
  for(const [x,z,a,r,l,c] of [[895.5,2130.1,.053,26.54,28,'#d48366'],[134.2,1787,.099,21.31,59,'#619980'],[713,1424,.218,23.57,52.83,'#ce715e']]){
   ctx.save();ctx.translate(x,z);ctx.rotate(a)
   for(let i=0;i<=4;i++){const u=r-i*1.45;rect(-u,-u-l/2,u*2,u*2+l,i===4?'#97c87a':c,u)
    if(i&&s>.92){ctx.strokeStyle='#ffffffa0';ctx.lineWidth=.35;ctx.stroke()}}
   ctx.restore()
  }
  for(const [x,z,a,n,c,gap] of [[967.3,2113.7,.048,3,'#77ac94',16.03],[200.24,1799,.109,2,'#639fc5',18.9]]){
   ctx.save();ctx.translate(x,z);ctx.rotate(a)
   for(let j=0;j<n;j++){
    let u=(j-(n-1)/2)*gap
    rect(u-7.5,-14,15,28,c);ctx.strokeStyle='#fff';ctx.lineWidth=.32;ctx.stroke()
    rect(u-7.5,-.19,15,.38,'#ffffff');ctx.beginPath();ctx.arc(u,0,1.8,0,Math.PI*2);ctx.stroke()
   }ctx.restore()
  }
  if(s>1.25){
   for(const l of [[1022,2117,'力行館'],[966,2159,'慎思樓'],[1007,2193,'行政樓',-1.049],[973,2219,'弘道樓',-.314],[896,2203,'生態池'],[895,2130,'操場'],[135,1787,'跑道'],[202,1799,'球場'],[268,1802,'教學樓',-1.46],[713,1423,'田徑場'],[771,1508,'教學樓',.217],[700,-251,'北棟'],[679,-179,'南棟'],[771,-83,'紅環']])label(...l)
  }
  function label(x,z,str,a=0){ctx.save();ctx.translate(x,z);ctx.rotate(a);ctx.scale(1/s,1/s);ctx.font='600 13px Arial, sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='white';ctx.strokeText(str,0,4);ctx.fillStyle='#667581';ctx.fillText(str,0,4);ctx.restore()}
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
