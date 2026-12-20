import * as T from './three.js'
import {project,readPackage} from './shared/taichung-airport-v1/api.mjs'
import {makeRoads} from './airport-scene.js'
import {shots} from './airport-views.js'
const $=id=>document.getElementById(id),clamp=(a,l,r)=>Math.max(l,Math.min(r,a)),params=new URLSearchParams(location.search);
const world=$('world'),map=$('atlas'),load=$('load');
start().catch(e=>{load.hidden=false;load.textContent='場景載入失敗，請重新整理。'+e.message;console.error(e)})
async function start(){
 const data=await readPackage(),{lines,decorate,place}=makeRoads(data),marks=data.landmarks.features.sort((a,b)=>a.properties.chainageM-b.properties.chainageM)
 const scene=new T.Scene(),sky=0xc9e6f4;
 const camera=new T.PerspectiveCamera(53,1,.17,2450),renderer=new T.WebGLRenderer({canvas:world,antialias:true,alpha:false});
 renderer.setPixelRatio(Math.min(1.55,devicePixelRatio));renderer.setClearColor(sky);
 scene.fog=new T.Fog(sky,170,1230);scene.add(new T.HemisphereLight(0xeef8ff,0xfff8e6,1.81));
 const sun=new T.DirectionalLight('#fff4dd',1.95);sun.position.set(155,340,182);scene.add(sun);
 const block=new T.Group();decorate(block);scene.add(block);
 let mode='road',selected=marks[0],trip='main',s=0,line=lines.main,playing=false,rate=0,speeds=[1,4,16],offset=0,tilt=0,zoom=1,dirty=true,last=0,drag=null;
 let pressed=new Set();
 function locationAt(d){return line.parts.findLast(p=>p.s<=d)||line.parts[0]}
 function coords(f){return project(f.geometry.coordinates)}
 function adjust(){
  const mobile=innerWidth<=750&&innerHeight>520;
  const W=innerWidth,H=innerHeight,body=document.body.dataset;
  const bounds=document.querySelector('aside').getBoundingClientRect();
  const gap=mobile?0:Math.min(bounds.right+12,W*.41),top=mobile?81:0,low=mobile?H-bounds.top:0;
  const w=W-gap,h=Math.max(100,H-top-low);
  return {W,H,w,h,top,low,gap,mobile}
 }
 function resize(){
  const {W,H,w,h,gap,low,top}=adjust();renderer.setSize(W,H,false);
  map.width=Math.round(W*1.6);map.height=Math.round(H*1.6);
  camera.aspect=W/H;
  camera.setViewOffset(W,H,-gap/2,(low-top)/2,W,H);dirty=true;
 }
 function view(){
  const {W,H,w,h}=adjust();
  const focus=mode==='look'?shots[selected.id]:null;
  let pos,target;
  if(focus){
   const [x,y,z,tx,ty,tz,fov]=focus,[X,,Z]=coords(selected),rot=selected.properties.yaw;
   const setback=data.models[selected.properties.modelId].setbackM||0;
   const R=Math.hypot(x-tx,z-tz),a=Math.atan2(x-tx,z-tz)+offset;
   const rel=(u,v,t)=>new T.Vector3(X+u*Math.cos(rot)+(t-setback)*Math.sin(rot),v,Z+(t-setback)*Math.cos(rot)-u*Math.sin(rot));
   const scale=Math.max(H/h,(W/w)*1.12*(focus[7]||1.5)/(W/H));
   const mult=1;
   pos=rel(tx+Math.sin(a)*R*zoom*mult,Math.max(1.2,ty+(y-ty)*zoom*mult+R*tilt),tz+Math.cos(a)*R*zoom*mult);
   target=rel(tx,ty,tz);camera.fov=clamp(360/Math.PI*Math.atan(Math.tan(fov*Math.PI/360)*Math.max(1,scale*.89)),12,106)
  }else{
   const sample=d=>place(line.point(trip==='loop'?(line.length+d)%line.length:d));
   const d=trip==='loop'?s:Math.min(s,line.length-23);
   const a=sample(d),b=sample(d+13),c=sample(d-5);
   const dir=Math.atan2(b[0]-c[0],b[2]-c[2])+offset;camera.fov=clamp(61*zoom,36,92);
   pos=new T.Vector3(a[0],a[1]+2.45,a[2]);target=pos.clone().add(new T.Vector3(Math.sin(dir)*15,-.95+tilt*13,Math.cos(dir)*15));
   if(trip!=='loop'&&line.length-s<23){
    const last=block.getObjectByName('shuinan').position;
    const angle=Math.atan2(last.x-a[0],last.z-a[2])+offset;
    target.lerp(pos.clone().add(new T.Vector3(Math.sin(angle)*15,tilt*13,Math.cos(angle)*15)),1-(line.length-s)/23)
   }
  }
  for(const g of block.children){
   if(!g.name)continue;
   g.visible=!focus||g.name===selected.id||g.name==='streets'&&['niupu','gongming','zhongqing-cycle'].includes(selected.id)
  }
  camera.position.copy(pos);camera.lookAt(target);camera.updateProjectionMatrix();renderer.render(scene,camera)
 }
 function draw(canvas,large=false){
  const g=canvas.getContext('2d'),{w,h,gap,top}=adjust();
  const W=large?w:274,H=large?h:186;
  g.setTransform(large?1.6:2,0,0,large?1.6:2,0,0);g.fillStyle='#e4efe9';g.fillRect(0,0,innerWidth,innerHeight);
  if(large)g.translate(gap,top);
  const k=Math.min((W-(large?110:46))/7000,(H-(large?141:37))/11950);
  function point([x,y,z]){return [W/2+(x-600)*k,H/2+(z+790)*k]}
  function stroke(points,color,lw){
   g.strokeStyle=color;g.lineWidth=lw;g.lineJoin=g.lineCap='round';g.beginPath();
   for(const p of points)g.lineTo(...point(p));g.stroke()
  }
  if(large){
   g.strokeStyle='#d5e5e1';g.lineWidth=.68;
   for(let l=0;l<=W;l+=45){g.beginPath();g.moveTo(l,0);g.lineTo(l,H);g.stroke()}
   for(let l=0;l<=H;l+=45){g.beginPath();g.moveTo(0,l);g.lineTo(W,l);g.stroke()}
   for(const [major,p] of data.context.roads)stroke(p.map(([x,z])=>[x,0,z]),major?'#b2c7c5':'#cbdcd6',major?1.7:.85)
  }
  const routes=[['loop','#5577c9'],['main','#087963']];
  for(const [key,col] of routes){
   const path=lines[key].knots.map(t=>t.a);path.push(lines[key].point(lines[key].length));
   stroke(path,'#fafffc',large?8:4.7);stroke(path,col,large?4.7:2.9)
  }
  g.font='bold '+(large?13:10)+'px system-ui';g.lineWidth=3.4;g.strokeStyle='#e4efe9';g.fillStyle='#1e4451';
  const names=large?[['ctsp','東大路',-56,6],['gongming','公明路橋',-70,17],['rmq-t2','臺中國際機場',-98,-6],['shuinan','水湳',-23,23],['mcd-daya','大雅',17,7],['niupu','牛埔橋',16,5],['zhongqing-cycle','中清陸橋',18,-8]]:[['ctsp','中科',-32,10],['rmq-t2','機場',-37,-6],['shuinan','水湳',10,4]];
  for(const [id,t,u,v] of names){
   const [x,y]=point(coords(marks.find(f=>f.id===id)));
   g.strokeText(t,x+u,y+v);g.fillText(t,x+u,y+v)
  }
  if(large){
   g.fillStyle='#4c6192';g.textAlign='center';g.fillText('和睦路　·　神清路',W/2,Math.max(22,H/2-5900*k-19));g.textAlign='left';
   g.fillStyle='#247566';g.fillText('北 ↑',20,44);
   g.fillStyle='#176c5a';g.fillText('主線 19.35 km',20,H-29);g.fillStyle='#4a63a3';g.fillText('外圈 22.46 km',146,H-29)
  }
  for(const f of [...marks,null]){
   const [x,y]=point(f?coords(f):line.point(s));
   g.beginPath();g.arc(x,y,f?(large?3:2):(large?7:5),0,Math.PI*2);g.fillStyle=f?'#173e4a':'#f18027';g.fill();g.strokeStyle='white';g.lineWidth=f?1:2;g.stroke()
  }
  if(large)canvas.pick=(x,y)=>{
   let best=35**2,where;
   for(const t of line.knots){
    const [ax,ay]=point(t.a),[bx,by]=point(t.b),u=x-gap-ax,v=y-top-ay,dx=bx-ax,dy=by-ay;
    const ratio=clamp((u*dx+v*dy)/(dx*dx+dy*dy),0,1),d=(u-ratio*dx)**2+(v-ratio*dy)**2;
    if(d<best){best=d;where=t.s+t.len*ratio}
   }
   if(where!==undefined){pause();s=where;dirty=true}
  }
 }
 function pause(){playing=false;$('go').textContent='開始漫遊'}
 function reset(){offset=tilt=0;zoom=1}
 function show(m){
  mode=m;document.body.dataset.mode=m;map.hidden=m!=='map';world.hidden=m==='map';reset();
  for(const id of ['look','map','road'])$(id).setAttribute('aria-pressed',String(id===m));
  if(m!=='road')pause();resize()
 }
 function change(t,d=0){
  pause();line=lines[t];s=d;trip=t;
  for(const id of Object.keys(lines))$(id).setAttribute('aria-pressed',String(id===t));
  show(mode==='map'?'map':'road')
 }
 function render(){
  const p=locationAt(s);
  const status=data.bicycle.audit.byRoute[p.id].bicycle;
  $('notice').firstChild.nodeValue='自行車'+({unknown:'通行未核',prohibited:'禁行',push:'須牽行',permitted:'依現場標誌'}[status])+'　·　勿作導航　';
  $('section').textContent=p.name;$('dist').textContent=(s/1000).toFixed(2)+' / '+(line.length/1000).toFixed(2)+' km';
  $('seek').max=line.length;$('seek').value=s;
  if(mode==='map')draw(map,true);
  else {view();if($('inset').offsetWidth)draw($('inset'))}
  dirty=false
 }
 function frame(now){
  let dt=last?Math.min(.16,(now-last)*.001):0;last=now;
  let step=(pressed.has('w')||pressed.has('arrowup')?1:0)-(pressed.has('s')||pressed.has('arrowdown')?1:0);
  if((step||playing)&&mode==='road'){
   s=clamp(s+(step||1)*dt*speeds[rate]*10,0,line.length);
   if(s>=line.length){pause();$('note').textContent=trip==='loop'?'外圈已回到中航路與和睦路口。':'抵達中科路與經貿二路口。點上方「水湳」轉入園區。'}
   dirty=true
  }
  if(dirty)render();requestAnimationFrame(frame)
 }
 function focus(f,force=false){
  selected=f;$('poi').value=f.id;
  const p=f.properties,model=data.models[p.modelId];
  change('main',p.chainageM);$('look').disabled=!model;
  $('note').textContent=p.address+'　'+(model?.estimate||p.review||(p.modelStatus==='location-only'?'外觀未核，僅標位置。':'拖曳轉向，按 W 前進、S 倒退。'));
  $('links').replaceChildren();
  for(let [n,url] of [['定位',p.sources[0]],['立面參考',model?.sources[0]]])if(url){
   const a=document.createElement('a');a.target='_blank';a.rel='noopener';a.href=url;a.textContent=n;$('links').append(a)
  }
  if(p.traversable===false){
   const pass=document.createElement('button');pass.id='approach';pass.textContent='橋下道路';
   pass.onclick=()=>{change('main',p.chainageM-(f.id==='gongming'?93:68));show('road');tilt=f.id==='gongming'?.19:.135;dirty=true};
   $('links').append(pass)
  }
  show(model&&!force?'look':'road');
  if(!model&&p.modelStatus==='location-only'){
   const a=line.point(s),b=line.point(s+13),c=line.point(s-5),spot=block.getObjectByName(f.id).position;
   offset=Math.atan2(spot.x-a[0],spot.z-a[2])-Math.atan2(b[0]-c[0],b[2]-c[2])
  }
 }
 const access=data.bicycle;
 function reference(parent,title,url){
   const a=document.createElement('a');a.target='_blank';a.rel='noopener';a.href=url;a.textContent=title;
   parent.append(a)
 }
 for(const item of access.rules){
  const p=document.createElement('p'),key=document.createElement('span'),body=document.createElement('section');
  key.textContent=item.label;body.textContent=item.note+' ';
  if(item.source!=='osm')reference(body,'依據',access.sources[item.source]);
  p.append(key,body);$('classes').append(p)
 }
 for(const item of access.bridgeUse){
  const p=document.createElement('p');reference(p,marks.find(f=>f.id===item.id).properties.name,access.sources[item.source]);
  p.append('　'+item.note);$('bridge-rules').append(p)
 }
 $('coverage').textContent='主線 '+access.itineraries.main.count+' 段、外圈 '+access.itineraries.airportLoop.count+' 段，共用 3 段。比對 '+access.audit.wayCount+' 條來源道路與 '+access.audit.nodeCount+' 個節點，'+data.routes.features.length+' 段均未核實。高程只作畫面分層。';
 $('notice').onclick=()=>{
  pause();pressed.clear();const loc=locationAt(s);
  $('segment').textContent=loc.name+'　·　'+(s/1000).toFixed(2)+' km　·　此段通行未核';
  $('rules').showModal()
 };
 for(const f of marks)$('poi').append(new Option(f.properties.name,f.id));
 $('poi').onchange=e=>focus(marks.find(f=>f.id===e.target.value));
 for(const id of ['main','loop','full'])$(id).onclick=()=>{
  selected=marks.find(f=>f.id===(id==='loop'?'airport-junction':'ctsp'));
  $('poi').value=selected.id;$('look').disabled=true;
  change(id);$('note').textContent=id==='loop'?'中航路與和睦路口出發，沿公共道路回到同一節點。':'公明路橋從上方跨過，路線沿橋下道路前進。';$('links').replaceChildren()};
 for(const id of ['map','road','look'])$(id).onclick=()=>id==='look'?focus(selected):show(id);
 $('mini').onclick=()=>show('map');map.onclick=e=>map.pick(e.clientX,e.clientY);
 $('go').onclick=()=>{if(playing){pause();return}show('road');if(s>=line.length)s=0;playing=true;$('go').textContent='暫停'};
 $('speed').onclick=()=>{rate=(rate+1)%3;$('speed').textContent=speeds[rate]+'×'};
 function seek(d){pause();if(mode==='look')show('road');s=clamp(d,0,line.length);dirty=true}
 $('seek').oninput=e=>seek(+e.target.value);
 $('next').onclick=()=>seek(line.parts.find(p=>p.s>s+1)?.s??line.length);
 $('prev').onclick=()=>seek(line.parts.findLast(p=>p.s<s-1)?.s??0);
 window.addEventListener('keydown',e=>{
  if($('rules').open||e.target.tagName==='SELECT'||e.target.tagName==='INPUT'&&e.key.startsWith('Arrow'))return;
  let k=e.key.toLowerCase();if(['w','s','arrowup','arrowdown'].includes(k)){if(mode!=='road')show('road');pause();pressed.add(k);e.preventDefault()}
  if(k===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();$('go').click()}
 });
 window.addEventListener('keyup',e=>pressed.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>{pressed.clear();pause()});
 world.onpointerdown=e=>{world.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,offset,tilt]};
 world.onpointermove=e=>{if(!drag)return;offset=drag[2]+(e.clientX-drag[0])*.008;tilt=clamp(drag[3]+(e.clientY-drag[1])*.004,-.58,1.1);dirty=true};
 world.onlostpointercapture=()=>drag=null;world.onwheel=e=>{zoom=clamp(zoom*Math.exp(.001*e.deltaY),.46,2.75);dirty=true};
 addEventListener('resize',resize);new ResizeObserver(resize).observe(document.querySelector('aside'));
 focus(marks.find(f=>f.id===params.get('focus'))||marks[0]);if(params.get('view')==='map')show('map');if(params.get('view')==='approach')$('approach')?.click();
 render();load.hidden=true;requestAnimationFrame(frame)
}