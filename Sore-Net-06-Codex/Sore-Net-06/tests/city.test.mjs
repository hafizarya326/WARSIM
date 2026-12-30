import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const src=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8')
function sample(){
 const api=Function(`
 const probe={start:0},camera={x:0,z:0,yaw:0},studio={},lowSpec=false
 const {sin,cos,PI}=Math
 let time=0
 const localStorage={getItem:()=>null}
 `+['core','lighting','options','district','city','audio'].map(name=>src(name).replace(/^export \{.*$/gm,'')).join('\n')+`
 return {fresh,wetness,districtBlock,traffic,trafficFrame,acoustic,camera,
  advance:(s,t,dt)=>{time=t;advanceStreet(s,dt);return approaching(s)}}
 `)
 return api()
}
test('Hujan menguat dan reda tanpa lonjakan saat berganti siklus',()=>{
 const {wetness}=sample()
 assert.deepEqual([0,48,56,86,99,187,249].map(wetness),[0,0,1,1,0,0,1])
 for(let t=0;t<200;t+=.1)assert.ok(Math.abs(wetness(t)-wetness(t+.1))<.02)
})
test('Dua lajur menggunakan ulang kendaraan dan berjarak saat berhenti di zebra cross',()=>{
 const {traffic,trafficFrame}=sample(),pool=traffic.slice()
 assert.deepEqual([0,1,2].map(n=>trafficFrame(0,n)),[2,4,6])
 let stopped=0
 for(let t=0;t<28;t+=.1){
  trafficFrame(t,2)
  for(const [i,v] of traffic.entries()){
   assert.equal(v,pool[i]);assert.ok(v.speed>=0&&v.speed<=5.6)
   if(!v.speed)stopped++
   if(i>=2)assert.ok(Math.abs(traffic[i-2].x-v.x)>5.99)
  }
 }
 assert.ok(stopped>300)
})
test('Pengendara mengerem, parkir dan bergabung dengan satu nomor antrean tanpa mutasi ekonomi',()=>{
 const {fresh,advance}=sample(),s=fresh(),initial=JSON.stringify(s)
 assert.ok(advance(s,0,.05).speed>0)
 const parked=advance(s,7,.05)
 assert.ok(Math.abs(parked.x+2.08)<.01&&Math.abs(parked.z-16.7)<.01)
 assert.equal(parked.speed,0)
 const waiting=advance(s,12,.05)
 assert.equal(waiting.boarded,false);assert.equal(JSON.stringify(s),initial)
 const id=waiting.id
 s.served++
 const joined=advance(s,13,.05)
 assert.equal(joined.boarded,true);assert.equal(joined.id,id)
 assert.equal(s.cash,20000);assert.equal(s.served,1)
})
test('Marka parkir, penyekat ruko dan etalase memblokir pemain. Lima lorong masuk terbuka',()=>{
 const {districtBlock}=sample()
 assert.ok(districtBlock(-4.36,16.7))
 for(let i=0;i<5;i++){
  const x=i*8-4
  assert.ok(districtBlock(x-3.9,35));assert.ok(districtBlock(x,37))
  for(let z=32.5;z<36;z+=.1)assert.equal(districtBlock(x,z),false)
 }
})
test('Audio mengikuti arah kamera, meredup terhadap jarak dan dinding, lalu senyap di luar jangkauan',()=>{
 const {acoustic,camera}=sample()
 const near=acoustic(1,0)
 assert.ok(near.pan>.8)
 camera.yaw=Math.PI
 assert.ok(acoustic(1,0).pan<-.8)
 assert.ok(near.gain>acoustic(4,0).gain)
 camera.z=11.6
 assert.ok(acoustic(0,10.6).gain>3*acoustic(0,12.6).gain)
 assert.equal(acoustic(30,11.6).gain,0)
})
