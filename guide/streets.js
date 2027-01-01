import {itinerary,current,azimuth,advance} from './city-tour.js'
import {supplement} from './links.js'
import {drop,extra,points} from './data.js'
const $=sel=>document.querySelector(sel), canvas=$('#map'),ctx=canvas.getContext('2d',{alpha:false})
const stops=[
 ['A','福科路','福科路 × 黎明路三段','main',3499.15,'沿福科路的兩座橋接進黎明路三段。把滑桿拉到最左側，可從中科端查看整條主線。'],
 ['B','黎明路','黎明路三段北段','main',4465,'從福星北路口往北，接凱旋路與中科路。科湳愛琴橋是另一層的橋梁，未把投影相交處當成路口。'],
 ['C','逢甲','福星路 × 西安街','wu',676.9,'福星路由黎明路接向逢甲路。原本省略的西安街路口已對位，校園內部留在街區路網之外。'],
 ['D','漢翔','漢翔路 × 福星北路','han',790,'沿漢翔路看福星北路的兩個交會點，再到漢翔東路與文華路。僅呈現一般街區。'],
 ['E','水湳','中科路 × 經貿八路','main',6273.01,'經貿八路兩側有開闊街廓，右側為綠美圖方向。地表分色與路緣為示意，部分建物尚缺。'],
 ['F','西安街','西安街接凱旋七路','park',1210,'沿逢甲北側抵達凱旋七路。圖上保留凱旋路兩側各自的路口，繼續到公園旁。'],
 ['G','文華路','逢甲路 × 文華路','market',456.7,'在逢甲路口接文華路南段，北段另由西安街相接。校園與商圈步行空間不畫成車行捷徑。'],
 ['H','福星北','福星北路接福星路','north',620,'由黎明路三段一側看福星北路的道路曲線，經漢翔路、福星北二街往福星路。']
]
const labels=[
 [3533,2484,'福科路口'],[3535,2185,'黎明路三段'],[4175,1960,'西安街口'],[4020,1627,'漢翔路口'],[4281,2272,'逢甲路口'],[4536,290,'黎明路三段口'],[4661,353,'經貿八路口'],[4839,1725,'凱旋路口'],
 [2640,2563,'福安橋'],[2960,2540,'福墩橋'],[3310,2517,'福科路'],[2290,2555,'福科路'],[3557,1518,'福星北路口'],[3561,2102,'福星路口'],[3572,1772,'漢翔路口'],[4165,585,'凱旋路口'],[4176,1573,'漢翔東路口'],[4414,2229,'文華路口'],[4662,1784,'凱旋七路'],[3922,2070,'西安街'],[4312,1955,'文華路'],[4700,392,'中科路'],[4540,2421,'文華路'],[5020,1668,'凱旋東街'],[4366,421,'黎明路三段'],[3714,1009,'黎明路三段'],[3528,2300,'黎明路三段'],[3908,1537,'福星北路'],[3810,1690,'漢翔路'],[3670,1760,'漢翔北街'],[3977,1947,'福星路'],[4175,2320,'逢甲路'],[3775,1854,'福星北二街'],[3422,2575,'福科二路'],[3755,2750,'黎明路三段'],[4950,533,'中科路'],[5175,1554,'中央公園'],[4400,148,'科湳愛琴橋'],[4551,415,'會展中心'],[4722,570,'綠美圖'],[1758,2478,'福科路'],[1080,2388,'福科路'],[605,2471,'福科路'],[76,2582,'東大路口']
]
const SQ=Math.sqrt(.91),clip=(a,b,c)=>Math.max(b,Math.min(c,a)),gap=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])
let db,base,links,paths,blocks,roads,green,ray,ids,at=0,mode=0,scale=1,dx=0,dz=0,active,night=false,tilt=false,prior=false,task=0,drag=null
const surface=$('#road3')
let retired=false,context=null,forgetRenderer,contextLost=false,loading=null
// Keep one context for 2D/3D toggles in this document. End it when leaving the document.
addEventListener('pagehide',()=>{
 retired=true;launchToken++;halt()
 if(task){cancelAnimationFrame(task);task=0}
 viewer?.close();viewer=null
 forgetRenderer?.(surface)
 const gl=context;context=null
 if(gl&&!gl.isContextLost())gl.getExtension('WEBGL_lose_context')?.loseContext()
 surface.dataset.ended=gl?.isContextLost()?'released':'disposed'
 surface.width=surface.height=1
})
addEventListener('pageshow',e=>{if(retired&&e.persisted)location.reload()})
let tours={},launchToken=0
let viewer,show3=false,yaw=0,pitch=0,high=false,gesture
function setView(on){
 show3=on
 if(!on&&!ray?.key){$('#name').textContent=stops[mode][2];$('#summary').textContent=stops[mode][5]}
 surface.hidden=$('#look').hidden=$('#rise').hidden=$('#hint').hidden=$('#onroad').hidden=!on
 $('#tilt').hidden=$('#compare').hidden=$('#plus').hidden=$('#minus').hidden=on
 $('.legend').style.display=on?'none':''
 canvas.style.visibility=on?'hidden':'visible'
 $('#web').ariaPressed=String(on);$('#web').textContent=on?'回地圖':'3D 漫遊'
 if(!on){
  const old=viewer;viewer=null;delete surface.dataset.xyz
  try{old?.close()}catch(error){console.warn('街景釋放',error)}
 }
 schedule()
}
function fallback(error){
 launchToken++;loading=null;gesture=null
 halt();dx=dz=0;setView(false)
 if(!retired)loadControls()
 $('#notice').hidden=false
 $('#notice').textContent='街景無法載入，已保留圖面。可重試 3D 漫遊。'
 console.warn('街景',error)
}
function loadControls(){
 const busy=loading!==null||contextLost
 $('#web').disabled=$('#bridge').disabled=$('#fudun').disabled=busy
 if(!show3)$('#web').textContent=loading!==null?'載入中':'3D 漫遊'
}
function lose(){
 if(retired||contextLost)return
 contextLost=true
 fallback('WebGL context lost')
 $('#notice').textContent='3D 連線中斷，已在原位置切回平面圖。'
 forgetRenderer?.(surface)
}
function canDraw(){
 if(!show3)return true
 try{
  if(!viewer||!context||context.isContextLost()){lose();return false}
  return viewer.ready()
 }catch(error){
  if(context?.isContextLost())lose()
  else fallback(error)
  return false
 }
}
async function open3(bridge){
 if(retired||contextLost||loading!==null)return
 halt();yaw=pitch=dx=dz=0
 if(bridge){high=false;$('#rise').textContent='抬高';select(0);seek(bridge==='fudun'?2940:2518)}
 else if(show3){setView(false);return}
 $('#notice').hidden=true
 if(!viewer){
  const token=launchToken
  loading=token;loadControls()
  const stale=()=>retired||contextLost||token!==launchToken
  try{
   const {walk,forget}=await import('./walk.js?v=city4r')
   if(stale())return
   forgetRenderer=forget
   context=surface.getContext('webgl2',{antialias:true,alpha:false})
   const next=await walk(surface,{db,blocks,green,roads:roads[0]},()=>stale()||context?.isContextLost())
   if(stale()){next?.close();return}
   if(context?.isContextLost()){next?.close();lose();return}
   if(!next)throw Error('無法初始化街景')
   viewer=next
  }catch(e){if(!retired&&token===launchToken)fallback(e);return}
  finally{
   if(loading===token){loading=null;loadControls()}
  }
 }
 prior=false;$('#compare').ariaPressed='false';$('#compare').textContent='看原圖'
 setView(true)
}
surface.onpointerdown=e=>{halt();surface.setPointerCapture(e.pointerId);gesture=[e.clientX,e.clientY,yaw,pitch];schedule()}
surface.onpointermove=e=>{
 if(!gesture||!surface.hasPointerCapture(e.pointerId))return
 yaw=gesture[2]-(e.clientX-gesture[0])*3/surface.clientWidth
 pitch=clip(gesture[3]+(e.clientY-gesture[1])*1.8/surface.clientHeight,-.72,.85);schedule()
}
surface.onlostpointercapture=()=>gesture=null
surface.addEventListener('webglcontextlost',e=>{
 if(!retired){e.preventDefault();lose()}
})
surface.addEventListener('webglcontextrestored',()=>{
 if(retired||!contextLost)return
 contextLost=false;loadControls()
 $('#notice').textContent='3D 已恢復，可從目前位置重進。'
 schedule()
})
$('#rise').onclick=()=>{high=!high;$('#rise').textContent=high?'人視':'抬高';pitch=0;schedule()}

