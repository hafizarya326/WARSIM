// All dimensions are HUD pixels, with panel-local dimensions inside modals.
function frameLine(x,y,w,h,c,r=0){
 g.beginPath();g.roundRect(x+.5,y+.5,w-1,h-1,r);g.strokeStyle=c;g.lineWidth=1;g.stroke()
}
function dot(x,y,r,c){
 g.beginPath();g.arc(x,y,r,0,PI*2);g.fillStyle=c;g.fill()
}
function plate(x,y,w,h,r=14){
 rect(x,y+3,w,h,'#071f3126',r);rect(x,y,w,h,'#101329f2',r)
 frameLine(x,y,w,h,'#ddfff52b',r)
}
const marks={
 close:[[6,6,18,18],[6,18,18,6]],
 pause:[[8,5,8,19],[16,5,16,19]],
 cash:[[20,9,20,6,3,6,3,20,20,20,20,16],[3,6,16,2,17,6],[21,10,15,10,14,11,14,14,15,15,21,15,21,10]],
 box:[[3,7,12,2,21,7,21,17,12,22,3,17,3,7,12,12,21,7],[12,12,12,22],[8,5,16,10,16,14]],
 pc:[[3,4,21,4,21,16,3,16,3,4],[12,16,12,20],[7,20,17,20]],
 star:[[12,2,15,8,22,9,17,14,18,21,12,18,6,21,7,14,2,9,9,8,12,2]],
 shop:[[5,10,5,21,19,21,19,10],[2,10,5,3,19,3,22,10,20,12,17,12,15,10,13,12,11,12,9,10,7,12,4,12,2,10],[10,21,10,16,14,16,14,21]],
 desk:[[3,9,21,9,21,20,3,20,3,9],[6,9,6,3,18,3,18,9],[9,6,15,6],[3,15,21,15],[10,18,14,18]],
 cart:[[2,4,5,4,8,15,19,15,22,7,6,7],[10,19,10,20],[18,19,18,20]],
 bolt:[[14,2,4,14,11,14,10,22,20,9,13,9,14,2]],
 game:[[9,7,15,7,17,5,20,7,22,17,20,19,15,15,9,15,4,19,2,17,4,7,7,5,9,7],[6,11,10,11],[8,9,8,13],[15,11,15.3,11],[18,9,18.3,9]],
 tool:[[20,3,16,7,13,4,16,1,11,3,10,8,2,17,6,21,14,13,19,12,22,7,22,5]],
 cup:[[6,3,18,3,18,10,16,14,12,16,8,14,6,10,6,3],[6,5,2,5,3,10,7,12],[18,5,22,5,21,10,17,12],[12,16,12,20],[7,21,17,21]],
 next:[[9,5,16,12,9,19]],
 receipt:[[5,2,8,4,12,2,16,4,19,2,19,22,16,20,12,22,8,20,5,22,5,2],[9,9,15,9],[9,14,14,14]],
 CPU:[[5,5,19,5,19,19,5,19,5,5],[9,9,15,9,15,15,9,15,9,9]],
 RAM:[[2,6,22,6,22,17,2,17,2,6],[6,10,6,13],[10,10,10,13],[14,10,14,13],[18,10,18,13],[5,19,12,19],[15,19,19,19]],
 SSD:[[5,2,19,2,19,22,5,22,5,2],[9,6,15,6],[9,17,15,17],[9,9,12,9]],
 VGA:[[2,6,22,6,22,17,2,17,2,6],[6,20,15,20]],
 PSU:[[3,3,21,3,21,21,3,21,3,3],[12,8,12,11]],
 clock:[[12,7,12,12,16,14]]
}
function glyph(id,x,y,d,c){
 g.save();g.translate(x-d/2,y-d/2);g.scale(d/24,d/24)
 g.lineCap='round';g.lineJoin='round';g.lineWidth=id==='pause'?4:2;g.strokeStyle=c
 function line(a){g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.stroke()}
 function circle(x,y,r){g.beginPath();g.arc(x,y,r,0,PI*2);g.stroke()}
 for(const path of marks[id]||[])line(path)
 if(id==='star'){g.fillStyle=c;g.fill()}
 if(id==='CPU')for(let n=8;n<18;n+=4){line([2,n,5,n]);line([19,n,22,n]);line([n,2,n,5]);line([n,19,n,22])}
 if(id==='VGA'){circle(8,11.5,2.7);circle(16,11.5,2.7)}
 if(id==='PSU')circle(12,12,6)
 if(id==='clock')circle(12,12,9)
 g.restore()
}
function nav(id,icon,caption,x,y,w,h,bg=coal,fg=milk){
 button(id,'',x,y,w,h,bg,fg)
 glyph(icon,x+(caption?22:w/2),y+h/2,19,fg)
 if(caption)text(caption,x+w/2+11,y+h/2+1,15,fg,'center',w-43)
}
function topBar(small,short,phone,messy){
 const now=period(state),pad=short?9:small?11:18,area=zone(),compact=W<950,thin=short||small
 const w=small?Math.min(218,W-2*pad-132):thin?212:244,h=thin?66:74
 const x=pad,y=pad
 const right=W-pad
 const empty=state.pcs.filter(ready).length
 plate(x,y,w,h)
 glyph('cash',x+22,y+(thin?19:24),thin?19:22,gold)
 text(rp(state.cash),x+39,y+(thin?20:23),thin?20:22,milk,'left',w-(w>=204?106:49))
 if(w>=204){
  rect(x+w-66,y+(thin?7:11),55,26,'#423745',9)
  glyph('star',x+w-51,y+(thin?20:24),14,gold)
  text(state.rep,x+w-15,y+(thin?21:25),14,gold,'right',25)
 }
 const a=y+(thin?47:55)
 if(!thin)rect(x+15,a-14,w-30,1,'#99b8cd42')
 glyph('pc',x+21,a,16,aqua)
 text(empty+(w<185?' siap':' PC siap'),x+35,a+1,thin?13:14,aqua)
 text(messy+' kotor',x+w*(thin?.58:.47),a+1,thin?13:14,messy?peach:muted)
 if(!thin){glyph('receipt',x+w-60,a,15,muted);text(state.served,x+w-47,a+1,14,milk,'left',36)}
 const b=thin?38:43,sw=small?81:112
 nav('pause','pause','',right-b,y,b,b,deep)
 if(small)button('shop','Usaha',right-b-sw-6,y,sw,b,gold)
 else nav('shop','desk','Usaha',right-b-sw-8,y,sw,b,gold,deep)
 const back=area==='toko'||camera.x>17.6
 const caption=guide?'Berhenti':back?'Ke warnet':'Toko PC'
 const tab=small?125:thin?126:139
 const row=compact?y+b+7:y
 nav('walkto',back?'desk':'shop',caption,compact?right-tab:right-b-sw-16-tab,row,tab,b,guide?peach:deep,guide?deep:aqua)
 if(area==='warnet'&&!guide&&target()==='counter'){
  if(W>=1225&&H>495)nav('ps','game','PS Lounge',right-463,y,133,b,'#261b41','#e0c7ff')
  else if(!short)nav('ps','game','PS Lounge',right-tab,row+b+7,tab,37,'#261b41','#e0c7ff')
 }
 const cw=small?Math.min(w,173):thin?205:246
 const inlineClock=compact&&W>=(thin?710:810)
 const cy=compact&&!inlineClock?y+h+5:y
 const cx=compact&&!inlineClock?x:(W-cw)/2
 if(area!=='kota'||W<950){
  plate(cx,cy,cw,compact?29:41,12)
  const mid=cy+(compact?14.5:20.5)
  glyph('clock',cx+18,mid,16,gold)
  text(now.clock,cx+31,mid+1,14,milk)
  if(state.biz)hit('office',cx,cy,cw,compact?29:41)
  text(state.biz?(isOpen(state)?now.weekday:'Tutup')+' · '+(small?'Kasir':'Kasir [K]'):'Hari '+now.day+(small?'':'   ·   '+now.label),cx+cw-12,mid+1,small?12:13,muted,'right',cw-87)
 }
 let ry=row+b+7+(area==='warnet'&&!guide&&target()==='counter'&&W<1225&&!short?44:0)
 const problem=state.pcs.findIndex(p=>p.fault||p.ask)
 const canClaim=milestones(state).some((m,i)=>m[1]>=m[2]&&!(state.bonus&(1<<i)))
 if(state.ps.broken||problem>=0||canClaim){
  const p=state.pcs[problem]
  const alarm=state.ps.broken?'Servis stik '+state.ps.broken:problem>=0?pcno(problem)+(p.fault?' · Servis':' · +1 jam'):'Ambil bonus'
  const aw=small?125:159
  button(state.ps.broken?'ps':problem>=0?'service':'goals',alarm,right-aw,ry,aw,35,state.ps.broken||p?.fault?peach:aqua,deep)
  ry+=41
 }
 if(area==='toko'){
  const sy=compact?Math.max(cy+35,ry):y+b+9
  const my=compact?sy:ry
  nav('map','box','Rak & kasir',x,compact?sy:y+h+7,140,38,deep)
  nav('cart','cart','Keranjang '+count(state.cart),right-151,my,151,38,gold,deep)
  ry=my+45
 }else if(phone&&area==='warnet'&&!guide&&!['walk','counter'].includes(target())){
  button('home','Ke kasir',pad,y+h+(compact&&!inlineClock?42:6),96,36,deep,milk)
 }
 streetMap()
 return area==='kota'&&compact&&H>=580?245:Math.max(y+h+23,compact?cy+50:0,ry+13)
}
function bottomBar(phone,short,action,cap,desc,on,o){
 const narrow=W<620,keys=!phone&&!short,margin=phone?115:12
 const w=narrow?Math.min(W-margin-10,348):Math.min(W-(phone?222:32),576)
 const h=narrow?(short?80:96):short?62:68
 const help=time<10&&!training
 const x=narrow?(W-w+margin-10)/2:(W-w)/2,y=H-h-(help&&keys?56:short?10:phone&&help?33:16)
 const hot=action==='home'?'R':action==='walkto'?'M':action==='service'?'L':'E'
 const wait=state.clockOn?'  ·  '+Math.ceil(state.patience)+' dtk':''
 const caption=o?o.who+(o.regular?' ★':'')+'  ·  '+o.item:desc
 const bw=narrow?w-16:Math.min(221,w*.44),bh=narrow?(short?36:43):48
 const bx=x+w-bw-(narrow?8:14),by=narrow?y+h-bh-8:y+(h-bh)/2
 plate(x,y,w,h,17)
 if(narrow){
  if(o){
   text(caption,x+13,y+(short?11:17),14,milk,'left',w-26)
   text(rp(o.price)+wait,x+13,y+(short?28:38),14,state.patience<10?peach:aqua,'left',w-26)
  }else text(desc,x+w/2,y+(short?18:27),14,milk,'center',w-22)
 }else{
  const ax=x+18
  if(o){
   glyph('receipt',ax+9,y+h/2,21,aqua)
   text(caption,ax+31,y+h/2-11,16,milk,'left',bx-ax-46)
   text('Tagihan '+rp(o.price)+wait,ax+31,y+h/2+12,14,state.patience<10?peach:aqua,'left',bx-ax-46)
  }else text(desc,ax,y+h/2+1,15,milk,'left',bx-ax-14)
 }
 button(action,'',bx,by,bw,bh,gold,deep,on)
 const key=on&&!phone
 if(key){rect(bx+10,by+bh/2-13,26,26,deep,7);text(hot,bx+23,by+bh/2+1,15,gold,'center')}
 text(cap,bx+bw/2+(key?16:0),by+bh/2+1,phone?16:17,on?deep:muted,'center',bw-(key?49:16))
 if(keys&&help){
  const list=[['WASD','Jalan',98],['Seret','Lihat',106],['M','Toko',71],['P','PS Lounge',95],['R','Kasir',73],['Esc','Jeda',81]]
  let u=W/2-262
  plate(u-12,H-44,548,34,10)
  for(const [k,lab,step] of list){
   const kw=k.length*8+12
   rect(u,H-38,kw,22,'#313451',5)
   text(k,u+kw/2,H-26,12,milk,'center')
   text(lab,u+kw+6,H-26,12,muted)
   u+=step
  }
 }
 if(phone){
  const sx=stick?.ox||60,sy=stick?.oy||(narrow?y+h/2:H-(short?54:76)),r=short?39:45
  dot(sx,sy,r+2,'#e2fff185');dot(sx,sy,r,'#15152fa6')
  for(let i=0;i<4;i++)dot(sx+cos(i*PI/2)*(r-7),sy+sin(i*PI/2)*(r-7),2,'#ffffffbb')
  dot(sx+(stick?.x||0)*27,sy+(stick?.y||0)*27,19,milk)
  if(!short&&help){g.shadowColor='#051426';g.shadowBlur=4;text('Geser layar untuk melihat',x+w/2,H-16,12,milk,'center',w-4);g.shadowBlur=0}
 }
}
function portraitIcon(i,x,y){
 dot(x,y,20,i?'#c4dfdf':'#ffe2a6')
 dot(x,y-3,13,'#342439')
 if(!i)rect(x-13,y-4,26,14,'#342439',4)
 dot(x,y,10,'#efa774')
 rect(x-11,y-10,22,6,'#342439',4)
 if(i){rect(x-12,y-14,24,8,'#24928f',4);rect(x-12,y-9,29,4,'#31746b',2)}
 for(const k of [-1,1])dot(x+k*4,y,1.25,deep)
 rect(x-2,y+5,4,1,'#994437',1)
 rect(x-12,y+10,24,8,i?gold:aqua,[9,9,4,4])
}
