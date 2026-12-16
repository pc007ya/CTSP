import {readFileSync as read} from 'node:fs'
import {strict as assert} from 'node:assert'
const {points,locate,drawMap,loadDistrict,clearance}=await import('./atlas.js?v=181')
const slugs=['fuke','pxmart','guoan-es','guoan-park2','ritz','ctsp-admin',"thu", "thu-farm", "thu-horse", "luce", "xitun3", "guoan2"]
const [terrain='1',width='390',height='844']=process.argv.slice(2)
let params='?terrain='+terrain+'&place=chengching&view=front&pins=0'
globalThis.innerWidth=+width;globalThis.innerHeight=+height;globalThis.devicePixelRatio=1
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
await import('./app.js?v=181')
for(let i=0;i<300&&!ticks;i++)await new Promise(r=>setTimeout(r,25))
assert.equal(errors.length,0)
ticks(190)
let canvas=el('#world')
assert(canvas.pixels?.length)
assert.equal(points.length,118)
assert(!el('#shots').hidden)

assert.equal(el('#name').textContent, '澄清醫院中港院區')
assert.equal(locate(1417,2697),109)
assert.equal(locate(1403.20766,2707.42936),109)
assert.equal(clearance(1417,2697),80)
assert(clearance(1403.20766,2707.42936)<15)
assert.notEqual(locate(1400,2715),109)

let ts=300
for(let k=0;k<4;k++){
 shots[k].onclick();ticks(ts+=180)
 assert.equal(shots[k]['aria-pressed'],true)
 assert.equal(location.searchParams.get('view'),['front','street','door','district'][k])
 assert.equal(shots[k].textContent,['街角','入口','落客區','院區鳥瞰'][k])
 await new Promise(r=>setTimeout(r,180));ticks(ts+=200)
 let {pixels,width:w,height:h}=canvas
 assert.equal(pixels.length,4*w*h)
 console.log(terrain,width,k,w,h,'OK')
}
modes[1].onclick();ticks(ts+=200)
assert.equal(document.body.className,'map')
modes[0].onclick();ticks(ts+=200)
assert.equal(document.body.className,'orbit')
assert.equal(errors.length,0)
process.exit(0)
