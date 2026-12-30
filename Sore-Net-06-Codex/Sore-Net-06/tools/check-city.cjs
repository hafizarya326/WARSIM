// Browser-only fixtures. The production bundle exposes no test hooks.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const dir=path.resolve(__dirname,'../docs/city')
fs.mkdirSync(dir,{recursive:true})
const hook=`
window.qa={
 route(dest){
  if(dest)navigate(false,dest)
  if(!guide)throw Error('Tidak ada rute '+dest)
  const zones=new Set(),places=new Set()
  let steps=0,dist=0,max=0
  while(guide&&steps++<800){
   const {x,z}=camera
   step(.05)
   const d=Math.hypot(camera.x-x,camera.z-z)
   max=Math.max(max,d);dist+=d
   if(d>.229||collides(camera.x,camera.z))throw Error('Langkah tidak valid '+[camera.x,camera.z,d])
   zones.add(zone());places.add(locationName())
   if(steps%47===0){renderWorld(state);drawHud()}
  }
  renderWorld(state);drawHud()
  return {steps,dist:+dist.toFixed(2),max,zones:[...zones],places:[...places],x:camera.x,z:camera.z,cash:state.cash,mode}
 },
 pose([x,z,yaw,tilt,hour,t]){
  if(collides(x,z))throw Error('Lokasi tertutup '+[x,z])
  Object.assign(camera,{x,z,yaw,tilt})
  time=t;state.elapsed=(hour-13)*22;until=-1
  trafficFrame(time,streetBudget());commuters.set(state,{start:0,id:order(state).id+(period(state).rush?4:3),boarded:false})
  renderWorld(state);drawHud()
  return qualityName()
 },
 testAudio(){
  Object.assign(state.pcs[0],{left:24,id:0,age:6})
  Object.assign(state.ps,{left:24.5,age:5,id:1,parts:[0,1,2,3,4]})
  time+=64;ambience()
  return {mode,goal:lastGoal,channels:[...beds.keys()],on:ac?.state,gpu:studio&&gpuCanvas.getContext('webgl2').getError()}
 },
 get mode(){return mode},get bus(){return master.gain.value},
 get bay(){return buttons.find(b=>b.id==='bay1')},
 get rider(){
  const v=approaching(state)
  return [v.id,v.boarded,v.x,v.z,v.t,state.served,soundOn]
 },
 get nav(){return buttons.find(b=>b.id==='walkto')}
}
`
const source=fs.readFileSync(path.resolve(__dirname,'../Sore-Net-07.html'),'utf8')
const html=source.replace('resize();initArt();',hook+'resize();initArt();').replace('function loop(stamp){','function loop(stamp){return;')
const shots={
 taman:[12,22.7,Math.PI,-.079,17.45,19],
 senja:[2.9,21.76,.79,-.244,17.4,12],
 siang:[2.9,21.76,.79,-.244,13,12],
 hujan:[2.9,21.76,.79,-.244,21,68],
 ruko:[13.2,23.09,-.19,-.265,15,16.24],
 parkir:[.69,19.06,-2.28,.11,16,9],
 motor:[-6.8,20.27,.71,.038,16,3.2],
 malam:[19.34,21.31,2.65,-.157,21,18],
 toko:[24,9.37,Math.PI,.045,17,37],
 warung:[4.82,33.09,-.266,.034,14,33],
 warnet:[1.28,21.35,-3.03,-.128,18,12]
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768},hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',c=>{if(['warning','error'].includes(c.type()))console.log(c.text())})
  await p.route('http://localhost/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.goto('http://localhost/')
  await p.locator('#title button.primary').click()
  await p.evaluate(()=>document.fonts.ready)
  if(!process.argv.includes('--shots')){
  const route=async(x,z)=>{
   const r=await p.evaluate(dest=>qa.route(dest),x==null?null:[x,z,0])
   console.log(r.steps,r.dist,r.x,r.z,r.places)
   assert.equal(r.cash,20000);assert.ok(r.steps<800)
   if(x!=null)assert.ok(Math.hypot(r.x-x,r.z-z)<.2)
   return r
  }
  await p.keyboard.press('m')
  const there=await route()
  assert.deepEqual(there.zones,['warnet','kota','toko'])
  assert.ok(there.places.includes('Taman Melati'))
  await p.keyboard.press('e')
  assert.equal(await p.evaluate(()=>qa.mode),'map')
  await p.keyboard.press('Escape')
  await p.setViewportSize({width:390,height:844})
  await p.waitForFunction(()=>qa.nav?.x<390&&qa.mode==='room')
  const b=await p.evaluate(()=>qa.nav)
  await p.touchscreen.tap(b.x+b.w/2,b.y+b.h/2)
  assert.deepEqual((await route()).zones,['toko','kota','warnet'])
  await route(12,15.5)
  const touchBay=await p.evaluate(()=>qa.bay)
  await p.touchscreen.tap(touchBay.x+touchBay.w/2,touchBay.y+touchBay.h/2)
  assert.equal((await route()).places.at(-1),'WARUNG BU RATIH')
  await p.setViewportSize({width:1366,height:768})
  await route(12,15.5)
  const bay=await p.evaluate(()=>qa.bay)
  await p.mouse.click(bay.x+bay.w/2,bay.y+bay.h/2)
  assert.equal((await route()).places.at(-1),'WARUNG BU RATIH')
  for(const [x,z] of [[0,23],[0,32.75],[-4,35.5],[4,35.5],[12,35.5],[20,35.5],[28,35.5],[24,32],[24,22],[24,4],[0,-1]])await route(x,z)
  const waiting=await p.evaluate(()=>qa.rider)
  assert.equal(waiting[1],false)
  await p.keyboard.press('e');await p.keyboard.press('3');await p.keyboard.press('Enter')
  const paid=await p.evaluate(()=>qa.rider)
  assert.equal(paid[0],waiting[0]);assert.ok(paid[1]);assert.equal(paid[5],1)
  console.log('Motor masuk antrean',paid)
  const a=await p.evaluate(()=>qa.testAudio())
  console.log(a);assert.equal(a.gpu,0);assert.equal(a.on,'running')
  for(const key of ['mesin0','mesin1','AC','kipas0','hujan1','air'])assert.ok(a.channels.includes(key))
  assert.ok(a.goal)
  await p.keyboard.press('Escape');await p.waitForTimeout(320)
  assert.ok(await p.evaluate(()=>qa.bus<.001))
  await p.addInitScript(()=>{if(location.hostname==='localhost')localStorage.clear()})
  await p.reload()
  await p.locator('#title button.primary').click()
  await p.evaluate(()=>document.fonts.ready)
  }
  for(const [name,pose] of Object.entries(shots)){
   await p.evaluate(a=>qa.pose(a),pose)
   if(process.argv.includes('--gallery'))await p.screenshot({path:path.join(dir,name+'.jpg'),quality:90})
  }
  await p.context().setOffline(true)
  await p.goto(require('node:url').pathToFileURL(path.join(dir,'index.html')).href)
  const shotsUI=await p.locator('nav button').all()
  assert.equal(shotsUI.length,Object.keys(shots).length)
  for(const button of shotsUI){
   await button.click()
   await p.locator('#frame').evaluate(el=>el.decode())
   assert.equal(await p.locator('#frame').evaluate(el=>el.naturalWidth),1366)
  }
  assert.deepEqual(errors,[])
  console.log('OK',Object.keys(shots).length,'sudut dan kondisi')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
