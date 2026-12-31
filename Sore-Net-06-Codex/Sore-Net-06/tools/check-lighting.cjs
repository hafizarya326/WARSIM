// Additional offline checks on the production files, in isolated browser profiles.
const {chromium}=require('playwright')
const path=require('node:path'),{pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const url=file=>pathToFileURL(path.resolve(__dirname,'..',file)).href
async function check(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  await p.context().setOffline(true)
  const key=k=>p.keyboard.press(k)
  const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sorenet-3d-v4')))
  await p.goto(url('Sore-Net-06.html'))
  for(const k of ['e','3','Enter','Escape'])await key(k)
  const previous=await save()
  assert.equal(previous.cash,25000)
  await p.addInitScript(s=>{
   if(location.href.endsWith('08.html')&&!localStorage.getItem('sorenet-3d-v4'))
    localStorage.setItem('sorenet-3d-v4',JSON.stringify(s))
   const original=CanvasRenderingContext2D.prototype.fillText
   window.storeSeen=false
   CanvasRenderingContext2D.prototype.fillText=function(...args){
    if(this.canvas.id==='hud'&&args[0]==='Petunjuk toko')window.storeSeen=true
    return original.apply(this,args)
   }
  },previous)
  await p.goto(url('Sore-Net-08.html'))
  await p.locator('#title button.primary').click()
  const restored=await save()
  for(const k of ['v','cash','served','earned','own','stock','cart','hired','visits'])assert.deepEqual(restored[k],previous[k])
  console.log('OK simpanan v0.6, kas dan transaksi')
  await key('Escape')
  for(const [mode,width] of [['high',1366],['low',962],['medium',1327]]){
   await p.mouse.click(950,369)
   const result=await p.evaluate(()=>[localStorage.getItem('sore-quality'),hd.width,hd.getContext('webgl2').getError()])
   assert.deepEqual(result,[mode,width,0])
  }
  console.log('OK ganti preset tanpa muat ulang')
  await key('Escape');await key('m')
  await p.waitForFunction(()=>window.storeSeen,null,{timeout:30000,polling:250})
  assert.equal(await p.evaluate(()=>hd.getContext('webgl2').getError()),0)
  console.log('OK perjalanan otomatis ke toko')
  await p.reload()
  await p.locator('#title button.primary').click()
  await p.evaluate(()=>hd.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  await p.waitForFunction(()=>world.style.display==='block'&&hd.style.display==='none')
  await key('p');await key('Escape');await key('r')
  assert.equal((await save()).cash,25000)
  console.log('OK fallback Canvas setelah kehilangan konteks WebGL')
  for(const [folder,count] of [['lighting',4],['materials',7]]){
   await p.goto(url('docs/'+folder+'/index.html'))
   const buttons=await p.locator('[data-shot]').all()
   assert.equal(buttons.length,count)
   for(const b of buttons){
    await b.click()
    await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
    await p.locator('#right').click()
    assert.equal(await p.locator('input').inputValue(),'0')
   }
  }
  assert.deepEqual(errors,[])
  console.log('OK pembanding offline Phase 01 dan Phase 02')
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
