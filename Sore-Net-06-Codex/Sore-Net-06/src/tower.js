// Cached facade for distant towers and the lightweight room renderer.
const slots=[[51,39,112,101],[175,39,93,101],[28,151,245,79],[177,243,97,50],[29,243,135,50]]
const rigCache=new Map()
let rigIndex=0,slotIndex=0,rigTime=0,rigNote='',testTime=-8
function paintTower(c,p,t,selected=-1,paneHeight=0){
 const m=equipment(p),tier=m.tier,running=!p.fault&&!m.missing
 const chrome=['#baad96','#7993ab','#535370'][tier],ink='#0a1725'
 const rgb=offset=>!running?'#52616c':tier===0?'#f7bf67':'hsl('+((t*54+offset+153)%360)+',91%,71%)'
 const r=(x,y,w,h,f,rad=0)=>{c.fillStyle=f;if(!rad)c.fillRect(x,y,w,h);else{c.beginPath();c.roundRect(x,y,w,h,rad);c.fill()}}
 const circle=(x,y,d,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,d,0,2*PI);c.fill()}
 const print=(s,x,y,f,size=12)=>{c.font='bold '+size+'px Arial, sans-serif';c.fillStyle=f;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)}
 function fan(x,y,size,o){
  c.save();c.translate(x,y)
  if(paneHeight){
   c.scale(1,.424*316/(388*paneHeight))
   circle(0,0,size+4,'#070c17')
  }
  circle(0,0,size,'#101725')
  circle(0,0,size-1,rgb(o))
  circle(0,0,size-4,'#18283d')
  c.rotate(running?t*5+o:.9)
  for(let k=0;k<7;k++){
   c.rotate(PI*2/7)
   c.fillStyle=paneHeight?(k%2?'#475977':'#283b59'):k%2?'#567287':'#91afc9'
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-size*.42,-size*.64,0,-size*.81);c.quadraticCurveTo(size*.63,-size*.71,0,0);c.fill()
  }
  if(paneHeight){
   for(let k=0;k<12;k++){
    c.rotate(PI/6)
    circle(0,size-2,1.3,'#ffffffbd')
   }
   circle(0,0,size*.285,rgb(o))
  }
  circle(0,0,size*.237,'#263b55');circle(0,0,size*.098,rgb(o));c.restore()
 }
 r(2,3,383,309,chrome,12);r(6,7,375,301,ink,9)
 r(10,12,288,293,'#234353',5)
 for(let i=0;i<12;i++){
  r(22+2*i,23+3*i,252-3*i,2,'#315569');r(23+2*i,24,1,210,'#426176')
  r(238+4*i,137,2,96,'#3b5c68')
 }
 r(304,12,72,292,'#263243',6)
 for(let i=0;i<19;i++)r(308,55+i*12,64,3,'#111b23')
 r(309,21,62,26,'#142132',4);print(['ECO','PRO','X / 8'][tier],340,34,rgb(50))
 for(let j=0;j<tier+1;j++)fan(340,177+(j-tier/2)*76,33,j*70)
 r(299,13,3,290,rgb(50));r(9,13,286,3,rgb(100))
 const trace=(y,x,color)=>{
  c.beginPath();c.moveTo(287,280);c.bezierCurveTo(286,y+15,300,y,x,y);c.lineWidth=5;c.strokeStyle=color;c.stroke()
 }
 for(let j=0;j<3;j++)trace(20+j*5,110,'#172632')
 for(let j=0;j<5;j++){
  const [x,y,w,h]=slots[j],level=p.parts[j],tint=stockColors[level]||'#8798a5',sel=j===selected
  r(x-3,y-3,w+6,h+6,sel?'#ffce62':level===-1?'#8f6a4d':'#47657a',7)
  r(x,y,w,h,level===-1?'#1b303d':['#424141','#263848','#302644'][level],4)
  if(level===-1){print('+ '+components[j],x+w/2,y+h/2,'#e1b67b',14);continue}
  if(j===0){
   for(let k=0;k<11;k++)r(x+6+k*10,y+4,3,h-8,'#798996')
   fan(x+56,y+51,43,13)
  }else if(j===1){
   for(let k=0;k<4;k++){
    r(181+21*k,y+4,16,h-8,'#0e1c2c',3)
    if(k<=level+1){r(184+21*k,y+8,10,h-16,tint,3);r(187+21*k,y+10,4,72,rgb(k*24))}
   }
  }else if(j===2){
   r(x+5,y+4,w-10,4,rgb(91))
   for(let k=0;k<=level;k++)fan(x+48+k*69,y+43,33,k*38+40)
   for(let k=0;k<6;k++)r(x+w-25,y+19+8*k,17,3,tint)
  }else if(j===3){
   r(x+7,y+7,w-14,34,'#16263a')
   r(x+70,y+13,10,21,tint);print('SSD',x+37,y+24,tint,15)
  }else{
   for(let k=0;k<11;k++)r(x+6+k*5,y+6,3,38,'#102032')
   print('PSU',x+94,y+14,tint,12);print(hardware[j][level][0],x+94,y+33,'#f2eede',14)
  }
  if(selected>=0){
   for(let k=0;k<p.dust[j]/3;k++)circle(x+7+(k*71)%(w-12),y+8+(k*19)%(h-14),1.42,'#ceb494')
   if(j<3){r(x+4,y+4,39,19,sel?'#ffce62':'#0d1c2d',4);print(components[j],x+24,y+14,sel?ink:'#e5edee',11)}
  }
 }
 if(paneHeight){
  for(let j=0;j<4;j++){
   c.beginPath();c.moveTo(291+j*2,72);c.bezierCurveTo(252+j*4,146,328+j*4,246,230+j*4,238)
   c.lineWidth=3;c.strokeStyle=j%2?'#0b1020':'#3b415a';c.stroke()
  }
  for(let i=0;i<42;i++)circle(11+(127*i)%363,20+(71*i)%278,i%3?.52:1,'#ffffff65')
  return
 }
 const grad=c.createLinearGradient(18,20,284,298)
 grad.addColorStop(0,'#a7feff0c');grad.addColorStop(.38,'#8edaff1a');grad.addColorStop(.39,'#ffffff2e');grad.addColorStop(.51,'#ffffff20');grad.addColorStop(.52,'#9fe8ff0d');grad.addColorStop(1,'#76ffff26')
 r(10,13,287,292,grad,4)
 for(const x of [17,289])for(const y of [22,296]){circle(x,y,4,'#112438');circle(x-1,y-1,1.6,'#ddeaf1')}
}
function hardwareArt(){
 chassisArt()
 art.vent=types.map((name,i)=>tex(216,336,(c,w,h)=>{
  c.scale(2,2)
  fill(c,0,0,108,168,tint(c,0,0,108,120,['#141828','#3e4859','#151728']))
  for(let j=0;j<134;j++)fill(c,0,j*1.28,108,.34,'#ffffff12')
  for(const x of [10,99])for(const y of [7,161])disc(c,x,y,1.8,'#8191a6')
  c.fillStyle=stockColors[i];c.fillRect(5,0,4,h)
  c.font='bold 12px Arial';c.fillText(name.toUpperCase(),19,45)
  fill(c,19,51,28,1.8,stockColors[i])
  stamp(c,'S / N     •     0'+(i+1),19,141,6,'#bebfda')
  c.fillStyle='#102433'
  for(let j=0;j<12;j++)fill(c,18,70+5*j,76,3,inked,1)
 }))
 art.off=label('OFF','#0a1620','#6a8890')
 art.startup=Array.from({length:12},(_,i)=>tex(288,170,(c,w,h)=>{
  c.fillStyle='#0e2232';c.fillRect(0,0,w,h)
  c.fillStyle='#cefff0';c.textAlign='center';c.font='bold 29px Arial';c.fillText('SORE OS',144,67)
  c.fillStyle='#355069';c.fillRect(30,89,228,9)
  c.fillStyle='#62edc1';c.fillRect(30,89,19*(i+1),9)
  c.font='bold 15px Arial';c.fillText(['Cek komponen','Muat sistem','Siap bermain'][Math.floor(i/4)],144,132)
 }))
}
function cabinet(x,z,pc,i){
 const tier=equipment(pc).tier,caseColor=['#ddc196','#879aad','#37344e'][tier],h=.582+.061*tier
 const u=x+.712,v=.798+h/2
 if(studio&&Math.hypot(camera.x-u,camera.z-z)<(lowSpec?1.86:3.67)){
  if(visible(u,v,z,.6))chassis(pc,u,v,z+.016,h*.97)
  return
 }
 const dist=Math.hypot(camera.x-u,camera.z-z),w=h*.861,d=h*.415
 const front=z+.016-d/2
 roundBox(u,v,z+.016,w,h*.966,d,studio?tier?'#41455b':'#bbb6aa':caseColor,.017,0,0,.52,finish.alloy)
 if(!visible(u,v,z,.55))return
 if(tier===0){
  sign(u-.085*h,v+.076*h,front-.003,.475*h,.42*h,art.topMesh)
  sign(u-.106*h,v-.24*h,front-.003,.369*h,.083*h,art.caseMark[0])
 }else{
  const key=pc.parts.join(',')+pc.fault+':'+(dist>5?'far':Math.floor(time*(lowSpec?5:9)))
  if(rigCache.get(i)?.key!==key){
   const scale=dist>5?.25:.5
   const face=tex(Math.floor(388*scale),Math.floor(316*scale),c=>{c.scale(scale,scale);paintTower(c,pc,time,-1,h-.055)})
   face.finish=finish.glass;face.key=pc;rigCache.set(i,{key,face})
  }
  sign(u,v,front-.003,w-.032,h*.873,rigCache.get(i).face)
 }
 if(studio&&dist<5)ground(u,z+.016,w-.045,d-.035,art.topMesh,v+h*.484)
 for(const n of [-1,1])sign(u+n*(w/2+.003),v,z+.016,d-.025,h-.05,art.vent[tier],n*PI/2)
}
