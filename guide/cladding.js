import * as T from '../three.js'
// Original schematic finish over verified exterior walls. UV generated along edge, no offset meshes.
export function envelope(){
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 wallUV; varying vec3 bays;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n bays=wallUV;')
  s.fragmentShader='varying vec3 bays;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   if(bays.z>.5){
    vec2 uv=fract(bays.xy);
    float vis=1.-smoothstep(46.,158.,length(vViewPosition));
    float pane=step(.15,uv.x)*step(uv.x,.85)*step(.22,uv.y)*step(uv.y,.7)*step(.023,abs(uv.x-.5));
    float line=step(.95,uv.y)*.23+step(uv.x,.024)*.13;
    vec3 cladding=diffuseColor.rgb*(1.-line);
    vec3 glass=mix(vec3(.093,.158,.191),vec3(.235,.325,.365),uv.y);
    vec3 finish=mix(cladding,glass,pane*.88);
    diffuseColor.rgb=mix(diffuseColor.rgb,finish,vis);
   }
  `)
 }
 return m
}
export function wallCoords(out,n1,n2,base,roof,width){
 const eligible=width>2.4&&roof-base>2.7
 for(const [u,h]of [[0,n1],[1,n1],[1,n2],[0,n1],[1,n2],[0,n2]])
  out.push(u*Math.max(1,Math.round(width/3.75)),(h-roof)/3.18,eligible?1:0)
}
