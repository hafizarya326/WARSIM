// Smooth ellipsoids in the existing depth buffer. Perspective ray/quadric intersection
// keeps a moving limb correctly occluded by desks, chairs, clothes and the counter.
const tones=new Map()
function ramp(c){
 let row=tones.get(c)
 if(!row){row=new Uint32Array(64);for(let i=0;i<64;i++)row[i]=rgba(c,.53+i*.0094);tones.set(c,row)}
 return row
}
function oval(x,y,z,w,h,d,color,a=0,b=0){
 if(studio)return studio.orb(x,y,z,w,h,d,color,a,b)
 const [X,Y,Z]=loc(x,y,z),r=.5*Math.max(w,h,d)
 if(Z+r<.06)return
 const m=focus/Math.max(.055,Z),rad=r*focus/Math.max(.055,Z-r)
 const mid=sw*.5+lensX+X*m,up=sh*.5+lensY-Y*m,rx=rad*(1+Math.abs(X)*m/focus),ry=rad*(1+Math.abs(Y)*m/focus)
 const l=Math.max(0,Math.ceil(mid-rx)),right=Math.min(sw-1,Math.floor(mid+rx)),top=Math.max(0,Math.ceil(up-ry)),end=Math.min(sh-1,Math.floor(up+ry))
 if(l>right||top>end)return
 const k=cos(a+camera.yaw),s=sin(a+camera.yaw),u=cos(b),v=sin(b)
 const i=2/w,j=2/h,n=2/d
 const xx=k*i,xy=s*sp*i,xz=s*cp*i
 const yx=-s*v*j,yy=(cp*u+sp*k*v)*j,yz=(cp*k*v-sp*u)*j
 const zx=-s*u*n,zy=(sp*k*u-cp*v)*n,zz=(cp*k*u+sp*v)*n
 const A=xx*X+xy*Y+xz*Z,B=yx*X+yy*Y+yz*Z,C=zx*X+zy*Y+zz*Z
 const den=A*A+B*B+C*C-1
 if(den<=0)return
 const dx=xx/focus,dy=yx/focus,dz=zx/focus,col=ramp(color)
 const Lx=(-.41*xx+.67*xy-.61*xz)/i,Ly=(-.41*yx+.67*yy-.61*yz)/j,Lz=(-.41*zx+.67*zy-.61*zz)/n
 for(let py=top;py<=end;py++){
  const nx=(l-sw*.5-lensX)/focus,ny=(sh*.5+lensY-py)/focus
  let R=xx*nx+xy*ny+xz,S=yx*nx+yy*ny+yz,T=zx*nx+zy*ny+zz,q=py*sw+l
  for(let px=l;px<=right;px++,R+=dx,S+=dy,T+=dz,q++){
   const dot=R*A+S*B+T*C,diff=dot*dot-den*(R*R+S*S+T*T)
   if(diff<0)continue
   const iz=(dot+Math.sqrt(diff))/den
   if(iz<=depth[q]||iz>18)continue
   const light=Lx*(R/iz-A)+Ly*(S/iz-B)+Lz*(T/iz-C)
   pixels[q]=col[Math.max(0,Math.min(63,32+light*31))|0];depth[q]=iz
  }
 }
}
// Lightweight legacy drawing for software Canvas only.
function legacyPerson(x,z,id,a=0,motion=0,sitting=false,staffId=-1,offer=0,gamepad=false,rider=false){
 if(!visible(x,.95,z,studio&&Math.abs(x)<6&&z<12?4.1:1.2))return
 const near=Math.hypot(x-camera.x,z-camera.z),detail=near<(lowSpec?4.9:7.6),far=near>12
 const co=cos(a),si=sin(a),f=staffId===0||staffId<0&&id%2===1,staffer=staffId>=0
 const school=!staffer&&!rider&&id%3!==0&&period(probe.start?probe.scene:state).label==='Pulang sekolah'
 const jacket=!staffer&&!rider&&!school&&id%2===0
 const skin=['#df9568','#edb98e','#ae6c47','#d99369','#cb8357'][id%5]
 const hair=['#2b2024','#422921','#201e29','#312229'][id%4],shirt=staffer?staffId===2?'#4252a1':TEAL:school?'#fff8ed':shirts[id%8]
 const pants=school?'#28578c':'#293747',sit=Number(sitting)
 const dy=(rider?.49:0)-.259*sit+Math.abs(motion)*.047+sin(time*2.23+id)*.005-(f?.046*(1-sit):0)
 const part=(u,y,v,w,h,d,c,b=0)=>oval(x+u*co-v*si,y+dy,z+u*si+v*co,w,h,d,c,a,b)
 const limb=(u,y,v,Y,V,r,c)=>part(u,(y+Y)*.5,(v+V)*.5,r,Math.hypot(y-Y,v-V)+r*.81,r,c,Math.atan2(V-v,Y-y))
 const indoors=studio&&zone(x,z)==='warnet'
 if(indoors)studio.contact(x,.015,z,.98,.81,.37,a)
 else if(near<13&&sit<.5)oval(x,.007,z,.73,.013,.443,zone(x,z)==='warnet'?'#181528':'#a38a6c',a)
 for(const n of [-1,1]){
  const stride=n*motion,lift=Math.max(0,stride)*.109
  const foot=.29*stride-.349*sit,ankle=.12+.269*sit+lift+(f?.045*(1-sit):0),knee=.494+.386*sit+.52*lift,kz=.46*foot-.125*Math.abs(motion)-.227*sit
  if(indoors){
   const u=n*.109,v=foot-.075
   studio.contact(x+u*co-v*si,.018,z+u*si+v*co,.365,.56,.71*(1.-.74*sit-4*lift),a)
  }
  limb(n*.107,.849+.054*sit,0,knee,kz,.183,pants)
  limb(n*.107,knee,kz,ankle,foot,.145,pants)
  part(n*.109,ankle-.04,foot-.072,.167,.133,.301,'#293140',.035*stride)
  if(detail)part(n*.109,ankle-.095,foot-.075,.175,.05,.31,'#e8e3d7')
  const elbow=.018-.18*stride-.138*sit
  limb(n*.24,1.322,.013,1.07,elbow,.144,jacket?'#242844':shirt)
  if(detail)part(n*.24,1.092,elbow,.156,.065,.163,staffer?SUN:school?'#bacad8':shirt)
  if(jacket&&detail)for(let j=0;j<2;j++)part(n*.24,1.12+.028*j,elbow,.151,.019,.155,j?amber:CREAM)
  if(n===-1&&offer){
   limb(-.24,1.065,elbow,1.118,-.402,.112,skin)
   part(-.24,1.114,-.431,.137,.126,.13,skin)
   const fx=x-.24*co+.506*si,fz=z-.24*si-.506*co
   box(fx,1.223+dy,fz,.374,.164,.012,'#f8e1ba',a)
   sign(fx+.008*si,1.223+dy,fz-.008*co,.37,.163,art.cash[bills.indexOf(offer)],a)
   part(-.35,1.164,-.524,.048,.102,.04,skin,.28)
   for(let i=0;i<3;i++)part(-.269+i*.033,1.14,-.506,.038,.082,.061,skin)
  }else{
   const vz=-.065-stride*.268-(gamepad?.31:.493)*sit,hy=.79+Math.abs(stride)*.09+(gamepad?.5:.384)*sit+.008*sit*sin(time*16+id+n*1.4)
   limb(n*.24,1.064,elbow,hy,vz,.105,skin)
   part(n*(.24-(gamepad?.11:.016)*sit),hy-.027,vz-.045,.107,.145-.064*sit,.109+.05*sit,skin)
  }
 }
 part(0,.878+.053*sit,0,.398,.27,.306,pants)
 part(0,1.119,0,f?.39:.435,.655,.299,shirt,-.08*sit)
 part(0,1.289,-.018*sit,.529,.258,.288,shirt)
 part(0,.953,0,.415,.233,.31,shirt)
 part(0,1.418,-.018,.173,.25,.168,skin)
 part(0,1.371,-.052,.239,.063,.167,staffer?SUN:school?'#324e79':'#e9d4be')
 if(jacket&&detail){
  for(const n of [-1,1]){
   part(n*.14,1.142,-.069,.18,.487,.184,'#222744')
   limb(n*.065,1.314,-.154,1.008,-.166,.013,amber)
   part(.135*n,1.348,-.114,.125,.154,.097,'#161930',-.25)
   part(.135*n,1.345,-.159,.095,.116,.03,'#494367')
   part(.135*n,1.346,-.174,.062,.087,.018,acid)
   part(.135*n,1.347,-.186,.048,.067,.016,'#161933')
  }
  part(0,1.398,.093,.417,.128,.121,graphite)
  part(0,1.39,-.019,.232,.059,.212,graphite)
 }
 if(detail){
  part(.126,1.218,jacket?-.163:-.128,.091,.055,.024,'#fcf4dc')
  part(.126,1.221,jacket?-.175:-.14,.063,.019,.012,staffer?RED:TEAL)
  if(school)for(const n of [-1,1])part(.062*n,1.346,-.143,.103,.075,.024,'#dfebef',-.55)
  if(school){limb(0,1.338,-.141,1.085,-.164,.051,'#203a66');if(!sit)part(0,1.101,.161,.434,.462,.181,'#3c596d')}
 }
 if(gamepad&&sit>.7){
  if(detail)controller(x+.395*si,1.271+dy,z-.395*co,id%2,.77)
  else part(0,1.274,-.407,.32,.102,.152,INK)
 }
 // A small turn at the neck moves the face and hair together.
 const lean=.04*sit,front=near<4&&!rider&&!sitting&&!staffer&&Math.abs(x)<.45
 const phase=time*1.67+id*2.79
 const nod=front?.008*sin(phase*1.72):0
 const turn=detail&&!rider?(front?.108:.05)*sin(phase)*cos(.56*phase):0
 const hc=cos(turn),hs=sin(turn)
 const head=(u,yy,v,w,h,d,c,b=0)=>oval(x+u*hc*co-v*hs*co-(u*hs+v*hc-lean)*si,yy+dy+nod,z+(u*hc-v*hs)*si+(u*hs+v*hc-lean)*co,w,h,d,c,a+turn,b)
 if(f)head(0,1.548,.063,.381,.52,.29,hair)
 head(0,1.6,-.011,.336,.408,.344,skin)
 head(0,1.522,-.047,.292,.257,.284,skin)
 head(0,1.723,.015,.365,.243,.369,hair)
 head(0,1.62,.089,.334,.327,.225,hair)
 if(!far){
  for(const n of [-1,1]){
   head(n*.162,1.555,-.017,.052,.098,.067,skin)
   head(n*.139,1.667,-.078,.08,.155,.099,hair,-.31)
   if(f)head(n*.16,1.571,-.01,.066,.32,.15,hair,-.13)
  }
  for(let j=-2;j<=2;j++)head(j*.056,1.731+.018*cos(j+id),-.127,.113,.12+.035*sin(id+j),.119,hair,.55)
 }
 if((detail||near<11)&&co*(z-camera.z)+si*(camera.x-x)>-.32){
  const blink=(time+.371*id+.3)%4.3<.108
  const speaking=front&&time%10<2.5&&mode==='room'
  const gaze=detail?.003*sin(2*phase):0
  const smile=front&&state.patience>10?.009:.002
  const raised=speaking?.005*Math.max(0,sin(phase*4)):0
  for(const n of [-1,1]){
   head(n*.068,1.596,-.169,.07,blink?.006:.033,.022,blink?hair:'#fff1e2')
   if(!blink){
    head(n*.067+gaze,1.597,-.18,.031,.033,.016,'#382725')
    head(n*.067+gaze,1.597,-.186,.017,.024,.012,'#140f17')
    head(n*.067-.005+gaze,1.605,-.193,.009,.009,.005,'#ffffff')
   }
   head(n*.062,1.636+raised,-.166,.064,.013,.016,hair)
   if(detail)head(n*.095,1.631+raised,-.151,.036,.011,.015,hair)
   
  }
  head(0,1.567,-.181,.032,.072,.035,skin,.26)
  head(0,1.548,-.192,.047,.032,.031,skin)
  const opening=speaking?.022*Math.abs(sin(13*time+id)):0
  head(0,1.489,-.186,.082,.011+opening,.012,'#793428')
  if(detail)for(const n of [-1,1])head(.038*n,1.49+smile*.5,-.181,.027,.009,.011,'#8f4431')
  if(opening>.011)head(0,1.494,-.192,.056,.007,.006,'#ffe6cb')
  head(0,1.481-opening*.4,-.18,.062,.012,.014,'#ce7159')
 }
 if((id%4===0&&!staffer)||staffId===1||rider){
  const c=rider?'#e34824':staffer?TEAL:['#262849','#76434c','#283c68'][Math.floor(id/4)%3]
  head(0,1.782,0,.398,.218,.416,c)
  head(0,1.711,-.174,.379,.044,.289,c,.1)
  if(detail&&!rider)head(0,1.705,-.179,.38,.012,.28,amber,.1)
  head(0,1.78,-.206,.089,.051,.012,SUN)
  if(detail&&!rider){
   head(0,1.887,0,.04,.022,.04,c)
   head(0,1.778,-.214,.055,.014,.007,CREAM)
   head(0,1.701,-.217,.362,.02,.218,'#162d3a',.10)
  }
  if(rider)head(0,1.657,-.122,.396,.16,.263,'#254253')
 }
}
