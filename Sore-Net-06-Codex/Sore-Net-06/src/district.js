// Coordinates in metres. The same bays, parking spaces and lamp posts drive drawing and walking.
const bays=[
 ['KOS ANGGREK','Kamar mahasiswa  •  Wi-Fi  •  Bulanan','#425d68','#ffda93'],
 ['WARUNG BU RATIH','Soto ayam    /    Nasi uduk    /    Es jeruk','#b03b27','#ffe9bd'],
 ['Rimbamart','Belanja dekat, setiap hari   •   06–23','#08786c','#fffacb'],
 ['GARASI 08','Ganti oli    •    Ban    •    Servis ringan','#174583','#ffb551'],
 ['Kopi Pelataran','Kopi susu gula aren    /    Seduh manual','#623f39','#ffdeb4']
]
const bayX=i=>i*8-4
const parking=[-5.5,-4.36,-3.22,-2.08]
const gardenLights=[[7,16.35],[17,16.35],[7,19],[17,19]]
const utilities=[-7.5,5,17,29.5]
function districtBlock(x,z){
 if(z>=33.75){
  const offset=x-bayX(clamp(Math.floor((x+8)/8),0,4))
  return z>37.55||Math.abs(offset)>3.62||z<34.35&&Math.abs(offset)>2.22||z>36.35&&offset<1.5||z>34.92&&offset>2.49
 }
 if(Math.abs(z-16.7)<1.3&&x> -6.15&&x< -1.5)return true
 if(Math.abs(z-21.52)<.31&&Math.abs(x-12)<1.51)return true
 if(Math.abs(z-31.34)<.39&&utilities.some(u=>Math.abs(x-u)<.38))return true
 if(gardenLights.some(([u,v])=>Math.hypot(x-u,z-v)<.32))return true
 return Math.hypot(x+6.32,z-17.91)<.36
}
function wetness(t){
 const p=t%187
 return smoothLight(48,56,p)*(1-smoothLight(86,99,p))
}
function streetBudget(){
 return !studio||renderScale<.77?0:Math.min(video.density,renderScale<.89?1:2)
}
// Positions are shared by audio and graphics. Stagger the two directions, brake
// before the crossing, hold for three seconds and accelerate out of the queue.
const laneDelay=[0,0]
const trafficLimits=[2,4,6]
const traffic=Array.from({length:6},(_,id)=>({id,car:id===1||id===2||id===5}))
function trafficFrame(t,budget){
 const n=trafficLimits[budget]
 for(let i=0;i<n;i++){
  const v=traffic[i],dir=i%2?-1:1,p=(t-(probe.start?0:laneDelay[i%2]%14)+(dir>0?18:25))%14
  const d=p<3?0:p<4?(p-3)**2*.5:p<13?p-3.5:10-(14-p)**2*.5
  const offset=(d*5.6+56-6*Math.floor(i/2)+16)%56-16
  v.speed=5.6*clamp(Math.min(p-3,14-p),0,1)
  v.x=12+dir*(offset-15.8);v.z=dir>0?25.72:29.16;v.a=dir*PI/2
 }
 return n
}
// A visitor remains outside until a real slot opens. Only core.tick advances
// the order number, patience, and the four-second walk from door to queue.
const commuters=new WeakMap()
function approaching(s){
 let v=commuters.get(s)
 const id=s.served+s.lost,tail=id+(period(s).rush?3:2)
 if(!v||time<v.start){
  v={start:time,id:tail+1,boarded:false}
  commuters.set(s,v)
 }
 let t=time-v.start
 if(!v.boarded){
  if(t<11.65||tail>v.id)v.id=tail+1
  else if(tail===v.id&&s.entry<.2){v.boarded=true;v.since=time}
 }else if(time-v.since>42&&id>v.id&&Math.hypot(camera.x+2,camera.z-16.7)>12){
  v.start=time;t=0;v.id=tail+1;v.boarded=false
 }
 // Turn through a quarter circle into the driveway, clear of the kerb posts.
 const turn=clamp((t-2.5)/1.5,0,1)*PI/2,u=clamp((t-4)/3,0,1)
 v.a=PI/2-turn
 v.x=-5.08+Math.min(0,t-2.5)*3.14+3*sin(turn)
 v.z=21.49+3*cos(turn)-4.79*(2*u-u*u)
 v.speed=t<4?3.14:3.193*(1-u)
 v.t=t
 return v
}
function advanceStreet(s,dt){
 const budget=streetBudget(),n=trafficFrame(time,budget)
 // Hold the convoy when the player is about to cross its lane.
 for(let k=0;k<2;k++){
  if(Math.abs(camera.z-traffic[k].z)>2.24)continue
  for(let i=k;i<n;i+=2){
   const d=(camera.x-traffic[i].x)*(k?-1:1)
   if(d>0&&d<(traffic[i].car?3.42:2.4)){
    laneDelay[k]+=dt
    trafficFrame(time,budget)
    for(let j=k;j<n;j+=2)traffic[j].speed=0
    break
   }
  }
 }
 approaching(s)
}
function cityRain(){
 if(zone()!=='kota'||camera.z>33.55||camera.z<13.26&&(camera.x<6||camera.x>18))return
 const wet=wetness(time)
 if(wet<.01)return
 g.save()
 g.strokeStyle='rgba(216,237,255,'+(.36*wet)+')'
 g.beginPath()
 for(let i=1;i<=(lowSpec?66:150);i++){
  const k=(i%7+5)/10,x=((i*.618-time*.061*k)%1+1)%1*W,y=((i*.307+time*1.91*k)%1)*H
  g.moveTo(x,y);g.lineTo(x-2*k,y+17*k)
 }
 g.stroke();g.restore()
}
