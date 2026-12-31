import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {normalizePrefs,capabilities,presets} from '../src/options.js'
import {profiles} from '../src/lighting.js'
import {fresh,restore,charge,order,hire,checkout,bundle} from '../src/core.js'

const fast={...capabilities(true,4,8192,8,8,false),msaa:true}
test('Auto Detect memilih batas awal dan hanya mengizinkan Ultra pada GPU yang memenuhi syarat',()=>{
 assert.equal(fast.auto,'medium')
 assert.ok(fast.ultra)
 for(const [args,auto] of [
  [[false,8,16384,12,8,false],'potato'],
  [[true,4,8192,8,8,true],'low'],
  [[true,4,8192,4,4,false],'low'],
  [[true,2,4096,8,8,false],'medium']
 ]){
  const caps=capabilities(...args)
  assert.equal(caps.auto,auto);assert.equal(caps.ultra,false)
  assert.equal(normalizePrefs({preset:'ultra'},caps).resolved,auto)
 }
})
test('Setiap preset memiliki anggaran piksel, nilai panel valid dan batas frame yang sama dengan profil',()=>{
 for(const [preset,values] of Object.entries(presets)){
  const options=normalizePrefs({preset},fast)
  assert.equal(options.resolved,preset)
  for(const [key,value] of Object.entries(values))assert.equal(options[key],value)
  assert.ok(profiles[preset].pixels>0)
  assert.equal(profiles[preset].fps,options.fps)
 }
})
test('Preferensi rusak tidak merusak dimensi, anggaran render, kontrol atau suara',()=>{
 const a=normalizePrefs({preset:'constructor',volume:-1,sensitivity:0,custom:{scale:3000,fps:0,aa:19,density:'2',bloom:0}},fast)
 assert.deepEqual(a,normalizePrefs(null,fast))
 assert.deepEqual(normalizePrefs({preset:{toString:null}},fast),normalizePrefs(null,fast))
 const b=normalizePrefs({preset:'high',custom:{aa:2,bloom:false,shadow:4,scale:75,fps:24},volume:0,sensitivity:125},{auto:'low'})
 assert.deepEqual([b.aa,b.shadow,b.bloom,b.scale,b.fps,b.volume,b.sensitivity],[1,3,false,75,24,0,125])
})
test('Saldo nol memblokir perekrutan dan keranjang, kemudian pulih dari transaksi tunai',()=>{
 const s=fresh();s.cash=0;s.peak=150000
 assert.ok(bundle(s,2))
 const before=structuredClone(s)
 assert.equal(hire(s,0),false);assert.equal(checkout(s),false)
 assert.deepEqual(s,before)
 const {id,paid,price}=order(s)
 assert.equal(charge(s,id,paid-price).ok,true)
 assert.equal(charge(s,id,paid-price).ok,false)
 assert.equal(s.cash,5000)
})
test('Impor menolak nomor pengunjung pecahan dan waktu animasi yang tidak valid',()=>{
 for(const corrupt of [s=>s.exits.push({x:0,z:0,id:.25,t:0}),s=>s.pcs[0].age='rusak',s=>s.gap=-1]){
  const s=fresh();corrupt(s)
  assert.equal(restore(JSON.stringify(s),null),null)
 }
})
test('Impor memeriksa data lama sebelum mengganti simpanan aktif',()=>{
 const active=fresh()
 active.cash=7000
 for(const invalid of [{v:2,ps:null},{v:2,exits:[{t:0,id:-5,x:0,z:0}]},{v:2,elapsed:'rusak'}]){
  assert.equal(restore(JSON.stringify({...fresh(),...invalid}),active),active)
 }
 const s=fresh()
 s.v=3;s.pcs[0].paste=-1
 assert.equal(restore(JSON.stringify(s),active),active)
 assert.equal(active.cash,7000)
})
test('HTML produksi memuat CSS, font dan karakter lokal tanpa kait instrumentasi',()=>{
 const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
 const html=read('Sore-Net-08.html')
 assert.equal(html,read('dist/index.html'))
 for(const key of ['#front[data-screen=title]','data:font/woff;base64','const warga64=','SIL OPEN FONT LICENSE'])assert.ok(html.includes(key),key)
 assert.doesNotMatch(html,/window\.(qa|runTour|audit)\s*=|<(img|script|link)[^>]+(?:href|src)=["']https?:/)
})
