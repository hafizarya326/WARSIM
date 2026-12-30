import {test} from 'node:test'
import assert from 'node:assert/strict'
import {daylight,nextScale,profiles,scaleAfterWindow} from '../src/lighting.js'
import {fresh,period} from '../src/core.js'

test('Arah matahari mengikuti jam simulasi selama beberapa hari',()=>{
 const s=fresh()
 for(let second=0;second<=1200;second++){
  s.elapsed=second
  const light=daylight(s.elapsed)
  assert.equal(Math.floor(light.hour)%24,period(s).hour)
  assert.ok(light.dark>=0&&light.dark<=1&&light.gold>=0&&light.gold<=1)
  assert.ok(light.shiftX>0)
 }
 assert.equal(daylight(0).gold,0)
 assert.ok(daylight(88).gold>.9)
 assert.equal(daylight(176).dark,1)
})
test('Tidak ada lompatan cahaya pada batas periode atau pergantian hari',()=>{
 for(const h of [16,17.35,19,19.45,20,26]){
  const t=(h-13)*22,before=daylight(t-.01),after=daylight(t+.01)
  for(const key of ['shiftX','shiftZ','dark','gold'])assert.ok(Math.abs(before[key]-after[key])<.005,key)
 }
})
test('Pemulihan resolusi perlu tiga jendela cepat berturut-turut',()=>{
 let current={scale:.8,fast:0}
 const step=ms=>{current=scaleAfterWindow(profiles.high,current.scale,ms,current.fast)}
 step(16.7);step(16.7)
 assert.equal(current.scale,.8)
 step(19);step(16.7);step(16.7)
 assert.equal(current.scale,.8)
 step(16.7)
 assert.ok(current.scale>.8)
 step(29)
 assert.ok(current.scale<.8)
})
test('Resolusi turun saat lambat, stabil di zona aman, dan pulih dengan batas',()=>{
 for(const q of Object.values(profiles)){
  const dt=1000/q.fps
  let scale=1
  for(let i=0;i<25;i++)scale=nextScale(q,scale,dt*1.45)
  assert.equal(scale,q.floor)
  assert.equal(nextScale(q,scale,dt*1.08),scale)
  for(let i=0;i<25;i++)scale=nextScale(q,scale,dt)
  assert.equal(scale,1)
 }
})
