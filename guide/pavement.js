// Procedural pavement maps only. No WebGL readback: input is a dedicated
// CPU 2D painter. Work in linear light when reducing the sRGB surface.
// Keep every level and the full 1064-pixel base. Odd levels sample about
// destination centres, preserving both edges of the one-metre apron.
import * as T from '../three.js'
const linear=new Uint16Array(256),srgb=new Uint8Array(4*8191+1)
for(let i=0;i<256;i++){
 const c=i/255;linear[i]=Math.round(8191*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4))
}
for(let i=0;i<srgb.length;i++){
 const c=i/(4*8191);srgb[i]=Math.round(255*(c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055))
}
export function pavementTexture(ctx,n,spare){
 const image=ctx.getImageData(0,0,n,n)
 let src=new Uint8Array(image.data.buffer)
 const texture=spare||new T.DataTexture(src,n,n)
 const levels=texture.mipmaps
 texture.image.data=src
 levels[0]=texture.image
 texture.magFilter=T.LinearFilter
 texture.minFilter=T.LinearMipmapLinearFilter
 for(let l=1;n>1;l++){
  const side=n>>1,stride=n*4
  const slot=levels[l]||(levels[l]={width:side,height:side,data:new Uint8Array(side*side*4)})
  const dst=slot.data
  let j=0
  for(let z=0;z<side;z++){
   const row=(z*2+((n&1)&&z>=side/2?1:0))*stride
   for(let x=0;x<side;x++){
    const a=row+8*x+((n&1)&&x>=side/2?4:0),b=a+stride
    for(let k=0;k<3;k++)dst[j++]=srgb[linear[src[a+k]]+linear[src[a+4+k]]+linear[src[b+k]]+linear[src[b+4+k]]]
    dst[j++]=255
   }
  }
  src=dst;n=side
 }
 return texture
}

// An optional local capability check only. Never store or send device data.
// Drivers that do not report a software rasterizer keep the native mip path.
export function cpuRasterizer(gl){
 try{
  const ext=gl.getExtension('WEBGL_debug_renderer_info')
  return !!ext&&/SwiftShader|llvmpipe|softpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
 }catch{return false}
}
