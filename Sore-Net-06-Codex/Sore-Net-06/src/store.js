const racks=[[28.39,8.61],[28.39,5.22],[28.39,1.83],[19.61,8.61],[19.61,5.22]]
const stockColors=['#58cab9','#ffc04c','#ca97fc']
const groupName=['Prosesor','Memori','Kartu grafis','Penyimpanan','Catu daya']
const features=[['2 inti • 45 W','4 inti • 65 W','6 inti • 105 W'],['DDR4 • 2400 MHz','DDR4 • 2666 MHz','DDR4 • 3200 MHz'],['2 GB • 30 W','4 GB • 80 W','8 GB • 185 W'],['SATA • 450 MB/s','SATA • 550 MB/s','NVMe • 2.000 MB/s'],['150 W • Dasar','240 W • Bronze','400 W • Gold']]
let shelfId=0
function storeArt(){
 art.rack=components.map((v,i)=>label('0'+(i+1)+'   /   '+v,'#1e3253',i%2?'#a2ffef':'#ffcf65',372,87))
 art.pos=label('KASIR','#ffc057','#1d2d52',400,92)
 art.aisle=label('CPU   •   RAM   •   VGA','#344a78','#ffdc82',750,84)
 art.aisle2=label('SSD   •   PSU','#344a78','#ffdc82',660,84)
 art.boxes=components.map((name,i)=>types.map((tier,t)=>tex(164,196,(c,w,h)=>{
  c.fillStyle=stockColors[t];c.fillRect(0,0,w,h)
  c.fillStyle='#183449';c.fillRect(0,8,w,143)
  c.fillStyle=stockColors[t];c.font='bold 47px Arial';c.fillText(name,16,60,130)
  c.fillStyle='#0c2132';c.fillRect(11,72,142,66)
  c.lineCap='round';c.lineJoin='round';c.lineWidth=1.8
  c.save();c.translate(14,74);c.scale(2.6,2.6);c.strokeStyle=stockColors[t]
  for(const a of marks[name]){
   c.beginPath();c.moveTo(a[0],a[1]);for(let j=2;j<a.length;j+=2)c.lineTo(a[j],a[j+1]);c.stroke()
  }
  if(i===2||i===4)for(const x of i===2?[8,16]:[12]){
   c.beginPath();c.arc(x,12,i===2?2.6:6,0,2*PI);c.stroke()
  }
  c.restore()
  for(let j=0;j<3;j++){c.fillStyle=j<=t?stockColors[t]:'#345264';c.fillRect(84+j*20,93,13,32)}
  c.fillStyle='#152938';c.font='bold 24px Arial';c.fillText(tier.toUpperCase(),12,183,138)
 })))
}
function storeBlock(x,z){
 if(x>19.29&&x<23.12&&z<-.35||Math.hypot(x-20.44,z-1.74)<.55||Math.hypot(x-27.45,z-10.88)<.48)return true
 if(x>21.8&&x<26.22&&z>.52&&z<3.29)return true
 return racks.some(([a,b])=>Math.abs(x-a)<.83&&Math.abs(z-b)<1.72)
}
function storeTarget(){
 if(Math.abs(camera.x-24)<2.1&&Math.hypot(camera.x-24,camera.z-2.6)<2.64)return 'checkout'
 const i=racks.findIndex(([x,z])=>Math.abs(camera.x-x)<2.68&&Math.abs(camera.z-z)<1.66)
 return i<0?'walk':'rack'+i
}
function storeStatic(night){
 const ink='#243953',accent='#ec8c4c'
 ground(24,5,12,14,art.pave,0)
 box(24,4.22,5,12.2,.14,14.2,'#cbd2d9')
 box(24,2.1,-2,12,4.2,.16,ink)
 box(24,3.62,12,12,1.14,.12,ink)
 sign(24,3.21,-1.88,7.47,.86,art.store,PI)
 sign(24,2.27,-1.86,2.2,.52,art.pos,PI)
 for(const n of [-1,1]){
  box(24+6*n,2.1,5,.114,4.2,14,ink)
  box(24+5.92*n,1.75,5,.15,3.49,13.77,'#768c98')
  box(24+5.84*n,3.42,5,.148,.147,13.89,accent)
  box(24+3.62*n,1.57,12,4.74,3.14,.164,'#aabcca')
  sign(24+3.67*n,1.77,11.89,3.75,1.86,night&&!studio?art.night:art.sky)
  for(let j=0;j<3;j++)box(24+2.62*n,4.11,1+j*4,.245,.108,3.1,'#fff9e6')
  sign(24+3.79*n,3.09,10.15,3.95,.486,n>0?art.aisle:art.aisle2,PI)
 }
 box(24,.55,2.49,3.97,1.10,1.04,ink)
 box(24,1.09,2.48,4.11,.114,1.16,WOOD)
 box(24,.23,3.04,3.96,.086,.046,accent)
 sign(24,.68,3.031,1.857,.39,art.pos,PI)
 box(23.07,1.407,2.53,.798,.515,.2,INK);box(23.07,1.37,2.649,.542,.08,.025,TEAL)
 for(let n=0;n<3;n++)box(25.24,1.23+n*.163,2.5,.71,.15,.48,stockColors[n])
 for(const n of [-1,1]){
  neon(24+n*4.11,3.84,5,.071,.061,12.68,'#95f6ff')
  for(let k=0;k<3;k++){
   const z=1+k*4
   box(24+n*2.62,4.17,z,.684,.07,3.58,ink)
   neon(24+n*2.62,4.035,z,.24,.074,3.04,'#fffbe9')
   studio?.contact(24+n*4.39,.017,z+.7,2.48,4.85,.68)
  }
 }
 for(let i=0;i<3;i++){
  const x=20.1+i*1.11
  roundBox(x,.51,-1.15,1,.98,1,ink,.055)
  neon(x,.99,-1.15,1,.031,.991,stockColors[i])
  roundBox(x,1.49,-1.15,.62,.92,.69,graphite,.043)
  for(let k=0;k<2;k++){
   tube(x,1.27+k*.41,-.79,.37,.046,.37,stockColors[i],0,PI/2)
   tube(x,1.27+k*.41,-.751,.29,.052,.29,ink,0,PI/2)
  }
 }
 for(let j=0;j<10;j++)box(23.64+j*.042,1.159,2.759,.033,.041,.165,graphite)
 studio?.contact(24,.017,2.49,6.04,2.56,.83)
 plant(20.44,1.74,1.24);plant(27.45,10.88,.94)
 racks.forEach(([x,z],i)=>{
  if(!visible(x,1.56,z,2.74))return
  const n=x>24?-1:1,a=n*PI/2
  box(x-n*.42,1.416,z,.1,2.83,2.92,ink)
  for(const k of [-1,1])box(x,1.42,z+1.44*k,.926,2.85,.124,ink)
  for(let k=0;k<4;k++)box(x,.43+.716*k,z,.96,.083,2.86,k%2?'#adb0ac':WOOD)
  sign(x+n*.495,2.72,z,2.81,.465,art.rack[i],a)
  for(let t=0;t<3;t++)for(let j=-2;j<=2;j++){
   const y=.737+.714*t,b=z+j*.534
   box(x+.02*n,y,b,.49,.534,.442,stockColors[t])
   sign(x+.272*n,y,b,.445,.533,art.boxes[i][t],a)
  }
 })
}
function storeMotion(){
 person(24,1.61,9,PI,0,false,2)
 
}
function findInStore(i){
 const [x,z]=racks[i]||[24,4]
 navigate(false,i===5?[24,4,PI]:[x>24?26.5:21.5,Math.round(z*2)/2,x>24?PI/2:-PI/2])
}
function storeAction(id){
 if(id==='tostore'){openMode('room');navigate(false);return true}
 if(id==='cart'||id==='stock'||id==='map'||id==='checkout'){
  if((id==='map'||id==='checkout')&&zone()!=='toko')return false
  openMode(id==='checkout'?'cart':id);return true
 }
 if(id.startsWith('rack')&&zone()==='toko'){
  const i=Number(id.slice(4));if(storeTarget()!=='rack'+i)return false
  shelfId=i;openMode('shelf');return true
 }
 if(!['stock','cart','shelf','map'].includes(mode))return false
 if(id.startsWith('find')){
  openMode('room');findInStore(+id.slice(4))
 }else if(id.startsWith('set')&&mode==='map'){
  bundle(state,+id.slice(3));save()
 }else if(id.startsWith('add')||id.startsWith('sub')){
  const k=+id.slice(3);if(put(state,k,id.startsWith('add')?1:-1))save()
 }else if(id==='empty'){state.cart=bins();save()}
 else if(id==='payShop'&&mode==='cart'&&storeTarget()==='checkout'&&zone()==='toko'){
  const n=count(state.cart),v=total(state.cart)
  if(checkout(state)){fx('cash');openMode('room');note(n+' barang masuk gudang  •  −'+rp(v));save()}
 }else return false
 return true
}
function storeOverlay(){
 const shelf=mode==='shelf',stock=mode==='stock',map=mode==='map',wide=W>=595&&W>H*1.07&&!(training&&map)
 const w=wide?756:416,h=wide?(shelf?396:414):map?(training?390:673):shelf?557:587,end=panel(w,h)
 const cost=total(state.cart),num=count(state.cart),ix=shelfId,at=zone()==='toko'&&storeTarget()==='checkout'
 const label=map?'Toko Rakit PC':shelf?components[ix]+'  ·  '+groupName[ix]:stock?'Gudang':'Keranjang'
 glyph(map?'shop':shelf?components[ix]:stock?'box':'cart',30,30,25,gold)
 text(label,52,31,23,milk,'left',wide?326:294)
 button('back','×',w-55,11,40,39,coal,milk)
 const row=wide?31:72
 if(wide){
  glyph('cash',395,row,18,aqua);text(rp(state.cash),410,row+1,15,aqua,'left',105)
  text(num+' barang  ·  '+rp(cost),w-73,row+1,15,milk,'right',163)
 }else{
  text('Kas  '+rp(state.cash),18,row,15,aqua,'left',167)
  text(num+' barang  ·  '+rp(cost),w-17,row,15,milk,'right',202)
 }
 const top=wide?61:95
 if(map){
  const boxW=wide?350:384
  text(training?'Pilih rak tujuan   ·   1–5':'Pilih rak tujuan',18,top+12,17,training?gold:milk)
  for(let i=0;i<5;i++){
   const y=top+34+i*(wide?60:50),hh=wide?51:43
   button('find'+i,'',16,y,boxW,hh,coal)
   const mid=y+hh/2
   glyph(components[i],40,mid,23,aqua)
   text(components[i],64,mid+1,17,milk)
   text(groupName[i],119,mid+1,15,muted)
   text('Rak 0'+(i+1),boxW-22,mid+1,14,muted,'right')
   glyph('next',boxW-4,mid,15,milk)
  }
  if(training)return end()
  const x=wide?386:16,y=wide?top:388,b=w-x-16
  text('Paket rakitan',x+1,y+12,17,milk)
  text('5 komponen per set',x+b-1,y+12,14,muted,'right')
  types.forEach((name,i)=>{
   const info=spec(Array(5).fill(i)),col=stockColors[i]
   const a=y+34+(wide?65:50)*i,hh=wide?56:43
   button('set'+i,'',x,a,b,hh,'#213a4a')
   rect(x+9,a+9,4,hh-18,col,2)
   text(name,x+24,a+hh/2+1,16,col)
   text(rp(info.bill),x+109,a+hh/2+1,16,milk)
   text(rp(info.rate)+'/jam',x+b-52,a+hh/2+1,14,muted,'right')
   rect(x+b-39,a+hh/2-14,28,28,col,8);text('+',x+b-25,a+hh/2,21,deep,'center')
  })
  text('Balik modal kotor setelah 8–10 jam sewa penuh.',x+1,y+(wide?250:199),14,muted,'left',b)
  nav('find5','desk','Ke kasir',x,h-62,b/2-4,46,gold,deep)
  nav('cart','cart','Keranjang '+num,x+b/2+4,h-62,b/2-4,46,aqua,deep)
 }else if(shelf){
  const cardW=wide?236:384,ch=wide?242:109
  for(let t=0;t<3;t++){
   const x=16+(wide?244*t:0),y=top+(wide?5:115*t),k=ix*3+t,col=stockColors[t]
   rect(x,y,cardW,ch,coal,12)
   if(wide){
    rect(x+13,y+13,43,42,deep,10);glyph(components[ix],x+34,y+34,27,col)
    text(types[t],x+68,y+24,15,col)
    text(hardware[ix][t][0],x+68,y+46,18,milk,'left',155)
    text(features[ix][t],x+16,y+83,15,muted,'left',202)
    rect(x+16,y+104,204,1,'#a5c1c93b')
    text(rp(unit(k)),x+16,y+133,23,milk)
    text(state.stock[k]+' di gudang',x+16,y+163,14,aqua)
   }else{
    text(types[t]+'   ·   '+hardware[ix][t][0],x+14,y+22,17,col,'left',235)
    text(rp(unit(k)),x+cardW-14,y+22,17,milk,'right')
    text(features[ix][t],x+14,y+49,15,muted)
    text(state.stock[k]+' di gudang',x+14,y+81,14,aqua)
   }
   const right=x+cardW-12,u=right-(wide?212:172)
   if(training){
    button('add'+k,(t+1)+'   Pilih '+types[t],u,y+ch-53,right-u,42,gold)
    continue
   }
   button('sub'+k,'−',u,y+ch-53,55,42,deep,milk,state.cart[k]>0)
   text(state.cart[k],(u+right)/2,y+ch-31,19,milk,'center')
   button('add'+k,'+',right-55,y+ch-53,55,42,gold,deep,state.cart[k]<99)
  }
  const n=wide?236:188,yy=h-(wide?68:112)
  if(training){
   text('Pilih satu komponen untuk dibawa ke kasir.',18,yy+23,16,aqua,'left',wide?468:380)
   button('map','Pilih rak lain',wide?504:16,wide?yy:yy+56,wide?n:384,wide?48:41,coal,milk)
   return end()
  }
  nav('cart','cart','Keranjang '+num,16,yy,n,48,aqua,deep)
  nav('find5','desk','Ke kasir',24+n,yy,n,48,gold,deep)
  button('map','Pilih rak lain',wide?504:16,wide?yy:yy+56,wide?n:384,wide?48:41,coal,milk)
 }else{
  const a=stock?state.stock:state.cart,tw=wide?408:384
  const gap=(tw-120)/3
  text('Komponen',20,top+17,14,muted)
  types.forEach((s,i)=>text(s,136+gap*(i+.5),top+17,15,stockColors[i],'center'))
  for(let i=0;i<5;i++){
   const y=top+42+i*59
   rect(16,y,tw,51,coal,9)
   glyph(components[i],41,y+25,23,muted)
   text(components[i],63,y+26,16,milk)
   for(let t=0;t<3;t++){
    const n=a[i*3+t],mid=136+gap*(t+.5)
    if(n)rect(mid-22,y+9,44,33,stockColors[t],9)
    text(n||'–',mid,y+26,17,n?deep:'#8aa4b4','center')
   }
  }
  const x=wide?442:16,b=w-x-16,y=wide?top+42:446
  if(wide){
   text(stock?'Persediaan':'Ringkasan belanja',x+1,top+17,16,milk)
   rect(x,y,b,176,'#0b202f',11)
   text(count(a)+' komponen',x+16,y+25,16,muted)
   text(rp(total(a)),x+16,y+67,26,milk)
   text(training?'Barang akan masuk ke gudang.':stock?'Siap dipasang di meja rakit.':'Ubah jumlah di rak barang.',x+16,y+146,15,muted)
  }
  const caption=stock?(wide?'Nilai barang di gudang':count(a)+' komponen   ·   Nilai '+rp(total(a))):cost>state.cash?'Kas kurang '+rp(cost-state.cash):'Sisa setelah bayar   '+rp(state.cash-cost)
  text(caption,x+(wide?16:1),y+(wide?104:0),16,!stock&&cost>state.cash?peach:aqua,'left',b-18)
  if(training){
   text('Pembelian latihan tidak mengubah simpanan.',x+b/2,h-94,15,muted,'center',b)
   button('payShop','Bayar '+rp(cost)+(navigator.maxTouchPoints?'':'   ·   Enter'),x,h-63,b,47,gold,deep,at&&!!num&&cost<=state.cash)
  }else if(stock){
   button('cart','Keranjang',x,h-118,b/2-4,46,coal,milk)
   button(zone()==='toko'?'map':'tostore',zone()==='toko'?'Pilih rak':'Jalan ke toko',x+b/2+4,h-118,b/2-4,46,gold)
   button('back','Tutup gudang',x,h-63,b,47,coal,milk)
  }else{
   button('empty','Kosongkan',x,h-118,b/2-4,46,coal,peach,num>0)
   button('stock','Lihat gudang',x+b/2+4,h-118,b/2-4,46,coal,milk)
   button(at?'payShop':zone()==='toko'?'find5':'tostore',at?'Bayar  '+rp(cost):zone()==='toko'?'Jalan ke kasir':'Jalan ke toko',x,h-63,b,47,gold,deep,!at||!!num&&cost<=state.cash)
  }
 }
 end()
}
