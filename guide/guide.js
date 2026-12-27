import {points,notes} from './data.js'
import {prepare,drawMap} from './map.js'
import {guide,networks} from './flow.js'
const $=s=>document.querySelector(s)
const view=$('#network-guide'),list=$('#list'),directory=$('#directory'),query=$('#query')
const node=(parent,tag,s)=>{const item=document.createElement(tag);if(s)item.textContent=s;parent.append(item);return item}
const ref=(p,label,url)=>{const a=node(p,'a',label+' ↗');a.href=url;a.rel='noopener noreferrer';a.target='_blank'}
const button=(p,text,go)=>{const b=node(p,'button',text);b.onclick=go;return b}
const format=v=>String(v||'').normalize('NFKC').toLowerCase().replaceAll('臺','台').replace(/\s/g,'')
let roads,show,rows=[],routeKey='campus'
const transit=[
 ['1F　經貿路側大廳','2026 年 10 月啟用初期，市區公車與國道客運均可見於一樓。現場紀錄有藍色月台立柱及臨時售票處。','交通局進駐公告','https://www.traffic.taichung.gov.tw/news/index-1.asp?Parser=9%2C4%2C20%2C%2C%2C%2C21777%2C%2C%2C%2C1'],
 ['2F、3F　規劃空間','國道客運月台是規劃內容，目前營運樓層待核實。搭車請以現場公告為準。','市府規劃說明','https://www.taichung.gov.tw/3291626/post']
]
function toggle(open){
 document.body.classList.toggle('find',open)
 directory.setAttribute('aria-expanded',String(open));directory.textContent=open?'回到導覽':'地標列表'
 window.scrollTo(0,0)
 if(open)query.focus({preventScroll:true})
}
function current(key){
 for(const r of rows)r.b.setAttribute('aria-current',String(r.key===key))
 toggle(false)
}
function select(i){open('p'+i)}
function open(key){
 const note=notes.find(v=>v.key===key),i=/^p\d+$/.test(key)?Number(key.slice(1)):-1,p=points[i]
 if(!note&&!p&&!Object.hasOwn(roads,key))key='campus'
 current(key);show.cancel()
 if(!note&&!p){
  routeKey=key;show.page(key);return
 }
 if(Object.hasOwn(roads,view.dataset.active))routeKey=view.dataset.active
 history.replaceState(null,'','#'+key)
 view.dataset.active=key
 view.replaceChildren()
 const a=node(view,'article')
 node(a,'small',note?'中央公園　／　資訊卡':(i+1)+' / 155　　'+p.kind)
 node(a,'h2',note?.name||p.name)
 const address=note?.address||note?.area||p?.address
 if(address)node(a,'b',address)
 if(note){
  node(a,'p',note.notice)
  for(const v of note.items){node(a,'h3',v.heading);node(a,'p',v.text);ref(a,v.link,v.source)}
 }else{
  node(a,'p',p.copy)
  if(i===119){
   for(const [t,body,label,url] of transit){node(a,'h3',t);node(a,'p',body);ref(a,label,url)}
   node(a,'br');ref(a,'2026 年 10 月現場紀錄','https://buuz.tw/sutcenter/')
  }
  const c=node(a,'canvas')
  c.width=1000;c.height=500;c.setAttribute('aria-label',p.name+'周邊模型位置')
  const z=i===121||i===129?.092:i===117?.12:i<6?.36:i>=130?1.5:.68
  const ctx=c.getContext('2d')
  drawMap(ctx,500,250,p.x,p.z,z,i)
  ctx.beginPath();ctx.arc(500,250,12,0,Math.PI*2);ctx.fillStyle='#b33837';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.stroke()
  node(a,'small','紅點標示模型位置，未標出實際入口。')
  if(i===24||i===27)button(a,'校門至教堂 · 步行導覽',()=>open('campus'))
  if(i===117||i===120){button(a,'園內步行與外圈分流',()=>open('visit'));button(a,notes[+(i===117)].shortcut,()=>open(notes[+(i===117)].key))}
  if(i===129)button(a,'外圈自行車導覽',()=>open('ring'))
  if(p.slug){const link=node(a,'a','原站地標頁 ↗');link.href='../?place='+encodeURIComponent(p.slug)}
 }
 button(view,'返回分流導覽',()=>open(routeKey))
 view.focus({preventScroll:true})
}
function filter(){
 const term=format(query.value)
 let p=0,n=0
 for(const r of rows){
  r.b.hidden=!r.terms.includes(term)
  if(!r.b.hidden){if(r.b.hasAttribute('data-index'))p++;else n++}
 }
 $('#count').textContent=p+n?p+' 個地標　·　'+n+' 則資訊':'找不到相符的地標或資訊'
 list.scrollTop=0
}
async function init(){
 const response=await fetch('../streets17.json')
 if(!response.ok)throw Error('missing base')
 const source=await response.json()
 roads=networks(source.roads)
 // Keep the five independent itineraries on their original stationing.
 const overlay=await import('./links.js').then(m=>m.supplement(source.roads)).catch(()=>null)
 if(overlay){source.roads=overlay.roads;source.lots.push(...overlay.lots)}
 prepare(source)
 show=guide(roads,view,select)
 for(const [i,p] of [...notes,...points].entries()){
  const key=p.key??'p'+(i-notes.length)
  const b=button(list,p.name,()=>open(key))
  if(p.key)b.dataset.parkNote=p.key;else b.dataset.index=String(i-notes.length)
  node(b,'small',p.key?'資訊 · '+p.area:p.address||p.kind)
  const terms=format([p.name,p.address,p.short,p.keywords,p.area,p.brand,p.kind,p.description,p.slug,p.brand==='YouBike'?p.copy:'',key==='p120'?'Gate 2 水湳空軍一號':''].join(' '))
  rows.push({key,b,terms})
 }
 query.oninput=filter;filter()
 directory.onclick=()=>toggle(!document.body.classList.contains('find'))
 document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>open(b.dataset.pick))
 window.addEventListener('hashchange',()=>open(location.hash.slice(1)))
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('find'))toggle(false)})
 open(location.hash.slice(1))
}
init().catch(e=>{
 console.error(e);view.textContent='底圖版本或路段端點無法核對，已停止導覽。請重新整理或返回中科漫遊。'
})
