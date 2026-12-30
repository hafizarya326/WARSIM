// Shared workbench and live-PC inspection. No rent or salary advances in this view.
const inLab=()=>mode==='inspect'||mode==='bench'
const labPointers=new Map()
const lab={regions:[]}
function resetOrbit(){
 Object.assign(lab,{yaw:-.36,tilt:.18,zoom:1})
}
function enterLab(){
 rigTime=0;rigNote='';testTime=-8
 labPointers.clear()
 resetOrbit()
 const bench=mode==='bench'
 slotIndex=bench?Math.min(4,state.assembly.parts.length):0
 Object.assign(lab,{open:bench,door:bench?1:0,apart:false,spread:0,animation:null,
  wires:bench?0:Number(!!state.pcs[rigIndex].cabled),pasteAt:-5})
}
function seePC(i){
 if(!state.pcs[i])return
 rigIndex=i;openMode('inspect');enterLab()
}
function labPC(){
 if(mode!=='bench')return state.pcs[rigIndex]
 const a=state.assembly
 return machine(components.map((_,i)=>a.parts[i]??-1))
}
function labLayout(){
 const wide=W>H*1.1&&W>=590
 const dw=wide?Math.min(441,W*.448):W
 const dh=wide?H:Math.min(H*.55,451)
 const scale=Math.min(1.09,dw/382,dh/352)
 const width=wide?W-dw:W,height=wide?H:H-dh
 return {width,height,wide,dw,dh,scale,px:(wide?width:0)+(dw-scale*382)/2,py:wide?0:height}
}
function labMotion(j,old=-1){
 lab.open=true
 lab.animation={j,old,start:rigTime}
}
function labAdvance(dt){
 rigTime+=dt
 const p=labPC()
 const delta=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?1:dt*3.4
 const move=(k,dest)=>lab[k]+=clamp(Number(dest)-lab[k],-delta,delta)
 move('door',lab.open);move('spread',lab.apart);move('wires',!!p.cabled)
 if(lab.animation&&(rigTime-lab.animation.start>.51||delta===1))lab.animation=null
 if(mode==='inspect'&&testTime>=0&&p.id===-1)p.power=Math.max(0,4.2-(rigTime-testTime))
}
function rigAction(id){
 if(id.startsWith('inspect')){seePC(+id.slice(7));return true}
 if(!inLab())return false
 const i=rigIndex,j=slotIndex,p=labPC(),old=p.parts[j]
 if(id==='prevPC'||id==='nextPC'){seePC((i+state.pcs.length+(id==='prevPC'?-1:1))%state.pcs.length);return true}
 if(id.startsWith('component')){
  slotIndex=+id.slice(9);rigNote=''
  if(equipment(p).tier===0)lab.open=true
  return true
 }
 if(id==='glass'){lab.open=!lab.open;if(!lab.open)lab.apart=false;return true}
 if(id==='explode'){lab.apart=!lab.apart;if(lab.apart)lab.open=true;return true}
 if(id==='resetCam'){resetOrbit();return true}
 if(id==='zoomIn'||id==='zoomOut'){lab.zoom=clamp(lab.zoom*(id==='zoomIn'?1.2:1/1.2),.55,2.25);return true}
 if(mode==='bench')return false
 if(id==='polish'){
  if(polish(state,i,j)){lab.open=true;rigNote=components[j]+' bersih.';fx('repair')}
 }else if(id==='paste'||id==='cables'){
  if(maintain(p,id)){
   lab.open=true;rigNote=id==='paste'?'Pasta termal CPU diperbarui.':'Kabel terikat di kanal samping.'
   if(id==='paste'){slotIndex=0;lab.pasteAt=rigTime}
   fx('repair')
  }
 }else if(id==='remove'||id.startsWith('swap')){
  const t=id==='remove'?-1:+id.slice(4)
  if(swapPart(state,i,j,t)){
   labMotion(j,t<0?old:-1)
   rigNote=t<0?components[j]+' kembali ke gudang.':old<0?'Komponen terpasang.':'Bagian lama masuk gudang.'
   testTime=-8;fx('repair')
  }
 }else if(id==='power'&&ready(p)&&rigTime-testTime>=4.2){
  testTime=rigTime;p.power=4.2;rigNote=''
  fx(equipment(p).weak?'fault':'repair')
 }else return false
 save();return true
}
// Project all eight corners for per-component picking. Sort overlapping hits
// by distance to the camera, then by the nearest projected centre.
function labRegion(j,xyz,u,v,w,a,b,d){
 const corners=[]
 for(const l of [-1,1])for(const m of [-1,1])for(const n of [-1,1])
  corners.push(project(...xyz(u+l*a/2,v+m*b/2,w+n*d/2)))
 if(corners.some(t=>!t))return
 const [x,y,dist]=project(...xyz(u,v,w))
 const axis=k=>corners.map(q=>q[k])
 const xs=axis(0),ys=axis(1)
 lab.regions.push({j,x,y,dist,l:Math.min(...xs),r:Math.max(...xs),top:Math.min(...ys),b:Math.max(...ys)})
}
function labScene(layout,p){
 const old={...camera}
 const {width,height}=layout
 const ex=smoothSeat(lab.spread),door=smoothSeat(lab.door)
 const k=.68,r=1.62,center=[0,1.166,5-.124*ex],a=lab.yaw,b=lab.tilt
 const xyz=(u,v,w)=>[u*k,1.166+v*k,5+w*k]
 const depth=Math.min(width/(1.49+.88*door+.05*ex),(height-98)/(1.32+.354*door+.156*ex))
 frameLens(width*.5+door*(.118-.039*ex)*width,height*.5+5,r/k*depth*lab.zoom)
 Object.assign(camera,{x:center[0]-r*sin(a)*cos(b),y:center[1]+r*sin(b),z:center[2]-r*cos(a)*cos(b),yaw:a,tilt:b})
 begin3()
 if(!studio)pixels.fill(rgba('#12152b'))
 ground(0,5,8,8,art.gridMat,.817-.194*ex)
 studio?.contact(0,.818-.194*ex,5,1.49,.965,.86)
 const anim=lab.animation
 const f=anim?smoothSeat((rigTime-anim.start)/.51):1
 const motion=anim?{...anim,distance:.442*(anim.old===-1?1-f:f)}:null
 const paste=sin(PI*clamp((rigTime-lab.pasteAt)/1.32,0,1))
 const boot=testTime<0?0:clamp((rigTime-testTime)/4.2,0,1)
 chassis(p,0,1.166,5,k,{spread:ex,door,selected:slotIndex,motion,bundle:lab.wires,paste,boot,weak:equipment(p).weak})
 lab.regions=[]
 for(let j=0;j<5;j++)labRegion(j,xyz,...partPose(j,ex,motion))
 if(studio)studio.render(state,true)
 else view.putImageData(frame,0,0)
 Object.assign(camera,old);frameLens()
}
function labDown(e){
 const {width,height}=labLayout()
 if(e.clientX>width||e.clientY>height)return
 const first=labPointers.values().next().value
 if(first)first.tap=false
 labPointers.set(e.pointerId,{x:e.clientX,y:e.clientY,travel:0,tap:!first})
 try{hud.setPointerCapture(e.pointerId)}catch{}
}
function labDrag(e){
 const p=labPointers.get(e.pointerId)
 if(!p)return
 const x=e.clientX,y=e.clientY,dx=x-p.x,dy=y-p.y
 const q=[...labPointers.values()].find(v=>v!==p)
 if(q){
  const ratio=Math.hypot(x-q.x,y-q.y)/Math.max(1,Math.hypot(p.x-q.x,p.y-q.y))
  lab.zoom=clamp(lab.zoom*ratio,.55,2.25)
 }else{
  lab.yaw+=dx*.009*video.sensitivity/100;lab.tilt=clamp(lab.tilt+dy*.007*video.sensitivity/100,-.23,1.24)
 }
 p.travel+=Math.hypot(dx,dy);p.x=x;p.y=y
}
function labUp(e){
 const p=labPointers.get(e.pointerId)
 labPointers.delete(e.pointerId)
 if(cos(lab.yaw)<.05||e.type!=='pointerup'||!p?.tap||p.travel>=6)return
 const {x,y}=p
 const hits=lab.regions.filter(r=>r.l<=x&&r.r>=x&&r.top<=y&&r.b>=y)
 const rank=r=>Math.hypot(r.x-x,r.y-y)+r.dist*17
 hits.sort((a,b)=>rank(a)-rank(b))
 if(hits[0])run('component'+hits[0].j)
}
function labTools(layout,p){
 const {width:w,height:h}=layout
 const bench=mode==='bench',small=w<476
 const m=equipment(p),pad=small?8:18
 const title=bench?'Meja rakit':pcno(rigIndex)
 const titleWidth=bench?150:Math.min(232,w-78)
 if(!bench){
  button('prevPC','‹',pad,12,38,38,coal,milk)
  button('nextPC','›',pad+titleWidth-38,12,38,38,coal,milk)
 }
 const tx=pad+(bench?0:49)
 text(title,tx,23,small?17:20,milk)
 text(m.missing?'Belum lengkap':types[m.tier]+'  ·  '+rp(m.rate)+'/jam',tx,44,small?12:14,aqua,'left',bench?150:titleWidth-94)
 button('back','×',w-pad-40,12,40,40,coal,milk)
 if(!small)text(navigator.maxTouchPoints?'Geser untuk memutar   ·   Cubit untuk zoom':'Seret untuk memutar   ·   Gulir untuk zoom',w-pad-52,32,13,muted,'right',w-338)
 const s=Math.min(1.08,(w-16)/422)
 const x=(w-s*422)/2,y=h-47*s-6
 g.save();g.translate(x,y);g.scale(s,s)
 const start=buttons.length
 button('glass',lab.open?'Tutup panel':m.tier?'Buka kaca':'Buka panel',0,0,110,42,lab.open?aqua:coal,lab.open?deep:milk)
 button('explode',lab.apart?'Satukan':'Urai 3D',116,0,101,42,lab.apart?gold:coal,lab.apart?deep:milk)
 button('zoomOut','−',223,0,47,42,coal,milk)
 button('zoomIn','+',276,0,47,42,coal,milk)
 button('resetCam','Awal',329,0,93,42,coal,milk)
 g.restore()
 for(const b of buttons.slice(start)){b.x=b.x*s+x;b.y=b.y*s+y;b.w*=s;b.h*=s}
 const selected=lab.regions.find(v=>v.j===slotIndex)
 if(selected&&(m.tier>0||lab.door>.5)&&cos(lab.yaw)>.32&&selected.x>5&&selected.x<w&&selected.y>57&&selected.y<y-8){
  const right=selected.x>w*.47
  const lx=right?Math.min(w-68,selected.r+24):Math.max(9,selected.l-83)
  const ly=clamp(selected.y-30,62,y-26)
  strokePath(g,[[clamp(selected.x,0,w),selected.y],[lx+28,ly]],'#ffcf81bd',1.4)
  dot(selected.x,selected.y,4,gold)
  rect(lx,ly-12,58,25,gold,7);text(components[slotIndex],lx+29,ly+1,14,deep,'center')
 }
}
function inspectOverlay(){
 const layout=labLayout(),{dw,dh,scale,px,py,wide,width}=layout
 const p=labPC(),m=equipment(p),bench=mode==='bench'
 labScene(layout,p)
 labTools(layout,p)
 const start=buttons.length
 const extra=clamp((dh/scale-352)/7,0,24),pad=(dh-(352+7*extra)*scale)/2
 const x0=wide?width:0
 rect(x0,py,dw,dh,tint(g,x0,py,x0+dw,py+dh,['#1e253e','#101427']))
 rect(x0,py,wide?1:dw,wide?dh:1,'#525c75')
 g.save();g.translate(px,py+pad);g.scale(scale,scale)
 const y=(n,j)=>n+extra*j
 const a=state.assembly,n=a.parts.length,j=slotIndex,t=p.parts[j]
 const free=p.id===-1&&!p.fault,booting=testTime>=0&&rigTime-testTime<4.2
 const {watts,temperature,paste}=telemetry(p,booting||bench&&a.post)
 const heading=bench?'Rakit dari gudang':'Inspeksi PC'
 text(heading,13,19,19,milk)
 text(temperature+' °C',227,19,16,temperature>74?peach:aqua,'center')
 text(watts+' / '+(p.parts[4]===-1?'—':hardware[4][p.parts[4]][2])+' W',369,19,15,m.weak?peach:muted,'right',100)
 const slotsY=y(38,1)
 components.forEach((name,i)=>{
  const active=i===j,missing=p.parts[i]===-1
  button('component'+i,name,13+i*72,slotsY,68,35,active?gold:coal,active?deep:missing?muted:milk)
  if(!missing)rect(30+i*72,slotsY+31,34,3,active?deep:stockColors[p.parts[i]],1)
 })
 if(!bench){
  const locked=!free
  text(t<0?components[j]+' kosong':hardware[j][t][0]+'  ·  '+types[t],14,y(92,2),17,t<0?muted:stockColors[t],'left',184)
  text('Debu '+p.dust[j]+'%   ·   Pasta '+paste+'%',368,y(92,2),14,muted,'right',183)
  text(locked?p.left?'Sedang disewa. Perawatan dikunci.':'Bersihkan meja dahulu.':
   rigNote||(t<0?'Pilih pengganti dari stok gudang.':features[j][t]+'    /    '+(p.cabled?'Kabel rapi':'Kabel longgar')),14,y(114,2),14,locked?peach:rigNote?aqua:muted,'left',352)
  const options=y(132,3)
  for(let k=0;k<3;k++){
   const qty=state.stock[j*3+k],can=free&&k!==t&&qty>0,x=13+k*120
   button('swap'+k,'',x,options,116,60,coal,milk,can)
   if(t===k)frameLine(x,options,116,60,stockColors[k],11)
   text(hardware[j][k][0],x+58,options+18,15,stockColors[k],'center',105)
   text((t===k?'Aktif':can?'Pasang':'Stok')+'  ·  '+qty,x+58,options+42,14,can?aqua:muted,'center',108)
  }
  button('polish','Bersihkan debu',13,y(202,4),175,38,coal,milk,free&&t!==-1)
  button('remove','Lepas ke gudang',194,y(202,4),175,38,coal,peach,free&&t!==-1&&canRemove(state,rigIndex))
  button('paste','Ganti pasta CPU',13,y(246,5),175,38,coal,milk,free&&p.parts[0]!==-1)
  button('cables',p.cabled?'Kabel rapi':'Rapikan kabel',194,y(246,5),175,38,coal,milk,free&&p.parts[4]!==-1&&!p.cabled)
  const status=booting?'Boot '+Math.floor((rigTime-testTime)/.042)+'%':testTime<0?'Tes nyala':m.weak?'PSU lemah':'Lulus tes'
  button('power',status,13,y(298,7),175,43,m.weak?peach:gold,deep,free&&!m.missing&&!booting)
  button('stock','Gudang  ·  '+count(state.stock),194,y(298,7),175,43,coal,aqua)
  if(booting)rect(14,y(338,7),173*(rigTime-testTime)/4.2,3,aqua,2)
 }else{
  const choices=nextTarget(),cost=a.parts.reduce((s,t,i)=>s+unit(i*3+t),0)
  button('cycle',!choices.length?'Semua terisi':(a.at<0?'PC baru #'+(state.pcs.length+1):'Ganti '+pcno(a.at))+'  ›',13,y(80,2),174,35,coal,milk,choices.length>1)
  text('Modal   '+rp(cost),368,y(98,2),16,aqua,'right',170)
  if(n<5){
   text('Pasang '+components[n],14,y(135,3),16,milk)
   text('Stok gudang',368,y(135,3),14,muted,'right')
   for(let k=0;k<3;k++){
    const qty=state.stock[3*n+k],x=13+k*120,v=y(150,3)
    button('fit'+k,'',x,v,116,67,coal,milk,!!qty)
    text(types[k]+'  ·  '+qty,x+58,v+13,14,stockColors[k],'center',102)
    text(hardware[n][k][0],x+58,v+33,15,qty?milk:muted,'center',105)
    text(rp(unit(n*3+k)),x+58,v+52,13,muted,'center')
   }
  }else{
   text(m.draw+' W  ·  '+(!a.post?'Wajib tes nyala':m.weak?'PSU lemah, bisa mati saat dipakai':'Lulus tes nyala'),14,y(136,3),15,m.weak?peach:aqua,'left',351)
   button(a.post?'install':'boot',!a.post?'Tes nyala':!choices.includes(a.at)?'Tunggu meja kosong':m.weak?'Pasang dengan risiko':'Pasang di warnet',13,y(156,3),356,55,gold,deep,!a.post||choices.includes(a.at))
  }
  button('unfit','Lepas terakhir',13,y(226,4),175,35,coal,milk,n>0)
  button('unfitAll','Bongkar semua',194,y(226,4),175,35,coal,peach,n>0)
  button('tostore','Ke toko PC',13,y(267,5),175,37,gold)
  button('stock','Gudang  ·  '+count(state.stock),194,y(267,5),175,37,coal,aqua)
  button('shop','Kelola usaha',13,y(310,7),356,35,coal,muted)
 }
 g.restore()
 for(const b of buttons.slice(start)){b.x=px+b.x*scale;b.y=py+pad+b.y*scale;b.w*=scale;b.h*=scale}
}

