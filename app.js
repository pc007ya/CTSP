import {icon} from './icons.js'
import {points,footprints,drawMap} from './atlas.js?v=2'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,f)=>a+(b-a)*f,lerpAngle=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t
const world=$('#world'),plan=$('#plan'),map=plan.getContext('2d'),mini=$('#mini').getContext('2d'),panel=$('#panel'),pad=$('#stick')
const phone=()=>innerWidth<751&&innerHeight>530

let mode='orbit',selected=0,showPins=true,view,ready=false,flight,seenMinimap=0
let path=null,touring=false,elapsed=0,time=0,t0=0,dirty=true,alertId,zoom=1,px=0,pz=0,cam={},keys={},joy=[0,0],touches=new Map(),moved=false
function standard(i){
 let p=points[i],n=phone()
 return {x:p.x,y:p.y*(i===0?.39:.46),z:p.z+(i===0?10:0),a:p.a,e:p.e,r:p.r*(n?(i<2?1.27:1.71):1)}
}
let o=standard(0)
function orbitCam(){
 let {x,y,z,a,e,r}=o
 return {x:x+r*Math.sin(a)*Math.cos(e),z:z+r*Math.cos(a)*Math.cos(e),y:y+r*Math.sin(e),a,e:e+(phone()?.045:0)}
}
function say(msg){let t=$('#toast');clearTimeout(alertId);t.innerText=msg;t.classList.add('show');alertId=setTimeout(()=>t.classList.remove('show'),2800)}
function bounds(){px=clamp(px,-720,757);pz=clamp(pz,-730,743);zoom=clamp(zoom,Math.min(innerWidth/1650,innerHeight/1600),6)}
function resize(){
 let w=innerWidth,h=innerHeight,k=Math.min(2,devicePixelRatio)
 plan.width=w*k;plan.height=h*k;view?.resize(w,h)
 bounds();dirty=true
}
addEventListener('resize',resize)
all('[data-i]').forEach(n=>n.outerHTML=icon(n.dataset.i))
const pins=points.map((p,i)=>{
 let el=document.createElement('button');el.className='pin';el.innerHTML=icon(p.icon)+(p.short||p.name)
 el.onclick=()=>choose(i);$('#pins').append(el);return el
})
function card(){
 const p=points[selected]
 $('#category').textContent='臺中園區 · '+p.kind;$('#name').textContent=p.name;$('#description').textContent=p.copy
 $('#num').textContent='0'+(selected+1)
 pins.forEach((el,i)=>el.classList.toggle('selected',selected===i))
}
function moveTo(dest,seconds=1.32){
 path={from:{...o},dest,sec:seconds,t:0,lift:Math.min(280,Math.hypot(o.x-dest.x,o.z-dest.z)*.27)}
}
function stop(){
 touring=false;path=null;$('#tour').innerHTML=icon('play')+'開始導覽';$('#progress').style.width='0%'
}
function setMode(next){
 if(!ready&&next!=='map'){say('此裝置目前使用 2D 地圖');return}
 if(next===mode)return
 stop();touches.clear();keys={};resetPad()
 if(next==='map'){
  let p=mode==='fly'?flight:o
  px=p.x;pz=p.z;zoom=Math.min(innerWidth,innerHeight)/Math.max(550,mode==='fly'?650:Math.max(o.r*1.6,phone()?950:1110));bounds()
 }else if(mode==='map'){
  o.x=px;o.z=pz;o.r=clamp(Math.min(innerWidth,innerHeight)/zoom*.85,60,1640);o.e=.73;o.y=16
 }else if(mode==='fly'){
  let r=clamp((flight.y-16)/Math.max(.16,Math.sin(flight.e)),55,600)
  o={x:flight.x-r*Math.sin(flight.a)*Math.cos(flight.e),y:16,z:flight.z-r*Math.cos(flight.a)*Math.cos(flight.e),a:flight.a,e:clamp(flight.e,.19,1.31),r}
  o.x=clamp(o.x,-740,740);o.z=clamp(o.z,-740,740)
 }
 if(next==='fly'){
  flight=orbitCam()
  if(flight.y>410){flight.y=320;flight.e=.55;flight.x=clamp(flight.x,-750,750);flight.z=clamp(flight.z,-750,750)}
  say(matchMedia('(pointer:coarse)').matches?'左側搖桿移動，右側升降，滑動畫面轉向':'WASD 移動 · Q / E 升降 · 拖曳轉向')
 }
 mode=next;modeUI()
}
function modeUI(){
 document.body.className=mode
 world.hidden=mode==='map';plan.hidden=mode!=='map'
 all('nav button').forEach(b=>{b.classList.toggle('active',b.dataset.mode===mode);b.setAttribute('aria-pressed',b.dataset.mode===mode)})
 $('#hints').innerHTML=mode==='fly'?'W A S D　移動<hr>Q E　升降<hr>拖曳轉向<hr>Shift 加速':icon('mouse')+'滾輪縮放<hr>'+icon('move')+(mode==='map'?'拖曳平移':'拖曳旋轉<hr>右鍵平移')
 dirty=true
}
function choose(i,auto=false){
 if(!auto)stop()
 selected=(i+points.length)%points.length;card();const p=points[selected]
 if(mode==='map'){px=p.x;pz=p.z;zoom=clamp(Math.min(innerWidth,innerHeight)/(selected<2?245:750),.4,4);dirty=true}
 else{if(mode==='fly')setMode('orbit');moveTo(standard(selected),auto?2.7:1.4)}
}
function startTour(){
 if(touring){stop();return}
 if(!ready){say('3D 場景尚未載入');return}
 if(mode!=='orbit')setMode('orbit')
 touring=true;elapsed=0;choose(selected,true)
 $('#tour').innerHTML=icon('pause')+'暫停導覽'
}
$('#tour').onclick=startTour
$('#prev').onclick=()=>choose(selected-1);$('#next').onclick=()=>choose(selected+1)
$('#brand').onclick=()=>{setMode(ready?'orbit':'map');choose(0)}
all('[data-mode]').forEach(el=>el.onclick=()=>setMode(el.dataset.mode))
$('#exit').onclick=()=>setMode('orbit')
$('#expand').onclick=()=>setMode('map')
$('#home').onclick=()=>{
 stop()
 if(mode==='map'){px=0;pz=0;zoom=Math.min(innerWidth/1600,(innerHeight-(phone()?325:170))/1490);pz+=phone()?45/zoom:0;dirty=true}
 else{if(mode==='fly')setMode('orbit');moveTo({x:0,y:5,z:0,r:phone()?2180:1660,a:.18,e:1.12})}
}
$('#compass').onclick=()=>{stop();if(mode==='fly')flight.a=0;else moveTo({...o,a:0},.65)}
$('#tags').onclick=()=>{showPins=!showPins;$('#tags').setAttribute('aria-pressed',showPins);dirty=true}
$('#full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else throw Error()}
 catch{say('目前瀏覽器不支援全螢幕，可加入主畫面開啟')}
}
if(!document.fullscreenEnabled)$('#full').hidden=true
$('#places').onclick=()=>{
 $('#modal').innerHTML='<h2>園區地標</h2>'+points.map((p,i)=>'<button data-index="'+i+'" class="'+(i===selected?'current':'')+'">'+icon(p.icon)+'<span>'+p.name+'<small>'+p.kind+'</small></span>'+icon('right')+'</button>').join('')
 all('[data-index]').forEach(b=>b.onclick=()=>{panel.close();choose(+b.dataset.index)})
 panel.showModal()
}
$('#help').onclick=()=>{
 $('#modal').innerHTML='<h2>探索中科臺中園區</h2><p>東大路與中科路交會一帶，聚集了自行車、半導體與光電產業。點選地標，或按「開始導覽」依序飛越五處建築。</p><h3>2D 地圖</h3><p>拖曳平移、兩指或滾輪縮放。點選地標，再按 3D 探索，從同一區域進入立體視圖。</p><h3>3D 探索</h3><p>拖曳旋轉，右鍵或雙指平移。點建築或標籤拉近。按取景框查看全區，按左上標誌回到總部。</p><h3>自由飛行</h3><p>拖曳轉向，WASD 或方向鍵移動，E 上升、Q 下降，Shift 加速，Esc 退出。觸控裝置可用左側搖桿及右側升降鈕。</p><p>本頁呈現臺中園區局部街廓。建築依公開圖面和照片估算，友達、遠景與車流均為示意。圖面以東大路為軸，僅供虛擬導覽。<br><a href="https://www.ctsp.gov.tw/" target="_blank" rel="noopener">中科管理局</a>　·　<a href="https://cyclingmuseum.com.tw/" target="_blank" rel="noopener">自行車文化探索館</a>　·　<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">地圖來源</a></p>'
 panel.showModal()
}
$('#close').onclick=()=>panel.close();panel.onclick=e=>{if(e.target===panel&&e.clientX<panel.getBoundingClientRect().left||e.target===panel&&e.clientX>panel.getBoundingClientRect().right)panel.close()}
function zoomBy(f,x=innerWidth/2,y=innerHeight/2){
 stop()
 if(mode==='map'){
  let was=zoom;zoom*=f;bounds();px+=(x-innerWidth/2)*(1/was-1/zoom);pz+=(y-innerHeight/2)*(1/was-1/zoom);bounds();dirty=true
 }else if(mode==='orbit')o.r=clamp(o.r/f,26,2300)
 else flyMove(0,Math.log(f)*99,0)
}
$('#plus').onclick=()=>zoomBy(1.35);$('#minus').onclick=()=>zoomBy(1/1.35)
function pan(dx,dy){
 if(mode==='map'){px-=dx/zoom;pz-=dy/zoom;bounds();dirty=true}
 else if(mode==='orbit'){
  let f=o.r/innerHeight*.9
  o.x=clamp(o.x-f*(dx*Math.cos(o.a)+dy*Math.sin(o.a)),-786,786)
  o.z=clamp(o.z-f*(dy*Math.cos(o.a)-dx*Math.sin(o.a)),-786,786)
 }else flyMove(-dx*.3,dy*.3,0)
}
const viewport=$('#viewport')
viewport.oncontextmenu=e=>e.preventDefault()
viewport.onwheel=e=>{e.preventDefault();zoomBy(Math.exp(clamp(-e.deltaY*(e.deltaMode? .04:.0014),-.55,.55)),e.clientX,e.clientY)}
viewport.onpointerdown=e=>{
 if(e.target.closest('button'))return
 viewport.setPointerCapture(e.pointerId)
 if(!touches.size)moved=false
 if(touches.size)moved=true
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,pan:e.button!==0||e.shiftKey})
}
viewport.onpointermove=e=>{
 let p=touches.get(e.pointerId);if(!p)return
 let dx=e.clientX-p.x,dy=e.clientY-p.y
 if(!moved&&Math.hypot(e.clientX-p.sx,e.clientY-p.sy)<4)return
 moved=true;stop()
 if(touches.size>1){
  let q=[...touches.values()].find(a=>a!==p),r=Math.hypot(q.x-p.x,q.y-p.y)
  if(r>4)zoomBy(clamp(Math.hypot(q.x-e.clientX,q.y-e.clientY)/r,.67,1.5),(p.x+q.x)/2,(p.y+q.y)/2)
  pan(dx/2,dy/2)
 }else if(mode==='map'||p.pan)pan(dx,dy)
 else{
  let r=mode==='fly'?flight:o
  r.a-=dx*.005
  r.e=clamp(r.e+dy*.004,mode==='orbit'?.035:-1.48,1.49)
 }
 p.x=e.clientX;p.y=e.clientY
}
viewport.onpointerup=e=>{
 if(!touches.has(e.pointerId))return
 touches.delete(e.pointerId)
 if(moved||e.button!==0)return
 let i
 if(mode==='map'){
  let x=px+(e.clientX-innerWidth/2)/zoom,z=pz+(e.clientY-innerHeight/2)/zoom
  i=footprints.findIndex(list=>list.some(([a,b,w,h])=>x>=a&&x<=a+w&&z>=b&&z<=b+h))
 }else if(mode==='orbit')i=view?.pick(e.clientX,e.clientY)
 if(i>=0)choose(i)
}
viewport.onpointercancel=e=>touches.delete(e.pointerId)
function resetPad(){joy=[0,0];pad.firstElementChild.style.transform=''}
function steer(e){
 let b=pad.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
 let d=Math.max(34,Math.hypot(x,y));joy=[x/d,-y/d];pad.firstElementChild.style.transform='translate('+joy[0]*34+'px,'+(-joy[1]*34)+'px)'
}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);steer(e)}
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))steer(e)}
pad.onlostpointercapture=resetPad
all('[data-key]').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.key]=1};b.onlostpointercapture=()=>keys[b.dataset.key]=0})
addEventListener('keydown',e=>{
 if(panel.open)return
 if(e.code==='Escape'){if(mode==='fly')setMode('orbit');stop()}
 if(mode==='fly'){keys[e.code]=1;if(e.code.startsWith('Arrow'))e.preventDefault()}
 else if(['Equal','NumpadAdd','Minus','NumpadSubtract'].includes(e.code))zoomBy(['Minus','NumpadSubtract'].includes(e.code)?.81:1.23)
 else if(e.code==='ArrowRight'||e.code==='ArrowLeft')choose(selected+(e.code==='ArrowRight'?1:-1))
})
addEventListener('keyup',e=>keys[e.code]=0)
addEventListener('blur',()=>{keys={};touches.clear();resetPad()})
function flyMove(side,front,up){
 let f=flight,s=Math.sin(f.a),c=Math.cos(f.a)
 f.x=clamp(f.x+c*side-s*front*Math.cos(f.e),-950,950)
 f.z=clamp(f.z-s*side-c*front*Math.cos(f.e),-950,950)
 let low=3
 footprints.forEach((rects,j)=>rects.forEach(([x,z,w,d],i)=>{if(f.x>x-4&&f.x<x+w+4&&f.z>z-4&&f.z<z+d+4)low=Math.max(low,j===0&&i>1?20:points[j].y+5)}))
 f.y=clamp(f.y+up-front*Math.sin(f.e),low,650)
}
function labels(){
 const w=innerWidth,h=innerHeight,isMap=mode==='map',used=[]
 const cardBox=$('#card').getBoundingClientRect()
 for(let i of [selected,...points.map((_,i)=>i).filter(i=>i!==selected)]){
  let el=pins[i],p=points[i]
  let pt=isMap?[w/2+(p.x-px)*zoom,h/2+(p.z-pz)*zoom]:view?.project(p.x,p.y,p.z)
  if(!showPins||!pt||mode==='fly'&&Math.hypot(cam.x-p.x,cam.z-p.z)<35){el.hidden=true;continue}
  let [x,y]=pt,stem=isMap?17:i===selected?30:20
  let a=phone()?57:73
  let ok=x>a&&x<w-a&&y>stem+(phone()?145:78)&&y<h-15
  if(mode!=='fly'&&x-a<cardBox.right&&y>cardBox.top-6)ok=false
  if(!phone()&&!isMap&&x>w-275&&y>h-165)ok=false
  if(ok){
   if(isMap&&i===1&&Math.abs(87*zoom)<65){el.classList.add("below");y+=74}
   else el.classList.remove("below")
   while(used.some(([u,v])=>Math.abs(u-x)<a*2&&Math.abs(v-y+stem)<46)&&stem<130)stem+=52
   ok=stem<130&&y-stem>(phone()?150:76)
  }
  el.hidden=!ok
  if(ok){used.push([x,y-stem]);el.style.left=x+'px';el.style.top=(y-stem)+'px';el.style.setProperty('--stem',stem+'px')}
 }
}
const ms=.097
$('#mini').onclick=e=>{
 let r=e.target.getBoundingClientRect(),x=((e.clientX-r.left)/r.width-.5)*200/ms,z=((e.clientY-r.top)/r.height-.5)*124/ms
 if(mode==='fly')setMode('orbit')
 let index=points.findIndex(p=>Math.hypot(x-p.x,z-p.z)<67)
 if(index>=0)choose(index)
 else{stop();moveTo({...o,x:clamp(x,-750,750),z,e:.75,r:455})}
}
function animate(now){
 let dt=clamp((now-t0)/1000,0,.15);t0=now
 if(panel.open||document.hidden)dt=0
 time+=dt
 if(mode==='map'){
  if(dirty){
   drawMap(map,innerWidth,innerHeight,px,pz,zoom,selected)
   const metres=[10,20,50,100,200,500,1000].find(m=>m*zoom>=54)||1000
   $('#scale').style.width=metres*zoom+'px';$('#scale').textContent=metres+' m'
   labels();dirty=false
  }
 }else if(view){
  if(touring){
   elapsed+=dt;$('#progress').style.width=elapsed/12*100+'%'
   if(elapsed>12){elapsed=0;choose(selected+1,true)}
   else if(!path)o.a+=dt*.112
  }
  if(path){
   let p=path,t=Math.min(1,(p.t+=dt)/p.sec),q=t*t*(3-2*t)
   for(let k of ['x','y','z','r','e'])o[k]=mix(p.from[k],p.dest[k],q)
   o.a=lerpAngle(p.from.a,p.dest.a,q)
   o.y+=p.lift*Math.sin(Math.PI*q);o.e+=Math.min(.32,p.lift/410)*Math.sin(Math.PI*q)
   if(t===1)path=null
  }
  if(mode==='fly'){
   let k=(a,b)=>keys[a]||keys[b]||0,v=(keys.ShiftLeft||keys.ShiftRight?125:45)*dt
   flyMove((joy[0]+k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'))*v,(joy[1]+k('KeyW','ArrowUp')-k('KeyS','ArrowDown'))*v,(k('KeyE')-k('KeyQ'))*v*.75)
  }
  cam=mode==='fly'?flight:orbitCam()
  view.render(cam,time,mode==='orbit'&&o.r>900)
  $('#compass svg').style.transform='rotate('+(-cam.a)+'rad)'
  labels()
  if(now-seenMinimap>90&&!phone()){
   drawMap(mini,200,124,0,0,ms,selected,true,cam);seenMinimap=now
  }
 }
 requestAnimationFrame(animate)
}
resize();card();modeUI()
async function init(){
 try{
  const {start}=await import('./scene.js?v=2')
  view=await start(world);ready=true;resize();view.render(orbitCam(),0,false)
 }catch(err){
  console.error(err);ready=false;view=null;setMode('map');$('#home').click()
  say('3D 未能載入，已切換至 2D 地圖')
 }
 $('#loading').hidden=true;requestAnimationFrame(animate)
}
init()
