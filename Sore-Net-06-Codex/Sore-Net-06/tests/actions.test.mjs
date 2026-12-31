import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {startBusiness,manage} from '../src/core.js'
const code=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0].replace('(()=>{','').replace('})();','')
// Minimal drawing adapter. Tests input dispatch and geometry without installing a browser.
function game(w,h,extras={}){
 const callbacks={},on=(k,f)=>{callbacks[k]=f},noop=()=>{}
 const ctx=new Proxy({getImageData:(x,y,a,b)=>({data:new Uint8ClampedArray(4*a*b)}),createImageData:(a,b)=>({data:new Uint8ClampedArray(4*a*b)}),createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop})
 const canvas={getContext:()=>ctx,style:{},addEventListener:on}
 const document={getElementById:()=>canvas,createElement:()=>canvas,addEventListener:on}
 const api=Function('document','window','localStorage','requestAnimationFrame','navigator',code+
  '\nreturn {read:()=>({state,mode,camera,buttons,notice,money,time,probe,soundOn,lowSpec}),step,stopProbe,advanceProbe,shout,fx,directions,collides,seats,machine,screenImage,art,visitUpper,walkToBay};')(document,{innerWidth:w,innerHeight:h,addEventListener:on,...extras},{getItem:()=>null,setItem:noop},noop,{maxTouchPoints:0})
 function click(id){
  const b=api.read().buttons.find(b=>b.id===id)
  assert.ok(b,'Tombol tidak ditemukan '+id)
  assert.ok(b.x>=0&&b.y>=0&&b.x+b.w<=w+.01&&b.y+b.h<=h+.01)
  callbacks.pointerdown({preventDefault:noop,clientX:b.x+b.w/2,clientY:b.y+b.h/2})
 }
 const key=code=>{callbacks.keydown({code});callbacks.keyup({code})}
 return {...api,click,key,callbacks}
}
test('Naik manual, benturan meja, lalu navigasi dari lantai dua langsung ke Anggrek',()=>{
 const {read,callbacks,step,collides,visitUpper,walkToBay}=game(800,600)
 const {state:s,camera:c}=read()
 s.cash=s.peak=9000000
 startBusiness(s);s.biz.level=8
 assert.ok(manage(s,'buy','upper'));assert.ok(manage(s,'buy','branch'))
 Object.assign(c,{x:-7,z:13,yaw:Math.PI})
 const walk=n=>{
  for(let j=0;j<n;j++){
   const prev={...c}
   step(.05)
   assert.ok(Math.abs(c.y-prev.y)<.14)
   assert.ok(Math.hypot(c.x-prev.x,c.z-prev.z)<.23)
   assert.equal(collides(c.x,c.z),false)
  }
 }
 callbacks.keydown({code:'KeyW'});walk(56);callbacks.keyup({code:'KeyW'})
 assert.ok(Math.abs(c.y-5.99)<.001)
 c.yaw=0
 callbacks.keydown({code:'KeyD'});walk(10);callbacks.keyup({code:'KeyD'})
 assert.ok(c.up)
 visitUpper(7);walk(65)
 assert.ok(Math.abs(c.x+1.35)<.01)
 callbacks.keydown({code:'KeyW'});walk(20);callbacks.keyup({code:'KeyW'})
 assert.ok(c.z>6.3&&c.z<7.1)
 walkToBay(0);walk(450)
 assert.ok(!c.up&&Math.abs(c.x+4)<.01&&Math.abs(c.z-34.25)<.01)
})
for(const [w,h] of [[1366,768],[390,844],[360,640],[740,360]]){
 test('Alur kasir dan pegawai melalui tombol layar '+w+' × '+h,()=>{
  const {click,read,step,key}=game(w,h)
  click('act');click('bill1');click('give')
  assert.match(read().notice,/kurang/);assert.equal(read().state.cash,20000)
  click('undo');click('bill2');click('give')
  assert.equal(read().state.cash,25000)
  for(const list of [[2,1],[4,3,2],[2,1,0]]){
   for(let i=0;i<50;i++)step(.1)
   key('KeyE')
   for(let i of list)click('bill'+i)
   click('give')
  }
  click('shop');click('hire0');assert.ok(read().state.auto)
  click('shop');click('switch');assert.ok(!read().state.auto)
  click('pause');click('reset');click('new');assert.equal(read().state.served,0)
 })
}
test('Berjalan memutari kasir dan kembali dengan R',()=>{
 const {read,callbacks,step,key}=game(1024,640)
 const hold=(code,n)=>{callbacks.keydown({code});for(let i=0;i<n;i++)step(.05);callbacks.keyup({code})}
 hold('KeyW',12);assert.ok(read().camera.z<0)
 hold('KeyD',14);hold('KeyW',18);assert.ok(read().camera.z>2)
 key('KeyR');assert.equal(read().camera.z,-1.22)
})
for(const [w,h] of [[1280,720],[390,844],[360,640],[740,360]]){
 test('Meja rakit dan PS melalui layar '+w+' × '+h,()=>{
  const {click,key,read,step}=game(w,h),s=read().state;s.cash=s.peak=225000
  s.stock[0]=1;for(let i=0;i<5;i++)s.stock[3*i+2]=1
  click('shop');click('bench');click('fit0');click('unfit')
  for(let i=0;i<5;i++)click('fit2')
  click('boot');click('install');assert.equal(s.pcs.length,5)
  assert.equal(s.cash,225000)
  if(w<660)click('home')
  else key('KeyR')
  click('shop');click('ps');for(let i=0;i<5;i++)click('kit'+i)
  assert.equal(s.cash,80000);click('back')
  if(w<660)click('home')
  else key('KeyR')
  function pay(){click('act');click('bill2');click('bill1');click('bill0');click('give')}
  pay();assert.equal(s.ps.id,0);assert.equal(s.cash,92000)
  for(let i=0;i<380;i++)step(.1)
  key('KeyR');pay();assert.equal(s.cash,104000)
  for(let i=0;i<170;i++)step(.1)
  key('KeyP')
  assert.equal(s.ps.broken,1)
  for(let i=0;i<3;i++)click('fixpad'+i)
  assert.equal(s.ps.broken,0);assert.equal(s.repairs,1)
 })
}
test('Mode bayar tetap menggerakkan pengunjung, jeda penuh menghentikan semua gerakan',()=>{
 const {read,key,step}=game(390,844);key('KeyE');key('Digit3');key('Enter')
 for(let i=0;i<43;i++)step(.1)
 key('KeyE');assert.equal(read().mode,'cash')
 const s=read().state,p=s.pcs[0],t=read().time,age=p.age,remaining=p.left,patience=s.patience
 for(let i=0;i<30;i++)step(.1)
 assert.ok(p.age>age);assert.ok(read().time>t);assert.equal(p.left,remaining);assert.equal(s.patience,patience)
 key('Escape');key('Escape');assert.equal(read().mode,'pause')
 const now=read().time;step(.1);assert.equal(read().time,now)
})
test('Uji warnet penuh terpisah dari progres, bisa dibatalkan dan diulang pada mode hemat',()=>{
 const {read,click,advanceProbe,key}=game(390,844)
 const start=structuredClone(read().state),view=structuredClone(read().camera)
 click('pause');click('probe');assert.equal(read().probe.scene.pcs.length,6);advanceProbe(.1)
 click('abort');assert.deepEqual(read().state,start);assert.deepEqual(read().camera,view)
 click('quality');assert.ok(read().lowSpec);click('probe')
 for(const t of [4,5,5,5,1])advanceProbe(t)
 assert.equal(read().mode,'pause');assert.match(read().probe.result,/FPS • Hemat/)
 assert.deepEqual(read().state,start);assert.deepEqual(read().camera,view)
 click('probe');key('Escape');assert.equal(read().mode,'pause')
})
test('Efek suara dipicu setelah interaksi, bisa dimatikan dan teriakan memakai suara Indonesia lokal',()=>{
 const spoken=[],started=[],noop=()=>{}
 const param={setTargetAtTime:noop,setValueAtTime:noop,exponentialRampToValueAtTime:noop,linearRampToValueAtTime:noop}
 const node=()=>({connect:noop,start:t=>started.push(t),stop:noop,frequency:param,gain:{...param},Q:{}})
 class AudioContext{
  sampleRate=44100;currentTime=1;state='running';destination={}
  createGain=node;createOscillator=node;createBufferSource=node;createBiquadFilter=node
  createBuffer(){return {getChannelData:()=>new Float32Array(100)}}
 }
 const api={getVoices:()=>[{localService:false,lang:'id-ID'},{localService:true,lang:'id_ID'}],cancel:noop,speak:m=>spoken.push(m)}
 const {click,shout,fx}=game(390,844,{AudioContext,speechSynthesis:api,SpeechSynthesisUtterance:class{constructor(t){this.text=t}}})
 assert.equal(started.length,0);click('act');assert.ok(started.length>0)
 for(const name of ['door','click','type','motor','cash','repair','fault']){
  const n=started.length;fx(name);assert.ok(started.length>n,name)
 }
 shout();assert.equal(spoken[0].text,'Woi, curang!');assert.ok(spoken[0].voice.localService)
 click('back');click('pause');click('audio');click('back')
 const n=started.length;fx('motor');shout();assert.equal(started.length,n);assert.equal(spoken.length,1)
})
test('Rute fisik dua pintu, kelima rak, kasir toko dan kepulangan ke warnet',()=>{
 const {read,click,step,key}=game(390,844)
 function walk(){
  let old={...read().camera}
  for(let j=0;j<605;j++){
   step(.025);const c=read().camera
   assert.ok(Math.hypot(c.x-old.x,c.z-old.z)<.115)
   if((old.z-12)*(c.z-12)<=0)assert.ok(Math.abs(c.x)<=1.01||Math.abs(c.x-24)<=1.01)
   old={...c}
  }
 }
 click('walkto');walk();assert.ok(Math.abs(read().camera.x-24)<.01)
 key('KeyE');assert.equal(read().mode,'map')
 for(let i=0;i<5;i++){
  click('find'+i);walk();key('KeyE');assert.equal(read().mode,'shelf')
  click('add'+(i*3));click('map')
 }
 click('find5');walk();key('KeyE')
 assert.equal(read().mode,'cart');assert.ok(!read().buttons.find(b=>b.id==='payShop'))
 click('empty');click('back');key('KeyR');walk();assert.ok(Math.abs(read().camera.x)<.02)
 key('KeyE');assert.equal(read().mode,'cash')
})

