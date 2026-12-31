let loadCandidate=null,backupInfo=''
function stageSave(raw){
 const s=restore(raw,null)
 loadCandidate=s
 backupInfo=s?'Siap dimuat  •  '+rp(s.cash)+'  /  '+s.served+' transaksi':'Data tidak valid. Progres aktif tetap aman.'
 drawHud()
}
function backupAction(id){
 if(id==='backup'){
  openMode('backup');loadCandidate=null;backupInfo='';return true
 }
 if(mode!=='backup')return false
 if(id==='exportSave'){
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}))
  a.href=url;a.download='Sore-Net-simpanan.json';a.click()
  setTimeout(()=>URL.revokeObjectURL(url),5000)
 }else if(id==='chooseSave'){
  const f=document.createElement('input')
  f.type='file';f.accept='.json,application/json'
  f.onchange=async()=>{
   try{
    if(!f.files?.length)return
    const file=f.files[0],raw=file.size<=131072?await file.text():''
    if(mode==='backup')stageSave(raw)
   }catch{if(mode==='backup')stageSave(null)}
   finally{f.remove()}
  }
  f.hidden=true;document.body.appendChild(f)
  f.addEventListener('cancel',()=>f.remove(),{once:true})
  f.click()
 }else if(id==='legacySave'){
  try{stageSave(localStorage.getItem('sorenet-3d-v3')||localStorage.getItem('sorenet-3d-v2'))}catch{stageSave(null)}
 }else if(id==='confirmSave'&&loadCandidate){
  state=startBusiness(loadCandidate);loadCandidate=null;passEnd=0;home();openMode('room');note('Simpanan dimuat.');save()
 }else return false
 return true
}
function backupPanel(){
 const end=panel(403,445)
 text('Simpanan',19,30,24,milk)
 button('pause','×',348,10,40,38,coal,milk)
 text('Aktif   /   '+rp(state.cash)+'    •    '+state.served+' transaksi',20,69,16,aqua,'left',365)
 text('Cadangkan progres sebelum menggantinya.',20,96,14,muted,'left',365)
 button('exportSave','Unduh cadangan JSON',17,120,369,46,aqua)
 button('chooseSave','Pilih berkas JSON',17,178,369,46,coal,milk)
 let old=false
 try{old=!!(localStorage.getItem('sorenet-3d-v3')||localStorage.getItem('sorenet-3d-v2'))}catch{}
 button('legacySave',old?'Pilih simpanan v0.3 / v0.2':'Simpanan lama tidak ditemukan',17,235,369,46,coal,milk,old)
 text(backupInfo||'Berkas harus berasal dari game Sore.net.',19,318,15,loadCandidate?gold:muted,'left',366)
 text(loadCandidate?'Konfirmasi akan mengganti progres aktif.':'',19,343,14,peach,'left',365)
 button('confirmSave','Muat dan ganti progres',17,376,369,49,gold,deep,!!loadCandidate)
 end()
}
