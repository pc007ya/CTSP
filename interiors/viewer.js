import * as T from './three-indoor-r187.js';
export const catalog={
 giant:{title:'巨大集團全球總部',kicker:'GIANT GROUP',accent:'#36ace1',place:'giant',module:()=>import('./ctsp-giant.js?v=1')},
 tsmc:{title:'台積電十五廠',kicker:'TSMC FAB 15',accent:'#d86c69',place:'15b',module:()=>import('./ctsp-tsmc.js?v=1')},
 corning:{title:'台灣康寧台中廠',kicker:'CORNING TAICHUNG',accent:'#60d5c8',place:'corning',module:()=>import('./ctsp-corning.js?v=1')}
};
const html=`<header><div><p data-kicker></p><h2 id="indoor-title"></h2><small>室內示意・非實際平面或訪客動線</small></div><button type="button" id="indoor-close" aria-label="返回園區">← 園區</button></header>
<div class="indoor-stage"><canvas aria-label="第一人稱室內漫遊，拖動轉向" tabindex="0"></canvas><div class="indoor-reticle" aria-hidden="true"></div><p data-loading role="status">載入室內模型…</p></div>
<aside><canvas class="indoor-map" width="192" height="146" aria-label="室內示意方位圖"></canvas><div><strong data-stop></strong><p data-info></p></div></aside>
<footer><button type="button" data-step="-1" aria-label="上一展點">‹</button><button type="button" data-home>入口</button><button type="button" data-step="1" aria-label="下一展點">›</button><span class="indoor-hint">拖曳轉向 · WASD／方向鍵移動</span></footer>
<div class="indoor-pad" aria-label="觸控移動"><button type="button" data-keypad="KeyW" aria-label="前進">↑</button><button type="button" data-keypad="KeyA" aria-label="向左">←</button><button type="button" data-keypad="KeyS" aria-label="後退">↓</button><button type="button" data-keypad="KeyD" aria-label="向右">→</button></div>`;
export function positionAllowed(x,z,bounds,colliders,r=.31){
 return x>=bounds[0]+r&&x<=bounds[1]-r&&z>=bounds[2]+r&&z<=bounds[3]-r&&!colliders.some(([x1,x2,z1,z2])=>x>x1-r&&x<x2+r&&z>z1-r&&z<z2+r);
}
const keysUsed=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','Escape']);
export async function openInterior(id,{returnFocus}={}){
 const meta=catalog[id]; if(!meta)throw Error('找不到室內場景');
 const dialog=document.createElement('dialog');dialog.className='indoor';dialog.setAttribute('aria-labelledby','indoor-title');dialog.style.setProperty('--scene-accent',meta.accent);
 dialog.innerHTML=html;document.body.append(dialog);const $=sel=>dialog.querySelector(sel);
 $('[data-kicker]').textContent=meta.kicker;$('#indoor-title').textContent=meta.title;
 const canvas=$('.indoor-stage canvas'),map=$('.indoor-map'),loading=$('[data-loading]'),keys=new Set();
 let renderer,world,scene,frame=0,open=true,press=null,resize,observers=null,yaw=0,pitch=0,stopIndex=-1,prev=0,dirty=true;
 let camera,dir,px,pz;
 const previousFocus=returnFocus||document.activeElement;
 const body=document.body;
 function cleanup(){
  if(!open)return;open=false;cancelAnimationFrame(frame);observers?.disconnect();if(resize)window.removeEventListener('resize',resize);
  window.removeEventListener('keydown',down,true);window.removeEventListener('keyup',up,true);window.removeEventListener('blur',clear);
  if(scene){const geos=new Set(),materials=new Set(),textures=new Set();scene.traverse(o=>{if(o.geometry)geos.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[])materials.add(m)});
   for(const m of materials){for(const v of Object.values(m))if(v?.isTexture)textures.add(v);m.dispose()}for(const g of geos)g.dispose();for(const t of textures)t.dispose();}
  renderer?.dispose();renderer?.forceContextLoss();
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
  b.onpointerdown=e=>{keys.add(b.dataset.keypad);b.setPointerCapture(e.pointerId)};
  b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>keys.delete(b.dataset.keypad);
  b.onclick=e=>{if(!e.detail&&world){const k=b.dataset.keypad;
   shift(k==='KeyA'?-1:k==='KeyD'?1:0,k==='KeyW'?1:k==='KeyS'?-1:0,.48);}}
 }
 canvas.onpointerdown=e=>{if(!world||press)return;canvas.setPointerCapture(e.pointerId);press={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.focus({preventScroll:true})};
 canvas.onpointermove=e=>{if(press?.id!==e.pointerId)return;yaw-=(e.clientX-press.x)*.0044;pitch=Math.max(-1.27,Math.min(1.27,pitch-(e.clientY-press.y)*.0044));press.x=e.clientX;press.y=e.clientY;dirty=true};
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=()=>press=null;
 function mapDraw(){
  const [x0,x1,z0,z1]=world.bounds,g=map.getContext('2d'),w=map.width,h=map.height;
  const m=8,scale=Math.min((w-2*m)/(x1-x0),(h-2*m)/(z1-z0)),X=x=>w/2+(x-(x0+x1)/2)*scale,Z=z=>h/2+(z-(z0+z1)/2)*scale;
  g.clearRect(0,0,w,h);g.fillStyle='#202e3e';g.fillRect(X(x0),Z(z0),(x1-x0)*scale,(z1-z0)*scale);
  g.strokeStyle='#6a849b';g.strokeRect(X(x0),Z(z0),(x1-x0)*scale,(z1-z0)*scale);
  g.fillStyle='#52667c';for(const [a,b,c,d] of world.colliders)g.fillRect(X(a),Z(c),(b-a)*scale,(d-c)*scale);
  world.hotspots.forEach((stop,i)=>{const [x,,z]=stop.position;g.beginPath();g.arc(X(x),Z(z),i===stopIndex?4.7:3.2,0,7);g.fillStyle=meta.accent;g.fill()});
  g.beginPath();g.moveTo(X(px),Z(pz));g.lineTo(X(px)-Math.sin(yaw)*10,Z(pz)-Math.cos(yaw)*10);g.strokeStyle='#fff';g.lineWidth=2;g.stroke();g.lineWidth=1;
  g.beginPath();g.arc(X(px),Z(pz),3,0,7);g.fillStyle='#fff';g.fill();
 }
 function go(index){
  if(!world)return;
  const stop=world.hotspots[index];let p=stop?.position;
  if(!p){[px,,pz]=world.spawn;yaw=0;pitch=0;stopIndex=-1; $('[data-stop]').textContent='入口';$('[data-info]').textContent='自由走動，或依序前往各展點。';dirty=true;return;}
  let chosen=null;
  for(const r of [2.5,3.1,3.8,4.5,5.5,6.5]){
   for(const t of [0,.3,-.3,.65,-.65,1.1,-1.1,1.57,-1.57,2.35,-2.35,Math.PI]){
    const x=p[0]+Math.sin(t)*r,z=p[2]+Math.cos(t)*r;
    if(positionAllowed(x,z,world.bounds,world.colliders)){chosen=[x,z];break;}
   } if(chosen)break;
  }
  if(chosen){[px,pz]=chosen;yaw=Math.atan2(px-p[0],pz-p[2]);pitch=Math.atan2(p[1]-world.spawn[1],Math.hypot(px-p[0],pz-p[2]))}
  stopIndex=index;$('[data-stop]').textContent=stop.title;$('[data-info]').textContent=stop.text;dirty=true;
 }
 function shift(x,z,s){
  const dx=(Math.cos(yaw)*x-Math.sin(yaw)*z)*s,dz=(-Math.sin(yaw)*x-Math.cos(yaw)*z)*s;
  if(positionAllowed(px+dx,pz,world.bounds,world.colliders)){px+=dx;dirty=true}
  if(positionAllowed(px,pz+dz,world.bounds,world.colliders)){pz+=dz;dirty=true}
 }
 $('[data-home]').onclick=()=>go(-1);
 for(const button of dialog.querySelectorAll('[data-step]'))button.onclick=()=>{
  if(!world?.hotspots.length)return;const n=world.hotspots.length,k=+button.dataset.step;go(stopIndex<0?(k>0?0:n-1):(stopIndex+k+n)%n);
 };
 function loop(now){
  if(!open)return; const dt=Math.min(.05,(now-(prev||now))/1e3);prev=now;
  const has=(a,b)=>Number(keys.has(a)||keys.has(b));
  const right=has('KeyD','ArrowRight')-has('KeyA','ArrowLeft'),forward=has('KeyW','ArrowUp')-has('KeyS','ArrowDown');
  if(right||forward)shift(right,forward,dt*(has('ShiftLeft','ShiftRight')?3.4:2.05)/Math.hypot(right,forward));
  if(dirty){dirty=false;camera.position.set(px,world.spawn[1],pz);dir.set(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));camera.lookAt(dir.add(camera.position));renderer.render(scene,camera);mapDraw();}
  frame=requestAnimationFrame(loop);
 }
 try{
  const mod=await meta.module();if(!open)return {close:cleanup};
  world=await mod.buildInterior(T,{accent:meta.accent});if(!open)return {close:cleanup};
  if(!positionAllowed(world.spawn[0],world.spawn[2],world.bounds,world.colliders))throw Error('入口位置被阻擋');
  renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  scene=new T.Scene();scene.background=new T.Color('#263441');scene.add(world.group);
  scene.add(new T.HemisphereLight('#f3f8ff','#8e7564',2.25));
  const sun=new T.DirectionalLight('#fff4e0',1.85);sun.position.set(4,9,6);scene.add(sun);
  const fill=new T.DirectionalLight('#d9e9ff',1.05);fill.position.set(-7,4,-4);scene.add(fill);
  camera=new T.PerspectiveCamera(56,1,.045,135);camera.rotation.order='YXZ';dir=new T.Vector3();
  resize=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(devicePixelRatio,w<700?1.5:1.75));renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h<.88?68:56;camera.updateProjectionMatrix();dirty=true;};
  observers=new ResizeObserver(resize);observers.observe(canvas);window.addEventListener('resize',resize);resize();
  loading.hidden=true;dialog.dataset.ready='true';go(-1);frame=requestAnimationFrame(loop);
 }catch(e){console.error(e);loading.textContent='這個室內模型未能載入。關閉後仍可查看原地標。';dialog.dataset.ready='error';}
 return {close:cleanup};
}
