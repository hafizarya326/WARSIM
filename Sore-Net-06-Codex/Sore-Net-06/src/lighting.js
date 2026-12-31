// Only the renderer reads these settings. The simulation clock and save v4 are unchanged.
const profiles={
 potato:{pixels:355000,shadow:1,fps:30,floor:.68,taps:0},
 ultra: {pixels:3100000,shadow:1536,fps:60,floor:.65,taps:9},
 low:   {pixels:520000, shadow:384, fps:36, floor:.72, taps:1},
 medium:{pixels:990000, shadow:768, fps:45, floor:.69, taps:4},
 high:  {pixels:2100000,shadow:1024,fps:60, floor:.65, taps:9}
}
function smoothLight(a,b,x){
 const t=Math.min(1,Math.max(0,(x-a)/(b-a)))
 return t*t*(3-2*t)
}
function daylight(elapsed,continuous=false){
 // Game skips 02:00 to 11:00. Fade up over the first nine game minutes on reopening.
 const hour=continuous?(13+elapsed/22)%24:11+(2+elapsed/22)%15
 const dusk=smoothLight(14,17.5,hour),dark=smoothLight(17.35,19.45,hour)+1-smoothLight(continuous?5:11,continuous?7:11.15,hour)
 const gold=dusk*(1-dark)
 return {hour,dark,gold,shiftX:(1.14+1.28*dusk)*(1-dark)+.32*dark,
  shiftZ:(.76-.14*(hour-13))*(1-dark)+.21*dark}
}
function nextScale(profile,scale,mean){
 const target=1000/profile.fps
 if(mean>target*(profile===profiles.high?1.2:1.13))return Math.max(profile.floor,scale-.09)
 if(mean<target*1.035)return Math.min(1,scale+.04)
 return scale
}
// Avoid reallocating buffers each time a short, inexpensive view follows a busy one.
function scaleAfterWindow(q,current,mean,fast){
 const next=nextScale(q,current,mean)
 if(next<=current)return {scale:next,fast:0}
 return fast>=2?{scale:next,fast:0}:{scale:current,fast:fast+1}
}
let fastWindows=0
let preferred='medium',renderScale=1,deadline=0,sampleTime=0,samples=0
function profile(){return profiles[preferred]}
function resetBudget(){
 renderScale=1;deadline=sampleTime=samples=fastWindows=0
}
function renderDue(stamp,prev){
 const gap=1000/video.fps
 if(!prev||stamp>deadline+gap)deadline=stamp
 if(stamp+.8<deadline)return false
 deadline+=gap
 return true
}
function adaptResolution(dt){
 if(!video.dynamic)return false
 if(dt<=0||dt>.25){samples=sampleTime=fastWindows=0;return false}
 sampleTime+=dt;samples++
 if(sampleTime<1.25)return false
 const q=profile().fps===video.fps?profile():{...profile(),fps:video.fps}
 const {scale:value,fast}=scaleAfterWindow(q,renderScale,1000*sampleTime/samples,fastWindows)
 fastWindows=fast
 samples=sampleTime=0
 if(Math.abs(value-renderScale)<.001)return false
 renderScale=value
 return true
}
export {daylight,profiles,nextScale,scaleAfterWindow}
