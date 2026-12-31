// Cashier software shares the authoritative simulation and the existing save.
const office=document.querySelector?.('#office')
const apps=['Dashboard','Billing','Keuangan','Tagihan','Statistik','Karyawan','Inventaris','Upgrade bisnis','Target bisnis','Operasional']
let officeTab=0,reportDay=0,preview='',officeTimer=0
const safeText=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const cmd=(action,title,key='',ok=true,style='')=>'<button class="'+style+'" data-do="'+action+'" data-key="'+key+'"'+(ok?'':' disabled')+'>'+title+'</button>'
const lineItem=(key,value,desc='')=>'<div class="line"><div>'+key+(desc?'<p>'+desc+'</p>':'')+'</div><b>'+value+'</b></div>'
const card=(title,body)=>'<article><h2>'+title+'</h2>'+body+'</article>'
const group=(...items)=>'<div class="actions">'+items.join('')+'</div>'
const metrics=items=>'<div class="metrics">'+items.map(([title,value])=>'<div class="metric"><span>'+title+'</span><b>'+value+'</b></div>').join('')+'</div>'
const columns=(a,b)=>'<div class="columns">'+a+b+'</div>'
const pct=r=>r.available?Math.min(100,Math.round(100*r.busy/r.available))+'%':'—'
const signed=v=>(v>0?'+':'')+v
const dayName=d=>weekdays[(d-1)%7]+' · Hari '+d
function openOffice(tab=0){
 if(!state.biz||!office)return
 openMode('office');officeTab=tab;reportDay=0;preview='';office.hidden=false;hud.inert=true
 drawHud();officePage(true)
}
function closeOffice(){
 office.hidden=true;hud.inert=false;preview=''
 openMode('room');renderWorld(state);drawHud();hud.focus()
}
function refreshOffice(dt){
 officeTimer+=dt
 if(officeTimer>=1){
  officeTimer=0
  if(!office.querySelector(':active'))officePage()
 }
}
function dailyReport(b){
 const r=reportDay===-1?b.snapshot:reportDay?b.history.find(v=>v.day===reportDay):snapshot(state)
 if(!r){reportDay=0;return dailyReport(b)}
 const prev=b.history.find(v=>v.day===r.day-1)
 const best=r.devices.indexOf(Math.max(...r.devices))
 const tips=[]
 if(r.lost)tips.push(r.lost+' pelanggan pergi. Periksa antrean dan siapkan meja lebih cepat.')
 if(r.available&&r.busy/r.available>.76)tips.push('Okupansi tinggi. Tambah PC atau perluas lantai.')
 if(r.power&&r.available&&r.busy/r.available<.35)tips.push('Banyak meja menganggur. Matikan PC kosong melalui Billing.')
 if(r.salary>gross(r)/3)tips.push('Upah menyerap lebih dari sepertiga omzet. Cek jadwal buka.')
 if(!tips.length)tips.push(r.clients?'Pertahankan pelayanan dan pantau ulasan di Statistik.':'Buka warnet dan layani pelanggan pertama di meja kasir.')
 const rows=items=>items.map(([name,k])=>lineItem(name,rp(r[k]))).join('')
 return card('Laporan operasional',group(cmd('report','Berjalan',0,true,!reportDay?'selected':''),
  b.snapshot?cmd('report','Tutup terakhir',-1,true,reportDay===-1?'selected':''):'',
  ...b.history.map(h=>cmd('report','H'+h.day,h.day,true,h.day===reportDay?'selected':''))))+
  card(dayName(r.day)+' · Minggu '+Math.ceil(r.day/7),metrics([['Laba operasional',rp(profit(r))],['Arus kas',rp(r.end-r.start)],['Saldo akhir',rp(r.end)]])+
   '<p>'+(prev?'Perubahan laba dari kemarin '+rp(profit(r)-profit(prev))+' · omzet '+rp(gross(r)-gross(prev)):'Belum ada pembanding hari sebelumnya.')+'</p>')+
  columns(card('Pendapatan · '+rp(gross(r)),rows([['Rental PC','pc'],['Konsol','ps'],['Makanan','food'],['Minuman','drink'],['Lainnya','other'],['Anggrek','branchGross']])),
   card('Biaya · '+rp(expenses(r)),rows([['Listrik','power'],['Internet','net'],['Upah','salary'],['Bahan','supplies'],['Perawatan','care'],['Sewa','rent'],['Anggrek','branchCost']])))+
  columns(card('Pergerakan kas',rows([['Saldo awal','start'],['Investasi','investment'],['Penjualan aset','resale'],['Tagihan dibayar','paid'],['Saldo akhir','end']])+'<p>Investasi dan penjualan aset hanya mengubah arus kas. Biaya masuk laba saat terjadi.</p>'),
   card('Pelayanan',lineItem('Pelanggan utama',r.clients)+lineItem('Pelanggan cabang',r.branchCount)+lineItem('Pergi dari antrean',r.lost)+lineItem('Okupansi PC',pct(r))+lineItem('Kontribusi terbaik',r.devices[best]>0?(best===10?'PS':pcno(best))+' · '+rp(r.devices[best]):'—')+lineItem('Reputasi',signed(r.finalRep-r.rep))))+
   card('Catatan operator',tips.map(t=>'<p>'+t+'</p>').join(''))
}
function sevenDays(b){
 const days=Array.from({length:7},(_,i)=>b.today.day-6+i)
 const values=days.map(d=>[b.today,...b.history].find(v=>v.day===d))
 const max=Math.max(1,...values.filter(Boolean).map(gross))
 return card('Pendapatan · 7 hari terakhir','<div class="chart">'+values.map(r=>r?
  '<div title="'+rp(gross(r))+'">'+Math.round(gross(r)/1000)+'rb<i style="height:'+Math.max(2,90*gross(r)/max)+'px"></i>'+weekdays[(r.day-1)%7].slice(0,3)+'</div>':'<div>—</div>').join('')+'</div>')
}
function branchPanel(s){
 const b=s.biz,c=b.branch,r=b.today
 if(!c)return ''
 return card('Sore.net Anggrek · Kos Anggrek',metrics([['Pendapatan hari ini',rp(r.branchGross)],['Biaya hari ini',rp(r.branchCost)],['Laba cabang',rp(r.branchGross-r.branchCost)],['PC terpakai',c.seats.filter(Boolean).length+' / 3'],['Reputasi',c.rep+' / 100'],['Pelanggan hari ini',r.branchCount]])+
  lineItem('Rini · operator',cmd('branch',c.staff?'Istirahatkan':'Tugaskan','staff'),c.staff&&isOpen(s)?'Bertugas':'Di luar jam kerja')+
  lineItem('Tarif per jam',cmd('branch',c.premium?'Pakai reguler':'Pakai premium','premium'),rp(c.premium?8000:5000))+
  lineItem('Sejak pembukaan',rp(c.gross-Math.floor(c.cost)),c.served+' transaksi · '+c.lost+' batal')+
  group(cmd('visit','Kunjungi Anggrek','',true,'main'),cmd('tab','Riwayat keuangan',2)))
}
function upgradeList(s){
 const b=s.biz
 const offers=renovations.filter(([k])=>!preview||preview===k).map(([k,name,price,level,desc])=>{
  const owned=owns(s,k),canBuy=!owned&&b.level>=level&&!b.debt&&s.cash>=price
  const label=owned?'Dimiliki':b.level<level?'Perlu Lv. '+level:b.debt?'Lunasi utang':s.cash<price?'Kas kurang':'Beli'
  return card(name+' · '+rp(price),'<p>Level '+level+' · '+desc+'</p>'+(preview?'<canvas id="sample" width="760" height="285"></canvas>':'<br>')+
   group(cmd('preview',preview?'Semua upgrade':'Pratinjau',preview?'':k),cmd('buy',label,k,canBuy,'main'),
   k==='upper'&&owned?cmd('up','Naik tangga'):''))
 }).join('')
 return (preview?'':branchPanel(s)+(owns(s,'upper')?card('Lantai dua',lineItem('PC terpasang',cmd('up','Naik tangga'),(s.pcs.length-6)+' dari 4 slot')):'')) +'<div class="'+(preview?'':'columns')+'">'+offers+'</div>'
}
function renderPreview(){
 // Isolated copy of the shop and a temporary camera. No writes to the save.
 const prior={...camera},sample=structuredClone(state),b=sample.biz
 if(!owns(sample,preview))b.owned.push(preview)
 if(preview==='branch'&&!b.branch)b.branch={seats:[0,0,0],staff:true}
 const views={upper:[0,4.3,0,.08],branch:[bayX(0),34.3,0,.03],sign:[0,19,PI,-.27],
  desk:[-3.4,2.4,0,.28],chair:[-3.4,2.4,0,.18],vip:[0,6.3,.99,0],
  wall:[-2,2,-PI/2,-.2],fan:[2,2,PI/2,-.26],waiting:[2,2,PI/2,.2],
  decor:[3,3,2.86,0],furniture:[-3,2,-2.91,-.21],floor:[0,1.36,0,.5],lights:[0,1.35,0,-.36]}
 const [x,z,yaw,tilt]=views[preview]||[0,3.6,PI,-.25]
 try{
  Object.assign(camera,{x,z,yaw,tilt,up:preview==='upper',y:1.64+(preview==='upper'?storey:0)})
  renderWorld(sample)
  const canvas=el('sample'),ratio=screen.width/screen.height
  canvas.width=760;canvas.height=Math.round(760/ratio)
  canvas.getContext('2d').drawImage(screen,0,0,760,canvas.height)
 }finally{Object.assign(camera,prior);camera.up=!!prior.up;renderWorld(state)}
}
function officeContent(s){
 const b=s.biz,r=b.today,n=network(s),w=powerUsage(s),p=calendar(s),c=b.branch
 const active=s.pcs.filter(v=>v.left&&!v.fault).length,empty=s.pcs.filter(ready).length
 const faults=s.pcs.filter(v=>v.fault||equipment(v).missing).length+Number(!!s.ps.broken)
 const due=b.debt+b.unpaid,quality=n.score>=85?'Lancar':n.score>=60?'Padat':'Lambat'
 const attention=b.debt?lineItem('Ada tunggakan '+rp(b.debt),cmd('tab','Tagihan',3),'Koneksi melambat sampai lunas.'):
  b.wear.router>=75||b.wear.ac>=75?lineItem('Servis fasilitas',cmd('tab','Inventaris',6),'Keausan router '+Math.floor(b.wear.router)+'% · AC '+Math.floor(b.wear.ac)+'%'):
  n.users>n.capacity?lineItem('Internet kelebihan beban',cmd('tab','Ganti paket',3),n.users+' pengguna untuk '+n.capacity+' slot ideal.'):
  s.cash<10000?lineItem('Kas menipis',cmd('tab','Kontrak cetak',9),'Ambil pekerjaan sampingan untuk memulihkan kas.'):''
 const floorStatus=(low,end)=>s.pcs.slice(low,end).map((v,i)=>lineItem(pcno(i+low)+' · '+(equipment(v).missing?'Kosong':types[equipment(v).tier]),
  v.fault?cmd('service','Servis'):v.id>=0?v.left?Math.ceil(v.left)+' dtk':cmd('clean','Bersihkan',i+low):
  cmd('power',v.off?'Nyalakan':'Matikan',i+low,!equipment(v).missing),v.off?'Mati':v.fault||(!v.left?v.id<0?'Kosong':'Kotor':guests[v.id%guests.length]))).join('')||'<p>Pasang PC lewat meja rakit.</p>'
 switch(officeTab){
 case 0:return metrics([['Saldo kas',rp(s.cash)],['Pendapatan hari ini',rp(gross(r))],['Laba operasional',rp(profit(r))],['Biaya hari ini',rp(expenses(r))],['Pelanggan hari ini',r.clients+r.branchCount],['Reputasi',s.rep+' / 100']])+
  (attention?card('Perlu perhatian',attention):'')+
  columns(card('Gang Melati · '+p.label,lineItem('PC aktif / siap',active+' / '+empty)+lineItem('Perangkat bermasalah',faults)+lineItem('Internet · '+quality,n.score+'%')+lineItem('Tagihan pukul 00.00',rp(due))),sevenDays(b))+
  card(levels[b.level-1],lineItem('Level '+b.level+' dari 8',cmd('tab','Target bisnis',8),requirements(s)[b.level-1]?.[0]||'Kelola dua lokasi dan adakan turnamen.'))+
  (b.history.length?card('Laporan terakhir',lineItem(dayName(b.history[0].day),cmd('report','Buka laporan',b.history[0].day),rp(profit(b.history[0])))):'')+branchPanel(s)
 case 1:return card('Antrean',lineItem(!isOpen(s)?'Tutup':s.arrive?'Dalam perjalanan':order(s).who+' · '+order(s).item,cmd('counter','Ke kasir'),s.auto?'Dini bertugas':'Kasir manual'))+
  columns(card('Lantai 01',floorStatus(0,6)),owns(s,'upper')?card('Lantai 02',floorStatus(6,10)+cmd('up','Naik tangga')):card('Ekspansi','Empat slot tambahan di lantai dua tersedia mulai level 6.'))+
  card('Pojok PS',lineItem(s.ps.broken?'Stik rusak':s.ps.left?Math.ceil(s.ps.left)+' detik lagi':s.ps.parts.length+' / 5 komponen',cmd('ps','Buka PS')))
 case 2:return dailyReport(b)
 case 3:return metrics([['Berjalan',rp(b.unpaid)],['Tunggakan',rp(b.debt)],['Daya saat ini',Object.values(w).reduce((a,v)=>a+v,0)+' W']])+
  card('Pelunasan otomatis setiap tengah malam',lineItem('Total '+rp(due),cmd('pay','Bayar '+rp(Math.min(s.cash,due)),'',!!due&&!!s.cash,'main'),'Sisa yang belum lunas mengurangi reputasi dan kualitas koneksi.'))+
  columns(card('Biaya hari ini',lineItem('Listrik',rp(r.power),'Rp1.100 per kWh')+lineItem('Internet',rp(r.net))+lineItem('Sewa',rp(r.rent))+lineItem('Upah',rp(r.salary))+lineItem('Bahan dan servis',rp(r.supplies+r.care))+lineItem('Cabang',rp(r.branchCost))),
  card('Meter listrik',Object.entries(w).map(([k,v])=>lineItem(({pc:'PC',monitor:'Monitor',fan:'Kipas',ac:'AC',lights:'Lampu',router:'Router',console:'Konsol',tv:'TV'})[k],v+' W')).join('')))+
  card('Internet · '+quality+' · '+n.users+' / '+n.capacity+' pengguna',plans.map(([name,speed,limit,score,cost],i)=>lineItem(name+' · '+speed+' Mbps',cmd('plan',b.plan===i?'Aktif':'Pilih',i,b.plan!==i),limit+' pengguna · '+score+'% stabil · '+rp(cost)+'/hari')).join(''))
 case 4:return metrics([['Kepuasan',Math.round(b.satisfaction)+'%'],['Okupansi PC',pct(r)],['Batal antre',r.lost]])+sevenDays(b)+card('Ulasan pelanggan',b.reviews.map(v=>lineItem(safeText(v.who)+' · H'+v.day,v.score+'/100',safeText(v.text))).join('')||'<p>Belum ada transaksi.</p>')
 case 5:return card('Tim Gang Melati','<p>Rp480 per jam buka, tambahan Rp240 setelah 8 jam. Bonus meningkatkan produktivitas selama 8 jam kerja.</p>')+
  staff.map(({name,role,fee,wage,unlock},i)=>card(name+' · '+role,lineItem(rp(wage)+' per tugas',s.hired[i]?b.xp[i]+' XP':cmd('hire','Rekrut '+rp(fee),i,s.peak>=unlock&&s.cash>=fee),s.hired[i]?b.hours[i].toFixed(1)+' jam · lembur '+Math.max(0,b.hours[i]-8).toFixed(1)+' jam · tugas '+((i&&dirty(s)>=6?13:5)-efficiency(s,i)).toFixed(1)+' dtk':'Pernah memiliki kas '+rp(unlock))+
   (s.hired[i]?group(cmd('bonus',b.bonus[i]?'Bonus aktif':'Bonus Rp4.500',i,!b.bonus[i]&&s.cash>=4500),i?'':cmd('auto',s.auto?'Kasir manual':'Tugaskan Dini')):''))).join('')+(c?branchPanel(s):'')
 case 6:return card('Peralatan',lineItem('PC terpasang',s.pcs.length+' / '+capacityOf(s))+group(cmd('bench','Meja rakit'),cmd('stock','Gudang'),cmd('service','Layanan PC')))+
  card('Jual suku cadang · 50% harga beli',s.stock.map((v,i)=>v?lineItem(components[Math.floor(i/3)]+' '+hardware[Math.floor(i/3)][i%3][0]+' × '+v,cmd('sell','Jual 1 · '+rp(unit(i)*.5),i)):'').join('')||'<p>Tidak ada suku cadang lepas.</p>')+
  card('Perawatan berkala',lineItem('AC · keausan '+Math.floor(b.wear.ac)+'%',cmd('maintain','Servis Rp16.000','ac',b.wear.ac>=20&&s.cash>=16000))+lineItem('Router · keausan '+Math.floor(b.wear.router)+'%',cmd('maintain','Servis Rp9.000','router',b.wear.router>=20&&s.cash>=9000))+'<p>Servis mulai 20%. Di atas 80% AC lebih boros dan kapasitas router turun.</p>')
 case 7:return upgradeList(s)
 case 8:return card('Level '+b.level+' · '+levels[b.level-1],'<p>Laba kumulatif '+rp(b.profit+profit(r))+' · kepuasan '+Math.round(b.satisfaction)+'% · '+s.rep+' reputasi</p>'+
  requirements(s).map(([title],i)=>lineItem((i+2)+' · '+levels[i+1],i+2<=b.level?'✓':i+1===b.level?'Berikutnya':'',title)).join(''))+
  card('Turnamen lokal · '+b.events+' sukses',lineItem('Layani 3 pesanan dalam 4 jam buka',cmd('event',b.event?b.held+' pesanan · '+Math.ceil(b.event)+' dtk':'Mulai Rp30.000','',b.level>=7&&s.rep>=65&&!b.event&&isOpen(s)&&s.cash>=30000),'Level 7 dan reputasi 65. Hadiah Rp42.000 dan bonus reputasi.'))+cmd('goals','Pencapaian dan hadiah')
 case 9:return card('Jadwal · '+(isOpen(s)?'Buka':'Tutup'),lineItem('Reguler 06.00–23.00',cmd('doors',b.closed?'Buka kembali':'Tutup & buat laporan','',true,'main'),'Penutupan manual berlaku sampai dibuka kembali.')+
  lineItem('Begadang 23.00–06.00',cmd('night',b.night?'Nonaktifkan':'Aktifkan'),'Paket malam 3 jam · upah lembur berlaku'))+
  card('Fasilitas',Object.entries(b.switches).map(([key,on])=>lineItem(({ac:'AC',lights:'Lampu',bar:'Bar',console:'Konsol dan TV',fan:'Kipas'})[key],cmd('toggle',on?'Matikan':'Nyalakan',key,key!=='console'||!s.ps.left))).join(''))+
  card('Pemulihan kas',lineItem('Kontrak cetak dokumen',cmd('job',b.job?'Tunggu '+Math.ceil(b.job)+' dtk':'Kerjakan +Rp5.000','',!b.job&&s.cash<10000),'Untuk saldo di bawah Rp10.000. Satu kontrak setiap 3 jam game.'))
 }
}
function officePage(reset=false){
 const s=state,b=s.biz,p=calendar(s),a=el('workarea'),scroll=reset?0:a.scrollTop
 el('clockLabel').textContent=p.weekday+' · M'+p.week+' · '+p.clock+'   /   '+(isOpen(s)?'Buka':'Tutup')
 if(reset){
  el('apps').innerHTML=apps.map((name,i)=>cmd('tab','<small>'+String(i+1).padStart(2,'0')+'</small>'+name,i)).join('')
  const selected=el('apps').children[officeTab]
  selected.setAttribute('aria-current','true');selected.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 const markup='<div class="office-head"><h1>'+apps[officeTab]+'</h1><em>Lv. '+b.level+'　·　'+rp(s.cash)+'</em></div>'+officeContent(s)
 if(markup!==a._html||reset){
  const focused=[...a.querySelectorAll('button')].indexOf(document.activeElement)
  a.innerHTML=markup;a._html=markup
  if(preview)renderPreview()
  if(!reset&&focused>=0)a.querySelectorAll('button')[focused]?.focus({preventScroll:true})
  a.scrollTop=scroll
 }
}
office?.addEventListener('click',e=>{
 const button=e.target.closest('button')
 if(!button||button.disabled)return
 const {do:action,key}=button.dataset,k=key!==''&&Number.isInteger(+key)?+key:key
 const s=state,b=s.biz
 if(action==='close'){closeOffice();return}
 if(action==='tab'||action==='report'){
  officeTab=action==='tab'?k:2;reportDay=action==='report'?k:0;preview='';officePage(true);return
 }
 if(action==='preview'){preview=k;officePage(true);return}
 if(['visit','up','bench','stock','goals','service','counter','ps'].includes(action)){
  closeOffice()
  if(action==='visit')walkToBay(0)
  else if(action==='up')visitUpper()
  else if(action==='counter')run('home')
  else run(action)
  return
 }
 let ok
 if(action==='auto'&&s.hired[0]){s.auto=!s.auto;s.autoTime=0;ok=true}
 else if(action==='hire')ok=hire(s,k)
 else if(action==='clean')ok=clean(s,k)
 else ok=manage(s,action,k)
 if(ok){
  fx('click');save()
  if(action==='doors'&&b.closed){officeTab=2;reportDay=-1;officePage(true);return}
 }
 officePage()
})
