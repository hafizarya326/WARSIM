// Reuse all targets. Unit 0 = surface, 1 = sun depth, 2 = blurred emission.
function lightPasses(gl,link){
 const bind=(unit,texture)=>{
  gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,texture)
 }
 function target(depthOnly=false,withDepth=false){
  const fbo=gl.createFramebuffer(),tex=gl.createTexture()
  const depth=withDepth?gl.createRenderbuffer():null
  let width=0,height=0
  bind(0,tex)
  for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR)
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)
  if(depthOnly){
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)
  }
  function begin(w,h){
   gl.bindFramebuffer(gl.FRAMEBUFFER,fbo)
   gl.viewport(0,0,w,h)
   if(width===w&&height===h)return
   width=w;height=h;bind(0,tex)
   if(depthOnly){
    gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
    gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
   }else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
   gl.framebufferTexture2D(gl.FRAMEBUFFER,depthOnly?gl.DEPTH_ATTACHMENT:gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0)
   if(depth){
    gl.bindRenderbuffer(gl.RENDERBUFFER,depth)
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h)
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)
   }
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Target WebGL tidak lengkap')
  }
  return {begin,tex}
 }
 const shadow=target(true),scene=target(false,true),small=target(),blur=target()
 // Use multisampling for thin LED strips in High. Resolve before reading the emission mask.
 const samples=fmt=>Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,fmt,gl.SAMPLES))
 const depthSamples=samples(gl.DEPTH_COMPONENT24)
 const aa=samples(gl.RGBA8).find(n=>n>1&&n<=4&&depthSamples.includes(n))
 const ms=gl.createFramebuffer(),color=gl.createRenderbuffer(),depth=gl.createRenderbuffer()
 let mw=0,mh=0,multi=false
 function antialias(){
  gl.bindFramebuffer(gl.FRAMEBUFFER,ms)
  if(sw===mw&&sh===mh)return
  mw=sw;mh=sh
  for(const [rb,fmt,to] of [[color,gl.RGBA8,gl.COLOR_ATTACHMENT0],[depth,gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]]){
   gl.bindRenderbuffer(gl.RENDERBUFFER,rb)
   gl.renderbufferStorageMultisample(gl.RENDERBUFFER,aa,fmt,sw,sh)
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,to,gl.RENDERBUFFER,rb)
  }
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
   multi=false;mw=mh=0;scene.begin(sw,sh)
  }
 }
 const sun=link(`#version 300 es
 layout(location=0) in vec3 coord;
 layout(location=2) in vec3 pos;
 layout(location=3) in vec3 extent;
 layout(location=4) in vec4 rot;
 uniform vec2 shift;
 void main(){
  vec3 p=coord*extent;
  p.yz=mat2(rot.z,rot.w,-rot.w,rot.z)*p.yz;
  p.xz=mat2(rot.x,rot.y,-rot.y,rot.x)*p.xz;
  p+=pos;
  gl_Position=vec4((p.xz+shift*p.y-vec2(0.,5.))*.125,1.-p.y*.4,1.);
 }`,`#version 300 es
 precision highp float;
 void main(){}`)
 const offset=gl.getUniformLocation(sun,'shift')
 function screenPass(code){
  return link(`#version 300 es
  out vec2 uv;
  void main(){
   uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
   gl_Position=vec4(uv*2.-1.,0.,1.);
  }`,`#version 300 es
  precision highp float;
  in vec2 uv;
  uniform sampler2D source;
  uniform sampler2D bloom;
  uniform bool soften,glare;
  out vec4 color;
  void main(){
   vec2 d=1./vec2(textureSize(source,0));
   ${code}
  }`)
 }
 // Source alpha is an explicit emission mask. HUD and ordinary white surfaces never feed bloom.
 const extract=screenPass(`
  vec3 c=vec3(0.);
  for(int y=-1;y<=1;y+=2)for(int x=-1;x<=1;x+=2){
   vec4 a=texture(source,uv+d*vec2(x,y));
   c+=a.rgb*a.a;
  }
  color=vec4(c*.25,1.);
 `)
 const spread=screenPass(`
  vec3 a=vec3(0.);
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
   a+=texture(source,uv+vec2(i,j)*d*1.5).rgb;
  }
  color=vec4(a/9.,1.);
 `)
 // Edge-directed smoothing. Protect the centers of text strokes and flat surfaces.
 const compose=screenPass(`
  vec3 c=texture(source,uv).rgb;
  if(soften){
  vec3 l=vec3(.25,.60,.15);
  float n=dot(l,texture(source,uv-vec2(0.,d.y)).rgb);
  float s=dot(l,texture(source,uv+vec2(0.,d.y)).rgb);
  float w=dot(l,texture(source,uv-vec2(d.x,0.)).rgb);
  float e=dot(l,texture(source,uv+vec2(d.x,0.)).rgb);
  vec2 dir=vec2(s-n,w-e);
  float edge=max(abs(dir.x),abs(dir.y));
  vec2 delta=dir*d*.77/max(edge,.001);
  vec3 along=(texture(source,uv+delta).rgb+texture(source,uv-delta).rgb)*.5;
  c=mix(c,along,.55*smoothstep(.045,.25,edge));
  }
  vec3 glow=glare?texture(bloom,uv).rgb:vec3(0.);
  color=vec4(c+glow*(1.-c)*.55,1.);
 `)
 gl.useProgram(compose);gl.uniform1i(gl.getUniformLocation(compose,'bloom'),2)
 const soften=gl.getUniformLocation(compose,'soften'),glare=gl.getUniformLocation(compose,'glare')
 function fullscreen(program,source){
  bind(0,source.tex);gl.useProgram(program);gl.drawArrays(gl.TRIANGLES,0,3)
 }
 function back(){
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  gl.viewport(0,0,sw,sh)
 }
 function begin(light,res,cast,post,high){
  shadow.begin(res,res)
  gl.useProgram(sun);gl.uniform2f(offset,light.shiftX,light.shiftZ)
  gl.clear(gl.DEPTH_BUFFER_BIT)
  cast()
  multi=!!(post&&high&&aa)
  if(post){
   scene.begin(sw,sh)
   if(multi)antialias()
  }else back()
  if(!multi&&mw){
   for(const buffer of [color,depth]){
    gl.bindRenderbuffer(gl.RENDERBUFFER,buffer)
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.RGBA8,1,1)
   }
   mw=mh=0
  }
  bind(1,shadow.tex);bind(0,null)
 }
 function finish(){
  if(multi){
   scene.begin(sw,sh)
   gl.bindFramebuffer(gl.READ_FRAMEBUFFER,ms)
   gl.blitFramebuffer(0,0,sw,sh,0,0,sw,sh,gl.COLOR_BUFFER_BIT,gl.NEAREST)
  }
  gl.bindVertexArray(null);gl.disable(gl.DEPTH_TEST)
  const w=Math.ceil(sw/4),h=Math.ceil(sh/4)
  if(video.bloom){
   small.begin(w,h);fullscreen(extract,scene)
   blur.begin(Math.ceil(w/2),Math.ceil(h/2));fullscreen(spread,small)
  }
  gl.useProgram(compose)
  gl.uniform1i(soften,video.aa>0);gl.uniform1i(glare,video.bloom)
  back();bind(2,video.bloom?blur.tex:scene.tex);fullscreen(compose,scene)
 }
 return {begin,finish,msaa:!!aa}
}