for(const [w,h] of [[320,568],[740,360],[1366,768]]){
 test('Tata letak panel dan laci uang '+w+' × '+h,()=>{
  const {read,click}=game(w,h)
  function check(){
   const {buttons,mode}=read()
   for(const [i,b] of buttons.entries()){
    assert.ok(b.x>=0&&b.y>=0&&b.w>0&&b.h>0&&b.x+b.w<=w+.01&&b.y+b.h<=h+.01,mode+' '+b.id)
    for(const a of buttons.slice(0,i)){
     assert.ok(b.x+b.w<=a.x+.01||a.x+a.w<=b.x+.01||b.y+b.h<=a.y+.01||a.y+a.h<=b.y+.01,mode+' '+b.id+' bertumpuk dengan '+a.id)
    }
   }
  }
  check()
  click('act');check()
  assert.equal(read().buttons.filter(b=>b.id.startsWith('bill')).length,6)
  for(const id of ['back','shop','service','inspect0','component4','back','shop','stock','cart','back','pause','backup','pause','back']){
   click(id);check()
  }
  assert.equal(read().mode,'room')
  assert.equal(read().state.cash,20000)
 })
}

for(const [w,h] of [[390,844],[740,360],[1366,768]]){
 test('Pratinjau PS, kamera, belanja dan keluar aman '+w+' × '+h,()=>{
  const {read,key,click}=game(w,h)
  const before=structuredClone(read().state)
  key('KeyP')
  assert.equal(read().mode,'ps')
  const z=read().camera.z
  click('psView')
  assert.ok(read().camera.z>z)
  assert.deepEqual(read().state,before)
  click('psView');assert.equal(read().camera.z,z)
  click('kit2');assert.deepEqual(read().state.ps.parts,[2])
  assert.equal(read().state.cash,8000)
  click('back');assert.equal(read().camera.y,1.64)
  key('KeyR');key('KeyE');key('Digit3');key('Enter')
  assert.equal(read().state.cash,13000)
 })
}

