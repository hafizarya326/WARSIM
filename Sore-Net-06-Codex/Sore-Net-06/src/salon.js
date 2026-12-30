function table(x,z,w,d,h){
 studio?.contact(x,.01,z,w*1.77,d*2.08,.54)
 roundBox(x,h-.036,z,w,.072,d,'#684132',.016,0,0,.4,finish.wood)
 box(x,h-.085,z,w-.035,.041,d-.02,inked)
 for(const n of [-1,1]){
  studio?.contact(x+n*(w/2-.135),.014,z,.52,d*1.6,.79)
  roundBox(x+n*(w/2-.135),h/2-.05,z,.092,h-.1,d-.19,graphite,.018,0,0,.53,finish.alloy)
  box(x+n*(w/2-.135),.053,z,.125,.059,d-.09,steel)
 }
}
function cup(x,y,z,k=1){
 tube(x,y+.122*k,z,.148*k,.244*k,.148*k,'#a35028')
 tube(x,y+.113*k,z,.151*k,.141*k,.151*k,'#18243b')
 tube(x,y+.24*k,z,.162*k,.025*k,.162*k,'#ffe9c3')
 tube(x,y+.262*k,z,.14*k,.019*k,.14*k,'#dac2a7')
 tube(x+.014,y+.33*k,z,.013,.17*k,.013,'#fd9c5e',0,.14)
 sign(x,y+.113*k,z-.077*k,.078*k,.078*k,art.cup)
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
  const col=n<0?'#65baff':'#ab86ff'
  box(n*6.05,2.1,5,.1,4.2,14,graphite)
  roundBox(n*5.965,.695,5,.13,1.39,14,'#45465b',.01,0,0,.35,finish.concrete)
  if(studio)for(let i=3;i<16;i++){
   const z=-1.28+(i+.5)*.797
   if(!visible(n*5.88,.74,z,1))continue
   roundBox(n*5.88,.735,z,.075,1.113,.731,graphite,.033,0,0,.4,finish.concrete)
   if(i%3!==1)sign(n*5.838,.735,z,.679,1.058,art.wallFelt,-n*PI/2)
  }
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
  ceilingBay(n,col)
  box(n*3.67,2.1,11.98,4.73,4.2,.13,inked)
  sign(n*3.63,2.04,11.876,4.68,4.09,art.slats)
  for(let j=0;j<4;j++)neon(n*(1.44+j*.22),2.17,11.794,.025,2.3-.42*j,.029,col)
  box(n*1.27,1.5,11.735,.139,3,.22,steel)
  neon(n*1.176,1.475,11.706,.03,2.943,.043,'#7eebff')
  box(n*3.25,1.36,-1.947,5.45,2.9,.082,inked)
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
 featureWall()
 waitingArea()
 coldBar()
 plant(-3.39,.47,.883)
 studio?.contact(-5.48,.01,.27,.82,.82,.74)
 tube(-5.48,.312,.27,.422,.624,.422,graphite)
 tube(-5.48,.629,.27,.454,.062,.454,copper)
 tube(-5.48,.665,.27,.368,.015,.368,'#0b0b16')
 sign(-5.48,.406,.485,.221,.068,art.bin,PI)
 counter()
}
function station(s,i){
 const [x,z]=seats[i],pc=s.pcs[i],dirtyPC=pc&&pc.id>=0&&!pc.left
 if(!visible(x,1,z-.41,studio?4.8:1.89)){
  if(pc&&pc.left>0&&pc.age<5)visitor(pc.id,x,z-1.06,pc.age)
  return
 }
 const distant=Math.hypot(camera.x-x,camera.z-z)>(studio?(lowSpec?5:8):4.2)
 const color=pc&&equipment(pc).tier===0?'#767d8e':x<0?'#67bcff':'#ab88ff',az=z-1.06-chairTravel(s,i)
 table(x,z,2.05,1.05,.79)
 ground(x-.13,z-.264,1.154,.493,art.deskMat,.793)
 box(x,.723,z-.519,1.99,.103,.022,graphite)
 neon(x,.727,z-.533,1.91,.009,.012,color)
 glow(x,.72,z-.552,2.296,.225,color,.24)
 // Dividers are fixed to the desk bank, including unoccupied expansion bays.
 const side=Math.sign(x)
 if(Math.abs(x)<3){
  const edge=x+side*1.067
  roundBox(edge,1.172,z+.076,.078,.801,.867,graphite,.037,0,0,.42,finish.cloth)
  for(const n of [-1,1])sign(edge+n*.041,1.174,z+.076,.786,.721,art.acoustic,n*PI/2)
  box(edge,1.163,z-.365,.079,.736,.015,copper)
  box(edge,.767,z+.079,.239,.116,.659,steel)
 }
 if(!pc){sign(x,.897,z+.24,.84,.198,art.wait);return}
 rigDesk(x,z,pc,i,color,distant)
 studio?.contact(x,.016,az,1.37,1.15,.76)
 // Padded bucket seats, contrast piping, arm rests, swivel, five spokes and rollers.
 tube(x,.248,az,.093,.341,.093,steel)
 if(!distant||studio)for(let k=0;k<5;k++){
  const a=k*PI*.4
  if(!distant)studio?.contact(x+.294*cos(a),.017,az+.294*sin(a),.26,.24,.75)
  roundBox(x+.147*cos(a),.103,az+.147*sin(a),.321,.044,.056,steel,.014,a,0,.56,finish.alloy)
  oval(x+.294*cos(a),.064,az+.294*sin(a),.102,.113,.09,inked)
 }
 roundBox(x,.475,az,.642,.147,.59,graphite,.069,0,0,.45,finish.leather)
 roundBox(x,.514,az,.57,.106,.55,'#30334b',.049,0,0,.45,finish.leather)
 roundBox(x,.982,az-.302,.56,1.067,.125,inked,.06,0,-.11,.45,finish.leather)
 roundBox(x,1.392,az-.36,.465,.399,.139,graphite,.067,0,-.10,.45,finish.leather)
 roundBox(x,1.34,az-.27,.385,.19,.119,steel,.058,0,-.1)
 for(const n of [-1,1]){
  roundBox(x+.279*n,.989,az-.237,.124,.831,.183,graphite,.059,n*.19,-.11,.45,finish.leather)
  neon(x+.284*n,1.042,az-.348,.03,.688,.022,color)
  box(x+n*.335,.603,az,.04,.286,.051,steel)
  roundBox(x+n*.335,.763,az,.097,.064,.298,graphite,.026)
 }
 if(studio)gamingSeat(x,az,color)
 sign(x,1.363,az-.443,.242,.081,art.chair)
 if(dirtyPC){cup(x-.825,.79,z-.303);box(x-.56,.82,z-.4,.21,.04,.121,RED,.26)}
 if(pc.left>0)visitor(pc.id,x,z-1.06,pc.age)
}
// Friends visiting the lounge never take a paid seat or join the billing queue.
function regulars(s){
 if(probe.start||!period(s).rush||lowSpec)return
 const t=time%31
 const way=friendPath
 if(t<8.5)person(2.92,2.41,10,-1.4+.16*sin(t))
 else if(t<14)walk(10,[...way].reverse(),(t-8.5)/5.5)
 else if(t<25)person(2.07,11.15,10,1.21+.16*sin(t))
 else walk(10,way,(t-25)/6)
}
