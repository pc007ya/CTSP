// CTSP 分流 R1. Unchanged paths, stationing, separation guards and native Canvas layers.
import {points,loop,outerLength,visitor,promenades} from './data.js'
import {drawMap} from './map.js'
const labels={
 campus:['A','步行','東海校門到路思義教堂','校門內側','教堂旁的約農路',['東海校門','約農路林蔭段','約農橋','教堂旁停步']],
 south:['B','公路','東大路・臺灣大道側','東大路一段','福壽橋前',['臺灣大道北側','東大路一段','福壽橋前']],
 north:['B','公路','東大路・中科路側','科園路側','中科路側',['科園路側','園區路段','中科路側']],
 visit:['C','步行','中央公園・遊客中心旁','園內步道','遊客中心南側',['園內步道','步道轉折','遊客中心南側']],
 ring:['C','自行車','中央公園・外圈騎行','外圈北段','返回起點',['北段出發','東側','南段','西側','返回起點']]
}
const papers=["https://tcs.thu.edu.tw/web/news/detail.php?id=48","https://fineart.thu.edu.tw/web/artcenter/page.php?lang=zh_tw&scid=44&sid=72","https://www.tchac.taichung.gov.tw/building?pid=168&uid=33","https://www.taichung.gov.tw/998458/post","https://www.ud.taichung.gov.tw/media/1112430/中科擴二變更主要計畫書.pdf","https://cpark.taichung.gov.tw/main/311","https://www.taichung.gov.tw/2021783/post"]
const hyp=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export function networks(roads){
 function street(i,name,width){
  const [p,w,n]=roads[i]
  if(n!==name||w!==width)throw Error('原圖資版本或路名不符')
  return p
 }
 const joi=(...paths)=>paths.reduce((a,p)=>{
  if(hyp(a.at(-1),p[0])!==0)throw Error('路段端點不同，停止導覽')
  return a.concat(p.slice(1))
 })
 const lane=i=>street(i,'東大路一段',13.7)
 const p=street(1256,'',30)
 if(JSON.stringify(p)!=='[[75,-19],[75,130],[91,365],[116,654]]')throw Error('中科路側圖資不同')
 const paths={
  campus:[joi(street(967,'約農路',10),street(950,'約農橋',5.2),street(948,'約農路',10),street(1020,'約農路',10),street(936,'約農路',10).slice(0,3)),[0,17,23,32]],
  south:[joi(lane(671),lane(852),lane(813)),[0,7,12]],
  north:[[...p].reverse(),[0,1,3]],
  visit:[promenades[7].slice(-3).reverse(),[0,1,2]],
  ring:[loop,[0,10,24,34,46]]
 }
 const bins=Object.create(null)
 for(const [id,[line,marks]] of Object.entries(paths)){
  const [tab,mode,name,from,to,stops]=labels[id],chain=[0],pts=line.map(v=>Object.freeze([...v]))
  for(let i=1;i<pts.length;i++){
   const d=hyp(pts[i-1],pts[i])
   if(!Number.isFinite(d)||d<=0)throw Error('缺少有效路段')
   chain.push(chain.at(-1)+d)
  }
  if(pts.length-1!==marks.at(-1)||marks.length!==stops.length)throw Error(id+' 端點未核對')
  bins[id]=Object.freeze({id,tab,mode,name,from,to,stops:Object.freeze(stops),pts:Object.freeze(pts),chain:Object.freeze(chain),marks:Object.freeze(marks.map(i=>chain[i])),length:chain.at(-1)})
 }
 if(hyp(loop[0],loop.at(-1))!==0||bins.ring.length!==outerLength)throw Error('外圈未閉合')
 return Object.freeze(bins)
}
// Only the currently selected path and mode can advance. Missing edges are never bridged.
export function locate(net,id,mode,s){
 if(typeof id!=='string'||!Object.hasOwn(net,id)||net[id].mode!==mode||!Number.isFinite(s)||s<0||s>net[id].length)return null
 const r=net[id],k=r.chain.findIndex((d,i)=>i>0&&d>=s),q=(s-r.chain[k-1])/(r.chain[k]-r.chain[k-1])
 const xy=q===1?r.pts[k]:r.pts[k-1].map((v,i)=>v+q*(r.pts[k][i]-v))
 return {id,mode,s,xy,k,stop:s===r.length,next:s===r.length?null:k}
}
const color={步行:'#225ac8',公路:'#a25215',自行車:'#007363'}
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
function path(c,p,w,col){
 c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
 c.lineCap=c.lineJoin='round';c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function dot(c,x,y,r,fill,outline='#fff',w=2){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill()
 c.strokeStyle=outline;c.lineWidth=w;c.stroke()
}
function text(c,t,x,y,size=14,col='#1d3148',align='left'){
 c.font='bold '+size+'px "Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif'
 c.textBaseline='middle';c.textAlign=align;c.fillStyle=col;c.fillText(t,x,y)
}
function tag(c,x,y,name,bg='#143554'){
 const w=18+Array.from(name).reduce((a,b)=>a+(b.charCodeAt(0)>255?15:9),0)
 x=clamp(x,7,493-w);y=clamp(y,6,289)
 c.fillStyle=bg;c.beginPath();c.roundRect(x,y,w,26,7);c.fill()
 text(c,name,x+w/2,y+13,14,'#fff','center')
}
function tile(canvas,r,pos){
 const W=500,H=322,c=canvas.getContext('2d'),id=r.id
 const target=id==='campus'?27:id==='visit'||id==='ring'?visitor:-2
 const [x,z,s]={campus:[-11,3405,.535],south:[57,2762,.325],north:[85,316,.36],visit:[5280,1905,1.54],ring:[5002,1325,.155]}[id]
 const at=([u,v])=>[250+(u-x)*s,161+(v-z)*s],xy=r.pts.map(at),tint=color[r.mode]
 c.save()
 drawMap(c,W,H,x,z,s,target)
 c.scale(c.canvas.width/W,c.canvas.height/H)
 c.fillStyle='rgba(248,251,255,.29)';c.fillRect(0,0,W,H)
 if(id==='visit'){
  path(c,loop.map(at),6,'white');path(c,loop.map(at),3.7,color.自行車)
  tag(c,289,43,'外圈自行車',color.自行車)
 }
 path(c,xy,8,'#fff');path(c,xy,4.5,tint)
 const [ax,ay]=xy[0],[bx,by]=xy.at(-1)
 dot(c,ax,ay,6,tint);dot(c,bx,by,6,tint)
 if(id==='campus'){
  tag(c,ax+16,ay-10,'校門起步',tint);tag(c,bx-110,by-12,'路旁停步',tint)
  const q=points[27],[u,v]=at([q.x,q.z])
  dot(c,u,v,4,'#923c17');tag(c,u+13,v-13,'路思義教堂','#854424')
  tag(c,xy[23][0]+19,xy[23][1]-9,'約農橋')
 }else if(id==='ring'){
  tag(c,ax-145,ay+1,'北側起終點',tint)
  const q=points[visitor],[u,v]=at([q.x,q.z]);dot(c,u,v,3,'#854424')
  tag(c,u+21,v-14,'遊客中心','#854424')
 }else if(id==='visit'){
  tag(c,ax-93,ay-15,'園內步道',tint);tag(c,bx+14,by+23,'路旁停步',tint)
  const q=points[visitor],[u,v]=at([q.x,q.z]);dot(c,u,v,5,'#854424')
  tag(c,u-101,v-25,'遊客中心','#854424')
 }else{
  tag(c,ax+17,ay-11,r.from,tint);tag(c,bx+17,by-14,r.to,tint)
  tag(c,14,15,id==='south'?'南段取樣':'北段取樣')
 }
 dot(c,470,27,18,'#f9fcff','#d2dee5',1)
 path(c,[[464,24],[470,15],[476,24]],2.3,'#12334c')
 text(c,'北',470,34,12,'#12334c','center')
 const [u,v]=at(pos.xy)
 dot(c,u,v,10,'#fff',tint,2.8);dot(c,u,v,5,tint,tint,1)
 c.restore()
}
function section(canvas,r){
 const c=canvas.getContext('2d');c.save();c.scale(2,2)
 c.fillStyle='#102d46';c.fillRect(0,0,500,154)
 text(c,'東大公園附近   /   2024 計畫書的道路寬度',16,19,16,'#fff')
 for(const [i,title,w,note]of [[0,'南往臺灣大道',150,'約 30 m'],[1,'北往中科路',300,'約 60 m']]){
  const y=50+i*43,active=(r.id==='south')===(i===0)
  text(c,title,16,y,14,active?'#fdd88b':'#d5e7ed')
  c.fillStyle=active?'#f4bc74':'#8fb1be';c.fillRect(125,y-10,w,20)
  c.fillStyle='#183149';c.fillRect(125+w/2-(i?5:1),y-10,i?10:2,20)
  text(c,note,486,y,15,'white','right')
 }
 text(c,'同一比例  ·  中線示意標線／實體分隔  ·  非現行車道配置',16,132,14,'#deedf6')
 c.restore()
}
const words={
 campus:['校門進入約農路，經林蔭段與約農橋，到教堂旁停步。可從路邊望向教堂本體，鐘樓另立。','2023 年校方租賃動線圖標出三處禁行區，未畫出教堂的對外騎行接線。此處只提供步行導覽，不推論私人自行車的現行規定。'],
 south:['由臺灣大道北側獨立起步。東大路往北通向台 10 線，本次公路預覽只到福壽橋前。','2024 年計畫書記載南段以標線分隔。模型這一側的路帶繪製寬度為 13.7 m，不能直接與整條道路的 30 m 比較。'],
 north:['由科園路側另行開始，沿園區原有道路向中科路方向預覽。','2024 年計畫書記載北段有中央實體分隔，車道配置隨路段而異。此處模型以一條 30 m 路帶表示，尚未還原約 60 m 的完整斷面。'],
 visit:['沿模型步道走到遊客中心南側，停在路邊。外圈自行車道保持獨立。','官方藍色運動步道經遊客中心。圖上藍線為原模型步行段示意，未與官方藍線精確套合。飛樂位於遊客中心旁，入口未定位。'],
 ring:['原有自行車外圈，從北側騎完一圈回到起點。若想參觀遊客中心，請另選園內步行。','市府分流規劃涵蓋外緣與微笑曲線。模型環線供虛擬導覽，未核對所有路口。沒有通往園內步道或飛樂的騎行分支。']
}

export function guide(net,view,select){
 const button=(label,run)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=run;return b}
 let timer=0
 function cancel(){if(timer)clearInterval(timer);timer=0}
 window.addEventListener('pagehide',()=>{const play=view.querySelector('#flow-play');if(timer&&play)play.click();cancel()})
  function page(id){
   if(!Object.hasOwn(net,id))return
   cancel(); history.replaceState(null,"","#"+id);window.scrollTo(0,0)
   const r=net[id],cross=r.tab==='B',lookup=s=>view.querySelector(s)
   view.innerHTML='<h2>步行與騎行分流</h2><div class="pick" id="network-tabs"></div><div class="pick" id="network-mode"></div><div id="flow-name"></div><canvas id="flow-map" width="1000" height="644" role="img"></canvas><div class="meter"><b id="flow-now"></b><span id="flow-read"></span></div><input id="flow-range" type="range" aria-label="導覽進度" min="0" max="1000" step="1" value="0"><div class="pick" id="flow-control"></div><div class="flow-text"></div><div class="pick" id="flow-actions"></div>'
   const group=(section,names)=>{
    const g=lookup(section)
    for(const [k,name] of names){
     const b=button(name,()=>page(k));b.dataset.trace=k
     b.setAttribute('aria-pressed',String(section==='#network-tabs'?r.tab===net[k].tab:k===id));g.append(b)
    }
   }
   group('#network-tabs',[['campus','A 東海'],['south','B 東大路'],['visit','C 中央公園']])
   if(cross)group('#network-mode',[['south','南段 · 臺灣大道側'],['north','北段 · 中科路側']])
   if(r.tab==='C')group('#network-mode',[['visit','園內步行'],['ring','外圈自行車']])
   const chart=lookup('#flow-map'),range=lookup('#flow-range'),h=lookup('#flow-name')
   chart.setAttribute('aria-label',r.name+'，'+r.mode+'模型示意，非實地導航')
   h.textContent=(cross?'道路斷面預覽':r.mode)+'   /   '+r.name
   h.style.color=color[r.mode]
   view.dataset.active=id
   const msg=lookup('.flow-text')
   function para(t){const v=document.createElement('p');v.textContent=t;msg.append(v)}
   para(words[id][0])
   if(cross){
    const cv=document.createElement('canvas');cv.width=1000;cv.height=308;cv.id='flow-width'
    cv.setAttribute('aria-label','2024 年計畫書記載道路寬度約 30 與 60 公尺');msg.append(cv);section(cv,r)
   }
   para(words[id][1])
   if(cross)para('兩段各自取樣。往東大公園小巷附近為參考轉換區，確切分界及自行車通行條件未核。未接校園，也未延伸到機場。')
   const small=document.createElement('small');small.textContent='模型示意 · 切換路段會重新起步 · 不作實地導航';msg.append(small)
   const attribution=document.createElement('small');attribution.textContent='底圖 © OpenStreetMap contributors · CTSP 圖資';msg.append(attribution)
   const links=document.createElement('details');links.innerHTML='<summary>查看官方依據（連網）</summary>'
   for(const i of (cross?[3,4]:r.tab==='A'?[1,0,2]:[5,6])){
    const a=document.createElement('a');a.href=papers[i]+(i===4?'#page=41':'');a.target='_blank';a.rel='noopener noreferrer'
    a.textContent=['東海租賃車公告 · 2023','東海藝術中心參訪路線','臺中市文化資產處','東大路公告 · 2017','主要計畫書 · 2024，第 41 頁','中央公園步道','外緣自行車道 · 2022'][i]+' ↗';links.append(a)
   }
   msg.append(links)
   let s=0
   const run=button('播放導覽',()=>{
    if(timer){pause();return}
    if(s>=r.length)draw(0)
    run.textContent='暫停'
    timer=setInterval(()=>{
     if(!view.isConnected||view.dataset.active!==id){pause();return}
     draw(Math.min(r.length,s+r.length/180))
    },100)
   })
   function pause(){cancel();run.textContent=s>=r.length?'重新播放':'播放導覽'}
   const prevBtn=button('上一站',()=>{pause();draw([...r.marks].reverse().find(t=>t<s-1e-5)??0)})
   const next=button('下一站',()=>{pause();draw(r.marks.find(t=>t>s+1e-5)??r.length)})
   run.id='flow-play';next.id='flow-next';prevBtn.id='flow-prev'
   lookup('#flow-control').append(prevBtn,run,next)
   function draw(d){
    const pos=locate(net,id,r.mode,d)
    if(!pos){pause();return}
    s=pos.s
    let j=r.marks.length-1;while(j&&r.marks[j]>s)j--
    range.value=String(Math.round(1000*s/r.length))
    range.setAttribute('aria-valuetext',r.stops[j]+' '+Math.round(s/r.length*100)+'%')
    const now=lookup('#flow-now');now.textContent=r.stops[j]
    lookup('#flow-read').textContent=pos.stop?'本段完成':Math.floor(s/r.length*100)+'%  ·  '+(j+1)+' / '+r.stops.length
    chart.dataset.station=String(s);chart.dataset.mode=r.mode;chart.dataset.xy=JSON.stringify(pos.xy)
    prevBtn.disabled=!s;next.disabled=pos.stop
    if(pos.stop)pause();else if(!timer)run.textContent='播放導覽'
    tile(chart,r,pos)
   }
   range.oninput=()=>{pause();const k=+range.value;draw(k===1000?r.length:r.length*(k/1000))}
   const actions=lookup('#flow-actions')

   if(!cross){
    const dest=id==='campus'?27:id==='ring'?129:visitor
    actions.append(button(id==='campus'?'查看教堂地標':id==='ring'?'查看自行車道':'查看遊客中心',()=>{cancel();select(dest)}))
   }
   draw(0)
   
   lookup('#network-tabs [aria-pressed=true]').focus({preventScroll:true})
  }

 return {page,cancel}
}
