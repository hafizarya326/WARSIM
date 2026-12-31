// Compare the same camera path with both standalone builds. Hooks exist only in
// local, in-memory test pages. A fresh context isolates each cold load and tour.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..'),folder=path.join(root,'docs/business')
fs.mkdirSync(folder,{recursive:true})
const [platform='desktop',rounds='3',duration='8',filter='']=process.argv.slice(2)
assert.ok(['desktop','mobile','software'].includes(platform))
const seconds=Number(duration),software=platform==='software',mobile=platform==='mobile'
const reference=process.argv.includes('--reference07')
const file=path.join(folder,(reference?'reference07-':filter?'pilot-':'perf-')+platform+'.json')
function measure(preset){
 if(['hd06','low06'].includes(preset))localStorage.setItem('sore-low',preset==='low06'?'on':'off')
 else localStorage.setItem('sore-options-07',JSON.stringify({preset}))
 const m=window.audit={calls:0,tri:0,mem:0,peak:0,records:[]}
 if(!window.WebGL2RenderingContext)return
 const p=WebGL2RenderingContext.prototype
 for(const [name,count,instances] of [['drawArrays',2],['drawArraysInstanced',2,3],['drawElements',1],['drawElementsInstanced',1,4]]){
  const fn=p[name]
  p[name]=function(...args){
   m.calls++
   if(args[0]===this.TRIANGLES)m.tri+=args[count]/3*(instances?args[instances]:1)
   return fn.apply(this,args)
  }
 }
 // Only GL textures are counted. Replacing storage on the same handle
 // removes the old estimate. Do not retain WebGLTextures in a strong Map.
 const textures=new WeakMap(),units=[]
 let active=0
 const record=()=>textures.get(units[active])
 function count(r){
  m.mem-=r.bytes
  r.bytes=0
  let {w,h}=r
  for(let l=0;l<=(r.mip?r.max:0);l++){
   r.bytes+=w*h*4
   if(w===1&&h===1)break
   w=Math.max(1,w>>1);h=Math.max(1,h>>1)
  }
  m.mem+=r.bytes;m.peak=Math.max(m.peak,m.mem)
 }
 const wrap=(key,callback)=>{
  const fn=p[key]
  p[key]=function(...args){callback.apply(this,args);return fn.apply(this,args)}
 }
 wrap('activeTexture',function(n){active=n-this.TEXTURE0})
 wrap('bindTexture',(t,v)=>{
  units[active]=v
  if(v&&!textures.has(v))textures.set(v,{bytes:0,max:32})
 })
 wrap('texParameteri',function(t,n,v){if(n===this.TEXTURE_MAX_LEVEL)record().max=v})
 wrap('texImage2D',function(...args){
  const r=record()
  if(args[1]||!r)return
  r.w=args.length===6?args[5].width:args[3]
  r.h=args.length===6?args[5].height:args[4]
  r.mip=false;count(r)
 })
 wrap('generateMipmap',()=>{const r=record();r.mip=true;count(r)})
 wrap('deleteTexture',obj=>{const r=textures.get(obj);if(r){m.mem-=r.bytes;textures.delete(obj)}})
}
const cache={}
function fixture(old){
 if(cache[old])return cache[old]
 const raw=fs.readFileSync(path.join(root,'Sore-Net-0'+(old?'6':reference?'7':'8')+'.html'),'utf8')
 // Use RAF-to-RAF intervals including the work just submitted. Do not time
 // page automation, menu clicks, downloads or the last partial frame.
 const hook=`
 window.runTour=()=>{
  audit.records.length=0
  time=3;startProbe()
  audit.name=qualityName()
  audit.preset=${old?"lowSpec?'low06':'hd06'":"preferred"}
 }
 window.finished=()=>!!probe.result
 `
 const data=raw.replace(/\r\n/g,'\n').replace('resize();initArt();',hook+'resize();initArt();')
  .replace('function triangle(A,B,C,color,img){','function triangle(A,B,C,color,img){audit.tri++;')
  .replace('function advanceProbe(dt){',`function advanceProbe(dt){
   if(dt>0)audit.records.push([dt*1000,audit.calls,audit.tri,sw,sh])
   audit.calls=audit.tri=0`)
  .replace('const t=probe.elapsed','const t=probe.elapsed*'+(20/seconds))
  .replace(old?'save();renderWorld(state);drawHud();requestAnimationFrame(loop)':"showFront('title')\n requestAnimationFrame(loop)",
   old?'save();renderWorld(state);drawHud();audit.ready=performance.now();requestAnimationFrame(loop)':"showFront('title');audit.ready=performance.now()\n requestAnimationFrame(loop)")
 assert.ok(data.includes('audit.ready=')&&data.includes('audit.records.push'))
 return cache[old]={data,bytes:Buffer.byteLength(raw)}
}
function summarize(records){
 const n=records.length,avg=a=>a.reduce((s,t)=>s+t,0)/a.length
 assert.ok(n>=2)
 const ms=records.map(r=>r[0]).sort((a,b)=>a-b),pct=x=>+ms[Math.ceil(n*x)-1].toFixed(2)
 const fps=a=>+(1000/avg(a)).toFixed(2)
 return {frames:n,seconds:+(avg(ms)*n/1000).toFixed(3),fps:fps(ms),low1:fps(ms.slice(-Math.ceil(.01*n))),
  p50:pct(.50),p95:pct(.95),p99:pct(.99),calls:+avg(records.map(r=>r[1])).toFixed(2),triangles:Math.round(avg(records.map(r=>r[2]))),
  sizes:[...new Set(records.map(r=>r[3]+'x'+r[4]))]}
}
async function main(){
 const viewport=mobile?{width:390,height:844}:{width:1366,height:768}
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
  args:['--enable-precise-memory-info',...(software?['--disable-webgl']:[])]})
 const runs=[],errors=[],report={platform,viewport,chrome:browser.version(),seconds,started:new Date().toISOString(),runs,errors}
 try{
  const choices=filter?filter.split(','):[...(platform==='desktop'?['low06','hd06']:[]),'potato','low','medium','high',...(platform==='desktop'?['ultra']:[]),'auto']
  for(let run=1;run<=Number(rounds);run++)for(const preset of choices){
   const old=preset.endsWith('06'),{data,bytes}=fixture(old)
   const context=await browser.newContext({viewport,hasTouch:mobile,isMobile:mobile,deviceScaleFactor:mobile?2:1})
   const p=await context.newPage()
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   await p.addInitScript(measure,preset)
   await p.route('http://localhost/',route=>route.fulfill({contentType:'text/html',body:data}))
   await p.goto('http://localhost/')
   await p.waitForFunction(()=>window.audit?.ready,null,{timeout:45000})
   if(!old)await p.locator('#title button.primary').click()
   const meta=await p.evaluate(()=>{
    const gl=hd.style.display==='block'&&hd.getContext('webgl2')
    return {load:Math.round(audit.ready),gpu:gl?gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL):'Canvas 2D'}
   })
   assert.equal(meta.gpu==='Canvas 2D',software,JSON.stringify(meta))
   if(!software)assert.doesNotMatch(meta.gpu,/swiftshader|llvmpipe/i)
   await p.waitForTimeout(1100)
   await p.evaluate(()=>runTour())
   await p.waitForFunction(()=>finished(),null,{timeout:90000,polling:120})
   const metrics=await p.evaluate(()=>({
    ...audit,heap:performance.memory.usedJSHeapSize,error:hd.style.display==='block'?hd.getContext('webgl2').getError():0}))
   assert.equal(metrics.error,0)
   assert.deepEqual(errors,[])
   if(preset!=='auto')assert.equal(metrics.preset,preset)
   const mib=n=>+(n/1048576).toFixed(2)
   const row={preset,run,bytes,...meta,resolved:metrics.preset,heapMiB:mib(metrics.heap),
    textureMiB:software?null:mib(metrics.peak),...summarize(metrics.records)}
   runs.push(row)
   console.log(run,preset,row.resolved,row.fps,row.low1,row.p99,row.calls,row.triangles,row.heapMiB,row.textureMiB,row.load)
   fs.writeFileSync(file,JSON.stringify(report,null,2)+'\n')
   await context.close()
  }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
