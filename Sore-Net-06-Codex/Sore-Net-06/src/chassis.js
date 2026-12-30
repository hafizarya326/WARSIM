// Dimensions in chassis units, converted to metres once per instance. The same
// socket transforms drive the desktop model, assembly, picking and installation.
const sockets=[
 [-.222,.192,.025,.277,.263,.184],
 [.046,.192,.049,.183,.279,.146],
 [-.116,-.086,-.025,.543,.191,.176],
 [.051,-.337,.052,.185,.14,.114],
 [-.251,-.333,.012,.288,.162,.209]
]
const spread=[[-.32,.23,-.43],[.203,.254,-.35],[-.121,-.013,-.51],[.214,-.184,-.362],[-.245,-.219,-.396]]
function partPose(j,explode,motion){
 const p=sockets[j].slice()
 for(let k=0;k<3;k++)p[k]+=spread[j][k]*explode
 if(motion?.j===j)p[2]-=motion.distance
 return p
}
function chassisArt(){
 art.officeKeys=tex(336,120,c=>{
  fill(c,0,0,336,120,'#282838')
  for(let i=0;i<15;i++)for(let j=0;j<5;j++)fill(c,i*22+4,5+22*j,20,19,'#6e7282',2)
 })
 art.keyLegends=tex(720,240,c=>{
  const rows=['1234567890-=  ↵',' QWERTYUIOP  ↑ ',' ASDFGHJKL   ↓ ',' ZXCVBNM,.   ← ','fn         ←↓→ ']
  for(let j=0;j<5;j++)for(let i=0;i<15;i++){
   const ch=rows[j][i]
   if(ch&&ch!==' ')stamp(c,ch,i*48+24,j*48+23,19,'#f4faff','center')
  }
 })
 art.caseGlass=tex(384,448,(c,w,h)=>{
  fill(c,0,0,w,h,tint(c,0,0,w,h,['#75a7e139','#86d4ff11','#9ec1ff29']))
  for(const [x,d] of [[53,63],[130,5],[149,3],[322,17]])
   strokePath(c,[[x+186,0],[x-164,h]],'#d6f3ff13',d)
 })
 art.rotor=tex(256,256,c=>{
  c.translate(128,128)
  for(let j=0;j<9;j++){
   c.rotate(2*PI/9)
   c.fillStyle=tint(c,-29,7,19,114,['#191c2e','#393e5b','#8592ae'])
   c.beginPath();c.moveTo(0,19);c.bezierCurveTo(-15,35,-53,61,-56,95)
   c.bezierCurveTo(-34,112,-5,123,19,110);c.quadraticCurveTo(46,62,0,19);c.fill()
  }
 })
 art.stopRotor={...art.rotor}
 art.mainboard=tex(512,512,c=>{
  fill(c,0,0,512,512,'#17233a')
  for(let k=0;k<180;k++){
   const x=10+(k*71%480),y=10+(k*83%455),s=k%2?1:-1
   strokePath(c,[[x,y],[x,y+22],[x+s*23,y+45],[x+s*65,y+45]],k%5?'#344459':'#6e6572',1.4)
   disc(c,x,y,2.5,'#8a8576')
   if(k%9===0)fill(c,x,y,14,9,'#64687b')
  }
  stamp(c,'SORE    /    MB-07',250,455,19,'#849bb6','center')
 })
 art.caseMark=['NUSA    /    S1','ARUS    /    M2','KILAT    /    G3'].map((s,i)=>label(s,'#111625',stockColors[i],416,78))
 art.slotNames=components.map(s=>label('+ '+s,'#182137',aqua,220,52))
 art.chips=components.map((s,i)=>hardware[i].map(([n])=>label(s+'   ·   '+n,'#171c2e','#e2ecff',320,62)))
 art.gridMat=tex(768,768,(c,w,h)=>{
  fill(c,0,0,w,h,'#121a2d')
  for(let i=0;i<w;i+=24){
   const ink=i%120?'#1b2637':'#263448'
   fill(c,0,i,w,1,ink);fill(c,i,0,1,h,ink)
  }
  haze(c,360,388,330,288,'#385e994f')
 })
}
function chassis(p,x,y,z,k,view=null){
 const tier=equipment(p).tier,pro=tier===2
 const detail=!!view||!lowSpec&&Math.hypot(x-camera.x,z-camera.z)<2.15
 const rim=['#c2bbac','#737e94','#8990a9'][tier],panel=['#626166','#313745','#252338'][tier]
 const on=!p.fault&&!p.parts.includes(-1),blue=on?['#c2bfb2','#60e3fc','#96a4ff'][tier]:steel
 const violet=on?'#d897ff':steel
 const xyz=(u,v,w)=>[x+u*k,y+v*k,z+w*k]
 const B=(u,v,w,a,b,d,c,r=0)=>roundBox(...xyz(u,v,w),a*k,b*k,d*k,c,r*k,0,0,.42,finish.alloy)
 const L=(u,v,w,a,b,d,c)=>neon(...xyz(u,v,w),a*k,b*k,d*k,c)
 const T=(u,v,w,a,b,d,c,shine=.46)=>tube(...xyz(u,v,w),a*k,b*k,d*k,c,0,PI/2,shine)
 const S=(u,v,w,a,b,img,angle=0)=>sign(...xyz(u,v,w),a*k,b*k,img,angle)
 const wire=(pts,size,color)=>lead(pts.map(q=>xyz(...q)),k*size,color)
 const spinner=(u,v,w,size,color,lit)=>{
  T(u,v,w,size,.032,size,inked)
  T(u,v,w-.02,size*.948,.011,size*.948,color,lit&&on?2:.48)
  T(u,v,w-.027,size*.853,.01,size*.853,'#101427')
  if(studio){
   S(u,v,w-.033,size*.866,size*.866,on?art.rotor:art.stopRotor)
   if(lit&&on)glow(...xyz(u,v,w-.047),size*k*1.48,size*k*1.48,color,.154)
  }
  T(u,v,w-.036,size*.232,.021,size*.232,panel)
  T(u,v,w-.05,size*.123,.005,size*.123,color)
 }
 // Chassis, perforated top, mounting tray and I/O.
 B(0,0,.19,.88,.96,.04,panel,.014)
 for(const side of [-1,1]){
  B(0,side*.461,0,.884,.062,.427,panel,.016)
  B(side*.418,0,.153,.041,.898,.069,rim,.008)
  B(side*.344,-.497,0,.119,.027,.328,inked,.009)
  if(side<0||!pro)B(side*.427,0,0,.025,.886,.399,panel,.007)
  if(detail){
   for(const h of [-1,1])T(.402*side,.461*h,-.216,.019,.01,.019,steel)
   B(side*.335,0,.219,.09,.616,.021,graphite,.006)
  }
 }
 if(detail){
  S(0,.17,.214,.636,.413,art.topMesh,PI)
  for(let i=0;i<6;i++)B(-.245+.099*i,-.178,.224,.074,.045,.028,steel,.004)
  ground(x,z,.788*k,.335*k,art.topMesh,y+.494*k)
  S(-.251,.464,-.216,.264,.042,art.caseMark[tier])
  for(let i=0;i<2;i++)B(.233+.051*i,.46,-.216,.041,.016,.014,inked)
  T(.349,.46,-.218,.028,.016,.028,on?blue:peach,on?2:.4)
 }
 B(-.109,.041,.151,.576,.71,.027,'#1c2e3d')
 S(-.109,.041,.134,.574,.706,art.mainboard)
 if(tier){
  for(const sign of [-1,1])spinner(.292,.047+sign*.139,.096,.238,sign>0?blue:violet,true)
  L(.416,-.083,-.173,.009,.682,.018,blue)
 }else{
  B(.303,.008,-.016,.197,.819,.176,panel,.012)
  if(detail)for(let i=0;i<14;i++)B(.31,.284-.041*i,-.107,.143,.016,.006,inked)
 }
 const ex=view?.spread||0
 const anim=view?.motion
 const cableState=view?.bundle??Number(!!p.cabled)
 if(pro&&p.parts[0]===2){
  B(-.087,.389,.013,.626,.064,.196,inked,.012)
  for(let i=0;i<(detail?30:14);i++)B(-.38+i*(detail?.02:.041),.389,-.087,.009,.052,.009,steel)
  if(studio)for(let j=0;j<2;j++){
   const [u,v,w]=partPose(0,ex,anim)
   const points=[]
   for(let i=0;i<=12;i++){
    const t=i/12
    points.push([u+(.132-.095*j-u)*t+.041*sin(t*PI),v+(.399-v)*t-(.153-.045*j)*sin(t*PI),w*(1-t)-.056-(.106+.028*j)*sin(PI*t)])
   }
   wire(points,.03,'#151a2a')
   wire(points.map(([a,b,d])=>[a,b+.006,d-.012]),.006,j?steel:blue)
  }
 }
 if(p.parts[4]>=0&&studio){
  // A small harness between PSU, GPU and the motherboard. Tighten into the side channel.
  const [u,v,w]=partPose(4,ex,anim)
  for(let j=0;j<(detail?4:2);j++){
   const d=j*.011,h=cableState
   const path=[[u+.12,v,w],[.164,-.397+d,-.042],[.368-d,-.344,-.109],[.251-d-h*.046,-.193,-.146],
    [.20-d,.017,-.175+h*.134],[.206-d,.126,-.127+h*.145],[.157,.25,.095]]
   wire(path,.01,j===2?rim:'#0e101f')
  }
  if(cableState>.56)for(const v of [-.292,-.01,.139])B(v<-.2?.294:.184,v,-.078,.067,.021,.025,steel)
 }
 for(let j=0;j<5;j++){
  const [u,v,w,a,b,d]=partPose(j,ex,anim)
  const t=anim?.j===j&&anim.old>=0?anim.old:p.parts[j],focusSlot=j===view?.selected
  const mark=focusSlot?gold:steel
  B(sockets[j][0],sockets[j][1],.116,a,b,.026,'#0e1728')
  if(ex>.05)wire([sockets[j].slice(0,2).concat(.099),[u,v,w]],.005,focusSlot?gold:'#65739a')
  if(view&&(focusSlot||t<0)){
   for(const h of [-1,1]){
    L(u+h*a/2,v,w-.077,.006,b,.008,mark)
    L(u,v+h*b/2,w-.077,a,.006,.008,mark)
   }
   if(t<0)S(u,v,w-.069,a*.87,a*.172,art.slotNames[j])
  }
  if(t<0)continue
  const tint=stockColors[t]
  if(j===0){
   B(u,v,w+.05,.229,.221,.067,'#b48f71',.01)
   const paste=view?.paste||0
   if(paste>0)T(u,v,w+.009,.136*paste,.014,.136*paste,'#bdcdd3')
   const f=w-.101*paste
   if(t===2){
    T(u,v,f,.191,.114,.191,inked)
    T(u,v,f-.061,.183,.014,.183,blue,2)
    T(u,v,f-.07,.164,.015,.164,panel)
    T(u,v,f-.08,.107,.008,.107,inked)
    S(u,v,f-.086,.088,.03,art.padMark)
   }else{
    for(let i=0;i<(detail?13:6);i++)B(u-.105+(detail?.0175:.042)*i,v,f,.009,.201,.05,steel)
    spinner(u,v,f-.043,t?.185:.135,steel,false)
   }
  }else if(j===1){
   for(let i=0;i<4;i++){
    const q=u+(i-1.5)*.044
    B(q,v,w+.049,.038,.25,.034,inked)
    if(i>t+1)continue
    B(q,v,w-.018,.031,.229,.105,t===2?panel:'#3b7466',.005)
    if(t===2)L(q,v,w-.073,.019,.201,.008,on?[blue,violet,'#66f7d7','#ffadae'][i]:steel)
    else for(let m=0;m<4;m++)B(q,v-.076+m*.049,w-.077,.024,.032,.013,inked)
   }
  }else if(j===2){
   const width=[.303,.432,.533][t],left=u-.261
   B(left+width/2,v,w,width,.174,.129,panel,.012)
   B(left+width/2,v+.082,w-.066,width-.022,.012,.018,tint)
   for(let i=0;i<=t;i++)spinner(left+.089+i*.169,v,w-.074,.137,t===2?i===1?violet:blue:steel,t===2)
   if(t!==2)for(let i=0;i<6;i++)B(left+width-.03,v-.053+i*.019,w-.066,.04,.006,.008,steel)
   else if(detail)for(let h=0;h<5;h++)B(left+.108+.063*h,v-.091,w,.053,.011,.094,steel)
  }else if(j===3){
   B(u,v,w,.173,.134,.081,graphite,.009)
   B(u-.072,v,w-.043,.011,.105,.013,tint)
   S(u+.009,v,w-.044,.134,.034,art.chips[j][t])
  }else{
   B(u,v,w,.274,.153,.188,panel,.016)
   for(let i=0;i<8;i++)B(u-.114+i*.012,v,w-.097,.006,.103,.008,inked)
   S(u+.049,v,w-.098,.143,.037,art.chips[j][t])
   B(u+.053,v-.045,w-.098,.116,.006,.009,tint)
  }
  if(view)for(let m=0;m<p.dust[j]*.44;m++){
   const dx=(((m*13)%47)/47-.5)*a,dy=(((m*27)%53)/53-.5)*b
   B(u+dx,v+dy,w-(j===2?.136:.11),.008,.005,.005,'#bfac91')
  }
 }
 // Side door pivots around the left rail. The panoramic kit also gets a clear end panel.
 const angle=-(view?.door||0)*1.697,c=cos(angle),sn=sin(angle)
 const door=(u,v,d=0)=>[-.43+u*c-d*sn,v,-.226+u*sn+d*c]
 if(tier===0){
  roundBox(...xyz(...door(.43,0)),.856*k,.862*k,.019*k,'#bbb6aa',.006*k,angle)
  S(...door(.343,.096,-.011),.49,.432,art.topMesh,angle)
  S(...door(.32,-.271,-.012),.381,.086,art.caseMark[0],angle)
 }else if(studio){
  S(...door(.43,0),.856,.866,art.caseGlass,angle)
  if(pro)S(.428,0,-.012,.419,.863,art.caseGlass,PI/2)
 }
 for(const u of [0,.86])roundBox(...xyz(...door(u,0)),.018*k,.879*k,.024*k,rim,.004*k,angle)
 for(const side of [-1,1])roundBox(...xyz(...door(.43,side*.434)),.871*k,.014*k,.024*k,rim,.003*k,angle)
 if(view&&view.boot>0){
  L(-.387,-.459,-.224,.017,.022,.006,aqua)
  const progress=.562*view.boot
  L(-.32+progress*.5,-.459,-.224,progress,.009,.007,view.weak?peach:aqua)
 }
}

