import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {buyPart,fixPad,fresh,order,charge,spec,bundle,checkout,swapPart,part,boot,deployPC,undoBuild,tick,restore,maintain,matchState,telemetry,polish} from '../src/core.js'
const local=file=>readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8').replace(/^export \{.*$/gm,'')
const {goalsAt,ballPath,partPose}=Function(['core','navigation','football','chassis'].map(local).join('\n')+'\nconst {sin,cos,PI}=Math;return {goalsAt,ballPath,partPose}')()
const sumStock=s=>{
 const n=[...s.stock]
 for(const p of [...s.pcs,s.assembly])p.parts.forEach((tier,i)=>{if(tier>=0)n[3*i+tier]++})
 return n
}
test('Semua 15 jenis komponen tetap seimbang saat pindah gudang, bongkar, ganti dan pasang PC',()=>{
 const s=fresh()
 s.cash=s.peak=150000
 for(const [t,bill,rate,draw] of [[0,30000,4000,123],[1,45000,5000,193],[2,75000,8000,338]]){
  const specPC=spec(Array(5).fill(t))
  assert.deepEqual([specPC.bill,specPC.rate,specPC.draw],[bill,rate,draw])
  assert.ok(bundle(s,t))
 }
 assert.ok(checkout(s));assert.ok(!checkout(s))
 const expected=sumStock(s)
 for(const t of [2,0,1]){
  for(let j=0;j<5;j++){
   assert.ok(swapPart(s,1,j,t))
   assert.ok(!swapPart(s,1,j,t))
   assert.ok(swapPart(s,1,j,-1))
   assert.ok(!swapPart(s,1,j,-1))
   assert.ok(swapPart(s,1,j,t))
   if(t!==1)assert.equal(part(s,t),false)
   assert.ok(swapPart(s,1,j,-1))
   assert.deepEqual(sumStock(s),expected)
   assert.ok(part(s,t));assert.deepEqual(sumStock(s),expected)
  }
  if(t===2){assert.ok(undoBuild(s,true));assert.ok(!undoBuild(s,true))}
  else{
   s.assembly.at=2
   assert.equal(deployPC(s),false);assert.ok(boot(s))
   assert.equal(deployPC(s),true);assert.equal(deployPC(s),false)
  }
  assert.deepEqual(sumStock(restore(JSON.stringify(s),null)),expected)
  assert.equal(s.cash,0)
 }
})
test('Perawatan terukur, disimpan dan tidak dapat dilakukan saat disewa',()=>{
 const s=fresh(),p=s.pcs[0]
 assert.equal(telemetry(p).paste,100)
 assert.ok(charge(s,0,5000).ok)
 assert.equal(telemetry(p).watts,193)
 assert.equal(telemetry(p).paste,89)
 assert.ok(!maintain(p,'paste')&&!maintain(p,'cables')&&!polish(s,0,2))
 for(let k=0;k<540;k++)tick(s,.05)
 const other=s.pcs[1]
 Object.assign(other,{paste:34,dust:[70,20,15,15,10]})
 const start=telemetry(other).temperature
 assert.ok(maintain(other,'paste'));assert.ok(maintain(other,'cables'))
 assert.ok(!maintain(other,'cables'));assert.ok(polish(s,1,0))
 assert.ok(telemetry(other).temperature<start)
 assert.equal(s.cash,25000)
 assert.deepEqual(restore(JSON.stringify(s),null),s)
 for(const bad of [{paste:101},{paste:-1},{cabled:1}]){const a=structuredClone(s);Object.assign(a.pcs[1],bad);assert.equal(restore(JSON.stringify(a),null),null)}
})
test('Gol memerlukan bola melintasi garis, skor dan pemenang mengikuti jam laga',()=>{
 for(let n=0;n<2;n++){
  for(const [i,t] of goalsAt.entries()){
   const before=matchState(t-.02,n),at=matchState(t,n)
   assert.ok(Math.abs(ballPath(before)[0])<52.5)
   const [x,y,h]=ballPath(at)
   assert.ok(Math.abs(x)>52.5&&Math.abs(y)<3.66&&h<2.44)
   assert.equal(at.goal,x>0?0:1)
   assert.equal(at.score[0]+at.score[1],i+1)
   assert.ok(matchState(t+.6,n).excitement>.9)
  }
  const final=matchState(36.9,n)
  assert.equal(final.score[n],2);assert.equal(final.score[1-n],1)
 }
})
test('Dua pembelian stik, satu tiket berdua, servis dan muat ulang tanpa tagihan ganda',()=>{
 const s=fresh()
 s.cash=s.peak=145000
 for(let i=0;i<5;i++){assert.ok(buyPart(s,i));assert.ok(!buyPart(s,i));assert.ok(!buyPart(s,String(i)))}
 assert.equal(s.cash,0)
 s.ps.games=1
 const {id}=order(s)
 assert.ok(charge(s,id,8000).ok);assert.ok(!charge(s,id,8000).ok)
 for(let i=0;i<170;i++)tick(s,.1)
 assert.equal(s.ps.broken,1)
 const before=s.ps.left
 for(let i=0;i<60;i++)tick(s,.1)
 const r=restore(JSON.stringify(s),null)
 assert.equal(r.ps.left,before)
 for(let j=0;j<3;j++){assert.ok(fixPad(r,j));assert.ok(!fixPad(r,j))}
 for(let i=0;i<220;i++)tick(r,.1)
 assert.deepEqual([r.cash,r.served,r.repairs,r.ps.games],[12000,1,1,2])
})
test('Lima titik pemasangan kembali ke posisi soket setelah urai dan pemasangan',()=>{
 for(let j=0;j<5;j++){
  const pose=partPose(j,0)
  assert.ok(partPose(j,1)[2]<pose[2])
  assert.ok(partPose(j,0,{j,distance:.35})[2]<pose[2])
  assert.deepEqual(partPose(j,0,{j,distance:0}),pose)
 }
})

