// This scene uses a private save object and never advances the player's clock.
function startProbe(){
 const full=fresh()
 full.pcs=Array.from({length:6},(_,id)=>({...machine(),id,age:5,left:42,uses:1}))
 full.served=7;full.hired=[true,true];full.entry=4
 Object.assign(full.ps,{parts:[0,1,2,3,4],id:6,age:5,left:31})
 probe={start:1,frames:0,elapsed:0,result:'',scene:full,origin:{...camera},oldTime:time}
 openMode('probe')
 last=0;home();renderWorld(full)
}
function stopProbe(completed=false){
 if(!probe.start)return
 if(completed)probe.result=(probe.frames/probe.elapsed).toFixed(1)+' FPS • '+(studio?qualityName():lowSpec?'Hemat':'Canvas')
 Object.assign(camera,probe.origin);time=probe.oldTime
 probe.scene=null;probe.start=0
 openMode('pause');last=0;renderWorld(state);drawHud()
}
function advanceProbe(dt){
 if(dt>0){probe.frames++;probe.elapsed+=dt}
 const t=probe.elapsed
 if(t>=20){stopProbe(true);return}
 time=probe.oldTime+t
 const scene=probe.scene
 scene.pcs[0].age=clamp(t,0,5)
 scene.ps.age=clamp(t-6,0,5)
 scene.ps.left=t<6?0:37-(t-6)
 if(t<5)Object.assign(camera,{x:-2.18,z:1.19,tilt:.24,yaw:1.22-2.12*Math.min(1,t/4.45)})
 else if(t<11)Object.assign(camera,{x:3.96,z:2.13,tilt:.15,yaw:-1.37+1.2*Math.min(1,(t-5)/5.5)})
 else if(t<16)Object.assign(camera,{x:2.89,z:9.39,tilt:.036,yaw:1.10-.36*sin((t-11)*PI/5)})
 else home()
 renderWorld(scene);drawHud()
}
function probeHud(){
 const x=W/2,y=H-66
 textBadge('Tes HP   /   '+Math.ceil(20-probe.elapsed)+' detik',x,39,224,15,gold)
 textBadge('6 PC  +  2 pemain PS  +  2 pegawai',x,73,Math.min(W-10,290),13)
 button('abort','Hentikan tes',x-92,y,184,45,gold)
}
