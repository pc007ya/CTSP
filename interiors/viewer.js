import * as T from './three-indoor-r187.js';
export const catalog={
 'giant-flagship':{title:'捷安特台中旗艦店',kicker:'GIANT  /  TAICHUNG',accent:'#59b3fa',place:'giant-flagship',module:()=>import('./giant-flagship.js?v=192')},
 funkyland:{title:'Funkyland 咖啡廳',kicker:'CENTRAL PARK  /  TASTE',accent:'#eaac68',place:'funkyland',module:()=>import('./funkyland.js?v=192')},
 'park-visitor':{title:'中央公園遊客中心',kicker:'CENTRAL PARK',accent:'#ffc970',place:'park-visitor',module:()=>import('./park-visitor.js?v=19')},
 film:{title:'臺中流行影音中心',kicker:'CINEMA CONCEPT',accent:'#ec9979',place:'film',module:()=>import('./film.js?v=19')},
 ticec:{title:'臺中國際會展中心',kicker:'TAICHUNG IEC',accent:'#4ccac7',place:'ticec',module:()=>import('./ticec.js?v=19')},
 greenmuseum:{title:'臺中綠美圖',kicker:'GREEN MUSEUMBRARY',accent:'#89cca7',place:'greenmuseum',module:()=>import('./greenmuseum.js?v=19')},
 'shuinan-transit':{title:'水湳轉運中心',kicker:'SHUINAN TRANSIT',accent:'#f2b85b',place:'shuinan-transit',module:()=>import('./shuinan-transit.js?v=19')},
 giant:{title:'巨大集團全球總部',kicker:'GIANT GROUP',accent:'#36ace1',place:'giant',module:()=>import('./ctsp-giant.js?v=187')},
 tsmc:{title:'台積電十五廠',kicker:'TSMC FAB 15',accent:'#d86c69',place:'15b',module:()=>import('./ctsp-tsmc.js?v=184')},
 corning:{title:'台灣康寧台中廠',kicker:'CORNING TAICHUNG',accent:'#60d5c8',place:'corning',module:()=>import('./ctsp-corning.js?v=184')}
};
const html=`<header><div><p data-kicker></p><h2 id="indoor-title"></h2><small>室內示意・非實際平面或訪客動線</small></div><button type="button" id="indoor-close" aria-label="返回園區">← 園區</button></header>
<div class="indoor-stage"><canvas aria-label="第一人稱室內漫遊，拖動轉向" tabindex="0"></canvas><div class="indoor-reticle" aria-hidden="true"></div><p data-loading role="status">載入室內模型…</p></div>
<aside><canvas class="indoor-map" width="192" height="146" aria-label="室內示意方位圖"></canvas><div><strong data-stop></strong><p data-info></p></div></aside>
<footer><button type="button" data-step="-1" aria-label="上一展點">‹</button><button type="button" data-home>入口</button><button type="button" data-step="1" aria-label="下一展點">›</button><span class="indoor-hint">拖曳轉向 · WASD／方向鍵移動</span></footer>
<div class="indoor-pad" aria-label="觸控移動"><button type="button" data-keypad="KeyW" aria-label="前進">↑</button><button type="button" data-keypad="KeyA" aria-label="向左">←</button><button type="button" data-keypad="KeyS" aria-label="後退">↓</button><button type="button" data-keypad="KeyD" aria-label="向右">→</button></div>`;
export function positionAllowed(x,z,bounds,colliders,r=.31){
 return x>=bounds[0]+r&&x<=bounds[1]-r&&z>=bounds[2]+r&&z<=bounds[3]-r&&!colliders.some(([x1,x2,z1,z2])=>x>x1-r&&x<x2+r&&z>z1-r&&z<z2+r);
}
export function floorHeight(area,x,z,level=0){
 if(area.floorAt)return area.floorAt(x,z,level);
 if(!positionAllowed(x,z,area.bounds,area.colliders))return null;
 if(area.circles?.some(([cx,cz,r])=>Math.hypot(x-cx,z-cz)<r+.31))return null;
 return 0;
}
const keysUsed=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','Escape']);
export async function openInterior(id,{returnFocus}={}){
 const meta=catalog[id]; if(!meta)throw Error('找不到室內場景');
 const dialog=document.createElement('dialog');dialog.className='indoor';dialog.setAttribute('aria-labelledby','indoor-title');dialog.style.setProperty('--scene-accent',meta.accent);
 dialog.innerHTML=html;document.body.append(dialog);const $=sel=>dialog.querySelector(sel);
 $('[data-kicker]').textContent=meta.kicker;$('#indoor-title').textContent=meta.title;
 const canvas=$('.indoor-stage canvas'),map=$('.indoor-map'),loading=$('[data-loading]'),keys=new Set();
 let renderer,world,scene,frame=0,open=true,press=null,resize,observers=null,yaw=0,pitch=0,stopIndex=-1,prev=0,dirty=true;
 let nextWater=0,frameTime=0;
 let framing=null,blend=0,camera,dir,px,pz,level=0,area,portrait,atStop=true;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const note=$('header small');
 function available(x,z){return floorHeight(area,x,z,level)}
 const previousFocus=returnFocus||document.activeElement;
 const body=document.body;
 function cleanup(){
  if(!open)return;open=false;cancelAnimationFrame(frame);observers?.disconnect();if(resize)window.removeEventListener('resize',resize);
  window.removeEventListener('keydown',down,true);window.removeEventListener('keyup',up,true);window.removeEventListener('blur',clear);
  if(scene){const geos=new Set(),materials=new Set(),textures=new Set();scene.traverse(o=>{if(o.geometry)geos.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[])materials.add(m)});
   for(const m of materials){for(const v of Object.values(m))if(v?.isTexture)textures.add(v);m.dispose()}for(const g of geos)g.dispose();for(const t of textures)t.dispose();}
  scene?.traverse(o=>{if(o.isInstancedMesh)o.dispose()});renderer?.dispose();renderer?.forceContextLoss();
  if(dialog.open)dialog.close();dialog.remove();delete body.dataset.indoor;
  if(previousFocus instanceof HTMLElement&&previousFocus.isConnected)previousFocus.focus({preventScroll:true});
 }
 function down(e){if(!keysUsed.has(e.code))return;e.preventDefault();e.stopImmediatePropagation();if(e.code==='Escape'){cleanup();return;}keys.add(e.code)}
 function up(e){if(!keysUsed.has(e.code))return;keys.delete(e.code);e.stopImmediatePropagation()}
 function clear(){keys.clear();press=null}
 window.addEventListener('keydown',down,true);window.addEventListener('keyup',up,true);window.addEventListener('blur',clear);
 dialog.addEventListener('cancel',e=>{e.preventDefault();cleanup()});
 $('#indoor-close').onclick=cleanup;
 body.dataset.indoor='1';dialog.showModal();
 for(const b of dialog.querySelectorAll('[data-keypad]')){
  let pressed;
  b.onpointerdown=e=>{pressed=performance.now();keys.add(b.dataset.keypad);b.setPointerCapture(e.pointerId)};
  b.onpointerup=()=>{keys.delete(b.dataset.keypad);if(camera&&performance.now()-pressed<115)b.onclick({detail:0})};
  b.onlostpointercapture=b.onpointercancel=()=>keys.delete(b.dataset.keypad);
  b.onclick=e=>{if(!e.detail&&camera){const k=b.dataset.keypad;
   shift(k==='KeyA'?-1:k==='KeyD'?1:0,k==='KeyW'?1:k==='KeyS'?-1:0,.48);}}
 }
 canvas.onpointerdown=e=>{if(!camera||press)return;canvas.setPointerCapture(e.pointerId);press={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.focus({preventScroll:true})};
 canvas.onpointermove=e=>{if(press?.id!==e.pointerId)return;atStop=false;yaw-=(e.clientX-press.x)*.0044;pitch=Math.max(-1.27,Math.min(1.27,pitch-(e.clientY-press.y)*.0044));press.x=e.clientX;press.y=e.clientY;dirty=true};
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{if(press?.id===e.pointerId)press=null};
 function mapDraw(){
  const [x0,x1,z0,z1]=area.bounds,g=map.getContext('2d'),w=map.width,h=map.height;
  const m=8,scale=Math.min((w-2*m)/(x1-x0),(h-2*m)/(z1-z0)),X=x=>w/2+(x-(x0+x1)/2)*scale,Z=z=>h/2+(z-(z0+z1)/2)*scale;
  g.clearRect(0,0,w,h);g.fillStyle='#202e3e';g.fillRect(X(x0),Z(z0),(x1-x0)*scale,(z1-z0)*scale);
  g.strokeStyle='#6a849b';g.strokeRect(X(x0),Z(z0),(x1-x0)*scale,(z1-z0)*scale);
  g.fillStyle='#52667c';for(const [a,b,c,d] of area.colliders)g.fillRect(X(a),Z(c),(b-a)*scale,(d-c)*scale);
  for(const [x,z,r] of area.circles||[]){g.beginPath();g.arc(X(x),Z(z),r*scale,0,7);g.fill()}
  if(area.stairMap){
   const drawPath=points=>{
    g.beginPath();points.forEach(([x,z],i)=>i?g.lineTo(X(x),Z(z)):g.moveTo(X(x),Z(z)));g.stroke()
   };
   g.strokeStyle='#658599';drawPath(area.opening);
   g.strokeStyle='#b3c9dc';area.stairMap.forEach(drawPath);
   area.roomPlan.forEach(drawPath);
   if(level<.3){drawPath(area.reception);g.fill()}
  }
  if(area.walkMap){
   g.strokeStyle='#c9e1e4';g.lineWidth=1.45;
   for(const path of area.walkMap){g.beginPath();for(const [x,z] of path)g.lineTo(X(x),Z(z));g.stroke()}
  }
  world.hotspots.forEach((stop,i)=>{if((world.zones?.[stop.zone||"lobby"]||world)!==area)return;const [x,,z]=stop.target;g.beginPath();g.arc(X(x),Z(z),i===stopIndex?4.7:3.2,0,7);g.fillStyle=meta.accent;g.fill()});
  g.beginPath();g.moveTo(X(px),Z(pz));g.lineTo(X(px)-Math.sin(yaw)*10,Z(pz)-Math.cos(yaw)*10);g.strokeStyle='#fff';g.lineWidth=2;g.stroke();g.lineWidth=1;
  g.beginPath();g.arc(X(px),Z(pz),3,0,7);g.fillStyle='#fff';g.fill();
 }
 // Use an off-axis lens at the architectural viewpoints to keep verticals
 // upright. Ease back to the walking eye and centred lens as the user moves.
 function projection(){
  camera.updateProjectionMatrix();
  if(blend){
   camera.projectionMatrix.elements[9]=(2*framing.horizon-1)*blend;
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }
 }
 function go(index){
  if(!camera)return;
  const stop=world.hotspots[index]||world.entry;
  area=world.zones?.[stop.zone||'lobby']||world;
  if(world.zones)for(const room of Object.values(world.zones))room.group.visible=room===area;
  const eye=portrait&&stop.portrait||stop.eye;
  const [x,y,z]=portrait&&stop.aim||stop.target;
  [px,,pz]=eye;level=eye[1]-world.spawn[1];
  if(available(px,pz)==null)throw Error('展點位置被阻擋 '+index);
  yaw=Math.atan2(px-x,pz-z);pitch=Math.atan2(y-eye[1],Math.hypot(px-x,pz-z));
  dialog.toggleAttribute("data-clear-stairs",!!stop.clearStairs);
  framing=!portrait&&stop.framing;blend=framing?1:0;
  camera.fov=portrait?(world.portraitFov||(stop.zone?82:72)):(stop.fov||56);projection();
  note.textContent=stop.zone?'獨立創作展廊 · 非總部實景':world.notice||'室內示意 · 非實際平面或訪客動線';
  stopIndex=index;
  $('[data-stop]').textContent=index<0?stop.title:(index+1)+' / '+world.hotspots.length+'　'+stop.title;
  $('[data-info]').textContent=stop.text;
  atStop=true;dirty=true;
 }
 function shift(x,z,s){
  const n=Math.max(1,Math.ceil(s/.09));
  const dx=(Math.cos(yaw)*x-Math.sin(yaw)*z)*s/n,dz=(-Math.sin(yaw)*x-Math.cos(yaw)*z)*s/n;
  function move(x1,z1){
   const h=available(x1,z1);if(h==null)return;
   px=x1;pz=z1;level=h;dirty=true;atStop=false;
  }
  for(let i=0;i<n;i++){move(px+dx,pz);move(px,pz+dz)}
 }
 $('[data-home]').onclick=()=>go(-1);
 for(const button of dialog.querySelectorAll('[data-step]'))button.onclick=()=>{
  if(!camera||!world?.hotspots.length)return;const n=world.hotspots.length,k=+button.dataset.step;go(stopIndex<0?(k>0?0:n-1):(stopIndex+k+n)%n);
 };
 function loop(now){
  if(!open)return; const gap=now-(prev||now),dt=Math.min(.10,gap/1e3);prev=now;
  frameTime=Math.max(frameTime*.96,gap);
  const has=(a,b)=>Number(keys.has(a)||keys.has(b));
  const right=has('KeyD','ArrowRight')-has('KeyA','ArrowLeft'),forward=has('KeyW','ArrowUp')-has('KeyS','ArrowDown');
  if(right||forward)shift(right,forward,dt*(has('ShiftLeft','ShiftRight')?3.4:2.05)/Math.hypot(right,forward));
  // Back off continuously animated water on software rendering and slow devices.
  if(!document.hidden&&!reduced.matches&&world.animate&&now>=nextWater){
   const wasMoving=world.animate(now,px,pz,yaw);
   if(wasMoving){dirty=true;nextWater=now+Math.max(50,Math.min(1800,frameTime*3))}
  }
  if(!atStop&&blend){
   const prevBlend=blend;
   blend=reduced.matches?0:Math.max(0,blend-dt*2.2);
   const offset=(2*framing.horizon-1)*Math.tan(camera.fov*Math.PI/360);
   pitch=Math.max(-1.27,Math.min(1.27,pitch+Math.atan(offset*prevBlend)-Math.atan(offset*blend)));
   projection();dirty=true;
  }
  if(dirty){dirty=false;camera.position.set(px,world.spawn[1]+level-(blend?blend*framing.drop:0),pz);dir.set(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));camera.lookAt(dir.add(camera.position));renderer.render(scene,camera);mapDraw();}
  frame=requestAnimationFrame(loop);
 }
 try{
  const mod=await meta.module();if(!open)return {close:cleanup};
  world=await mod.buildInterior(T,{accent:meta.accent});if(!open)return {close:cleanup};
  if(!positionAllowed(world.spawn[0],world.spawn[2],world.bounds,world.colliders))throw Error('入口位置被阻擋');
  renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=id==='corning'?.83:id==='giant'?1.05:.94;
  scene=new T.Scene();scene.background=new T.Color(world.sky||'#263441');scene.add(world.group);
  scene.add(new T.HemisphereLight('#f3f8ff','#8e7564',2.25));
  const sun=new T.DirectionalLight('#fff4e0',1.85);sun.position.set(4,9,6);scene.add(sun);
  const fill=new T.DirectionalLight('#d9e9ff',1.05);fill.position.set(-7,4,-4);scene.add(fill);
  camera=new T.PerspectiveCamera(56,1,.045,135);camera.rotation.order='YXZ';dir=new T.Vector3();
  resize=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(devicePixelRatio,w<700?1.5:1.75));renderer.setSize(w,h,false);camera.aspect=w/h;
   const turned=portrait!==(w/h<.88);portrait=w/h<.88;
   if(atStop&&turned)go(stopIndex);
   else {camera.fov=portrait?72:(world.hotspots[stopIndex]?.fov||world.entry.fov||56);projection()}
   dirty=true;};
  observers=new ResizeObserver(resize);observers.observe(canvas);window.addEventListener('resize',resize);resize();
  go(-1);loop(performance.now());loading.hidden=true;dialog.dataset.ready='true';
 }catch(e){console.error(e);loading.textContent='這個室內模型未能載入。關閉後仍可查看原地標。';dialog.dataset.ready='error';}
 return {close:cleanup};
}
