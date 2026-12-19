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
    {title:'自行車文化探索館｜展館介紹（獨立館舍）',url:'https://cyclingmuseum.com.tw/about'},
  ];
  const addCollider=(x,z,w,d)=>colliders.push([x-w/2,x+w/2,z-d/2,z+d/2]);
  const cache=new Map();
  const M=(key,color,options={})=>{
    if(!cache.has(key))cache.set(key,new T.MeshStandardMaterial({color,roughness:.64,...options}));
    return cache.get(key);
  };
  const white=M('plaster','#edeeef',{roughness:.78}), dark=M('anodized','#191e24',{roughness:.46,metalness:.42});
  const black=M('rubber','#171b1f',{roughness:.91}), glazing=M('glazing','#b8dbef',{transparent:true,opacity:.11,depthWrite:false,side:T.DoubleSide});
  const silver=M('brushed alloy','#b7b9b7',{roughness:.31,metalness:.48});
  const oak=M('oak','#aa794d',{roughness:.67}), cinnamon=M('walnut','#674b39');
  const stone=M('stone','#bdb0a3',{roughness:.72}), consoleMat=M('console','#263039');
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
  // A physically based terrazzo atlas made on the fly; no external photograph is embedded.
  let seed=17041;
  function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
  const floorMap=tex(512,512,(g,W,H)=>{
    g.fillStyle='#c1b7aa';g.fillRect(0,0,W,H);
    for(let n=0;n<4000;n++){
      g.fillStyle=['#9d8f82','#b6a895','#e1d8c9','#f5eee1','#84766c'][Math.floor(rnd()*5)];
      g.globalAlpha=.2+.48*rnd();
      const px=rnd()*W,py=rnd()*H,rx=rnd()*3+.3,ry=rx*(.5+rnd());
      g.beginPath();g.ellipse(px,py,rx,ry,rnd()*pi,0,2*pi);g.fill();
    }
    g.globalAlpha=.75;g.strokeStyle='#9c928a';g.lineWidth=2;g.strokeRect(1,1,W-2,H-2);
  });
  if(floorMap){floorMap.wrapS=T.RepeatWrapping;floorMap.wrapT=T.RepeatWrapping;floorMap.repeat.set(17,25);}
  const terrazzo=M('terrazzo','#ffffff',{map:floorMap,roughness:.64,metalness:.05});
  mesh(new T.PlaneGeometry(28.6,41.5),terrazzo,[0,0,-7.75],[-pi/2,0,0]);
  box([0,-.20,-7.75],[28.6,.35,41.5],stone);
  box([0,7.8,-7.65],[28.7,.38,41.6],white);
  // Tall glass lobby edged with dark mullions. Exterior shapes are scenic only.
  for(let z=-25.2;z<12.5;z+=2.77){
    box([-13.96,3.30,z],[.054,6.42,2.70],glazing);
    box([-13.95,3.34,z-1.376],[.12,6.72,.085],dark);
    box([-16.0,.25,z],[1.35,.50,2.34],stone);
    for(let j=0;j<7;j++){
      const a=z-1+j*.30,dy=.40+rnd()*.25;
      pipe([-16,.50,a],[-16+(.5-rnd())*.30,.58+dy,a],.075,M('garden','#4e6755'));
    }
  }
  for(const h of [.16,2.77,6.62])box([-13.95,h,-7.0],[.10,.085,39.6],dark);
  for(let i=0;i<11;i++)box([-24,2.15,-27+i*3.8],[.24,4.6,3.58],M('outsideScreen','#b5c3bd'));
  box([-18.2,-.08,-7.3],[8.9,.12,40.6],M('outsidePaving','#b4bab2'));
  box([-25.40,.62,-7.45],[.55,1.30,41.0],M('gardenShadow','#4c6255'));
  for(let i=0;i<15;i++){
    const z=-24.8+i*2.75,h=1.5+rnd()*.6;
    pipe([-18.6,0,z],[-18.6,h,z],.085,cinnamon);
    instance(newTree(),M('tree outside','#68816a'),[-18.55,h+.15,z],[.72,1.08,.94],identity);
  }
  function newTree(){return newTree.geo??=(new T.IcosahedronGeometry(.54,1));}
  const wallGrey=M('right-wall','#777b80');
  box([14.02,3.72,-7.70],[.27,7.5,41],wallGrey);
  box([0,3.73,-28.27],[28.2,7.5,.26],wallGrey);
  box([0,3.62,12.93],[28.2,7.44,.27],white);
  for(let i=0;i<18;i++)box([13.86,1.52,-26+i*2.16],[.028,3.02,.035],dark);
  box([13.78,.11,-7.7],[.10,.22,40.4],dark);
  // A group wordmark/light wall near welcome area, not retail signage.
  const wallBrand=board([10.23,2.03,6.27],6.55,1.89,{label:'GLOBAL HEADQUARTERS  /  TAICHUNG',title:'GIANT GROUP  巨大集團',lines:['訪客大廳 · 虛擬示意'],darkPanel:false});
  wallBrand.rotation.y=-pi/2;
  // Curved mezzanine fascia with warm wood slats and continuous LED leading lines.
  // Coordinates intentionally illustrative, not the frame trace of an existing floor plan.
  function soffit(side,z){return side*(8.28+1.06*Math.sin((z+4.9)*.27)+.66*Math.cos((z-4)*.14));}
  const faceMat=M('fascia','#f0eeea',{side:T.DoubleSide,roughness:.53});
  function ribbon(sample,y0,y1,start=-15,end=12){
    const positions=[], indices=[], n=104;
    for(let i=0;i<=n;i++){const z=start+(end-start)*i/n,x=sample(z);positions.push(x,y0,z,x,y1,z);
      if(i){const o=2*i;indices.push(o-2,o,o-1,o,o+1,o-1);}
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();
    return g;
  }
  const stave=M('soffit-staves','#b38557',{roughness:.72});
  for(const side of [-1,1]){
    const f=z=>soffit(side,z);
    mesh(ribbon(f,3.09,4.17),faceMat);
    mesh(ribbon(z=>f(z)+side*.06,4.17,5.12),glazing);
    const p=[],q=[],under=[], n=104;
    for(let i=0;i<=n;i++){
      const z=-15+27*i/n,x=f(z);p.push([x,3.105,z]);q.push([x,5.12,z]);under.push([x+side*.09,4.18,z]);
    }
    const tubes=(pts,r,mat)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v)),pts.length*2,r,5,false),mat);
    tubes(p,.034,led);tubes(q,.026,dark);tubes(under,.017,dark);
    for(let z=-15;z<12;z+=.24){
      const x1=f(z)+side*.04,x2=side*13.9, mid=(x1+x2)/2;
      box([mid,3.13,z],[Math.abs(x2-x1),.13,.158],stave);
      box([mid,3.30,z],[Math.abs(x2-x1),.11,.242],white);
    }
    for(let z=-15;z<=12;z+=2.12){
      pipe([f(z)+side*.075,4.17,z],[f(z)+side*.075,5.14,z],.013,dark);
      if(z%2.3<.5)box([side*9.95,3.045,z],[.24,.020,.12],led);
    }
  }
  for(let i=0;i<4;i++){
    const z=6.7-i*6.3;
    if(i!==1){column(-10.1,z,3.35,.24,white);addCollider(-10.1,z,.49,.49);}
    if(i>0){column(10.9,z,3.35,.25,white);addCollider(10.9,z,.51,.51);}
  }
  for(const off of [-4.45,0,4.45]){
    const pts=[];for(let i=0;i<=80;i++){let z=-24+i*.44;pts.push(v([off+1.10*Math.sin(z*.105),7.553,z]));}
    mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),126,.030,6,false),led);
  }
  for(let j=-24;j<13;j+=2.75)for(const x of [-5.7,5.7]) {
    instance(colGeo,dark,[x,7.527,j],[.245,.055,.245]);
    instance(colGeo,led,[x,7.49,j],[.148,.019,.148]);
  }
  // Grand stone stair as furniture/architecture, separated from the walkable ground-level route.
  const stairStone=M('stair-stone','#b4aaa2',{roughness:.86});
  const stairLimit=22, riser=.169, tread=.298, firstZ=3.95;
  const sW=i=>i<12?6.48-i*.09:5.40-(i-12)*.045;
  for(let i=0;i<stairLimit;i++){
    const z=firstZ-i*tread,y=(i+1)*riser,w=sW(i);
    box([0,y/2,z],[w,y,tread+.009],stairStone);
    box([0,y-.026,z+tread/2-.022],[w-.06,.039,.040],silver);
    if(i%2===0)box([0,y-.037,z+tread/2+.001],[w-.13,.014,.008],led);
  }
  const endZ=firstZ-(stairLimit-1)*tread-.80;
  box([0,3.66,endZ-1],[5.03,.23,2.26],stone);
  box([2.53,3.66,endZ-2.10],[5.1,.23,1.94],stone);
  for(const sign of [-1,1]){
    const adjust=sign===1?-.04:.04;
    const start=[sign*3.28,.38,4.14],end=[sign*2.55,3.96,endZ+.78];
    const top1=[start[0],1.21,start[2]],top2=[end[0],4.72,end[2]];
    const panelGeo=new T.BufferGeometry();panelGeo.setAttribute('position',new T.Float32BufferAttribute([...start,...end,...top2,...top1],3));panelGeo.setIndex([0,1,2,0,2,3]);panelGeo.computeVertexNormals();
    mesh(panelGeo,M('stair parapet','#23282d',{side:T.DoubleSide,roughness:.51}));
    pipe(top1,top2,.070,dark);
    pipe([top1[0]+adjust,top1[1]-.13,top1[2]],[top2[0]+adjust,top2[1]-.13,top2[2]],.023,silver);
    pipe([top1[0],.03,top1[2]],[...top1],.072,dark);
  }
  box([0,4.17,endZ-2.06],[5.04,.88,.038],glazing);
  pipe([-2.53,4.63,endZ-2.03],[2.53,4.63,endZ-2.03],.032,dark);
  addCollider(0,.29,6.68,7.90);
  // Floor-level wayfinding keeps a wide, unobstructed route on both sides of the stair.
  for(const side of [-1,1]){
    for(let i=0;i<13;i++){
      const z=8.80-i*1.77,x=side*(4.07+.56*Math.sin(z*.19));
      box([x,.006,z],[.050,.012,1.53],i%3===0?satinBlue:silver,side*.055*Math.cos(z*.2));
    }
  }
  const welcome=board([0.12,1.38,9.20],3.18,1.38,{label:'CTSP  /  VISITOR ROUTE',title:'巨大集團｜總部大廳',lines:['依公開影像建模 · 空間與展品為示意','沿中央階梯兩側前進 → 單車展廊'],darkPanel:true});
  welcome.name='訪客導覽總覽';
  box([.12,.14,9.12],[2.98,.28,.60],dark);
  for(const x of [-1.10,1.34])box([x,.60,9.12],[.078,1.16,.093],dark);
  addCollider(.12,9.05,3.24,.62);
  // Reception and seating on sides, separated from the entrance walk line.
  const couch=M('fabric','#626c70'), blond=M('timber contrast','#c19570'), planter=M('planter','#5c5f60');
  box([9.74,.53,3.67],[4.52,1.06,1.04],cinnamon);
  box([9.73,1.07,3.63],[4.65,.095,1.28],blond);
  box([9.74,.10,4.19],[4.35,.14,.15],led);
  for(let i=0;i<39;i++)box([7.60+i*.112,.55,4.202],[.056,.92,.043],oak);
  box([9.12,1.31,3.54],[.57,.47,.073],consoleMat);
  box([9.99,1.18,3.58],[.42,.11,.16],white);
  box([8.12,1.12,3.67],[.35,.022,.19],silver);
  addCollider(9.74,3.66,4.68,1.30);
  for(const z of [6.0,-4.5]){
    box([-11.65,.11,z],[2.93,.21,.84],dark);
    box([-11.65,.40,z],[3.00,.45,.91],couch);
    box([-11.66,.68,z-.38],[3.00,.54,.18],couch);
    for(let i=0;i<3;i++)box([-12.64+i*1.01,.64,z+.06],[.96,.091,.65],M('seat top','#808986'));
    addCollider(-11.65,z,3.02,.98);
    box([-12.82,.32,z+1.41],[.75,.64,.73],planter);
    for(let j=0;j<15;j++){
      const a=j*pi*.38, r=.20+.1*rnd(),dy=.27+.59*rnd();
      pipe([-12.82,.62,z+1.41],[-12.82+r*Math.cos(a),.62+dy,z+1.41+r*Math.sin(a)],.025,M('greenery','#526950'));
    }
    addCollider(-12.82,z+1.41,.78,.78);
  }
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
  for(const [x,z,w,d] of [[0,-27.7,20.5,.33],[-10.31,-20.43,.48,14.75],[10.31,-20.43,.48,14.75]])addCollider(x,z,w,d);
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
  point([-5,4.7,4],'#e9f6ff',17,13.5);
  point([6.25,3.9,-2.8],'#ffe2b5',15,10.2);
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
    addCollider(x,z,w+.03,d+.03);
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
    const f=M('frame '+style,paint,{roughness:.42,metalness:.25}), trim=M('frame highlight','#dbe1df',{roughness:.48,metalness:.34});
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
    addCollider(x,z-.02,1.48,.68);
  }
  for(const [position,title,text] of [
    [[0.9,1.44,9.49],'巨大集團｜訪客大廳',planNote],
    [[-4.75,1.43,3.58],'中央階梯與弧形挑高','公開照片可見從中心展開的石階、深色扶手、白色弧形樓板、玻璃欄杆與木格柵。本示意可走樓梯兩側；不開放上樓。'],
    [[8.75,1.41,5.22],'接待與採光','挑高入口、弧形視線及落地窗取材自公開資料。接待櫃台、尺寸和位置為示意，不代表實際進出動線。'],
    [[-6.20,1.52,-15.78],'公路車｜造型與空力','可繞到側面看前叉、輪組、車架主三角與乘坐幾何。展示車為原創示意，不對應品牌特定車款或尺寸。'],
    [[6.15,1.52,-15.78],'林道車｜寬胎與避震','觀察寬胎、前避震叉和直把。這裡是可漫遊的概念展示，非在地場館實際展品位置。'],
    [[0.93,1.53,-21.68],'輪組、傳動與煞車','看輪圈、輻條、花鼓、大小齒盤與碟盤的相對位置。單車文化探索館是同園區的另一棟建築，本展廊只借用公開主題。'],
  ])hotspots.push({position,title,text});
  for(const {geometry,material,transforms} of batched.values()){
    const mesh=new T.InstancedMesh(geometry,material,transforms.length);
    transforms.forEach((q,i)=>mesh.setMatrixAt(i,q));
    mesh.castShadow=false;mesh.receiveShadow=true;mesh.computeBoundingSphere();group.add(mesh);
  }
  return {group,spawn:[4.64,1.65,11.67],bounds:[-13.59,13.61,-27.48,12.59],colliders,hotspots,sources,description:planNote};
}
