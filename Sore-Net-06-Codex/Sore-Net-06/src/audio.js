// Event-based procedural room sounds, enabled only by a user gesture.
let ac=null,master=null,hiss=null,soundOn=true,typingAt=1,trafficAt=8,sayAt=15,speakingUntil=0
try{soundOn=localStorage.getItem('sore-sound')!=='off'}catch{}
function soundInit(){
 if(!soundOn)return
 try{
  if(!ac){
   const Audio=window.AudioContext||window.webkitAudioContext
   if(!Audio)return
   ac=new Audio();master=ac.createGain();master.gain.value=.52;master.connect(ac.destination)
   hiss=ac.createBuffer(1,Math.floor(ac.sampleRate*2),ac.sampleRate)
   const d=hiss.getChannelData(0)
   for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
  }
  if(ac.state==='suspended')ac.resume().catch(()=>{})
 }catch{ac=null}
}
function soundMute(paused=false){
 if(ac&&master)master.gain.setTargetAtTime(soundOn&&!paused?.52:0,ac.currentTime,.012)
 if(paused||!soundOn)try{window.speechSynthesis?.cancel()}catch{}
}
function toggleSound(){
 soundOn=!soundOn
 try{localStorage.setItem('sore-sound',soundOn?'on':'off')}catch{}
 soundInit();soundMute();fx('click')
}
function sound(freq,end,duration,volume,wave='sine',delay=0){
 if(!ac||!soundOn||ac.state!=='running')return
 const t=ac.currentTime+delay,amp=ac.createGain(),noise=wave==='noise',src=noise?ac.createBufferSource():ac.createOscillator()
 const filter=noise?ac.createBiquadFilter():src
 if(noise){src.buffer=hiss;src.loop=true;filter.type='bandpass';filter.Q.value=.85;src.connect(filter)}
 else src.type=wave
 filter.frequency.setValueAtTime(freq,t);filter.frequency.exponentialRampToValueAtTime(end,t+duration)
 amp.gain.setValueAtTime(.00001,t)
 amp.gain.exponentialRampToValueAtTime(volume,t+Math.min(.01,duration*.2))
 amp.gain.exponentialRampToValueAtTime(.00001,t+duration)
 filter.connect(amp);amp.connect(master);src.start(t);src.stop(t+duration+.015)
}
function fx(name){
 if(name==='click'){sound(2700,1100,.044,.15,'noise');sound(760,510,.043,.045,'triangle',.038)}
 if(name==='type'){sound(1400+Math.random()*600,280,.086,.092,'noise');sound(490,225,.061,.038,'triangle',.011)}
 if(name==='door'){sound(145,65,.28,.13,'noise');sound(1580,1450,.42,.054,'sine',.025);sound(1115,1034,.52,.035,'sine',.108)}
 if(name==='cash'){sound(1040,1010,.43,.116);sound(1560,1520,.47,.062,'sine',.10);sound(360,90,.17,.33,'noise')}
 if(name==='repair'){sound(130,180,.16,.11,'triangle');sound(690,770,.26,.065,'sine',.09)}
 if(name==='fault'){sound(155,64,.36,.12,'triangle');sound(350,80,.23,.069,'noise')}
 if(name==='motor'&&ac&&soundOn){
  const t=ac.currentTime
  for(const [n,v] of [[1,.09],[2,.037],[3,.014]]){
   const a=ac.createOscillator(),b=ac.createGain();a.type='triangle'
   a.frequency.setValueAtTime(65*n,t);a.frequency.linearRampToValueAtTime(129*n,t+1.18);a.frequency.linearRampToValueAtTime(64*n,t+2.9)
   b.gain.setValueAtTime(.00001,t);b.gain.linearRampToValueAtTime(v,t+1.19);b.gain.exponentialRampToValueAtTime(.00001,t+3.13)
   a.connect(b);b.connect(master);a.start(t);a.stop(t+3.2)
  }
  sound(280,75,1.86,.05,'noise',.78)
 }
}
function shout(){
 speakingUntil=time+2.6
 if(!soundOn)return
 try{
  const api=window.speechSynthesis
  if(!api||api.speaking||!window.SpeechSynthesisUtterance)return
  const voice=api.getVoices().find(v=>/^id([-_]|$)/i.test(v.lang)&&v.localService)
  if(!voice)return
  const msg=new window.SpeechSynthesisUtterance('Woi, curang!')
  msg.lang='id-ID';msg.voice=voice;msg.rate=1.15;msg.pitch=1.21;msg.volume=.65
  api.speak(msg)
 }catch{}
}
function ambience(){
 const n=state.pcs.filter(p=>p.left>0&&p.age>=5&&!p.fault).length
 if(n&&time>=typingAt){typingAt=time+.095+Math.random()*.6/n;fx(Math.random()<.8?'type':'click')}
 if(time>=trafficAt){trafficAt=time+21+Math.random()*16;fx('motor')}
 if((n||state.ps.left)&&time>=sayAt){sayAt=time+30+Math.random()*17;shout()}
}
