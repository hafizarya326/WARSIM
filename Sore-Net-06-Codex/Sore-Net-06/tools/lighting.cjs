// Offline test-only hooks. No debug API is shipped in the game.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const [version='07',task='bench',count='3']=process.argv.slice(2)
const output=path.resolve(__dirname,'../docs/lighting')
fs.mkdirSync(output,{recursive:true})
const source=fs.readFileSync(path.resolve(__dirname,'../Sore-Net-'+version+'.html'),'utf8')
const hooks=`
 window.framesMS=[]
 window.tour={
  start(){framesMS.length=0;startProbe()},
  get result(){return probe.result},
  get size(){return [sw,sh]},
  get preset(){return qualityName()},
  get error(){return gpuCanvas.getContext('webgl2').getError()},
  pose(name,hour){
   time=3.5;state.elapsed=(hour-13)*22
   if(name==='kasir'){home();renderWorld(state);drawHud();return}
   startProbe();probe.scene.elapsed=state.elapsed
   probe.scene.ps.age=5
   Object.assign(camera,name==='lorong'?{x:3.96,z:2.13,tilt:.15,yaw:-.85}:{x:-2.18,z:1.19,tilt:.24,yaw:-.26})
   renderWorld(probe.scene);g.clearRect(0,0,W,H)
  }
 }
`
const html=source.replace('resize();initArt();',hooks+'resize();initArt();')
 .replace('if(!document.hidden)advanceProbe(raw)','if(!document.hidden){if(raw>0)framesMS.push([raw*1000,sw,sh]);advanceProbe(raw)}')
 .replace('function loop(stamp){',task==='shots'?'function loop(stamp){return;':'function loop(stamp){')
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
 try{
 const modes=task==='shots'?[version==='06'?'normal':'high']:version==='06'?['low','normal']:['low','medium','high']
 const errors=[],runs=[]
 for(let run=1;run<=Number(task==='shots'?1:count);run++)for(const mode of modes){
  const page=await browser.newPage({viewport:{width:1366,height:768}})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text())})
  await page.addInitScript(m=>{
   localStorage.setItem('sore-low',m==='low'?'on':'off')
   localStorage.setItem('sore-quality',m)
  },mode)
  await page.route('http://localhost/',r=>r.fulfill({contentType:'text/html',body:html}))
  await page.goto('http://localhost/')
  await page.evaluate(()=>document.fonts.ready)
  const meta=await page.evaluate(()=>{
   const gl=hd.getContext('webgl2')
   return {gpu:gl.getParameter(37446),webgl:hd.style.display==='block',preset:tour.preset,startSize:tour.size}
  })
  assert.ok(meta.webgl,JSON.stringify(meta))
  if(task==='shots'){
   for(const [name,hour] of [['kasir',13],['ruang',13],['lorong',17],['lorong',21]]){
    await page.evaluate(([n,h])=>tour.pose(n,h),[name,hour])
    await page.screenshot({path:path.join(output,version+'-'+name+'-'+hour+'.jpg'),quality:95})
   }
  }else{
   await page.waitForTimeout(1200)
   await page.evaluate(()=>tour.start())
   await page.waitForFunction(()=>tour.result,null,{timeout:65000,polling:250})
   const frames=await page.evaluate(()=>framesMS)
   const t=frames.map(f=>f[0]).sort((a,b)=>a-b)
   const pct=p=>+t[Math.ceil(t.length*p)-1].toFixed(2)
   const fps=+(1000*t.length/t.reduce((a,b)=>a+b)).toFixed(2)
   const result={version,mode,run,...meta,fps,p50:pct(.50),p95:pct(.95),p99:pct(.99),frames:t.length,
    sizes:[...new Set(frames.map(f=>f[1]+'x'+f[2]))]}
   console.log(mode,run,meta.preset,fps,result.p50,result.p95,result.p99,result.sizes)
   runs.push(result)
   fs.writeFileSync(path.join(output,version+'-'+task+'.json'),JSON.stringify({chrome:browser.version(),runs},null,2)+'\n')
  }
  assert.equal(await page.evaluate(()=>tour.error),0)
  assert.deepEqual(errors,[])
  await page.close()
 }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
