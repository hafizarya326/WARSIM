let watching=false,loungeTime=0,closePS=false,psOrigin=null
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
 art.rounds=Array.from({length:6},(_,i)=>matchScreen(6+i*.75,true,true))
 art.grille=tex(512,32,c=>{
  fill(c,0,0,512,32,'#424053')
  for(let x=0;x<512;x+=4)for(let y=1;y<32;y+=4)disc(c,x,y,1.5,'#060d1d')
 })
 art.psCases=['ORBIT','LINTAS','KOTA','SURYA'].map((name,i)=>tex(160,208,(c,w,h)=>{
  fill(c,0,0,w,h,tint(c,0,0,w,h,[['#8954e5', '#1e1439'],['#258ace','#192542'],['#f6a674','#5a225f'],['#3ccdb9','#103a60']][i]))
  disc(c,80,90,52,i%2?'#ffd485':'#edcaff')
  for(let j=0;j<12;j++)fill(c,j*15,120-40*sin(j*6.7+i),13,140,'#232041')
  stamp(c,name,80,177,31,'#fff','center',140,'italic 900')
 }))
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
function sportsFrame(live,now,games=0,far=false){
 const mini=far||(!studio||lowSpec)&&mode!=='ps'
 const tick=Math.floor(now*(mini?8:16)),k=tick+'|'+live+'|'+games+'|'+mode+'|'+mini
 if(k!==lastMatch){
  lastMatch=k;broadcast=matchScreen(now,live,mini,games);broadcast.key=matchKey;broadcast.emits=true
 }
 return broadcast
}
let loungeView=0,timerCache
function rentalDisplay(s){
 const p=s.ps,key=period(s).clock+'-'+Math.ceil(p.left)+'-'+p.broken+'-'+p.games
 if(timerCache?.id===key)return timerCache
 const img=tex(448,115,c=>{
  fill(c,0,0,448,115,'#101425')
  stamp(c,'WIB',16,27,20,'#a3bbdb');stamp(c,period(s).clock,17,78,50,'#e3eeff')
  fill(c,186,19,2,79,'#40617c')
  stamp(c,p.broken?'DIJEDA':p.left?'SISA SEWA':'PER LAGA',226,28,20,'#a3bbdb')
  stamp(c,p.left?'00:'+String(Math.ceil(p.left)).padStart(2,'0'):'Rp12.000',224,78,45,p.broken?'#ff847f':'#85ffdb')
 })
 img.id=key;img.key=rentalDisplay;img.emits=true
 return timerCache=img
}
function controller(x,y,z,n,scale=1,press=0,step=0){
 const col=n?'#9d92fa':'#eeedf9',light=n?'#ff78db':'#63f5ff',K=scale
 const o=(u,v,d,w,h,l,color,b=0)=>oval(x+u*K,y+v*K,z+d*K,w*K,h*K,l*K,color,0,b)
 const r=(u,v,d,w,h,l,color,rad)=>roundBox(x+u*K,y+v*K,z+d*K,w*K,h*K,l*K,color,rad*K)
 const cyl=(u,v,d,w,h,color)=>tube(x+u*K,y+v*K,z+d*K,w*K,h*K,w*K,color)
 const lift=step?.092:0
 r(0,.007,0,.327,.08,.165,inked,.037)
 if(step){
  r(0,.052,0,.298,.011,.134,'#298370',.004)
  for(let i=-3;i<=3;i++)r(i*.04,.061,0,.025,.013,.029,step===1?'#905f29':'#ffc675',.003)
 }
 for(const s of [-1,1]){
  o(s*.155,-.011,-.052,.133,.107,.302,col,.25)
  o(s*.138,.023+lift,.017,.154,.076,.164,col)
  r(s*.137,.014,.104,.086,.038,.036,graphite,.011)
  r(s*.137,-.026-press*s*.007,.104,.067,.045,.043,inked,.014)
  cyl(s*.064,.047+lift,-.048,.079,.016,inked)
  cyl(s*.064,.062+lift,-.048,.033,.026,steel)
  cyl(s*.064+press*.008,.078+lift,-.048,.058,.016,inked)
  cyl(s*.064+press*.008,.087+lift,-.048,.043,.004,'#45435a')
 }
 r(0,.042+lift,.027,.16,.031,.093,col,.013)
 r(0,.059+lift,.027,.101,.004,.044,'#383952',.002)
 neon(x,y+(.054+lift)*K,z-.024*K,.15*K,.006*K,.01*K,light)
 r(-.141,.063+lift,.017,.078,.016,.024,inked,.005)
 r(-.141,.063+lift,.017,.024,.015,.078,inked,.005)
 for(let j=0;j<4;j++){
  const a=.14+.036*cos(j*PI/2),d=.016+.036*sin(j*PI/2)
  cyl(a,.062+lift,d,.031,.009,inked)
  cyl(a,.071+lift-(j===0?Math.max(0,press)*.007:0),d,.022,.01,['#ff4b87','#39dbb3','#e8adff','#57adfc'][j])
 }
}
function loungeWorld(s){
 const p=s.ps,a=p.parts,preview=mode==='ps',live=p.left>0
 const x=4.565,t=live?37-p.left:5+loungeTime%32,owned=k=>preview||a.includes(k)
 if(!visible(x,1.7,10.94,2.65)&&(!live||p.age>4.5))return
 const near=preview||Math.hypot(camera.x-x,camera.z-10.86)<(lowSpec?3.35:5.8)
 sign(x,1.944,11.77,2.802,3.833,art.psWall)
 ground(x,10.445,2.77,2.57,art.psRug,.012)
 sign(x,2.696,11.62,2.04,.294,art.ps)
 for(const side of [-1,1]){
  const u=x+side*1.323
  neon(u,1.82,11.63,.016,2.65,.033,side===1?'#ff8976':'#63e9ff')
  glow(u,1.85,11.601,.38,3.32,side===1?'#ed7742':'#588dff',.49)
 }
 // 65-inch active image, 16:9. A separate rail keeps the soundbar below the bezel.
 if(owned(1)){
  const width=65*.0254*16/Math.hypot(16,9)
  roundBox(x,1.838,11.547,width+.025,width*9/16+.029,.049,'#090d18',.014)
  if(visible(x,1.84,11.519,.84)){
   const TV=p.broken?art.psService:live||preview?sportsFrame(live,t,p.games,!near):art.cover
   sign(x,1.84,11.519,width,width*9/16,TV)
  }
  neon(x,1.423,11.518,.037,.005,.006,acid)
  for(const k of [-1,1]){
   glow(x+k*.43,1.86,11.609,1.59,1.87,k>0?'#ae57ff':'#46a7ff',.83)
   neon(x+k*.637,1.837,11.601,.008,.79,.01,'#b564ff')
  }
  glow(x,1.826,11.509,2.29,1.39,'#65d2ff',.052)
 }else sign(x,1.85,11.692,1.437,.809,art.cover)
 roundBox(x,1.292,11.504,1.134,.105,.126,inked,.038,0,0,.38,finish.alloy)
 sign(x,1.292,11.438,1.058,.073,art.grille)
 neon(x,1.27,11.435,.042,.005,.005,aqua)
 roundBox(x,1.044,11.6,.66,.196,.065,inked,.021)
 sign(x,1.044,11.563,.611,.157,rentalDisplay(s))
 roundBox(x,.562,11.505,2.613,.192,.52,'#774a37',.039,0,0,.4,finish.wood)
 ground(x,11.505,2.565,.48,art.deck,.661)
 for(const side of [-1,1])box(x+side*1.137,.268,11.505,.096,.453,.424,graphite)
 neon(x,.483,11.236,2.486,.012,.015,'#b869ff')
 glow(x,.5,11.21,3.45,.32,'#ac43fc',.6)
 // Sealed subwoofer, textile surround and aluminium dust cap.
 roundBox(x+.729,.245,11.49,.352,.414,.374,graphite,.026)
 for(const [i,d] of [.272,.233,.209,.096].entries())tube(x+.729,.257,11.3-.011*i,d,.019,d,[inked,steel,inked,graphite][i],0,PI/2)
 if(owned(0)){
  const u=x+.869
  roundBox(u,.911,11.472,.219,.482,.33,inked,.036,0,0,.5,finish.alloy)
  for(const side of [-1,1])roundBox(u+side*.105,.924,11.482,.047,.491,.363,'#bcbdcf',.019,.14*side)
  for(let j=0;j<(near?13:4);j++)box(u,1.107-.011*j,11.301,.158,.006,.018,'#565772')
  roundBox(u,.893,11.296,.138,.076,.026,'#313446',.012)
  neon(u,.904,11.282,.083,.009,.005,'#4bedff')
  box(u,.765,11.299,.126,.014,.016,steel)
  glow(u,.89,11.26,.3,.23,'#5ba4ff',.37)
 }
 // Retail sleeves on walnut shelves. Only the purchased title is playable.
 for(const k of [-1,1]){
  const u=x+k*1.015
  for(let j=0;j<3;j++){
   const y=1.321+.345*j
   roundBox(u,y,11.565,.428,.043,.295,'#996146',.015,0,0,.42,finish.wood)
   neon(u,y-.018,11.423,.364,.004,.014,'#ffc28a')
   if(near||j===1){
    sign(u-.085,y+.16,11.449,.202,.273,art.psCases[(j+(k+1))%4])
    for(let m=0;m<4;m++)box(u+.049+m*.039,y+.156,11.54,.036,.268,.183,['#e6a664','#25b7b9','#5265b2','#8e5ac7'][m])
   }
  }
 }
 if(owned(4)){
  roundBox(x-.808,.859,11.369,.275,.39,.049,'#5756f8',.008)
  sign(x-.808,.856,11.342,.259,.325,art.cover)
 }
 for(let i=0;i<2;i++){
  const [u,v]=padSeats[i]
  const seated=live&&guestPose(u,v,p.age,true)[4]>.76
  if(owned(2+i)&&(preview?closePS||live&&!seated:!seated))
   controller(x-.264+.528*i,.754,11.44,i,1.04,0,p.broken===i+1?p.step:0)
  if(preview&&closePS)continue
  if(live)visitor(p.id+31*i,u,v,p.age,true)
  else if(preview){
   const game=matchState(t,p.games)
   person(u,v+.062,[7,10][i],PI,0,1,-1,0,true,false,{state:'demo',padSide:i,press:sin(t*18+2*i),
    joy:game.goal===i?game.excitement:0,sad:game.goal!==i?game.excitement:0})
  }
 }
 studio?.contact(x,.019,10.16,3.62,1.88,.93)
 studio?.contact(x,.019,11.28,3.29,1.21,.76)
 // One shared sofa with seams, head cushions and two deep seats.
 roundBox(x,.234,10.084,2.382,.284,.78,'#181529',.12)
 roundBox(x,.635,9.825,2.364,.921,.226,'#402e62',.107,0,0,.45,finish.cloth)
 for(const n of [-1,1]){
  roundBox(x+n*.478,.411,10.131,.947,.226,.688,'#654a88',.108,0,0,.45,finish.cloth)
  roundBox(x+n*.478,.801,9.993,.932,.752,.273,'#77559a',.129,0,-.176,.45,finish.cloth)
  roundBox(x+n*1.069,.553,10.083,.265,.526,.79,'#48346b',.126,0,0,.45,finish.cloth)
  roundBox(x+n*1.069,.833,10.084,.257,.075,.695,steel,.033)
  tube(x+n*1.07,.874,10.327,.165,.014,.165,'#121327')
  roundBox(x+n*.49,.762,9.705,.91,.531,.035,'#59416e',.016,0,0,.45,finish.cloth)
 }
 // Partition sits outside the side approach and stops before the front aisle.
 roundBox(x-1.271,.594,10.037,.093,1.086,.823,graphite,.022,0,0,.4,finish.cloth)
 for(let j=0;j<7;j++){
  const z=9.662+j*.121
  roundBox(x-1.269,1.419,z,.068,1.68-j*.107,.04,'#915e43',.008,0,0,.33,finish.wood)
 }
 neon(x-1.314,.882,10.033,.008,.014,.825,'#bc89fc')
 // Compact cantilever side table with a drink and a brass foot.
 const tx=x+1.081
 tube(tx,.932,10.29,.358,.046,.35,'#935944')
 tube(tx,.589,10.29,.044,.672,.044,copper)
 cup(tx,.954,10.29)
 if(near&&studio)for(const n of [-1,1]){
  for(const side of [-1,1]){
   const u=x+n*.48+side*.405
   lead([[u,.524,10.125],[u,.543,10.159],[u,1.056,10.067],[u-side*.037,1.116,10.057]],.008,'#c6abd0')
   for(let i=0;i<13;i++)box(u+.018*side,.574+i*.037,10.165-i*.0067,.007,.015,.009,'#d6b5c7')
  }
  roundBox(x+n*.471,1.175,9.951,.636,.253,.235,'#563866',.108,0,-.17,.33,finish.cloth)
  roundBox(x+n*.48,.706,10.147,.633,.203,.146,'#684679',.072,0,0,.33,finish.cloth)
 }
 if(studio)for(const n of [-1,1])for(const side of [-1,1])
  roundBox(x+n*.496,.762+side*.258,9.683,.878,.012,.013,'#a489b7',.005,0,0,.3,finish.cloth)
 neon(x,.355,9.692,2.08,.018,.022,'#a359fc')
 sign(x,.826,9.671,.225,.085,art.padMark)
}
function psLayout(){
 const wide=W>=H*1.16&&W>550
 const w=wide?360:394,h=wide?503:381
 const scale=Math.min(1,(W-18)/w,(H-20)/h,wide?W*.389/w:H*.554/h)
 return {wide,w,h,scale,x:wide?W-w*scale-14:(W-w*scale)/2,y:wide?(H-h*scale)/2:H-h*scale-10}
}
function psCamera(){
 const {wide,x,y}=psLayout()
 const width=watching?W:wide?x:W,height=(watching?H-52:wide?H:y)-52
 const span=closePS?1.14:loungeView===1?1.67:loungeView===2?1.97:3.46
 const depth=closePS?.931:loungeView===1?1.29:loungeView===2?1.11:2.77
 frameLens(width/2,52+height/2,depth*Math.min(width/span,height/(span*(loungeView===1?.6:.81))))
 if(closePS)Object.assign(camera,{x:4.565,y:1.358,z:10.725,yaw:0,tilt:.696})
 else if(loungeView===1)Object.assign(camera,{x:4.565,y:1.84,z:10.23,yaw:0,tilt:0})
 else if(loungeView===2)Object.assign(camera,{x:4.565,y:1.424,z:11.469,yaw:PI,tilt:.214})
 else Object.assign(camera,{x:4.565,y:1.912,z:8.769,yaw:0,tilt:.122})
}
function psCameras(width){
 const btnW=Math.min(116,(Math.min(width,370)-30)/3)
 for(let i=0;i<3;i++)button('psCam'+i,['Ruangan','Layar TV','Pemain'][i],10+(btnW+5)*i,10,btnW,37,
  !closePS&&loungeView===i?aqua:'#191a32ed',!closePS&&loungeView===i?deep:milk)
}
function psPanel(){
 const {wide,w,h,scale,x,y}=psLayout(),p=state.ps,a=p.parts
 if(watching){
  psCameras(W)
  plate(10,H-50,145,40);text('Sisa  '+Math.ceil(p.left)+' detik',82,H-30,15,aqua,'center')
  button('psWatch','Jeda laga',W-151,H-50,141,40,gold)
  return
 }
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
  text(['Konsol','TV 65 inci','Stik putih','Stik ungu','Bola Gang'][i],36,y+ht/2,15,milk)
  button('kit'+i,on?'Terpasang':'Beli  '+rp(cost),w-181,y,165,ht,gold,deep,!on&&state.cash>=cost)
 }
 const st=p.broken?'Stik '+p.broken+' rusak  ·  Servis '+(p.step+1)+'/3':a.length<5?'Pratinjau  ·  Lengkapi 5 barang untuk buka.':p.left?'Laga dijeda  ·  '+Math.ceil(p.left)+' detik tersisa':'Siap disewa  ·  '+p.games+' laga selesai'
 text(st,17,h-(wide?112:94),15,p.broken?peach:aqua,'left',w-32)
 const b=(w-40)/2,by=h-(wide?90:76),ht=wide?41:34
 button('psView',closePS?'Lihat ruangan':'Lihat stik',16,by,b,ht,'#bfa3ff',deep)
 if(p.broken)button('fixpad'+p.step,['Buka casing','Bersihkan','Pasang & tes'][p.step],24+b,by,b,ht,gold)
 else button('back',p.left?'Lanjut laga':'Kembali main',24+b,by,b,ht,coal,milk)
 if(p.left&&!p.broken)button('psWatch','Tonton  ·  Waktu usaha berjalan',16,h-(wide?43:38),w-32,wide?33:29,aqua)
 else button('shop','Kelola usaha',16,h-(wide?43:38),w-32,wide?33:29,coal,muted)
 g.restore()
 for(const b of buttons){b.x=b.x*scale+x;b.y=b.y*scale+y;b.w*=scale;b.h*=scale}
 psCameras(wide?x:W)
}
