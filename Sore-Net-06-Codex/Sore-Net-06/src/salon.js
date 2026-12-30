function table(x,z,w,d,h){
 studio?.contact(x,.01,z,w*1.77,d*2.08,.54)
 box(x,h-.036,z,w,.072,d,'#362836')
 box(x,h-.085,z,w-.035,.041,d-.02,inked)
 for(const n of [-1,1]){
  studio?.contact(x+n*(w/2-.135),.014,z,.52,d*1.6,.79)
  box(x+n*(w/2-.135),h/2-.05,z,.092,h-.1,d-.19,graphite)
  box(x+n*(w/2-.135),.053,z,.125,.059,d-.09,steel)
 }
}
function cup(x,y,z){
 tube(x,y+.122,z,.148,.244,.148,'#a35028')
 tube(x,y+.113,z,.151,.141,.151,'#18243b')
 tube(x,y+.24,z,.162,.025,.162,'#ffe9c3')
 tube(x,y+.262,z,.14,.019,.14,'#dac2a7')
 tube(x+.014,y+.33,z,.013,.17,.013,'#fd9c5e',0,.14)
 sign(x,y+.113,z-.077,.078,.078,art.cup)
}
function plant(x,z,k=1){
 studio?.contact(x,.015,z,1.03*k,1.03*k,.84)
 tube(x,.255*k,z,.456*k,.51*k,.456*k,steel)
 tube(x,.49*k,z,.473*k,.062*k,.473*k,'#888299')
 tube(x,.524*k,z,.436*k,.016*k,.436*k,'#251c2b')
 for(let i=0;i<13;i++){
  const a=i*2.4,t=i/13
  oval(x-k*sin(a)*(.10+.11*t),k*(1.045-t*.265),z+k*cos(a)*(.10+.11*t),.172*k,(1.13-t*.36+.1*sin(i*4.23))*k,.076*k,['#20917c','#329182','#467da3','#3db59c'][i%4],a,.16+t*.81)
 }
}
function salon(night){
 ground(0,5,12,14,art.floor,0)
 box(0,4.24,5,12.2,.14,14.2,inked);ground(0,5,12,14,art.ceiling,4.164)
 for(const n of [-1,1]){
  const col=n<0?'#5bdcff':'#c27cff'
  box(n*6.05,2.1,5,.1,4.2,14,graphite)
  box(n*5.965,.695,5,.13,1.39,14,steel)
  for(let i=0;i<17;i++)box(n*5.88,.673,-1.28+i*.797,.068,1.2,.037,inked)
  box(n*5.92,3.76,5,.21,.69,14,inked)
  sign(n*5.79,2.03,.0,2.65,4.07,art.slats,-n*PI/2)
  for(let j=0;j<3;j++){
   const z=2.60+j*3.06
   box(n*5.96,2.518,z,.131,2.285,3.024,inked)
   sign(n*5.879,2.55,z,2.923,2.012,night&&!studio?art.night:n===(studio?-1:1)&&j===1?art.sky2:art.sky,-n*PI/2)
   box(n*5.84,2.532,z,.06,2.163,.064,graphite)
   for(const y of [1.502,3.55])box(n*5.82,y,z,.23,.057,3.031,inked)
   for(let t=0;t<4;t++)box(n*5.79,3.455-.09*t,z,.1,.028,2.937,steel)
   neon(n*5.8,1.425,z,.036,.031,2.966,col)
   glow(n*5.74,1.425,z,3.93,.53,col,.34,-n*PI/2)
  }
  neon(n*5.74,.097,5,.052,.025,13.7,col)
  for(const u of [1.14,3.8]){
   box(n*u,4.043,5,.177,.185,13.84,graphite)
   neon(n*u,3.94,5,.05,.02,13.81,col)
   glow(n*u,3.91,5,.46,24,col,.36,0,PI/2)
  }
  for(let j=0;j<6;j++){
   const z=1+j*1.906
   box(n*2.45,4.03,z,2.58,.102,.121,steel)
   neon(n*2.45,3.966,z,2.42,.018,.043,j%2?col:'#fff2eb')
   glow(n*2.45,3.94,z,3.5,.421,col,.4,0,PI/2)
  }
  box(n*3.67,2.1,11.98,4.73,4.2,.13,inked)
  sign(n*3.63,2.04,11.876,4.68,4.09,art.slats)
  for(let j=0;j<4;j++)neon(n*(1.44+j*.22),2.17,11.794,.025,2.3-.42*j,.029,col)
  box(n*1.27,1.5,11.735,.139,3,.22,steel)
  neon(n*1.176,1.475,11.706,.03,2.943,.043,'#7eebff')
  box(n*3.25,1.36,-1.947,5.45,2.9,.082,inked)
  plant(n*3.14,.67,1.14)
  for(let q=0;q<2;q++){
   const x=n*(1.92+q*.79),z=1.37+q*.855,y=2.835-q*.27
   tube(x,(y+4.16)/2,z,.019,4.16-y,.019,inked)
   tube(x,y+.1,z,.16,.19,.16,'#30273e')
   oval(x,y-.02,z,.262,.231,.262,'#ffda90')
   glow(x,y-.061,z-.134,.956,1.25,amber,.49)
  }
 }
 sign(0,2.777,11.663,2.03,.232,art.out)
 box(0,3.555,11.76,12,1.3,.27,inked)
 roundBox(0,3.422,11.466,6.64,1.279,.224,'#292541',.1)
 sign(0,3.445,11.331,6.54,1.174,art.logo)
 glow(.74,3.417,11.304,7.84,1.66,'#7760ff',.124)
 for(const y of [2.797,4.044])neon(0,y,11.327,6.572,.025,.024,iris)
 ground(0,10.55,2.15,.91,art.mat)
 box(0,2.1,-2.09,12,4.2,.18,inked)
 sign(0,2.148,-1.855,5.06,.92,art.logo,PI)
 sign(0,1.404,-1.847,3.66,.33,art.inet,PI)
 // Cashier desk. All edges are in the same space as the customer's money.
 box(-.21,.486,.35,4.52,.966,.821,'#19192c')
 sign(-.21,.467,.763,4.48,.905,art.slats,PI)
 roundBox(-.21,.996,.35,4.69,.126,1.01,'#5b3732',.027)
 ground(-.21,.35,4.63,.97,art.wood,1.0616)
 for(const z of [-.165,.863]){
  neon(-.21,.94,z,4.61,.016,.016,amber)
  glow(-.21,.93,z+(z<0?-.02:.02),7.2,.29,'#fe7737',.39)
  box(-.21,.78,z,4.44,.015,.012,'#35344b')
 }
 sign(-.21,.528,.775,2.03,.403,art.logo,PI)
 if(studio){
  studio.contact(-.21,.013,.35,6.6,2.6,.85)
  studio.contact(-.862,1.064,.113,.37,.39,.84)
  studio.contact(-.04,1.064,.337,1.95,.95,.85)
  studio.contact(1.16,1.065,.43,1.27,.72,.83)
 }
 // Narrow monitor stand, curved frame, mechanical keyboard and mat.
 roundBox(1.16,1.085,.43,.65,.048,.373,inked,.017)
 box(1.16,1.315,.532,.1,.481,.074,steel)
 roundBox(1.16,1.506,.479,1.06,.621,.08,'#101325',.034)
 neon(1.16,1.213,.436,.052,.006,.007,acid)
 ground(1.102,.071,1.006,.386,art.deskMat,1.066)
 roundBox(1.046,1.096,.089,.763,.055,.235,graphite,.013)
 ground(1.046,.089,.732,.216,art.keys,1.126)
 oval(1.506,1.106,.075,.098,.064,.151,steel)
 // Six distinct banknote compartments.
 roundBox(-.04,1.09,.337,1.219,.063,.588,'#111422',.024)
 roundBox(-.04,1.124,.336,1.206,.027,.568,'#333648',.009)
 for(let i=0;i<6;i++){
  const u=-.521+i*.191
  box(u,1.143,.35,.167,.045,.494,notes[i])
  ground(u,.35,.166,.49,art.slot[i],1.167)
  box(u,1.155,.585,.18,.064,.035,inked)
  roundBox(u,1.184,.525,.053,.025,.12,'#39394d',.009)
 }
 neon(-.04,1.087,.039,1.066,.008,.009,acid)
 // Snack bar and hot drink station.
 roundBox(-1.336,1.335,.48,.542,.55,.49,graphite,.048)
 sign(-1.336,1.346,.231,.485,.482,art.newMenu)
 neon(-1.336,1.607,.23,.516,.012,.018,amber)
 glow(-1.336,1.606,.224,.865,.19,amber,.34)
 cup(-.862,1.067,.113)
 for(let k=0;k<3;k++)tube(-1.50+.165*k,1.688,.45,.15,.158,.15,k===1?'#bf7450':'#283146')
 roundBox(-4.795,1.565,-.12,1.631,3.13,.837,graphite,.045)
 sign(-4.795,2.05,.312,1.49,1.63,art.newMenu,PI)
 sign(-4.795,2.05,-.548,1.49,1.63,art.newMenu)
 sign(-3.962,2.32,-.12,.795,1.18,art.newMenu,PI/2)
}
function station(s,i){
 const [x,z]=seats[i],pc=s.pcs[i],dirtyPC=pc&&pc.id>=0&&!pc.left
 if(!visible(x,1,z-.41,studio?4.8:1.89)){
  if(pc&&pc.left>0&&pc.age<4.48)visitor(pc.id,x,z-1.06,pc.age)
  return
 }
 const distant=!studio&&movingQuality&&Math.hypot(camera.x-x,camera.z-z)>4.2
 const color=i%3===0?'#a280ff':i%3===1?'#58eeff':'#fb72bb',az=z-1.06
 table(x,z,2.05,1.05,.79)
 ground(x,z,2.031,1.031,art.deskMat,.792)
 neon(x,.715,z-.533,2.01,.019,.016,color)
 glow(x,.695,z-.552,2.586,.367,color,.32)
 if(!pc){sign(x,.897,z+.24,.84,.198,art.wait);return}
 const hw=equipment(pc)
 const display=pc.fault?art.fix:dirtyPC?art.clean:hw.missing?art.off:pc.power>0?art.startup[Math.min(11,Math.floor((4.2-pc.power)*12/4.2))]:pc.left?art.rounds[Math.floor(time*3)%art.rounds.length]:art.arcade
 const u=x-.16
 roundBox(u,.812,z+.164,.46,.032,.276,graphite,.012)
 box(u,1.006,z+.203,.079,.428,.082,steel)
 roundBox(u,1.284,z+.104,1.195,.697,.069,graphite,.032)
 sign(u,1.285,z+.063,1.156,.652,display)
 neon(u,.948,z+.06,.109,.01,.009,color)
 glow(u,1.241,z+.038,1.77,1.05,color,.075)
 if(studio){
  studio.contact(x+.712,.794,z+.07,.94,.96,.97)
  studio.contact(u,.794,z+.17,.96,.64,.9)
  studio.contact(u-.024,.795,z-.249,1.34,.46,.85)
  studio.contact(x,.016,az,1.37,1.15,.76)
 }
 cabinet(x,z,pc,i)
 roundBox(u-.024,.823,z-.249,.726,.045,.234,inked,.014)
 ground(u-.024,z-.249,.702,.218,art.keys,.848)
 oval(u+.511,.841,z-.229,.108,.086,.156,steel)
 neon(u+.511,.86,z-.286,.043,.011,.021,color)
 if(!distant)for(const n of [-1,1]){
  roundBox(u+.698*n,.919,z+.109,.137,.243,.165,inked,.02)
  tube(u+.698*n,.911,z+.018,.086,.018,.086,steel,0,PI/2)
 }
 sign(x,.595,z-.544,.535,.162,art.numbers[i])
 // Padded bucket seats, contrast piping, arm rests, swivel, five spokes and rollers.
 tube(x,.248,az,.093,.341,.093,steel)
 if(!distant)for(let k=0;k<5;k++){
  const a=k*PI*.4
  studio?.contact(x+.294*cos(a),.017,az+.294*sin(a),.26,.24,.75)
  box(x+.147*cos(a),.103,az+.147*sin(a),.321,.044,.056,steel,a)
  oval(x+.294*cos(a),.064,az+.294*sin(a),.102,.113,.09,inked)
 }
 roundBox(x,.475,az,.642,.147,.59,graphite,.069)
 roundBox(x,.514,az,.57,.106,.55,'#30334b',.049)
 roundBox(x,.982,az-.302,.56,1.067,.125,inked,.06,0,-.11)
 roundBox(x,1.392,az-.36,.465,.399,.139,graphite,.067,0,-.10)
 roundBox(x,1.34,az-.27,.385,.19,.119,steel,.058,0,-.1)
 for(const n of [-1,1]){
  roundBox(x+.279*n,.989,az-.237,.124,.831,.183,graphite,.059,n*.19,-.11)
  neon(x+.284*n,1.042,az-.348,.03,.688,.022,color)
  box(x+n*.335,.603,az,.04,.286,.051,steel)
  roundBox(x+n*.335,.763,az,.097,.064,.298,graphite,.026)
 }
 sign(x,1.363,az-.443,.242,.081,art.chair)
 if(dirtyPC){cup(x-.825,.79,z-.23);box(x-.56,.82,z-.4,.21,.04,.121,RED,.26)}
 if(pc.left>0)visitor(pc.id,x,az,pc.age)
}
// Friends visiting the lounge never take a paid seat or join the billing queue.
function regulars(s){
 if(probe.start||!period(s).rush||lowSpec)return
 const t=time%31
 const way=[[2.07,11.15],[1.26,10.19],[1.24,6.68],[1.26,2.93],[2.92,2.41]]
 if(t<8.5)person(2.92,2.41,10,-1.4+.16*sin(t))
 else if(t<14)walk(10,[...way].reverse(),(t-8.5)/5.5)
 else if(t<25)person(2.07,11.15,10,1.21+.16*sin(t))
 else walk(10,way,(t-25)/6)
}
