let loungeTime=0,closePS=false,psOrigin=null
// The attract screen and match are original vector art. One dynamic image at a time.
function matchScreen(t,game,mini=false){
 const w=mini?512:960,h=w*9/16
 return tex(w,h,c=>{
  c.scale(w/960,h/540)
  fill(c,0,0,960,540,'#10233d')
  const r=(v)=>.5+.5*sin(v*109.123)
  for(let j=0;j<5;j++)for(let i=0;i<130;i++){
   const p=r(i+j*227)
   fill(c,7.5*i,6+j*8,5,3+p*4,['#446c9e','#a54e63','#bdbcd4','#4b438f'][Math.floor(p*3.99)])
  }
  fill(c,0,46,960,25,'#292060')
  for(let i=0;i<6;i++)stamp(c,i%2?'MELATI  FC':'SORE.NET',81+160*i,60,16,i%2?'#fff8e8':'#74ffee','center',124,'italic 900')
  fill(c,0,71,960,469,'#197653')
  function field(x,z){return [480+(x-480)*(.887+.00056*z),80+z*1.305]}
  const ln=(a,b,d,e,col='#e3ffd9',sz=2)=>strokePath(c,[field(a,b),field(d,e)],col,sz)
  for(let i=0;i<14;i++)ln(64*i+32,0,64*i+32,366,i%2?'#2d995b':'#34a761',66)
  function zoneRect(x,y,l,q){
   ln(x,y,x+l,y);ln(x,y,x,y+q);ln(x+l,y,x+l,y+q);ln(x,y+q,x+l,y+q)
  }
  zoneRect(38,6,884,320);zoneRect(38,80,131,172);zoneRect(791,80,131,172)
  zoneRect(38,118,57,96);zoneRect(865,118,57,96);ln(480,6,480,326)
  const circlePoints=[]
  for(let k=0;k<=48;k++)circlePoints.push(field(480+87*cos(k*PI/24),166+51*sin(k*PI/24)))
  strokePath(c,circlePoints,'#edffe2',2)
  for(const n of [-1,1]){
   const [x,y]=field(480+n*442,134)
   fill(c,x-2,y-29,4,29,'#fff');fill(c,x-2+n*17,y+54,4,29,'#fff')
   strokePath(c,[[x,y-29],[x+17*n,y+54]],'#f5ffff',4)
   for(let k=0;k<8;k++)strokePath(c,[[x+n*k*2,y-29+k*10],[x+n*(k*2+25),y-23+k*10]],'#e7ffff95',1)
  }
  const bx=480+248*sin(t*.96),bz=167+63*sin(t*2.1)
  for(let j=0;j<16;j++){
   const k=j%8,n=j>=8?1:-1
   let x=k===0?480+n*399:480+n*(55+((k*97)%258))+sin(t*1.6+j)*44+sin(t*.96)*103
   let z=k===0?169+26*sin(t*2):56+(k*157)%218+sin(j+t*1.35)*19
   if(k===1){x=bx+n*(14+29*(1+n*cos(2.6*t)));z=bz+n*6}
   const [a,b]=field(x,z),v=sin(j+t*11)*4.8
   c.save();c.translate(a,b);c.scale(.8+z*.0016,.8+z*.0016)
   fill(c,-10,-1,27,5,'#11233b74',3)
   for(const h of [-1,1]){
    strokePath(c,[[h*3,-13],[h*(4+v),-2]],n<0?'#dbeaf0':'#172039',4)
    fill(c,h*(4+v)-3,-2,7,3,'#18203c',1)
    strokePath(c,[[h*6,-21],[h*(8-v*.6),-14]],'#ca8e59',3)
   }
   fill(c,-6,-24,12,13,k===0?'#ffe056':n<0?'#1240db':'#ed264e',2)
   stamp(c,k+1,0,-17,8,'white','center')
   disc(c,0,-28,4.8,'#d89367');fill(c,-4.8,-33,9.6,4.7,'#27203a',2)
   if(k===1&&n<0){c.fillStyle='#fcd64d';c.beginPath();c.moveTo(-7,-45);c.lineTo(7,-45);c.lineTo(0,-36);c.fill()}
   c.restore()
  }
  const [ax,ay]=field(bx,bz)
  disc(c,ax+2,ay,6,'#1421348a');disc(c,ax,ay-6-Math.abs(sin(t*9))*4,5.8,'#fffaf5');disc(c,ax,ay-7-Math.abs(sin(t*9))*4,2,'#142134')
  fill(c,32,24,322,44,'#121627',8);fill(c,38,29,81,34,'#2d50ed',5);fill(c,189,29,81,34,'#d62654',5)
  stamp(c,'SRE',78,47,22,'white','center');stamp(c,'1 – 0',154,47,20,'#fcffcc','center');stamp(c,'MLT',230,47,22,'white','center')
  const clock=4200+Math.floor(t*26)%1100
  stamp(c,Math.floor(clock/60)+':'+String(clock%60).padStart(2,'0'),311,47,20,'#c8eaf3','center')
  fill(c,769,26,159,37,'#12162aee',5);disc(c,787,45,6,game?'#ff3559':'#ffd158')
  stamp(c,game?'LANGSUNG':'DEMO',804,46,20,'white')
  fill(c,0,482,960,58,tint(c,0,482,0,540,['#15204900','#090e24ed']))
  stamp(c,'BOLA GANG   /   LIGA MELATI',40,507,22,'#ffffff','left',560,'italic 900')
 })
}
function loungeArt(){
 art.ps=tex(1190,170,(c,w,h)=>{
  fill(c,0,0,w,h,'#100d2c')
  haze(c,620,85,673,121,'#7124ce92');c.shadowBlur=22;c.shadowColor='#ba55fa'
  stamp(c,'PS',159,91,110,'#ff8aea','center',220,'italic 900')
  stamp(c,'L O U N G E',630,91,96,'#fafaff','center',662,'italic 900')
  for(let i=0;i<3;i++)strokePath(c,[[986+i*42,125],[1020+i*42,46]],'#8cf7ff',19)
 })
 art.cover=tex(900,510,(c,w,h)=>{
  fill(c,0,0,w,h,tint(c,0,0,w,h,['#111732','#4d27b0','#c53399']))
  for(let i=0;i<26;i++)strokePath(c,[[i*46,0],[i*46-318,510]],'#b8c7ff1c',13)
  haze(c,682,270,360,361,'#ff7ec9b5')
  disc(c,689,253,153,'#e8fcfe')
  for(let i=0;i<6;i++){
   const a=i*PI/2.5,x=i===5?689:689+112*sin(a),y=i===5?253:253-112*cos(a)
   if(i<5)strokePath(c,[[689,253],[x,y]],'#242141',5)
   c.beginPath()
   for(let j=0;j<5;j++)c.lineTo(x+39*sin(j*PI*.4+a),y-39*cos(j*PI*.4+a))
   c.closePath();c.fillStyle='#19183b';c.fill()
  }
  stamp(c,'BOLA',42,171,144,'#f6f7ff','left',469,'italic 900')
  stamp(c,'GANG',40,300,145,'#abff92','left',480,'italic 900')
  stamp(c,'L I G A    M E L A T I',51,423,28)
 })
 art.rounds=Array.from({length:6},(_,i)=>matchScreen(i*.24,true,true))
 art.deck=tex(1152,356,(c,w,h)=>{
  fill(c,0,0,w,h,'#202137')
  for(let k=0;k<w;k+=13)fill(c,k,0,2,h,'#363554')
  haze(c,190,116,350,210,'#227be077');haze(c,883,116,389,200,'#a730dc71')
  for(const x of [305,622])haze(c,x,213,179,96,'#090721f9')
 })
 art.psWall=tex(960,970,(c,w,h)=>{
  fill(c,0,0,w,h,tint(c,0,0,w,h,['#160f30','#231349','#161326']))
  for(let x=0;x<w;x+=26)fill(c,x,0,14,h,'#0f11225e')
  haze(c,510,395,484,400,'#8b47ffe5');haze(c,549,531,694,300,'#ea51ae72')
  haze(c,354,377,412,396,'#4089ff99')
 })
 art.psRug=tex(650,510,(c,w,h)=>{
  fill(c,0,0,w,h,'#18152b')
  for(let i=0;i<6;i++){c.strokeStyle=i%2?'#6c449f':'#493375';c.lineWidth=3;c.strokeRect(7+i*7,7+i*7,w-14-i*14,h-14-i*14)}
  haze(c,319,376,366,240,'#090716')
 })
 art.psService=label('STIK   /   SERVIS','#811a48','#ffe4c6',540,120)
 art.padMark=label('S  N','#16182c','#d3e7ff',190,62)
}
const matchKey={}
let lastMatch='',broadcast=null
function sportsFrame(live,now){
 const tick=Math.floor(now*(lowSpec||!studio?6:12)),k=tick+'|'+live
 if(k!==lastMatch){
  lastMatch=k;broadcast=matchScreen(now,live,!studio&&mode!=='ps');broadcast.key=matchKey
 }
 return broadcast
}
function controller(x,y,z,n,scale=1){
 const col=n?'#a19bff':'#f5f3ff',light=n?'#ff5ae8':'#54f7ff',K=scale
 const o=(u,v,d,w,h,l,color,b=0)=>oval(x+u*K,y+v*K,z+d*K,w*K,h*K,l*K,color,0,b)
 const r=(u,v,d,w,h,l,color,rad)=>roundBox(x+u*K,y+v*K,z+d*K,w*K,h*K,l*K,color,rad*K)
 r(0,.007,0,.303,.082,.124,inked,.038)
 for(const s of [-1,1]){
  o(s*.155,-.011,-.058,.129,.099,.298,col,.25)
  o(s*.138,.023,.017,.154,.076,.164,col)
  r(s*.137,.009,.099,.089,.049,.041,inked,.011)
  o(s*.059,.052,-.05,.064,.023,.064,inked)
  o(s*.059,.069,-.05,.05,.021,.05,'#3b3854')
 }
 r(0,.041,.026,.164,.034,.093,col,.013)
 neon(x,y+.052*K,z-.024*K,.155*K,.008*K,.009*K,light)
 r(-.141,.062,.017,.078,.016,.024,inked,.005)
 r(-.141,.063,.017,.024,.015,.078,inked,.005)
 for(let j=0;j<4;j++)o(.14+.036*cos(j*PI/2),.062,.016+.036*sin(j*PI/2),.026,.017,.026,['#ff4b87','#29aaa7','#653baf','#3276f8'][j])
}
function loungeWorld(s){
 const p=s.ps,a=p.parts,preview=mode==='ps',live=p.left>0
 const x=4.565,t=preview?loungeTime:time,owned=k=>preview||a.includes(k)
 if(!visible(x,1.7,10.94,2.65)&&(!live||p.age>4.5))return
 sign(x,1.944,11.77,2.802,3.833,art.psWall)
 ground(x,10.445,2.77,2.57,art.psRug,.012)
 sign(x,2.962,11.578,2.505,.358,art.ps)
 for(const side of [-1,1]){
  const u=x+side*1.323
  neon(u,1.898,11.63,.024,2.719,.033,side===1?'#fe63e1':'#63e9ff')
  glow(u,1.943,11.601,.409,3.38,side===1?'#ce42f6':'#588dff',.57)
 }
 // Wall screen, speaker towers and split media console.
 if(owned(1)){
  roundBox(x,1.978,11.541,2.337,1.345,.088,'#0e0d19',.039)
  const screen=p.broken?art.psService:live?sportsFrame(true,p.age):preview?sportsFrame(false,t):art.cover
  sign(x,1.981,11.489,2.289,1.283,screen)
  neon(x,1.321,11.482,.061,.008,.011,acid)
  glow(x,1.93,11.473,2.99,1.75,'#65d2ff',.047)
 }else sign(x,1.95,11.692,1.886,1.067,art.cover)
 roundBox(x,.568,11.328,2.613,.181,.686,inked,.058)
 ground(x,11.315,2.565,.639,art.deck,.661)
 for(const side of [-1,1]){
  const u=x+side*1.105
  box(u,.275,11.358,.207,.483,.535,graphite)
  roundBox(u,.963,11.412,.249,.598,.226,graphite,.026)
  for(const k of [.862,1.095]){
   tube(u,k,11.29,.182,.028,.182,inked,0,PI/2)
   tube(u,k,11.269,.143,.017,.143,side>0?'#b85eff':'#65cbff',0,PI/2)
   tube(u,k,11.256,.129,.018,.129,'#171832',0,PI/2)
   oval(u,k,11.24,.065,.065,.029,steel)
  }
 }
 neon(x,.512,10.97,2.486,.014,.015,'#b869ff')
 glow(x,.5,10.95,3.45,.32,'#ac43fc',.6)
 if(owned(0)){
  const u=x+.73
  tube(u,.691,11.34,.287,.057,.329,inked)
  roundBox(u,1.012,11.339,.18,.603,.354,'#0c1021',.037)
  for(const n of [-1,1]){
   roundBox(u+n*.102,1.036,11.354,.048,.663,.388,'#e0e3ff',.022,n*.071,.052)
   neon(u+n*.074,1.011,11.151,.008,.544,.015,'#4bedff')
  }
  box(u,.832,11.139,.046,.011,.012,steel)
  glow(u,1.035,11.129,.341,.87,'#5ba4ff',.28)
 }
 if(owned(4)){
  roundBox(x-.73,.855,11.369,.275,.39,.049,'#5756f8',.008)
  sign(x-.73,.851,11.342,.259,.325,art.cover)
 }
 for(let i=0;i<2;i++){
  const [u,v]=padSeats[i]
  if(owned(2+i)&&(!live||closePS&&preview))controller(x-.317+.568*i,.759,11.224,i,1.15)
  if(live&&!(preview&&closePS))visitor(p.id+31*i,u,v,p.age,true,i===1)
 }
 studio?.contact(x,.019,10.16,3.62,1.88,.93)
 studio?.contact(x,.019,11.28,3.29,1.21,.76)
 // One shared sofa with seams, head cushions and two deep seats.
 roundBox(x,.234,10.163,2.382,.284,.922,'#181529',.12)
 roundBox(x,.635,9.825,2.364,.921,.226,'#402e62',.107)
 for(const n of [-1,1]){
  roundBox(x+n*.478,.411,10.206,.947,.226,.789,'#654a88',.108)
  roundBox(x+n*.478,.801,9.993,.932,.752,.273,'#77559a',.129,0,-.176)
  roundBox(x+n*1.069,.553,10.164,.265,.526,.956,'#48346b',.126)
  roundBox(x+n*1.069,.833,10.169,.257,.075,.787,steel,.033)
  tube(x+n*1.07,.874,10.414,.165,.014,.165,'#121327')
  roundBox(x+n*.49,.762,9.705,.91,.531,.035,'#372759',.016)
 }
 neon(x,.355,9.692,2.08,.018,.022,'#a359fc')
 sign(x,.826,9.689,.225,.085,art.padMark)
}
function psLayout(){
 const wide=W>=H*1.16&&W>550
 const w=wide?360:394,h=wide?503:381
 const scale=Math.min(1,(W-18)/w,(H-20)/h,wide?W*.389/w:H*.554/h)
 return {wide,w,h,scale,x:wide?W-w*scale-14:(W-w*scale)/2,y:wide?(H-h*scale)/2:H-h*scale-10}
}
function psCamera(){
 const {wide,w,h,scale}=psLayout()
 const shift=wide?Math.atan((w*scale+12)*.5/(focus*W/sw)):0
 const tilt=wide?0:Math.atan((h*scale+10)*.49/(focus*H/sh))
 if(closePS)Object.assign(camera,{x:4.478,y:1.455,z:wide?10.288:10.18,yaw:shift+.056,tilt:.592+tilt})
 else Object.assign(camera,{x:wide?4.11:4.565,y:1.797,z:wide?8.704:8.49,yaw:wide?shift+.158:0,tilt:tilt+(wide?.014:-.09)})
}
function psPanel(){
 const {wide,w,h,scale,x,y}=psLayout(),p=state.ps,a=p.parts
 g.save();g.translate(x,y);g.scale(scale,scale)
 plate(0,0,w,h,19)
 glyph('game',29,29,24,'#cdacff')
 text('PS Lounge',50,30,22)
 button('back','×',w-51,10,38,38,coal,milk)
 text('Kas  '+rp(state.cash),17,wide?69:59,15,aqua)
 text(a.length+' / 5 terpasang',w-17,wide?69:59,15,muted,'right')
 if(wide)text('Bola Gang    ·    2 pemain    ·    Rp12.000 / laga',17,101,14,milk,'left',w-34)
 for(let i=0;i<5;i++){
  const y=(wide?124:78)+i*(wide?51:40),on=a.includes(i),cost=kit[i][1],ht=wide?43:35
  dot(22,y+ht/2,4,on?aqua:'#7f8ca6')
  text(['Konsol','TV layar lebar','Stik putih','Stik ungu','Bola Gang'][i],36,y+ht/2,15,milk)
  button('kit'+i,on?'Terpasang':'Beli  '+rp(cost),w-181,y,165,ht,gold,deep,!on&&state.cash>=cost)
 }
 const st=p.broken?'Stik '+p.broken+' rusak  ·  Servis '+(p.step+1)+'/3':a.length<5?'Pratinjau  ·  Lengkapi 5 barang untuk buka.':p.left?'Laga dijeda  ·  '+Math.ceil(p.left)+' detik tersisa':'Siap disewa  ·  '+p.games+' laga selesai'
 text(st,17,h-(wide?112:94),15,p.broken?peach:aqua,'left',w-32)
 const b=(w-40)/2,by=h-(wide?90:76),ht=wide?41:34
 button('psView',closePS?'Lihat ruangan':'Lihat stik',16,by,b,ht,'#bfa3ff',deep)
 if(p.broken)button('fixpad'+p.step,['Buka casing','Bersihkan','Pasang & tes'][p.step],24+b,by,b,ht,gold)
 else button('back',p.left?'Lanjut laga':'Kembali main',24+b,by,b,ht,coal,milk)
 button('shop','Kelola usaha',16,h-(wide?43:38),w-32,wide?33:29,coal,muted)
 g.restore()
 for(const b of buttons){b.x=b.x*scale+x;b.y=b.y*scale+y;b.w*=scale;b.h*=scale}
}
