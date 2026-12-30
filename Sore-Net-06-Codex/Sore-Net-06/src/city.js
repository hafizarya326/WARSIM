const trees=[[7.8,13.45],[16.2,13.45],[8.1,21.45],[15.9,21.45],[-6.7,18.8],[30.8,18.8],[-2,32],[6.4,32],[18,32],[25.9,32]]
const benches=[[8.4,15.51],[15.6,15.51],[8.4,19.92],[15.6,19.92]]
const poles=[-6,1.6,6,18,22.4,30]
const zone=(x=camera.x,z=camera.z)=>z<12&&x<=6.05?'warnet':z<12&&x>=17.95?'toko':'kota'
const locationName=()=>zone()==='warnet'?'Sore.net':zone()==='toko'?'Toko Rakit PC':Math.hypot(camera.x-12,camera.z-17.7)<6?'Taman Melati':camera.z>23.6?'Jl. Kenanga':'Gang Melati'
function cityBlock(x,z){
 if(x< -8||x>32||z< -1.77||z>33.6||z<12.27&&(x< -5.73||x>29.73))return true
 if(z<12.27&&x<6.29){
  if(x< -5.73||x>5.73||z>11.53&&Math.abs(x)>1.01)return true
  if(z<11.53)return roomBlock(x,z)
 }
 if(z<12.27&&x>17.71){
  if(x<18.27||x>29.73||z>11.53&&Math.abs(x-24)>1.01)return true
  if(z<11.53)return storeBlock(x,z)
 }
 if(Math.hypot(x-12,z-17.7)<1.88)return true
 if(trees.some(([a,b])=>Math.hypot(x-a,z-b)<.45))return true
 if(benches.some(([a,b])=>Math.abs(x-a)<1.2&&Math.abs(z-b)<.56))return true
 if(poles.some(a=>Math.hypot(x-a,z-23.39)<.35))return true
 return false
}
function cityArt(){
 storeArt()
 const title=(s,c,b='#fff3cd')=>label(s,c,b,1024,108)
 art.front=title('SORE.NET    /    WARNET','#114355','#7df7df')
 art.store=title('TOKO RAKIT PC','#26345d','#ffe5a1')
 art.park=title('TAMAN MELATI','#146559')
 art.out=title('KELUAR    ›    TAMAN','#16485d','#ffcf5a')
 art.road=title('JL. KENANGA','#185742')
 art.names=['KOPI   PAGI','TOKO BUKU','BENGKEL 88','NASI GORENG','FOTO KITA','HOTEL SENJA','KEDAI TEH'].map((s,i)=>title(s,['#943933','#1a585c','#234676','#92352e'][i%4]))
 art.horizon=tex(720,220,(c,w,h)=>{
  c.fillStyle='#9bbec8';c.fillRect(0,0,w,h)
  for(let i=0;i<26;i++){c.fillStyle=i%2?'#66929d':'#80a5ac';c.fillRect(28*i,50+64*sin(i*3),29,210)}
 })
 const tile=(color,joint)=>tex(192,192,(c,w,h)=>{
  c.fillStyle=joint;c.fillRect(0,0,w,h)
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   c.fillStyle=color;c.fillRect(i*48,j*48,47,47)
   c.fillStyle='rgba(255,255,240,.14)';c.fillRect(i*48,j*48,47,2)
  }
 })
 art.pave=tile('#d7b995','#bda486');art.walk=tile('#f1d3a4','#dabb88')
 art.shrub=tex(256,256,(c,w,h)=>{
  c.fillStyle='#82b55d';c.fillRect(0,0,w,h)
  for(let i=0;i<700;i++){c.fillStyle=i%2?'#77af56':'#8dbb63';c.fillRect((i*47)%256,(i*i*17+i*13)%256,3,4)}
 })
}
function skyFill(night){
 if(studio)return
 for(let i=0;i<sh;i++){
  const y=(sh/2-i)/focus,level=clamp((y*cp-sp)*1.16+.10,0,1)
  const l=night?[65,68,114]:[255,228,181],u=night?[16,25,56]:[76,183,226]
  const t=1-(1-level)**2
  pixels.fill((0xff000000|(l[2]+(u[2]-l[2])*t)<<16|(l[1]+(u[1]-l[1])*t)<<8|(l[0]+(u[0]-l[0])*t)|0)>>>0,i*sw,(i+1)*sw)
 }
}
function front(x,shop,night){
 const c=shop?'#38477c':'#126569',trim=shop?'#ffa551':'#ffd357'
 box(x,5.4,5,12.14,2.5,14.12,c)
 box(x,6.67,5,12.35,.25,14.38,trim)
 for(const n of [-1,1]){
  box(x+3.65*n,1.78,12.08,4.67,3.55,.11,c)
  box(x+3.61*n,1.82,12.15,3.98,2.04,.13,trim)
  sign(x+3.61*n,1.82,12.23,3.81,1.9,night&&!studio?art.night:art.horizon,PI)
  box(x+3.61*n,1.82,12.26,.091,2,.075,c)
  box(x+1.26*n,1.52,12.09,.152,3.15,.19,trim)
  for(let i=0;i<3;i++)box(x+n*(1.04+i*1.95),5.52,12.1,1.48,1.04,.16,night?'#ffcc79':'#20445d')
 }
 box(x,3.63,12.1,12.12,1.14,.23,c)
 sign(x,3.75,12.24,8.12,.85,shop?art.store:art.front,PI)
 for(let i=0;i<16;i++)box(x-5.63+i*.75,3.08,12.57,.758,.144,1.36,i%2?trim:'#fff3cf')
 sign(x,2.76,12.20,1,.33,art.door,PI)
}
function tree(x,z,i){
 if(!visible(x,2,z,3.43))return
 oval(x,.037,z,3.35,.013,2.76,'#588647')
 oval(x,1.32,z,.451,3.63,.448,'#82533b')
 for(let k=0;k<5;k++){
  const a=2.39*k+i
  oval(x+.83*sin(a),3.22+.31*cos(k*3),z+.83*cos(a),2.34,2.48,2.39,['#4c9952','#387e4e','#6aaf56','#509548','#73b456'][k])
 }
 oval(x,4.23,z,2.74,2.07,2.86,'#79b951')
}
function buildings(night){
 for(let i=0;i<7;i++){
  const x=-9+i*7,h=7+3*(i*7%3)
  const c=['#df8559','#98a9ab','#ecb05b','#dfc295','#79a099'][i%5]
  box(x,h/2,38,6.9,h,7.2,c);box(x,h,38,7.11,.28,7.51,'#4d5566')
  box(x,1.43,34.26,5.75,2.86,.37,'#2a4652')
  box(x,1.31,34,1.58,2.6,.16,'#1b3039')
  box(x,2.91,33.97,6.95,.15,1.2,'#ffce8a')
  sign(x,3.61,34.22,5.93,.78,art.names[i])
  for(let n=0;n<3;n++)for(let r=0;r<(h-4)/3;r++){
   box(x+(n-1)*1.94,5.46+r*2.8,34.33,1.37,1.58,.24,night&&(n+r+i)%3?'#ffda88':'#345867')
   box(x+(n-1)*1.94,4.65+r*2.8,34.20,1.52,.09,.41,'#ffe1b0')
  }

  if(i<4)box(8+i*2.74,3.84,-4,2.73,7.69+i*3,4,'#80a0ad')
  for(const side of [-1,1]){
   const a=12+side*24.69,z=-1+i*6.75
   box(a,h*.5,z,8,h,6.71,c)
   for(let r=0;r<3;r++)box(a-side*4,2+r*2.55,z,.16,1.13,5.11,night&&i%2?'#ffa868':'#416881')
  }
 }
}
function cityStatic(night){
 const outside=zone()==='kota'
 ground(12,16,44,40,art.pave,-.04)
 for(let n=0;n<10;n++){
  ground(-6+n*4,14.01,4,4,art.walk,.001)
  ground(-6+n*4,21.72,4,4,art.pave,.002)
 }
 if(outside){
  front(0,false,night);front(24,true,night)
  for(const x of [0,24]){
   box(x-6,2.08,5,.12,4.18,14,x?'#38477c':TEAL)
   box(x+6,2.08,5,.12,4.18,14,x?'#38477c':TEAL)
   if(camera.z>=23||Math.abs(camera.x-x)>=10)box(x,1.5,11.79,2.7,3,.1,'#1e3844')
  }
 }
 buildings(night)
 box(12,-.037,27.42,44,.064,7.32,'#434b59')
 for(let i=0;i<13;i++)box(-8+i*3.33,.007,27.44,1.55,.012,.121,'#fff4d4')
 for(const x of [0,24])for(let i=0;i<10;i++)box(x,.011,24.29+i*.7,2.76,.01,.39,'#eae5d4')
 for(const z of [23.81,31.09])for(let i=0;i<33;i++)box(-8+i*1.28,.036,z,1.283,.11,.17,i%2?'#323844':'#ede5d0')
 for(const x of poles){
  box(x,2.28,23.39,.105,4.56,.105,INK);box(x,4.56,23.91,.087,.11,1.15,INK)
  box(x,4.51,24.47,.46,.18,.76,night?'#fff9be':CREAM)
  if(night)oval(x,.02,25,2.22,.015,2.73,'#9e815a')
 }
 sign(1.58,2.68,23.27,1.96,.32,art.road)
 for(let i=0;i<4;i++){
  const x=i%2?15.34:8.66,z=i<2?14.58:20.79
  ground(x,z,4.52,4.32,art.shrub,.025)
  for(let k=0;k<6;k++)oval(x-1.68+k*.69,.21,z+(i<2?-1:1)*1.86,.84,.62,.69,k%2?'#43905d':'#347c53')
 }
 ground(12,17.7,2.23,11.4,art.walk,.03)
 ground(12,17.7,11.8,1.97,art.walk,.032)
 for(const [x,z] of benches){
  const s=z>17.7?1:-1
  for(let i=0;i<3;i++)box(x,.47,z+(i-1)*.16,1.86,.1,.145,WOOD)
  for(let i=0;i<2;i++)box(x,.76+i*.18,z+s*.245,1.86,.149,.085,WOOD)
  for(const k of [-1,1])box(x+k*.735,.45,z+s*.13,.085,.9,.148,INK)
 }
 trees.forEach(([x,z],i)=>tree(x,z,i))
 if(visible(12,1.15,17.7,3.12)){
  oval(12,.22,17.7,3.33,.73,3.33,'#d3b991')
  oval(12,.49,17.7,3.31,.22,3.31,CREAM)
  oval(12,.54,17.7,3.1,.19,3.1,'#50d4de')
  oval(12,1.18,17.7,.59,1.51,.59,'#52939c')
  oval(12,1.61,17.7,1.42,.32,1.42,'#ffda8d')
  oval(12,1.72,17.7,1.22,.18,1.22,'#65e3e9')
 }
 for(const x of [10.94,13.06])box(x,.53,21.52,.068,1.06,.078,BROWN)
 sign(12,.86,21.57,2.91,.44,art.park,PI)
 sign(12,.86,21.47,2.91,.44,art.park)
}
function motor(x,z,dir){
 if(!visible(x,1,z,1.6))return
 const c=dir===1?'#ed623e':'#32acc6'
 for(const n of [-1,1]){
  oval(x+.637*n,.337,z,.66,.66,.187,INK)
  oval(x+.637*n,.337,z,.375,.375,.2,'#94a4b7')
 }
 oval(x,.57,z,1.46,.49,.417,c)
 oval(x-.107*dir,.806,z,1.11,.164,.381,'#33293b')
 oval(x+dir*.512,.918,z,.412,.842,.376,c)
 oval(x+.732*dir,1.19,z,.174,.181,.23,'#ffeca5')
 box(x+.43*dir,1.24,z,.127,.086,.747,INK)
 person(x-.169*dir,z,dir>0?14:16,dir*PI/2,0,1,-1,0,true,true)
}
function cityMotion(){
 if(visible(12,1.29,17.7,2.91)){
  for(let i=0;i<8;i++){
   const a=i*PI/4
   for(let j=0;j<5;j++){
    const t=(time*1.05+j*.2+i*.133)%1,r=.49+.756*t
    oval(12+r*cos(a),1.76+.82*t-1.96*t*t,17.7+r*sin(a),.062,.144,.062,j%2?'#c2fffa':'#7ce8fb')
   }
  }
  for(let j=0;j<8;j++)oval(12+.061*cos(j*7),1.8+.73*((time*1.57+j/8)%1),17.7+.055*sin(j*7),.1,.212,.1,'#c3ffff')
 }
 motor(-9+((time*5.9+8)%42),25.76,1)
 motor(33-((time*7.4+12)%42),29.15,-1)
 for(let i=0;i<6;i++){
  const dir=i%2?1:-1,d=(time*(1.12+i*.045)+i*7.11)%42
  const x=dir===1?d-9:33-d,z=[13.11,20.77,32.49,22.9,14.63,31.97][i]
  if(!visible(x,1,z,1.25))continue
  person(x,z,20+i,dir*PI/2,sin(d*5.8))
 }
}
