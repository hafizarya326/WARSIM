// Run against the unmodified production HTML, in a disposable offline browser profile.
const {chromium}=require('playwright')
const path=require('node:path'),{pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const file=p=>pathToFileURL(path.resolve(__dirname,'..',p)).href
async function check(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  await page.context().setOffline(true)
  const key=k=>page.keyboard.press(k)
  const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('sorenet-3d-v4')))
  await page.goto(file('Sore-Net-07.html'))
  await page.locator('#title button.primary').click()
  for(const k of ['e','3','Enter'])await key(k)
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('sorenet-3d-v4')).pcs[0].age>=5)
  await key('Escape')
  const ticket=await saved()
  assert.equal(ticket.served,1)
  assert.equal(ticket.cash,25000)
  assert.ok(ticket.pcs[0].left>0)
  console.log('OK transaksi, pelanggan duduk dan tersimpan')
  // Existing v4 save with an ending session in the back row and all other seats occupied.
  const active=ticket.pcs[0]
  ticket.pcs=Array.from({length:6},(_,id)=>({...active,id,left:id===5?.35:20,age:5}))
  ticket.served=6
  await page.addInitScript(s=>{
   if(location.href.endsWith('Sore-Net-07.html')&&!sessionStorage.getItem('rearSeat')){
    localStorage.setItem('sorenet-3d-v4',JSON.stringify(s))
    sessionStorage.setItem('rearSeat','loaded')
   }
  },ticket)
  await page.reload()
  await page.locator('#title button.primary').click()
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('sorenet-3d-v4')).exits.some(e=>e.id===5))
  const leaving=await saved()
  assert.equal(leaving.pcs[5].left,0)
  assert.equal(leaving.cash,25000)
  await key('e');await key('e')
  const clean=await saved()
  assert.equal(clean.cleaned,1)
  assert.equal(clean.pcs[5].id,-1)
  assert.equal(clean.cash,25000)
  await key('r')
  await key('t');await key('Escape')
  await key('p');await key('Escape')
  await key('r')
  await page.reload()
  await page.locator('#title button.primary').click()
  assert.equal((await saved()).cleaned,1)
  assert.equal(await page.evaluate(()=>hd.getContext('webgl2').getError()),0)
  console.log('OK keluar dari PC 06, bersihkan, bengkel, PS, kasir dan muat ulang')
  await page.goto(file('docs/interior/index.html'))
  const buttons=await page.locator('[data-shot]').all()
  assert.equal(buttons.length,14)
  let pairs=0
  for(const button of buttons){
   await button.click()
   await page.locator('#view').evaluate(i=>i.decode())
   assert.equal(await page.locator('#view').evaluate(i=>i.naturalWidth),1366)
   if(await page.locator('#before').isVisible()){
    await page.locator('#before').click()
    await page.locator('#view').evaluate(i=>i.decode())
    assert.match(await page.locator('#view').getAttribute('src'),/materials\/after-/)
    pairs++
   }
  }
  assert.equal(pairs,5)
  await page.setViewportSize({width:390,height:844})
  await key('ArrowRight')
  assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
  assert.deepEqual(errors,[])
  console.log('OK galeri offline, 14 foto dan 5 pembanding')
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})

