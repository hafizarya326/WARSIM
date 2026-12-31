function avenueArt(){
 let seed=842
 const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 art.names=bays.map(([name,sub,color,ink],i)=>tex(768,132,c=>{
  fill(c,0,0,768,132,color)
  for(let n=0;n<8;n++)fill(c,12+n*9,16,4,98,n%2?ink:'#ffffff35')
  stamp(c,name,416,50,64,ink,'center',644,'900')
  stamp(c,sub,416,103,25,'#fff','center',651)
  fill(c,0,126,768,6,ink)
 }))
 art.advert=tex(768,292,c=>{
  fill(c,0,0,768,292,tint(c,0,0,768,292,['#17294c','#672b64','#f17342']))
  disc(c,602,145,109,'#ffcf76')
  for(let i=0;i<38;i++)fill(c,i*21,178+rng()*85,20,130,'#1b213d')
  stamp(c,'PIALA MELATI   /   07',36,44,27,'#ffca84')
  stamp(c,'Main bareng.',31,117,71,'#fff')
  stamp(c,'Sabtu   •   16.00 WIB',37,184,32,'#ffdaaa')
  stamp(c,'SORE.NET',720,254,36,'#77fdeb','right')
 })
 art.parkir=label('P    MOTOR','#225e8e','#ffffff',286,96)
 art.leaves=tex(256,224,c=>{
  for(let i=0;i<160;i++){
   const a=rng()*6.28,r=Math.sqrt(rng()),x=128+99*r*cos(a),y=110+83*r*sin(a)
   const tone=Math.floor(clamp((y+rng()*91-40)/54,0,4))
   for(let k=0;k<27;k++){
    const u=x+36*rng()-18,v=y+32*rng()-16
    disc(c,u,v,2+rng()*5,['#afd36d','#7aaa4a','#56934c','#286b48','#19543e'][tone])
   }
  }
 })
 art.asphalt=tex(512,512,c=>{
  fill(c,0,0,512,512,'#48505c')
  for(let i=0;i<41000;i++)fill(c,rng()*512,rng()*512,1+rng()*2,1.7,i%2?'#98b5c136':'#0b162639')
  for(let n=0;n<2;n++)for(let i=0;i<4;i++)fill(c,0,n*256+64+(i%2)*128+(i>1?14:0),512,12,'#0b182710')
 })
 art.noiseSky=tex(128,128,c=>{
  for(let i=0;i<16384;i++){
   const n=Math.floor(rng()*256)
   fill(c,i%128,i>>7,1,1,'rgb('+n+','+n+','+n+')')
  }
 })
}
function retail(i,x,night){
 const [,,color,trim]=bays[i],h=[10.4,7.3,8.15,6.33,10.8][i]
 if(!visible(x,h/2,37,8.5))return
 const range=Math.hypot(x-camera.x,35-camera.z)
 box(x,(h+3.5)/2,37,7.98,h-3.5,6,'#d7c8b8')
 box(x,h,37,8,.21,6.64,INK)
 box(x,3.26,34,8,.18,2.66,color)
 box(x,3.13,32.75,7.99,.15,.09,trim)
 sign(x,4.05,33.79,7.84,1.35,art.names[i])
 for(let j=0;j<3;j++)for(let k=0;k<(h>9?2:1);k++){
  const y=5.76+2.63*k,u=x+2.15*(j-1)
  box(u,y,33.94,1.78,1.72,.17,night&&(i+j+k)%3?'#ffc67c':'#395869')
  box(u,y,33.81,.08,1.74,.15,steel)
  box(u,y-.84,33.72,1.91,.132,.62,color)
 }
 for(const n of [-1,1]){
  box(x+n*3.92,1.76,37,.16,3.53,6,color)
  box(x+3.61*n,(h+4.65)/2,33.87,.36,h-4.65,.35,color)
 }
 if(range<24){
  for(let j=0;j<7;j++){
   box(x-3.51+j*.19,2.01,34.01,.083,2.52,.16,'#875943')
   box(x+2.47+j*.19,2.01,34.01,.083,2.52,.16,'#875943')
  }
 }
 box(x,1.76,38,8,3.53,.16,'#a49585')
 box(x,3.42,36,8,.16,4.32,'#ede3cc')
 box(x,.005,35.21,8,.06,5.46,'#bfb1a1')
 // Adjacent full-height party walls hide the other interiors behind this bay.
 if(camera.z>34.25&&Math.abs(camera.x-x)>4)return
 if(range>26){box(x,1.54,36.9,7.9,3.08,.1,'#454858');return}
 for(const n of [-1,1])neon(x+2*n,3.22,35.86,2.45,.07,.18,'#fff3cc')
 if(i===0&&currentRoom?.biz?.branch){anggrek(x,currentRoom.biz.branch);return}
 box(x-1,.51,37.17,4.34,.96,1.045,color)
 box(x-1,1,37.17,4.42,.08,1.13,trim)
 box(x+3.24,1.17,36.56,.94,2.28,2.46,'#373948')
 if(i===0){
  for(let j=0;j<5;j++){
   box(x-2.64+j*.84,1.74,37.81,.8,.89,.13,WOOD)
   box(x-2.64+j*.84,1.78,37.72,.55,.104,.12,INK)
  }
  plant(x+3.22,35.23,1.36)
 }else if(i===3){
  for(let j=0;j<4;j++)tube(x-2.37,1.17+j*.221,37,.68,.21,.68,inked)
  for(let j=0;j<6;j++)box(x-.9,1.08+j*.152,37.64,1.88,.14,.37,RED)
  for(let j=0;j<4;j++)tube(x+3.25,.34+j*.57,35.29,.55,.2,.55,INK,0,PI/2)
 }else{
  for(let k=0;k<3;k++){
   box(x-.96,1.34+.57*k,37.54,4.37,.07,.64,WOOD)
   if(range<21)for(let j=0;j<11;j++){
    const col=[trim,RED,TEAL,CREAM,color][(j*3+k)%5]
    if(i===2)box(x-2.9+j*.388,1.574+.57*k,37.46,.33,.394,.37,col)
    else tube(x-2.9+j*.388,1.526+.57*k,37.46,.178,.312,.178,col)
   }
   box(x+3.22,.64+k*.647,35.29,.83,.58,.088,k%2?trim:color)
  }
  if(i===1){
   box(x-.83,1.38,36.83,3.03,.063,.83,steel)
   for(const n of [-1,1])box(x-.83+n*1.49,1.45,36.84,.041,.84,.83,steel)
   box(x-.83,1.87,36.83,3.08,.081,.86,RED)
   for(let j=0;j<6;j++){
    oval(x-2+j*.46,1.45,36.81,.417,.118,.42,CREAM)
    oval(x-2+j*.46,1.508,36.81,.311,.106,.32,[RED,WOOD,'#5b9540'][j%3])
   }
  }
  for(let j=0;j<4;j++)tube(x-2.75+j*.52,1.15,36.94,.383,.21,.383,i===1?'#b4c7d2':CREAM)
 }
 studio?.contact(x, .046,36.98,8,2.71,.61)
}
function utilitiesRow(night){
 for(let i=0;i<4;i++){
  const x=utilities[i]
  tube(x,3.83,31.34,.185,7.66,.185,'#596170')
  studio?.contact(x,.035,31.34,.85,1.05,.71)
  box(x,7.14,31.34,.11,.107,1.34,INK)
  box(x,4.54,31.34,.37,.57,.38,steel)
  for(let j=0;j<3;j++){
   const z=30.78+j*.55
   tube(x,7.26,z,.109,.25,.109,INK)
   if(i<3){
    const pts=[]
    for(let k=0;k<=8;k++)pts.push([x+k*12.5/8,7.37-(.61+j*.097)*sin(k*PI/8),z])
    lead(pts,.037,inked)
    if(!studio)box(x+6.25,7,z,12.5,.045,.045,INK)
   }
  }
 }
 for(const x of [10,14])box(x,8.92,34.66,.23,4.5,.29,INK)
 box(12,10.72,34.26,9.37,3.61,.3,INK)
 sign(12,10.72,34,9.08,3.45,art.advert)
 for(const x of [9,15])neon(x,8.96,33.9,1.95,.091,.178,night?'#fff6b9':CREAM)
 for(const z of [23.58,31.31]){
  box(12,.012,z,40,.022,.29,INK)
  for(let i=0;i<32;i++){
   const x=i*1.25-7.35
   if(Math.abs(camera.x-x)+Math.abs(camera.z-z)>16)continue
   for(let n=0;n<9;n++)box(x+n*.136-.57,.026,z,.066,.025,.287,'#627078')
  }
 }
 for(const x of [0,24])for(const z of [23.8,31.1])box(x,.064,z,2.88,.077,.36,'#c6ada1')
 box(-6.32,1.28,17.91,.08,2.56,.081,INK)
 for(const a of [0,PI])sign(-6.32,2.32,17.91,.99,.342,art.parkir,a)
 for(let i=0;i<5;i++)box(-6.07+i*1.14,.015,16.7,.034,.02,2.32,CREAM)
 for(let i=0;i<3;i++)vehicle({x:parking[i],z:16.7,a:.09,id:i+1},-1,true)
 for(const [x,z] of gardenLights){
  tube(x,1.28,z,.085,2.56,.085,INK)
  tube(x,2.65,z,.42,.13,.42,INK)
  neon(x,2.47,z,.21,.23,.21,night?'#ffda85':'#e2ded1')
  if(night){
   glow(x,2.47,z,1.72,1.72,'#ffb358',.64,camera.yaw*-1)
   glow(x,.056,z,4,4,'#ffb453',.42,0,PI/2)
  }
 }
}
