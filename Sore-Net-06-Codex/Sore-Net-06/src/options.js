// Graphics and input preferences are local to this device, independent of save v4.
const settingsKey='sore-options-07'
const presetNames={auto:'Auto Detect',potato:'Potato',low:'Low',medium:'Medium',high:'High',ultra:'Ultra'}
const presets={
 potato:{scale:80,shadow:0,aa:0,texture:0,reflections:false,bloom:false,density:0,fps:30,dynamic:true},
 low:{scale:100,shadow:1,aa:0,texture:0,reflections:false,bloom:false,density:0,fps:36,dynamic:true},
 medium:{scale:100,shadow:2,aa:1,texture:1,reflections:true,bloom:true,density:1,fps:45,dynamic:true},
 high:{scale:100,shadow:3,aa:2,texture:2,reflections:true,bloom:true,density:2,fps:60,dynamic:true},
 ultra:{scale:110,shadow:4,aa:2,texture:2,reflections:true,bloom:true,density:2,fps:60,dynamic:true}
}
const videoRanges={scale:[50,120],shadow:[0,4],aa:[0,2],texture:[0,2],density:[0,2]}
function capabilities(accelerated,samples,texture,cores,memory,mobile){
 const ultra=accelerated&&samples>=4&&texture>=8192&&cores>=8&&memory>=8&&!mobile
 const auto=!accelerated||cores<=2||memory<=2?'potato':mobile||cores<6||memory<6?'low':'medium'
 return {ultra,auto}
}
function normalizePrefs(raw,caps){
 const preset=typeof raw?.preset==='string'&&Object.hasOwn(presetNames,raw.preset)&&
  (raw.preset!=='ultra'||caps.ultra)?raw.preset:'auto'
 const resolved=preset==='auto'?caps.auto:preset
 const values={...presets[resolved]},custom=raw?.custom||{}
 // Keep automatic selection portable across displays and renderer changes.
 for(const k of Object.keys(values)){
  const v=custom[k],range=videoRanges[k]
  if(typeof values[k]==='boolean'&&typeof v==='boolean'||k==='fps'&&[24,30,36,45,60,90].includes(v)||
   range&&Number.isInteger(v)&&v>=range[0]&&v<=range[1])values[k]=v
 }
 if(!caps.ultra)values.shadow=Math.min(3,values.shadow)
 if(!caps.msaa&&values.aa===2)values.aa=1
 const percent=(n,max,min,def)=>Number.isInteger(n)&&n<=max&&n>=min?n:def
 return {preset,resolved,...values,volume:percent(raw?.volume,100,0,80),sensitivity:percent(raw?.sensitivity,200,25,100)}
}
let caps={ultra:false,auto:'medium',msaa:false},video=normalizePrefs({},caps)
function tune(raw){
 video=normalizePrefs(raw,caps)
 preferred=video.resolved
 lowSpec=preferred==='potato'||preferred==='low'
 forceHD=video.preset!=='auto'
}
function configureDevice(){
 const gl=gpu&&gpuCanvas.getContext('webgl2')
 const samples=gl?gl.getParameter(gl.MAX_SAMPLES):0
 const mobile=/Android|iPhone|iPad/.test(navigator.userAgent)||navigator.maxTouchPoints>0&&window.innerWidth<950
 caps={...capabilities(!!gpu&&!gpu.softGPU,samples,gl?gl.getParameter(gl.MAX_TEXTURE_SIZE):0,
  navigator.hardwareConcurrency||4,navigator.deviceMemory||4,mobile),msaa:!!gpu?.msaa}
 try{
  const saved=JSON.parse(localStorage.getItem(settingsKey))
  if(saved)return tune(saved)
  const old=localStorage.getItem('sore-quality')
  if(localStorage.getItem('sore-low')==='on')return tune({preset:'low'})
  if(!old&&gpu?.softGPU&&localStorage.getItem('sore-gpu')==='on')return tune({preset:'medium'})
  if(old&&Object.hasOwn(presetNames,old))return tune({preset:old})
 }catch{}
 tune({})
}
function persistOptions(){
 const custom={}
 for(const key of Object.keys(presets.medium)){
  if(video[key]!==presets[preferred][key])custom[key]=video[key]
 }
 try{
  localStorage.setItem(settingsKey,JSON.stringify({preset:video.preset,custom,volume:video.volume,sensitivity:video.sensitivity}))
  localStorage.setItem('sore-quality',preferred)
  localStorage.setItem('sore-low',lowSpec?'on':'off')
  localStorage.setItem('sore-sound',soundOn?'on':'off')
  return true
 }catch{return false}
}
function qualityName(){
 return studio?presetNames[preferred]:lowSpec?'Canvas · Hemat':'Canvas'
}
function qualityCycle(){
 const preset=!gpu?(lowSpec?'medium':'low'):lowSpec?'medium':preferred==='medium'?'high':'low'
 tune({preset,volume:video.volume,sensitivity:video.sensitivity})
 persistOptions()
}
export {capabilities,normalizePrefs,presets}
