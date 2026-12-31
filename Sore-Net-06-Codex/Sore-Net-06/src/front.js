// The title uses a disposable scene. Only play sessions may write a save.
const frontLayer=document.querySelector?.('#front')
const el=id=>document.getElementById(id)
let attract=null,training=null,hasSession=false,optionsFrom='',attractTime=0,menuPose=null
const atFront=()=>mode==='loading'||mode==='title'||mode==='settings'||mode==='confirm'
function refreshView(){
 if(mode==='loading')return
 if(atFront()&&optionsFrom!=='pause')panCafe(0)
 else {renderWorld(state);drawHud()}
}
function panCafe(dt){
 if(!attract)return
 const old=time
 attractTime+=dt
 time=attractTime
 const moving=studio&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches
 const arc=moving?sin(time*.092):0
 Object.assign(camera,{up:false,x:3.34+arc*.19,y:1.57,z:2.35,yaw:(W<H?-.85:-.92)+arc*.113,tilt:W<H?.29:.083})
 attract.ps.left=32-time%32
 attract.entry=Math.min(time,4)
 renderWorld(attract)
 time=old
}
function showFront(next){
 mode=next;keys.clear();look=stick=null;guide=null;last=0;buttons=[]
 frontLayer.hidden=false
 frontLayer.dataset.screen=next
 for(const section of frontLayer.querySelectorAll('section'))section.hidden=section.id!==next
 hud.inert=true
 g.clearRect(0,0,W,H)
 soundMute(true)
 if(next==='title'){
  el('continue').hidden=!hasSession
  el('balance').textContent=hasSession?'Hari '+period(state).day+'   ·   '+rp(state.cash)+'   ·   '+state.served+' transaksi':''
  el('newGame').classList.toggle('primary',!hasSession)
  el('newLabel').textContent=hasSession?'Permainan baru':'Mulai permainan baru'
  el('continue').classList.toggle('primary',hasSession)
  el('title').querySelector('.primary').focus({preventScroll:true})
 }else if(next==='confirm')el('cancelNew').focus()
 else if(next==='settings')el('preset').focus({preventScroll:true})
}
function titleMenu(){
 if(!atFront()){
  if(!training)save()
  menuPose={...camera}
 }
 if(training){
  state=training.state;time=training.time;menuPose=training.camera
  passEnd=0;changeBills=[];mixAt=speakingUntil=0;typingAt=time+1;sayAt=time+15
  training=null;el('coach').hidden=true
 }
 optionsFrom=''
 showFront('title');panCafe(0)
}
function hideFront(){
 frontLayer.hidden=true;hud.inert=false
 optionsFrom=''
 hud.focus({preventScroll:true})
 if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)screen.animate?.([{opacity:.38},{opacity:1}],{duration:280})
}
function startSession(kind){
 if(kind==='continue'&&!hasSession)return
 if(kind==='tutorial'){
  training={state,time,camera:menuPose}
  el('coach').hidden=false
 }else hasSession=true
 if(kind==='continue')startBusiness(state)
 if(kind!=='continue'){
  state=kind==='tutorial'?fresh():startBusiness(fresh());time=savedAt=passEnd=0;changeBills=[];home()
  speakingUntil=mixAt=0;typingAt=1;sayAt=15;lastGoal=''
 }else if(menuPose)Object.assign(camera,menuPose)
 else home()
 poseCache.clear()
 hideFront();soundInit();openMode('room');last=0;resetBudget();worldSize()
 approaching(state);advanceStreet(state,0)
 renderWorld(state);drawHud()
}
// Derive the next instruction from the real cart, position and route. Walking
// manually or cancelling a route must never leave a stale objective on screen.
function tutorialPrompt(){
 const prompt=(tip,label,detail,action='act')=>({tip,label,detail,action})
 if(!state.served)return prompt('Terima uang Raka dengan E atau tombol Terima.','Terima Rp10.000','Raka   /   Tagihan Rp5.000')
 if(state.spent)return prompt('Barang masuk gudang. Saat bermain, buka meja rakit dengan T atau lewat Usaha.','Selesai','Sisa kas latihan   /   '+rp(state.cash))
 const cost=total(state.cart)
 if(guide)return prompt('Kamu sedang berjalan otomatis. Tekan M atau pilih Berhenti untuk mengambil alih.','Berhenti',guide.dest?cost?'Menuju kasir toko':'Menuju rak':'Menuju Toko Rakit PC','walkto')
 if(zone()!=='toko')return prompt((cost?'Kembali ke toko untuk membayar.':'Kas naik Rp5.000.')+' Tekan M atau pilih Toko PC.','Toko PC','Kunjungi toko komputer','walkto')
 const target=storeTarget()
 if(cost)return target==='checkout'
  ?prompt('Periksa keranjang lalu bayar di kasir.','Keranjang','Total belanja   /   '+rp(cost))
  :prompt('Barang sudah di keranjang. Lanjutkan ke kasir.','Ke kasir','Total belanja   /   '+rp(cost),'walkto')
 if(target.startsWith('rack'))return prompt('Buka rak dan pilih satu komponen untuk dibeli.','Lihat '+components[+target.slice(4)],'Kas latihan   /   '+rp(state.cash))
 return prompt('Buka petunjuk toko dengan E atau tombol di bawah, lalu pilih satu rak.','Petunjuk toko','Toko Rakit PC')
}
function tutorialHUD(phone,short){
 const {tip,label,detail,action}=tutorialPrompt()
 const stage=!state.served?'01 / 03':zone()==='toko'||state.spent?'03 / 03':'02 / 03'
 if(el('tip').textContent!==tip)el('tip').textContent=tip
 if(el('stage').textContent!==stage)el('stage').textContent=stage
 bottomBar(phone,short,action,label,detail,true,null)
}
function trainingAction(id){
 if(!training)return false
 if(id==='pause'||id==='back'&&mode==='room'){titleMenu();return true}
 if(mode==='cash'||id==='back')return false
 if(mode==='map')return !/^find[0-4]$/.test(id)
 if(mode==='shelf'){
  if(id==='map')return false
  if(id.startsWith('add')&&!count(state.cart)){
   storeAction(id)
   if(count(state.cart))storeAction('find5')
   drawHud()
  }
  return true
 }
 if(mode==='cart')return id!=='payShop'
 if(id!==tutorialPrompt().action)return true
 if(!state.served){home();return false}
 if(state.spent){titleMenu();el('balance').textContent='Latihan selesai. Progres utama tetap aman.'}
 else if(guide)guide=null
 else if(zone()!=='toko')navigate(false)
 else if(id==='walkto')findInStore(5)
 else {
  const target=storeTarget()
  storeAction(count(state.cart)?'checkout':target.startsWith('rack')?target:'map')
 }
 drawHud()
 return true
}
function fillPanel(v){
 for(const name of Object.keys(presets.medium)){
  const field=el(name)
  if(field.type==='checkbox')field.checked=v[name]
  else field.value=v[name]
 }
 for(const id of ['volume','sensitivity'])el(id).value=v[id]
 updatePanel()
}
function updatePanel(){
 const name=el('preset').value,canvas=!gpu||gpu.softGPU&&name==='auto'
 el('device').textContent=(canvas?'Canvas':gpu.softGPU?'WebGL 2 · perangkat lunak':'WebGL 2')+'  /  '+
  (name==='auto'?'Otomatis memilih '+presetNames[caps.auto]:presetNames[name])
 for(const id of ['volume','sensitivity','scale'])el(id+'Value').textContent=el(id).value+'%'
 for(const id of ['shadow','texture','aa','bloom','reflections','density'])el(id).disabled=canvas
 el('limits').textContent=canvas?'Efek WebGL tidak tersedia pada Canvas.':
  caps.ultra?'MSAA mengikuti beban dan resolusi layar.':'Ultra tidak tersedia pada perangkat ini.'
}
function openSettings(){
 optionsFrom=mode
 el('preset').value=video.preset
 el('preset').querySelector('[value=ultra]').disabled=!caps.ultra
 el('shadow').querySelector('[value="4"]').disabled=!caps.ultra
 el('aa').querySelector('[value="2"]').disabled=!caps.msaa
 el('audioEnabled').checked=soundOn
 fillPanel(video)
 showFront('settings')
 el('settings').scrollTop=0
}
function closeSettings(apply){
 let persisted=true
 if(apply){
  const custom={}
  for(const name of Object.keys(presets.medium)){
   const field=el(name)
   custom[name]=field.type==='checkbox'?field.checked:+field.value
  }
  tune({preset:el('preset').value,custom,volume:+el('volume').value,sensitivity:+el('sensitivity').value})
  soundOn=el('audioEnabled').checked
  persisted=persistOptions()
  soundInit();soundMute(true);resize();probe.result=''
 }
 if(optionsFrom==='pause'){
  hideFront();mode='pause';renderWorld(state);drawHud()
 }else {
  titleMenu()
  if(!persisted)el('balance').textContent='Pengaturan berlaku untuk sesi ini.'
 }
}
function bindFront(){
 el('continue').onclick=()=>startSession('continue')
 el('newGame').onclick=()=>hasSession?showFront('confirm'):startSession('new')
 el('acceptNew').onclick=()=>startSession('new')
 el('cancelNew').onclick=titleMenu
 el('learn').onclick=()=>startSession('tutorial')
 el('leave').onclick=titleMenu
 el('options').onclick=openSettings
 el('cancelOptions').onclick=()=>closeSettings(false)
 el('applyOptions').onclick=()=>closeSettings(true)
 el('settings').oninput=updatePanel
 el('preset').onchange=()=>{
  const name=el('preset').value
  fillPanel({...normalizePrefs({preset:name},caps),volume:+el('volume').value,sensitivity:+el('sensitivity').value})
 }
}
async function bootGame(){
 mode='loading'
 const paint=()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
 const stages=[
  ['Memuat huruf',async()=>Promise.all([400,700].map(n=>document.fonts.load(n+' 16px "Sore Sans"')))],
  ['Menyiapkan renderer',initDevice],
  ['Menyiapkan karakter',async()=>{if(gpu&&!await gpu.actors.ready)console.warn('Emblem warga memakai warna dasar.')}],
  ['Membuat tekstur',()=>{resize();initArt();trafficFrame(0,2)}],
  ['Membuka warnet',()=>{
   attract=fresh();attract.elapsed=89;attract.served=6;attract.hired=[true,true]
   attract.pcs=Array.from({length:6},(_,id)=>({...machine(),id,age:5,left:32,uses:1}))
   Object.assign(attract.ps,{parts:[0,1,2,3,4],id:6,age:5,left:31})
   panCafe(0)
  }]
 ]
 bindFront()
 for(let i=0;i<stages.length;i++){
  el('loadText').textContent=stages[i][0]
  await paint()
  await stages[i][1]()
  el('meter').value=(i+1)/stages.length
  el('percent').textContent=Math.round(100*el('meter').value)+'%'
 }
 await paint()
 showFront('title')
 requestAnimationFrame(loop)
}
