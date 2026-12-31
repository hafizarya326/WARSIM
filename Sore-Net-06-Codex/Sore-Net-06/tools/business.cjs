// Instrument a private in-memory page. No test hooks ship in either HTML file.
const {chromium}=require('playwright')
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'..'),out=path.join(root,'docs/business')
fs.mkdirSync(out,{recursive:true})
const hook=`
window.qa={
 get(){return {s:state,mode,camera,target:target(),guide:!!guide,gl:studio?gpuCanvas.getContext('webgl2').getError():null}},
 render(){renderWorld(state);drawHud()},
 walkTo(x,z){navigate(false,[x,z,0]);return !!guide},
 move(n){
  let min=9,max=0,jump=0,bad=0,scales=[]
  for(let j=0;j<n&&(guide||n<200);j++){
   const y=camera.y
   step(.05)
   if(collides(camera.x,camera.z))bad++
   min=Math.min(min,camera.y);max=Math.max(max,camera.y)
   jump=Math.max(jump,Math.abs(camera.y-y))
   if(j%16===0){renderWorld(state);drawHud();scales.push(camera.y)}
  }
  qa.render();return {min,max,jump,bad,scales,xyz:[camera.x,camera.y,camera.z],msg:notice}
 },
 prepare(){
  const s=state
  s.biz.today.start=s.cash=s.peak=18000000
  s.biz.level=8
  for(let i=0;i<7;i++){
   const o=order(s)
   if(o.i>=0)charge(s,o.id,o.paid-o.price)
   for(let j=0;j<120;j++)tick(s,.1)
   for(let j=0;j<4;j++)clean(s,j)
  }
  manage(s,'night')
  s.rep=80
  qa.render()
 },
 install(){
  for(let j=0;j<6;j++){
   bundle(state,2);checkout(state)
   for(let i=0;i<5;i++)part(state,2)
   boot(state)
   if(!deployPC(state))throw Error('Gagal memasang PC')
  }
  hire(state,0);hire(state,1)
  manage(state,'plan',3)
  save()
 },
 time(t){for(let j=0;j<t*20;j++)step(.05);qa.render();save()},
 resident(){
  const s=state
  s.auto=false;s.arrive=0;s.chosen=9
  const o=order(s)
  if(!charge(s,o.id,o.paid-o.price).ok||o.i!==9)throw Error('PC 10')
  qa.time(7)
  const lift=crowd.find(p=>p.id===o.id&&p.lift)?.lift
  qa.time(7)
  return [lift,crowd.find(p=>p.id===o.id&&p.lift)?.lift]
 }
}
`
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
 const errors=[],report={browser:browser.version(),errors}
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768},hasTouch:true})
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  const html=fs.readFileSync(path.join(root,'dist/index.html'),'utf8').replace('if(frontLayer)bootGame()',hook+'if(frontLayer)bootGame()').replace('function loop(stamp){','function loop(stamp){return;')
  await p.route('http://localhost/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.goto('http://localhost/');await p.click('#newGame')
  const key=k=>p.keyboard.press(k)
  const get=()=>p.evaluate(()=>qa.get())
  const move=(n=1000)=>p.evaluate(n=>qa.move(n),n)
  const click=(id,k='')=>p.locator('[data-do="'+id+'"]'+(k===''?'':'[data-key="'+k+'"]')).first().click()
  const tab=k=>click('tab',k)
  const shot=async name=>{
   await p.waitForTimeout(330)
   await p.screenshot({path:path.join(out,name+'.jpg'),quality:90});console.log('OK',name)
  }
  await p.keyboard.down('d');await move(6);await p.keyboard.up('d')
  assert.equal((await get()).target,'terminal')
  await shot('komputer');await key('e')
  assert.equal((await get()).mode,'office')
  await key('Escape')
  await p.evaluate(()=>qa.prepare())
  await key('k');await shot('dashboard')
  for(let i=1;i<10;i++)await tab(i)
  await tab(3);await shot('tagihan')
  await click('pay')
  assert.equal((await get()).s.biz.unpaid,0)
  await tab(7);await shot('upgrade')
  await click('preview','upper')
  await shot('preview')
  await click('buy','upper');await click('preview')
  await click('buy','branch')
  for(const k of ['floor','wall','lights','desk','vip','waiting','sign','chair','ceiling','ac','fan','decor','furniture','building'])await click('buy',k)
  assert.equal((await get()).s.biz.owned.length,16)
  await key('Escape');await p.evaluate(()=>qa.install())
  report.npc=await p.evaluate(()=>qa.resident())
  assert.ok(report.npc[0]>0&&report.npc[0]<4.35&&report.npc[1]===4.35)
  await key('k');await tab(1);await click('up')
  report.up=await move();console.log(report.up)
  assert.ok((await get()).camera.up)
  assert.equal(report.up.bad,0);assert.ok(report.up.jump<.14)
  await shot('lantai-dua')
  await p.keyboard.down('d');await move(7);await p.keyboard.up('d')
  await p.keyboard.down('w');await move(34);await p.keyboard.up('w')
  assert.ok((await get()).camera.z<8.1)
  await key('r');report.down=await move();console.log(report.down)
  assert.equal(report.down.bad,0);assert.ok(report.down.jump<.14);assert.ok((await get()).camera.z<0)
  await key('k');await tab(1);await click('up');await move()
  assert.ok((await get()).camera.up)
  await key('k');await tab(7);await shot('cabang');await click('visit')
  report.branch=await move();console.log(report.branch)
  assert.ok(report.branch.max>5&&report.branch.jump<.14&&!report.branch.bad)
  assert.equal((await get()).target,'terminal')
  await shot('anggrek')
  await key('e');await tab(9);await click('doors')
  await p.evaluate(()=>{const r=qa.get().s.biz.snapshot;if(r.start+r.pc+r.ps+r.food+r.drink+r.other+r.branchGross-r.investment-r.power-r.net-r.rent-r.salary-r.care-r.supplies-r.branchCost!==r.end)throw Error('Arus kas tidak cocok')})
  await shot('laporan')
  assert.ok((await get()).s.biz.snapshot.branchGross>0)
  await key('Escape');await p.evaluate(()=>qa.time(150))
  const final=await get()
  assert.ok(final.s.biz.history.length>0)
  report.gl=final.gl
  await p.reload();await p.click('#continue')
  assert.deepEqual((await get()).s,final.s)
  await p.setViewportSize({width:390,height:844})
  await p.evaluate(()=>{window.dispatchEvent(new Event('resize'));qa.render()})
  await p.touchscreen.tap(102,96)
  assert.equal((await get()).mode,'office')
  await shot('seluler')
  for(let i=0;i<10;i++){
   await tab(i)
   assert.ok(await p.evaluate(()=>workarea.scrollWidth<=workarea.clientWidth+1),'overflow '+i)
  }
  assert.deepEqual(errors,[])
  assert.ok(!report.gl)
  report.complete=true
 }finally{
  fs.writeFileSync(path.join(out,'playtest.json'),JSON.stringify(report,null,2)+'\n')
  await browser.close()
 }
}
main().catch(e=>{console.error(e);process.exitCode=1})
