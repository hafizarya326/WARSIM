// Offline test-only hooks. No debug API is shipped in the game.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const [version='07',task='bench',count='3']=process.argv.slice(2)
const material=['before','after'].includes(version)
const people=['people','previous'].includes(version)
const interior=version==='interior'||people
const output=path.resolve(__dirname,version==='city'?'../docs/city':version==='hardware'?'../docs/hardware':people?'../docs/characters':interior?'../docs/interior':material?'../docs/materials':'../docs/lighting')
fs.mkdirSync(output,{recursive:true})
const source=version==='previous'?fs.readFileSync(process.env.SORE_PHASE03_HTML,'utf8'):version==='before'?require('node:child_process').execFileSync('git',['show','b00c92c:./Sore-Net-07.html'],{cwd:__dirname+'/..',encoding:'utf8'}):
 fs.readFileSync(path.resolve(__dirname,'../Sore-Net-'+(material||interior||version==='hardware'||version==='city'?'07':version)+'.html'),'utf8')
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
   if(name==='pc'||name==='kursi'||name==='sofa'){
    for(const pc of probe.scene.pcs){pc.id=-1;pc.left=0}
    probe.scene.ps.left=0
    Object.assign(camera,{
     pc:{x:3.47,z:4.28,y:1.53,yaw:-.58,tilt:.33},
     kursi:{x:1.49,z:2.9,y:1.42,yaw:.54,tilt:.31},
     sofa:{x:3.45,z:9.08,y:1.72,yaw:.68,tilt:.68}
    }[name])
   }
   const poses={
    depan:{x:1.43,z:3.51,y:1.62,yaw:-2.74,tilt:.071},
    bar:{x:-4.614,z:1.671,y:1.666,yaw:3.067,tilt:-.03},
    tunggu:{x:2.688,z:1.853,y:1.597,yaw:2.481,tilt:.168},
    pos:{x:-.427,z:-1.302,y:1.739,yaw:.211,tilt:.295},
    gaming:{x:-3.28,z:3.276,y:1.592,yaw:-.369,tilt:.195},
    senja:{x:-.16,z:9.91,y:1.698,yaw:-2.901,tilt:.025},
    plafon:{x:-2.11,z:1.427,y:1.52,yaw:.366,tilt:-.156},
    sofa:{x:3.965,z:9.248,y:1.72,yaw:.397,tilt:.41},
    lewat:{x:3.925,z:6.916,y:1.534,yaw:-2.495,tilt:.199}
   }
   if(${interior}&&poses[name])Object.assign(camera,poses[name])
   if(${interior}&&['depan','tunggu','pos','bar'].includes(name)){
    probe.scene.hired=[false,false]
    probe.scene.entry=4;probe.scene.served=0
   }
   if(${people}){
    const scene=probe.scene
    const views={
     bayar:[-.22,.246,1.593,.166,.111],
     antre:[1.037,1.549,1.528,-.682,.13],
     jalan:[-4.348,1.163,1.47,.477,.197],
     duduk:[-3.393,3.364,1.418,-.616,.184],
     reaksi:[-3.237,3.878,1.452,-.954,.081],
     stik:[3.093,11.058,1.314,2.064,.126],
     bimo:[-1.059,4.134,1.452,-1.353,.172],
     dini:[-1.015,.973,1.604,2.489,.063],
     pulang:[.69,8.97,1.546,-2.712,.179],
     kerja:[-3.48,4.297,1.356,1.23,.183],
     toko:[23.88,3.487,1.59,3.083,.123]
    }
    if(views[name]){
     const [x,z,y,yaw,tilt]=views[name]
     Object.assign(camera,{x,z,y,yaw,tilt})
    }
    if(['bayar','antre'].includes(name)){
     scene.served=0;scene.hired=[false,false];scene.entry=4
     scene.pcs.forEach(p=>{p.id=-1;p.left=0})
     scene.ps.left=0
    }
    if(name==='antre')time=1.45
    if(name==='kembali'){
     home()
     scene.pcs[0].age=.384;scene.served=1;scene.hired=[false,false]
     scene.arrive=3.816;scene.gap=4.2;scene.entry=.384
     passEnd=time+.396;changeBills=[5000]
    }else{changeBills=[];passEnd=0}
    if(name==='rusak'){scene.pcs[1].fault='PSU';Object.assign(camera,{x:-3.341,z:4.515,y:1.422,yaw:1.691,tilt:.163})}
    if(name==='grup'){
     scene.clockOn=true;scene.entry=2.121;scene.served=11
     Object.assign(camera,{x:-.06,z:6.93,y:1.387,yaw:.012,tilt:.171})
    }
    if(name==='jalan')scene.pcs[0].age=2.32
    if(name==='duduk')scene.pcs[0].age=4.718
    if(name==='reaksi')scene.pcs[0].left=1.36
    if(name==='bimo'){scene.pcs[1].left=0;scene.janitor=4.26}
    if(name==='dini'){scene.auto=true;scene.arrive=0;scene.entry=4;if(${version==='people'})crewMemory.set(scene,{t:time,dini:.16,task:-1})}
    if(name==='pulang'){
     scene.pcs[1].left=0;scene.hired=[false,false]
     scene.exits=[{id:1,t:3.25,x:-2.31,z:4.24,pad:false,skip:false}]
    }
   }
   renderWorld(probe.scene);g.clearRect(0,0,W,H)
  }
 }
`
// Outdoor tour is confined to the playback fixture. Keep production probes unchanged.
const outdoor=`
 scene.elapsed=t*9
 time=t+44
 Object.assign(camera,{x:1.7+t*1.12,z:22.45+.39*Math.cos(t*.71),yaw:Math.sin(t*.49)*2.95,tilt:.011})
 renderWorld(scene);drawHud();cityRain()
`
const html=source.replace(' renderWorld(scene);drawHud()',task==='outdoor'?outdoor:' renderWorld(scene);drawHud()').replace('resize();initArt();',hooks+'resize();initArt();')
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
  if(await page.locator('#front').count())await page.locator('#title button.primary').click()
  await page.evaluate(()=>document.fonts.ready)
  const meta=await page.evaluate(()=>{
   const gl=hd.getContext('webgl2')
   return {gpu:gl.getParameter(37446),webgl:hd.style.display==='block',preset:tour.preset,startSize:tour.size}
  })
  assert.ok(meta.webgl,JSON.stringify(meta))
  if(task==='shots'){
   for(const [name,hour] of [['kasir',13],['ruang',13],['lorong',17],['lorong',21],...(people?['bayar','antre','jalan','duduk','gaming','kerja','stik','reaksi','bimo','dini','pulang','toko','rusak','kembali','grup'].map(n=>[n,17]):interior?[['depan',17],['bar',17],['tunggu',17],['pos',16],['pc',16],['gaming',17],['senja',17],['plafon',17],['sofa',19],['lewat',17]]:material?[['pc',16],['kursi',13],['sofa',19]]:[])]){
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
