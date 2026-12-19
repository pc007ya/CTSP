import {atrium} from './giant-lobby.js?v=187';
/**
 * 巨大集團總部｜訪客大廳與單車展廊
 * All geometry is original. Public visual references informed the lobby motifs,
 * not any surveyed positions, dimensions, private routes or access permissions.
 * GIANT GROUP, 工作環境／大廳: https://www.giantgroup-cycling.com/careers-environment
 *   https://www.giantgroup-cycling.com/temp/images/careers-environment/image02.webp
 * CJ STUDIO, Giant Group Headquarters: https://shi-chieh-lu.com/index.php/projects/c/157
 * Cycling Culture Museum (separate building), exhibition themes only:
 *   https://cyclingmuseum.com.tw/about
 */
export function buildInterior(T, ctx = {}) {
  const group = new T.Group();
  group.name = '巨大集團｜訪客大廳與單車展廊（示意）';
  const planNote = '依公開照片重建大廳的設計語彙。平面、尺度與展品配置為示意，非實測，亦不代表可自由進入總部。';
  group.userData.interpretation = planNote;
  const pi=Math.PI, v=(p)=>new T.Vector3(...p), yAxis=v([0,1,0]), identity=new T.Quaternion();
  const colliders=[], hotspots=[], sources=[
    {title:'巨大集團｜工作環境（總部大廳）',url:'https://www.giantgroup-cycling.com/careers-environment'},
    {title:'陸希傑設計事務所｜巨大集團總部',url:'https://shi-chieh-lu.com/index.php/projects/c/157'},
    {title:'《室內》2021 年 9 月｜巨大集團全球營運總部',url:'https://interiormag-tw.com/upload/2023/05/20230517171249655.pdf'},
    {title:'自行車文化探索館｜展館介紹（獨立館舍）',url:'https://cyclingmuseum.com.tw/about'},
  ];
  const addCollider=(x,z,w,d)=>colliders.push([x-w/2,x+w/2,z-d/2,z+d/2]);
  const cache=new Map();
  const M=(key,color,options={})=>{
    if(!cache.has(key))cache.set(key,new T.MeshStandardMaterial({color,roughness:.64,...options}));
    return cache.get(key);
  };
  const dark=M('anodized','#191e24',{roughness:.46,metalness:.42});
  const black=M('rubber','#171b1f',{roughness:.91});
  const silver=M('brushed alloy','#b7b9b7',{roughness:.31,metalness:.48});
  const consoleMat=M('console','#263039');
  const satinBlue=M('giant blue','#2178a5',{roughness:.34,metalness:.28});
  const cyan=new T.MeshBasicMaterial({color:'#78d6f2'}), led=new T.MeshBasicMaterial({color:'#fff0cf'});
  const batched=new Map(), boxGeo=new T.BoxGeometry(1,1,1);
  const cylGeo=new T.CylinderGeometry(.5,.5,1,10);
  const phase=(y)=>new T.Quaternion().setFromAxisAngle(yAxis,y);
  function instance(geometry,material,p,d,q=identity){
    const id=geometry.id+':'+material.id;
    const row=batched.get(id)??{geometry,material,transforms:[]};batched.set(id,row);
    row.transforms.push(new T.Matrix4().compose(v(p),q,v(d)));
  }
  function box(p,d,material,yaw=0){instance(boxGeo,material,p,d,yaw?phase(yaw):identity);}
  function pipe(start,end,r,mat){
    const a=v(start),b=v(end),delta=b.clone().sub(a),l=delta.length();
    if(l<.00001)return;
    instance(cylGeo,mat,a.lerp(b,.5).toArray(),[2*r,l,2*r],new T.Quaternion().setFromUnitVectors(yAxis,delta.normalize()));
  }
  const colGeo=new T.CylinderGeometry(.5,.5,1,24);
  function column(x,z,height,r,mat){instance(colGeo,mat,[x,height/2,z],[2*r,height,2*r]);}
  function mesh(geo,mat,p=[0,0,0],rotation=[0,0,0]){const m=new T.Mesh(geo,mat);m.position.fromArray(p);m.rotation.set(...rotation);group.add(m);return m;}
  const canv=typeof document!=='undefined';
  function tex(w,h,draw){
    if(!canv)return null;
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const c2=c.getContext('2d'); if(!c2)return null;
    draw(c2,w,h);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
  }
  const FF='system-ui,"Noto Sans TC","Microsoft JhengHei",sans-serif';
  function board(p,w,h,{label='',title='',lines=[],accent='#55b3d7',darkPanel=true,illustration=null}={}){
    const map=tex(1024,Math.round(1024*h/w),(g,W,H)=>{
      g.fillStyle=darkPanel?'#182832':'#f6f2eb';g.fillRect(0,0,W,H);
      g.fillStyle=accent;g.fillRect(0,0,13,H);
      const margin=54, step=Math.max(36,Math.min(58,H/8));
      g.fillStyle=darkPanel?'#83d6eb':'#246787';g.font='600 '+Math.max(21,step*.47)+'px '+FF;g.fillText(label,margin,H*.17);
      g.fillStyle=darkPanel?'#f1f6f7':'#213642';g.font='700 '+Math.max(32,step*.92)+'px '+FF;g.fillText(title,margin,H*.35,Math.min(W-margin*2,illustration?638:W));
      g.fillStyle=darkPanel?'#acbfca':'#52626b';g.font='450 '+Math.max(22,step*.48)+'px '+FF;
      lines.forEach((line,n)=>g.fillText(line,margin,H*.48+n*step*.70,Math.min(W-margin*2,illustration?630:W)));
      if(illustration)illustration(g,W,H);
    });
    const mat=new T.MeshBasicMaterial({color:map?'#ffffff':(darkPanel?'#182832':'#f6f2eb'),map,side:T.DoubleSide});
    return mesh(new T.PlaneGeometry(w,h),mat,p);
  }
  // Standalone interpretation. There is no modeled passage from the HQ to this gallery.
  const lobby=atrium(T);
  function newTree(){return newTree.geo??=(new T.IcosahedronGeometry(.54,1));}
  function ribbon(f,y0,y1,a,b){
    const p=[],idx=[];
    for(let i=0;i<=60;i++){const z=a+(b-a)*i/60,x=f(z),k=i*2;
      p.push(x,y0,z,x,y1,z);if(i)idx.push(k-2,k,k-1,k,k+1,k-1)}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(idx);geo.computeVertexNormals();return geo
  }
  box([0,2.76,-12.94],[21,5.6,.18],consoleMat);
  box([0,5.68,-20.3],[23,.3,15.6],consoleMat);
  box([0,-.10,-20.3],[22,.2,15.6],consoleMat);
  // Soft exhibit volume at the rear: separate virtual setting; no public plan was copied.
  box([0,.014,-18.9],[19.5,.028,15.8],M('exhibit-floor','#404a50',{roughness:.61}));
  const blueWall=M('backdrop','#1b2c39',{side:T.DoubleSide});
  const arc=z=>10.3+.65*Math.sin((z+14.0)*.31);
  mesh(ribbon(z=>-arc(z),0,5.53,-27.8,-13.05),blueWall);
  mesh(ribbon(z=>arc(z),0,5.53,-27.8,-13.05),blueWall);
  box([0,2.77,-27.76],[20.6,5.55,.24],blueWall);
  const centerBoard=board([0,3.55,-27.56],10.0,2.35,{label:'CYCLING  /  MATERIAL  /  DESIGN',title:'單車文化與工藝',lines:['虛擬展廊 · 彙整公開主題，非探索館實際展間','從輪組到騎姿，觀察兩輪設計的取捨。']});
  centerBoard.name='示意展廊主標';
  for(let i=0;i<40;i++) {
    const z=-13.17-i*.367;
    for(const side of [-1,1]){
      const x=side*(arc(z)-.084);
      box([x,.58,z],[.046,1.13,.039],satinBlue);
      box([x,5.04,z],[.048,.038,.22],led);
    }
  }
  for(const side of [-1,1]) {
    // Slim threshold towers echo the building's thin, continuous horizontal lines.
    box([side*9.55,2.57,-13.08],[.47,5.14,.41],dark);
    box([side*9.55,2.64,-12.846],[.056,4.69,.033],cyan);
    addCollider(side*9.55,-13.07,.47,.41);
  }
  for(let z=-27.6;z<-13;z+=.4)for(const side of [-1,1])addCollider(side*arc(z),z,.22,.45);
  // Acoustic ceiling rails and angled spotlight cones. Lit by local energy-efficient fixtures.
  for(const x of [-7.2,0,7.2]){
    const z=-20.2;
    box([x,5.45,z],[.157,.11,13.1],dark);
    for(let i=0;i<6;i++){
      const zh=z-5.6+i*2.16;
      pipe([x,5.42,zh],[x+.10,5.18,zh+.16],.115,dark);
      pipe([x+.10,5.2,zh+.15],[x+.112,5.165,zh+.171],.074,led);
    }
  }
  const point=(p,color,intensity,dist)=>{
    const l=new T.PointLight(color,intensity,dist,2);l.position.fromArray(p);group.add(l);
  };

  point([-6.9,4.65,-19],'#ecf6ff',20,12.5);
  point([5.95,4.55,-19.1],'#f4e5d2',19.5,12);
  point([0,3.9,-23.2],'#edf7ff',19,9.3);
  function ellipse(p,d,mat,yaw=0){instance(newTree(),mat,p,d,yaw?phase(yaw):identity);}
  function ring(p,R,r,mat,pick='wheel',yaw=0){
    const key=R.toFixed(4)+':'+r.toFixed(4)+':'+pick;
    if(!ring.geo)ring.geo=new Map();
    if(!ring.geo.has(key))ring.geo.set(key,new T.TorusGeometry(R,r,7,pick==='wheel'?64:36));
    instance(ring.geo.get(key),mat,p,[1,1,1],yaw?phase(yaw):identity);
  }
  function stepStand(x,z,w,d,h=.29){
    box([x,.045,z],[w-.1,.090,d-.1],dark);
    box([x,h*.51,z],[w,h-.06,d],consoleMat);
    box([x,h,z],[w+.02,.05,d+.02],M('plinth satin','#a5a6a1',{roughness:.37,metalness:.28}));
    box([x,.075,z+.5*d+.005],[w-.22,.038,.014],cyan);
    addCollider(x,z-.06,w+.05,d+.17);
  }
  // Original prop bikes, not copies of OEM models; actual wheels, spokes, forks,
  // rear triangles, cockpit, paired cranks, pedal surfaces and readable disc hardware.
  function bicycle(px,py,pz,paint,style,angle=0){
    const r=style==='MTB'?.345:.331;
    const rr=style==='MTB'?.026:.015;
    const tr=(x)=>x*(style==='MTB'?1.05:1);
    const vert=([x,y,z=0])=>[px+x*Math.cos(angle)+z*Math.sin(angle),py+y,pz-x*Math.sin(angle)+z*Math.cos(angle)];
    const P=(a,b,d,m)=>pipe(vert(a),vert(b),d,m);
    const B=(p,d,m)=>box(vert(p),d,m,angle);
    const f=M('frame '+paint,paint,{roughness:.42,metalness:.25}), trim=M('frame highlight','#dbe1df',{roughness:.48,metalness:.34});
    const hoop=M('carbon rim','#242629',{roughness:.51});
    const z0=0;
    const wRear=[tr(-.535),r+rr,z0],wFront=[tr(.535),r+rr,z0];
    const headHigh=[tr(.280),style==='MTB'?.936:.900,0];
    const headLow=[tr(.342),style==='MTB'?.757:.768,0];
    const seat=[tr(-.260),style==='MTB'?.811:.842,0], bb=[tr(-.098),.301,0];
    for(const wh of [wRear,wFront]){
      const [xx,yy]=wh;
      ring(vert(wh),r,rr,black,'wheel',angle);
      ring(vert([xx,yy,.011]),r-rr-.007,.012,hoop,'wheel',angle);
      ring(vert([xx,yy,-.011]),r-rr-.007,.012,hoop,'wheel',angle);
      P([xx,yy,-.055],[xx,yy,.062],.012,silver);
      for(let j=0;j<24;j++){
        const a=j*2*pi/24,sign=j%2?1:-1,t=a+sign*.19;
        P([xx+Math.cos(t)*.019,yy+Math.sin(t)*.019,sign*.037],[xx+Math.cos(a)*(r-rr-.009),yy+Math.sin(a)*(r-rr-.009),sign*.006],.0013,silver);
      }
      ring(vert([xx,yy,-.036]),.051,.0044,silver,'rotor',angle);
      ring(vert([xx,yy,-.036]),.031,.0028,dark,'rotor',angle);
      for(let j=0;j<6;j++){
        const a=j*pi/3;P([xx+.048*Math.cos(a),yy+.048*Math.sin(a),-.04],[xx+.016*Math.cos(a+.14),yy+.016*Math.sin(a+.14),-.04],.0038,silver);
      }
    }
    const mt=style==='MTB';
    P(seat,headHigh,mt?.025:.023,f);
    P(bb,headLow,mt?.036:.031,f);
    P(bb,seat,.022,f);
    P(headLow,headHigh,.036,f);
    const seatTop=[seat[0]-.028,seat[1]+(mt?.102:.14),0];
    P(seat,seatTop,.014,black);
    B([seatTop[0]+.024,seatTop[1]+.012,0],[.205,.027,.103],black);
    ellipse(vert([seatTop[0]-.037,seatTop[1]+.021,0]),[.15,.039,.143],black,angle);
    for(const side of [-1,1]){
      const tail=[wRear[0],wRear[1],side*.053],toe=[wFront[0],wFront[1],side*.046];
      P([bb[0],bb[1],side*.036],tail,.015,f);
      P([seat[0],seat[1]-(mt?.182:.10),side*.032],tail,.012,f);
      const crown=[headLow[0]+.008,headLow[1]-.066,side*.040];
      if(mt){
        const lower=[toe[0]-.077,toe[1]+.235,side*.047];
        P(crown,lower,.018,silver);P(lower,toe,.025,f);
        P([lower[0]-.020,lower[1]+.047,-side*.04],[lower[0]-.020,lower[1]+.047,side*.04],.016,f);
      }else{
        const blade=[toe[0]-.064,toe[1]+.178,side*.046];
        P(crown,blade,.018,f);P(blade,toe,.0135,f);
      }
      P([headHigh[0]-.013,headHigh[1]+.075,0],[headHigh[0]+.106,headHigh[1]+.063,0],.014,dark);
      const bar=[headHigh[0]+.116,headHigh[1]+.065,side*(mt?.31:.184)];
      P([headHigh[0]+.106,headHigh[1]+.065,0],bar,.010,dark);
      if(mt)P([bar[0]-.006,bar[1],side*.236],bar,.017,black);
      else{
        const run=[bar,[bar[0]+.071,bar[1]-.011,bar[2]],[bar[0]+.105,bar[1]-.058,bar[2]],[bar[0]+.089,bar[1]-.101,bar[2]],[bar[0]+.026,bar[1]-.125,bar[2]]];
        for(let j=0;j<run.length-1;j++)P(run[j],run[j+1],.015,black);
        B([bar[0]+.050,bar[1]+.005,bar[2]],[.052,.023,.028],black);
        P([bar[0]+.078,bar[1]-.018,bar[2]],[bar[0]+.086,bar[1]-.082,bar[2]],.006,silver);
      }
      const crank=[bb[0]+side*.131,bb[1]+side*.066,side*.075];
      P([bb[0],bb[1],side*.071],crank,.011,dark);
      B([crank[0],crank[1],crank[2]+side*.029],[.063,.014,.061],dark);
    }
    P([bb[0],bb[1],-.060],[bb[0],bb[1],.080],.021,dark);
    ring(vert([bb[0],bb[1],.053]),mt?.059:.074,.0049,trim,'drive',angle);
    ring(vert([bb[0],bb[1],.060]),mt?.052:.066,.0036,dark,'drive',angle);
    ring(vert([wRear[0],wRear[1],.051]),.033,.0047,silver,'drive',angle);
    P([wRear[0]-.001,wRear[1]+.031,.052],[bb[0],bb[1]+(mt?.056:.071),.055],.0034,dark);
    P([wRear[0]+.030,wRear[1]-.058,.052],[bb[0],bb[1]-(mt?.057:.072),.055],.0034,dark);
    B([wRear[0]+.025,wRear[1]-.050,.054],[.045,.074,.025],black);
    // Two discreet support pylons visually ground the tires to their display plinth.
    for(const wh of [wRear,wFront]){
      B([wh[0],.035,0],[.178,.071,.091],dark);
      P([wh[0]-.064,.018,-.047],[wh[0]-.032,.075,-.030],.007,silver);
      P([wh[0]-.064,.018,.047],[wh[0]-.032,.075,.030],.007,silver);
    }
  }
  function depictRim(g,W,H){
    const cx=W*.795,cy=H*.57,r=H*.277;
    g.strokeStyle='#76b7c5';g.lineWidth=3;g.beginPath();g.arc(cx,cy,r,0,2*pi);g.stroke();
    g.lineWidth=1.7;g.beginPath();g.arc(cx,cy,r*.26,0,2*pi);g.stroke();
    for(let j=0;j<16;j++){
      const a=j*2*pi/16;g.beginPath();g.moveTo(cx+r*.19*Math.cos(a+.37),cy+r*.19*Math.sin(a+.37));g.lineTo(cx+r*Math.cos(a),cy+r*Math.sin(a));g.stroke();
    }
  }
  function depictProfile(g,W,H){
    const x=W*.72,y=H*.66;
    g.strokeStyle='#8facc1';g.lineWidth=2.6;
    for(let j=0;j<4;j++){
      g.beginPath();g.moveTo(x-j*10,y+j*12);g.bezierCurveTo(x+32,y-74+j*12,x+96,y-102+j*12,W*.939,y-16+j*12);g.stroke();
    }
  }
  stepStand(-6.2,-17.53,3.72,1.68);
  bicycle(-6.20,.315,-17.58,'#207bab','ROAD',.08);
  const p1=board([-6.20,1.96,-18.39],3.64,1.34,{label:'01  /  AERODYNAMICS',title:'公路車的空力取捨',lines:['車管切面、輪框高度與騎姿','都會影響整車迎風面。'],illustration:depictProfile});
  p1.name='展品｜空力公路車';
  stepStand(6.15,-17.53,3.75,1.72);
  bicycle(6.16,.315,-17.63,'#667d67','MTB',-.08);
  const p2=board([6.15,1.96,-18.41],3.66,1.34,{label:'02  /  CONTROL',title:'林道車的操控',lines:['前叉行程與抓地力影響下坡操控。','寬胎也是輪組與車架設計的條件。']});
  p2.name='展品｜林道車';
  stepStand(0,-23.47,4.12,1.87,.37);
  bicycle(-.05,.395,-23.52,'#77543c','ROAD',-.11);
  box([1.37,.62,-23.31],[.26,.54,.34],silver);
  ring([1.37,.99,-23.22],.210,.0081,silver,'sample');
  ring([1.37,.99,-23.21],.123,.0055,dark,'sample');
  for(let i=0;i<10;i++){
    const a=i*pi*.20;pipe([1.37+.12*Math.cos(a+.13),.99+.12*Math.sin(a+.13),-23.215],[1.37+.204*Math.cos(a),.99+.204*Math.sin(a),-23.215],.0064,silver);
  }
  const p3=board([0,1.94,-24.50],4.00,1.36,{label:'03  /  WHEEL & BRAKE',title:'輪組與碟煞觀察',lines:['輻條的張力維持輪圈的位置。','碟盤是煞車夾器施力的接觸面。'],illustration:depictRim});
  p3.name='展品｜傳動與煞車';
  // Two brushed totems hold additional interpretation, outside the walking route.
  for(const [x,z,copy] of [[-8.9,-22.65,{label:'04  /  CRAFT',title:'形狀與材料',lines:['複材與金屬的製程不同，','可以達成不同的輕量、剛性與耐用性。']}],
    [8.9,-22.65,{label:'05  /  CITY',title:'城市與騎乘',lines:['自行車路網、停車便利性與街道安全，','比單一車款更能影響日常騎乘。']}]]){
    board([x,1.59,z],1.83,1.18,copy);
    box([x,.58,z-.033],[.125,1.17,.124],dark);
    box([x,.10,z-.06],[1.42,.184,.61],consoleMat);
    addCollider(x,z-.02,1.88,.68);
  }
  for(const [x,z,title,text] of [
    [-6.2,-17.58,'公路車｜造型與空力','從側面看前叉、細胎與低把手。這是獨立創作的單車展廊，與總部大廳分開。'],
    [6.15,-17.63,'林道車｜寬胎與避震','比較林道車的直把、前避震叉和公路車的彎把。'],
    [.36,-23.52,'輪組、傳動與煞車','近看輻條、花鼓、齒盤與碟盤的相對位置。右方為放大的碟盤示意。']
  ])hotspots.push({eye:[x,1.62,z+2.48],portrait:[x,1.62,z+3.94],target:[x,1.29,z],title,text,zone:'gallery'});
  for(const {geometry,material,transforms} of batched.values()){
    const mesh=new T.InstancedMesh(geometry,material,transforms.length);
    transforms.forEach((q,i)=>mesh.setMatrixAt(i,q));
    mesh.computeBoundingSphere();group.add(mesh);
  }
  const gallery={group,colliders,bounds:[-10.9,10.9,-27.43,-13.18]};
  group.visible=false;
  const root=new T.Group();root.add(lobby.group,group);
  return {...lobby,group:root,zones:{lobby,gallery},sources,hotspots:[...lobby.hotspots,...hotspots]};
}
