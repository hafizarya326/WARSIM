// Geometry bridge. Keep the same world coordinates, animations and gameplay as the CPU renderer.
// A single buffer per mesh holds all its instances. Signs and surface textures are retained on the GPU.
function createStudio(canvas){
 if(typeof WebGL2RenderingContext==='undefined')return null
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,depth:true,stencil:false,powerPreference:'high-performance'})
 if(!gl)return null
 const vertex=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 coord;
 layout(location=1) in vec3 norm;
 layout(location=2) in vec3 pos;
 layout(location=3) in vec3 extent;
 layout(location=4) in vec4 rot;
 layout(location=5) in vec4 tint;
 layout(location=6) in vec2 extra;
 uniform vec3 eye;
 uniform vec4 orient;
 uniform vec2 lens;
 out vec3 P;out vec3 N;out vec4 paint;out vec2 uv;
 vec3 turn(vec3 p){
  p.yz=mat2(rot.z,rot.w,-rot.w,rot.z)*p.yz;
  p.xz=mat2(rot.x,rot.y,-rot.y,rot.x)*p.xz;
  return p;
 }
 void main(){
  vec3 local=coord*extent;
  if(extra.x>0.) local=coord*(extent-vec3(extra.x))+norm*extra.x;
  P=pos+turn(local);
  N=turn(extra.x>0.?norm:normalize(norm/extent));
  vec3 v=P-eye;
  float d=v.x*orient.y+v.z*orient.x;
  vec3 q=vec3(v.x*orient.x-v.z*orient.y,v.y*orient.z+d*orient.w,d*orient.z-v.y*orient.w);
  gl_Position=vec4(q.xy*lens,q.z*1.0011-.101,q.z);
  paint=tint; uv=vec2(coord.x*.5+.5,.5-coord.y*.5);
 }`
 const fragment=`#version 300 es
 precision highp float;
 in vec3 P;in vec3 N;in vec4 paint;in vec2 uv;
 uniform vec3 eye;
 uniform float night;
 uniform sampler2D image;
 uniform int style;
 out vec4 frag;
 void main(){
  if(style==2){
   vec2 r=2.*uv-1.;
   float glow=max(0.,1.-dot(r,r));
   frag=vec4(paint.rgb*pow(glow,3.)*paint.a,1.);return;
  }
  if(style==1){
   vec4 t=texture(image,uv);
   if(t.a<.35)discard;
   frag=vec4(t.rgb,1.); return;
  }
  if(paint.w>1.5){frag=vec4(paint.rgb,1.);return;}
  vec3 n=normalize(N),v=normalize(eye-P);
  vec3 base=paint.rgb;
  vec3 key=normalize(vec3(-.48,.8,-.64));
  float diffuse=max(dot(n,key),0.);
  float rim=pow(max(0.,1.-dot(n,v)),3.);
  vec3 col=base*(.67+.45*diffuse+.12*n.y);
  if(abs(P.x)<6.03&&P.z<12.01&&P.y<4.27){
   float warm=1.-smoothstep(1.0,4.0,P.z);
   float side=smoothstep(0.,5.9,abs(P.x));
   vec3 hue=mix(vec3(.31,.59,1.),vec3(.74,.28,1.),smoothstep(-3.,3.,P.x));
   float back=smoothstep(7.,11.6,P.z);
   vec3 lamp=mix(hue,vec3(1.,.64,.38),warm*.77);
   vec3 l=normalize(vec3(-.35,1.,-.7));
   col=base*(vec3(.51,.52,.61)+.54*max(0.,dot(n,l))*vec3(1.16,1.04,.91)+.08*n.y);
   col+=base*lamp*(.22+.1*side)*max(.0,n.y+.3);
   float nd=max(0.,dot(n,normalize(vec3(sign(P.x),.42,.55))));
   col+=hue*(.055*nd+.08*rim+(.18*side+.17*back)*rim);
   col+=mix(vec3(.12,.15,.24),vec3(.27,.13,.061),warm)*pow(max(0.,dot(n,normalize(l+v))),28.)*paint.w;
   col+=hue*pow(max(0.,dot(n,normalize(vec3(.6,1.,.4)+v))),22.)*.19*paint.w;
   col*=.78+.22*smoothstep(.0,.5,P.y);
   col*=1.-.12*night*(1.-warm);
  }else{
   col+=vec3(.058,.074,.114)*rim;
   col*=1.-night*.18;
   col=mix(col,vec3(.52,.66,.77),smoothstep(15.,56.,distance(P,eye))*.67);
  }
  frag=vec4(col,1.);
 }`
 function compile(type,code){
  const shader=gl.createShader(type);gl.shaderSource(shader,code);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
  return shader
 }
 const program=gl.createProgram()
 gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const loc=k=>gl.getUniformLocation(program,k)
 const eye=loc('eye'),orient=loc('orient'),lens=loc('lens'),night=loc('night'),style=loc('style')
 const groups=[],floats=16
 function mesh(verts,capacity){
  const vao=gl.createVertexArray();gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW)
  for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  gl.bufferData(gl.ARRAY_BUFFER,capacity*floats*4,gl.DYNAMIC_DRAW)
  let off=0
  ;[3,3,4,4,2].forEach((size,k)=>{
   gl.enableVertexAttribArray(k+2);gl.vertexAttribPointer(k+2,size,gl.FLOAT,false,floats*4,off*4)
   gl.vertexAttribDivisor(k+2,1);off+=size
  })
  const group={vao,buffer,n:verts.length/6,count:0,data:new Float32Array(capacity*floats)}
  groups.push(group);return group
 }
 function grid(a,xs,ys,fn){
  for(let i=0;i<xs;i++)for(let j=0;j<ys;j++){
   const u=fn(i,j),v=fn(i+1,j),w=fn(i+1,j+1),r=fn(i,j+1)
   a.push(...u,...v,...w,...u,...w,...r)
  }
 }
 function cube(round){
  const a=[],arr=round?[-1,-.56,0,0,.56,1]:[0,0]
  for(let k=0;k<3;k++)for(const side of [-1,1])grid(a,arr.length-1,arr.length-1,(u,v)=>{
   const n=[0,0,0],p=[0,0,0]
   n[k]=p[k]=side
   n[(k+1)%3]=arr[u];n[(k+2)%3]=arr[v]
   p[(k+1)%3]=u<arr.length/2?-1:1;p[(k+2)%3]=v<arr.length/2?-1:1
   const len=Math.hypot(...n)
   return [...p,...n.map(t=>t/len)]
  })
  return mesh(a,round?480:5600)
 }
 function sphere(m,n){
  const a=[]
  grid(a,m,n,(u,v)=>{
   const t=u*2*Math.PI/m,q=(v/n-.5)*Math.PI,c=Math.cos(q)
   const p=[Math.cos(t)*c,Math.sin(q),Math.sin(t)*c]
   return [...p,...p]
  })
  return mesh(a,1500)
 }
 const block=cube(false),soft=cube(true),ball=sphere(24,16),mid=sphere(14,10),tiny=sphere(8,6)
 const sheet=[]
 grid(sheet,1,1,(i,j)=>[i*2-1,j*2-1,0,0,0,-1])
 const plane=mesh(sheet,1024),halo=mesh(sheet,256)
 const tube=[]
 grid(tube,28,3,(u,v)=>{
  const t=u*Math.PI/14,x=Math.cos(t),z=Math.sin(t),y=v<2?-1:1
  return v===0||v===3?[0,y,0,0,y,0]:[x,y,z,x,0,z]
 })
 const cylinder=mesh(tube,580)
 const colors=new Map(),texCache=new WeakMap(),images=new Map()
 const anisotropic=gl.getExtension("EXT_texture_filter_anisotropic")
 const debug=gl.getExtension('WEBGL_debug_renderer_info')
 const softGPU=debug&&/swiftshader|llvmpipe/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
 function add(batch,x,y,z,w,h,d,c,a=0,b=0,shine=.45,r=0){
  const buf=batch.data,i=batch.count*floats
  if(i>=buf.length)return
  batch.count++
  let rgb=colors.get(c)
  if(!rgb){const v=parseInt(c.slice(1),16);rgb=[(v>>16)/255,(v>>8&255)/255,(v&255)/255];colors.set(c,rgb)}
  buf[i]=x;buf[i+1]=y;buf[i+2]=z;buf[i+3]=w*.5;buf[i+4]=h*.5;buf[i+5]=d*.5
  buf[i+6]=cos(a);buf[i+7]=sin(a);buf[i+8]=cos(b);buf[i+9]=sin(b)
  buf[i+10]=rgb[0];buf[i+11]=rgb[1];buf[i+12]=rgb[2];buf[i+13]=shine;buf[i+14]=r
 }
 function solid(x,y,z,w,h,d,c,a=0,b=0,r=0,gloss=.35){
  if(!visible(x,y,z,(w+h+d)*.51))return
  if(r>0&&Math.hypot(x-camera.x,z-camera.z)>7)r=0
  add(r>0?soft:block,x,y,z,w,h,d,c,a,b,gloss,Math.min(r,w*.49,h*.49,d*.49))
 }
 function orb(x,y,z,w,h,d,c,a,b){
  const radius=Math.max(w,h,d)
  if(!visible(x,y,z,radius))return
  const size=focus*radius/(Math.hypot(x-camera.x,y-camera.y,z-camera.z)+.02)
  add(size>105?ball:size>32?mid:tiny,x,y,z,w,h,d,c,a,b,.23)
 }
 function surface(x,y,z,w,h,img,a=0,b=0){
  if(!img||!visible(x,y,z,Math.hypot(w,h)*.51))return
  let list=images.get(img)
  if(!list)images.set(img,list=[])
  list.push([x,y,z,w,h,1,'#ffffff',a,b])
 }
 function upload(img){
  const key=img.key||img
  let entry=texCache.get(key)
  if(!entry){
   entry={handle:gl.createTexture(),img:null};texCache.set(key,entry)
   gl.bindTexture(gl.TEXTURE_2D,entry.handle)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  }else gl.bindTexture(gl.TEXTURE_2D,entry.handle)
  if(entry.img!==img){
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,img.w,img.h,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(img.buf.buffer))
   gl.generateMipmap(gl.TEXTURE_2D);entry.img=img
   const ext=anisotropic
   if(ext&&img.w>150&&!img.key)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,4)
  }
 }
 function draw(o){
  if(!o.count)return
  gl.bindVertexArray(o.vao);gl.bindBuffer(gl.ARRAY_BUFFER,o.buffer)
  gl.bufferSubData(gl.ARRAY_BUFFER,0,o.data,0,o.count*floats)
  gl.drawArraysInstanced(gl.TRIANGLES,0,o.n,o.count)
  o.count=0
 }
 function render(dark){
  gl.viewport(0,0,sw,sh)
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
  gl.clearColor(...(dark?[.1,.12,.27,1]:[.45,.76,.96,1]));gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT)
  gl.uniform3f(eye,camera.x,camera.y,camera.z);gl.uniform4f(orient,cx,sx,cp,sp);gl.uniform2f(lens,2*focus/sw,2*focus/sh)
  gl.uniform1f(night,dark?1:0)
  gl.uniform1i(style,0)
  for(const batch of [block,soft,cylinder,ball,mid,tiny])draw(batch)
  gl.uniform1i(style,1)
  for(const [img,planes] of images){
   upload(img)
   for(const a of planes)add(plane,...a)
   draw(plane)
  }
  images.clear()
  gl.uniform1i(style,2)
  gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
  draw(halo)
  gl.disable(gl.BLEND);gl.depthMask(true)
 }
 return {solid,orb,surface,render,softGPU,
  tube:(x,y,z,w,h,d,c,a,b,gloss)=>add(cylinder,x,y,z,w,h,d,c,a,b,gloss),
  glow:(x,y,z,w,h,c,k,a,b)=>add(halo,x,y,z,w,h,1,c,a,b,k)}
}
