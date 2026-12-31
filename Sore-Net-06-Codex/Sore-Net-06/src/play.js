const saveKey='sorenet-3d-v4'
let lowSpec=false,probe={start:0,result:'',frames:0,elapsed:0}
let passEnd=0,changeBills=[],time=0,last=0,savedAt=0,stored=false,state=fresh()
try{
 const old=restore(localStorage.getItem(saveKey),null)||restore(localStorage.getItem('sorenet-3d-v3'),null)||restore(localStorage.getItem('sorenet-3d-v2'),null)
 if(old){state=old;stored=hasSession=true}
}catch{}
function save(){
 if(training||atFront())return
 try{localStorage.setItem(saveKey,JSON.stringify(state));stored=true}catch{stored=false}
 savedAt=time
}
function home(){
 if(camera.up)camera.up=false
 guide=null
 Object.assign(camera,{x:0,y:1.64,z:-1.22,yaw:0,tilt:.157})
}
const keys=new Set()
function openMode(next){
 const leavingLab=inLab();labPointers.clear()
 if(mode==='ps'&&next!=='ps'&&psOrigin){Object.assign(camera,psOrigin);psOrigin=null;watching=false;frameLens()}

 guide=null;mode=next;keys.clear();look=stick=null;money=[];until=-1;showHint=false;cust=-1
 if(mode!=='cash')save()
 soundMute(mode!=='cash'&&mode!=='room')
 if(leavingLab&&!inLab())renderWorld(state)
}
function use(){
 const t=target()
 if(t==='terminal'){openOffice(camera.z>34?7:0);return}
 if(zone()==='toko'){storeAction(t==='walk'?'map':t);return}
 if(t.startsWith('inspect')){seePC(+t.slice(7));return}
 if(t==='ps'||t==='bench'){goBench(t==='ps');return}
 if(t.startsWith('task')){
  const i=+t.slice(4)
  if(state.pcs[i].fault)openMode('service')
  else if(extendSession(state,i)){fx('cash');note('Tambahan 1 jam • '+pcno(i));save()}
  return
 }
 if(t.startsWith('clean')){
  const i=Number(t.slice(5))
  if(clean(state,i)){note(pcno(i)+' siap dipakai lagi.');save()}
  return
 }
 if(t!=='counter'){note('Dekati meja kotor atau tekan R ke kasir.');return}
 if(vacancy(state)<0&&!order(state).pair){
  const i=dirty(state)
  if(i>=0){
   if(i>=6){toDesk(i);return}
   const [x,z]=seats[i];Object.assign(camera,{x,z:z-2.34,yaw:0,tilt:.235})
   note('Bersihkan sisa makanan di '+pcno(i)+'.')
  }else if(state.pcs.some(p=>p.fault))openMode('service')
  else note('Tunggu satu sesi selesai.')
  return
 }
 if(state.auto){state.auto=false;state.autoTime=0;save();note('Kasir manual. Tugaskan Dini lewat Kelola usaha.');return}
 if(state.arrive>0)return
 home();openMode('cash');cust=order(state).id;renderWorld(state)
}
function run(id){
 if(atFront()||trainingAction(id))return
 if(id==='office'&&state.biz){openOffice();return}
 if(id==='options'){openSettings();return}
 if(id==='title'){titleMenu();return}
 fx('click')
 if(id==='psWatch'&&mode==='ps'&&state.ps.left&&!state.ps.broken){
  watching=!watching;soundMute(!watching);closePS=false;last=0;save();renderWorld(state)
 }else if(id==='psView'&&mode==='ps'){closePS=!closePS;if(!closePS)loungeView=0;psCamera();renderWorld(state)}
 else if(id.startsWith('psCam')&&mode==='ps'){loungeView=+id.at(-1);closePS=false;psCamera();renderWorld(state)}
 else if(/^bay[0-4]$/.test(id)&&mode==='room'&&zone()==='kota')walkToBay(+id[3])
 else if(id==='walkto'){if(guide)guide=null;else navigate(zone()==='toko'||camera.x>17.6)}
 else if(id==='home'&&(camera.up||zone()!=='warnet')){openMode('room');navigate(true)}
 else if(id==='audio'){toggleSound();soundMute(true)}
 else if(rigAction(id)||storeAction(id)||backupAction(id)){}
 else if(id==='quality'){probe.result='';probe.start=0;qualityCycle();resize();renderWorld(state)}
 else if(id==='probe')startProbe()
 else if(id==='abort')stopProbe()
 else if(id==='back'||id==='home'){
  openMode('room');if(id==='home')home()
 }else if(id==='pause'||id==='shop'||id==='reset')openMode(id)
 else if(id==='new'&&mode==='reset'){
  state=state.biz?startBusiness(fresh()):fresh();passEnd=0;openMode('room');home();save()
 }else if(mode==='room'&&(id==='act'||id==='desk'))use()
 else if(mode==='cash'){
  until=-1
  if(id.startsWith('bill')&&money.length<60)money.push(bills[Number(id.slice(4))])
  if(id==='undo')money.pop()
  if(id==='clear')money=[]
  if(id==='hint')showHint=!showHint
  if(id==='give'){
   const r=charge(state,cust,paidOut())
   if(r.ok){fx('cash');speakAt(0,.3,state.served%2?'Silakan, Kak.':'Terima kasih, selamat main.',true);fx('door');changeBills=money.slice(0,4);passEnd=time+.78;openMode('room');save()}
   note(r.msg)
  }
 }else if(mode==='shop'){
  if(id.startsWith('hire')){
   const i=Number(id.slice(4))
   if(hire(state,i)){openMode('room');note(staff[i].name+' mulai bekerja.');save()}
  }else if(id==='switch'&&state.hired[0]){
   state.auto=!state.auto;state.autoTime=0;openMode('room');note(state.auto?'Dini mengambil alih kasir.':'Sekarang kamu yang menjaga kasir.');save()
  }else workAction(id)
 }else workAction(id)
 drawHud()
}
function collides(x,z){return cityBlock(x,z)}
function roomBlock(x,z){
 return x< -5.62||x>5.62||z< -1.66||z>11.56||floorBlocked(state,x,z,.23,true,crewMemory.get(state)?.dini)
}
function move(dt){
 if(training&&(!state.served||state.spent))return
 const held=k=>Number(keys.has(k))
 camera.yaw+=dt*1.76*video.sensitivity/100*(held('ArrowRight')-held('ArrowLeft'))
 camera.tilt=clamp(camera.tilt+dt*video.sensitivity/100*(held('ArrowDown')-held('ArrowUp')),-.88,1.03)
 let u=held('KeyD')-held('KeyA')+(stick?.x||0),v=held('KeyW')-held('KeyS')-(stick?.y||0)
 if(u||v||held('ArrowLeft')||held('ArrowRight'))guide=null
 if(guide){follow(dt);return}
 if(!u&&!v)return
 const f=dt*3.65/Math.max(1,Math.hypot(u,v))
 const steps=Math.ceil(f/.09)||1
 const dx=(u*cos(camera.yaw)+v*sin(camera.yaw))*f/steps,dz=(v*cos(camera.yaw)-u*sin(camera.yaw))*f/steps
 for(let k=0;k<steps;k++){
  if(!collides(camera.x+dx,camera.z))camera.x+=dx
  if(!collides(camera.x,camera.z+dz))camera.z+=dz
  if(state.biz)elevation()
 }
}
function step(dt){
 if(document.hidden)return
 if(mode!=='room'&&mode!=='cash'&&mode!=='office'&&!watching){
  if(state.biz&&!['pause','reset','settings','probe'].includes(mode)){time+=dt;animate(state,dt);advanceStreet(state,dt)}
  return
 }
 time+=dt
 if(mode==='cash'){animate(state,dt);advanceStreet(state,dt);ambience();return}
 const before=zone()
 if(!watching&&mode==='room')move(dt)
 if(before!==zone()) {fx('door',camera.x>12?24:0,12);note(locationName(),1.6)}
 const entered=state.served+state.lost,wasReady=state.arrive===0
 const day=state.biz?.today.day,opened=state.biz&&isOpen(state)
 const event=tick(state,dt)
 if(state.biz&&(day!==state.biz.today.day||opened&&!isOpen(state))){
  note('Laporan tersedia di Kasir [K] • Keuangan',4);save()
 }
 if(mode==='office')refreshOffice(dt)
 advanceStreet(state,dt)
 if(watching&&(state.ps.broken||!state.ps.left)){watching=false;soundMute(true);closePS=!!state.ps.broken;renderWorld(state);drawHud()}
 if(event){
  note(event.msg);save()
  if(event.id!==undefined)fx('cash')
  if(event.msg.includes('mati')||event.msg.includes('rusak'))fx('fault')
 }
 if(state.served+state.lost>entered&&wasReady)fx('door')
 ambience()
 if(time-savedAt>=3)save()
}
function loop(stamp){
 if(atFront()){
  if(!document.hidden&&mode==='title'&&(!last||stamp-last>=(studio?49:125))){
   panCafe(last?Math.min(.25,(stamp-last)/1000):0);last=stamp
  }
  requestAnimationFrame(loop);return
 }
 const active=mode==='room'||mode==='cash'||mode==='probe'||watching
 if(active){
  if(!renderDue(stamp,last)){requestAnimationFrame(loop);return}
 }else if(last&&stamp-last<31){requestAnimationFrame(loop);return}
 const raw=last?(stamp-last)/1000:0,dt=Math.min(.15,raw)
 last=stamp
 if(active&&!document.hidden&&adaptResolution(raw))worldSize()
 if(mode==='probe'){
  if(!document.hidden)advanceProbe(raw)
  requestAnimationFrame(loop);return
 }
 step(dt)
 if(!document.hidden&&state.biz&&!['room','cash','pause','reset','settings','ps'].includes(mode)&&!inLab()&&Math.floor(time*10)!==Math.floor((time-dt)*10))renderWorld(state)
 if(!document.hidden&&mode==='ps'){
  loungeTime+=dt
  if(watching){renderWorld(state);drawHud()}
  else if(!closePS&&Math.floor(loungeTime*16)!==Math.floor((loungeTime-dt)*16))renderWorld(state)
 }
 if(!document.hidden&&inLab()){labAdvance(dt);drawHud()}
 if(!document.hidden&&(mode==='room'||mode==='cash')){
  renderWorld(state);drawHud()
 }
 requestAnimationFrame(loop)
}
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return
 if(atFront()){
  if(e.code==='Escape'){
   if(mode==='settings')closeSettings(false)
   else if(mode==='confirm')titleMenu()
  }
  return
 }
 if(frontLayer&&e.target===el('leave')&&(e.code==='Enter'||e.code==='Space'))return
 if(mode==='office'){if(!e.repeat&&(e.code==='Escape'||e.code==='KeyK'))closeOffice();return}
 if(e.code.startsWith('Arrow'))e.preventDefault()
 if(e.repeat)return
 soundInit()
 keys.add(e.code)
 if(e.code==='Escape'){run(mode==='probe'?'abort':mode==='room'?'pause':mode==='reset'?'pause':'back');return}
 if(inLab()){
  if(/^Digit[1-5]$/.test(e.code))run('component'+(Number(e.code.at(-1))-1))
  if(e.code==='KeyX')run('explode')
  if(e.code==='KeyO')run('glass')
  if(e.code==='KeyR')run('resetCam')
  if(e.code==='Equal'||e.code==='Minus')run(e.code==='Equal'?'zoomIn':'zoomOut')
  if(e.code==='ArrowLeft'||e.code==='ArrowRight')lab.yaw+=(e.code==='ArrowLeft'?-.24:.24)*video.sensitivity/100
  if(e.code==='ArrowUp'||e.code==='ArrowDown')lab.tilt=clamp(lab.tilt+(e.code==='ArrowUp'?.14:-.14),-.23,1.24)
 }else if(mode==='cash'){
  if(/^Digit[1-6]$/.test(e.code))run('bill'+(Number(e.code.at(-1))-1))
  if(e.code==='Backspace')run('undo')
  if(e.code==='Enter'||e.code==='KeyE')run('give')
 }else if(training&&mode==='map'&&/^Digit[1-5]$/.test(e.code)){
  run('find'+(Number(e.code.at(-1))-1))
 }else if(training&&mode==='shelf'&&/^Digit[1-3]$/.test(e.code)){
  run('add'+(shelfId*3+Number(e.code.at(-1))-1))
 }else if(training&&mode==='cart'&&e.code==='Enter'){
  run('payShop')
 }else if(mode==='room'){
  if(e.code==='KeyE')run('act')
  if(e.code==='KeyM')run('walkto')
  if(e.code==='KeyR')run('home')
  if(e.code==='KeyI')run('inspect0')
  if(e.code==='KeyG')run('stock')
  if(e.code==='KeyK'&&state.biz)run('office')
  if(e.code==='KeyB')run('shop')
  if(e.code==='KeyP')run('ps')
  if(e.code==='KeyT')run('bench')
  if(e.code==='KeyL')run('service')
 }
})
window.addEventListener('keyup',e=>keys.delete(e.code))
hud.addEventListener('pointerdown',e=>{
 if(atFront())return
 e.preventDefault();soundInit()
 const x=e.clientX,y=e.clientY,id=e.pointerId
 const b=buttons.find(b=>inside(x,y,b))
 if(b){run(b.id);return}
 if(inLab()){labDown(e);return}
 if(mode!=='room')return
 if(guide)guide=null
 try{hud.setPointerCapture(id)}catch{}
 if((W<660||navigator.maxTouchPoints>0)&&x<120&&y>H-185)stick={id,x:0,y:0,ox:x,oy:y}
 else look={id,x,y,total:0}
})
hud.addEventListener('pointermove',e=>{
 const x=pointX=e.clientX,y=pointY=e.clientY
 if(inLab())labDrag(e)
 const hot=buttons.find(b=>inside(x,y,b))?.id||''
 hud.style.cursor=hot?'pointer':'grab'
 if(hot!==hover){hover=hot;if(!['probe','cash','inspect','room'].includes(mode))drawHud()}
 if(stick?.id===e.pointerId){
  const d=Math.max(36,Math.hypot(x-stick.ox,y-stick.oy));stick.x=(x-stick.ox)/d;stick.y=(y-stick.oy)/d
 }else if(look?.id===e.pointerId){
  const dx=x-look.x,dy=y-look.y
  camera.yaw+=dx*.006*video.sensitivity/100;camera.tilt=clamp(camera.tilt+dy*.005*video.sensitivity/100,-.88,1.03)
  look.x=x;look.y=y;look.total+=Math.hypot(dx,dy)
 }
})
function release(e){
 if(inLab())labUp(e)
 if(stick?.id===e.pointerId)stick=null
 if(look?.id===e.pointerId){
  const tap=look.total<5&&e.type==='pointerup'
  look=null
  if(tap&&mode==='room'&&target()!=='walk')run('act')
 }
}
hud.addEventListener('wheel',e=>{
 if(!inLab())return
 e.preventDefault()
 lab.zoom=clamp(lab.zoom*Math.exp(-e.deltaY*.0015),.55,2.25)
},{passive:false})
hud.addEventListener('pointerup',release);hud.addEventListener('pointercancel',release)
window.addEventListener('resize',()=>{if(mode==='loading'&&!attract)return;resize();if(mode==='ps')psCamera();refreshView()})
document.addEventListener('visibilitychange',()=>{
 if(atFront()){last=0;return}
 if(document.hidden){if(watching){watching=false;renderWorld(state)}if(mode==='probe')stopProbe();if(mode==='room'&&!training)openMode('pause');soundMute(true);save();drawHud()}else soundMute(mode!=='room'&&mode!=='cash');last=0
})
window.addEventListener('blur',()=>{keys.clear();labPointers.clear();stick=look=null})
window.addEventListener('pagehide',save)
if(frontLayer)bootGame().catch(err=>{
 el('loadText').textContent='Gagal memuat. Buka ulang berkas.'
 el('retry').hidden=false;el('retry').onclick=()=>location.reload()
 console.warn(err)
})
else {resize();initArt();trafficFrame(0,2);approaching(state);save();renderWorld(state);drawHud();requestAnimationFrame(loop)}
