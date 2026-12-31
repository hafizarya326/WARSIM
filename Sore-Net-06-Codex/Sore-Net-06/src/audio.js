// Event-based procedural room sounds, enabled only by a user gesture.
let ac=null,master=null,hiss=null,soundOn=true,typingAt=1,sayAt=15,speakingUntil=0
try{soundOn=localStorage.getItem('sore-sound')!=='off'}catch{}
function soundInit(){
 if(!soundOn)return
 try{
  if(!ac){
   const Audio=window.AudioContext||window.webkitAudioContext
   if(!Audio)return
   ac=new Audio();master=ac.createGain();master.gain.value=video.volume*.0065;master.connect(ac.destination)
   hiss=ac.createBuffer(1,Math.floor(ac.sampleRate*2),ac.sampleRate)
   const d=hiss.getChannelData(0)
   for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
  }
  if(ac.state==='suspended')ac.resume().catch(()=>{})
 }catch{ac=null}
}
function soundMute(paused=false){
 if(ac&&master)master.gain.setTargetAtTime(soundOn&&!paused?video.volume*.0065:0,ac.currentTime,.012)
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
 filter.connect(amp);amp.connect(destination||master);if(noise)src.start(t,Math.random()*1.82);else src.start(t);src.stop(t+duration+.015)
}
let destination=null
function fx(name,x,z){
 if(name==='door'){x??=0;z??=12}
 if(name==='cash'){x??=0;z??=.38}
 if(x!=null)destination=pointBus(x,z)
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
 destination=null
}
// Camera-relative, equal-power stereo with a soft distance roll-off. A wall
// muffles sources on the other side. The last few metres fade to silence.
function acoustic(x,z){
 const u=x-camera.x,v=z-camera.z,d=Math.hypot(u,v),wall=zone(x,z)!==zone()&&Math.abs(z-12)>.35
 return {pan:clamp((u*cos(camera.yaw)-v*sin(camera.yaw))/Math.max(d,1),-.95,.95),
  gain:(wall?.27:1)*(1-smoothLight(15,27,d))/(1+.069*d*d)}
}
function pointBus(x,z){
 if(!ac||!soundOn)return null
 const pos=acoustic(x,z),gain=ac.createGain()
 gain.gain.value=pos.gain
 if(ac.createStereoPanner){
  const p=ac.createStereoPanner()
  p.pan.value=pos.pan;gain.connect(p);p.connect(master)
 }else gain.connect(master)
 return gain
}
// Reuse the same sources for the whole session. Automation follows moving engines.
const beds=new Map()
let mixAt=0,lastGoal='',line='Woi, curang!',turnToSpeak=0
function bed(key,x,z,volume,hz,motor=false){
 let b=beds.get(key)
 if(!b){
  if(!volume)return
  const gain=ac.createGain(),pan=ac.createStereoPanner(),src=motor?ac.createOscillator():ac.createBufferSource()
  const tone=motor?src:ac.createBiquadFilter()
  if(motor)src.type='triangle'
  else{
   src.buffer=hiss;src.loop=true;src.playbackRate.value=.72+Math.random()*.64
   tone.type='bandpass';tone.Q.value=.69;src.connect(tone)
  }
  gain.gain.value=0;tone.connect(gain);gain.connect(pan);pan.connect(master)
  src.start();b={gain,pan,tone};beds.set(key,b)
 }
 const pos=acoustic(x,z),now=ac.currentTime
 b.gain.gain.setTargetAtTime(volume*pos.gain,now,.08)
 b.pan.pan.setTargetAtTime(pos.pan,now,.047)
 b.tone.frequency.setTargetAtTime(hz,now,.094)
}
function mixStreet(){
 const n=trafficLimits[streetBudget()]
 for(const v of traffic){
  const pitch=(v.car?53:77)+v.speed*(v.car?5:10)+2*sin(time*13+v.id)
  bed('mesin'+v.id,v.x||0,v.z||25,v.id<n?.064:0,pitch,true)
 }
 const rider=approaching(state)
 bed('parkir',rider.x,rider.z,rider.t<7?.072:0,71+rider.speed*17,true)
 const wet=wetness(time),out=zone()==='kota'
 for(const k of [-1,1])bed('hujan'+k,out?camera.x+2*k:(zone()==='toko'?24:0)+k,out?camera.z+1:12,
  wet*(camera.z>33.5?.034:.078),1800+390*k+90*sin(time))
 const open=!state.biz||isOpen(state)
 bed('AC',-5.45,3.1,open&&state.biz?.switches.ac!==false?.062:0,274+19*sin(time*.87))
 for(let i=0;i<state.pcs.length;i++){
  const [x,z]=deskAt(i),p=state.pcs[i]
  bed('kipas'+i,x,z,p.off||p.fault?0:p.left?.041:open?.013:0,420+i*47+18*sin(time+i))
 }
 bed('air',12,17.7,.075,1160+97*sin(time*1.31))
}
function speakAt(x,z,msg,cashier=false){
 const vol=acoustic(x,z).gain
 if(vol<.036||!soundOn||!video.volume)return
 try{
  const api=window.speechSynthesis,voice=api?.getVoices().find(v=>/^id([-_]|$)/i.test(v.lang)&&v.localService)
  if(voice&&window.SpeechSynthesisUtterance){
   if(api.speaking)return
   const phrase=new window.SpeechSynthesisUtterance(msg)
   phrase.lang='id-ID';phrase.voice=voice;phrase.rate=1.04+Math.random()*.13
   phrase.pitch=cashier?.94:1.12;phrase.volume=.007*video.volume*vol
   api.speak(phrase);return
  }
 }catch{}
 // Offline room murmur when Indonesian speech synthesis isn't installed.
 destination=pointBus(x,z)
 for(let j=0;j<5;j++){
  const f=(cashier?139:184)+Math.random()*39,d=.14+j*.168
  sound(f,f*(j%2?.81:1.11),.24,.047,'triangle',d)
  sound(630+Math.random()*500,423,.23,.041,'noise',d)
 }
 destination=null
}
function shout(msg='Woi, curang!',x=-.9,z=3.18){
 speakingUntil=time+2.6;line=msg
 speakAt(x,z,msg)
}
function ambience(){
 if(!ac||!soundOn||ac.state!=='running')return
 if(time>=mixAt&&ac.createStereoPanner){mixAt=time+.066;mixStreet()}
 if(time>=typingAt){
  const active=[]
  state.pcs.forEach((p,i)=>{if(p.left&&p.age>=5&&!p.fault)active.push(i)})
  typingAt=time+.096+Math.random()*(active.length?.73/active.length:1)
  if(active.length)fx(Math.random()<.78?'type':'click',...deskAt(active[Math.floor(Math.random()*active.length)]))
 }
 if(time>=sayAt){
  sayAt=time+16+Math.random()*16
  const i=state.pcs.findIndex(p=>p.left&&p.age>=5&&!p.fault)
  if(turnToSpeak++%2&&i>=0)shout(['Woi, curang!','Jaga kiri, Bang!','Satu ronde lagi, ya?'][Math.floor(Math.random()*3)],...deskAt(i))
  else if(!state.arrive&&isOpen(state))speakAt(0,1.5,order(state).pair?'Dua stik ya, Bang!':'Masih ada yang kosong?')
 }
 const p=state.ps
 if(p.left&&!p.broken){
  const game=matchState(37-p.left,p.games),key=p.games+'-'+game.leg
  if(game.age<.37&&lastGoal!==key){
   lastGoal=key;destination=pointBus(4.56,10.6)
   for(let k=0;k<8;k++)sound(390+Math.random()*260,1290+Math.random()*320,1.54,.15,'noise',k*.057)
   destination=null
  }
 }
}
