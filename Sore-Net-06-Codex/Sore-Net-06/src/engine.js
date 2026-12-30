// Perspective software rasterizer. World coordinates in metres, Y up, +Z away from the till.
const fallback=document.getElementById('world'),view=fallback.getContext('2d',{alpha:false})
const gpuCanvas=document.getElementById('hd')
let gpu=null,studio=null,screen=fallback,forceHD=false
try{gpu=createStudio(gpuCanvas)}catch(e){console.warn('WebGL tidak tersedia. Menggunakan Canvas.',e)}
try{
 forceHD=localStorage.getItem('sore-gpu')==='on'
 if(localStorage.getItem('sore-quality')==='high')preferred='high'
}catch{}
function renderer(){
 studio=gpu&&(!gpu.softGPU||forceHD&&!lowSpec)?gpu:null
 screen=studio?gpuCanvas:fallback
 if(fallback!==gpuCanvas){
  fallback.style.display=studio?'none':'block'
  gpuCanvas.style.display=studio?'block':'none'
 }
 staticShot=null
}
function qualityName(){
 if(studio)return lowSpec?'Low · Hemat':preferred==='high'?'High · Tinggi':'Medium · Sedang'
 return lowSpec?'Grafis hemat':gpu?'Otomatis · Canvas':'Canvas'
}
function qualityCycle(){
 if(gpu?.softGPU){
  if(lowSpec){forceHD=true;lowSpec=false}
  else if(forceHD)forceHD=false
  else lowSpec=true
 }else if(gpu){
  if(lowSpec){lowSpec=false;preferred='medium'}
  else if(preferred==='medium')preferred='high'
  else lowSpec=true
 }else lowSpec=!lowSpec
 try{localStorage.setItem('sore-quality',lowSpec?'low':preferred);localStorage.setItem('sore-gpu',forceHD?'on':'off');localStorage.setItem('sore-low',lowSpec?'on':'off')}catch{}
}
if(gpu)gpuCanvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault();gpu=null;resize();renderWorld(state);drawHud()
})
const hud=document.getElementById('hud'),g=hud.getContext('2d')
const PI=Math.PI, sin=Math.sin, cos=Math.cos
const camera={x:0,y:1.64,z:-1.22,yaw:0,tilt:.157}
let W,H,sw,sh,focus,frame,pixels,depth,sx,cx,sp,cp
const palette=new Map()
function rgba(hex,f=1){
 const id=hex+'|'+f
 if(palette.has(id))return palette.get(id)
 const v=parseInt(hex.replace('#',''),16),r=Math.min(255,Math.round((v>>16)*f)),a=Math.min(255,Math.round(((v>>8)&255)*f)),b=Math.min(255,Math.round((v&255)*f))
 const c=(0xff000000|b<<16|a<<8|r)>>>0
 palette.set(id,c);return c
}
function resize(){
 resetBudget()
 renderer()
 W=window.innerWidth;H=window.innerHeight
 const dpr=Math.min(1.6,window.devicePixelRatio||1)
 hud.width=Math.round(W*dpr);hud.height=Math.round(H*dpr);g.setTransform(dpr,0,0,dpr,0,0)
 worldSize()
}
function worldSize(){
 if(studio){
  const dpr=Math.min(2,window.devicePixelRatio||1),budget=movingQuality&&studio.softGPU?580000:profile().pixels
  const sc=renderScale*Math.min(dpr,1920/W,(H>W?1920:1440)/H,Math.sqrt(budget/(W*H)))
  sw=screen.width=Math.round(W*sc);sh=screen.height=Math.round(H*sc)
  focus=Math.min(sh*.782,sw*.935)
  return
 }
 const budget=movingQuality?201000:850000
 const sc=(lowSpec?.68:1)*Math.min(1.35,1270/W,880/H,Math.sqrt(budget/(W*H)))
 sw=screen.width=Math.round(W*sc);sh=screen.height=Math.round(H*sc)
 focus=Math.min(sh*.782,sw*.935)
 frame=view.createImageData(sw,sh);pixels=new Uint32Array(frame.data.buffer);depth=new Float32Array(sw*sh)
}
function tex(w,h,paint){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d');paint(c,w,h)
 return {w,h,buf:new Uint32Array(c.getImageData(0,0,w,h).data.buffer)}
}
function begin3(){
 const t=camera
 sx=sin(t.yaw);cx=cos(t.yaw);sp=sin(t.tilt);cp=cos(t.tilt)
 if(studio)return
 pixels.fill(rgba('#ffc586'));depth.fill(0)
}
function loc(x,y,z){
 const a=x-camera.x,b=y-camera.y,c=z-camera.z,d=a*sx+c*cx
 return [a*cx-c*sx,b*cp+d*sp,d*cp-b*sp]
}
// Reject only objects whose entire bounding sphere misses the view.
function visible(x,y,z,r){
 const [u,v,d]=loc(x,y,z),h=sw/(focus*2),k=sh/(focus*2)
 return d+r>.12&&Math.abs(u)<d*h+r*Math.sqrt(1+h*h)&&Math.abs(v)<d*k+r*Math.sqrt(1+k*k)
}
function project(x,y,z){
 const [a,b,d]=loc(x,y,z)
 return d<.12?null:[W*(.5+a/d*focus/sw),H*(.5-b/d*focus/sh),d]
}
function triangle(A,B,C,color,img){
 const x0=A[0],x1=B[0],x2=C[0],y0=A[1],y1=B[1],y2=C[1]
 const l=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),r=Math.min(sw-1,Math.floor(Math.max(x0,x1,x2)))
 const t=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),b=Math.min(sh-1,Math.floor(Math.max(y0,y1,y2)))
 if(r<l||b<t)return
 const k=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2)
 if(Math.abs(k)<1e-6)return
 const ux=(y1-y2)/k,vx=(y2-y0)/k,uy=(x2-x1)/k,vy=(x0-x2)/k
 const zu=A[2]-C[2],zv=B[2]-C[2],z0=C[2]
 // Clip each scanline to the three half-planes before interpolating depth.
 const wx=-ux-vx,eps=.000004
 for(let j=t;j<=b;j++){
  const u0=(l-x2)*ux+(j-y2)*uy,v0=(l-x2)*vx+(j-y2)*vy,w0=1-u0-v0
  let start=0,end=r-l
  if(ux>0)start=Math.max(start,Math.ceil((-eps-u0)/ux))
  else if(ux<0)end=Math.min(end,Math.floor((-eps-u0)/ux))
  else if(u0< -eps)continue
  if(vx>0)start=Math.max(start,Math.ceil((-eps-v0)/vx))
  else if(vx<0)end=Math.min(end,Math.floor((-eps-v0)/vx))
  else if(v0< -eps)continue
  if(wx>0)start=Math.max(start,Math.ceil((-eps-w0)/wx))
  else if(wx<0)end=Math.min(end,Math.floor((-eps-w0)/wx))
  else if(w0< -eps)continue
  if(start>end)continue
  let u=u0+start*ux,v=v0+start*vx,q=j*sw+l+start
  for(let i=start;i<=end;i++,u+=ux,v+=vx,q++){
   const d=z0+u*zu+v*zv
   if(d<=depth[q])continue
   depth[q]=d
   if(!img)pixels[q]=color
   else{
    const a=((A[3]*u+B[3]*v+C[3]*(1-u-v))/d*img.w)|0
    const h=((A[4]*u+B[4]*v+C[4]*(1-u-v))/d*img.h)|0
    pixels[q]=img.buf[Math.max(0,Math.min(img.h-1,h))*img.w+Math.max(0,Math.min(img.w-1,a))]
   }
  }
 }
}
function face(a,b,c,d,color,img=null){
 const pts=[a,b,c,d],out=[]
 for(let i=0;i<4;i++){
  const p=pts[i],n=pts[(i+1)%4];p[3]=i===1||i===2?1:0;p[4]=i>1?1:0
  if(p[2]>=.055)out.push(p)
  if((p[2]>=.055)!==(n[2]>=.055)){
   const f=(.055-p[2])/(n[2]-p[2])
   const v=(i+1)%4
   out.push([p[0]+f*(n[0]-p[0]),p[1]+f*(n[1]-p[1]),.055,p[3]+f*((v===1||v===2?1:0)-p[3]),p[4]+f*((v>1?1:0)-p[4])])
  }
 }
 if(out.length<3)return
 for(let j=0;j<out.length;j++){
  const p=out[j],q=1/p[2]
  out[j]=[sw*.5+p[0]*focus*q,sh*.5-p[1]*focus*q,q,p[3]*q,p[4]*q]
 }
 for(let j=2;j<out.length;j++)triangle(out[0],out[j-1],out[j],color,img)
}
function box(x,y,z,w,h,d,c,a=0){
 if(studio)return studio.solid(x,y,z,w,h,d,c,a)
 const co=cos(a),si=sin(a),u=w*.5,v=h*.5,f=d*.5
 const p=(i,j,k)=>loc(x+i*co-k*si,y+j,z+i*si+k*co)
 const [l,t,b]=loc(x,y,z),rad=(w+h+d)*.5
 if(b+rad<.055||Math.abs(l)>(b+rad)*sw*.5/focus+rad||Math.abs(t)>(b+rad)*sh*.5/focus+rad)return
 const e=(camera.x-x)*co+(camera.z-z)*si,m=-(camera.x-x)*si+(camera.z-z)*co
 const A=p(-u,v,-f),B=p(u,v,-f),C=p(u,-v,-f),D=p(-u,-v,-f)
 const E=p(-u,v,f),F=p(u,v,f),G=p(u,-v,f),I=p(-u,-v,f)
 if(m< -f)face(A,B,C,D,rgba(c,.92))
 if(m> f)face(F,E,I,G,rgba(c,.82))
 if(e< -u)face(E,A,D,I,rgba(c,.71))
 if(e> u)face(B,F,G,C,rgba(c,.82))
 if(camera.y-y>v)face(E,F,B,A,rgba(c,1.10))
 if(camera.y-y< -v)face(D,C,G,I,rgba(c,.62))
}
function sign(x,y,z,w,h,img,a=0){
 if(studio)return studio.surface(x,y,z,w,h,img,a)
 const u=w*.5*cos(a),v=w*.5*sin(a)
 face(loc(x-u,y+h*.5,z-v),loc(x+u,y+h*.5,z+v),loc(x+u,y-h*.5,z+v),loc(x-u,y-h*.5,z-v),0,img)
}
function ground(x,z,w,d,img,y=.005){
 if(studio)return studio.surface(x,y,z,w,d,img,0,PI/2)
 face(loc(x-w/2,y,z+d/2),loc(x+w/2,y,z+d/2),loc(x+w/2,y,z-d/2),loc(x-w/2,y,z-d/2),0,img)
}
function label(t,bg,fg,w=384,h=96){
 return tex(w,h,(c,w,h)=>{
  c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg
  c.textBaseline='middle';c.font='900 '+Math.round(h*.69)+'px Arial, sans-serif'
  c.textAlign='center';c.fillText(t,w/2,h*.53,w*.93)
 })
}

function roundBox(x,y,z,w,h,d,c,r=.03,a=0,b=0,shine=.56){
 if(studio)studio.solid(x,y,z,w,h,d,c,a,b,r,shine)
 else box(x,y,z,w,h,d,c,a)
}
function neon(x,y,z,w,h,d,c,a=0){
 if(studio)studio.solid(x,y,z,w,h,d,c,a,0,0,2)
 else box(x,y,z,w,h,d,c,a)
}
function glow(x,y,z,w,h,c,k=.32,a=0,b=0){
 if(studio)studio.glow(x,y,z,w,h,c,k,a,b)
}
function tube(x,y,z,w,h,d,c,a=0,b=0,shine=.56){
 if(studio)studio.tube(x,y,z,w,h,d,c,a,b,shine)
 else box(x,y,z,w,h,d,c,a)
}
