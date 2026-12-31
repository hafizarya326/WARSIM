// All dimensions in metres. Use a continuous run of short cylinders for bent cables.
const copper='#bd8653',walnutBrown='#724432',warmWhite='#ffe0a5'
function lead(points,width=.012,col=inked){
 if(!studio)return
 for(let i=1;i<points.length;i++){
  const [x,y,z]=points[i-1],[X,Y,Z]=points[i]
  tube((x+X)/2,(y+Y)/2,(z+Z)/2,width,Math.hypot(X-x,Y-y,Z-z)+width*.25,width,col,
   Math.atan2(x-X,Z-z),Math.atan2(Math.hypot(X-x,Z-z),Y-y))
 }
}
function ceilingBay(n,col){
 // Recessed service spine, suspended walnut ribs and warm task lighting.
 if(n<0)box(0,4.092,4.45,1.85,.125,12.8,graphite)
 box(n*1.014,3.925,4.45,.174,.319,12.78,'#282c3c')
 neon(n*.918,3.904,4.45,.017,.038,12.73,warmWhite)
 glow(n*.87,3.88,5,.53,19,amber,.29,0,PI/2)
 box(n*4.76,3.922,5,2.32,.31,13.9,'#242735')
 box(n*4.74,3.747,5,2.49,.08,13.9,graphite)
 neon(n*3.585,3.821,5,.023,.043,13.74,col)
 glow(n*3.522,3.812,5,.46,19,col,.28,0,PI/2)
 for(let j=0;j<6;j++){
  const z=1+j*1.906
  box(n*2.36,4.045,z,2.49,.135,.194,'#262737')
  neon(n*2.36,3.967,z,2.29,.019,.055,'#ffedd9')
  glow(n*2.36,3.946,z,3.34,.493,'#ffd6ac',.22,0,PI/2)
  if(n<0){
   tube(0,4.002,z,.32,.072,.32,inked)
   tube(0,3.961,z,.19,.021,.19,warmWhite,0,0,2)
   glow(0,3.932,z,.78,.78,amber,.27,0,PI/2)
  }
  if(j%2===1){
   box(n*4.642,3.69,z,.43,.032,1.12,inked)
   for(let i=-3;i<=3;i++)box(n*(4.642+i*.054),3.666,z,.016,.021,1.079,steel)
  }
 }
 for(let i=0;i<8;i++)box(n*(3.71+i*.275),3.668,5,.083,.128,13.8,walnutBrown)
 for(const z of [4.12,9.91]){
  const x=n*5.62
  roundBox(x,3.335,z,.421,.487,1.71,'#b7b6b6',.082)
  box(x-n*.21,3.235,z,.048,.124,1.539,inked)
  for(const y of [3.21,3.26])box(x-n*.248,y,z,.067,.016,1.505,'#838593')
  neon(x-n*.216,3.419,z+.654,.012,.03,.067,acid)
 }
}
function featureWall(){
 roundBox(0,2.047,-1.953,12,4.098,.138,'#48475a',.014,0,0,.41,finish.concrete)
 for(const n of [-1,1]){
  sign(n*4.462,2.05,-1.857,2.874,4.097,art.slats,PI)
  sign(n*1.505,2.036,-1.854,2.981,4.04,art.acoustic,PI)
  for(const x of [2.531,2.672,2.813,2.954]){
   box(x*n,2.049,-1.799,.076,4.098,.101,walnutBrown)
  }
  neon(n*2.453,2.11,-1.787,.024,3.39,.022,amber)
  glow(n*2.462,2.109,-1.759,.5,4.35,amber,.41)
 }
 roundBox(0,2.316,-1.741,4.453,.894,.169,graphite,.08)
 sign(0,2.316,-1.648,4.28,.772,art.logo,PI)
 glow(.22,2.306,-1.638,5.42,1.54,'#7563ff',.17)
 sign(0,1.565,-1.835,2.702,.245,art.inet,PI)
}
function waitingArea(){
 if(!visible(4.71,1.65,-.343,2.91))return
 plant(3.43,-.962,.773)
 for(let i=0;i<2;i++){
  const x=4.98-i*1.179
  roundBox(x,2.282,-1.758,1.087,1.64,.079,inked,.025)
  sign(x,2.282,-1.708,1.001,1.536,art.posters[i],PI)
  box(x,3.166,-1.654,.985,.074,.198,graphite)
  neon(x,3.123,-1.607,.886,.016,.092,warmWhite)
  glow(x,3.072,-1.623,1.42,.626,amber,.27)
 }
 sign(4.39,1.237,-1.779,1.685,.206,art.lounge,PI)
 // Slouched fabric seats, broad under the hips with raised backs.
 for(const [x,z,a,col,trim] of [[4.34,-.93,2.87,'#8b4b37','#b96536'],[5.16,.53,-1.47,'#393354','#554778']]){
  studio?.contact(x,.016,z,1.83,1.78,.94)
  oval(x,.236,z,1.079,.456,1.032,col,a)
  oval(x,.383,z,.862,.211,.855,trim,a)
  oval(x-.266*sin(a),.521,z+.266*cos(a),.937,.732,.541,col,a,.31)
  for(const n of [-1,1])oval(x+n*.383*cos(a),.384,z+n*.383*sin(a),.296,.345,.773,col,a,.212)
  roundBox(x-.36*sin(a),.854,z+.36*cos(a),.161,.064,.06,copper,.02,a)
 }
 studio?.contact(4.07,.014,.37,1.03,1.06,.81)
 tube(4.07,.055,.37,.475,.08,.475,inked)
 tube(4.07,.267,.37,.107,.454,.107,steel)
 tube(4.07,.471,.37,.671,.066,.671,walnutBrown)
 cup(4.16,.504,.33)
 roundBox(3.951,.52,.408,.094,.025,.173,graphite,.009,-.24)
 box(3.951,.534,.408,.084,.006,.154,'#465784',-.24)
}
function coldBar(){
 if(!visible(-4.43,1.534,-1.109,2.93))return
 const x=-5.195,z=-1.383
 studio?.contact(-4.421,.011,z,4,1.92,.95)
 roundBox(-4.427,2.93,-1.602,2.663,1.179,.129,inked,.047)
 sign(-4.427,2.93,-1.529,2.55,1.089,art.price,PI)
 // Cold case. Four rows of individual bottles, a glazed door and an illuminated lintel.
 roundBox(x,1.118,z,.954,2.236,.874,graphite,.051,0,0,.45,finish.alloy)
 box(x,1.142,-.945,.846,1.757,.026,'#152d42')
 sign(x,2.118,-.939,.819,.113,art.chill,PI)
 const close=Math.hypot(camera.x-x,camera.z-z)<(lowSpec?4.2:7)
 for(let j=0;j<4;j++){
  const y=.341+j*.4
  box(x,y,-.858,.799,.048,.169,steel)
  neon(x,y+.028,-.826,.754,.009,.013,'#97e7ff')
  for(let i=0;i<5;i++){
   const u=x+(i-2)*.142,c=['#b96337','#409499','#8a468c','#729b56'][(j+(i>2?1:0))%4]
   if(close&&studio){
    tube(u,y+.142,-.859,.1,.225,.1,c)
    tube(u,y+.14,-.859,.105,.108,.105,i===2?amber:CREAM)
    sign(u,y+.14,-.803,.067,.066,art.cup,PI)
    oval(u,y+.245,-.859,.095,.077,.095,c)
    tube(u,y+.289,-.859,.049,.059,.049,'#b6d2df')
    tube(u,y+.323,-.859,.06,.031,.06,c)
   }else box(u,y+.163,-.85,.09,.262,.09,c)
  }
 }
 for(const side of [-1,1]){
  box(x+side*.426,1.123,-.834,.061,1.787,.233,inked)
  neon(x+side*.391,1.128,-.76,.011,1.714,.015,'#b5f7ff')
  box(x,1.123+.879*side,-.83,.89,.049,.221,graphite)
 }
 if(studio)sign(x,1.123,-.749,.832,1.711,art.glazing,PI)
 roundBox(x+.382,1.17,-.696,.036,.618,.051,copper,.017)
 for(let k=0;k<3;k++)box(x,.074+.047*k,-.935,.756,.016,.027,inked)
 // Espresso and snack shelves share a walnut bench.
 roundBox(-3.869,.451,z,1.642,.9,.789,graphite,.029)
 roundBox(-3.869,.94,z,1.702,.086,.837,walnutBrown,.024,0,0,.48,finish.wood)
 for(const u of [-4.257,-3.473]){
  sign(u,.46,-.978,.745,.794,art.slats,PI)
  box(u,.732,-.947,.29,.032,.049,copper)
 }
 const rack=-3.413
 for(let j=0;j<3;j++){
  const y=1.005+j*.358
  box(rack,y,-1.368,.729,.041,.74,walnutBrown)
  neon(rack,y,-.99,.693,.009,.016,warmWhite)
  for(let i=0;i<3;i++){
   const u=rack+(i-1)*.216,k=(j+(i===0?1:0))%3
   roundBox(u,y+.156,-1.122,.194,.267,.139,[RED,'#613c34','#23645d'][k],.026)
   sign(u,y+.156,-1.045,.187,.257,art.packs[k],PI)
  }
 }
 for(const n of [-1,1])box(rack+n*.367,1.526,-1.342,.032,1.105,.71,steel)
 roundBox(rack,2.096,-1.342,.793,.073,.741,walnutBrown,.021)
 neon(rack,2.055,-1.139,.689,.014,.069,warmWhite)
 const u=-4.337
 roundBox(u,1.305,-1.563,.557,.644,.338,'#676577',.041,0,0,.55,finish.alloy)
 roundBox(u,1.55,-1.287,.541,.171,.311,inked,.037)
 roundBox(u,1.022,-1.29,.555,.075,.396,steel,.027)
 for(let j=0;j<3;j++)tube(u-.145+.145*j,1.565,-1.119,.058,.027,.058,j===1?acid:steel,0,PI/2)
 tube(u,1.435,-1.252,.157,.112,.157,copper)
 tube(u,1.14,-1.252,.144,.158,.144,CREAM)
 tube(u,1.22,-1.252,.119,.005,.119,'#54241b')
 lead([[u,1.424,-1.25],[u+.207,1.405,-1.014]],.034,inked)
 tube(u,1.354,-1.252,.035,.068,.035,steel)
 tube(u,1.222,-1.252,.09,.004,.09,'#cea069')
 for(let i=0;i<5;i++)box(u+.098*i-.196,1.061,-1.127,.016,.007,.044,inked)
 for(let k=0;k<4;k++)tube(-3.941,1.079+k*.05,-1.137,.157,.177,.157,k%2?'#e3c3a8':CREAM)
 for(const n of [-1,1])tube(u+n*.129,1.708,-1.439,.169,.163,.169,CREAM)
 lead([[u,1.211,-1.659],[-4.679,1.084,-1.585],[-4.694,1.196,-1.826]])
}
function counter(){
 // A straight grain centre board between two semicircular returns.
 const x=-.21,z=.35
 for(const [y,h,w,d,col] of [[.078,.156,3.596,.773,inked],[.52,.829,3.66,.867,graphite],[.925,.031,3.659,.927,copper],[.996,.126,3.68,1.01,walnutBrown]]){
  roundBox(x,y,z,w,h,d,col,.012,0,0,.47,y>.95?finish.wood:0)
  for(const n of [-1,1])tube(x+n*w/2,y,z,d,h,d,col)
 }
 if(studio)ground(x,z,4.684,1.005,art.counterWood,1.061)
 else ground(x,z,3.661,1.003,art.wood,1.061)
 sign(x,.519,.787,3.616,.772,art.slats,PI)
 for(const n of [-1,1]){
  for(let i=-5;i<=5;i++){
   const a=i*.285
   box(x+n*(1.833+.431*cos(a)),.514,z+.432*sin(a),.029,.759,.054,walnutBrown,a*n)
  }
  neon(x,.902,z+n*.444,3.621,.014,.011,warmWhite)
  glow(x,.882,z+n*.453,5.03,.433,amber,.42)
  neon(x,.132,z+n*.439,3.592,.012,.008,amber)
 }
 roundBox(x,.516,.812,1.98,.431,.062,inked,.028)
 sign(x,.516,.85,1.881,.343,art.logo,PI)
 studio?.contact(x,.013,z,6.6,2.6,.85)
 studio?.contact(-1.02,1.064,.229,.37,.39,.84)
 studio?.contact(-.04,1.064,.337,1.95,.95,.85)
 studio?.contact(1.16,1.065,.43,1.27,.72,.83)
 // POS, wired peripherals and a concealed grommet.
 roundBox(1.12,1.085,.43,.575,.048,.322,inked,.015)
 box(1.12,1.315,.532,.1,.481,.074,steel)
 roundBox(1.12,1.491,.479,.961,.57,.075,'#101325',.033,0,0,.45,finish.plastic)
 neon(1.12,1.221,.437,.043,.005,.007,acid)
 sign(1.12,1.492,.521,.246,.082,art.chair,PI)
 tube(1.39,1.068,.642,.111,.014,.111,inked)
 lead([[1.19,1.411,.518],[1.193,1.192,.554],[1.245,1.102,.593],[1.39,1.072,.642]],.023)
 ground(.996,.071,.886,.363,art.deskMat,1.066)
 keyboard(.866,1.068,.077,.508)
 mouse(1.25,1.069,.072,acid)
 lead([[.937,1.08,.17],[.959,1.073,.272],[1.391,1.073,.331],[1.446,1.073,.514],[1.39,1.072,.642]])
 // Cash drawer, separator walls, spring clips and a keyed lock.
 roundBox(-.04,1.105,.251,1.063,.083,.513,'#111422',.023,0,0,.45,finish.alloy)
 for(let i=0;i<6;i++){
  const u=-.4575+i*.167
  box(u,1.157,.255,.152,.029,.412,notes[i])
  ground(u,.255,.153,.411,art.slot[i],1.173)
  box(u,1.164,.476,.156,.05,.032,inked)
  box(u+.083,1.152,.256,.008,.043,.439,steel)
  roundBox(u,1.184,.416,.042,.019,.123,'#686476',.008,0,0,.6,finish.alloy)
  tube(u,1.198,.465,.024,.009,.024,copper)
 }
 tube(-.04,1.107,-.012,.045,.014,.045,copper,0,PI/2)
 box(-.04,1.107,-.021,.005,.023,.005,graphite)
 for(const n of [-1,1])neon(-.04+n*.276,1.103,-.01,.395,.006,.009,acid)
 // Thermal printer and the cashier-facing tariff display.
 roundBox(-.757,1.171,.222,.294,.215,.316,graphite,.039,0,0,.45,finish.plastic)
 roundBox(-.757,1.279,.226,.271,.034,.28,steel,.011)
 box(-.757,1.298,.179,.203,.01,.033,inked)
 box(-.757,1.17,.062,.252,.022,.013,inked)
 neon(-.68,1.214,.063,.052,.009,.007,acid)
 if(studio)studio.surface(-.757,1.386,.199,.14,.184,art.receipt,0,.23)
 else sign(-.757,1.383,.179,.14,.177,art.receipt)
 lead([[-.757,1.124,.365],[-.82,1.084,.483],[-.933,1.071,.516],[-.996,1.07,.685]])
 roundBox(-1.41,1.103,.479,.323,.063,.271,inked,.022)
 box(-1.41,1.283,.528,.056,.373,.06,steel)
 roundBox(-1.41,1.461,.461,.542,.594,.06,graphite,.024)
 sign(-1.41,1.46,.425,.51,.562,art.newMenu)
 sign(-1.41,1.46,.497,.51,.562,art.newMenu,PI)
 cup(-1.02,1.063,.229,.76)
}
function keyboard(x,y,z,w,tier=1,detail=false){
 roundBox(x,y+.021,z,w,.041,.168,inked,.012,0,0,.45,finish.plastic)
 ground(x,z,w-.012,.156,tier?art.keys:art.officeKeys,y+.043)
 if(tier)neon(x,y+.012,z-.085,w-.037,.004,.004,tier>1?'#aafaff':'#7e98ff')
 if(detail&&studio)ground(x,z,w-.016,.15,art.keyLegends,y+(tier?.051:.044))
 if(detail&&tier&&studio){
  for(let row=0;row<5;row++)for(let i=0;i<15;i++){
   if(!row&&i>4&&i<10)continue
   const space=!row&&i===4
   const u=x+(i-7+(space?2.5:0))*(w-.016)/15
   box(u,y+.046,z+(row-2)*.03,(w-.016)/15*(space?5.91:.87),.009,.025,
    tier===2&&(i===0||i===14)?'#9f8bd6':row===4?'#464659':'#182032')
  }
  if(tier===2){
   tube(x+w/2-.018,y+.056,z+.066,.031,.023,.031,copper)
   roundBox(x,y+.012,z-.136,w,.035,.089,graphite,.014,0,0,.4,finish.leather)
  }
 }
}
function mouse(x,y,z,col){
 oval(x,y+.029,z,.086,.058,.129,steel)
 box(x,y+.055,z+.024,.011,.009,.034,inked)
 neon(x,y+.052,z-.029,.017,.004,.012,col)
}
function headset(x,z,col,detail,worn){
 tube(x,.813,z,.219,.032,.182,graphite)
 box(x,.962,z+.037,.026,.285,.027,steel)
 box(x,1.101,z,.087,.027,.101,graphite)
 if(worn)return
 for(const n of [-1,1]){
  const u=x+n*.102
  lead([[u,1.001,z],[u,1.062,z],[x+n*.066,1.105,z],[x,1.118,z]],.027,graphite)
  oval(u,1.002,z,.077,.145,.119,inked)
  if(detail){
   tube(u+n*.037,1.002,z,.089,.012,.089,col,PI/2,PI/2)
   tube(u+n*.046,1.002,z,.077,.018,.077,steel,PI/2,PI/2)
   oval(u-n*.024,1.002,z,.052,.131,.112,'#39374d')
  }
 }
 if(detail)lead([[x-.109,.959,z],[x-.086,.906,z-.088],[x-.054,.91,z-.11]],.009,steel)
}
function screenImage(pc){
 if(pc.off)return art.off
 if(pc.fault)return art.fix
 if(pc.id>=0&&!pc.left)return art.clean
 if(equipment(pc).missing)return art.off
 if(pc.power>0)return art.startup[clamp(Math.floor((4.2-pc.power)*12/4.2),0,11)]
 if(!pc.left)return art.arcade
 return art.activities[pc.id%4]||art.rounds[Math.floor(time*3)%art.rounds.length]
}
function rigDesk(x,z,pc,i,color,distant){
 const tier=equipment(pc).tier,width=[.786,.916,1.143][tier],height=[.488,.536,.488][tier]
 color=tier===0?'#bfb5a7':tier===2?'#ad91ff':color
 const u=x-(tier===2?.182:.105),detail=!distant&&Math.hypot(camera.x-x,camera.z-z)<(lowSpec?3.6:6.2)
 // Under-desk cable tray, grommet and monitor arm clamped to the rear edge.
 box(x,.634,z+.448,1.733,.101,.131,graphite)
 box(x,.573,z+.406,1.736,.019,.191,steel)
 tube(x+.386,.797,z+.356,.111,.014,.111,inked)
 if(tier===0){
  roundBox(u,1.008,z+.248,.072,.393,.063,graphite,.012)
 }else{
 roundBox(x+.263,.781,z+.477,.117,.147,.137,inked,.019)
 tube(x+.263,1.033,z+.465,.06,.422,.06,steel)
 if(studio)lead([[x+.263,1.147,z+.465],[u+.102,1.147,z+.393],[u,1.219,z+.234]],.066,graphite)
 else box(u+.185,1.163,z+.358,.43,.072,.231,graphite)
 }
 roundBox(u,1.22,z+.245,.172,.185,.061,steel,.022)
 roundBox(u,1.224,z+.175,width,height,.052,tier?graphite:'#53565a',.014,0,0,.45,finish.plastic)
 sign(u,1.228,z+.143,width-(tier?.022:.067),height-(tier?.035:.059),screenImage(pc))
 if(tier){
  neon(u,1.232-height/2,z+.144,.073,.005,.009,color)
  neon(u,1.395,z+.206,width*.807,.016,.01,color)
  glow(u,1.371,z+.231,1.44,.69,color,.33)
  glow(u,1.233,z+.134,1.36,.827,color,.057)
 }else roundBox(u,.812,z+.187,.373,.038,.24,steel,.012)
 if(tier===2){
  roundBox(u,1.487,z+.169,.147,.046,.046,inked,.012)
  tube(u,1.487,z+.138,.026,.019,.026,'#817dcf',0,PI/2)
  tube(x+.212,.804,z-.321,.089,.009,.135,'#7feaf3',0,0,2)
  roundBox(x+.171,.821,z-.313,.01,.018,.046,graphite,.004)
  oval(x+.212,.833,z-.344,.079,.043,.079,'#222642')
  neon(x+.212,.854,z-.342,.024,.006,.008,'#c6adff')
  neon(x-.13,.795,z-.513,1.131,.006,.006,'#b475ff')
 }
 if(detail){
  const back=z+.016+(.582+.061*tier)*.21
  sign(x+.712,1.106,back+.006,.348,.341,art.topMesh,PI)
  box(x+.666,.946,back+.019,.093,.054,.034,inked)
  for(const n of [-1,1])box(x+.712+n*.147,.96,back+.022,.038,.118,.029,steel)
  lead([[u+.136,1.145,z+.212],[u+.159,.992,z+.303],[x+.143,.875,z+.382],[x+.386,.81,z+.356]],.017)
  lead([[x+.666,.951,back+.023],[x+.549,.846,z+.406],[x+.386,.811,z+.356]],.021)
  lead([[x+.386,.764,z+.356],[x+.449,.613,z+.365],[x+.529,.59,z+.409],[x+.764,.61,z+.455]],.017)
  lead([[u,.821,z-.237],[u+.061,.803,z-.101],[u+.391,.803,z+.049],[x+.386,.811,z+.356]])
 }
 studio?.contact(x+.712,.794,z+.07,.94,.96,.97)
 studio?.contact(u,.794,z+.17,.96,.64,.9)
 studio?.contact(u,.795,z-.311,1.08,.404,.85)
 studio?.contact(x-.803,.796,z,.436,.35,.75)
 cabinet(x,z,pc,i)
 keyboard(x-.15,.796,z-.323,tier===2?.508:.477,tier,detail&&Math.hypot(camera.x-x,camera.z-z)<2.6)
 mouse(x+.212,.797,z-.321,color)
 headset(x-.798,z+.002,color,detail,studio&&pc.left>0&&pc.age>=4.67)
 // Recessed ID on the fascia, offset to stay visible beside the chair.
 roundBox(x+.682,.644,z-.499,.504,.154,.082,graphite,.017)
 sign(x+.682,.644,z-.545,.421,.119,art.numbers[i])
 box(x+.922,.643,z-.548,.012,.108,.01,copper)
}

