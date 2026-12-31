// Local-only Vercel output check. An isolated browser uses the real production bundle.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path')
const assert=require('node:assert/strict'),{chromium}=require('playwright')
const root=path.resolve(__dirname,'..')
const config=path.resolve(root,'../../vercel.json')
const out=fs.existsSync(config)?path.resolve(path.dirname(config),require(config).outputDirectory):path.join(root,'dist')
const html=fs.readFileSync(path.join(out,'index.html'))
assert.deepEqual(html,fs.readFileSync(path.join(root,'Sore-Net-08.html')))
const report={bytes:html.length,requests:[],errors:[]}
const server=http.createServer((req,res)=>{
 const status=['/','/index.html'].includes(req.url)?200:404
 report.requests.push([req.url,status])
 res.writeHead(status,{'Content-Type':'text/html; charset=utf-8'})
 res.end(status===200?html:undefined)
})
async function verify(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  const url='http://127.0.0.1:'+server.address().port+'/'
  const r=await p.goto(url)
  assert.equal(r.status(),200)
  await p.locator('#newGame').click()
  await p.keyboard.press('b')
  await p.mouse.click(849,180)
  await p.locator('#office').waitFor()
  await p.locator('#apps [data-key="9"]').click()
  await p.locator('[data-do="doors"]').click()
  assert.equal(await p.locator('#workarea h1').textContent(),'Keuangan')
  await p.keyboard.press('Escape')
  await p.reload()
  await p.locator('#continue').click()
  await p.keyboard.press('e')
  await p.locator('#office').waitFor()
  await p.locator('#apps [data-key="9"]').click()
  await p.locator('[data-do="doors"]').click()
  const info=await p.evaluate(()=>JSON.parse(localStorage.getItem('sorenet-3d-v4')).biz)
  assert.ok(!info.closed&&info.snapshot)
  assert.deepEqual(report.errors,[])
  assert.ok(report.requests.every(([,status])=>status===200))
  report.complete=true
  console.log('OK HTTP',r.status(),await p.title(),'tutup, simpan, muat ulang dan buka')
 }finally{
  console.log(report)
  fs.mkdirSync(path.join(root,'docs/business'),{recursive:true})
  fs.writeFileSync(path.join(root,'docs/business/http.json'),JSON.stringify(report,null,2)+'\n')
  await browser.close()
 }
}
server.listen(0,'127.0.0.1',()=>verify().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close()))
