function nextTarget(){
 const choices=state.pcs.map((p,i)=>p.id===-1?i:null).filter(v=>v!==null)
 if(state.pcs.length<capacityOf(state))choices.unshift(-1)
 return choices
}
function goBench(ps=false){
 if(camera.up||zone()!=='warnet'){
  openMode('room')
  navigate(true,ps?[4.5,9,0,'ps']:[-4.5,9,0,'bench']);return
 }
 const list=nextTarget(),a=state.assembly
 if(!ps&&!list.includes(a.at))a.at=list[0]??-1
 const [x,z]=ps?spot.ps:spot.bench
 Object.assign(camera,{x:ps?x-.59:x,z:z-.26,yaw:(ps?.405:0)+(W>860?.324:0),tilt:ps?.013:.085})
 openMode(ps?'ps':'bench')
 if(!ps)enterLab()
 if(ps){
  psOrigin={...camera};psOrigin.yaw=.405
  watching=false;loungeView=0;closePS=!!state.ps.broken;loungeTime=0;psCamera()
 }
 renderWorld(state)
}
function operations(){
 const goals=mode==='goals',wide=W>=590&&W>H*1.08
 const w=wide?806:413,n=wide?Math.ceil(state.pcs.length/2):state.pcs.length,h=goals?(wide?383:579):(wide?166+n*75:176+n*68)
 const end=panel(w,h)
 glyph(goals?'cup':'tool',30,30,23,gold)
 text(goals?'Target usaha':'Layanan PC',53,31,22,milk)
 button('back','×',w-55,10,40,39,coal,milk)
 if(goals){
  text('Pelanggan pergi  '+state.lost+'    ·    Reputasi  '+state.rep,18,66,15,aqua)
  milestones(state).forEach(([name,n,t,award],i)=>{
   const x=wide&&i>=4?412:17,y=89+(wide?66*(i%4):59*i),done=state.bonus&(1<<i)
   text(name,x,y+10,15,milk,'left',207)
   rect(x,y+30,132,6,coal,3)
   if(n>0)rect(x,y+30,132*Math.min(1,n/t),6,done?muted:aqua,3)
   text(Math.min(n,t)+' / '+t,x+196,y+33,13,muted,'right')
   button('goal'+i,done?'Diterima':(n>=t?'Ambil  ':'Bonus  ')+rp(award),x+210,y,168,44,gold,deep,!done&&n>=t)
  })
  text('Juara butuh 10 laga selesai dan 50 transaksi.',wide?413:18,h-75,14,muted)
 }else{
  text('Pilih PC untuk melihat komponen atau ke meja.',18,65,15,muted,'left',371)
  state.pcs.forEach((p,i)=>{
   const y=88+(wide?75*Math.floor(i/2):68*i),x=wide&&i%2?412:16
   const m=equipment(p),fix=p.fault,wait=p.ask
   const line=m.missing?'Belum lengkap':p.off?'Mati · cek Billing':m.limited&&!fix&&!wait?'Daya dibatasi':fix==='PSU'?'Daya kurang':fix?'Suhu terlalu tinggi':wait?'Minta tambahan 1 jam':p.id<0?'Siap disewa':p.left?Math.ceil(p.left)+' detik lagi':'Meja kotor'
   text(pcno(i)+'  ·  '+(m.missing?'Kosong':types[m.tier]),x,y+12,16,milk)
   const color=fix||m.missing||p.id>=0&&!p.left?peach:wait?gold:p.id<0?aqua:muted
   dot(x+5,y+36,3.5,color);text(line,x+16,y+37,14,color,'left',136)
   const label=fix==='PSU'?(state.stock[14]?'Pakai PSU gudang':state.cash<10000?'Hemat · gratis':'PSU · Rp10.000'):fix?'Bersihkan kipas':wait?'Tambah '+rp(m.rate):'Ke meja'
   button('inspect'+i,'Detail',x+159,y,77,48,coal,aqua)
   button('service'+i,label,x+243,y,139,48,fix?peach:wait?gold:coal,fix||wait?deep:milk)
  })
  text('Servis  '+state.repairs+'    ·    Perpanjangan  '+state.extensions,18,h-(wide?34:77),15,aqua)
 }
 button('shop','Kembali ke usaha',wide?411:16,h-56,379,42,coal,milk)
 end()
}
function workAction(id){
 const a=state.assembly
 if(id==='bench'||id==='ps'){goBench(id==='ps');return}
 if(id==='service'||id==='goals'){openMode(id);return}
 if(mode==='bench'){
  if(id==='cycle'){
   const l=nextTarget();if(l.length)a.at=l[(l.indexOf(a.at)+1)%l.length]
  }
  if(id.startsWith('fit')&&part(state,+id.slice(3))){
   slotIndex=a.parts.length-1;labMotion(slotIndex);testTime=-8;fx('repair')
  }
  if(id==='unfit'||id==='unfitAll'){
   const old=a.parts.at(-1)
   if(undoBuild(state,id==='unfitAll')){
    slotIndex=a.parts.length;testTime=-8
    if(id==='unfit')labMotion(slotIndex,old)
    else lab.animation=null
   }
  }
  if(id==='boot'){const m=boot(state);if(m)testTime=rigTime;if(m)fx(m.weak?'fault':'repair')}
  if(id==='install'&&deployPC(state)){fx('repair');openMode('room');note('PC terpasang. Cek tarif di Layanan PC.')}
 }else if(mode==='ps'){
  if(id.startsWith('kit')&&buyPart(state,+id.slice(3)))fx('cash')
  if(id.startsWith('fixpad')&&fixPad(state,+id.slice(6))){
   closePS=!!state.ps.broken;psCamera();fx('repair')
  }
 }else if(mode==='goals'&&id.startsWith('goal')){
  if(claim(state,+id.slice(4)))fx('cash')
 }else if(mode==='service'&&id.startsWith('service')){
  const i=+id.slice(7),p=state.pcs[i]
  if(p.fault){if(repairPC(state,i))fx('repair')}
  else if(p.ask){if(extendSession(state,i))fx('cash')}
  else toDesk(i)
 }
 save();renderWorld(state)
}
function toDesk(i){
 if(i>=6){openMode('room');visitUpper(i);return}
 const [x,z]=seats[i]
 if(camera.up||zone()!=='warnet'){openMode('room');navigate(true,[x,z-2.34,0]);return}
 Object.assign(camera,{x:x+.664,z:z-2.086,yaw:-.273,tilt:.271})
 openMode('room')
}