function schedule(){
 if(retired)return
 if(!task)task=requestAnimationFrame(()=>{
  task=0
  // Coalesce dragging and seeking to the newest pose. Never wait on the UI thread.
  if(!canDraw()){if(show3)schedule();return}
  paint()
 })
}
function model(p){
 let len=0,pts=[]
 for(let i=1;i<p.length;i++){
  const a=p[i-1],b=p[i],l=gap(a,b)
  if(l){pts.push({a,b,len,l});len+=l}
 }
 return {len,pts}
}
function sample(p,s){
 let k=p.pts.find(q=>s<=q.len+q.l)||p.pts.at(-1)
 return k.a.map((v,j)=>v+(k.b[j]-v)*clip((s-k.len)/k.l,0,1))
}
function select(i){
 launchToken++;halt()
 yaw=pitch=0;mode=i;const [id,short,name,key,start,story]=stops[i]
 ray=paths[key];ids=links.paths[key];at=start;dx=dz=0;scale=1
 $('#area').textContent=id+'　'+(key==='main'?'中科至水湳':'街區支線')
 $('#name').textContent=name;$('#summary').textContent=story
 document.querySelectorAll('#stops button').forEach((b,j)=>b.ariaPressed=String(i===j))
 if(location.hash!=='#sources')history.replaceState(null,'','#'+id)
 schedule()
}
function bounds(p){
 let x=0,z=0
 for(let q of p){x+=q[0];z+=q[1]}
 const c=[x/p.length,z/p.length]
 return {p,c,r:Math.max(...p.map(q=>gap(q,c)))}
}
function style(c,p,fill,line,w=1,closed=true){
 if(!p.length)return
 c.beginPath();c.moveTo(...p[0]);for(let j=1;j<p.length;j++)c.lineTo(...p[j])
 if(closed)c.closePath()
 if(fill){c.fillStyle=fill;c.fill()}
 if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke()}
}
function dot(c,p,r,fill,line,width){
 c.beginPath();c.arc(...p,r,0,2*Math.PI);c.fillStyle=fill;c.fill()
 if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
}
let mini,miniRay,miniPrior
function overview(point) {
 const target=$('#overview').getContext('2d'),T=([x,z])=>[88+(SQ*x-.3*z)*.093,-71+(.3*x+SQ*z)*.093]
 if(!mini||miniRay!==ray||miniPrior!==prior){
 miniRay=ray;miniPrior=prior
 mini??=document.createElement('canvas');mini.width=600;mini.height=304
 const c=mini.getContext('2d')
 c.fillStyle='#e9f0ed';c.fillRect(0,0,600,304);c.lineCap='round'
 for(const layer of roads[+prior])if(layer.c[1]>-180&&layer.c[0]>-180)style(c,layer.p.map(T),null,'#cbdad7',1.45,false)
 for(const key of ['main','han','park','wu','market','north','east'])style(c,paths[key].line.map(T),null,'#6f93c4',4,false)
 style(c,ray.line.map(T),null,'#00796d',6,false)
 c.fillStyle='#294e56';c.font='600 22px system-ui'
 for(const [text,x,z]of [['中科',42,123],['福科路',168,164],['水湳',458,51],['逢甲',437,290]])c.fillText(text,x,z)
 }
 target.drawImage(mini,0,0)
 const [u,v]=T(point)
 const h=ray.key?azimuth(ray,at):Math.atan2(sample(ray,at+4)[1]-sample(ray,at-3)[1],sample(ray,at+4)[0]-sample(ray,at-3)[0])
 target.save();target.translate(u,v);target.rotate(h+Math.asin(.30))
 style(target,[[19,0],[-11,-10],[-7,0],[-11,10]],'#e46827','#fff',3)
 target.restore()
}
function paint(){
 if(!ray)return
 const W=canvas.clientWidth,H=canvas.clientHeight,R=window.devicePixelRatio||1
 const point=sample(ray,at),x=point[0]+dx,z=point[1]+dz
 let count=0,detail=''
 if(show3){
  try{
   viewer.draw({point,heading:ray.key?azimuth(ray,at):undefined,ahead:sample(ray,at+8),behind:sample(ray,at-5),night,R,W,H,yaw,pitch,high})
  }catch(e){fallback(e);return}
 }else{
 const unit=scale*Math.min(W/500,H/365);const a=tilt?.49:Math.PI/2,f=H*.76,L=f/unit,si=Math.sin(a),co=Math.cos(a),h=H*(tilt?.54:.52)
 if(canvas.width!==Math.round(W*R)||canvas.height!==Math.round(H*R)){canvas.width=Math.round(W*R);canvas.height=Math.round(H*R)}
 const c=ctx;c.setTransform(R,0,0,R,0,0);c.lineJoin='round';c.lineCap='round'
 const flat=p=>[SQ*(p[0]-x)-.30*(p[1]-z),.30*(p[0]-x)+SQ*(p[1]-z)]
 const project=(p,y=0)=>{const [u,v]=flat(p),s=f/Math.max(1,L-v*co-y*si);return [W/2+u*s,h+(v*si-y*co)*s]}
 const T=p=>project(p),H0=tilt?h-f*si/co:0,day=!night
 const visible=q=>{
  const [u,v]=flat(q.c),d=L-co*v,extra=q.r+65
  return d+extra>0&&Math.abs(u)<(d+extra)*W*.55/f+extra&&v>-L*3.8-extra&&v<L+extra
 }
 const accent=day?'#007b71':'#45ebc4',other=day?'#557bbb':'#88b9ff',line=day?'#697f82':'#334f5d'
 c.fillStyle=day?'#eae9df':'#182c34';c.fillRect(0,0,W,H)
 for(const q of green)if(visible(q))style(c,q.p.map(T),day?q.color:(['#85c4dd','#94cede'].includes(q.color)?'#21435e':'#1c4239'))
 const near=roads[+prior].filter(visible)
 for(const [p]of base.landmarks[110])style(c,p.map(T),day?'#a5ada9':'#30404a')
 // Individual faces project both edges; joins are round. A casing is a map symbol, never a lane marking.
 function stroke(q,col,wide,minimum){
  if(!tilt)return style(c,q.p.map(T),null,col,Math.max(minimum,wide*unit),false)
  let prev,prevV
  for(const p of q.p){
   const v=flat(p)[1]
   if(prev&&Math.min(v,prevV)<L&&Math.max(v,prevV)>-4*L){
    const n=Math.max(1,Math.ceil(Math.abs(v-prevV)/(L*.15)))
    let last=T(prev)
    for(let j=1;j<=n;j++){
     let vv=prevV+(v-prevV)*j/n
     const b=T([prev[0]+(p[0]-prev[0])*j/n,prev[1]+(p[1]-prev[1])*j/n])
     if(vv<L*1.1&&vv>-5*L)style(c,[last,b],null,col,Math.max(minimum,wide*f/Math.max(L*.22,L-co*vv)),false)
     last=b
    }
   }
   prev=p;prevV=v
  }
 }
 const buildings=blocks.filter(q=>visible(q)&&!(prior&&q.new))
 if(tilt)for(const q of buildings){
  if(flat(q.c)[1]>L)continue
  style(c,q.p.map(([a,b])=>T([a+q.height*.45,b+q.height*.31])),day?'#21404922':'#06111877')
 }
 for(const q of near)stroke(q,line,q.w+1.9,2.6)
 for(const q of near)stroke(q,tilt?(day?'#879093':'#394c5b'):(day?'#fff':'#374c56'),q.w,1.6)
 const selected=new Set(ids.map(Math.abs))
 if(!prior){
  for(const q of near)if(q.other&&!selected.has(q.index))stroke(q,other,q.w*.46,2.3)
  for(const q of ray.edges||near)if(selected.has(q.index))stroke(q,day?'#e8fff8':'#153037',q.w*.70,5)
  for(const q of ray.edges||near)if(selected.has(q.index))stroke(q,accent,q.w*.49,3.3)
 }
 buildings.sort((a,b)=>flat(a.c)[1]-flat(b.c)[1])
 for(const q of buildings){
  const v=flat(q.c)[1];if(tilt&&(v>L||v< -3.6*L))continue
  const roof=q.p.map(p=>project(p,tilt?q.height:0))
  if(tilt){
   const nearFace=[]
   for(let i=0;i<q.p.length;i++){
    const j=(i+1)%q.p.length,A=T(q.p[i]),B=T(q.p[j])
    const score=flat(q.p[i])[1]+flat(q.p[j])[1]
    nearFace.push({i,j,A,B,score})
   }
   for(const {i,j,A,B} of nearFace.sort((a,b)=>a.score-b.score)){
    let shade=(B[1]-A[1])/(gap(A,B)||1),mid=shade>.1
    const wall=day?(q.new?(mid?'#85a9aa':'#adc4be'):(mid?'#9daeb7':'#becdd1')):(mid?'#304658':'#475969')
    style(c,[A,B,roof[j],roof[i]],wall,day?'#6c878a50':'#273a48',.5)
    const floors=Math.min(19,Math.round(q.height/3.18))
    if(gap(A,B)>10&&gap(roof[i],A)>floors*3.9&&floors>1){
     for(let m=1;m<floors;m++){
      const a=project(q.p[i],q.height*m/floors),b=project(q.p[j],q.height*m/floors)
      style(c,[a,b],null,day?'#45718080':(m+i+q.id)%4===0?'#ffd891':'#203543',day?1.2:1.5,false)
     }
    }
   }
  }
  const fill=day?(q.new?(tilt?'#d3e3df':'#9dbebe'):q.land?'#c3a687':'#ced6db'):(q.new?'#446c75':q.land?'#856e55':'#465766')
  style(c,roof,fill,day?'#849b9e':'#263f50',.7)
 }
 if(tilt){
  const mist=c.createLinearGradient(0,H0,0,H*.39)
  mist.addColorStop(0,day?'#ebf3ef':'#344659');mist.addColorStop(.4,day?'#ecf2efdd':'#344659dd');mist.addColorStop(1,day?'#effafa00':'#30405000')
  c.fillStyle=mist;c.fillRect(0,H0,W,H*.4)
  const sky=c.createLinearGradient(0,0,0,H0)
  sky.addColorStop(0,day?'#94cee3':'#0d213b');sky.addColorStop(1,day?'#ebf3ef':'#344659');c.fillStyle=sky;c.fillRect(0,0,W,H0+.5)
 }
 const on=(p,margin)=>p[0]>=margin&&p[0]<W-margin&&p[1]>Math.max(H0+20,margin)&&p[1]<H-margin
 if(!prior)for(const [id,p,branches,had]of links.junctions){
  let q=T(p)
  if(!had&&on(q,8)&&(!tilt||flat(p)[1]>-2*L&&flat(p)[1]<L)){dot(c,q,4.9,'#ffb345','#754424',1.25);count++}
 }
 let u=T(point)
 const pad=W<500?13:15
 c.font='650 '+pad+'px system-ui';c.textBaseline='middle';c.textAlign='center'
 const boxes=[[0,0,235,61],[W-79,H-175,W,H],[W-78,0,W,78],[0,H-60,120,H],[u[0]-16,u[1]-16,u[0]+16,u[1]+16]]
 const seen=new Set()
 for(const [a,b,t] of labels){
  if(seen.has(t))continue
  const [X,Y]=T([a,b]),w=c.measureText(t).width*.5+6
  if(tilt&&(flat([a,b])[1]<-1.9*L||flat([a,b])[1]>.92*L))continue
  if(X<w+3||X>W-w-3||Y<Math.max(H0+32,45)||Y>H-24)continue
  for(const yy of [Y-23,Y+24]){
   const box=[X-w,yy-13,X+w,yy+13]
   if(boxes.some(([l,b,r,d])=>box[0]<r+5&&box[2]>l-5&&box[1]<d+5&&box[3]>b-5))continue
   boxes.push(box);seen.add(t)
   c.beginPath();c.roundRect(X-w,yy-12,w*2,24,6);c.fillStyle=day?'#fffefaed':'#10252deb';c.fill()
   c.fillStyle=day?'#174850':'#e9f9fa';c.fillText(t,X,yy);break
  }
 }
 if(on(u,0)){dot(c,u,15,'#ed713939');dot(c,u,8,'#ec6b32','white',3);dot(c,u,2,'white')}
 c.fillStyle=day?'#193f46':'#fff';c.fillText('N',W-28,19)
 style(c,[[W-28,31],[W-21,48],[W-28,44],[W-35,48]],day?'#123e45':'#fff')
 if(!tilt){
  const size=[1,2,5,10,20,50,100,200,500,1000].filter(n=>n*unit<85).at(-1)||1
  c.textAlign='left';c.lineWidth=4;c.strokeStyle=day?'#ffffff':'#182c34';c.strokeText(size+' m',16,H-38);c.fillText(size+' m',16,H-38)
  style(c,[[16,H-27],[16,H-22],[16+size*unit,H-22],[16+size*unit,H-27]],null,c.fillStyle,2,false)
 }
 detail=prior?'舊建物':buildings.filter(q=>q.new&&on(T(q.c),0)).length+' 筆新增外廓在視野內'
 }
 let d=at,k=ids.at(-1),piece=ray.key&&current(ray,at)
 if(piece)k=piece.id
 else for(const id of ids){k=id;const len=roads[0][Math.abs(id)].len;if(d<=len)break;d-=len}
 const [,width,title]=db.roads[Math.abs(k)]
 if(show3||piece||ray===paths.main){
  let nearby=stops[mode][2]
  if(ray===paths.main)nearby=at<1580?'福科路西段':at<1840?'永福路口':at<2110?'福安路人行天橋':at<2420?'福科路東段':at<3300?title:at<3650?'福科路 × 黎明路三段':at<4250?'黎明路三段':at<4710?'福星北路口':at<5810?'黎明路三段北段':at<6410?'中科路 × 經貿八路':'經貿八路'
  if(piece){
   nearby=(at>=ray.len?'抵達水湳':title)
   if(piece.leg.path==='north'&&piece.leg.from===2386180264&&title==='福星路')nearby='逢甲北側 · 福星路'
   $('#area').textContent='全程 '+(ray.legs.indexOf(piece.leg)+1)+' / '+ray.legs.length
  }
  // Use the street graph for the two bridge decks, not the span of a neighbourhood.
  const id=Math.abs(k),onMain=piece?piece.leg.path==='main':ray===paths.main
  const approach=onMain&&id===1334&&Math.abs(at-2518)<.6
  if((onMain&&id===1375)||approach)nearby='福安橋'
  if(onMain&&id===1518)nearby='福墩橋'
  if(onMain&&(id===1864||id===1678))nearby='中科路 × 經貿八路'
  $('#name').textContent=nearby
  $('#summary').textContent=nearby==='中科路 × 經貿八路'?'綠美圖行人友善區已公告實施。中科路與經貿八路口改善列入 2027 年規劃，圖中未套用規劃標線。':nearby==='福安橋'?(approach?'福科路橋前視角。':'')+'藍色雙拱、橫梁和斜吊桿依市府影像製作。橋面由兩端地形估算，切換夜景可看光色示意。':nearby==='福墩橋'?'市府登錄為跨港尾仔溪的梁式橋。黃欄、綠柱參照 2020 年側拍，雙側配置為示意。橋長及高程未核。':piece?description(piece):ray===paths.main&&nearby!==stops[mode][2]?'沿福科路、黎明路三段與經貿八路的模型中心線觀察。拖曳可回看街角，按復位恢復前視。':stops[mode][5]
  $('#onroad').textContent=title+'　'+(at/1000).toFixed(2)+' km　·　'+(high?'高視角':'人視')+(nearby==='福墩橋'?' · 橋緣示意':'')
  surface.dataset.station=at.toFixed(3)
  surface.dataset.route=ray.key||stops[mode][3]
  surface.dataset.leg=piece?piece.leg.path:stops[mode][3]
  surface.dataset.local=piece?(piece.leg.local+(at-piece.leg.start)*piece.leg.dir).toFixed(3):at.toFixed(3)
  surface.dataset.direction=String(piece?piece.leg.dir:1)
  surface.dataset.way=String(k)
  surface.dataset.total=ray.len.toFixed(3)
 }
 $('#road').textContent=title;$('#measure').textContent=Math.round(at)+' / '+Math.round(ray.len)+' m'
 $('#station').value=at/ray.len*10000
 document.querySelector('.legend').style.visibility=prior?'hidden':'visible'
 $('#detail').textContent=show3?'街景示意　·　模型路幅 '+width+' m　·　非實測坡度':(prior?'原圖 3299f80　':'更新圖　')+'模型路幅 '+width+' m　·　'+(tilt?'立面示意':'北向圖')+'　·　'+detail
 $('#forward').disabled=at>=ray.len;$('#back').disabled=at<=0
 $('#play').textContent=active?'暫停':at===ray.len?'重看':'沿線看'
 canvas.dataset.station=at.toFixed(2);canvas.dataset.state=[ray.key||stops[mode][0],prior?'before':'after',night?'night':'day',tilt?'oblique':'map'].join('-')
 canvas.dataset.center=[x,z].map(n=>n.toFixed(2)).join(',');canvas.dataset.nodes=count
 overview(point)
}
function description(q){
 const leg=q.leg
 if(at>=ray.len)return '經貿八路抵達。可重看全程，或從上方選擇其他街區。'
 const idx=ray.legs.indexOf(leg),next=ray.legs[idx+1]
 const note=next?'下一段為'+next.name+'。':'沿原圖線往經貿八路。'
 if(leg.path==='main'&&leg.start===0)return '沿街道模型前進，路幅與坡度為示意。'+note
 if(leg.path==='park'||leg.from===2386180264)return '沿逢甲校區北側的公共街道觀察，不進入校園。'+note
 return leg.name+'。'+note+'僅供虛擬導覽。'
}
async function depart(){
 const t=tours[$('#tour').value]
 if(!t||$('#web').disabled)return
 const token=++launchToken
 halt();yaw=pitch=dx=dz=0;high=false;scale=1;mode=0;at=0
 ray=t;ids=t.edges.map(e=>e.id)
 $('#rise').textContent='抬高'
 document.querySelectorAll('#stops button').forEach(b=>b.ariaPressed='false')
 history.replaceState(null,'','#city-'+ray.key)
 $('#depart').disabled=true
 try{
  if(!show3){schedule();await open3(false)}
  if(token!==launchToken||retired||!show3||t!==ray)return
  schedule()
  run()
 }finally{$('#depart').disabled=false}
}
function halt(){
 if(active)cancelAnimationFrame(active)
 active=0
 if(show3)$('#play').textContent=at===ray.len?'重看':'沿線看'
}
function seek(s){if(Math.abs(s-at)>12)yaw=pitch=0;at=clip(s,0,ray.len);dx=dz=0;schedule()}
function run(){
 if(active){halt();schedule();return}
 if(at>=ray.len)at=0
 if(!ray.key)yaw=pitch=0
 let last=0
 schedule()
 function tick(now){
  if(!last)last=now
  if(!task&&now-last>=(show3?15:60)&&canDraw()){
   const seconds=(now-last)/1000
   const speed=Number($('#pace').value)
   at=show3?advance(ray,at,seconds,speed):Math.min(ray.len,at+Math.min(seconds,.15)*75)
   dx=dz=0;last=now
   if(at>=ray.len)active=0
   paint()
  }
  if(active)active=requestAnimationFrame(tick)
 }
 active=requestAnimationFrame(tick)
}
async function boot(){
 const response=await fetch('../streets17.json')
 if(!response.ok)throw Error('原街圖無法取得')
 base=await response.json();db=await supplement(base.roads);links=db.link
 paths=Object.fromEntries(Object.entries(db.paths).map(([k,p])=>[k,{line:p,...model(p)}]))
 const mapRoad=([p,w,n],i)=>({...bounds(p),w,index:i,other:Object.hasOwn(links.ways,i),len:model(p).len})
 roads=[db.roads.map(mapRoad),base.roads.map(mapRoad)]
 const mass=([p,height],id)=>({...bounds(p),height,id})
 blocks=[...base.lots.map(mass).filter(q=>!drop.includes(q.id)),...Object.entries({...base.landmarks,...extra}).filter(([k])=>k!=='110').flatMap(([k,b])=>b.map((m,i)=>({...mass(m,i),land:+k||true}))),...db.lots.map((b,i)=>({...mass(b,i),new:true}))]
 green=base.green.map(([p,color])=>({...bounds(p),color}))
 for(const [i,[id,title]] of stops.entries()){
  const b=document.createElement('button'),code=document.createElement('b');code.textContent=id;b.append(code,title);b.id='zone-'+id;b.onclick=()=>select(i);$('#stops').append(b)
 }
 for(const [sel,toggle]of [['#tilt',()=>tilt=!tilt],['#night',()=>night=!night],['#compare',()=>prior=!prior]]){
  const b=$(sel);b.onclick=()=>{halt();b.ariaPressed=String(toggle());$('#compare').textContent=prior?'看更新':'看原圖';schedule()}
 }
 try{
  for(const key of ['direct','via','loop']){
   const t=itinerary(db,key)
   t.edges=t.edges.map(edge=>({...edge,index:Math.abs(edge.id),w:db.roads[Math.abs(edge.id)][1]}))
   tours[key]=t
  }
  $('#depart').disabled=false;$('#depart').onclick=depart
 }catch(e){$('#it-note').textContent='連續導覽缺少接點，保留原街區。';console.warn(e)}
 $('#play').onclick=run
 $('#station').oninput=e=>{halt();seek(ray.len*e.target.value/10000)}
 $('#back').onclick=()=>{halt();seek(at-50)};$('#forward').onclick=()=>{halt();seek(at+50)}
 const zoom=n=>{scale=clip(scale*n,.23,3.6);schedule()}
 $('#plus').onclick=()=>zoom(1.4);$('#minus').onclick=()=>zoom(1/1.4)
 $('#look').onclick=()=>{
  halt()
  const s=$('#look').textContent==='看會展'?6250:6330
  select(4);seek(s)
  const target=at<6300?[4540,395]:[4720,491],p=sample(ray,at),a=sample(ray,at+8),b=sample(ray,at-5)
  yaw=Math.atan2(target[1]-p[1],target[0]-p[0])-Math.atan2(a[1]-b[1],a[0]-b[0])
  $('#look').textContent=at<6300?'看綠美圖':'看會展';pitch=.202;high=false;$('#rise').textContent='抬高';schedule()
 }
 $('#locate').onclick=()=>{halt();yaw=pitch=dx=dz=0;scale=1;schedule()}
 canvas.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.18:1/1.18)}
 canvas.onpointerdown=e=>{halt();canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,dx,dz];schedule()}
 canvas.onpointermove=e=>{
  if(!drag||!canvas.hasPointerCapture(e.pointerId))return
  const s=scale*Math.min(canvas.clientWidth/500,canvas.clientHeight/365),X=(e.clientX-drag[0])/s,Z=(e.clientY-drag[1])/s/(tilt?.47:1)
  dx=clip(drag[2]-SQ*X-.30*Z,-850,850);dz=clip(drag[3]+.30*X-SQ*Z,-850,850);schedule()
 }
 canvas.onlostpointercapture=()=>drag=null
 canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();halt();seek(at+(e.key==='ArrowLeft'?-50:50))}}
 document.addEventListener('visibilitychange',()=>{if(document.hidden){halt();schedule()}})
 surface.onkeydown=canvas.onkeydown
 $('#web').onclick=()=>open3(false)
 $('#bridge').onclick=()=>open3(true)
 $('#fudun').onclick=()=>open3('fudun')
 $('#web').disabled=$('#bridge').disabled=$('#fudun').disabled=false
 const pick=()=>{
  const key=location.hash.slice(6)
  if(location.hash.startsWith('#city-')&&tours[key]){
   $('#tour').value=key;depart();return
  }
  select(Math.max(0,stops.findIndex(s=>s[0]===location.hash.slice(1))))
 }
 addEventListener('hashchange',pick);new ResizeObserver(schedule).observe(canvas)
 $('#wait').hidden=true
 if(location.hash==='#sources')$('#sources').open=true
 const launch=new URLSearchParams(location.search).get('bridge')
 pick()
 if(!ray.key&&(launch==='fudun'||launch==='fuan'))await open3(launch)
}
boot().catch(e=>{console.error(e);$('#wait').textContent='街圖未能完整載入。請重新整理，或由上方返回分流導覽。'})
