import * as T from './three.js'

// A depth-aware, linear-light accumulation pass. Only allocated for the still view.
export function quality(renderer,mobile){
 let source,history,write
 const plane=new T.PlaneGeometry(2,2),quad=new T.Mesh(plane),screen=new T.Camera()
 const uniforms={rgb:{value:null},previous:{value:null},depthMap:{value:null},pixel:{value:new T.Vector2()},weight:{value:1},clip:{value:new T.Vector2()},parallel:{value:false},phase:{value:0}}
 const vertexShader=`varying vec2 st;
 void main(){ st=uv;gl_Position=vec4(position.xy,0.,1.); }`
 const blend=new T.ShaderMaterial({vertexShader,uniforms,depthTest:false,depthWrite:false,fragmentShader:`
 varying vec2 st;
 uniform sampler2D rgb,depthMap,previous;
 uniform vec2 pixel,clip;
 uniform float weight,phase;
 uniform bool parallel;
 float distanceAt(vec2 uv){
  float d=texture2D(depthMap,uv).x;
  return parallel?mix(clip.x,clip.y,d):clip.x*clip.y/(clip.y-d*(clip.y-clip.x));
 }
 void main(){
  vec3 base=texture2D(rgb,st).rgb;
  float z=distanceAt(st),occ=0.;
  // Opposite samples cancel the gradient across a sloped road or wall.
  if(z<1700.){
   for(int k=0;k<5;k++){
    float a=float(k)*2.4+phase;
    vec2 stepUV=pixel*(2.+float(k)*1.85)*vec2(cos(a),sin(a));
    vec2 diff=(z-vec2(distanceAt(st+stepUV),distanceAt(st-stepUV)))/max(1.,z);
    vec2 valid=1.-smoothstep(vec2(.028),vec2(.14),abs(diff));
    occ+=max(0.,dot(clamp(diff*130.,-1.,1.),valid)-.12);
   }
  }
  vec3 shade=base*(1.-min(.29,occ*.072));
  vec3 last=texture2D(previous,st).rgb;
  gl_FragColor=vec4(mix(last,shade,weight),1.);
 }`})
 const display=new T.ShaderMaterial({uniforms,vertexShader,depthTest:false,depthWrite:false,fragmentShader:`
 varying vec2 st;
 uniform sampler2D rgb;
 void main(){
  vec3 c=texture2D(rgb,st).rgb;
  c=max(vec3(0.),(c-.16)*1.045+.16);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`})
 function begin(){
  const cap=mobile?1650000:4147200
  const ratio=Math.min(mobile?2.4:2,Math.sqrt(cap/(innerWidth*innerHeight)),4096/Math.max(innerWidth,innerHeight))
  renderer.setPixelRatio(ratio)
  const {width:w,height:h}=renderer.domElement
  source=new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)})
  history=new T.WebGLRenderTarget(w,h,{depthBuffer:false})
  write=new T.WebGLRenderTarget(w,h,{depthBuffer:false})
  uniforms.pixel.value.set(1/w,1/h)
  quad.frustumCulled=false
 }
 function end(){
  if(!source)return
  renderer.setRenderTarget(null)
  source.dispose();history.dispose();write.dispose()
  source=history=write=null
  uniforms.rgb.value=uniforms.previous.value=uniforms.depthMap.value=null
  renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.6:1.4))
 }
 function halton(n,b){
  let sum=0,step=1
  while(n>0){step/=b;sum+=step*(n%b);n=Math.floor(n/b)}
  return sum
 }
 function sample(scene,camera,i){
  const {width:w,height:h}=source
  camera.setViewOffset(w,h,halton(i,2)-.5,halton(i,3)-.5,w,h)
  renderer.setRenderTarget(source)
  renderer.render(scene,camera)
  camera.clearViewOffset()
  uniforms.rgb.value=source.texture;uniforms.depthMap.value=source.depthTexture
  uniforms.previous.value=history.texture;uniforms.weight.value=1/i
  uniforms.clip.value.set(camera.near,camera.far);uniforms.parallel.value=!!camera.isOrthographicCamera
  uniforms.phase.value=i*2.4
  quad.material=blend;renderer.setRenderTarget(write);renderer.render(quad,screen)
  uniforms.rgb.value=write.texture;quad.material=display;renderer.setRenderTarget(null);renderer.render(quad,screen)
  const old=history;history=write;write=old
 }
 return {begin,end,sample}
}
