function renderer(canvas){
 const gl=canvas.getContext('webgl',{antialias:false,depth:false,alpha:false,preserveDrawingBuffer:true})
 if(!gl)return null
 const p=gl.createProgram()
 function shader(type,code){
 const sh=gl.createShader(type);gl.shaderSource(sh,code);gl.compileShader(sh)
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
 gl.attachShader(p,sh)
 }
 shader(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 q;uniform float magnification;void main(){q=a/magnification;gl_Position=vec4(a,0.,1.);}')
 shader(gl.FRAGMENT_SHADER,`precision highp float;
 varying vec2 q;uniform sampler2D land;uniform vec3 cam;
 void main(){
 float z=sqrt(max(0.,1.-dot(q,q)));
 float t=atan(q.x,z*cam.z-q.y*cam.y)*0.159154943+cam.x;
 float v=0.5-asin(clamp(q.y*cam.z+z*cam.y,-1.,1.))*0.318309886;
 vec3 c=texture2D(land,vec2(t,v)).rgb;
 float light=clamp(.54+.64*z-.47*q.x+.32*q.y,.18,1.35);
 gl_FragColor=vec4(c*light+vec3(.28,.62,.95)*pow(1.-z,4.)+vec3(.0,.03,.085)*z,1.);
 }`)
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('link')
 gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 const attr=gl.getAttribLocation(p,'a');gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(attr)
 const loc=gl.getUniformLocation(p,'cam'),scale=gl.getUniformLocation(p,'magnification')
 const base=gl.createTexture()
 let active=base
 return {limit:gl.getParameter(gl.MAX_TEXTURE_SIZE),load(src,upgrade=false){
 const tex=upgrade?gl.createTexture():base
 gl.bindTexture(gl.TEXTURE_2D,tex)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src)
 if(gl.getError()!==gl.NO_ERROR){
  gl.bindTexture(gl.TEXTURE_2D,active)
  if(upgrade)gl.deleteTexture(tex)
  return false
 }
 if(upgrade)gl.deleteTexture(active)
 active=tex
 return true
 },draw(l,u,v,zoom){gl.uniform1f(scale,zoom);gl.viewport(0,0,canvas.width,canvas.height);gl.uniform3f(loc,.5+l%360/360,u,v);gl.drawArrays(gl.TRIANGLES,0,3)}}
}
