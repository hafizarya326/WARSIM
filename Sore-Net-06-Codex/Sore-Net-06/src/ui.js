let buttons=[],mode='room',money=[],cust=-1,showHint=false,notice='',until=0
let stick=null,look=null,hover='',pointX=-1,pointY=-1
const milk='#fbfaff',gold='#ffcc70',deep='#16172e',aqua='#6af3dc',coal='#2b304c',peach='#ff958a',muted='#bcc5dd'
function note(text,duration=3){notice=text;until=time+duration}
function rect(x,y,w,h,c,r=0){
 g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
}
function text(t,x,y,size,c=milk,align='left',max=9999,bold=700,mono=false){
 g.fillStyle=c;g.font=bold+' '+size+'px '+(mono?'Consolas, monospace':"'Sore Sans',Arial,sans-serif")
 g.textAlign=align;g.textBaseline='middle';g.fillText(String(t),x,y,max)
}
function hit(id,x,y,w,h){buttons.push({id,x,y,w,h})}
function button(id,t,x,y,w,h,bg=gold,fg=deep,on=true){
 const r=Math.min(12,h*.24),hovered=hover===id&&on
 rect(x,y,w,h,on?bg===gold?tint(g,x,y,x+w*.7,y+h,['#ffdb86','#ffb95e']):bg:'#262c43',r)
 if(hovered)rect(x,y,w,h,'#ffffff1f',r)
 frameLine(x,y,w,h,hovered?'#ffffff99':on?'#ffffff24':'#ffffff0f',r)
 if(t==='×')glyph('close',x+w/2,y+h/2,19,fg)
 else text(t,x+w/2,y+h/2+.5,h>=46?17:15,on?fg:'#aabec8','center',w-14)
 if(on)hit(id,x,y,w,h)
}
function inside(x,y,b){return x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h}
function target(){
 if(state.biz?.branch&&camera.z>34&&Math.abs(camera.x-bayX(0))<3.75)return 'terminal'
 if(zone()==='toko')return storeTarget()
 if(zone()!=='warnet')return 'walk' 
 if(!camera.up&&Math.hypot(camera.x+4.56,camera.z-9.48)<1.27)return 'bench'
 if(!camera.up&&Math.hypot(camera.x-4.57,camera.z-9.47)<1.18)return 'ps'
 let near=Infinity,id=-1
 for(let i=0;i<state.pcs.length;i++){
  if(!!camera.up!==(i>=6))continue
  const p=state.pcs[i],[x,z]=deskAt(i)
  const d=Math.hypot(camera.x-x,camera.z-(z-.60))
  if(p.id>=0&&(!p.left||p.fault||p.ask)&&d<2.24&&d<near){near=d;id=i}
 }
 if(id>=0)return state.pcs[id].left?'task'+id:'clean'+id
 if(camera.up||Math.abs(camera.x)>1.13){
  let best=2.16,slot=-1
  state.pcs.forEach((p,i)=>{if(!!camera.up!==(i>=6))return;const [x,z]=deskAt(i),d=Math.hypot(camera.x-x,camera.z-z+.35)
   if(d<best){slot=i;best=d}})
  if(slot>=0)return 'inspect'+slot
 }
 if(camera.up)return 'walk'
 if(state.biz&&camera.z<.07&&Math.abs(camera.x)<2.19&&(camera.x>.71||!isOpen(state)))return 'terminal'
 if(Math.abs(camera.x)<2.19&&camera.z<.07)return 'counter'
 return 'walk'
}
function hudRoom(){
 const small=W<660,short=H<515,phone=small||navigator.maxTouchPoints>0
 const messy=state.pcs.filter(p=>p.id>=0&&!p.left).length
 if(training)return tutorialHUD(phone,short)
 const top=topBar(small,short,phone,messy)
 if(mode==='room'&&zone()==='warnet'&&camera.z>=.4){
  const pins=[]
  for(let i=0;i<state.pcs.length;i++){
   if(!!camera.up!==(i>=6))continue
  const p=state.pcs[i],[x,z]=deskAt(i),v=project(x,camera.up?6.13:1.78,z)
   if(!v||v[2]>6||v[2]<.4||v[0]<56||v[0]>W-56||v[1]<top-4||v[1]>H-(short?90:146)||pins.some(a=>Math.abs(a[0]-v[0])<116&&Math.abs(a[1]-v[1])<30))continue
   pins.push(v)
   const title=pcno(i)+(equipment(p).missing?' · Kosong':p.fault?' · Mati':p.off?' · Mati':p.id<0?' · Siap':p.left?' · '+Math.ceil(p.left)+' dtk':' · Kotor')
   const ink=p.fault||p.id>=0&&!p.left?peach:p.left?gold:aqua
   plate(v[0]-55,v[1]-13,110,26,9)
   dot(v[0]-43,v[1],3,ink)
   text(title,v[0]+5,v[1]+1,13,milk,'center',88)
  }
 }
 const tgt=target(),o=order(state),near=tgt==='counter',hasPC=o.pair||vacancy(state)>=0
 let action='home',cap='Kembali ke kasir',desc=state.ps.left&&camera.z>8?'Pojok PS   /   '+Math.ceil(state.ps.left)+' detik lagi':'Cek meja atau kembali ke kasir.',on=true
 if(tgt==='bench'||tgt==='ps'){
  action='act';cap=tgt==='ps'?'Buka Pojok PS':'Buka meja rakit';desc=tgt==='ps'?'Pasang perlengkapan atau servis stik.':'Pilih komponen dan tes nyala.'
 }else if(tgt.startsWith('inspect')){
  const i=+tgt.slice(7),pc=state.pcs[i],m=equipment(pc)
  action='act';cap='Lihat dekat '+pcno(i);desc=m.missing?'Komponen belum lengkap':types[m.tier]+'  /  '+rp(m.rate)+' per jam'
 }else if(tgt.startsWith('task')){
  const i=+tgt.slice(4),p=state.pcs[i]
  cap=p.fault?'Servis '+pcno(i):'Tambah 1 jam';desc=pcno(i)+'  /  '+(p.fault||rp(equipment(p).rate));action='act'
 }else if(tgt.startsWith('clean')){
  cap='Bersihkan '+pcno(Number(tgt.slice(5)));desc='Angkat gelas dan bungkus makanan.';action='act'
 }else if(near){
  action='act'
  if(!hasPC){
   if(messy){cap='Ke meja '+pcno(dirty(state));desc='Semua kursi terpakai atau kotor.';action='desk'}
   else if(state.pcs.some(p=>p.fault)){cap='Layanan PC';desc='Periksa gangguan PC.';action='service'}
   else if(state.pcs.some(p=>p.left)){cap='Penuh · '+Math.ceil(Math.min(...state.pcs.filter(p=>p.left).map(p=>p.left)))+' detik';desc='Sesi terdekat segera selesai.';on=false}
   else{cap='Layanan PC';desc='Periksa komponen yang belum lengkap.';action='service'}
  }else if(state.arrive>0){
   cap='Pelanggan datang…';desc='Tunggu di kasir atau periksa ruangan.';on=false
  }else if(state.auto){
   cap='Ambil alih kasir';desc='Dini melayani '+o.who+' • '+Math.ceil(5-state.autoTime)+' dtk'
  }else{
   cap='Terima '+rp(o.paid);desc=o.who+(o.regular?' ★':'')+'  /  '+o.item+'  /  '+rp(o.price)
  }
 }else if(messy>0){desc='Ada '+messy+' meja kotor. Dekati PC bertanda merah.'}
 if(zone()!=='warnet'){
  action='home';cap='Jalan ke warnet';desc=locationName()+'   /   '+period(state).clock+(camera.z<31&&H>=580?'   •   Pilih ruko di peta':'')
 }
 if(zone()==='toko'){
  const n=tgt.startsWith('rack')?Number(tgt.slice(4)):-1
  action='act';cap=n>=0?'Lihat '+components[n]:tgt==='checkout'?'Bayar di kasir':'Petunjuk toko'
  desc=n>=0?'Rak '+components[n]+'   /   '+count(state.stock.slice(3*n,3*n+3))+' di gudang':tgt==='checkout'?'Reno    /    '+rp(total(state.cart)):'Dekati rak atau pilih tujuan.'
 }
 if(tgt==='terminal'){cap='Komputer kasir';desc='Sore.net   /   Kelola bisnis';action='act'}
 if(guide){cap='Stop jalan';desc=guide.upper?'Menuju lantai dua':guide.bay!==undefined?'Menuju '+bays[guide.bay][0]:guide.dest&&!guide.back?'Berjalan di toko':guide.back?'Menuju kasir warnet':'Menuju Toko Rakit PC';action='walkto';on=true}
 const ticket=near&&hasPC&&!state.auto&&!state.arrive&&!guide
 bottomBar(phone,short,action,cap,desc,on,ticket?o:null)
 if(!near){dot(W/2,H/2,3.5,deep);dot(W/2,H/2,2,milk)}
 if(time<until&&notice!==locationName())textBadge(notice,W/2,top,Math.min(W-22,Math.max(180,notice.length*8+28)),small?13:15,gold)
}
function textBadge(title,x,y,w,size,c=milk){
 rect(x-w/2,y-14,w,28,'#102b38ed',8);text(title,x,y+1,size,c,'center',w-12)
}
function panel(w,h,low=false,side=false){
 // Normalize small screens so all controls remain reachable.
 const scale=Math.min(1,(W-16)/w,(H-16)/h),x=side&&W>860?W-w*scale-27:(W-w*scale)/2,y=low?H-h*scale-12:(H-h*scale)/2
 g.fillStyle=low?'#0b182a44':'#0b162991';g.fillRect(0,0,W,H)
 g.save();g.translate(x,y);g.scale(scale,scale)
 const grad=g.createLinearGradient(0,0,w*.45,h)
 grad.addColorStop(0,'#222341');grad.addColorStop(.56,'#171831');grad.addColorStop(1,'#0f1124')
 g.shadowBlur=26;g.shadowColor='#03132173';g.shadowOffsetY=8
 rect(0,0,w,h,grad,19)
 g.shadowBlur=0;g.shadowOffsetY=0
 frameLine(0,0,w,h,'#7ddfd948',19)
 return ()=>{g.restore();for(const b of buttons){b.x=b.x*scale+x;b.y=b.y*scale+y;b.w*=scale;b.h*=scale}}
}
function paidOut(){return money.reduce((n,d)=>n+d,0)}
function cashDesk(){
 const small=W<600&&H>W,w=small?374:736,h=small?487:383
 const done=panel(w,h,true),o=order(state),sum=paidOut(),alert=time<until
 glyph('cash',30,30,23,gold)
 text('Uang kembalian',50,30,small?20:23,milk)
 if(!small)text(o.who+'  ·  '+o.item,w-75,31,16,aqua,'right',w-342)
 button('back','×',w-55,11,40,38,coal,milk)
 const col=(w-32)/3
 rect(16,61,w-32,72,'#fff5d9',11)
 rect(16+col*2,61,col,72,'#c0f7e2',[0,11,11,0])
 for(let i=0;i<3;i++){
  const x=16+col*i
  if(i===1)rect(x,72,1,49,'#d5cbb5')
  text([small?'Tagihan '+o.who:'Tagihan','Diterima','Di tangan'][i],x+(small?10:16),81,small?13:14,'#415558','left',col-18)
  text([rp(o.price),rp(o.paid),rp(sum)][i],x+(small?10:16),109,small?18:24,i===2?'#006556':deep,'left',col-(small?16:26))
 }
 const info=alert?notice:showHint?rp(o.paid)+' − '+rp(o.price)+' = '+rp(o.paid-o.price):training?sum===5000?'Pas! Tekan Enter atau Serahkan.':sum?'Kosongkan lalu pilih Rp5.000.':'Pilih Rp5.000 atau tekan angka 3.':'Pilih pecahan. Ketuk lagi untuk menambah.'
 text(info,w/2,154,small?14:15,alert?peach:showHint?gold:muted,'center',w-30)
 const cols=small?3:6,bw=(w-32-8*(cols-1))/cols,bh=small?85:88
 bills.forEach((b,i)=>{
  const x=16+(i%cols)*(bw+8),y=175+Math.floor(i/cols)*(bh+9),amt=money.filter(v=>v===b).length
  const ink=['#804126','#304d76','#475e1c','#573585','#175747','#1a497d'][i]
  rect(x,y+3,bw,bh,ink,10)
  rect(x,y,bw,bh,notes[i],10)
  frameLine(x+4,y+4,bw-8,bh-8,ink+'55',7)
  for(let k=0;k<4;k++)frameLine(x+bw-34-k*2,y+10+k,23,17,ink+'33',8)
  rect(x+9,y+8,19,19,ink,5);text(i+1,x+18.5,y+18,12,milk,'center')
  text('Rp',x+33,y+19,13,ink)
  text(b.toLocaleString('id-ID'),x+bw/2,y+bh/2+1,21,deep,'center',bw-12)
  if(amt)rect(x+bw/2-33,y+bh-27,66,21,ink,7)
  text(amt?amt+' lembar':'+',x+bw/2,y+bh-16,amt?12:18,amt?milk:ink,'center',60)
  if(hover==='bill'+i||amt)frameLine(x-1,y-1,bw+2,bh+2,milk,10)
  hit('bill'+i,x,y,bw,bh)
 })
 const j=h-105
 button('undo','Tarik 1',16,j,col-5,37,coal,milk)
 button('clear','Kosongkan',19+col,j,col-6,37,coal,milk)
 button('hint',showHint?'Sembunyikan':'Petunjuk',21+2*col,j,col-5,37,coal,aqua)
 button('give',sum?'Serahkan '+rp(sum):'Serahkan tanpa kembalian',16,h-58,w-32,45,gold)
 done()
}
function business(){
 const wide=W>=600&&W>H*1.1,w=wide?765:402,h=wide?420:657,end=panel(w,h)
 glyph('desk',29,31,22,gold);text('Kelola usaha',50,31,23,milk)
 if(state.biz)button('office','Komputer kasir',w-207,11,142,39,aqua,deep)
 button('back','×',w-55,11,40,39,coal,milk)
 text('Kas  '+rp(state.cash)+'    ·    Rekor  '+rp(state.peak),18,70,16,aqua,'left',w-35)
 staff.forEach((a,i)=>{
  const y=92+i*161,yes=state.hired[i],can=state.peak>=a.unlock&&state.cash>=a.fee
  rect(16,y,370,149,coal,13)
  portraitIcon(i,45,y+30)
  text(a.name,72,y+21,18,milk)
  text(a.role,72,y+43,14,muted)
  text(i?'Rp1.000 / meja':'Rp2.000 / transaksi',372,y+24,14,aqua,'right')
  const label=yes?(i?'Bimo aktif':state.auto?'Ambil alih kasir':'Tugaskan Dini'):state.peak<a.unlock?'Syarat kas  '+rp(a.unlock):'Rekrut '+a.name+'  ·  '+rp(a.fee)
  if(!yes){
   text('Biaya rekrut  '+rp(a.fee),30,y+73,14,muted)
   text(Math.min(100,Math.floor(state.peak/a.unlock*100))+'% terbuka',372,y+73,13,milk,'right')
   rect(30,y+86,342,4,deep,2);rect(30,y+86,342*Math.min(1,state.peak/a.unlock),4,aqua,2)
  }else text(i?'Bimo membersihkan meja secara otomatis.':state.auto?'Dini sedang menjaga kasir.':'Kamu sedang menjaga kasir.',30,y+74,14,aqua)
  button(yes?'switch':'hire'+i,label,28,y+98,346,41,yes?aqua:gold,deep,yes?!i:can)
 })
 const x=wide?403:16,y=wide?92:413,b=wide?346:370
 for(const [i,[id,icon,cap]] of [['bench','CPU','Rakit PC'],['ps','game','Pojok PS'],['service','tool','Layanan PC'],['goals','cup','Target & bonus']].entries()){
  nav(id,icon,cap,x+(i%2)*(b/2+4),y+Math.floor(i/2)*(wide?69:55),b/2-4,wide?60:47,i<2?gold:coal,i<2?deep:aqua)
 }
 nav('stock','box','Gudang   ·   '+count(state.stock)+' komponen',x,y+(wide?138:110),b,wide?55:46,coal,milk)
 if(wide){
  rect(x,y+207,b,104,'#0b202f',11)
  ;[['Transaksi       '+state.served+'   ·   '+state.own+' manual','Upah    '+rp(state.wages)],['Reputasi  '+state.rep,state.lost+' pergi    ·    '+state.ps.games+' laga']].forEach((row,i)=>{
   text(row[0],x+13,y+235+i*45,14,milk,'left',177);text(row[1],x+b-14,y+235+i*45,14,muted,'right',143)
  })
 }else{
  text(state.served+' transaksi    ·    '+state.own+' manual    ·    Upah '+rp(state.wages),x+3,593,15,milk,'left',b-6)
  text('Reputasi '+state.rep+'    ·    '+state.lost+' pergi    ·    '+state.ps.games+' laga',x+3,625,15,muted,'left',b-6)
 }
 end()
}
function pauseMenu(){
 if(mode==='reset'){
  const end=panel(354,188)
  text('Mulai dari awal?',20,36,23,milk)
  text('Progres di browser ini akan dihapus.',20,79,15,muted)
  button('pause','Batal',17,118,155,49,coal,milk);button('new','Ya, ulangi',181,118,155,49,peach)
  return end()
 }
 const wide=W>H*1.1&&W>=620,w=wide?751:398,h=wide?343:569
 const end=panel(w,h)
 glyph('pause',31,33,20,gold)
 text('Jeda',53,33,25,milk)
 text('SORE.NET',wide?346:w-19,34,17,aqua,'right')
 const lines=['Terima uang dan hitung kembalian.','Bersihkan meja saat sesi berakhir.','Buka Usaha untuk merekrut staf dan merakit PC.','Layani permintaan dan servis stik atau PC.']
 lines.forEach((a,i)=>{
  const y=76+(wide?37:29)*i
  rect(19,y-10,21,21,coal,6);text(i+1,29,y+1,13,gold,'center');text(a,49,y+1,15,milk,'left',wide?307:332)
 })
 const sy=wide?226:204
 text('Geser ke kanan dulu untuk keluar dari meja kasir.',19,sy,15,muted,'left',wide?338:357)
 text('P  PS    M  Toko    G  Gudang    I  PC    R  Kasir',19,sy+27,14,muted,'left',wide?338:357)
 text(stored?'Progres tersimpan di browser ini.':'Penyimpanan tidak tersedia di browser ini.',19,sy+63,15,stored?aqua:peach,'left',wide?338:357)
 const x=wide?370:17,y=wide?29:297
 button('back','Lanjut bermain',x,y,364,48,gold)
 button('home','Ke kasir',x,y+57,110,42,coal,milk)
 button('options','Pengaturan',x+117,y+57,128,42,coal,aqua)
 button('title','Menu awal',x+252,y+57,112,42,coal,milk)
 button('audio',soundOn?'Suara aktif':'Suara mati',x,y+108,178,43,coal,aqua)
 button('quality',qualityName(),x+187,y+108,177,43,coal,milk)
 button('probe',probe.result?'Ulang tes  ·  '+probe.result:'Tes HP 20 detik  ·  Warnet penuh',x,y+160,364,43,aqua)
 button('backup','Simpanan',x,y+212,178,43,coal,aqua)
 button('reset','Mulai ulang',x+187,y+212,177,43,coal,peach)
 end()
}
function drawHud(){
 buttons=[];g.clearRect(0,0,W,H)
 if(atFront()||mode==='office')return
 if(training)el('coach').hidden=mode!=='room'
 if(mode==='probe'){probeHud();return}
 if(mode==='room')cityRain()
 if(mode==='cash'||mode==='room')chatting(state)
 if(mode==='cash')cashDesk()
 else if(mode==='ps')psPanel()
 else if(mode==='goals'||mode==='service')operations()
 else if(mode==='backup')backupPanel()
 else if(inLab())inspectOverlay()
 else if(mode==='shop')business()
 else if(['map','shelf','stock','cart'].includes(mode))storeOverlay()
 else if(mode==='room')hudRoom()
 else pauseMenu()
}
