// Browser-only instrumentation. Only the test copy receives the fixed clock and probes.
// All purchases, service, navigation and hardware changes go through pointer handlers.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const dir=path.resolve(__dirname,'../docs/hardware')
fs.mkdirSync(dir,{recursive:true})
const src=fs.readFileSync(path.resolve(__dirname,'../Sore-Net-08.html'),'utf8')
const labProbe=`
window.qa={
 advance(dt=0){
  while(dt>.0001){
   const n=Math.min(.05,dt)
   if(inLab())labAdvance(n)
   else if(mode==='ps'&&!watching)loungeTime+=n
   else step(n)
   dt-=n
  }
  renderWorld(state);drawHud()
  const p=state.ps
  const gl=hd.getContext('webgl2')
  return {mode,buttons,watching,star:slotIndex,rigIndex,rigNote,
    yaw:lab.yaw,zoom:lab.zoom,tilt:lab.tilt,door:lab.door,spread:lab.spread,motion:!!lab.animation,
    pose:lab.regions,screen:inLab()?telemetry(labPC(),testTime>=0&&rigTime-testTime<4.2):null,
    live:matchState(37-p.left,p.games),arms:crowd.filter(p=>p.pad&&!p.rider).map(p=>[p.padSide,p.joy,p.sad,p.press]),
    gl:studio?gl.getError():null,state,cam:{...camera}}
 },
 start(){
  state.cash=state.peak=400000
  state.pcs[0].dust=[85,20,45,10,10];state.pcs[0].paste=32
  save()
 },
 desk(i){
  const [x,z]=seats[i]
  Object.assign(camera,{x:x+.117,z:z-1.037,y:1.564,yaw:.006,tilt:.397})
  renderWorld(state);g.clearRect(0,0,W,H)
 },
 get targets(){return buttons}
}
`
const html=src.replace('resize();initArt();',labProbe+'resize();initArt();').replace('function loop(stamp){','function loop(stamp){return;')
const report=[]
async function test(browser,width,height,touch){
 const name=touch?'sentuh':'mouse',page=await browser.newPage({viewport:{width,height},hasTouch:touch})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.addInitScript(()=>localStorage.setItem('sore-quality','high'))
 await page.route('http://localhost/',r=>r.fulfill({contentType:'text/html',body:html}))
 await page.goto('http://localhost/')
 await page.locator('#title button.primary').click()
 await page.evaluate(()=>document.fonts.ready)
 await page.evaluate(()=>qa.start())
 let last,actions=0,stages=[]
 const see=async(dt=0)=>{
  last=await page.evaluate(n=>qa.advance(n),dt)
  assert.equal(last.gl,0)
  for(const b of last.buttons)assert.ok(b.x>=-.1&&b.y>=-.1&&b.x+b.w<=width+.1&&b.y+b.h<=height+.1,last.mode+' '+JSON.stringify(b))
  return last
 }
 const shoot=async(id)=>process.argv.includes('--gallery')&&page.screenshot({path:path.join(dir,name+'-'+id+'.jpg'),quality:92})
 const desk=async(i,id)=>{
  if(touch)return
  await page.evaluate(i=>qa.desk(i),i);await shoot('meja-'+id)
  await see()
 }
 const press=async(x,y)=>touch?page.touchscreen.tap(x,y):page.mouse.click(x,y)
 const target=async id=>{
  const items=await page.evaluate(()=>qa.targets)
  const b=items.find(b=>b.id===id)
  assert.ok(b,name+' '+id+' missing from '+items.map(b=>b.id))
  return [b.x+b.w/2,b.y+b.h/2]
 }
 const click=async(...ids)=>{for(const id of ids){await press(...await target(id));actions++}}
 const stage=label=>{
  stages.push({label,mode:last.mode,slot:last.star,cash:last.state.cash,served:last.state.served,stock:last.state.stock,
   pcs:last.state.pcs.map(p=>p.parts),power:last.screen,remaining:+last.state.ps.left.toFixed(2),games:last.state.ps.games,
   score:last.live.score,arms:last.arms,gl:last.gl})
  console.log(name,label)
 }
 const svc=async i=>click('shop','service','inspect'+i)
 const home=async()=>{if(touch)await click('home');else await page.keyboard.press('r')}
 const items=()=>last.buttons.map(b=>b.id)
 const checkSave=async()=>{
  const expected=last.state
  await page.reload()
  await page.locator('#title button.primary').click()
  const current=(await see()).state
  for(const k of ['cash','stock','spent','ps','assembly','pcs','served','earned'])assert.deepEqual(current[k],expected[k],k+' after reload')
 }
 await see();assert.equal(last.mode,'room')
 await click('shop','bench');await see()
 assert.equal(last.door,1);assert.ok(!items().includes('fit1'))
 await click('tostore');await see(16);await click('act');await see()
 assert.equal(last.mode,'map')
 await click('set0','set1','set2','find5');await see(5);await click('act')
 const pay=await target('payShop')
 await press(...pay);await see()
 assert.equal(last.state.cash,250000);assert.equal(last.state.spent,150000)
 assert.deepEqual(last.state.stock,Array(15).fill(1));assert.ok(!items().includes('payShop'))
 stage('Tiga paket dibayar sekali di toko')
 await click('walkto');await see(16);assert.ok(Math.abs(last.cam.x)<.05)
 await svc(0);await see()
 const original=last.cam,heat=last.screen.temperature
 await shoot('standar')
 const x=touch?150:379,y=touch?208:311
 if(touch){
  const client=await page.context().newCDPSession(page)
  const event=(type,points)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))})
  await event('touchStart',[[x,y]])
  await event('touchMove',[[x+86,y+30]]);await event('touchEnd',[])
  await event('touchStart',[[x-45,y],[x+45,y]])
  await event('touchMove',[[x-68,y],[x+68,y]]);await event('touchEnd',[])
 }else{
  await page.mouse.move(x,y);await page.mouse.down()
  await page.mouse.move(x+132,y+42,{steps:5});await page.mouse.up()
  await page.mouse.wheel(0,-171);await page.waitForTimeout(130)
 }
 await see(.13)
 assert.ok(last.yaw>.22&&last.zoom>1.15&&last.tilt>.28,'orbit '+[last.yaw,last.zoom,last.tilt])
 assert.deepEqual(last.cam,original)
 await click('zoomOut','zoomIn','resetCam');await see()
 assert.equal(last.zoom,1);assert.equal(last.yaw,-.36)
 for(const j of [4,3,2,1,0]){
  const region=last.pose[j];await press(region.x,region.y);await see()
  assert.equal(last.star,j)
 }
 await click('glass');await see(.4);assert.equal(last.door,1)
 await click('explode');await see(.4);assert.equal(last.spread,1)
 await click('explode','glass');await see(.4);assert.equal(last.door,0)
 stage('Orbit, zoom, reset, pilih 5 komponen, kaca dan urai')
 await click('polish','paste','cables');await see(.55)
 assert.ok(last.screen.temperature<heat&&last.state.pcs[0].cabled)
 assert.equal(last.screen.paste,100);assert.equal(last.state.pcs[0].dust[0],0)
 stage('Debu, pasta dan pengikatan kabel')
 for(let j=0;j<5;j++){
  await click('component'+j,'remove');await see(.19);assert.ok(last.motion)
  assert.ok(!items().includes('remove')&&!items().includes('power'))
  assert.equal(last.state.pcs[0].parts[j],-1);assert.equal(last.state.stock[3*j+1],2)
  await see(.5);await click('swap2');await see(.18);assert.ok(last.motion)
  assert.equal(last.state.pcs[0].parts[j],2);assert.equal(last.state.stock[3*j+2],0)
  assert.ok(!items().includes('swap2'))
  await see(.5);assert.ok(!last.motion)
 }
 await click('cables','component2','glass');await see(.6)
 await shoot('gaming')
 await click('explode');await see(.5);await shoot('urai')
 await click('explode','glass','power');await see(1.77)
 assert.equal(last.screen.watts,338);assert.ok(!items().includes('power'))
 await shoot('boot')
 await see(2.57);assert.ok(items().includes('power'))
 assert.equal(last.state.pcs[0].power,0);assert.equal(last.state.cash,250000)
 stage('Lima slot dipindah dan diuji 338 W')
 await click('nextPC','prevPC');await see();assert.equal(last.rigIndex,0)
 await click('stock','back');await see();await checkSave()
 await desk(0,'gaming');await desk(1,'standar')
 await click('shop','bench','fit0','unfit','fit1','fit1','unfitAll')
 await see(.65);assert.equal(last.state.assembly.parts.length,0)
 for(let i=0;i<5;i++){await click('fit0');await see(.55)}
 assert.ok(items().includes('boot')&&!items().includes('install'))
 await shoot('rakit')
 await click('boot','install');await see()
 assert.equal(last.state.pcs.length,5);assert.equal(last.state.cash,250000)
 assert.deepEqual(last.state.pcs[4].parts,[0,0,0,0,0])
 await desk(4,'hemat')
 await svc(4);await see();await shoot('hemat')
 await click('glass');await see(.55);await shoot('hemat-terbuka')
 await click('back','shop','bench','cycle')
 for(let j=0;j<5;j++)await click('fit1')
 await see(.67)
 assert.equal(last.state.assembly.at,0)
 await click('boot','install');await see()
 assert.equal(last.state.pcs.length,5);assert.deepEqual(last.state.pcs[0].parts,[1,1,1,1,1])
 assert.equal(last.state.cash,250000)
 assert.deepEqual(last.state.stock,Array.from({length:15},(_,k)=>k%3?1:0))
 stage('Bongkar, tes nyala, PC baru dan penggantian PC')
 await click('shop','ps')
 await see(4.5);await shoot('lounge')
 await click('psView');await see();await shoot('stik')
 await click('psCam1');await see(3.48);await shoot('gol')
 await click('psCam2');await see(.21);await shoot('pemain')
 await click('psCam0')
 assert.deepEqual((await see()).state.ps.parts,[])
 for(let k=0;k<5;k++){
  const xy=await target('kit'+k)
  await press(...xy);await press(...xy);await see()
  assert.equal(last.state.ps.parts.length,k+1)
 }
 assert.equal(last.state.cash,105000)
 stage('Pratinjau dan 5 pembelian PS dengan ketukan ganda')
 await click('back');await home();await see()
 const ticket=async()=>{
  if(last.state.arrive>0)await see(last.state.arrive+.1)
  await click('act','bill2','bill1','bill0','give');await see()
  assert.equal(last.state.ps.left,37)
  await click('shop','ps','psWatch');await see(6)
  assert.ok(last.watching)
  assert.equal(last.arms.length,2)
 }
 await ticket()
 assert.equal(last.state.cash,117000)
 await shoot('sewa')
 await click('psCam1');await see(6.95)
 assert.deepEqual(last.live.score,[1,0]);assert.ok(last.arms[0][1]>.95&&last.arms[1][2]>.95)
 await shoot('siaran')
 await click('psCam2');await see(.16)
 await shoot('selebrasi')
 assert.equal(last.state.served,1)
 stage('Satu tiket, dua stik, gol dan reaksi')
 await click('psWatch');const paused=await see(0)
 await see(4);assert.equal(last.state.ps.left,paused.state.ps.left)
 await click('psWatch');await see(9.99);assert.deepEqual(last.live.score,[1,1])
 await see(12.98);assert.deepEqual(last.live.score,[2,1])
 assert.ok(last.arms[0][1]>.95&&last.arms[1][2]>.95)
 await see(1.22);assert.equal(last.state.ps.games,1);assert.equal(last.watching,false)
 await click('back');await home();await see()
 await ticket();await see(10.4)
 assert.equal(last.state.cash,129000)
 assert.equal(last.state.ps.broken,1);assert.equal(last.watching,false)
 const stopped=last.state.ps.left
 await click('fixpad0');await see(2);assert.equal(last.state.ps.left,stopped)
 await shoot('servis')
 await click('fixpad1');await see(2)
 assert.equal(last.state.ps.left,stopped)
 await click('fixpad2','psWatch');await see(14)
 assert.equal(last.state.ps.broken,0)
 assert.equal(last.state.repairs,1)
 await see(6);assert.deepEqual(last.live.score,[1,2])
 await see(1)
 assert.equal(last.state.ps.games,2);assert.equal(last.state.cash,128400)
 assert.equal(last.state.biz.today.care,600);assert.equal(last.state.biz.today.ps,24000)
 assert.equal(last.state.served,2);assert.equal(last.state.earned,24000)
 stage('Dua laga, jeda servis, perbaikan dan pemasukan Rp24.000')
 await click('back');await see();await checkSave()
 assert.deepEqual(errors,[])
 report.push({name,width,height,actions,stages})
 await page.close()
}
async function production(browser){
 const {pathToFileURL}=require('node:url')
 const page=await browser.newPage({viewport:{width:1366,height:768}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 await page.context().setOffline(true)
 await page.goto(pathToFileURL(path.resolve(dir,'../../Sore-Net-08.html')).href)
 await page.locator('#title button.primary').click()
 const key=k=>page.keyboard.press(k)
 const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('sorenet-3d-v4')))
 const click=(x,y)=>page.mouse.click(x,y)
 await key('t');await key('Escape');await key('r');await key('i')
 await key('3');await key('x');await page.waitForTimeout(430)
 await key('o');await key('ArrowRight');await key('Equal');await key('r')
 await click(1244,447)
 assert.equal((await saved()).pcs[0].parts[2],-1)
 await click(1147,354)
 assert.equal((await saved()).pcs[0].parts[2],1)
 assert.deepEqual((await saved()).stock,Array(15).fill(0))
 await click(1254,517)
 assert.equal((await saved()).pcs[0].cabled,true)
 await click(1036,631)
 assert.equal((await saved()).pcs[0].power,4.2)
 await page.waitForTimeout(4800);await key('Escape')
 assert.equal((await saved()).pcs[0].power,0)
 await page.reload()
 await page.locator('#title button.primary').click()
 assert.ok((await saved()).pcs[0].cabled)
 await key('i')
 await page.evaluate(()=>hd.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
 await page.waitForFunction(()=>world.style.display==='block'&&hd.style.display==='none')
 await key('2');await key('x')
 await click(1244,447)
 assert.equal((await saved()).pcs[0].parts[1],-1)
 await click(1147,354)
 assert.equal((await saved()).pcs[0].parts[1],1)
 await key('Escape');await key('p');await click(276,25);await key('Escape')
 assert.equal((await saved()).cash,20000)
 console.log('OK berkas produksi offline, lepas dan pasang, boot, muat ulang, kehilangan WebGL saat inspeksi, RAM di Canvas')
 await page.goto(pathToFileURL(path.join(dir,'index.html')).href)
 const tabs=await page.locator('[data-shot]').all()
 assert.equal(tabs.length,18)
 let count=0
 for(const tab of tabs){
  await tab.click()
  for(const id of ['mouse','touch']){
   const el=page.locator('#'+id)
   if(await el.isDisabled())continue
   await el.click()
   const size=await page.locator('img').evaluate(async im=>{await im.decode();return [im.naturalWidth,im.naturalHeight]})
   assert.deepEqual(size,id==='touch'?[390,844]:[1366,768])
   count++
  }
 }
 assert.equal(count,33)
 await page.setViewportSize({width:390,height:844})
 await key('ArrowRight')
 assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
 assert.deepEqual(errors,[])
 console.log('OK semua',count,'foto offline, tombol panah dan lebar ponsel')
 await page.close()
}
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
 try{
  if(process.argv.includes('--offline'))return await production(browser)
  await test(browser,1366,768,false)
  await test(browser,390,844,true)
  fs.mkdirSync(path.join(dir,'../business/regression'),{recursive:true})
  fs.writeFileSync(path.join(dir,'../business/regression/hardware.json'),JSON.stringify({chrome:browser.version(),report},null,2)+'\n')
  await production(browser)
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})

