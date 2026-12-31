import test from 'node:test'
import assert from 'node:assert/strict'
import {startBusiness,fresh,restore,charge,order,tick,profit,gross,expenses,manage,network,calendar,powerUsage,hire,ready,isOpen,repairPC,extendSession,snapshot,capacityOf,part,bundle,checkout,boot,deployPC} from '../src/core.js'
const game=(cash=20000)=>{
 const s=fresh()
 s.cash=s.peak=cash
 return startBusiness(s)
}
const again=s=>restore(JSON.stringify(s),null)
function advance(s,t){for(let j=0;j<Math.round(t*10);j++)tick(s,.1)}
function bill(s){
 const o=order(s)
 return charge(s,o.id,o.paid-o.price)
}
test('Migrasi v4 mempertahankan progres, jam, perangkat dan kas',()=>{
 const old=fresh()
 old.elapsed=22*14+11;old.clockOn=true;old.served=1;old.own=1
 const s=startBusiness(again(old))
 assert.equal(calendar(s).clock,'12.30')
 assert.equal(calendar(s).day,2)
 assert.deepEqual(s.pcs,old.pcs)
 assert.equal(s.cash,old.cash)
 assert.deepEqual(startBusiness(again(s)),s)
 s.biz.unpaid=-1;assert.equal(again(s),null)
})
test('Meter listrik membedakan mati, idle, aktif dan fasilitas',()=>{
 const s=game()
 assert.equal(powerUsage(s).pc,168)
 assert.ok(manage(s,'power',0));assert.ok(!ready(s.pcs[0]))
 assert.equal(powerUsage(s).pc,126)
 assert.ok(bill(s).ok)
 assert.equal(powerUsage(s).pc,277)
 assert.equal(manage(s,'power',1),false)
 assert.ok(manage(s,'toggle','ac'));assert.equal(powerUsage(s).ac,0)
 const expected=Object.values(powerUsage(s)).reduce((a,b)=>a+b,0)*1.1
 advance(s,22)
 assert.ok(Math.abs(s.biz.today.power-expected)<=1)
 assert.ok(Math.abs(s.biz.today.rent-1500)<=1)
})
test('Pergantian hari, jam buka, minggu dan buku kas tanpa potongan ganda',()=>{
 const s=game(500000)
 bill(s);advance(s,220)
 assert.equal(isOpen(s),false)
 assert.ok(s.biz.snapshot)
 const amount=s.biz.unpaid,initial=s.cash
 assert.ok(manage(s,'pay'));assert.equal(s.cash,initial-amount)
 const t=again(s)
 assert.ok(t);assert.equal(manage(t,'pay'),false)
 advance(t,22)
 assert.equal(t.biz.today.day,2)
 const r=t.biz.history[0]
 assert.equal(r.start+profit(r),r.end)
 assert.equal(r.paid,expenses(r))
 assert.equal(again(t).cash,t.cash)
 advance(t,132);assert.ok(isOpen(t))
 advance(t,22*(6*24-6))
 assert.equal(calendar(t).week,2);assert.equal(calendar(t).weekday,'Senin')
 assert.equal(t.biz.history.length,7);assert.ok(again(t))
})
test('Tunggakan tidak membuat saldo negatif dan kontrak memiliki batas',()=>{
 const s=game(0)
 manage(s,'doors');advance(s,242)
 assert.equal(s.cash,0);assert.ok(s.biz.debt>0)
 assert.equal(manage(s,'buy','floor'),false)
 assert.ok(manage(s,'job'));assert.equal(s.cash,5000)
 assert.equal(manage(again(s),'job'),false)
 manage(s,'pay');assert.equal(s.cash,0)
 assert.ok(manage(s,'doors'));assert.ok(bill(s).ok)
 assert.equal(s.cash,15000) // paket malam tiga jam
 s.pcs[0].fault='Panas';s.cash=0;assert.ok(repairPC(s,0));assert.equal(s.cash,0)
})
test('Kontribusi per perangkat hanya mengakui satu perpanjangan dan satu penggantian PSU',()=>{
 const s=game(50000)
 bill(s);advance(s,16)
 const before=s.biz.today.devices[0]
 assert.ok(extendSession(s,0));assert.ok(!extendSession(s,0))
 assert.equal(s.biz.today.devices[0],before+5000)
 assert.equal(s.biz.today.pc,10000)
 s.pcs[0].fault='PSU'
 assert.ok(repairPC(s,0));assert.ok(!repairPC(s,0))
 assert.equal(s.biz.today.care,10700)
 assert.ok(Math.abs(s.biz.today.devices[0]-(before+5000-10700))<.001)
 assert.ok(again(s))
})
test('Transaksi, laporan, laba, investasi dan penjualan stok satu kali',()=>{
 const s=game(500000)
 assert.ok(bill(s).ok);assert.equal(charge(s,0,5000).ok,false)
 assert.equal(manage(s,'buy','branch'),false)
 assert.ok(manage(s,'buy','floor'));assert.equal(manage(s,'buy','floor'),false)
 bundle(s,1);checkout(s)
 assert.ok(manage(s,'sell',1));assert.equal(manage(s,'sell',1),false)
 manage(s,'doors')
 const r=s.biz.snapshot
 assert.equal(gross(r),5000);assert.equal(profit(r),5000)
 assert.equal(s.cash,r.start+profit(r)-r.investment+r.resale)
 assert.ok(again(s))
})
test('Reputasi dan ulasan merujuk antrean, kembalian, jaringan dan kerusakan',()=>{
 const s=game(),best=game()
 charge(s,0,1);bill(s);bill(best)
 assert.ok(s.biz.satisfaction<best.biz.satisfaction)
 assert.match(s.biz.reviews[0].text,/Kembalian/)
 advance(s,80);assert.ok(s.lost>0)
 assert.ok(s.biz.reviews.some(v=>v.text.includes('antrean')))
 s.pcs.forEach(p=>p.left=5)
 assert.ok(network(s).score<92)
 manage(s,'plan',2);assert.equal(network(s).score,97)
})
test('Sesi malam, bonus, karyawan, gaji lembur dan cabang mandiri',()=>{
 const s=game(10000000);s.biz.level=8
 assert.ok(manage(s,'buy','branch'));assert.ok(!manage(s,'buy','branch'))
 bill(s);hire(s,0);hire(s,1)
 assert.ok(manage(s,'bonus',0));assert.ok(!manage(s,'bonus',0))
 manage(s,'night');advance(s,225)
 assert.ok(isOpen(s));assert.ok(s.biz.hours[1]>10)
 assert.ok(s.biz.xp.every(n=>n>0));assert.ok(s.biz.today.salary>s.wages+4500+9600)
 const c=s.biz.branch
 assert.ok(c.served>0&&c.cost>0&&c.gross>0)
 assert.equal(c.gross,s.biz.today.branchGross)
 const t=again(s)
 assert.ok(t);manage(t,'branch','staff');advance(t,120)
 assert.equal(t.biz.branch.served,c.served)
 assert.ok(t.biz.history[0].branchGross>0)
 assert.ok(t.biz.branch.cost>c.cost)
})
test('Ekspansi, rakitan PC 07, billing, teknisi, muat ulang dan Bimo',()=>{
 const s=game(6000000);s.biz.level=6
 assert.equal(capacityOf(s),6)
 assert.ok(manage(s,'buy','upper'));assert.equal(capacityOf(s),10)
 for(let i=0;i<3;i++){
  bundle(s,2);checkout(s)
  for(let k=0;k<5;k++)part(s,2)
  boot(s);assert.ok(deployPC(s))
 }
 hire(s,1);assert.equal(bill(s).i,6)
 advance(s,10);assert.equal(again(s).pcs[6].age,s.pcs[6].age)
 advance(s,40)
 assert.equal(s.pcs[6].id,-1);assert.equal(s.biz.xp[1],1);assert.ok(again(s))
})
test('Simulasi ekonomi dapat diulang setelah pemuatan dan rekonsiliasi',()=>{
 const s=game(200000)
 bill(s);hire(s,0);hire(s,1)
 advance(s,383)
 const t=again(s)
 for(const v of [s,t]){
  advance(v,800)
  for(const r of v.biz.history){
   assert.equal(r.end,r.start+profit(r)-r.investment)
  }
  assert.equal(snapshot(v).end,v.cash);assert.ok(v.cash>=0)
 }
 assert.deepEqual(t,s)
})
