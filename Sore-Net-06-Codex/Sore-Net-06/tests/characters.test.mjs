import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const text=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8')
const js=['core','avatar','navigation','pose','motion','crowd'].map(f=>text('src/'+f+'.js').replace(/^export \{.*$/gm,'')).join('\n')
const {readWarga,cast,fresh,charge,tick,restore,visitStates,visitState,samplePose,placePose,visitor,staff,frame,gait,twoLink,space,blocked,seat,
  machine,seats,person,queueActors,order,lineNext,padSeats}=Function(js+`
 const {sin,cos,PI}=Math
 let time=0,mode='room',passEnd=0,changeBills=[],camera={x:1,z:3}
 function frame(s,t,draw){
  time=t;beginCrowd(s);draw();return crowd
 }
 return {readWarga,cast,fresh,charge,tick,restore,visitStates,visitState,samplePose,placePose,visitor,staff:serveStaff,
  frame,gait,twoLink,space:crowdSpace,blocked:floorBlocked,seat:guestPose,machine,seats,person,queueActors,order,lineNext,padSeats}
`)()
const glb=readFileSync(new URL('../assets/warga.glb',import.meta.url))
const rig=readWarga(glb.toString('base64'))
test('GLB tersemat utuh, rig 22 sendi, invers bind dan bobot skin ternormalisasi',()=>{
 assert.ok(text('dist/index.html').includes(glb.toString('base64')))
 assert.equal(rig.parents.length,22)
 assert.equal(rig.inv.length,22*16)
 assert.ok(rig.breath(1.5)>.006&&Math.abs(rig.breath(0))<1e-6)
 const verts=rig.vertices
 let dual=0
 for(let i=0;i<verts.length;i+=16){
  assert.ok(verts[i+6]<22&&verts[i+7]<22)
  assert.ok(Math.abs(verts[i+9]+verts[i+10]-1)<1e-6)
  if(verts[i+9]&&verts[i+10])dual++
  assert.ok(verts[i+12]<16)
 }
 assert.ok(dual>400)
 for(const part of rig.parts.values()){
  assert.equal(part.length%3,0)
  assert.ok(part.every(i=>i<verts.length/16))
 }
 assert.equal(cast.length,15)
 assert.equal(new Set(cast.map(c=>c.colors.join())).size,15)
 for(const actor of cast)assert.ok(actor.pieces.every(name=>rig.parts.has(name)))
})
test('Batas langkah mengikuti jarak dan IK mempertahankan panjang kedua ruas',()=>{
 for(const speed of [1.22,2.81])for(const h of [.94,1.05]){
  const a=gait(.05,-1,speed,h),b=gait(.23,-1,speed,h)
  assert.ok(Math.abs((b.z-a.z)*h-.18)<1e-6)
  assert.equal(a.lift+b.lift,0)
 }
 for(const target of [[.2,.1,-.3],[.6,.9,1]]){
  const [elbow,wrist]=twoLink([0,0,0],target,[0,-1,0],.3,.27)
  assert.ok(Math.abs(Math.hypot(...elbow)-.3)<1e-5)
  assert.ok(Math.abs(Math.hypot(...wrist.map((v,i)=>v-elbow[i]))-.27)<1e-5)
 }
})
test('Seluruh variasi bergerak, tangan di atas meja dan headset dilepas saat berdiri',()=>{
 const s=fresh()
 for(let id=0;id<cast.length;id++){
  const actor=cast[id]
  Object.assign(s.pcs[0],{id,age:5,left:12})
  const [p]=frame(s,10,()=>visitor(id,-4.45,4.24,5))
  assert.equal(p.phonesOn,0)
  assert.equal(p.phones,true)
  const pose=samplePose(rig,p,actor,10),m=new Float32Array(352)
  const at=placePose(rig,pose,p,actor,m)
  for(const hand of pose.arms){
   const [,y,z]=at(hand)
   assert.ok(y>.832&&y<.945&&z>4.79,'pergelangan '+[id,y,z])
  }
  assert.ok(m.every(Number.isFinite))
  const [out]=frame(s,11,()=>visitor(id,-4.45,4.24,.57,false,true))
  assert.equal(out.phones,false)
  const moved=new Float32Array(352)
  placePose(rig,samplePose(rig,out,actor,11),out,actor,moved)
  assert.notDeepEqual(m,moved)
 }
})
test('Urutan sembilan status mengikuti tiket termasuk saat simpanan dilanjutkan',()=>{
 const s=fresh(),states=[visitState('door',0),visitState('line'),visitState('till',0),visitState('till',1)]
 assert.ok(charge(s,0,5000).ok)
 assert.ok(!charge(s,0,5000).ok)
 for(let i=0;i<660;i++){
  tick(s,.05)
  const p=s.pcs[0],e=s.exits.find(e=>e.id===0)
  if(!p.left&&!e)continue
  const [actor]=frame(s,i*.05,()=>visitor(0,-4.45,4.24,e?e.t:p.age,false,!!e))
  if(actor.state!==states.at(-1))states.push(actor.state)
  if(i===34||i===545)assert.deepEqual(restore(JSON.stringify(s),null),s)
 }
 assert.deepEqual(states,visitStates)
 assert.equal(s.cash,25000)
})
test('Koreksi jarak pribadi menghindari kursi, meja dan antrean diam',()=>{
 const s=fresh(),a={x:.34,z:3.23,id:1,actor:cast[1]},b={x:.53,z:3.32,id:2,actor:cast[2],free:true}
 space(s,[a,b])
 assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>.55)
 assert.equal(blocked(s,b.x,b.z,.3),false)
 assert.equal(a.x,.34)
})
test('Bimo mendekat, mengelap dan kembali. Dini bekerja dan beristirahat tanpa mengubah kas',()=>{
 const s=fresh()
 s.hired=[true,true]
 s.auto=true
 Object.assign(s.pcs[0],{id:1,left:0})
 const tasks=new Set(),dini=new Set()
 for(let i=0;i<440;i++){
  s.janitor=Math.min(i*.05,5)
  if(i===100)s.pcs[0].id=-1
  if(i>100)s.arrive=2
  const [a,b]=frame(s,.05*i,()=>staff(s))
  tasks.add(b.state);dini.add(a.state)
  if(i===98){assert.ok(b.wipe>.9);assert.ok(Math.abs(b.z-4.33)<.01)}
  if(i===190)assert.ok(Math.hypot(b.x-3.01,b.z-1.51)<.01)
 }
 assert.deepEqual([...tasks].slice(0,3),['berjalan','membersihkan','siaga'])
 assert.ok(dini.has('transaksi')&&dini.has('berjalan')&&dini.has('istirahat'))
 assert.equal(s.cash,20000)
})

