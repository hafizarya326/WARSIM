// Deterministic browser exercise on an in-memory copy. Production has no internal test API.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const out=path.resolve(__dirname,'../docs/characters')
const file=fs.readFileSync(path.resolve(__dirname,'../Sore-Net-08.html'),'utf8')
const hook=`
window.qa={
 advance(dt=0){
  while(dt>1e-6){const n=Math.min(dt,.05);step(n);beginCrowd(state);serveStaff(state);dt-=n}
  renderWorld(state);drawHud()
  const gl=gpuCanvas.getContext('webgl2')
  return {actors:crowd.filter(p=>Math.abs(p.x)<6&&p.z<12).map(p=>[p.id,p.state,p.x,p.z,p.phones,p.staffId]),
   mode,served:state.served,cash:state.cash,gl:gl.getError(),queueSize:state.arrive,
   calls:window.skinnedCalls,joints:studio.actors.rig.parents.length}
 },
 full(){
  startProbe()
  const scene=probe.scene
  Object.assign(scene,{served:12,clockOn:true,auto:true})
  state=scene;mode='room';probe.start=0;time=0;changeBills=[];passEnd=0
  Object.assign(camera,{x:1.01,z:2.46,yaw:-.4,tilt:.09})
 },
 incident(){
  state.pcs[0].fault='Panas';state.pcs[1].left=.05
 },
 get data(){return state}
}
`
const html=file.replace('resize();initArt();',hook+'resize();initArt();').replace('function loop(stamp){','function loop(stamp){return;')
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addInitScript(()=>{
   localStorage.setItem('sore-quality','high')
   window.skinnedCalls=0
   const proto=WebGL2RenderingContext.prototype,draw=proto.drawElements
   proto.drawElements=function(...args){
    if(args[1]>1000)window.skinnedCalls++
    return draw.apply(this,args)
   }
  })
  await page.route('http://localhost/',r=>r.fulfill({contentType:'text/html',body:html}))
  await page.goto('http://localhost/')
  await page.locator('#title button.primary').click()
  const records=[]
  async function advance(label,dt=0){
   const f=await page.evaluate(dt=>qa.advance(dt),dt)
   assert.equal(f.gl,0)
   assert.ok(f.calls>0&&f.joints===22)
   records.push({label,...f})
   return f
  }
  const key=k=>page.keyboard.press(k)
  const guest=(f,id=0)=>f.actors.find(a=>a[0]===id&&a[5]===-1)
  assert.equal(guest(await advance('Awal'))[1],'pesan')
  assert.equal(guest(await advance('Mengeluarkan uang',1.35))[1],'bayar')
  await key('e');await key('2');await key('Enter')
  assert.equal((await advance('Kembalian kurang')).cash,20000)
  await key('Backspace');await key('3');await key('Enter');await key('Enter')
  const paid=await advance('Terima kembalian',.39)
  assert.equal(paid.cash,25000);assert.equal(paid.served,1)
  assert.equal(guest(await advance('Berjalan',1.93))[1],'berjalan')
  assert.equal(guest(await advance('Menurunkan badan',2.23))[1],'duduk')
  const sat=guest(await advance('Memakai headset',.62))
  assert.equal(sat[1],'bermain');assert.equal(sat[4],true)
  await key('Escape')
  assert.equal((await advance('Jeda',3)).mode,'pause')
  await key('Escape')
  await page.evaluate(()=>qa.full())
  const full=await advance('Warnet penuh',.1)
  assert.ok(full.actors.length>=13)
  assert.equal(full.actors.filter(p=>p[1]==='bermain').length,8)
  assert.equal(full.actors.filter(p=>p[5]>=0).length,2)
  await page.evaluate(()=>qa.incident())
  const leaving=await advance('PC rusak, pelanggan berdiri',.23)
  assert.equal(guest(leaving,1)[1],'selesai')
  const exit=await advance('Pulang',1.73)
  assert.equal(guest(exit,1)[1],'pulang')
  const busy=await advance('Mengelap meja',2.44)
  assert.ok(busy.actors.some(a=>a[1]==='membersihkan'))
  const back=await advance('Kembali ke pos',5.26)
  assert.ok(back.actors.some(a=>a[5]===1&&a[1]==='siaga'))
  assert.equal(await page.evaluate(()=>qa.data.cleaned),1)
  assert.deepEqual(errors,[])
  fs.mkdirSync(path.join(out,'../business/regression'),{recursive:true})
  fs.writeFileSync(path.join(out,'../business/regression/characters.json'),JSON.stringify({browser:browser.version(),records},null,2)+'\n')
  console.log('OK',records.length,'langkah, skinning GPU, antrean, pembayaran, 8 pemain, gangguan dan pegawai')
  await page.goto(pathToFileURL(path.join(out,'index.html')).href)
  const tabs=await page.locator('[data-shot]').all()
  assert.equal(tabs.length,19)
  for(const tab of tabs){
   await tab.click()
   await page.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())))
  }
  await page.locator('#afterButton').click()
  assert.equal(await page.locator('input').inputValue(),'0')
  await page.setViewportSize({width:390,height:844})
  assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
  assert.deepEqual(errors,[])
  console.log('OK',tabs.length,'pasangan gambar offline')
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
