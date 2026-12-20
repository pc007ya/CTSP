import {readFileSync as read} from 'node:fs'
import {strict as assert} from 'node:assert'
const {points,locate,drawMap,loadDistrict,clearance}=await import('./atlas.js?v=192')
const slugs=['fuke','pxmart','guoan-es','guoan-park2','ritz','ctsp-admin',"thu", "thu-farm", "thu-horse", "luce", "xitun3", "guoan2"]
let params='?terrain=1&place=fuke'
globalThis.innerWidth=390;globalThis.innerHeight=844;globalThis.devicePixelRatio=1
globalThis.location=new URL('https://pc007ya.github.io/CTSP/'+params)
globalThis.history={replaceState(a,b,c){location.search=c}}
globalThis.addEventListener=()=>{}
globalThis.matchMedia=()=>({matches:false})
globalThis.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
let ticks
globalThis.requestAnimationFrame=fn=>{ticks=fn}
const elements={}
function elem(id){
 let el={id,dataset:{},firstElementChild:{style:{}},hidden:false,style:{setProperty(){}},classList:{toggle(){},add(){},remove(){}},setAttribute(k,v){this[k]=v},append(){},getBoundingClientRect(){return {top:608,right:380}},getContext(k){if(k==='webgl2')return null;return new Proxy({canvas:this,createImageData(w,h){return {data:new Uint8Array(w*h*4)}},putImageData(img){el.pixels=img.data}},{get:(t,p)=>t[p]||(()=>{})})}}
 return el
}
let el=id=>elements[id]??=elem(id)
let shots=Array.from({length:6},(_,i)=>elem('shot'+i))
let modes=['orbit','map','fly','render'].map(mode=>Object.assign(elem(mode),{dataset:{mode}}))
globalThis.document={querySelector:el,querySelectorAll:sel=>sel==='[data-shot]'?shots:sel==='[data-mode]'||sel==='nav button'?modes:[],body:{},createElement:elem}
globalThis.fetch=async path=>new Response(read(new URL(path,location).pathname.split('/').pop()))
let errors=[]
console.error=(e)=>{errors.push(e);console.log(e)}
await import('./app.js?v=192')
for(let i=0;i<300&&!ticks;i++)await new Promise(r=>setTimeout(r,25))
assert.equal(errors.length,0)
ticks(190)
let canvas=el('#world')
assert(canvas.pixels?.length)
assert.equal(points.length,155)
assert(!el('#shots').hidden)
let tm=210
for(let i=13;i<=29;i++){
 if([13,19,20,21,22,23,24,25,26,27,28,29].includes(i)){
  let id=[13,19,20,21,22,23,24,25,26,27,28,29].indexOf(i)
  assert(location.search.includes(slugs[id]))
  assert.equal(el('#name').textContent,points[i].name)
  let k=0
  for(let s of shots.filter(v=>!v.hidden)){
   s.onclick();assert.equal(s['aria-pressed'],true);assert(location.search.includes('view='+['front','street','door','district','west','east'][k++]));tm+=120;ticks(tm)
  }
  assert.equal(k,[6,4,6,4,6,6,6,6,6,6,6,6][id])
  modes[1].onclick();tm+=220;ticks(tm);assert.equal(document.body.className,'map')
  drawMap(el('#plan').getContext('2d'),390,844,points[i].x,points[i].z,3,i)
  modes[0].onclick();shots[0].onclick();tm+=150;ticks(tm)
  console.log(i,k,points[i].name,'OK')
 }
 el('#next').onclick()
}
for(const [index,slug] of ["guoan1","rulai","dubai","hyatt","blueocean","tianhan","xitun-shops","yumen-parking","fushun","guankuo","leader","noble","yongfu","fuke-north","fuke-south","fuke-east","fulin-park","fuke-lanes","shuitou","garden","park-estate","village","yongfu-cross","fuan-bridge","jmall","star-msquare","star-fukang","star-village","mc-jmall","mc-xitun","mc-zhonggang","seven-61","seven-62","seven-63","seven-64","seven-65","seven-66","seven-67","seven-68","seven-69","seven-70","seven-71","seven-72","seven-73","seven-74","seven-75","seven-76","seven-77","seven-78","family-79","family-80","family-81","family-82","family-83","family-84","family-85","family-86","family-87","family-88","seven-89","seven-90","seven-91","seven-92","seven-93","seven-94","seven-95","family-96","star-97","star-98","star-99","seven-100","seven-101","seven-102","seven-103","seven-104","seven-105","family-106","family-107","seven-108","chengching","fuke-east","crescent","ticec","greenmuseum","film","harp","guangfu","central","giant-liv","shuinan-transit","park-visitor","shuinan","giant-flagship","dangdai-one","dangdai-shoufu","funkyland","flight-play","park-lake","park-north-lake","park-cycle","yb-500606235","yb-500606228","yb-500606220","yb-500606034","yb-500606171","yb-500606033","yb-500606032","yb-500606031","yb-500606227","yb-500606030","yb-500606146","yb-500606023","yb-500606012","yb-500606054","yb-500606165","yb-500606150","yb-500606056","yb-500606093","yb-500608059","yb-500608112","yb-500608060","yb-500608012","yb-500608119","yb-500606219","yb-500606153"].entries()){
 assert.equal(location.searchParams.get('place'),slug)
 assert.equal(el('#name').textContent,points[30+index].name)
 for(const b of shots.filter(b=>!b.hidden)){b.onclick();assert.equal(b['aria-pressed'],true)}
 el('#next').onclick()
}
assert(location.search.includes('place=giant'))
for(const place of [['facade','lobby'],['stairs','walk']]){
 for(let j=0;j<2;j++){
  const b=shots[4+j];assert(!b.hidden);b.onclick();ticks(tm+=150)
  assert(location.search.includes('view='+place[j]))
 }
 el('#next').onclick()
}
modes[2].onclick();tm+=150;ticks(tm);assert.equal(document.body.className,'fly')
for(let [id,x,z] of [[13,1021,2117],[19,1018,2348],[20,135,1787],[21,641,2016],[22,773,1510],[23,701,-251],[24,36,3186],[25,692,3311],[26,655,3234],[27,-40,3622],[28,552,2029],[29,575,1768]]){
 assert.equal(locate(x,z),id)
 assert(Number.isFinite(clearance(x,z)))
}
for(const [i,list] of Object.entries(JSON.parse(read('streets17.json')).landmarks)){
 if(+i<31||+i===37)continue
 if(+i>=54){
  const p=points[i]
  assert.equal(locate(p.x,p.z),+i,'shop footprint '+i)
  assert(Number.isFinite(clearance(p.x,p.z)))
  continue
 }
 for(const [poly] of list){
  let hit=false
  for(const [x,z] of poly)for(const dx of [-.2,.2])for(const dz of [-.2,.2]){
   if(locate(x+dx,z+dz)===+i && clearance(x+dx,z+dz)>4)hit=true
  }
  assert(hit,'missing footprint '+i)
 }
}
console.log('fly, map, clearance, POI lookup, navigation OK')
// Verify reversible projection, pin visibility and progressive export.
for(const button of modes){
 button.onclick()
 const name=button.dataset.mode
 assert.equal(document.body.className,name)
 el('#home').onclick();ticks(tm+=100)
 assert.equal(el('#home')['aria-pressed'],true)
 el('#plus').onclick();ticks(tm+=100)
 el('#home').onclick();ticks(tm+=100)
 assert.equal(el('#home')['aria-pressed'],false)
 assert.equal(document.body.className,name)
}
canvas.toBlob=cb=>cb(new Blob(['test']))
await new Promise(r=>setTimeout(r,350))
ticks(tm+=380)
assert.equal(el('#png').disabled,false)
el('#plus').onclick();ticks(tm+=100)
assert.equal(el('#png').disabled,true)
modes[0].onclick()
let saved,nextURL
globalThis.sessionStorage={setItem(k,v){saved=JSON.parse(v)}}
location.assign=u=>{nextURL=u}
el('#terrain').onclick()
assert.equal(el('#pins').hidden,true)
assert.equal(nextURL.searchParams.get('pins'),'0')
assert.equal(nextURL.searchParams.get('terrain'),'0')
assert.equal(saved.pose.mode,'orbit')
el('#tags').onclick()
assert.equal(el('#pins').hidden,false)
assert.equal(errors.length,0)
console.log('projection, render, PNG invalidation, terrain and pins OK')
process.exit(0)
