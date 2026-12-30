import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

// Exercise the same route, animation and collision functions as the standalone bundle.
const src=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8').replace(/^export \{.*$/gm,'')
const {fresh,machine,seats,padSeats,guestPose,chairTravel,floorBlocked,cafeBounds,cafeCircles,along,servicePath,friendPath}=
 Function(['core','navigation','motion'].map(src).join('\n')+
 '\nreturn {fresh,machine,seats,padSeats,guestPose,chairTravel,floorBlocked,cafeBounds,cafeCircles,along,servicePath,friendPath};')()
function occupied(){
 const s=fresh()
 s.pcs=seats.map((_,id)=>({...machine(),id,left:16,age:5}))
 s.hired=[true,true]
 return s
}
const radius=.31
for(const [i,[x,desk]] of [...seats,...padSeats].entries()){
 const pad=i>=seats.length,z=pad?desk:desk-1.06
 test('Lintasan datang dan pulang '+(pad?'sofa '+(i-5):'PC '+(i+1)),()=>{
  const s=occupied()
  for(const out of [false,true]){
   const end=out?4.85:5
   let last
   for(let k=0;k<=Math.round(end*100);k++){
    const t=k/100
    if(!pad)Object.assign(s.pcs[i],{left:out?0:16,age:out?5:t})
    s.exits=out?[{x,z,pad,t}]:[]
    const [u,v,,stride,sit]=guestPose(x,z,t,pad,out)
    assert.ok(Number.isFinite(u+v+stride+sit))
    if(last)assert.ok(Math.hypot(u-last[0],v-last[1])<.06,'Gerakan terputus '+t)
    last=[u,v]
    if(!sit){
     assert.ok(!floorBlocked(s,u,v,radius),'Terhalang pada '+t+' s, posisi '+[u,v]+' keluar '+out)
    }else if(pad){
     assert.ok(v>10.23&&v<10.87&&v+.35<11.245)
    }else{
     // Only the seat pad may come under the hips as the customer lowers.
     const hip=v-z+chairTravel(s,i)
     assert.ok(hip>=.125&&hip<=.68&&v+.31<desk-.525)
     if(sit===1)assert.ok(Math.abs(hip-.126)<.001)
    }
   }
   assert.ok(out?last[1]>11.94&&Math.abs(last[0])<1:Math.abs(last[0]-x)<.001)
  }
 })
}
test('Dua pemain PS mengambil jalur yang sama secara bergantian',()=>{
 for(const out of [false,true])for(let k=0;k<=(out?485:500);k++){
  const [[x,z],[u,v]]=padSeats.map(([x,z])=>guestPose(x,z,k/100,true,out))
  assert.ok(Math.hypot(x-u,z-v)>.61,'Pemain PS berhimpitan pada '+k/100+' '+[out,x,z,u,v])
 }
})
test('Petugas dan pengunjung melewati lorong tanpa memotong meja dan kursi',()=>{
 const s=occupied()
 for(const path of [friendPath,...seats.map((_,i)=>servicePath(i))]){
  for(let i=0;i<=400;i++){
   const [x,z]=along(path,i/400)
   assert.equal(floorBlocked(s,x,z,radius),false)
  }
 }
})
test('Batas kasir, bar, ruang tunggu, kursi mundur dan titik akses PC',()=>{
 const s=occupied(),hit=(x,z)=>floorBlocked(s,x,z,.23,true)
 for(const [x,z] of [...cafeBounds,...cafeCircles])assert.ok(hit(x,z))
 for(const [x,z] of seats){
  assert.ok(hit(x,z)&&hit(x,z-1.91))
  assert.ok(!hit(x,z-2.34))
 }
 for(const p of [[0,-1.22],[2.54,.43],[-2.81,.38],[3.98,9.21],[-4.56,9.22],[4.14,10.86]])assert.ok(!hit(...p),String(p))
})

