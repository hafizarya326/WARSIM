const CREAM='#fff0c5',NAVY='#133344',TEAL='#167479',SUN='#ffb136',INK='#142836',RED='#f25934',WOOD='#cf844c',BROWN='#76453a',MINT='#8ae6c5'
const art={}
function initArt(){
 art.closed=label('TUTUP',NAVY,CREAM)
 art.door=label('BUKA',RED,CREAM)
 art.inet=label('INTERNET    /    PRINT    /    GAME','#151427','#b0f7ff',850,70)
 art.ice=label('ES TEH',SUN,NAVY);art.gang=label('GANG MELATI',NAVY,CREAM,400,66)
 decorArt();cityArt();hardwareArt()
 art.clean=label('BERSIHKAN',RED,CREAM,320,100)
 art.empty=label('SIAP',TEAL,CREAM)
 neonArt()
 furnishingArt();interiorArt()
 art.vip=label('VIP   /   SORE',NAVY,SUN,480,125)
 art.owner=label('MILIK SENDIRI',NAVY,SUN,400,145)
 art.upstairs=label('ARENA    /    LT. 02',NAVY,MINT,640,90)
 art.anggrek=label('SORE.NET    /    ANGGREK',NAVY,MINT,990,160)
}
const shirts=['#f27140','#39a7ac','#5886ce','#ecb638','#4d9491','#d66670','#6091b6','#e9a142']
let staticShot=null,lastView=null,idleFrames=4,movingQuality=false
function renderWorld(s){
 if(inLab())return
 beginCrowd(s)
 const night=period(s).night
 const previous=lastView,stepView=[camera.x,camera.z,camera.yaw,camera.tilt]
 const changing=!previous||stepView.some((v,i)=>v!==previous[i])
 if(!previous)idleFrames=4
 else if(changing)idleFrames=0
 else idleFrames++
 lastView=stepView
 const useMotionResolution=(!studio||studio.softGPU)&&mode!=='ps'&&W*H>395000&&idleFrames<4
 if(useMotionResolution!==movingQuality){movingQuality=useMotionResolution;worldSize()}
 if(mode==='ps')psCamera()
 else frameLens()
 const here=zone(),out=here==='kota'
 sx=sin(camera.yaw);cx=cos(camera.yaw);sp=sin(camera.tilt);cp=cos(camera.tilt)
 const portal=x=>out&&camera.z>=12&&camera.z<23&&Math.abs(camera.x-x)<10&&visible(x,1.5,12,2.2)
 const cafe=!camera.up&&(here==='warnet'||portal(0)),store=here==='toko'||portal(24)
 // Only the open door can reveal the outside world from a closed room.
 const town=!camera.up&&mode!=='ps'&&(out||camera.z>3&&visible(here==='toko'?24:0,1.5,12,2.2))
 const key=studio?'':[sw,sh,lensX,lensY,focus,camera.x,camera.y,camera.z,camera.yaw,camera.tilt,night,town,!!camera.up,!!s.biz,!!s.biz&&owns(s,'upper'),!!s.biz&&isOpen(s)].join(',')
 if(!(town&&s.biz?.branch)&&staticShot&&staticShot.key===key){
  const t=camera
  sx=sin(t.yaw);cx=cos(t.yaw);sp=sin(t.tilt);cp=cos(t.tilt)
  pixels.set(staticShot.pixels);depth.set(staticShot.depth)
 }else{
  begin3()
 if(out||town)skyFill(night)
 if(town)cityStatic(night)
 else sign(here==='toko'?24:0,1.48,12.21,2.8,3.1,night&&!studio?art.night:art.sky)
 if(store)storeStatic(night)
 if(cafe)salon(night)
 if(!(town&&s.biz?.branch)&&!studio&&!movingQuality){
 if(!staticShot||staticShot.pixels.length!==pixels.length)staticShot={pixels:new Uint32Array(pixels.length),depth:new Float32Array(depth.length)}
 staticShot.pixels.set(pixels);staticShot.depth.set(depth);staticShot.key=key
 }
 }
 if(s.biz){
  if(cafe||town)improvements(s)
  if(owns(s,'upper'))secondFloor(s,town||camera.up)
 }
 if(town)cityMotion()
 if(store)storeMotion()
 if(cafe){
 if(mode==='ps')loungeWorld(s)
 else {
 till(s);workshopWorld(s)
 for(let i=0;i<6;i++)station(s,i)
 queueActors(s)
 if(!s.biz||isOpen(s))regulars(s)
 serveStaff(s)
 if(time<passEnd&&changeBills.length&&studio)cashierHand(1-(passEnd-time)/.78)
 else if(time<passEnd&&changeBills.length){
  const progress=1-(passEnd-time)/.78,offset=sin(progress*PI)
  const z=-.65+offset*1.24
  oval(.299,1.107,z-.36,.157,.155,.779,'#eab384')
  oval(.299,1.091,z-.67,.205,.185,.493,TEAL)
  oval(.279,1.135,z-.02,.199,.142,.228,'#f5bf8b')
  for(let j=0;j<4;j++)oval(.217+j*.039,1.165,z+.055,.044,.109,.06,'#ecad75',0,.15)
  for(let i=0;i<changeBills.length;i++){
   const u=.21-i*.062,v=1.227+.041*i
   box(u,v,z+.047+.023*i,.393,.175,.016,CREAM)
   sign(u,v,z+.036+.023*i,.39,.17,art.cash[bills.indexOf(changeBills[i])])
  }
  oval(.34,1.188,z-.017,.061,.133,.06,'#f5bf8b',0,.17)
 }
 }
 }
 renderCrowd(s)
 if(studio)studio.render(s,cafe)
 else view.putImageData(frame,0,0)
}
