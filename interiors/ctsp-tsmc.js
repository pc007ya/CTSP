/* CTSP / TSMC visitor-gallery concept. This is not an official TSMC facility model. */
export const sources = [
  {title:'台積電：中科晶圓十五廠公開沿革',url:'https://pr.tsmc.com/chinese/news/1629'},
  {title:'台積電：晶圓十五廠環境教育',url:'https://esg.tsmc.com/zh-Hant/articles/120'},
  {title:'台積電：捐贈國立自然科學博物館「半導體的世界」展館',url:'https://pr.tsmc.com/chinese/news/2751'},
];
export const disclaimer = '概念展廳，非台積電廠內實景或實際平面。僅公開產業與環境教育主題，不含廠務、設備配置或管制區。';

export function buildInterior(T, ctx={}) {
  const group=new T.Group();group.name='台積電｜半導體概念展廳';
  const colliders=[];
  const mat=(color,ext={})=>new T.MeshStandardMaterial({color,roughness:.55,...ext});
  const m={
    wall:mat('#e4ded4',{roughness:.9}), ash:mat('#443a34',{roughness:.72}),
    ceiling:mat('#403d3d',{roughness:.93}), base:mat('#26282c',{roughness:.68}),
    plate:mat('#7b6c62',{roughness:.32,metalness:.49}), brass:mat('#9b7e5e',{roughness:.32,metalness:.56}),
    ebony:mat('#151926',{roughness:.38,metalness:.22}), bronze:mat('#a7815d',{roughness:.41,metalness:.26}),
    cushion:mat('#a69b8e',{roughness:1}), red:mat('#9d344d',{roughness:.52}),
    green:mat('#304839',{roughness:1}), leaf:mat('#6f8251',{roughness:.91}),
    glass:new T.MeshStandardMaterial({color:'#a0c1c7',transparent:true,opacity:.12,roughness:.12,metalness:.12,depthWrite:false}),
    lit:new T.MeshBasicMaterial({color:'#faf0de'}), blue:new T.MeshBasicMaterial({color:'#94cbfa'}),
    redLit:new T.MeshBasicMaterial({color:'#cd6a79'}),
  };
  const unit=new T.BoxGeometry(1,1,1), X=Math.PI/2;
  const add=(g,ma,x,y,z,parent=group)=>{
    const q=new T.Mesh(g,ma);q.position.set(x,y,z);parent.add(q);return q;
  };
  const box=(x,y,z,w,h,d,ma,parent=group)=>{
    const q=add(unit,ma,x,y,z,parent);q.scale.set(w,h,d);return q;
  };
  function bars(mats,ma,parent=group){
    if(!mats.length)return;
    const mesh=new T.InstancedMesh(unit,ma,mats.length);
    const q=new T.Quaternion(),mu=new T.Matrix4();
    mats.forEach(([x,y,z,w,h,d,ry=0],i)=>{
      q.setFromAxisAngle(new T.Vector3(0,1,0),ry);
      mu.compose(new T.Vector3(x,y,z),q,new T.Vector3(w,h,d));
      mesh.setMatrixAt(i,mu);
    });
    mesh.instanceMatrix.needsUpdate=true;parent.add(mesh);
  }
  const block=(x,z,w,d)=>colliders.push([x-w/2,x+w/2,z-d/2,z+d/2]);
  let seed=628482;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  function texture(w,h,paint){
    const cv=ctx.createCanvas?.(w,h)??(typeof document!=='undefined'?document.createElement('canvas'):null);
    if(!cv)return null;
    cv.width=w;cv.height=h;const g=cv.getContext('2d');if(!g)return null;
    paint(g,w,h);
    const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;return tx;
  }
  const floorTex=texture(512,512,(g,w,h)=>{
    g.fillStyle='#ada8a0';g.fillRect(0,0,w,h);
    for(let i=0;i<2850;i++){
      const x=random()*w,y=random()*h,a=random(),r=random()*(a>.95?7:2.1)+.25;
      g.fillStyle=['#8f8981','#625d54','#cbc0ae','#d7d0c8','#e5dbce'][i%5];
      g.globalAlpha=.1+a*.25;
      g.beginPath();g.moveTo(x-r,y+r*.2);g.lineTo(x-r*.3,y-r);g.lineTo(x+r,y-r*.4);g.lineTo(x+r*.28,y+r);g.fill();
    }
  });
  const tile=mat('#ffffff',{map:floorTex,roughness:.69});
  // Tiled terrazzo rather than one enlarged texture. Thin joints form part of the lighting detail.
  function floor(){
    const geo=new T.PlaneGeometry(1.985,1.985), mesh=new T.InstancedMesh(geo,tile,12*13);
    const matrix=new T.Matrix4(),rot=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-X);
    for(let j=0;j<13;j++)for(let i=0;i<12;i++){
      matrix.compose(new T.Vector3(-11+i*2,0,-16+j*2),rot,new T.Vector3(1,1,1));
      mesh.setMatrixAt(j*12+i,matrix);
    }
    mesh.instanceMatrix.needsUpdate=true;group.add(mesh);
    box(0,-.056,-4,24,.1,26,m.base);
  }
  floor();
  const zoneTex=texture(512,512,(g,w,h)=>{
    g.fillStyle='#252426';g.fillRect(0,0,w,h);
    for(let i=0;i<10000;i++){
      g.fillStyle=i%2?'#736e64':'#161719';g.globalAlpha=.11+random()*.15;
      g.fillRect(random()*w,random()*h,1+random()*2,1);
    }
  });
  const carpet=mat('#ffffff',{map:zoneTex,roughness:1});
  box(0,.005,-12.2,11.7,.01,5.2,carpet);
  box(0,.009,-12.2,11.76,.009,.035,m.brass);
  box(0,5.9,-4.1,24,.18,26,m.ceiling);
  box(0,2.9,-16.1,24,5.8,.25,m.wall);
  box(-12,2.9,-4.1,.22,5.8,25.4,m.wall);
  box(12,2.9,-4.1,.22,5.8,25.4,m.wall);
  box(0,2.78,8.79,24,5.56,.24,m.ash);
  box(0,5.46,8.65,11.6,.25,.21,m.brass);
  const fins=[],lines=[],bronzeLines=[],wallBattens=[],inlay=[];
  for(let i=0;i<30;i++){
    const x=-11.6+i*.80;
    fins.push([x,5.76,-4.05,.19,.17,24.9]);
    if(i%5===2)lines.push([x,5.651,-4.05,.034,.014,24.4]);
  }
  for(let i=0;i<21;i++){
    const x=-10.55+i*1.05;
    bronzeLines.push([x,2.6,-15.94,.018,5.19,.02]);
    if(i>=4&&i<=16)wallBattens.push([x,4.98,-15.88,.17,1.52,.12]);
  }
  for(const side of [1,-1]){
    for(let i=0;i<13;i++){
      const z=-15.6+i*1.83;
      bronzeLines.push([side*11.87,2.78,z,.015,5.56,.031]);
      inlay.push([side*4.78,.004,z,.038,.007,1.30]);
    }
    wallBattens.push([side*11.87,.12,-4.0,.087,.22,24]);
  }
  bars(fins,m.ash);bars(lines,m.lit);bars(bronzeLines,m.brass);bars(wallBattens,m.ash);bars(inlay,m.brass);
  // Simulated windows: glass and sunset color are framed graphic surfaces, not a reconstruction of the exterior.
  const glassView=texture(768,256,(g,w,h)=>{
    const G=g.createLinearGradient(0,0,0,h);G.addColorStop(0,'#627a8d');G.addColorStop(.55,'#95a08d');G.addColorStop(1,'#2d4b4d');g.fillStyle=G;g.fillRect(0,0,w,h);
    for(let band=0;band<4;band++){
      g.fillStyle=['#6d7e66','#5e755f','#486e60','#325853'][band];g.beginPath();g.moveTo(0,h);
      for(let i=0;i<60;i++)g.lineTo(i*w/59,148+band*19+(random()-.5)*21);
      g.lineTo(w,h);g.fill();
    }
    g.fillStyle='#bad4d1';g.globalAlpha=.10;for(let i=0;i<15;i++){g.save();g.translate(i*58,0);g.transform(1,0,-.19,1,0,0);g.fillRect(0,0,8+random()*17,h);g.restore();}
  });
  const glassPanel=new T.MeshBasicMaterial({map:glassView,color:glassView?'#cdd2c7':'#81998e'});
  for(let i=0;i<3;i++){
    const z=2.6+i*2.0;
    const p=add(new T.PlaneGeometry(1.87,3.93),glassPanel,11.84,2.57,z);p.rotation.y=-X;
    box(11.78,2.57,z+1,.035,4.08,.031,m.brass);
    box(11.78,.59,z,.035,.05,1.97,m.brass);box(11.78,4.56,z,.035,.05,1.97,m.brass);
  }
  const FONT='system-ui, "Noto Sans CJK TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
  function slabArtwork(spec){
    const scale=spec.tag.startsWith('03')?1:.625;
    return texture(1024*scale,512*scale,(g,W,H)=>{
      const w=1024,h=512;g.scale(scale,scale);
      const G=g.createLinearGradient(0,0,w,h);G.addColorStop(0,spec.light?'#f1ece4':'#152338');G.addColorStop(1,spec.light?'#d7cbbd':'#0d131f');
      g.fillStyle=G;g.fillRect(0,0,w,h);
      const light=spec.light;
      g.strokeStyle=light?'#ae9b89':'#657a97';g.globalAlpha=.48;g.lineWidth=1;g.strokeRect(24,24,w-48,h-48);
      g.globalAlpha=.9;g.strokeStyle=light?'#aa574f':'#a97f6a';g.lineWidth=3;g.beginPath();g.moveTo(49,103);g.lineTo(w-49,103);g.stroke();
      g.globalAlpha=1;g.textBaseline='middle';
      g.fillStyle=light?'#8c463d':'#d6a592';g.font='600 22px '+FONT;g.fillText(spec.tag,54,71,w-100);
      g.fillStyle=light?'#252426':'#f1ebe1';g.font='700 57px '+FONT;g.fillText(spec.title,54,184,w-104);
      g.fillStyle=light?'#484543':'#d7e4f1';g.font='420 29px '+FONT;g.fillText(spec.sub,54,259,w-108);
      g.font='400 25px '+FONT;g.fillText(spec.footer,54,310,w-110);
      g.fillStyle=light?'#7b5c52':'#9caec7';g.font='500 18px '+FONT;g.fillText('CTSP · VIRTUAL VISITOR GALLERY',54,444);
      g.save();g.translate(816,366);g.globalAlpha=.37;g.strokeStyle=light?'#b78d75':'#7d98b9';g.lineWidth=2;
      for(let i=0;i<9;i++){const r=19+i*10;g.beginPath();g.arc(0,0,r,-.92,2.63);g.stroke();}
      g.restore();
    });
  }
  function artwork(x,y,z,w,h,ry,spec){
    const ma=new T.MeshBasicMaterial({map:slabArtwork(spec),color:'#ffffff'});
    const a=add(new T.PlaneGeometry(w,h),ma,x,y,z);a.rotation.y=ry;return a;
  }
  function panel(x,y,z,w,h,ry,spec){
    const d=box(x,y,z,w+.065,h+.065,.066,m.brass);d.rotation.y=ry;
    artwork(x+Math.sin(ry)*.036,y,z+Math.cos(ry)*.036,w,h,ry,spec);
  }
  panel(0,2.9,-15.75,10.7,3.7,0,{
    tag:'03   /   THE WORLD OF SEMICONDUCTORS',title:'從晶圓到生活',sub:'手機、交通與運算，都離不開微小的晶片。',footer:'公開科普展題 · 概念展廳，非實際廠內場景',
  });
  panel(-8.8,3.13,-15.72,4.55,2.15,0,{
    tag:'02   /   GREEN MANUFACTURING',title:'環境與科技',sub:'循環用水、能源管理與環境教育。',footer:'資料參考：台積電晶圓十五廠公開環教文章',
  });
  panel(8.9,3.13,-15.72,4.55,2.15,0,{
    tag:'01   /   FROM WAFER TO CHIP',title:'晶片探究',sub:'從材料、電路到封裝。',footer:'四個展品僅為簡化教具，非真實製程配置',
  });
  panel(-11.55,3.42,4.28,4.3,2.18,X,{
    tag:'CTSP   /   VIRTUAL INTERIORS',title:'台積電｜概念展廳',sub:'晶圓 × 晶片 × 環境教育',footer:'本場景為公開主題示意，非實際廠房。',light:true,
  });

  // Lobby desk and wall finish, with no turnstiles, employee equipment or real access details.
  box(-8.20,.54,4.35,3.9,1.08,1.22,m.ash);box(-8.20,.096,4.37,3.66,.18,1.02,m.base);
  box(-8.20,1.095,4.35,4.02,.07,1.31,m.bronze);box(-8.20,.62,4.98,3.97,.022,.02,m.brass);
  box(-8.20,.89,4.98,3.86,.016,.02,m.redLit);
  bars(Array.from({length:30},(_,i)=>[-10.06+i*.128,.68,4.980,.035,.695,.028]),m.plate);
  block(-8.20,4.35,4.08,1.38);
  const kiosk=box(-7.54,1.31,4.18,.54,.30,.035,m.ebony);kiosk.rotation.x=-.29;
  const kioskFace=add(new T.PlaneGeometry(.486,.25),new T.MeshBasicMaterial({map:slabArtwork({tag:'VIRTUAL GALLERY',title:'開始參觀',sub:'沿中央廊道前行',footer:'概念展示'})}),-7.54,1.316,4.205);kioskFace.rotation.x=-.29;
  // Architectural relief behind reception and decorative planters.
  bars(Array.from({length:25},(_,i)=>[-11.74,2.15,2.10+i*.235,.2,4.25,.09]),m.bronze);
  const leafShape=new T.SphereGeometry(1,7,5), plantStem=new T.CylinderGeometry(.015,.029,1.35,7), potGeom=new T.CylinderGeometry(.39,.29,.67,20);
  function planter(x,z){
    add(potGeom,m.plate,x,.335,z);add(new T.CylinderGeometry(.367,.367,.026,20),m.base,x,.67,z);
    const detail=new T.Group();detail.position.set(x,.65,z);group.add(detail);
    for(let i=0;i<5;i++){
      const a=i*2.39996;
      const stem=add(plantStem,m.green,Math.cos(a)*.13,.46+random()*.28,Math.sin(a)*.13,detail);
      stem.rotation.z=Math.cos(a)*.25;stem.rotation.x=Math.sin(a)*.29;
      for(let j=0;j<7;j++){
        const b=a+j*2.39996,r=.2+random()*.20;
        const q=add(leafShape,j%2?m.green:m.leaf,Math.cos(b)*r,.44+j*.12+random()*.17,Math.sin(b)*r,detail);
        q.rotation.y=-b;q.rotation.z=(random()-.5)*.8;q.scale.set(.235,.028,.088);
      }
    }block(x,z,.84,.84);
  }
  planter(-10.78,6.87);planter(10.82,6.87);planter(10.64,-13.85);planter(-10.64,-13.85);

  // An oversized educational disc: 300-mm concepts are explained; the sculpture is not 1:1.
  const waferTex=texture(1024,1024,(g,w,h)=>{
    const q=g.createLinearGradient(0,h,w,0);
    ['#2f5366','#367098','#6b93ac','#b9d6cc','#a17b9f','#88486d','#d2a973','#87a3b3','#243745'].forEach((s,i,a)=>q.addColorStop(i/(a.length-1),s));
    g.fillStyle=q;g.fillRect(0,0,w,h);
    for(let y=9;y<h;y+=33)for(let x=8;x<w;x+=37){
      const colors=['#222c40','#dee4d4','#c8a2b4','#9ec2ce','#4a687f'];
      g.fillStyle=colors[Math.floor(random()*5)];g.globalAlpha=.07+random()*.16;g.fillRect(x+2,y+2,33,29);
      g.fillStyle='#071526';g.globalAlpha=.38;g.fillRect(x+1,y+2,1,29);g.fillRect(x+2,y+1,33,1);
      g.fillStyle='#dae5e2';g.globalAlpha=.2;g.fillRect(x+5,y+6,27,2);
    }
    g.globalAlpha=1;const glow=g.createRadialGradient(w*.31,h*.28,12,w*.33,h*.30,w*.59);
    glow.addColorStop(0,'#ffffff66');glow.addColorStop(.38,'#d4f0ff11');glow.addColorStop(1,'#09122c55');
    g.fillStyle=glow;g.fillRect(0,0,w,h);
  });
  const wafer=new T.MeshStandardMaterial({color:'#ffffff',map:waferTex,roughness:.36,metalness:.22,emissive:'#65769c',emissiveIntensity:.16,emissiveMap:waferTex});
  const holder=new T.MeshBasicMaterial({color:'#b99e87'});
  const cz=-2.45,cy=2.13;
  const shell=add(new T.CylinderGeometry(1.29,1.29,.063,112),[m.plate,wafer,m.plate],0,cy,cz);shell.rotation.x=X;
  const rim=add(new T.TorusGeometry(1.302,.012,9,112),holder,0,cy,cz+.035);
  const loop=add(new T.TorusGeometry(1.480,.014,10,96),m.plate,0,cy,cz+.015);
  // Offset double rings, individual supports and engraved miniature plaque.
  const bottom=add(new T.CylinderGeometry(2.33,2.41,.16,88),m.ebony,0,.085,cz);
  add(new T.CylinderGeometry(2.36,2.36,.012,88),m.brass,0,.143,cz);
  add(new T.CylinderGeometry(2.29,2.31,.09,88),m.base,0,.192,cz);
  for(const x of [-.87,.87]){box(x,.57,cz-.035,.083,.83,.19,m.plate);box(x,.943,cz+.005,.129,.175,.12,m.brass);}
  panel(0,.67,-.55,1.63,.6,0,{tag:'01   /   SILICON',title:'一片晶圓',sub:'晶粒排列與光澤示意',footer:'雕塑放大比例 · 非照相'});
  const circles=[[0,cz,2.41]];

  // Low product plinths with framed safety-glass graphic – teaching models only.
  const cases=[
    {x:8.12,z:-3.55,n:'A',title:'矽晶圓',en:'WAFER',text:'規律排列的晶粒，最後能切割成獨立晶片。這裡是放大示意，不是製造設備。'},
    {x:8.12,z:-8.45,n:'B',title:'晶片封裝',en:'PACKAGING',text:'封裝保護晶粒，也把它連到電路板。展品只說明材料層次與電氣連接概念。'},
    {x:-8.12,z:-3.55,n:'C',title:'用水循環',en:'WATER REUSE',text:'環境教育以回收再利用為例，讓人理解工廠如何降低水資源負擔。這裡的水路不是廠內圖。'},
    {x:-8.12,z:-8.45,n:'D',title:'生活裡的半導體',en:'EVERYDAY CHIPS',text:'不同裝置利用晶片感測、運算或傳輸。這些樣品是無品牌科普模型。'},
  ];
  function model(q,p){
    if(q.n==='A'){
      const o=add(new T.CylinderGeometry(.37,.37,.017,64),[m.plate,wafer,m.plate],0,.21,0,p);o.rotation.x=.44;
      const a=add(new T.CylinderGeometry(.22,.22,.015,48),[m.plate,wafer,m.plate],-.95,.15,-.02,p);
      a.rotation.x=.44;
      for(const [x,h] of [[-.95,.14],[0,.20]])box(x,h/2,-.025,.085,h,.065,m.plate,p);
      box(.78,.073,.04,.09,.15,.12,m.plate,p);
      box(.78,.17,.04,.36,.052,.30,m.red,p);box(.78,.204,.04,.19,.03,.16,m.brass,p);
      bars(Array.from({length:6},(_,i)=>[.65+i*.052,.19,.195,.018,.011,.043]),m.plate,p);
    } else if(q.n==='B'){
      for(const [y,w,d,ma] of [[.073,1.32,.72,m.green],[.177,1.15,.60,m.bronze],[.28,.74,.45,m.ebony],[.39,.56,.33,m.red],[.49,.36,.23,m.plate]])
        box(0,y,0,w,.047,d,ma,p);
      const pins=[];
      for(const side of [-1,1])for(let i=0;i<14;i++)pins.push([-.59+i*.09,.043,side*.36,.019,.013,.107]);
      bars(pins,m.brass,p);
      for(const x of [-.38,.38])box(x,.278,0,.012,.49,.012,m.plate,p);
    } else if(q.n==='C'){
      for(let i=0;i<4;i++){
        const x=-1.0+i*.68;
        add(new T.CylinderGeometry(.21,.21,.32+i*.048,24),m.plate,x,.16+i*.024,0,p);
        add(new T.CylinderGeometry(.186,.186,.018,24),m.blue,x,.33+i*.048,0,p);
      }
      bars([[-.7,.08,-.04,.61,.022,.022],[0,.08,-.04,.61,.022,.022],[.7,.08,-.04,.61,.022,.022]],m.blue,p);
    } else {
      for(let i=0;i<3;i++){
        const x=-.93+i*.9;
        const mb=box(x,.09,0,.58,.15,.38,m.ebony,p);mb.rotation.y=.18;
        const st=box(x,.185,-.01,.32,.06,.25,i===1?m.red:m.plate,p);st.rotation.y=.18;
        const r=[];for(let j=0;j<4;j++)for(let s=-1;s<=1;s+=2)r.push([x-.14+j*.095,.109,s*.18,.036,.012,.067,.18]);
        bars(r,m.brass,p);
      }
    }
  }
  for(const q of cases){
    const {x,z,n,title,en}=q;const side=Math.sign(x),ry=-side*X;
    const p=new T.Group();p.position.set(x,1.06,z);p.rotation.y=ry;group.add(p);
    box(0,-.59,0,2.90,.93,.98,m.ash,p);box(0,-.99,0,2.8,.10,.90,m.base,p);
    box(0,-.075,0,2.98,.10,1.05,m.bronze,p);
    const cap=n==='B'?.62:.52;
    box(0,cap,0,2.91,.022,.98,m.glass,p);
    for(const zz of [-.484,.484])box(0,cap/2,zz,2.91,cap,.014,m.glass,p);
    for(const xx of [-1.45,1.45])box(xx,cap/2,0,.015,cap,.98,m.glass,p);
    bars([[-1.45,cap/2,-.485,.017,cap,.017],[1.45,cap/2,-.485,.017,cap,.017],[-1.45,cap/2,.485,.017,cap,.017],[1.45,cap/2,.485,.017,cap,.017]],m.brass,p);
    box(0,.011,.40,2.64,.014,.028,m.lit,p);
    model(q,p);
    panel(side*11.76,2.68,z,3.65,1.76,ry,{tag:n+'   /   '+en,title,sub:'台積電主題 · 示意教具',footer:'僅作展示，不代表廠區動線。',light:true});
    block(x,z,1.14,3.03);
  }

  const benches=[[0,-11.22,4.1],[0,-13.05,4.1],[7.35,5.8,3.1]];
  for(const [x,z,w] of benches){
    box(x,.10,z,w-.25,.16,.67,m.base);
    box(x,.305,z,w,.31,.78,m.ash);
    box(x,.503,z,w,.126,.78,m.cushion);
    bars(Array.from({length:Math.ceil(w/.6)-1},(_,i)=>[x-w/2+.55+i*.60,.566,z,.013,.006,.78]),m.ash);
    block(x,z,w+.036,.83);
  }
  // Soft key lighting for each zone; lower default ambient can be supplied by the world if desired.
  if(ctx.addLighting!==false){
    const sky=new T.HemisphereLight(0xfff7ed,0x7d93a9,1.6);sky.position.set(0,6,-1);group.add(sky);
    const rig=[
      [0,5.23,3,0xffecd4,61,13],[-6.5,4.95,3.8,0xffdebe,43,10],
      [1.5,4.65,-.36,0xbddcff,62,11],[0.5,4.8,-4.8,0xffbad4,33,9],
      [-8.2,4.5,-6,0xffe2ba,58,11],[8.2,4.5,-6,0xd5ecff,58,11],
      [0,4.25,-12.5,0xffe5ce,42,12],
    ];
    for(const [x,y,z,c,int,dist] of rig){const l=new T.PointLight(c,int,dist,2);l.position.set(x,y,z);group.add(l);}
  }

  const spawn=[0,1.65,6.95];
  const entry={eye:spawn,target:[0,1.92,cz],title:'半導體概念展廳',text:'從晶圓雕塑出發，兩側展櫃介紹晶片與環境教育。'};
  const hotspots=[
    {eye:[-3.34,1.65,7.17],target:[-8.45,2.03,4.48],title:'入口｜台積電概念展廳',text:disclaimer},
    {eye:[0,1.65,2.34],portrait:[0,1.65,3.48],target:[0,1.95,cz],title:'主展｜放大晶圓雕塑',text:'中科晶圓十五廠的公開資料以十二吋晶圓為主題。眼前雕塑為放大藝術裝置，反射色與晶粒排列皆示意。'},
    ...cases.map(q=>({eye:[Math.sign(q.x)*5.98,1.65,q.z],portrait:[Math.sign(q.x)*3.22,1.65,q.z],target:[q.x,1.46,q.z],fov:48,title:q.n+'｜'+q.title,text:q.text})),
    {eye:[0,1.65,-8.08],portrait:[1.3,1.65,-5.5],aim:[-2.05,2.85,-15.75],target:[0,2.87,-15.75],title:'放映牆｜從晶圓到生活',text:'展題參考台積電捐贈國立自然科學博物館「半導體的世界」的公開介紹，不是晶圓十五廠內的真實展館。'},
  ];
  group.userData.ctsp={site:'tsmc',reference:sources,disclaimer,unit:'metre',illustrative:true};
  return {group,spawn,entry,circles,bounds:[-11.67,11.67,-15.69,8.51],colliders,hotspots,sources,disclaimer};
}
