function nextTarget(){
 const choices=state.pcs.map((p,i)=>p.id===-1?i:null).filter(v=>v!==null)
 if(state.pcs.length<6)choices.unshift(-1)
 return choices
}
function goBench(ps=false){
 if(zone()!=='warnet'){
  openMode('room')
  navigate(true,ps?[4.5,9,0,'ps']:[-4.5,9,0,'bench']);return
 }
 const list=nextTarget(),a=state.assembly
 if(!ps&&!list.includes(a.at))a.at=list[0]??-1
 const [x,z]=ps?spot.ps:spot.bench
 Object.assign(camera,{x:ps?x-.92:x,z:z-.26,yaw:(ps?.405:0)+(W>860?.324:0),tilt:ps?.013:.085})
 openMode(ps?'ps':'bench')
 if(ps){
  psOrigin={...camera};psOrigin.yaw=.405
  closePS=false;loungeTime=0;psCamera()
 }
 renderWorld(state)
}
function workPanel(ps=false){
 if(ps)return psPanel()
 const wide=W>H*1.12&&W>=590&&H<657
 const w=wide?793:405,h=wide?398:619,end=panel(w,h,false,!wide)
 glyph(ps?'game':'CPU',30,29,24,gold)
 text(ps?'Pojok PS':'Meja rakit PC',52,29,22,milk)
 button('back','×',w-55,10,40,39,coal,milk)
 text('Kas  '+rp(state.cash),18,68,16,aqua,'left',147)
 const x=wide?404:16
 {
  const a=state.assembly,n=a.parts.length,choices=nextTarget(),m=spec(a.parts)
  const cost=a.parts.reduce((v,t,i)=>v+hardware[i][t][1]*1000,0)
  button('cycle',!choices.length?'Semua meja terpakai':(a.at<0?'PC baru #'+(state.pcs.length+1):'Ganti '+pcno(a.at))+'   ·   Ganti tujuan',168,50,220,37,coal,aqua,choices.length>1)
  for(let i=0;i<5;i++){
   const t=a.parts[i],y=110+(wide?45:30)*i
   const ink=i===n?gold:t===undefined?muted:aqua
   glyph(components[i],28,y,19,ink)
   text(components[i],48,y+1,15,ink)
   text(t===undefined?(i===n?'Pilih komponen':'Belum dipasang'):hardware[i][t][0]+'  ·  '+types[t],119,y+1,15,t===undefined?muted:aqua,'left',175)
   if(t!==undefined)text(rp(hardware[i][t][1]*1000),386,y+1,15,milk,'right')
  }
  const fy=wide?329:249
  rect(15,fy,375,wide?49:34,coal,9)
  text('Modal  '+rp(cost),26,fy+(wide?25:18),16,milk)
  if(m)text(types[m.tier]+'  ·  '+rp(m.rate)+'/jam',379,fy+(wide?25:18),15,aqua,'right',200)
  const sy=wide?72:309
  if(n<5){
   text('Pasang '+components[n],x,sy,18,milk)
   text('Stok gudang',x+372,sy,15,muted,'right')
   for(let t=0;t<3;t++){
    const [name,price]=hardware[n][t],qty=state.stock[n*3+t],y=sy+21+t*46
    button('fit'+t,'',x,y,373,40,coal,milk,qty>0)
    text(types[t],x+12,y+21,15,stockColors[t])
    text(name,x+90,y+21,15,qty?milk:muted,'left',89)
    text(rp(price*1000),x+260,y+21,15,milk,'right')
    text(qty+' unit',x+357,y+21,15,qty?aqua:muted,'right')
   }
  }else{
   text('Beban '+m.draw+' W   ·   PSU '+m.watts+' W',x,sy+3,17,milk)
   text(!a.post?'Semua bagian siap. Lakukan tes nyala.':m.weak?'PSU lemah. PC bisa mati saat dipakai!':'Lulus tes nyala · Daya mencukupi.',x,sy+34,15,a.post&&m.weak?peach:aqua,'left',370)
   text(m.tier===0?'Untuk tugas dan browsing':m.tier===1?'Untuk game ringan':'Untuk game berat dan mabar',x,sy+65,14,muted)
   const valid=choices.includes(a.at)
   button(a.post?'install':'boot',!a.post?'Tes nyala':!valid?'Tunggu meja kosong':m.weak?'Pasang dengan risiko':'Pasang di warnet',x,sy+96,373,49,m.weak&&a.post?peach:gold,deep,!a.post||valid)
  }
  button('unfit','Lepas terakhir',x,sy+162,179,40,coal,milk,n>0)
  button('unfitAll','Bongkar rakitan',x+189,sy+162,184,40,coal,peach,n>0)
  nav('tostore','shop','Ke toko PC',x,sy+211,179,43,gold,deep)
  nav('stock','box','Gudang · '+count(state.stock),x+189,sy+211,184,43,aqua,deep)
 }
 button('shop','Kembali ke usaha',x,h-47,373,36,coal,milk)
 end()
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
   const line=m.missing?'Belum lengkap':m.limited&&!fix&&!wait?'Daya dibatasi':fix==='PSU'?'Daya kurang':fix?'Suhu terlalu tinggi':wait?'Minta tambahan 1 jam':p.id<0?'Siap disewa':p.left?Math.ceil(p.left)+' detik lagi':'Meja kotor'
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
  if(id.startsWith('fit'))part(state,+id.slice(3))
  if(id==='unfit'||id==='unfitAll')undoBuild(state,id==='unfitAll')
  if(id==='boot'){const m=boot(state);if(m)fx(m.weak?'fault':'repair')}
  if(id==='install'&&deployPC(state)){fx('repair');openMode('room');note('PC terpasang. Cek tarif di Layanan PC.')}
 }else if(mode==='ps'){
  if(id.startsWith('kit')&&buyPart(state,+id.slice(3)))fx('cash')
  if(id.startsWith('fixpad')&&fixPad(state,+id.slice(6)))fx('repair')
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
 const [x,z]=seats[i]
 if(zone()!=='warnet'){openMode('room');navigate(true,[x,z-2.55,0]);return}
 Object.assign(camera,{x,z:z-2.55,yaw:0,tilt:.235})
 openMode('room')
}