test('Ujung jari berbobot tetap di atas permukaan meja saat bermain',()=>{
 const s=fresh()
 const vs=rig.vertices,handVerts=[...new Set(rig.parts.get('Hands'))]
 for(const actor of cast.slice(0,12)){
  const id=actor.i
  Object.assign(s.pcs[0],{id,age:5,left:14})
  const [p]=frame(s,0,()=>visitor(id,-4.45,4.24,5))
  let min=10
  for(let k=0;k<=30;k++){
   const pose=samplePose(rig,p,actor,k/9),m=new Float32Array(352)
   placePose(rig,pose,p,actor,m)
   for(const v of handVerts){
    const i=v*16
    const y=j=>m[j+1]*vs[i]+m[j+5]*vs[i+1]+m[j+9]*vs[i+2]+m[j+13]
    min=Math.min(min,y(vs[i+6]*16)*vs[i+9]+y(vs[i+7]*16)*vs[i+10])
   }
  }
  assert.ok(min>.79&&min<.86,'Jari '+id+' pada y='+min)
 }
})

test('Dua tugas berurutan di baris sama dan beda baris berakhir di pos Bimo',()=>{
 for(const second of [1,5]){
  const s=fresh()
  s.pcs=seats.map(()=>machine())
  s.hired=[false,true]
  s.pcs[0].id=1;s.pcs[second].id=2
  let last=[3.01,1.51],wipes=0
  for(let k=0;k<=286;k++){
   if(k===100)s.pcs[0].id=-1
   if(k===200)s.pcs[second].id=-1
   s.janitor=(k%100)*.05
   const [b]=frame(s,k*.05,()=>staff(s))
   assert.ok(!blocked(s,b.x,b.z,.3),'Kontak '+[k,b.x,b.z])
   assert.ok(Math.hypot(b.x-last[0],b.z-last[1])<.34,'Lompatan '+[k,...last,b.x,b.z])
   if(b.wipe>.9)wipes++
   last=[b.x,b.z]
  }
  assert.ok(wipes>=40)
  assert.ok(Math.hypot(last[0]-3.01,last[1]-1.51)<.01)
 }
})

test('Teman datang dan pulang tanpa tiket tambahan, antrean malam dan kesabaran mengikuti pelanggan',()=>{
 const s=fresh()
 s.clockOn=true;s.served=1;s.visits[1]=1
 lineNext(s)
 s.entry=2
 assert.equal(s.patience,41)
 s.arrive=0
 const show=t=>frame(s,t,()=>queueActors(s))
 const day=show(2)
 assert.equal(day.filter(p=>p.group===4&&p.state==='masuk').length,1)
 assert.ok(!day.find(p=>p.id===3).phone)
 assert.ok(order(s).regular)
 s.entry=4;s.elapsed=22*8
 const night=show(5)
 assert.equal(night.find(p=>p.group===4).state,'antre')
 assert.ok(night.find(p=>p.id===3).phone>.9)
 assert.equal(show(7).find(p=>p.group===4).state,'pulang')
 assert.equal(show(11).some(p=>p.group===4),false)
 s.patience=.1
 assert.ok(show(12).find(p=>p.id===1).sad>.5)
 tick(s,.15)
 assert.equal(show(12.15).find(p=>p.id===1).state,'pulang')
 assert.deepEqual([s.cash,s.lost,s.served],[20000,1,1])
})

test('Pemain PS bereaksi berlawanan, kerusakan mengalahkan selebrasi dan satu tiket memulangkan keduanya',()=>{
 const s=fresh()
 Object.assign(s.ps,{parts:[0,1,2,3,4],due:true})
 assert.ok(charge(s,0,8000).ok)
 Object.assign(s.ps,{age:5,left:1.36})
 const pair=()=>frame(s,5,()=>padSeats.forEach(([x,z],i)=>visitor(i*31,x,z,5,true)))
 const [winner,loser]=pair()
 assert.ok(winner.joy>.9&&loser.sad>.9)
 assert.ok(!winner.phones&&!loser.phones)
 s.ps.broken=1
 assert.ok(pair().every(p=>!p.joy&&p.sad>.5&&p.talking))
 s.ps.broken=0
 tick(s,1.4)
 assert.deepEqual(s.exits.map(e=>e.id),[0,31])
 assert.deepEqual([s.cash,s.served],[32000,1])
})