test('Jalur otomatis dari luar mencapai seluruh meja, bengkel, sofa dan kasir',()=>{
 const {read,directions,collides,seats,machine}=game(720,480)
 const {state,camera}=read()
 state.pcs=seats.map(()=>machine())
 state.hired=[true,true]
 Object.assign(camera,{x:0,z:13})
 for(const [x,z] of [...seats.map(([x,z])=>[x,z-2.34]),[-4.5,9],[4.5,9],[0,-1]]){
  const path=directions(x,z)
  assert.ok(path.length,'Jalur tidak ditemukan '+[x,z])
  for(let k=1;k<path.length;k++){
   const [a,b]=path[k-1],[u,v]=path[k]
   for(let j=1;j<=8;j++)assert.equal(collides(a+(u-a)*j/8,b+(v-b)*j/8),false)
  }
  const [u,v]=path.at(-1)
  assert.ok(Math.hypot(x-u,z-v)<.2)
 }
})
test('Layar PC memprioritaskan servis, kebersihan, komponen kosong dan boot',()=>{
 const {screenImage,art,machine}=game(720,480)
 const pc=machine()
 assert.equal(screenImage(pc),art.arcade)
 pc.power=4.2
 assert.equal(screenImage(pc),art.startup[0])
 pc.parts[1]=-1
 assert.equal(screenImage(pc),art.off)
 pc.id=1
 assert.equal(screenImage(pc),art.clean)
 pc.fault='PSU'
 assert.equal(screenImage(pc),art.fix)
 const images=[0,1,2,3].map(id=>screenImage({...machine(),id,left:20,age:5}))
 assert.ok(images.every(Boolean))
 assert.equal(new Set(images).size,4)
})
