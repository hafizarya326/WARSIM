import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bundle,swapPart,canRemove,polish,equipment,put,checkout,total,undoBuild,fresh,order,charge,vacancy,dirty,hire,clean,tick,restore,part,boot,spec,deployPC,repairPC,period,animate,buyPart,fixPad,claim,extendSession,milestones} from '../src/core.js'
function next(s){
 const {id,price,paid}=order(s)
 return charge(s,id,paid-price)
}
function play(s,seconds){for(let i=0;i<Math.round(seconds*20);i++) tick(s,.05)}
function four(s){
 for(let i=0;i<4;i++){assert.ok(next(s).ok);play(s,4.25)}
}
test('Kas awal, 4 PC dan transaksi pertama',()=>{
 const s=fresh()
 assert.equal(s.cash,20000);assert.equal(s.pcs.length,4)
 assert.equal(order(s).paid,10000);assert.equal(order(s).price,5000)
 assert.ok(charge(s,0,5000).ok)
 assert.equal(s.cash,25000);assert.equal(s.pcs[0].id,0)
})
test('Kembalian kurang atau berlebih tidak mengubah kas maupun kursi',()=>{
 const s=fresh()
 for(const n of [-5000,0,1000,6000,10000])assert.equal(charge(s,0,n).ok,false)
 assert.deepEqual(s,fresh())
})
test('Tidak bisa memproses dua kali atau menjual kepada pelanggan yang belum sampai',()=>{
 const s=fresh()
 assert.ok(next(s).ok)
 assert.ok(!next(s).ok)
 play(s,5);assert.ok(!charge(s,0,5000).ok);assert.equal(s.cash,25000)
 assert.ok(charge(s,1,7000).ok);assert.equal(s.cash,38000)
})
test('Pembayaran pas tidak membutuhkan kembalian',()=>{
 const s=fresh();s.served=8;assert.equal(order(s).price,order(s).paid);assert.ok(charge(s,8,0).ok)
})
test('Kasir hanya dapat direkrut setelah menyentuh Rp60.000 dan biaya berlaku sekali',()=>{
 const s=fresh();assert.ok(!hire(s,0));four(s);assert.equal(s.peak,65000)
 assert.ok(hire(s,0));assert.ok(!hire(s,0));assert.equal(s.cash,35000);assert.ok(s.auto)
})
test('Meja penuh menghentikan antrean sampai ada kursi yang bersih',()=>{
 const s=fresh();four(s)
 assert.equal(vacancy(s),-1);assert.ok(!next(s).ok);assert.ok(!clean(s,0))
 play(s,15);assert.equal(dirty(s),0);assert.ok(!next(s).ok)
 assert.ok(clean(s,0));assert.ok(!clean(s,0));assert.ok(next(s).ok)
})
test('Dini menerima transaksi bersih setelah memotong upah',()=>{
 const s=fresh();four(s);hire(s,0);play(s,12)
 assert.equal(s.served,4);assert.ok(clean(s,0));play(s,5.25)
 assert.equal(s.cash,50000);assert.equal(s.wages,2000);assert.equal(s.own,4);assert.equal(s.served,5)
})
test('Rekrut Bimo dari hasil kerja Dini, lalu kedua pegawai merawat bisnis',()=>{
 const s=fresh();four(s);hire(s,0);assert.ok(!hire(s,1))
 for(let t=0;t<6000&&s.peak<125000;t++){tick(s,.05);if(dirty(s)>=0)clean(s,dirty(s))}
 assert.ok(hire(s,1));const a=structuredClone(s)
 play(s,210)
 assert.ok(s.cleaned>a.cleaned);assert.ok(s.served>a.served)
 assert.equal(s.wages-a.wages,(s.served-a.served)*2000+(s.cleaned-a.cleaned)*1000)
 assert.ok(s.cash>a.cash);assert.equal(s.own,4)
})
function buy(s,parts){
 parts.forEach((t,i)=>assert.ok(put(s,3*i+t,1)))
 return checkout(s)
}
function build(s,t=1){
 if(!buy(s,Array(5).fill(t)))return false
 for(let i=0;i<5;i++)assert.ok(part(s,t))
 assert.ok(boot(s));return deployPC(s)
}
test('Investasi berhenti di 6 PC, keranjang bisa disimpan sampai kas cukup',()=>{
 const s=fresh();assert.ok(!build(s));s.cash=s.peak=150000
 assert.ok(checkout(s));for(let i=0;i<5;i++)part(s,1)
 assert.ok(boot(s));assert.ok(deployPC(s));assert.ok(build(s));assert.equal(s.cash,60000)
 assert.ok(!build(s));assert.equal(s.pcs.length,6);assert.equal(s.cash,15000);assert.ok(undoBuild(s,true));assert.equal(total(s.stock),45000)
})
test('Simpanan sah dipulihkan, data rusak kembali ke kondisi awal',()=>{
 const s=fresh();four(s);hire(s,0)
 assert.deepEqual(restore(JSON.stringify(s)),s)
 for(const str of ['broken','{}',JSON.stringify({...s,cash:-10}),JSON.stringify({...s,pcs:[]})])assert.deepEqual(restore(str),fresh())
})
test('Lebih dari 100 transaksi otomatis dengan servis pemain tanpa kas negatif atau biaya ganda',()=>{
 const s=fresh();four(s);hire(s,0);s.cash=s.peak=200000;hire(s,1)
 let total=s.cash
 for(let i=0;i<40000;i++){
  const n=s.served,fee=s.wages,price=order(s).price
  tick(s,.05)
  s.pcs.forEach((p,j)=>{if(p.fault)repairPC(s,j)})
  total+=(s.served-n)*price-(s.wages-fee)
  assert.equal(s.cash,total);assert.ok(s.cash>=0)
 }
 assert.ok(s.served>100)
})
test('Tiga rakitan memakai tarif sebenarnya untuk transaksi pertama',()=>{
 for(const [t,bill,rate] of [[0,30000,4000],[1,45000,5000],[2,75000,8000]]){
  const s=fresh();s.cash=s.peak=90000
  assert.ok(build(s,t));assert.equal(s.cash,90000-bill)
  assert.equal(order(s).price,rate);assert.equal(order(s).i,4)
  assert.equal(spec(s.pcs[4].parts).weak,false)
  assert.ok(next(s).ok);assert.equal(s.cash,90000-bill+rate)
 }
})
test('Tes nyala wajib dan tidak boleh mengganti PC yang sedang dipakai',()=>{
 const s=fresh();s.cash=s.peak=90000;next(s)
 assert.ok(!part(s,4));assert.ok(!boot(s));assert.ok(!deployPC(s))
 assert.ok(buy(s,[1,1,1,1,1]));for(let i=0;i<5;i++)part(s,1)
 assert.ok(!part(s,0));assert.ok(!deployPC(s));assert.ok(boot(s))
 s.assembly.at=0;assert.ok(!deployPC(s));assert.equal(s.cash,50000)
 s.assembly.at=1;assert.ok(deployPC(s));assert.equal(s.pcs.length,4)
})
test('PSU kurang daya menghentikan sisa waktu, servis satu kali, ada opsi saat kas seret',()=>{
 for(const initial of [69000,100000]){
  const s=fresh();s.cash=s.peak=initial
  assert.ok(buy(s,[2,2,2,2,0]))
  for(const t of [2,2,2,2,0])part(s,t)
  assert.deepEqual(boot(s),{bill:69000,draw:338,watts:150,tier:2,rate:8000,weak:true})
  assert.ok(deployPC(s));assert.ok(next(s).ok);play(s,7)
  const p=s.pcs[4],left=p.left
  assert.equal(p.fault,'PSU');play(s,8);assert.equal(p.left,left)
  const cash=s.cash;assert.ok(repairPC(s,4));assert.ok(!repairPC(s,4))
  assert.equal(s.cash,cash-(initial===69000?0:10000))
  assert.ok(!equipment(p).weak);assert.equal(!!p.limited,initial===69000);play(s,2);assert.ok(p.left<left)
 }
})
test('Panas pada sesi kelima memerlukan servis satu kali',()=>{
 const s=fresh(),p=s.pcs[0];p.uses=4;next(s);play(s,10)
 assert.equal(p.fault,'Panas');assert.ok(repairPC(s,0));play(s,21)
 assert.equal(p.fault,'');assert.equal(p.left,0);assert.equal(s.repairs,1)
})
test('Tambah satu jam saat diminta, tarif tidak digandakan',()=>{
 const s=fresh();next(s);assert.ok(!extendSession(s,0));play(s,17)
 const p=s.pcs[0],left=p.left;assert.ok(p.ask);assert.ok(extendSession(s,0))
 assert.equal(p.left,left+22);assert.equal(s.cash,30000);assert.ok(!extendSession(s,0))
 play(s,32);assert.equal(s.extensions,1);assert.equal(s.earned,10000)
})
function completeKit(s){
 s.cash=s.peak=145000
 for(let i=0;i<5;i++){assert.ok(!order(s).pair);assert.ok(buyPart(s,i));assert.ok(!buyPart(s,i))}
 assert.equal(s.cash,0);assert.ok(order(s).pair)
}
test('Dua pemain, Rp12.000 per laga dan stik macet dijeda sampai 3 langkah servis',()=>{
 const s=fresh();assert.ok(!buyPart(s,0));completeKit(s)
 assert.ok(!charge(s,0,7000).ok);assert.ok(next(s).ok);assert.equal(s.cash,12000)
 assert.equal(s.ps.id,0);assert.equal(s.ps.left,37);assert.equal(s.pcs[0].id,-1)
 play(s,38);assert.equal(s.ps.games,1);assert.equal(s.exits.filter(e=>e.pad).length,2)
 assert.ok(order(s).pair);assert.ok(next(s).ok);play(s,17);assert.equal(s.ps.broken,1)
 const left=s.ps.left;play(s,10);assert.equal(s.ps.left,left);assert.ok(!fixPad(s,2))
 assert.ok(fixPad(s,0));assert.ok(!fixPad(s,0));assert.ok(fixPad(s,1))
 const restored=restore(JSON.stringify(s));assert.deepEqual(restored,s)
 assert.ok(fixPad(restored,2));assert.equal(restored.ps.broken,0);play(restored,22)
 assert.equal(restored.ps.games,2);assert.equal(restored.repairs,1)
})
test('Pengunjung pergi setelah waktu tunggu habis. Langganan lebih sabar',()=>{
 const s=fresh();play(s,80);assert.equal(s.lost,0)
 next(s);play(s,34);assert.equal(s.lost,1);assert.equal(s.rep,48);assert.equal(s.exits.at(-1).skip,true)
 s.lost=10;s.arrive=0;assert.ok(next(s).ok)
 assert.ok(order(s).regular);assert.equal(s.patience,41)
})
test('Waktu ramai dan pesanan begadang mengikuti jam buka harian',()=>{
 const s=fresh();assert.equal(period(s).label,'Pulang sekolah');next(s);assert.equal(s.arrive,4.2)
 s.elapsed=4*22;assert.ok(!period(s).rush);s.arrive=0;next(s);assert.equal(s.arrive,6.6)
 s.elapsed=8*22;assert.equal(period(s).label,'Begadang');assert.equal(order(s).item,'Begadang 3 jam')
 s.elapsed=11*22;assert.equal(period(s).clock,'00.00');assert.ok(period(s).night)
 s.elapsed=13*22;assert.equal(period(s).day,2);assert.equal(period(s).clock,'11.00')
})
test('Saat bayar karakter tetap bergerak, jam sewa, antrean dan upah tetap',()=>{
 const s=fresh();next(s);s.exits.push({id:1,x:0,z:3,t:.1})
 const before=structuredClone(s);animate(s,2)
 assert.equal(s.pcs[0].age,2);assert.equal(s.exits[0].t,2.1);assert.equal(s.entry,2)
 assert.equal(s.pcs[0].left,before.pcs[0].left)
 for(const key of ['arrive','elapsed','patience','wages','served','cash'])assert.equal(s[key],before[key])
})
test('Tujuh target, bonus sekali dan target terakhir mengharuskan dua syarat',()=>{
 const s=fresh();assert.ok(!claim(s,0));four(s)
 assert.equal(milestones(s).length,7);assert.ok(claim(s,0));assert.ok(!claim(s,0));assert.equal(s.cash,70000)
 s.served=49;s.ps.games=10;assert.ok(!claim(s,6));s.served=50;s.ps.games=9;assert.ok(!claim(s,6))
 s.ps.games=10;assert.ok(claim(s,6));assert.ok(!claim(s,6))
})
test('Migrasi dari v2 membawa kas, sesi, dan karyawan tanpa mengubah data asal',()=>{
 const s=fresh();four(s);hire(s,0)
 const orig=Object.fromEntries(['cash','peak','served','own','hired','auto','wages','cleaned','arrive','autoTime','janitor'].map(k=>[k,s[k]]))
 orig.v=2;orig.pcs=s.pcs.map(({id,left})=>({id,left}))
 const saved=restore(JSON.stringify(orig))
 assert.equal(orig.v,2);assert.equal(saved.v,4);assert.equal(saved.cash,35000)
 assert.equal(saved.auto,true);assert.equal(saved.pcs[0].left,orig.pcs[0].left)
 assert.equal(saved.visits[0],1);assert.equal(spec(saved.pcs[0].parts).tier,1)
 assert.deepEqual(restore(JSON.stringify(saved)),saved)
})
test('Data PS dan rakitan rusak ditolak',()=>{
 const s=fresh();next(s);s.ps.parts=[0,0];assert.deepEqual(restore(JSON.stringify(s)),fresh())
 s.ps.parts=[0];s.assembly.parts=[0,-1,2];assert.deepEqual(restore(JSON.stringify(s)),fresh())
})
test('Tujuh target dapat diselesaikan dari modal awal bersama Dini dan Bimo',()=>{
 const s=fresh();four(s);assert.ok(hire(s,0))
 for(let j=0;j<20000&&s.bonus!==127;j++){
  tick(s,.1)
  for(let i=0;i<s.pcs.length;i++){
   const p=s.pcs[i]
   if(p.fault)repairPC(s,i)
   if(p.ask)extendSession(s,i)
   if(!s.hired[1]&&p.id>=0&&!p.left)clean(s,i)
  }
  if(!s.hired[1])hire(s,1)
  else if(s.built===0&&s.cash>=75000)build(s,2)
  else if(s.built>0&&s.ps.parts.length<5&&s.cash>=145000){
   for(let i=0;i<5;i++)assert.ok(buyPart(s,i))
  }
  if(s.ps.broken)fixPad(s,s.ps.step)
  for(let i=0;i<7;i++)claim(s,i)
  if(j%500===0)assert.deepEqual(restore(JSON.stringify(s)),s)
 }
 assert.equal(s.bonus,127);assert.ok(s.ps.games>=10);assert.ok(s.hired.every(Boolean))
 assert.equal(s.cash,20000+s.earned-s.wages-30000-45000-75000-145000+195000)
})
test('Stok kosong, keranjang, pembayaran tunggal dan pengembalian barang',()=>{
 const s=fresh();assert.ok(!part(s,0));assert.ok(!put(s,-1,1));assert.ok(!put(s,20,1));assert.ok(!put(s,0,-1))
 assert.ok(put(s,0,3));assert.ok(!checkout(s));assert.equal(s.cash,20000);assert.equal(s.cart[0],3)
 assert.ok(put(s,0,-2));assert.ok(checkout(s));assert.equal(s.stock[0],1);assert.ok(!checkout(s));assert.equal(s.cash,11000)
 assert.ok(part(s,0));assert.ok(!part(s,0));assert.equal(s.stock[0],0)
 assert.ok(undoBuild(s,true));assert.ok(!undoBuild(s,true));assert.equal(s.stock[0],1)
 assert.deepEqual(restore(JSON.stringify(s)),s)
})
test('Migrasi v3 memindahkan rakitan belum dibayar ke keranjang',()=>{
 const s=fresh();four(s);hire(s,0)
 s.v=3;delete s.cart;delete s.stock;delete s.spent
 s.assembly.parts=[2,2,2,2,2];s.assembly.post=true
 const r=restore(JSON.stringify(s))
 assert.equal(r.v,4);assert.equal(r.served,4);assert.equal(r.auto,true);assert.equal(r.cash,35000)
 assert.equal(total(r.cart),75000);assert.equal(total(r.stock),0);assert.ok(!deployPC(r))
})
test('Modal kembali dalam 8, 9, 10 jam bulat sebelum biaya kerja dan stok tidak didebit ganda',()=>{
 for(const [t,cash,h] of [[0,30000,8],[1,45000,9],[2,75000,10]]){
  const s=fresh();s.cash=s.peak=cash;assert.ok(bundle(s,t));assert.equal(total(s.cart),cash)
  const other=Math.max(...[1,3,4].map(i=>{const a=Array(15).fill(0);a[3*i+t]=1;return total(a)}))
  for(const j of [0,2]){const a=Array(15).fill(0);a[3*j+t]=1;assert.ok(total(a)>other)}
  assert.ok(checkout(s));assert.equal(s.cash,0)
  for(let i=0;i<5;i++)assert.ok(part(s,t))
  assert.equal(Math.ceil(cash/boot(s).rate),h);assert.ok(deployPC(s));assert.equal(s.cash,0);assert.equal(total(s.stock),0)
  assert.ok(next(s).ok);assert.ok(s.cash>0)
 }
})
test('PC terakhir tetap utuh, dapat menghasilkan uang ketika kas nol, suku cadang tak dapat digandakan',()=>{
 const s=fresh();s.cash=0
 for(const i of [0,1,2])for(let j=0;j<5;j++)assert.ok(swapPart(s,i,j,-1))
 assert.equal(total(s.stock),135000);assert.equal(canRemove(s,3),false);assert.equal(swapPart(s,3,0,-1),false)
 const r=restore(JSON.stringify(s));assert.deepEqual(r,s);assert.ok(next(r).ok);assert.equal(r.cash,5000)
 assert.ok(!swapPart(r,3,0,-1));assert.ok(!polish(r,3,0))
 for(let j=0;j<5;j++)assert.ok(swapPart(r,1,j,1))
 assert.ok(!swapPart(r,1,0,1));assert.equal(total(r.stock),90000);assert.equal(r.pcs[1].power,4.2)
})
test('Debu, perbaikan komponen, penggantian ke kelas lebih tinggi serta penurunan kelas',()=>{
 const s=fresh();next(s);play(s,28);clean(s,0)
 assert.ok(s.pcs[0].dust[2]>0);assert.ok(polish(s,0,2));assert.equal(s.pcs[0].dust[2],0)
 assert.ok(!swapPart(s,0,0,2));s.cash=s.peak=75000;bundle(s,2);checkout(s)
 for(let j=0;j<5;j++)assert.ok(swapPart(s,0,j,2))
 assert.equal(total(s.stock),45000);assert.equal(equipment(s.pcs[0]).rate,8000)
 assert.ok(swapPart(s,0,1,1));assert.equal(equipment(s.pcs[0]).rate,5000);assert.equal(s.stock[5],1)
})
test('PSU lemah bisa diganti dari gudang, PSU lama dapat digunakan kembali',()=>{
 const s=fresh();s.cash=s.peak=79000;buy(s,[2,2,2,2,0]);put(s,14,1);checkout(s)
 for(const n of [2,2,2,2,0])part(s,n);boot(s);deployPC(s);next(s);play(s,8)
 assert.equal(s.cash,8000);assert.ok(repairPC(s,4));assert.equal(s.cash,8000);assert.equal(s.stock[14],0);assert.equal(s.stock[12],1)
 assert.equal(equipment(s.pcs[4]).rate,8000)
})
test('Simpanan v4 terpotong atau memiliki jumlah stok negatif ditolak',()=>{
 const s=fresh();s.stock[0]=-2;assert.equal(restore(JSON.stringify(s),null),null)
 s.stock[0]=0;s.pcs[1].dust=[];assert.equal(restore(JSON.stringify(s),null),null)
})
