// Geometry bridge. Keep the same world coordinates, animations and gameplay as the CPU renderer.
// A single buffer per mesh holds all its instances. Signs and surface textures are retained on the GPU.
function createStudio(canvas){
 if(typeof WebGL2RenderingContext==='undefined')return null
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:true,stencil:false,powerPreference:'high-performance'})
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
 uniform bool rigged;
 uniform mat4 joints[22];
 uniform vec3 dyes[16];
 uniform vec3 eye;
 uniform vec4 orient;
 uniform vec2 lens,center;
 flat out int matID;out vec3 shape;
 out vec3 P;out vec3 N;out vec4 paint;out vec2 uv;
 vec3 turn(vec3 p){
  p.yz=mat2(rot.z,rot.w,-rot.w,rot.z)*p.yz;
  p.xz=mat2(rot.x,rot.y,-rot.y,rot.x)*p.xz;
  return p;
 }
 void main(){
  matID=int(extra.y);shape=coord;
  paint=tint; uv=vec2(coord.x*.5+.5,.5-coord.y*.5);
  if(rigged){
   mat4 skinMatrix=joints[int(pos.x)]*extent.x+joints[int(pos.y)]*extent.y;
   P=(skinMatrix*vec4(coord,1.)).xyz;
   N=normalize(mat3(skinMatrix)*norm);
   matID=0;paint=vec4(dyes[int(rot.x)]*rot.y,.19);uv=rot.zw;
  }else{
  vec3 local=coord*extent;
  if(extra.x>0.) local=coord*(extent-vec3(extra.x))+norm*extra.x;
  P=pos+turn(local);
  N=turn(extra.x>0.?norm:normalize(norm/extent));
  }
  vec3 v=P-eye;
  float d=v.x*orient.y+v.z*orient.x;
  vec3 q=vec3(v.x*orient.x-v.z*orient.y,v.y*orient.z+d*orient.w,d*orient.z-v.y*orient.w);
  gl_Position=vec4(q.xy*lens+q.z*center,q.z*1.0011-.101,q.z);
 }`
 const fragment=`#version 300 es
 precision highp float;
 in vec3 P;in vec3 N;in vec4 paint;in vec2 uv;
 uniform vec3 eye;
 uniform vec2 shift;
 uniform float night,gold,texel,rotation,rain;
 uniform int taps;
 uniform bool reflections;
 uniform vec4 monitors[6];
 uniform vec3 lounge;
 uniform sampler2D image;
 uniform highp sampler2DShadow sunMap;
 uniform int style;
 out vec4 frag;
 ${materialShader}

 // Read the highest caster along the ray in a 16 m square around the cafe.
 float shade(vec3 p){
  if(taps==0)return 1.;
  vec2 st=(p.xz+shift*p.y-vec2(0.,5.))/16.+.5;
  float ref=1.-(p.y+.025+texel*7.)*.2;
  if(taps==1)return texture(sunMap,vec3(st,ref));
  vec2 d=vec2(texel*1.15,texel*.55);
  float sum=texture(sunMap,vec3(st+d,ref))+texture(sunMap,vec3(st-d,ref))
           +texture(sunMap,vec3(st+vec2(-d.y,d.x),ref))+texture(sunMap,vec3(st+vec2(d.y,-d.x),ref));
  if(taps==4)return sum*.25;
  d*=1.8;
  sum+=texture(sunMap,vec3(st,ref))+texture(sunMap,vec3(st+d.yx,ref))+texture(sunMap,vec3(st-d.yx,ref))
       +texture(sunMap,vec3(st+vec2(-d.x,d.y),ref))+texture(sunMap,vec3(st+vec2(d.x,-d.y),ref));
  return sum/9.;
 }
 // Project the west windows, mullions and top slats onto the actual receiving surface.
 float windowSun(){
  float rise=(P.x+5.88)/shift.x;
  float height=P.y+rise;
  float z=P.z-shift.y*rise;
  float pane=abs(mod(z-2.60+1.53,3.06)-1.53);
  float mask=smoothstep(1.48,1.62,height)*(1.-smoothstep(3.43,3.57,height));
  mask*=smoothstep(1.07,1.23,z)*(1.-smoothstep(10.08,10.27,z));
  mask*=smoothstep(.008,.098,pane)*(1.-smoothstep(1.395,1.53,pane));
  mask*=1.-.68*smoothstep(3.10,3.19,height)*smoothstep(.4,.98,cos((height-3.455)*69.81));
  return mask*(1.-night);
 }
 vec3 pointLight(vec3 delta,vec3 n,vec3 color,float falloff){
  float r=dot(delta,delta);
  return color*(.16+.84*max(dot(n,delta)*inversesqrt(r+.02),0.))/(1.+falloff*r);
 }
 vec3 grade(vec3 rgb){
  // Filmic shoulder in approximate linear light. A little blue in the toe, warmer whites.
  vec3 v=max(rgb,vec3(0.));
  float y=dot(v,vec3(.23,.68,.09));
  v=mix(vec3(y),v,.91);
  vec3 x=v*v*.77;
  vec3 film=sqrt((x*(2.51*x+.06))/(x*(2.43*x+.59)+.14));
  return mix(min(v,vec3(1.)),film,.70)*vec3(1.018,1.,.993)+vec3(.008,.014,.029)*max(0.,1.-2.*y);
 }
 void main(){
  if(style==2||style==6){
   vec2 r=2.*uv-1.;
   float radial=max(0.,1.-dot(r,r));
   if(style==6){frag=vec4(vec3(0.),paint.a*radial*radial);return;}
   frag=vec4(paint.rgb*radial*radial*radial*paint.a*.74,0.);return;
  }
  vec3 base=paint.rgb;
  if(style==10){
   if(uv.x>0.){
    if(length(uv-.5)>.48)discard;
    base=texture(image,uv).rgb;
   }
  }else if(style!=0){
   if(style==12){
    vec3 ray=normalize(P-eye);
    vec2 d=ray.xz/(.29+ray.y)*.116+vec2(rotation*.00016,.12);
    float billow=textureLod(image,fract(d),1.).r*.52+textureLod(image,fract(d*2.4),.5).r*.29+textureLod(image,fract(d*6.7),.3).r*.19;
    float cloud=smoothstep(.42,.69,billow);
    float altitude=smoothstep(.06,.85,ray.y);
    vec3 horizon=mix(vec3(.94,.89,.78),vec3(1.26,.59,.31),gold);
    vec3 sky=mix(horizon,mix(vec3(.18,.55,.88),vec3(.24,.35,.65),gold),sqrt(altitude));
    sky=mix(sky,mix(vec3(.99),vec3(1.16,.79,.64),gold),cloud*.82);
    float disk=clamp(dot(ray,normalize(vec3(-.57,.76-.5*gold,.88))),0.,1.);
    sky+=vec3(1.,.77,.44)*(pow(disk,44.)*.54+smoothstep(.998,.999,disk));
    sky=mix(sky,vec3(.39,.51,.62)+cloud*.16,rain*.88);
    sky=mix(sky,vec3(.054,.082,.19)+(.096*cloud+.16*(1.-altitude)),night);
    frag=vec4(grade(sky),0.);return;
   }
   vec2 st=uv;
   if(style==11){
    vec2 p=uv-.5;
    float angle=rotation+2.2*paint.a;
    st=.5+mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p;
   }
   vec4 t=texture(image,st);
   if(style!=9&&t.a<.35)discard;
   base=t.rgb;
   if(style==9){frag=vec4(t.rgb,t.a);return;}
   if(style==4){
    // Regrade one continuous skyline so buildings do not pop at 19:00.
    float sky=smoothstep(.27,.62,t.r);
    vec3 noon=t.rgb*vec3(.88,1.04,1.04)+vec3(.02,.16,.23)*sky;
    noon=mix(noon,vec3(.36,.68,.93)+.34*t.g,sky*(1.-smoothstep(.1,.58,uv.y)));
    vec3 sunset=t.rgb*vec3(1.32,1.05,.93)+sky*vec3(.12,.045,.016);
    float lights=smoothstep(.49,.76,max(t.g,t.b))*smoothstep(.43,.64,uv.y);
    vec3 late=t.rgb*vec3(.22,.31,.56)+vec3(.01,.015,.07)+lights*t.rgb*1.32;
    vec3 skyColor=mix(mix(noon,sunset,gold),late,night);
    frag=vec4(grade(skyColor*1.14),sky*.48*(1.-night));return;
   }
   if(style==1||style==7){
    float m=style==7?smoothstep(.53,.92,max(t.r,max(t.g,t.b))):0.;
    frag=vec4(base,m);return;
   }
  }else if(paint.w>1.5){frag=vec4(paint.rgb,1.);return;}
  vec3 n=normalize(N),v=normalize(eye-P);
  if(style==5)n=-n;
  vec3 l=normalize(vec3(-shift.x,1.,-shift.y));
  float rim=pow(1.-clamp(dot(n,v),0.,1.),3.);
  vec3 sun=mix(vec3(1.,.88,.68),vec3(1.22,.54,.22),gold);
  if(abs(P.x)>6.03||P.z>12.01||P.z< -2.04||P.y>4.27){
   vec3 ext=base*(.69+.12*n.y+.51*max(0.,dot(n,l))*sun)+vec3(.06,.08,.11)*rim;
   ext*=mix(vec3(1.),vec3(.48,.56,.81),night);
   ext*=mix(vec3(1.),vec3(.74,.82,.94),rain*.53);
   if(style==13&&reflections){
    float wave=.015*sin(P.x*27.+P.z*6.)+.31*(base.r-.28);
    float puddle=smoothstep(-.34,.29,sin(P.x*1.73+P.z*.45)*.31+sin(P.z*5.)*.13+wave);
    float lane=abs(fract((P.x+wave*14.)/6.)-.5)*2.;
    vec3 reflected=mix(vec3(.66,.79,.91),vec3(1.,.55,.31),gold);
    reflected=mix(reflected,vec3(.14,.22,.39)+vec3(.89,.51,.19)*pow(lane,6.),night);
    ext=mix(ext,reflected,rain*(.17+puddle*.72)*(.31+.62*rim));
   }
   if(style==14)ext*=.85+.22*smoothstep(2.,5.,P.y);
   if(P.z>33.2&&P.y<3.33){
    vec2 room=vec2(mod(P.x,8.)-4.,P.z-35.87);
    ext+=vec3(1.,.75,.42)*(.14+.26*night)*exp(-dot(room,room)*.097);
   }
   frag=vec4(grade(mix(ext,vec3(.52,.66,.77)*(1.-night*.55),smoothstep(15.,56.,distance(P,eye))*.67)),0.);return;
  }
  vec4 props=vec4(0.);
  if(matID>0)props=microSurface(n,P,distance(eye,P));
  float front=1.-smoothstep(1.3,4.1,P.z);
  float side=abs(P.x);
  vec3 strip=mix(vec3(.14,.67,1.),vec3(.83,.31,1.),smoothstep(-2.5,2.5,P.x));
  vec3 warm=vec3(1.,.61,.30);
  vec3 ambient=mix(vec3(.32,.31,.38),vec3(.64,.70,.88),n.y*.5+.5);
  ambient*=mix(vec3(1.),vec3(.74,.79,.91),night);
  float direct=windowSun();
  float reach=1.-smoothstep(0.,6.,P.x+5.88);
  float sunFacing=max(0.,dot(n,l));
  float lit=shade(P+n*(.012+texel*6.));
  vec3 bounce=sun*(.035+.24*reach)*(1.-night);
  // Nearest ceiling crossbar, window trim and hanging bulbs.
  float row=clamp((P.z-1.)/1.906,0.,5.);
  float band=.93+.07*cos(row*6.283185);
  vec3 bar=vec3(2.45,3.94,1.+1.906*row);
  vec3 cool=mix(vec3(.82,.84,1.),strip,.36)*band;
  vec3 lamps=pointLight(bar-P,n,cool,.21)+pointLight(bar*vec3(-1.,1.,1.)-P,n,cool,.21);
  vec3 bulb=vec3(1.92,2.78,1.37);
  lamps+=pointLight(bulb-P,n,warm,.57)+pointLight(vec3(-1.92,2.78,1.37)-P,n,warm,.57);
  lamps+=pointLight(vec3(sign(P.x)*2.71,2.5,2.225)-P,n,warm*.76,.8)*smoothstep(0.,1.8,side);
  lamps+=pointLight(vec3(sign(P.x)*5.74,1.41,P.z)-P,n,strip*.72,1.45)*smoothstep(1.,3.,side);
  vec3 spill=vec3(0.);
  if(P.z<3.7){
   spill+=pointLight(vec3(1.12,1.49,.29)-P,n,vec3(.17,.54,.89),2.7);
   spill+=pointLight(vec3(-.22,2.1,-.65)-P,n,vec3(.63,.47,.36),.28);
   spill*=1.-smoothstep(1.95,3.7,P.z);
  }
  if(P.z>2.25&&P.y<2.8){
   bool back=P.z>6.42;
   int id=back?(P.x<0.?4:5):(P.x< -3.38?0:P.x<0.?1:P.x<3.38?2:3);
   vec4 pc=monitors[id];
   vec3 delta=vec3(pc.x-.105,1.224,pc.y-.04)-P;
   vec3 led=pc.x<0.?vec3(.23,.56,1.):vec3(.62,.43,1.);
   vec3 screen=pc.w<.5?led:pc.w<1.5?vec3(.95,.5,.32):pc.w<2.5?vec3(.19,.68,.92):
    pc.w<3.5?vec3(.27,.38,.63):vec3(.27,.92,.67);
   vec3 rgb=pointLight(delta,n,screen*pc.z,2.6);
   rgb+=pointLight(delta+vec3(.16,-.66,-.48),n,led*(.65+.32*pc.z),3.8);
   float edge=smoothstep(0.,.46,abs(P.z-6.42))*smoothstep(0.,.76,side);
   if(!back)edge*=smoothstep(0.,.32,abs(side-3.38));
   spill+=(rgb*edge+pointLight(vec3(4.56,1.9,11.33)-P,n,lounge,1.22))*
     smoothstep(2.25,3.6,P.z)*(1.-smoothstep(2.15,2.8,P.y));
  }
  // Ambient occlusion from room boundaries and the floor. Local contacts use a separate pass.
  float ao=(.70+.30*smoothstep(0.,.42,P.y))*(.68+.32*smoothstep(0.,.74,min(6.-side,12.-P.z)));
  if(style==3)ao*=.83+.17*smoothstep(0.,.85,side);
  vec3 light=(ambient+bounce+lamps*.83+spill)*ao*(.72+.28*lit);
  light+=vec3(.24,.20,.17)*max(0.,-n.z)*(.5+night*.42);
  light+=sun*(.38*sunFacing*(1.-night)*(.35+.65*lit)+direct*lit*(.19+1.58*sunFacing));
  vec3 c=base*light;
  float gloss=matID>0?.11:style==3?.54:paint.w;
  c+=strip*(.068+.10*night)*rim+spill*(.13+.16*rim);
  c+=sun*rim*(.13+.14*gold)*direct*lit;
  c+=mix(strip,warm,front)*(.035+.14*rim)*max(0.,dot(n,normalize(vec3(.45*clamp(P.x,-1.,1.),.3,.6))));
  c+=sun*gloss*(.08+.74*direct)*lit*pow(max(0.,dot(n,normalize(l+v))),20.);
  bar.x*=sign(P.x);
  c+=gloss*(lamps+.5*spill)*.38*pow(max(0.,dot(n,normalize(normalize(bar-P)+v))),24.)*smoothstep(0.,1.,side);
  if(style==3){
   c+=sun*direct*lit*(.13+.16*gold);
   c+=strip*(.03+.12*night)*smoothstep(3.6,5.9,side);
   // Broad grazing reflections of side strips on the satin tile.
   if(P.y<.02&&reflections){
    vec2 reflected=P.xz-v.xz*(1.425/max(.08,v.y));
    float dist=abs(abs(reflected.x)-5.74);
    float band=1./(1.+dist*dist*2.7);
    vec3 reflectedColor=mix(vec3(.10,.65,1.),vec3(.74,.23,1.),step(0.,reflected.x));
    c+=reflectedColor*band*ao*(.065+.14*night)*(1.-smoothstep(8.,9.8,abs(reflected.y-5.6)));
   }
  }
  if(matID>0)c=finishSurface(c,base,n,v,props,normalize(bar-P),lamps+spill,sun*lit*(.16+direct),strip);
  float fog=smoothstep(2.,13.,distance(eye,P));
  c=mix(c,mix(vec3(.38,.36,.56),vec3(.68,.34,.31),gold),fog*(.115-.035*night));
  frag=vec4(grade(c*.99),0.);
 }`
 function compile(type,code){
  const shader=gl.createShader(type);gl.shaderSource(shader,code);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
  return shader
 }
 function link(v,f){
  const p=gl.createProgram()
  gl.attachShader(p,compile(gl.VERTEX_SHADER,v));gl.attachShader(p,compile(gl.FRAGMENT_SHADER,f));gl.linkProgram(p)
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
  return p
 }
 const program=link(vertex,fragment),passes=lightPasses(gl,link)
 gl.useProgram(program)
 const loc=k=>gl.getUniformLocation(program,k)
 const eye=loc('eye'),orient=loc('orient'),lens=loc('lens'),night=loc('night'),style=loc('style')
 const goldLight=loc('gold'),shift=loc('shift'),texel=loc('texel'),taps=loc('taps')
 const monitors=loc('monitors[0]'),lounge=loc('lounge'),deskLights=new Float32Array(24)
 gl.uniform1i(loc('sunMap'),1)
 const reflections=loc('reflections'),rainAmount=loc('rain'),detailRange=loc('detailRange'),center=loc('center'),rotation=loc('rotation')
 const actors=actorGPU(gl,loc)
 bindMaterials(gl,program)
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
  return mesh(a,round?1152:6400)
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
 const plane=mesh(sheet,1024),halo=mesh(sheet,256),contacts=mesh(sheet,512)
 // Lightweight silhouettes retain motion and scale, even when a caster is just out of view.
 const shadowBox=cube(false),shadowOrb=sphere(8,6)
 const tube=[]
 grid(tube,28,3,(u,v)=>{
  const t=u*Math.PI/14,x=Math.cos(t),z=Math.sin(t),y=v<2?-1:1
  return v===0||v===3?[0,y,0,0,y,0]:[x,y,z,x,0,z]
 })
 const cylinder=mesh(tube,1152)
 const colors=new Map(),texCache=new WeakMap(),images=new Map()
 const anisotropic=gl.getExtension("EXT_texture_filter_anisotropic")
 const debug=gl.getExtension('WEBGL_debug_renderer_info')
 const softGPU=debug&&/swiftshader|llvmpipe/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
 function add(batch,x,y,z,w,h,d,c,a=0,b=0,shine=.45,r=0,mat=0){
  const buf=batch.data,i=batch.count*floats
  if(i>=buf.length)return
  batch.count++
  let rgb=colors.get(c)
  if(!rgb){const v=parseInt(c.slice(1),16);rgb=[(v>>16)/255,(v>>8&255)/255,(v&255)/255];colors.set(c,rgb)}
  buf[i]=x;buf[i+1]=y;buf[i+2]=z;buf[i+3]=w*.5;buf[i+4]=h*.5;buf[i+5]=d*.5
  buf[i+6]=cos(a);buf[i+7]=sin(a);buf[i+8]=cos(b);buf[i+9]=sin(b)
  buf[i+10]=rgb[0];buf[i+11]=rgb[1];buf[i+12]=rgb[2];buf[i+13]=shine;buf[i+14]=r;buf[i+15]=mat
 }
 function solid(x,y,z,w,h,d,c,a=0,b=0,r=0,gloss=.35,mat=0){
  if(Math.abs(x)<5.81&&z<11.76&&z>-.95&&y<2.4&&h>.032&&Math.max(w,d)>.08&&gloss<1.5)
   add(shadowBox,x,y,z,w,h,d,c,a,b)
  if(!visible(x,y,z,(w+h+d)*.51))return
  const dist2=(x-camera.x)**2+(z-camera.z)**2
  if(r>0&&dist2>(lowSpec?16:49))r=0
  if(w+d<4&&dist2>(lowSpec?13:81))mat=0
  add(r>0?soft:block,x,y,z,w,h,d,c,a,b,gloss,Math.min(r,w*.49,h*.49,d*.49),mat)
 }
 function orb(x,y,z,w,h,d,c,a,b){
  const radius=Math.max(w,h,d)
  if(radius>.115&&y<2.4&&Math.abs(x)<5.85&&z<11.78&&z> -1.9)
   add(shadowOrb,x,y,z,w,h,d,c,a,b)
  if(!visible(x,y,z,radius))return
  const size=focus*radius/(Math.hypot(x-camera.x,y-camera.y,z-camera.z)+.02)
  add(size>105?ball:size>32?mid:tiny,x,y,z,w,h,d,c,a,b,.23)
 }
 function surface(x,y,z,w,h,img,a=0,b=0){
  if(!img||!visible(x,y,z,Math.hypot(w,h)*.51))return
  let list=images.get(img)
  if(!list)images.set(img,list=[])
  list.push([x,y,z,w,h,1,'#ffffff',a,b,.45,0,img.finish||0])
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
   if(img===art.noiseSky){
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT)
   }
  }else gl.bindTexture(gl.TEXTURE_2D,entry.handle)
  // Drop the highest mip for large colour surfaces on the economy setting.
  const base=video.texture===0&&!img.key&&img.w>512&&img.h>256?1:0
  if(entry.img!==img){
   if(entry.base)gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_BASE_LEVEL,0)
   entry.base=0
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,img.w,img.h,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(img.buf.buffer))
   gl.generateMipmap(gl.TEXTURE_2D);entry.img=img
  }
  if(entry.base!==base){
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_BASE_LEVEL,base)
   entry.base=base
  }
  if(anisotropic&&entry.level!==video.texture&&!img.key&&img.w>150){
   gl.texParameterf(gl.TEXTURE_2D,anisotropic.TEXTURE_MAX_ANISOTROPY_EXT,1<<video.texture)
   entry.level=video.texture
  }
 }
 function draw(o){
  if(!o.count)return
  gl.bindVertexArray(o.vao);gl.bindBuffer(gl.ARRAY_BUFFER,o.buffer)
  gl.bufferSubData(gl.ARRAY_BUFFER,0,o.data,0,o.count*floats)
  gl.drawArraysInstanced(gl.TRIANGLES,0,o.n,o.count)
  o.count=0
 }
 function material(img){
  if(img===art.noiseSky)return 12
  if(img===art.asphalt)return 13
  if(img===art.leaves||img===art.walk||img===art.pave||img===art.shrub)return 14
  if(img===art.rotor)return 11
  if(img.emits)return 7
  if(img===art.acoustic||img.finish===finish.glass||img===art.topMesh||img===art.wallFelt||img===art.padBack)return 8
  if(img===art.floor||img===art.counterWood||img===art.wood||img===art.deskMat||img===art.psRug||img===art.deck||img===art.mat)return 3
  if(img===art.sky||img===art.sky2||img===art.horizon)return 4
  if(img===art.ceiling)return 5
  if(img===art.logo||img===art.ps||img===art.keys||img===art.arcade||img===art.cover||art.rounds.includes(img))return 7
  if(img===art.slats||img===art.psWall)return 8
  return 1
 }
 function render(s,cafe){
  const light=daylight(s.elapsed,!!s.biz),post=video.bloom||video.aa>0
  const q=[profiles.potato,profiles.low,profiles.medium,profiles.high,profiles.ultra][video.shadow]
  const res=renderScale<.8?Math.min(q.shadow,512):q.shadow
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
  passes.begin(light,res,()=>{
   if(cafe&&video.shadow){draw(shadowBox);draw(shadowOrb)}
   else shadowBox.count=shadowOrb.count=0
  },post,video.aa===2&&renderScale>.85&&sw*sh<=2200000)
  gl.useProgram(program)
  const {dark,gold,shiftX,shiftZ}=light
  gl.clearColor(.45-.36*dark+.25*gold,.76-.64*dark-.21*gold,.96-.69*dark-.42*gold,0.)
  if(mode==='inspect'||mode==='bench')gl.clearColor(.045,.062,.118,0.)
  gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT)
  gl.uniform2f(center,2*lensX/sw,-2*lensY/sh)
  gl.uniform1f(rotation,((mode==='inspect'||mode==='bench')?rigTime:time)*8)
  gl.uniform3f(eye,camera.x,camera.y,camera.z);gl.uniform4f(orient,cx,sx,cp,sp);gl.uniform2f(lens,2*focus/sw,2*focus/sh)
  gl.uniform1i(reflections,video.reflections)
  gl.uniform1f(detailRange,[3.5,6,10][video.texture])
  gl.uniform1f(rainAmount,wetness(time))
  gl.uniform1f(night,dark);gl.uniform1f(goldLight,gold);gl.uniform2f(shift,shiftX,shiftZ)
  gl.uniform1f(texel,1/res);gl.uniform1i(taps,renderScale<.8?Math.min(4,q.taps):q.taps)
  for(let i=0;i<6;i++){
   const pc=s.pcs[i],j=4*i
   deskLights[j]=seats[i][0];deskLights[j+1]=seats[i][1]
   deskLights[j+2]=!pc||pc.off||mode==='ps'||pc.fault||equipment(pc).missing?0:
    (.89+.095*sin(time*2.4+i)+.06*cos(time*5+i))*(pc.left?1.16:.8)
   deskLights[j+3]=pc?.left ? 1+pc.id%4 : 0
  }
  gl.uniform4fv(monitors,deskLights)
  const tv=mode==='ps'||s.ps.parts.includes(1)
  const pulse=tv ? .76+.08*sin(3.1*(mode==='ps'?loungeTime:time)):0
  gl.uniform3f(lounge,.42,pulse,.68+.55*pulse)
  gl.uniform1i(style,0)
  for(const batch of [block,soft,cylinder,ball,mid,tiny])draw(batch)
  gl.uniform1i(style,10);actors.draw()
  for(const [img,planes] of images){
   if(img===art.glazing||img===art.caseGlass)continue
   gl.uniform1i(style,material(img))
   upload(img)
   for(const a of planes)add(plane,...a)
   draw(plane)
  }
  gl.depthMask(false);gl.enable(gl.BLEND)
  for(const img of [art.glazing,art.caseGlass]){
   const panes=images.get(img)
   if(!panes)continue
   gl.uniform1i(style,9);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE)
   upload(img)
   for(const a of panes)add(plane,...a)
   draw(plane)
  }
  images.clear()
  gl.uniform1i(style,6);gl.blendFunc(gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);draw(contacts)
  gl.uniform1i(style,2);gl.blendFunc(gl.ONE,gl.ONE);draw(halo)
  gl.disable(gl.BLEND);gl.depthMask(true)
  if(post)passes.finish()
 }
 return {solid,orb,surface,render,softGPU,actors,msaa:passes.msaa,
  caster:(x,y,z,w,h,d,a)=>add(shadowOrb,x,y,z,w,h,d,'#000000',a,0),
  contact:(x,y,z,w,d,k,a=0)=>add(contacts,x,y,z,w,d,1,'#000000',a,PI/2,k),
  tube:(x,y,z,w,h,d,c,a,b,gloss)=>{if(visible(x,y,z,Math.hypot(w,h,d)*.51))add(cylinder,x,y,z,w,h,d,c,a,b,gloss)},
  glow:(x,y,z,w,h,c,k,a,b)=>add(halo,x,y,z,w,h,1,c,a,b,k)}
}
