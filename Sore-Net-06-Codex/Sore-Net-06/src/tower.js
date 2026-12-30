// Same case layout on the 3D mesh and the zoomed inspection surface.
const slots=[[51,39,112,101],[175,39,93,101],[28,151,245,79],[177,243,97,50],[29,243,135,50]]
const rigCache=new Map()
let rigIndex=0,slotIndex=0,rigTime=0,rigNote='',testTime=-8
function paintTower(c,p,t,selected=-1){
 const m=equipment(p),tier=m.tier,running=!p.fault&&!m.missing
 const chrome=['#baad96','#7993ab','#535370'][tier],ink='#0a1725'
 const rgb=offset=>!running?'#52616c':tier===0?'#f7bf67':'hsl('+((t*54+offset+153)%360)+',91%,71%)'
 const r=(x,y,w,h,f,rad=0)=>{c.fillStyle=f;if(!rad)c.fillRect(x,y,w,h);else{c.beginPath();c.roundRect(x,y,w,h,rad);c.fill()}}
 const circle=(x,y,d,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,d,0,2*PI);c.fill()}
 const print=(s,x,y,f,size=12)=>{c.font='bold '+size+'px Arial, sans-serif';c.fillStyle=f;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)}
 function fan(x,y,size,o){
  c.save();c.translate(x,y)
  circle(0,0,size,'#101725')
  circle(0,0,size-1,rgb(o))
  circle(0,0,size-4,'#18283d')
  c.rotate(running?t*5+o:.9)
  for(let k=0;k<7;k++){
   c.rotate(PI*2/7)
   c.fillStyle=k%2?'#567287':'#91afc9'
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-size*.42,-size*.64,0,-size*.81);c.quadraticCurveTo(size*.63,-size*.71,0,0);c.fill()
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
 const grad=c.createLinearGradient(18,20,284,298)
 grad.addColorStop(0,'#a7feff0c');grad.addColorStop(.38,'#8edaff1a');grad.addColorStop(.39,'#ffffff2e');grad.addColorStop(.51,'#ffffff20');grad.addColorStop(.52,'#9fe8ff0d');grad.addColorStop(1,'#76ffff26')
 r(10,13,287,292,grad,4)
 for(const x of [17,289])for(const y of [22,296]){circle(x,y,4,'#112438');circle(x-1,y-1,1.6,'#ddeaf1')}
}
function hardwareArt(){
 art.vent=types.map((name,i)=>tex(108,168,(c,w,h)=>{
  c.fillStyle=['#937650','#3d4d5e','#282139'][i];c.fillRect(0,0,w,h)
  c.fillStyle=stockColors[i];c.fillRect(5,0,4,h)
  c.font='bold 16px Arial';c.fillText(name.toUpperCase(),19,45)
  c.fillStyle='#102433'
  for(let j=0;j<14;j++)c.fillRect(23,75+5*j,69,3)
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
 box(u,v,z+.07,.454,h,.493,caseColor)
 if(!visible(u,v,z,.55))return
 const dist=Math.hypot(camera.x-u,camera.z-z)
 const key=pc.parts.join(',')+pc.fault+':'+(dist>5?'far':Math.floor(time*(lowSpec?5:10)))
 if(!rigCache.has(i)||rigCache.get(i).key!==key){
  const scale=dist>5?.25:.5
  const face=tex(Math.floor(388*scale),Math.floor(316*scale),c=>{c.scale(scale,scale);paintTower(c,pc,time)})
  face.key=pc;rigCache.set(i,{key,face})
 }
 const f=rigCache.get(i).face
 sign(u,v,z-.18,.443,h-.024,f)
 sign(u+.229,v,z+.07,.468,h-.024,art.vent[tier],PI/2)
 sign(u-.229,v,z+.07,.468,h-.024,art.vent[tier],-PI/2)
}
function seePC(i){
 if(!state.pcs[i])return
 rigIndex=i;slotIndex=0;rigNote='';testTime=-8;rigTime=0
 openMode('inspect');drawHud()
}
function rigAction(id){
 if(id.startsWith('inspect')){seePC(+id.slice(7));return true}
 if(mode!=='inspect')return false
 const i=rigIndex,j=slotIndex,p=state.pcs[i],old=p.parts[j]
 if(id==='prevPC'||id==='nextPC'){seePC((i+state.pcs.length+(id==='prevPC'?-1:1))%state.pcs.length);return true}
 if(id.startsWith('component')){slotIndex=+id.slice(9);rigNote='';return true}
 if(id==='polish'){
  if(polish(state,i,j)){rigNote=components[j]+' bersih.';fx('repair')}
 }else if(id==='remove'||id.startsWith('swap')){
  const t=id==='remove'?-1:+id.slice(4)
  if(swapPart(state,i,j,t)){
   rigNote=t<0?components[j]+' dikembalikan ke gudang.':old<0?'Terpasang.':'Terpasang. Barang lama masuk gudang.'
   if(ready(p))testTime=rigTime
   fx('repair')
  }
 }else if(id==='power'&&ready(p)){
  testTime=rigTime;p.power=4.2
  rigNote=equipment(p).weak?'PSU kurang daya. Ganti sebelum disewakan.':'Tes nyala berjalan.';fx(equipment(p).weak?'fault':'repair')
 }else return false
 save();return true
}
function inspectOverlay(){
 const i=rigIndex,p=state.pcs[i],m=equipment(p),j=slotIndex,t=p.parts[j],free=p.id===-1
 const wide=W>H*1.08,w=wide?832:425,h=wide?462:821,end=panel(w,h)
 button('prevPC','‹',15,12,43,40,coal,milk)
 text(pcno(i)+'   ·   '+(m.missing?'Belum lengkap':types[m.tier]),wide?201:181,33,19,milk,'center',218)
 button('nextPC','›',wide?360:310,12,43,40,coal,milk)
 button('back','×',w-55,12,40,40,coal,milk)
 const x=18,y=64
 g.save();g.translate(x,y);paintTower(g,p,rigTime,slotIndex);g.restore()
 slots.forEach(([u,v,a,b],k)=>hit('component'+k,x+u,y+v,a,b))
 const cx=wide?426:18,cy=wide?62:426,len=389
 const test=rigTime-testTime
 const summary=m.limited?'Mode hemat · Pasang PSU lebih kuat':m.missing?'Lengkapi komponen untuk menyalakan PC':m.draw+' W  /  PSU '+m.watts+' W     ·     '+(m.weak?'Daya kurang':rp(m.rate)+'/jam')
 const sy=wide?421:401
 rect(20,sy-18,384,36,'#0a1e2b',10)
 glyph('bolt',40,sy,19,m.weak?peach:aqua)
 text(summary,60,sy+1,15,m.weak?peach:aqua,'left',332)
 if(test>=0&&test<4.2&&!m.missing){
  rect(22,sy+14,380,4,coal,2);rect(22,sy+14,380*test/4.2,4,m.weak?peach:aqua,2)
 }
 if(wide){
  glyph('pc',cx+10,32,20,aqua)
  text('Inspeksi komponen',cx+30,33,17,aqua)
 }
 const hue=stockColors[t]||muted
 glyph(components[j],cx+12,cy+18,23,hue)
 text(components[j]+'  ·  '+(t<0?'Slot kosong':hardware[j][t][0]),cx+33,cy+19,20,milk,'left',257)
 if(t>=0){
  rect(cx+293,cy+5,96,27,hue,8);text(types[t],cx+341,cy+19,14,deep,'center')
  text(features[j][t],cx+2,cy+49,15,muted,'left',181)
  const dust=clamp(p.dust[j],0,100)
  text('Debu '+dust+'%',cx+196,cy+49,14,muted,'left',86)
  rect(cx+283,cy+45,105,7,coal,4)
  if(dust)rect(cx+283,cy+45,105*dust/100,7,dust>69?peach:gold,4)
 }else text('Pasang komponen dari gudang.',cx+1,cy+49,15,muted)
 const label=!free?p.left?'Sedang disewa. Tunggu sesi selesai.':'Bersihkan meja dahulu.':!canRemove(state,i)?'Sisakan satu PC lengkap. Komponen bisa diganti.':rigNote||'Ketuk komponen di dalam casing untuk memeriksanya.'
 text(label,cx+2,cy+79,15,!free?gold:rigNote?aqua:milk,'left',len-4)
 button('polish','Bersihkan',cx,cy+99,188,44,aqua,deep,free&&t!==-1)
 button('remove','Lepas',cx+198,cy+99,191,44,peach,deep,free&&t!==-1&&canRemove(state,i))
 text('Ganti dari gudang',cx+2,cy+168,16,milk)
 text('Stok',cx+218,cy+168,14,muted,'center')
 for(let k=0;k<3;k++){
  const qty=state.stock[j*3+k],b=cy+186+47*k,can=free&&t!==k&&qty>0
  const action=t===k?'Terpasang':t===-1?'Pasang':k>t?'Upgrade':'Ganti'
  const ink=stockColors[k]
  button('swap'+k,'',cx,b,len,40,coal,milk,can)
  rect(cx+10,b+8,4,24,ink,2)
  text(hardware[j][k][0],cx+26,b+21,16,milk)
  text(qty+' unit',cx+218,b+21,15,qty?milk:muted,'center')
  if(can)rect(cx+274,b+5,109,30,ink,8)
  text(action,cx+328,b+21,15,can?deep:t===k?ink:muted,'center')
 }
 button('power',test<4.2?'Boot '+Math.round(100*test/4.2)+'%':'Tes nyala',cx,cy+333,188,46,gold,deep,free&&!m.missing&&test>=4.2)
 nav('stock','box','Gudang',cx+198,cy+333,191,46,coal,aqua)
 end()
}
