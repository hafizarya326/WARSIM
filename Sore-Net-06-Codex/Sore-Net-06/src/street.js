// Local coordinates for all vehicles. Forward is -Z at yaw zero.
function vehicle(v,rider=-1,parked=false){
 const {x,z,a,car,id}=v
 if(!visible(x,1,z,car?2.65:1.84))return
 const c=cos(a),s=sin(a),paint=['#d75437','#3e8493','#e8cb8c','#22847c','#325198','#b74d35'][id%6]
 const detail=Math.hypot(camera.x-x,camera.z-z)<(streetBudget()?15:9)
 const lamp=daylight(currentRoom.elapsed,!!currentRoom.biz).dark>.26&&!parked
 const X=(u,f)=>x+u*c+f*s,Z=(u,f)=>z+u*s-f*c
 const part=(u,y,f,w,h,d,col,r=.02,b=0)=>roundBox(X(u,f),y,Z(u,f),w,h,d,col,r,a,b)
 function wheel(u,f,r,w){
  const px=X(u,f),pz=Z(u,f)
  if(!studio){oval(px,r,pz,w,r*2,r*2,'#19212c',a);return}
  tube(px,r,pz,r*2,w,r*2,'#141926',a+PI/2,PI/2)
  tube(px,r,pz,r*1.28,w+.012,r*1.28,'#8593a0',a+PI/2,PI/2)
  if(detail)tube(px,r,pz,r*.67,w+.03,r*.67,INK,a+PI/2,PI/2)
 }
 function lights(u,y,f){
  for(const n of [-1,1]){
   const front=n>0&&!car,dist=front?.584:f*n
   if(front)y=1.046
   const px=X(u,dist),pz=Z(u,dist),col=n>0?'#fff5d4':'#ff392d'
   if(lamp||n<0&&v.speed===0&&!parked){
    neon(px,y,pz,car?.37:.22,.105,.055,col,a)
    glow(px+.042*n*s,y,pz-.042*n*c,1.21,.65,col,.65,a)
    glow(X(u,1.12*n+f*n),.039,Z(u,1.12*n+f*n),car?1.66:1,3.7,col,.28,a,PI/2)
   }else part(u,y,dist,car?.37:.22,.1,.054,n>0?'#cddde2':'#a92c28')
  }
 }
 studio?.contact(x,.022,z,car?3.19:1.4,car?5.67:2.57,.86,a)
 if(car){
  part(0,.61,0,1.76,.64,3.94,paint,.21)
  part(0,.36,0,1.71,.19,3.99,INK,.08)
  part(0,.985,-.17,1.67,.36,2.93,paint,.14)
  part(0,1.235,-.21,1.59,.58,2.49,'#25394b',.205)
  part(0,1.543,-.25,1.49,.093,2.2,paint,.042)
  part(0,.595,1.976,.88,.21,.038,graphite)
  for(const n of [-1,1]){
   wheel(n*.82,1.26,.332,.217);wheel(n*.82,-1.26,.332,.217)
   lights(n*.596,.77,1.96)
   if(detail){
    part(n*.838,.924,-.19,.04,.069,2.39,steel)
    part(n*.794,1.297,-.36,.06,.465,.095,INK)
    part(n*.907,1.142,.655,.24,.11,.19,paint)
    for(const f of [-1.07,.02])part(n*.88,.862,f,.034,.046,.183,steel)
    part(0,.45,n*2.006,.42,.127,.014,'#dddaca')
   }
  }
 }else{
  wheel(0,.615,.293,.157);wheel(0,-.61,.293,.16)
  part(0,.443,-.036,.427,.179,1.276,graphite,.071)
  part(0,.611,-.366,.516,.387,.932,paint,.124)
  part(0,.811,-.24,.449,.132,.969,inked,.06,.084)
  part(0,.741,.426,.488,.805,.271,paint,.116,-.261)
  part(0,1.155,.34,.369,.18,.258,paint,.07)
  part(0,1.196,.258,.687,.065,.071,graphite)
  part(0,1.04,.54,.304,.168,.053,'#e4e7ee')
  lights(0,.672,.84)
  part(0,.614,.59,.33,.15,.391,paint,.057)
  for(const n of [-1,1])part(.252*n,.628,-.373,.023,.05,.662,'#f4c391',.01,.118)
  if(detail){
   part(.23,.345,-.502,.145,.156,.636,steel,.059,.137)
   part(0,.56,-.795,.287,.12,.068,inked)
   for(const n of [-1,1]){
    part(.227*n,1.299,.298,.024,.24,.022,steel)
    oval(X(n*.24,.298),1.423,Z(n*.24,.298),.158,.114,.066,INK,a)
    part(n*.108,.477,.565,.044,.437,.046,'#aabece',.01,-.28)
   }
  }
  if(rider>=0)person(X(0,-.146),Z(0,-.146),rider,a,0,1,-1,0,false,true,{state:'motor'})
 }
}
const footpaths=[
 [[-7.6,14.1],[-.1,14.1],[6.51,14.1],[6.51,17.73],[9.72,17.73]],
 [[24,12.56],[24,20.65],[20.6,20.65],[20.6,22.7],[12.7,22.7]],
 [[4,35.63],[4,32.83],[12,32.83],[12,35.5]],
 [[20,35.45],[20,32.61],[28,32.61],[28,35.37]],
 [[-4,35.5],[-4,33.21],[3.36,33.21],[3.36,35.5]],
 [[17.53,17.54],[14.25,17.54],[14.25,14.8],[22.9,14.8],[22.9,12.52]]
]
function walker(path,i){
 let length=0
 for(let j=1;j<path.length;j++)length+=Math.hypot(path[j][0]-path[j-1][0],path[j][1]-path[j-1][1])
 const speed=1.03+i*.057,half=length+3.3,t=(time*speed+i*5.49)%(half*2)
 let d=clamp(t<half?t:2*half-t-3.3,0,length)
 for(let j=1;j<path.length;j++){
  const [x,z]=path[j-1],dx=path[j][0]-x,dz=path[j][1]-z,len=Math.hypot(dx,dz)
  if(d<=len||j===path.length-1){
   const u=x+dx*d/len,v=z+dz*d/len
   if(visible(u,.9,v,1.2)&&Math.hypot(camera.x-u,camera.z-v)<26){
    const walking=t%half<length
    person(u,v,40+i,Math.atan2(dx,-dz)+(t>=half?PI:0),walking?sin(t*5):0,0,-1,0,false,false,
     {state:'jalan',walking,distance:t,speed,phone:walking?0:.87})
   }
   break
  }
  d-=len
 }
}
function streetLife(){
 const budget=streetBudget(),n=probe.start?trafficFrame(time,budget):trafficLimits[budget]
 for(let i=0;i<n;i++)vehicle(traffic[i],traffic[i].car?-1:64+i)
 const v=approaching(currentRoom)
 vehicle({...v,id:0},v.t<7?v.id:-1,v.t>=7)
 if(!v.boarded&&v.t>=7){
  const t=v.t-7,d=clamp(t*1.33,0,6.18),x=-2.08+Math.min(1.64,d),z=16.7-Math.max(0,d-1.64)
  person(x,z,v.id,d<1.64?PI/2:0,sin(d*5),0,-1,0,false,false,
   {state:'masuk',distance:d,speed:1.33,walking:d<6.18,phone:d<6.18?0:.75})
 }
 for(let i=0;i<[3,5,6][budget];i++)walker(footpaths[i],i)
 for(let i=0;i<=budget;i++){
  const [x,z]=benches[[0,3,1][i]]
  if(visible(x,1,z,1.3))person(x,z,56+i,z<17.7?PI:0,0,1,-1,0,false,false,{phone:i===0?.95:0,glance:.38*sin(time*.69+i)})
 }
 for(let i=0;i<3+budget;i++){
  const a=time*.39+i*.49,x=12+5.6*cos(a)+i*.54,y=5.07+sin(a*2)+i*.44,z=18+6.8*sin(a)
  if(!visible(x,y,z,.6))continue
  const flap=.71*sin(time*10+i)
  oval(x,y,z,.117,.126,.352,INK,a+PI)
  for(const n of [-1,1])oval(x+.163*n*cos(a),y+flap*.126,z+.163*n*sin(a),.124,.406,.13,'#394357',a+PI/2,n*(PI/2-flap))
 }
}
