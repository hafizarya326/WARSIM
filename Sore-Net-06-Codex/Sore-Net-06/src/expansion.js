// Both shops use the original world coordinates. The camera follows the ramp
// tangent to the stair nosings so the player can stop on any individual stair.
const storey=4.35
function stairHeight(z){return storey*clamp((12-z)/8,0,1)}
function elevation(){
 if(!owns(state,'upper'))return
 const onStair=camera.x< -6.3&&camera.z<12.27
 camera.up=!onStair&&camera.y>5
 camera.y=1.64+(onStair?stairHeight(camera.z):camera.up?storey:0)
}
function visitUpper(i){
 const x=i>=6?deskAt(i)[0]:0,z=i>=6?6.32:4.5
 let path
 if(camera.up){
  path=floorRoute(x,2.5,camera.x,camera.z,true)
 }else{
  path=directions(-7,13)
  if(path.length)path.push([-7,12],[-7,4],[-7,2.5],[x,2.5])
 }
 if(!path.length){note('Geser sedikit untuk menuju tangga.');return}
 path.push([x,z]);guide={path,dest:[x,z,0],upper:true}
}
function improvements(s){
 const has=k=>owns(s,k),w=s.biz.switches
 if(has('floor'))for(let j=0;j<11;j++)ground(0,1.5+j,2.52,1,art.wood,.009)
 if(has('wall'))for(let j=0;j<8;j++){
  box(-5.78,2.57,.72+j*.47,.085,1.32,.43,j%2?NAVY:TEAL)
  neon(-5.73,2.57,.72+j*.47,.01,.72,.02,MINT)
 }
 if(has('ceiling'))for(let j=0;j<13;j++)box(0,3.95,-1.56+j*.32,11.65,.16,.12,BROWN)
 if(has('lights')&&w.lights)for(const n of [-1,1])neon(n*1.72,3.73,5,.085,.08,13.6,MINT)
 if(has('furniture')){
  box(-3.96,2.34,-1.72,1.73,.81,.24,BROWN)
  for(let j=0;j<6;j++)box(-4.6+.25*j,2.34,-1.57,.21,.66,.09,[SUN,TEAL,RED][j%3])
 }
 for(let i=0;i<6;i++){
  const [x,z]=seats[i]
  if(has('desk'))box(x,.755,z-.547,2.01,.072,.05,WOOD)
  if(has('chair')&&s.pcs[i])box(x,1.29,z-1.43-chairTravel(s,i),.54,.19,.16,SUN)
 }
 if(has('ac')){
  box(0,3.18,-1.65,2.29,.48,.45,CREAM)
  box(0,3.08,-1.41,2.06,.07,.04,NAVY)
  if(w.ac)neon(.92,3.27,-1.41,.14,.033,.03,MINT)
 }
 if(has('fan')){
  box(5.78,2.75,2,.24,.31,.22,NAVY)
  for(let i=0;i<3;i++){
   const a=i*PI*2/3+(w.fan?time*7:0)
   box(5.6,2.75+.28*cos(a),2+.28*sin(a),.07,.16,.35,CREAM)
  }
 }
 if(has('decor'))for(let j=0;j<7;j++)neon(4.3,1.71+.12*j,-1.63,1.93-j*j*.043,.066,.09,j<4?RED:SUN)
 if(has('sign')){
  box(0,3.78,12.48,9.2,1.26,.15,NAVY)
  sign(0,3.78,12.58,6.05,1.1,art.logo,PI)
  for(const n of [-1,1])neon(n*3.97,3.78,12.59,.89,.13,.06,MINT)
 }
 if(has('waiting')){
  box(5.46,.32,2.41,.57,.61,2.04,TEAL)
  box(5.74,.78,2.41,.12,.89,2.04,WOOD)
 }
 if(has('vip'))for(const n of [-1,1]){
  box(3.68*n,1.03,8.1,.09,2.06,2.48,NAVY)
  neon(3.68*n,2.08,8.1,.09,.05,2.48,SUN)
  sign(2.55*n,1.96,8.85,1.28,.34,art.vip)
 }
 if(has('building'))sign(2.01,2.24,-1.61,.92,.42,art.owner,PI)
}
function annexDesk(x,y,z,pc,color,width=2){
 box(x,y+.75,z,width,.11,1,WOOD)
 for(const n of [-1,1])box(x+.42*width*n,y+.37,z,.08,.74,.83,NAVY)
 neon(x,y+.72,z-.51,width,.033,.024,color)
 if(!pc)return
 box(x,y+1,z+.17,.12,.34,.14,INK)
 box(x,y+1.28,z+.12,.94,.56,.1,INK)
 sign(x,y+1.28,z+.059,.89,.51,pc.image||screenImage(pc))
 box(x+.36*width,y+1.11,z,.23,.62,.47,NAVY)
 if(!pc.off)neon(x+.36*width,y+1.11,z-.25,.036,.53,.021,color)
 ground(x-.07,z-.21,1.01,.46,art.deskMat,y+.811)
 ground(x-.15,z-.22,.56,.19,art.keys,y+.815)
 oval(x+.265,y+.853,z-.22,.095,.057,.146,INK)
 neon(x+.265,y+.881,z-.22,.021,.014,.061,color)
 box(x,y+.826,z+.137,.37,.041,.26,INK)
 for(const n of [-1,1]){
  box(x+.32*n,y+.67,z-1.05,.044,.39,.055,INK)
  box(x+.32*n,y+.86,z-1.05,.073,.044,.32,INK)
  box(x+.306*n,y+.982,z-1.46,.042,.74,.06,color)
 }
 box(x,y+.27,z-1.06,.12,.5,.12,INK)
 box(x,y+.5,z-1.06,.69,.13,.65,NAVY)
 box(x,y+1,z-1.4,.66,.97,.12,INK)
 box(x,y+1.24,z-1.48,.52,.16,.04,color)
}
function stairActor(i,id,f,worker=false,out=false){
 const x=deskAt(i)[0]
 const points=[worker?staffHome:[0,1.47],[.72,2.59],[.72,13.27],[-7.08,13.27],[-7.08,2.5],[x,2.5],[x,worker?6.93:7.64]]
 const path=out?points.reverse():points
 const p=walk(id,path,clamp(f,0,1),worker?1:-1,12,out?'exit':'jalan')
 p.free=false
 const landing=distanceTo(path,out?2:4)
 p.lift=p.x< -6.3?stairHeight(p.z):((out?p.distance<landing:p.distance>=landing)?storey:0)
 if(worker&&f>=1){p.walking=false;p.state='membersihkan';p.wipe=1;p.workEdge=8.19}
}
function secondFloor(s,draw){
 const y=storey
 if(draw){
  if(!camera.up||camera.x< -3){
   box(-7.06,y-.11,2.55,2.2,.22,2.99,TEAL)
   for(let j=0;j<24;j++){
    const z=12-(j+.5)/3,h=stairHeight(z)
    box(-7.06,h-.13,z,2.05,.26,.34,NAVY)
    box(-7.06,h,z+.135,2.01,.022,.049,SUN)
    box(-8.03,h+.96,z,.08,.14,.35,WOOD)
    if(j%2===0)box(-8.03,h+.47,z,.08,1,.08,NAVY)
   }
   box(-8.03,y+.45,2.55,.09,.9,3,NAVY)
   box(-7.05,y+.45,1.08,2.07,.9,.12,NAVY)
  }
  box(0,y-.056,5,12,.1,14,INK)
  ground(0,5,12,14,art.floor,y)
  box(0,y+3.61,5,12.23,.17,14.23,TEAL)
  ground(0,5,12,14,art.ceiling,y+3.51)
  box(6,y+1.77,5,.16,3.55,14,NAVY)
  box(-6,y+1.77,-.35,.16,3.55,3.3,NAVY)
  box(-6,y+1.77,7.85,.16,3.55,8.3,NAVY)
  for(const z of [-2,12]){
   box(0,y+1.77,z,12,.16+3.39,.16,NAVY)
   for(let j=0;j<20;j++)box(j*.6-5.7,y+1.8,z===12?11.87:-1.87,.35,3.3,.13,j%2?TEAL:'#284857')
  }
  for(const n of [-1,1]){
   neon(n*3,y+3.4,5,.16,.09,12,MINT)
   neon(n*5.88,y+1.9,7,.05,.08,6,SUN)
  }
  sign(0,y+2.47,11.73,5.1,.92,art.logo)
  sign(0,y+1.88,11.72,2.45,.33,art.upstairs)
  for(let j=0;j<4;j++)annexDesk(upperSeats[j][0],y,8.7,s.pcs[j+6],j<2?MINT:'#b49eff')
 }
 for(let i=6;i<s.pcs.length;i++){
  const pc=s.pcs[i]
  if(!pc.left)continue
  if(pc.age<13)stairActor(i,pc.id,pc.age/13)
  else person(deskAt(i)[0],7.64,pc.id,PI,0,true,-1,0,false,false,{lift:y,state:'bermain'})
 }
 for(const e of s.exits)if(e.upper){
  const i=upperSeats.findIndex(([x])=>x===e.x)
  if(i>=0)stairActor(i+6,e.id,e.t/12,false,true)
 }
 const i=dirty(s)
 if(i>=6&&s.hired[1]&&s.cash>=1000)stairActor(i,0,s.janitor/11,true)
}
function anggrek(x,c){
 box(x,1.78,37.86,7.8,3.36,.1,'#243553')
 for(let i=0;i<19;i++)box(x-3.6+.4*i,1.48,37.78,.21,2.89,.08,'#2a4863')
 neon(x,2.12,37.705,7.63,.043,.05,SUN)
 sign(x,2.54,37.68,4.65,.73,art.anggrek)
 for(let j=0;j<3;j++){
  const u=x-2.72+j*1.68
  annexDesk(u,.04,37.27,{image:c.seats[j]?art.activities[j]:art.arcade},j===1?SUN:MINT,1.61)
  if(c.seats[j])person(u,36.21,j+4,PI,0,true,-1,0,false,false,{state:'bermain'})
 }
 box(x+2.01,.57,37.35,1.72,1.08,.8,TEAL)
 sign(x+2.01,.68,36.91,1.41,.29,art.logo)
 if(c.staff)person(x+1.87,36.48,8,0,0,0,-1,0,false,false,{state:'billing'})
}
