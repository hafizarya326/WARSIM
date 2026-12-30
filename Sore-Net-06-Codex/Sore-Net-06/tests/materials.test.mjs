import {test} from 'node:test'
import assert from 'node:assert/strict'
import {finish,materialPixels} from '../src/materials.js'

const atlas=materialPixels()
const sample=(slot,x,y)=>{
 const index=((slot>>2)*256+y)*1024+(slot%4)*256+x
 return atlas.subarray(index*4,index*4+4)
}
test('Atlas yang sama dihasilkan pada setiap pemuatan, dengan delapan ID stabil',()=>{
 assert.deepEqual(Object.keys(finish),['wood','glass','alloy','plastic','leather','cloth','tile','concrete'])
 assert.deepEqual(Object.values(finish),[1,2,3,4,5,6,7,8])
 assert.equal(atlas.byteLength,1024*512*4)
 assert.deepEqual(atlas,materialPixels())
})
test('Batas 16 texel setiap sisi menyalin sel yang sama hingga mip keempat',()=>{
 for(let i=0;i<8;i++)for(let k=0;k<256;k+=5)for(let j=0;j<16;j++){
  assert.deepEqual(sample(i,j,k),sample(i,j+224,k))
  assert.deepEqual(sample(i,k,j),sample(i,k,j+224))
  assert.deepEqual(sample(i,240+j,k),sample(i,16+j,k))
  assert.deepEqual(sample(i,k,240+j),sample(i,k,16+j))
 }
})
test('Kanal normal, kekasaran dan oklusi bervariasi sesuai material',()=>{
 const rough={}
 for(const [name,id] of Object.entries(finish)){
  const values=Array.from({length:4},()=>new Set())
  let sum=0,count=0
  for(let y=16;y<240;y+=3)for(let x=16;x<240;x+=3){
   const pixel=sample(id-1,x,y)
   pixel.forEach((v,k)=>values[k].add(v))
   sum+=pixel[2];count++
  }
  for(const channel of values)assert.ok(channel.size>1,name)
  rough[name]=sum/count
 }
 assert.ok(rough.glass<rough.alloy&&rough.alloy<rough.wood)
 assert.ok(rough.wood<rough.leather&&rough.leather<rough.plastic&&rough.plastic<rough.cloth)
})
