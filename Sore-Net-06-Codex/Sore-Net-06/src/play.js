const saveKey='sorenet-3d-v4'
let lowSpec=false,probe={start:0,result:'',frames:0,elapsed:0}
let passEnd=0,changeBills=[],time=0,last=0,savedAt=0,stored=false,state=fresh()
try{state=restore(localStorage.getItem(saveKey),null)||restore(localStorage.getItem('sorenet-3d-v3'),null)||restore(localStorage.getItem('sorenet-3d-v2'));lowSpec=localStorage.getItem('sore-low')==='on'}catch{}
function save(){
 try{localStorage.setItem(saveKey,JSON.stringify(state));stored=true}catch{stored=false}
 savedAt=time
}
function home(){
 guide=null
 Object.assign(camera,{x:0,y:1.64,z:-1.22,yaw:0,tilt:.157})
}
const keys=new Set()
function openMode(next){
 if(mode==='ps'&&next!=='ps'&&psOrigin){Object.assign(camera,psOrigin);psOrigin=null}

 guide=null;mode=next;keys.clear();look=stick=null;money=[];until=-1;showHint=false;cust=-1
 if(mode!=='cash')save()
 soundMute(mode!=='cash'&&mode!=='room')
}
function use(){
 const t=target()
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
   const [x,z]=seats[i];Object.assign(camera,{x,z:z-2.55,yaw:0,tilt:.235})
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
 fx('click')
 if(id==='psView'&&mode==='ps'){closePS=!closePS;psCamera();renderWorld(state)}
 else if(id==='walkto'){if(guide)guide=null;else navigate(zone()==='toko'||camera.x>17.6)}
 else if(id==='home'&&zone()!=='warnet'){openMode('room');navigate(true)}
 else if(id==='audio'){toggleSound();soundMute(true)}
 else if(rigAction(id)||storeAction(id)||backupAction(id)){}
 else if(id==='quality'){probe.result='';probe.start=0;qualityCycle();resize();renderWorld(state)}
 else if(id==='probe')startProbe()
 else if(id==='abort')stopProbe()
 else if(id==='back'||id==='home'){
  openMode('room');if(id==='home')home()
 }else if(id==='pause'||id==='shop'||id==='reset')openMode(id)
 else if(id==='new'&&mode==='reset'){
  state=fresh();passEnd=0;openMode('room');home();save()
 }else if(mode==='room'&&(id==='act'||id==='desk'))use()
 else if(mode==='cash'){
  until=-1
  if(id.startsWith('bill')&&money.length<60)money.push(bills[Number(id.slice(4))])
  if(id==='undo')money.pop()
  if(id==='clear')money=[]
  if(id==='hint')showHint=!showHint
  if(id==='give'){
   const r=charge(state,cust,paidOut())
   if(r.ok){fx('cash');fx('door');changeBills=money.slice(0,4);passEnd=time+.78;openMode('room');save()}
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
 if(x< -3.24&&z>10.26||x>3.28&&z>10.64||x>3.54&&z>9.66&&z<10.64)return true
 if(x< -5.73||x>5.73||z< -1.77||z>11.56)return true
 if(x> -2.76&&x<2.35&&z>-.396&&z<1.112)return true
 if(x< -3.77&&x> -5.84&&z>-.79&&z<.55)return true
 for(const [px,pz] of seats){
  const dx=Math.abs(x-px)
  if(dx<1.175&&z>pz-.74&&z<pz+.72||dx<.48&&z>pz-1.52&&z<pz-.69)return true
 }
 if(Math.abs(Math.abs(x)-3.14)<.49&&Math.abs(z-.67)<.51)return true
 if(state.hired[0]&&Math.abs(x+1.91)<.45&&Math.abs(z+.85)<.45)return true
 return false
}
function move(dt){
 const held=k=>Number(keys.has(k))
 camera.yaw+=dt*1.76*(held('ArrowRight')-held('ArrowLeft'))
 camera.tilt=clamp(camera.tilt+dt*(held('ArrowDown')-held('ArrowUp')),-.88,1.03)
 let u=held('KeyD')-held('KeyA')+(stick?.x||0),v=held('KeyW')-held('KeyS')-(stick?.y||0)
 if(u||v||held('ArrowLeft')||held('ArrowRight'))guide=null
 if(guide){follow(dt);return}
 if(!u&&!v)return
 const f=dt*3.65/Math.max(1,Math.hypot(u,v))
 const x=camera.x+(u*cos(camera.yaw)+v*sin(camera.yaw))*f,z=camera.z+(v*cos(camera.yaw)-u*sin(camera.yaw))*f
 if(!collides(x,camera.z))camera.x=x
 if(!collides(camera.x,z))camera.z=z
}
function step(dt){
 if(document.hidden||mode!=='room'&&mode!=='cash')return
 time+=dt
 if(mode==='cash'){animate(state,dt);ambience();return}
 const before=zone()
 move(dt)
 if(before!==zone()) {fx('door');note(locationName(),1.6)}
 const entered=state.served+state.lost,wasReady=state.arrive===0
 const event=tick(state,dt)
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
 const active=mode==='room'||mode==='cash'||mode==='probe'
 if(studio&&active){
  if(!renderDue(stamp,last)){requestAnimationFrame(loop);return}
 }else if(last&&stamp-last<31){requestAnimationFrame(loop);return}
 const raw=last?(stamp-last)/1000:0,dt=Math.min(.15,raw)
 last=stamp
 if(active&&studio&&!document.hidden&&adaptResolution(raw))worldSize()
 if(mode==='probe'){
  if(!document.hidden)advanceProbe(raw)
  requestAnimationFrame(loop);return
 }
 step(dt)
 if(!document.hidden&&mode==='ps'){
  loungeTime+=dt
  if(!closePS&&Math.floor(loungeTime*12)!==Math.floor((loungeTime-dt)*12))renderWorld(state)
 }
 if(!document.hidden&&mode==='inspect'){rigTime+=dt;drawHud()}
 if(!document.hidden&&(mode==='room'||mode==='cash')){
  renderWorld(state);drawHud()
 }
 requestAnimationFrame(loop)
}
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return
 if(e.code.startsWith('Arrow'))e.preventDefault()
 if(e.repeat)return
 soundInit()
 keys.add(e.code)
 if(e.code==='Escape'){run(mode==='probe'?'abort':mode==='room'?'pause':mode==='reset'?'pause':'back');return}
 if(mode==='cash'){
  if(/^Digit[1-6]$/.test(e.code))run('bill'+(Number(e.code.at(-1))-1))
  if(e.code==='Backspace')run('undo')
  if(e.code==='Enter'||e.code==='KeyE')run('give')
 }else if(mode==='room'){
  if(e.code==='KeyE')run('act')
  if(e.code==='KeyM')run('walkto')
  if(e.code==='KeyR')run('home')
  if(e.code==='KeyI')run('inspect0')
  if(e.code==='KeyG')run('stock')
  if(e.code==='KeyB')run('shop')
  if(e.code==='KeyP')run('ps')
  if(e.code==='KeyT')run('bench')
  if(e.code==='KeyL')run('service')
 }
})
window.addEventListener('keyup',e=>keys.delete(e.code))
hud.addEventListener('pointerdown',e=>{
 e.preventDefault();soundInit()
 const x=e.clientX,y=e.clientY,id=e.pointerId
 const b=buttons.find(b=>inside(x,y,b))
 if(b){run(b.id);return}
 if(mode!=='room')return
 if(guide)guide=null
 try{hud.setPointerCapture(id)}catch{}
 if((W<660||navigator.maxTouchPoints>0)&&x<120&&y>H-185)stick={id,x:0,y:0,ox:x,oy:y}
 else look={id,x,y,total:0}
})
hud.addEventListener('pointermove',e=>{
 const x=pointX=e.clientX,y=pointY=e.clientY
 const hot=buttons.find(b=>inside(x,y,b))?.id||''
 hud.style.cursor=hot?'pointer':'grab'
 if(hot!==hover){hover=hot;if(!['probe','cash','inspect','room'].includes(mode))drawHud()}
 if(stick?.id===e.pointerId){
  const d=Math.max(36,Math.hypot(x-stick.ox,y-stick.oy));stick.x=(x-stick.ox)/d;stick.y=(y-stick.oy)/d
 }else if(look?.id===e.pointerId){
  const dx=x-look.x,dy=y-look.y
  camera.yaw+=dx*.006;camera.tilt=clamp(camera.tilt+dy*.005,-.88,1.03)
  look.x=x;look.y=y;look.total+=Math.hypot(dx,dy)
 }
})
function release(e){
 if(stick?.id===e.pointerId)stick=null
 if(look?.id===e.pointerId){
  const tap=look.total<5&&e.type==='pointerup'
  look=null
  if(tap&&mode==='room'&&target()!=='walk')run('act')
 }
}
hud.addEventListener('pointerup',release);hud.addEventListener('pointercancel',release)
window.addEventListener('resize',()=>{resize();if(mode==='ps')psCamera();renderWorld(state);drawHud()})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){if(mode==='probe')stopProbe();if(mode==='room')openMode('pause');soundMute(true);save();drawHud()}else soundMute(mode!=='room'&&mode!=='cash');last=0
})
window.addEventListener('blur',()=>{keys.clear();stick=look=null})
window.addEventListener('pagehide',save)
resize();initArt();save();renderWorld(state);drawHud();requestAnimationFrame(loop)

if(document.fonts)Promise.all([400,700].map(n=>document.fonts.load(n+' 16px "Sore Sans"'))).then(()=>{invoice='';drawHud()}).catch(()=>{})
