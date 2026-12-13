import {icon} from './icons.js?v=4'
import {points,footprints,drawMap,loadDistrict,locate,clearance} from './atlas.js?v=4'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,f)=>a+(b-a)*f,lerpAngle=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t
const world=$('#world'),plan=$('#plan'),map=plan.getContext('2d'),mini=$('#mini').getContext('2d'),panel=$('#panel'),pad=$('#stick')
const phone=()=>innerWidth<751&&innerHeight>530

const slugs=['giant','museum','15b','15a','auo','corning','msquare','he','yue','carrefour','hospital']
const query=new URLSearchParams(location.search)
let mode='orbit',selected=Math.max(0,slugs.indexOf(query.get('place'))),showPins=true,view,ready=false,flight,seenMinimap=0
let path=null,touring=false,elapsed=0,time=0,t0=0,dirty=true,alertId,zoom=1,px=0,pz=0,cam={},keys={},joy=[0,0],touches=new Map(),moved=false
const cameras={"5": [[901, 991, 17, 1.62, 0.074, 315, 0], [909, 993, 10, 1.67, 0.12, 96, 0], [912, 991.5, 5.4, 1.985, -0.075, 31, 54], [891, 979, 22, 1.04, 0.51, 395, 0]], "7": [[1022, 2496, 26, 0.288, -0.088, 104, 0], [1025, 2496, 27, 0.36, -0.582, 46.55, 77], [1022, 2507, 3.28, -0.12, 0.035, 15, 0], [1022, 2494, 25, -1.07, 0.28, 120, 0]], "8": [[1111, 2314, 24, 1.57, -0.089, 101, 0], [1111, 2314.6, 21, 1.56, -0.62, 33.8, 92], [1119, 2315, 3.01, 1.54, 0.029, 20.36, 51], [1100, 2314, 24, -0.75, 0.32, 125, 0]]}
const presets=['front','street','door','district']
let shot=Math.max(0,presets.indexOf(query.get('view')))
function spec(i,k){
 let [x,z,y,a,e,r,fov]=cameras[i][k]
 if(phone()){
  if(k===0){fov=i===5?82:83;r*=i===5?1.58:1.02}
  if(k===1){if(i===5){fov=64;r*=1.29}else fov=107}
  if(k===2){r*=1.13;fov=66}
  if(k===3)r*=1.65
 }
 return {x,z,y,a,e,r,fov:fov||(innerWidth<innerHeight?54:44)}
}
function updateViews(){
 const enabled=!!cameras[selected]&&mode==='orbit'
 $('#shots').hidden=!enabled
 if(!enabled)return
 all('[data-shot]').forEach((el,k)=>{
  el.setAttribute('aria-pressed',k===shot)
  if(k===1)el.textContent=selected===5?'窗帶':'街道仰視'
 })
 const msg=$('#omitted')
 msg.hidden=shot!==0||selected===5
 msg.textContent=selected===8?'立面檢視已暫隱對街國聚之幸':'立面檢視已暫隱福順路對街簡模'
}
all('[data-shot]').forEach((el,k)=>el.onclick=()=>{
 if(!cameras[selected]||mode!=='orbit')return
 stop();shot=k;updateViews()
 query.set('place',slugs[selected]);query.set('view',presets[k])
 history.replaceState(null,'','?'+query)
 o=spec(selected,k)
})
function standard(i){
 if(cameras[i])return spec(i,shot)
 let p=points[i],n=phone()
 return {x:p.x,y:p.y*(i===0?.39:.46),z:p.z+(i===0?10:0),a:p.a,e:n&&i===6?.6:p.e,r:p.r*(n?[1.27,1.27,1.71,1.71,1.71,2,1.10,1.55,1.73,1.95,1.85][i]:1)}
}
let o=standard(selected)
function orbitCam(){
 let {x,y,z,a,e,r,fov}=o
 const focus=mode==='orbit'&&cameras[selected]&&shot===0&&o.r<420
 if(y+r*Math.sin(e)<1.4)e=Math.asin(clamp((1.4-y)/r,-1,1))
 return {x:x+r*Math.sin(a)*Math.cos(e),z:z+r*Math.cos(a)*Math.cos(e),y:y+r*Math.sin(e),a,fov,facade:focus?selected:0,e:e+(phone()?(cameras[selected]?.066:selected<5?.045:.012):0)}
}
function say(msg){let t=$('#toast');clearTimeout(alertId);t.innerText=msg;t.classList.add('show');alertId=setTimeout(()=>t.classList.remove('show'),2800)}
function bounds(){px=clamp(px,-800,2330);pz=clamp(pz,-780,3280);zoom=clamp(zoom,Math.min(innerWidth/3450,innerHeight/5300),6)}
function resize(){
 let w=innerWidth,h=innerHeight,k=Math.min(2,devicePixelRatio)
 plan.width=w*k;plan.height=h*k;view?.resize(w,h)
 if(ready&&mode==='orbit'&&cameras[selected]&&!path&&!touring){
  const base=spec(selected,shot)
  if(Math.hypot(o.x-base.x,o.z-base.z)<1&&Math.abs(o.a-base.a)<.001&&Math.abs(o.e-base.e)<.001)o=base
 }
 bounds();dirty=true
}
addEventListener('resize',resize)
all('[data-i]').forEach(n=>n.outerHTML=icon(n.dataset.i))
const pins=points.map((p,i)=>{
 let el=document.createElement('button');el.className='pin';el.innerHTML=icon(p.icon)+(p.short||p.name)
 el.onclick=()=>choose(i);$('#pins').append(el);return el
})
function card(){
 updateViews()
 const p=points[selected]
 $('#category').textContent=(selected<6?'臺中園區':'西屯街區')+' · '+p.kind;$('#name').textContent=p.name;$('#description').textContent=p.copy
 $('#num').textContent=String(selected+1).padStart(2,'0')
 pins.forEach((el,i)=>el.classList.toggle('selected',selected===i))
}
function moveTo(dest,seconds=1.32){
 path={from:{...o},dest,sec:seconds,t:0,lift:Math.min(540,Math.hypot(o.x-dest.x,o.z-dest.z)*.27)}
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
  px=p.x;pz=p.z;zoom=Math.min(innerWidth,innerHeight)/(mode==='fly'?650:Math.max(o.r*1.6,selected<5?880:390));bounds()
 }else if(mode==='map'){
  if(Math.hypot(px-points[selected].x,pz-points[selected].z)<2&&zoom>.35)o=standard(selected)
  else{shot=3;o.fov=undefined;o.x=px;o.z=pz;o.r=clamp(Math.min(innerWidth,innerHeight)/zoom*1.07,85,9000);o.e=o.r>950?1.39:.83;o.y=17;o.a=0}
 }else if(mode==='fly'){
  shot=3;query.delete('view')
  let r=clamp((flight.y-16)/Math.max(.16,Math.sin(flight.e)),55,600)
  o={x:flight.x-r*Math.sin(flight.a)*Math.cos(flight.e),y:16,z:flight.z-r*Math.cos(flight.a)*Math.cos(flight.e),a:flight.a,e:clamp(flight.e,.19,1.31),r}
  o.x=clamp(o.x,-800,2330);o.z=clamp(o.z,-780,3280)
 }
 if(next==='fly'){
  flight=orbitCam()
  flight.facade=0;flight.fov=undefined
  if(cameras[selected]&&shot===0&&(selected===7||selected===8)){
   let p=spec(selected,1)
   flight={x:p.x+p.r*Math.sin(p.a)*Math.cos(p.e),z:p.z+p.r*Math.cos(p.a)*Math.cos(p.e),y:Math.max(2,p.y+p.r*Math.sin(p.e)),a:p.a,e:p.e,fov:p.fov,facade:0}
  }
  if(flight.y>410){flight={...flight,x:o.x,z:o.z,y:320,e:.95};flight.x=clamp(flight.x,-800,2330);flight.z=clamp(flight.z,-780,3280)}
  say(matchMedia('(pointer:coarse)').matches?'左側搖桿移動，右側升降，滑動畫面轉向':'WASD 移動 · Q / E 升降 · 拖曳轉向')
 }
 mode=next;modeUI()
 if(ready){
  if(next==='map')query.set('mode','map')
  else query.delete('mode')
  history.replaceState(null,'','?'+query)
 }
}
function modeUI(){
 updateViews()
 document.body.className=mode
 world.hidden=mode==='map';plan.hidden=mode!=='map'
 all('nav button').forEach(b=>{b.classList.toggle('active',b.dataset.mode===mode);b.setAttribute('aria-pressed',b.dataset.mode===mode)})
 $('#hints').innerHTML=mode==='fly'?'W A S D　移動<hr>Q E　升降<hr>拖曳轉向<hr>Shift 加速':icon('mouse')+'滾輪縮放<hr>'+icon('move')+(mode==='map'?'拖曳平移':'拖曳旋轉<hr>右鍵平移')
 dirty=true
}
function choose(i,auto=false){
 if(!auto)stop()
 shot=0;query.delete('view')
 selected=(i+points.length)%points.length;card()
 if(!auto){query.set('place',slugs[selected]);if(mode==='map')query.set('mode','map');else query.delete('mode');history.replaceState(null,'','?'+query)}
 const p=points[selected]
 if(mode==='map'){px=p.x;pz=p.z;zoom=clamp(Math.min(innerWidth,innerHeight)/[245,245,750,750,750,690,182,230,230,288,495][selected],.28,6);dirty=true}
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
 if(cameras[selected]){shot=3;updateViews()}
 if(mode==='map'){px=790;pz=1270;zoom=Math.min(innerWidth/3390,(innerHeight-(phone()?390:180))/4180);pz+=phone()?30/zoom:0;dirty=true}
 else{if(mode==='fly')setMode('orbit');moveTo({x:790,y:5,z:1270,r:Math.min(11900,Math.max(6400,4100*innerHeight/innerWidth)),a:0,e:1.45})}
}
$('#compass').onclick=()=>{stop();if(mode==='fly')flight.a=0;else moveTo({...o,a:0},.65)}
$('#tags').onclick=()=>{showPins=!showPins;$('#tags').setAttribute('aria-pressed',showPins);dirty=true}
$('#full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else throw Error()}
 catch{say('目前瀏覽器不支援全螢幕，可加入主畫面開啟')}
}
if(!document.fullscreenEnabled)$('#full').hidden=true
$('#places').onclick=()=>{
 $('#modal').innerHTML='<h2>中科與西屯 · 11 站</h2>'+points.map((p,i)=>'<button data-index="'+i+'" class="'+(i===selected?'current':'')+'">'+icon(p.icon)+'<span>'+p.name+'<small>'+p.kind+'</small></span>'+icon('right')+'</button>').join('')
 all('[data-index]').forEach(b=>b.onclick=()=>{panel.close();choose(+b.dataset.index)})
 panel.showModal();panel.scrollTop=0;panel.querySelector('.current')?.scrollIntoView({block:'nearest'})
}
$('#help').onclick=()=>{
 $('#modal').innerHTML='<h2>探索中科與西屯</h2><p>沿東大路從中科出發，經過康寧、國安一路與福順路，抵達臺灣大道旁的臺中榮總。從地標列表選擇起點，按「開始導覽」依序飛越十一站。</p><h3>2D 地圖</h3><p>拖曳平移、兩指或滾輪縮放。點選地標，再按 3D 探索，從同一區域進入立體視圖。</p><h3>3D 探索</h3><p>拖曳旋轉，右鍵或雙指平移。點建築或標籤拉近。康寧與兩個國聚社區可切換四個視角。國聚正立面檢視會暫隱對街建物，按「街景」可恢復。按取景框查看全區，按左上標誌回到總部。</p><h3>自由飛行</h3><p>拖曳轉向，WASD 或方向鍵移動，E 上升、Q 下降，Shift 加速，Esc 退出。觸控裝置可用左側搖桿及右側升降鈕。</p><p>本頁呈現中科臺中園區與西屯部分街廓。周邊量體包含推估補景。建築依公開圖面和照片估算，友達、遠景與車流均為示意。圖面以東大路為軸，僅供虛擬導覽。<br><a href="https://www.ctsp.gov.tw/" target="_blank" rel="noopener">中科管理局</a>　·　<a href="https://cyclingmuseum.com.tw/" target="_blank" rel="noopener">自行車文化探索館</a>　·　<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">地圖來源</a></p>'
 panel.showModal();panel.scrollTop=0;panel.querySelector('.current')?.scrollIntoView({block:'nearest'})
}
$('#close').onclick=()=>panel.close();panel.onclick=e=>{if(e.target===panel&&e.clientX<panel.getBoundingClientRect().left||e.target===panel&&e.clientX>panel.getBoundingClientRect().right)panel.close()}
function zoomBy(f,x=innerWidth/2,y=innerHeight/2){
 stop()
 if(mode==='map'){
  let was=zoom;zoom*=f;bounds();px+=(x-innerWidth/2)*(1/was-1/zoom);pz+=(y-innerHeight/2)*(1/was-1/zoom);bounds();dirty=true
 }else if(mode==='orbit'){
  o.r=clamp(o.r/f,cameras[selected]?3:26,11900)
  if(o.e<0&&o.y+o.r*Math.sin(o.e)<1.5)o.e=Math.asin(clamp((1.5-o.y)/o.r,-1,1))
 }
 else flyMove(0,Math.log(f)*99,0)
}
$('#plus').onclick=()=>zoomBy(1.35);$('#minus').onclick=()=>zoomBy(1/1.35)
function pan(dx,dy){
 if(mode==='map'){px-=dx/zoom;pz-=dy/zoom;bounds();dirty=true}
 else if(mode==='orbit'){
  let f=o.r/innerHeight*.9
  o.x=clamp(o.x-f*(dx*Math.cos(o.a)+dy*Math.sin(o.a)),-800,2330)
  o.z=clamp(o.z-f*(dy*Math.cos(o.a)-dx*Math.sin(o.a)),-780,3280)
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
  r.e=clamp(r.e+dy*.004,mode==='orbit'?-1.25:-1.48,1.49)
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
  i=locate(x,z);if(i<0)i=footprints.findIndex(list=>list.some(([a,b,w,h])=>x>=a&&x<=a+w&&z>=b&&z<=b+h))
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
 f.x=clamp(f.x+c*side-s*front*Math.cos(f.e),-950,2470)
 f.z=clamp(f.z-s*side-c*front*Math.cos(f.e),-950,3400)
 let low=clearance(f.x,f.z)
 footprints.forEach((rects,j)=>rects.forEach(([x,z,w,d],i)=>{if(f.x>x-4&&f.x<x+w+4&&f.z>z-4&&f.z<z+d+4)low=Math.max(low,j===0&&i>1?20:points[j].y+5)}))
 f.y=clamp(f.y+up-front*Math.sin(f.e),low,650)
}
function labels(){
 const w=innerWidth,h=innerHeight,isMap=mode==='map',used=[]
 const cardBox=$('#card').getBoundingClientRect()
 for(let i of [selected,...points.map((_,i)=>i).filter(i=>i!==selected)]){
  let el=pins[i],p=points[i]
  let pt=isMap?[w/2+(p.x-px)*zoom,h/2+(p.z-pz)*zoom]:view?.project(p.x,p.y,p.z)
  if(!showPins||!pt||(!isMap&&mode==='orbit'&&cameras[selected]&&(shot===2||shot===1||shot===0&&i!==selected))||(!isMap&&i!==selected&&cam.y<640&&Math.hypot(cam.x-p.x,cam.z-p.z)>(cam.y<120?480:1050))||mode==='fly'&&Math.hypot(cam.x-p.x,cam.z-p.z)<35){el.hidden=true;continue}
  let [x,y]=pt,stem=isMap?17:i===selected?30:20
  let a=phone()?60:78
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
const ms=.074
let mx=0,mz=0
$('#mini').onclick=e=>{
 let r=e.target.getBoundingClientRect(),x=mx+((e.clientX-r.left)/r.width-.5)*200/ms,z=mz+((e.clientY-r.top)/r.height-.5)*124/ms
 if(mode==='fly')setMode('orbit')
 let index=points.findIndex(p=>Math.hypot(x-p.x,z-p.z)<67)
 if(index>=0)choose(index)
 else{stop();moveTo({...o,x:clamp(x,-800,2330),z:clamp(z,-780,3280),e:.75,r:455})}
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
   else if(!path){
    if(selected===8){o.a-=dt*.017;o.e+=dt*.031}
    else if(selected===7){o.a-=dt*.044;o.e+=dt*.036}
    else if(selected===6){o.a-=dt*.041;o.e+=dt*.032}
    else if(selected>=5){o.a+=dt*.067;o.e+=dt*.027}
    else o.a+=dt*.112
   }
  }
  if(path){
   let p=path,t=Math.min(1,(p.t+=dt)/p.sec),q=t*t*(3-2*t)
   for(let k of ['x','y','z','r','e'])o[k]=mix(p.from[k],p.dest[k],q)
   const normal=innerWidth<innerHeight?54:44
   o.fov=mix(p.from.fov||normal,p.dest.fov||normal,q)
   if(t===1)o.fov=p.dest.fov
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
   mx=clamp(cam.x,250,1370);mz=clamp(cam.z,40,2630)
   drawMap(mini,200,124,mx,mz,ms,selected,true,cam);seenMinimap=now
  }
 }
 requestAnimationFrame(animate)
}
resize();card();modeUI()
async function init(){
 await loadDistrict().catch(err=>{console.error(err);say("西屯底圖載入失敗，請重新整理")})
 try{
  const {start}=await import('./scene.js?v=4')
  view=await start(world);ready=true;resize();view.render(orbitCam(),0,false)
  if(query.get('mode')==='map'){setMode('map');if(!query.has('place'))$('#home').click();else choose(selected)}
 }catch(err){
  console.error(err);ready=false;view=null;setMode('map');$('#home').click()
  say('3D 未能載入，已切換至 2D 地圖')
 }
 $('#loading').hidden=true;requestAnimationFrame(animate)
}
init()
