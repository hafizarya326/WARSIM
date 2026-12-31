// Active play, wall time and simulation time must both reach 15 minutes.
// No clock override. Repairs use L and clicks on the production canvas.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const root=path.resolve(__dirname,'..'),out=path.join(root,'docs/business')
fs.mkdirSync(out,{recursive:true})
async function main(){
 const {fresh,hire,charge,restore}=await import('../src/core.js')
 const seed=fresh()
 seed.cash=seed.peak=200000
 assert.ok(charge(seed,0,5000).ok)
 assert.ok(hire(seed,0)&&hire(seed,1))
 assert.ok(restore(JSON.stringify(seed),null))
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-precise-memory-info']})
 const errors=[],samples=[],report={chrome:browser.version(),start:new Date().toISOString(),errors,samples}
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768}})
  const cdp=await p.context().newCDPSession(p)
  await cdp.send('Performance.enable')
  await p.context().setOffline(true)
  await p.addInitScript(save=>{
   localStorage.setItem('sorenet-3d-v4',JSON.stringify(save))
   localStorage.setItem('sore-options-07',JSON.stringify({preset:'low',custom:{fps:24}}))
  },seed)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.goto(pathToFileURL(path.join(root,'Sore-Net-08.html')).href)
  await p.click('#continue')
  report.gpu=await p.evaluate(()=>{const gl=hd.getContext('webgl2');return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)})
  const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sorenet-3d-v4')))
  const now=()=>p.evaluate(()=>performance.now())
  const start=await now(),key=k=>p.keyboard.press(k)
  let next=0,travel=35,returnAt=0
  for(;;){
   const s=await read(),wall=((await now())-start)/1000
   if(wall>1200)throw Error('Simulation stopped')
   const done=wall>=900&&s.elapsed>=900
   if(wall>=next||done){
    await cdp.send('HeapProfiler.collectGarbage')
    const mem=await cdp.send('Runtime.getHeapUsage'),dom=await cdp.send('Memory.getDOMCounters')
    const row={wall:+wall.toFixed(2),clock:+s.elapsed.toFixed(2),served:s.served,lost:s.lost,cleaned:s.cleaned,repairs:s.repairs,
     heap:mem.usedSize,backing:mem.backingStorageSize,nodes:dom.nodes,listeners:dom.jsEventListeners,bytes:JSON.stringify(s).length,
     valid:!!restore(JSON.stringify(s),null),gl:await p.evaluate(()=>hd.getContext('webgl2').getError())}
    samples.push(row);next+=60
    console.log(row.wall,row.clock,row.served,row.cleaned,row.repairs,row.heap,row.valid,row.gl)
    report.complete=done;fs.writeFileSync(path.join(out,'soak.json'),JSON.stringify(report,null,2)+'\n')
    if(done)break
   }
   if(returnAt&&wall>returnAt){await key('m');returnAt=0}
   if(wall>travel){
    await key('r');await key('m')
    returnAt=wall+19;travel+=150
   }
   if(!returnAt&&wall>travel-115&&s.pcs.some(pc=>pc.fault)){
    await key('l')
    for(const [i,pc] of s.pcs.entries())if(pc.fault)await p.mouse.click(281+(i%2?412:16)+310,226+110+Math.floor(i/2)*75)
    await key('Escape')
   }
   await p.waitForTimeout(3000)
  }
  assert.ok(samples.every(x=>x.valid&&x.gl===0))
  assert.deepEqual(errors,[])
  assert.ok(samples.at(-1).served>10&&samples.at(-1).cleaned>0)
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
