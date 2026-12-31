// Browser smoke tests use the standalone HTML unchanged. Use a separate Chromium profile.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
async function smoke(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
 try{
  for(const [width,height] of [[1366,768],[390,844],[740,360]]){
   const page=await browser.newPage({viewport:{width,height},hasTouch:width<900})
   const errors=[],remote=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   page.on('request',q=>{if(/^https?:/.test(q.url()))remote.push(q.url())})
   await page.context().setOffline(true)
   await page.goto(pathToFileURL(path.resolve(__dirname,'../Sore-Net-08.html')).href)
   await page.locator('#title button.primary').click()
   const key=k=>page.keyboard.press(k)
   const data=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('sorenet-3d-v4')))
   const renderer=await page.evaluate(()=>getComputedStyle(document.getElementById('hd')).display==='none'?'Canvas':'WebGL 2')
   assert.equal((await data()).cash,20000)
   await key('p')
   const wide=width>=height*1.16&&width>550,w=wide?360:394,h=wide?503:381
   const s=Math.min(1,(width-18)/w,(height-20)/h,wide?width*.389/w:height*.554/h)
   const x=wide?width-w*s-14:(width-w*s)/2,y=wide?(height-h*s)/2:height-h*s-10
   const click=(u,v)=>width<900?page.touchscreen.tap(x+u*s,y+v*s):page.mouse.click(x+u*s,y+v*s)
   await click(85,h-(wide?70:60))
   assert.equal((await data()).cash,20000)
   await click(w-95,wide?247:174)
   assert.deepEqual((await data()).ps.parts,[2])
   assert.equal((await data()).cash,8000)
   await key('Escape');await key('r');await key('e');await key('3');await key('Enter')
   assert.equal((await data()).cash,13000)
   await page.reload()
   await page.locator('#title button.primary').click()
   assert.equal((await data()).served,1)
   assert.equal((await data()).cash,13000)
   await key('k')
   await page.locator('#office').waitFor()
   const start=(await data()).elapsed
   await page.locator('#apps [data-key="3"]').click()
   await page.locator('[data-do="plan"][data-key="1"]').click()
   assert.equal((await data()).biz.plan,1)
   await page.waitForFunction(t=>JSON.parse(localStorage.getItem('sorenet-3d-v4')).elapsed>t+1,start)
   assert.ok((await data()).biz.today.power>0)
   await key('Escape')
   assert.equal(await page.locator('#office').isVisible(),false)
   assert.deepEqual(errors,[]);assert.deepEqual(remote,[])
   console.log('OK',width,height,renderer,'PS, kasir, muat ulang, offline')
   await page.close()
  }
 }finally{await browser.close()}
}
smoke().catch(e=>{console.error(e);process.exitCode=1})
