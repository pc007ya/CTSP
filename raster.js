import {ground,relief,loadGround,slopeScene} from './terrain.js?v=16'
import {traffic} from './traffic.js?v=16'
// Canvas fallback for browsers without WebGL. Uses identical indexed triangles and camera.
export function software(canvas,parts,trees,colors,T){
 const ctx=canvas.getContext('2d',{alpha:false})
 const {sin,cos,sqrt,min,max,abs,round,floor,ceil}=Math
 const bgr=c=>(c&255)<<16|c&65280|c>>16
 const palette=colors.map(c=>bgr(c.getHex()))
 const rgb=(r,g,b)=>255<<24|min(255,r)|min(255,g)<<8|min(255,b)<<16
 let batches=[],W,H,img,bits,Z,ids,focal,sa,ca,se,ce,cam,fade,last=null,high=false,stopped=0,ph=0
 let shadow=new Uint8Array(3840*4608)
 function cast(x,z,r){
  let u=round(x+1024),v=round(z+1024)
  for(let j=-r;j<=r;j++)for(let l=-r;l<=r;l++)if(l*l+j*j<=r*r)shadow[(v+j)*3840+u+l]=1
 }
 function batch(v,f,cols,id=-1,group=0){
  let n=v.length/3,m=f.length/3,lit=new Int32Array(m),siz=new Float32Array(m)
  let x0=1e5,x1=-1e5,y0=1e5,y1=-1e5,z0=1e5,z1=-1e5
  for(let i=0;i<v.length;i+=3){x0=min(x0,v[i]);x1=max(x1,v[i]);y0=min(y0,v[i+1]);y1=max(y1,v[i+1]);z0=min(z0,v[i+2]);z1=max(z1,v[i+2])}
  for(let j=0;j<m;j++){
   let a=f[3*j]*3,b=f[j*3+1]*3,c=f[j*3+2]*3,
    u=v[b]-v[a],w=v[b+1]-v[a+1],q=v[b+2]-v[a+2],
    h=v[c]-v[a],k=v[c+1]-v[a+1],l=v[c+2]-v[a+2],
    X=w*l-q*k,Y=q*h-u*l,G=u*k-w*h,r=sqrt(X*X+Y*Y+G*G)||1
   siz[j]=r
   let K=.68+.36*max(0,(.55*X+.8*Y+.24*G)/r)+.045*Y/r
   if(group===1)K=.82+.32*max(0,(.55*X+.8*Y+.24*G)/r)
   let p=cols[j]
   lit[j]=rgb((p&255)*K,(p>>8&255)*(K+.016),(p>>16&255)*(K+.04))
  }
  batches.push({v,f,lit,siz,id,group,sx:new Float32Array(n),sy:new Float32Array(n),depth:new Float32Array(n),cx:(x0+x1)/2,cy:(y0+y1)/2,cz:(z0+z1)/2,r:Math.hypot(x1-x0,y1-y0,z1-z0)/2})
 }
 for(const {layer,n,f,scale,v,indices,m} of parts){
  let coords=new Float32Array(n*3),cols=new Uint32Array(f)
  for(let i=0;i<n;i++){coords[3*i]=v[i]/scale;coords[3*i+1]=v[i+n]/scale;coords[3*i+2]=v[i+n*2]/scale}
  for(let i=0;i<f;i++)cols[i]=palette[m[i]]
  let id=({1:0,2:0,3:1,7:3,17:3,8:2,18:2,9:4,25:5,26:6,27:7,28:8,29:9,30:10,31:11,32:12,33:13,34:14,35:15,36:16,37:17,38:18})[layer]??(layer>=1300?Math.floor(layer/100):undefined)
  batch(coords,indices,cols,id,layer>=6100&&layer%100===88?-id:layer===799||layer===798?layer-791:0)
  if(id!==undefined)for(let i=0;i<coords.length;i+=12){
   let x=coords[i],y=coords[i+1],z=coords[i+2]
   if(y>2)for(let h=0;h<y-ground(x,z);h+=3)cast(x-h*.65,z-h*.29,2)
  }
 }
 let seed=5
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 function geometry(geo){
  let p=geo.attributes.position.array
  if(geo.index)return [p,geo.index.array]
  let a=[],idx=[],seen=new Map()
  for(let j=0;j<p.length;j+=3){
   let key=[p[j],p[j+1],p[j+2]].join(',')
   if(!seen.has(key)){seen.set(key,a.length/3);a.push(p[j],p[j+1],p[j+2])}
   idx.push(seen.get(key))
  }
  return [a,idx]
 }
 const crown=geometry(new T.IcosahedronGeometry(1)),box=geometry(new T.BoxGeometry())
 const leaves=[0x76a64f,0x428b54,0x93b961,0x568d49,0x4c976e,0x498256]
 let groups=new Map()
 function stamp(k,[pos,ix],x,y,z,w,h,d,c,a=0,pitch=0){
  let group=groups.get(k)
  if(!group){group=[[],[],[]];groups.set(k,group)}
  let [v,f,col]=group,offset=v.length/3
  for(let i=0;i<pos.length;i+=3){
   const yy=pos[i+1]*h,zz=pos[i+2]*d,q=zz*cos(pitch)+yy*sin(pitch)
   v.push(x+pos[i]*w*cos(a)+q*sin(a),y+yy*cos(pitch)-zz*sin(pitch),z+q*cos(a)-pos[i]*w*sin(a))
  }
  for(let j=0;j<ix.length;j++)f.push(offset+ix[j])
  for(let j=0;j<ix.length/3;j++)col.push(bgr(c))
 }
 for(let [x,z,h] of trees){
  const k=(floor(x/105)*100+floor(z/105))
  let c=leaves[floor(rand()*6)]
  stamp(k,box,x,ground(x,z)+h*.26,z,h*.04,h*.53,h*.04,0x62432e)
  stamp(k,crown,x,ground(x,z)+h*.62,z,.43*h,.48*h,.41*h,c)
  stamp(k,crown,x+h*.15,ground(x,z)+h*.77,z+h*.11,.28*h,.34*h,.26*h,leaves[floor(rand()*5)])
  cast(x-h*.37,z-h*.17,round(h*.42))
 }
 for(let j=0;j<670;j++){
  let a=rand()*6.283,r=1020+rand()*850,h=18+rand()**3*92
  let zz=r*sin(a),xx=r*cos(a);if(xx>-180&&zz>-235)zz+=3270;if(zz>2600&&zz<4010&&xx>-1100&&xx<1550)zz+=1700;stamp(2000+floor(a*4),box,xx,ground(xx,zz)+h/2,zz,45,h,48,0xb0c2ce)
 }
 for(let [k,[v,f,c]] of groups)batch(new Float32Array(v),new Uint32Array(f),c,-1,1)
 groups.clear()
 let fixed=null,frame=-1
 function vehicles(){if(cam.room)return ctx.putImageData(img,0,0)
  traffic(cam,(x,y,z,w,h,d,c,a,pitch)=>{
   let X=x-cam.x,G=z-cam.z,F=-sa*X-ca*G,D=ce*F-se*(y-cam.y)
   if(!cam.span&&(D< -3||abs(ca*X-sa*G)>D*.5*W/focal+4||abs(ce*(y-cam.y)+se*F)>D*.5*H/focal+4))return
   stamp(1,box,x,y,z,w,h,d,c,a,pitch)
  })
  for(const [v,f,c] of groups.values()){batch(v,f,c);draw(batches.pop())}
  groups.clear()
  ctx.putImageData(img,0,0)
 }
 function alloc(){fixed=null
 
  const s=min(high?1.65:.85,sqrt((high?2350000:520000)/(innerWidth*innerHeight)))
  W=canvas.width=round(innerWidth*s);H=canvas.height=round(innerHeight*s)
  img=ctx.createImageData(W,H);bits=new Uint32Array(img.data.buffer);Z=new Float32Array(W*H);ids=new Uint8Array(W*H)
  focal=.5*H/Math.tan((innerWidth<innerHeight?27:22)*Math.PI/180)
 }
 function tint(c,d){
  let a=min(.97,d*d*fade/(1+d*d*fade)),k=1-a
  return rgb((c&255)*k+213*a,(c>>8&255)*k+231*a,(c>>16&255)*k+245*a)
 }
 function horizon(){
  let p=cam.y+.12
  for(let j=0;j<H;j++){
   let r=((j+.5)-H*.5)/focal,d=(se+r*ce)/p
   let a=min(1,max(0,-(se+r*ce)*2.05))
   let c=d>0?tint(0xff77aa80,1/d):rgb(220-a*121,237-a*62,249-a*15)
   bits.fill(c,j*W,(j+1)*W)
  }
 }
 function tri(x0,y0,d0,x1,y1,d1,x2,y2,d2,c,id){
  if(y0>y1){let t=x0;x0=x1;x1=t;t=y0;y0=y1;y1=t;t=d0;d0=d1;d1=t}
  if(y0>y2){let t=x0;x0=x2;x2=t;t=y0;y0=y2;y2=t;t=d0;d0=d2;d2=t}
  if(y1>y2){let t=x1;x1=x2;x2=t;t=y1;y1=y2;y2=t;t=d1;d1=d2;d2=t}
  let lo=max(0,ceil(y0)),hi=min(H,ceil(y2))
  if(lo>=hi)return
  let ax=(x2-x0)/(y2-y0),ad=(d2-d0)/(y2-y0),den=x1-x0-ax*(y1-y0)
  if(abs(den)<.001)return
  let dx=(d1-d0-ad*(y1-y0))/den
  for(let h=0;h<2;h++){
   let top=h?max(lo,ceil(y1)):lo,bt=h?hi:min(hi,ceil(y1))
   if(bt<=top)continue
   let bx=h?(x2-x1)/(y2-y1):(x1-x0)/(y1-y0)
   for(let y=top;y<bt;y++){
    let u=x0+ax*(y-y0),v=x1+bx*(y-y1)
    let start=max(0,ceil(den<0?v:u)),stop=min(W,ceil(den<0?u:v)),z=d0+ad*(y-y0)+dx*(start-u)
    for(let idx=y*W+start,end=y*W+stop;idx<end;idx++,z+=dx){
     if(z>Z[idx]){bits[idx]=c;Z[idx]=z;ids[idx]=id}
    }
   }
  }
 }
 function draw(b){
  const {v,f,sx,sy,depth,lit,siz,group}=b,id=b.id+1
  let x=b.cx-cam.x,y=b.cy-cam.y,z=b.cz-cam.z
  let back=-sa*x-ca*z,depthMid=ce*back-se*y
  if(cam.span?abs(x)>cam.span*W/H/2+b.r||abs(z)>cam.span/2+b.r:depthMid>1800+b.r&&cam.y<700||depthMid< -b.r||abs(ca*x-sa*z)>W*.5/focal*max(0,depthMid)+b.r*2)return
  for(let j=0,i=0;j<v.length;j+=3,i++){
   let X=v[j]-cam.x,Y=v[j+1]-cam.y,G=v[j+2]-cam.z,F=-sa*X-ca*G,D=ce*F-se*Y
   depth[i]=D
   let k=cam.span?H/cam.span:focal/max(.44,D)
   sx[i]=W*.5+k*(ca*X-sa*G);sy[i]=H*.5-k*(ce*Y+se*F)
  }
  for(let j=0,i=0;j<f.length;j+=3,i++){
   let a=f[j],b1=f[j+1],q=f[j+2],d0=depth[a],d1=depth[b1],d2=depth[q]
   let d=(d0+d1+d2)*.333333
   if((cam.span?siz[i]*(H/cam.span)**2<.12:siz[i]*focal*focal < .12*d*d)||max(d0,d1,d2)<.44)continue
   let x0=sx[a],x1=sx[b1],x2=sx[q],y0=sy[a],y1=sy[b1],y2=sy[q]
   if(max(x0,x1,x2)<0||min(x0,x1,x2)>=W||max(y0,y1,y2)<0||min(y0,y1,y2)>=H)continue
   if(d0<.44||d1<.44||d2<.44){
    let pts=[]
    for(let [s,t] of [[a,b1],[b1,q],[q,a]]){
     if(depth[s]>=.44)pts.push([sx[s],sy[s],1/depth[s]])
     if((depth[s]<.44)!==(depth[t]<.44)){
      let m=(.44-depth[s])/(depth[t]-depth[s]),u=max(.44,depth[s])/.44*(1-m),w=max(.44,depth[t])/.44*m
      pts.push([W*.5+(sx[s]-W*.5)*u+(sx[t]-W*.5)*w,H*.5+(sy[s]-H*.5)*u+(sy[t]-H*.5)*w,1/.44])
     }
    }
    for(let k=2;k<pts.length;k++)tri(...pts[0],...pts[k-1],...pts[k],lit[i],id)
   }else tri(x0,y0,1/d0,x1,y1,1/d1,x2,y2,1/d2,tint(lit[i],d),id)
  }
 }
 function shadows(){
  for(let y=0;y<H;y++){
   let t=(y-H*.5)/focal,u=se+t*ce
   if(u<=0)continue
   let d=cam.y/u
   if(d>1200)continue
   let f=d*(ce-t*se),dx=ca*d/focal,dz=-sa*d/focal,x=cam.x-sa*f-W*.5*dx+1024,z=cam.z-ca*f-W*.5*dz+1024
   for(let i=y*W,end=i+W;i<end;i++,x+=dx,z+=dz){
    if(x>0&&x<3840&&Z[i]*d<1.012&&shadow[(z|0)*3840+(x|0)]){
     let c=bits[i];bits[i]=rgb((c&255)*.61,(c>>8&255)*.68,(c>>16&255)*.79)
    }
   }
  }
 }
 return {
  resize(){last=null;high=false;alloc()},
  render(current,time,wide,sample=0){
   let still=last&&['x','y','z','a','e','room','facade','fov','span'].every(k=>last[k]===current[k])
   if(still&&high&&!sample){
    if(!fixed||Math.floor(time*15)===frame)return
    frame=Math.floor(time*15);bits.set(fixed[0]);Z.set(fixed[1]);ids.set(fixed[2]);vehicles();return
   }
   if(!still)stopped=performance.now()
   let best=sample||still&&performance.now()-stopped>160
   if(still&&!best)return
   if(high!==!!best){high=!!best;alloc()}
   cam=last={...current};focal=.5*H/Math.tan((cam.fov||(innerWidth<innerHeight?54:44))*Math.PI/360);sa=sin(cam.a);ca=cos(cam.a);se=sin(cam.e);ce=cos(cam.e);fade=wide||cam.y>750?min(1.05e-7,.25/(cam.y*cam.y)):9e-7
   if(cam.span)fade=0;Z.fill(0);ids.fill(0);horizon()
   for(const b of batches)if(cam.room?b.group===-cam.room:b.group>=0&&(b.group!==cam.facade||!cam.facade))draw(b)
   if(!cam.room&&!relief&&!cam.span)shadows()
   fixed=high&&cam.y-ground(cam.x,cam.z)<630?[bits.slice(),Z.slice(),ids.slice()]:null
   vehicles()
  },
  pick(x,y){return ids[floor(x*W/innerWidth)+W*floor(y*H/innerHeight)]-1},
  project(x,y,z){
   let dx=x-cam.x,dy=y-cam.y,dz=z-cam.z,f=-sa*dx-ca*dz,d=ce*f-se*dy
   if(cam.span)return [innerWidth/2+dx*innerHeight/cam.span,innerHeight/2+dz*innerHeight/cam.span]
   if(d<.45)return null
   return [(.5+(ca*dx-sa*dz)*focal/d/W)*innerWidth,(.5-(ce*dy+se*f)*focal/d/H)*innerHeight]
  }
 }
}
