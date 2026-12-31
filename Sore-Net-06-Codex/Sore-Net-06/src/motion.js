function along(path,f){
 const dist=[]
 let length=0
 for(let i=1;i<path.length;i++){
  const p=path[i-1],q=path[i];length+=Math.hypot(q[0]-p[0],q[1]-p[1]);dist.push(length)
 }
 const pos=length*clamp(f,0,1)
 const i=Math.max(0,dist.findIndex(d=>d>=pos))
 const p=path[i],q=path[i+1],u=(pos-(dist[i-1]||0))/Math.max(.001,dist[i]-(dist[i-1]||0))
 const heading=(m,n)=>Math.atan2(n[0]-m[0],m[1]-n[1])
 const a=heading(p,q)
 const toward=(angle,f)=>Math.atan2(Math.sin(angle-a),Math.cos(angle-a))*.5*smoothSeat(f)
 let yaw=a
 if(i>0)yaw+=toward(heading(path[i-1],p),1-(pos-dist[i-1])/.24)
 if(i+2<path.length)yaw+=toward(heading(q,path[i+2]),1-(dist[i]-pos)/.24)
 return [p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,yaw,pos]
}
function distanceTo(path,index){
 let d=0
 for(let i=1;i<=index;i++)d+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1])
 return d
}
function walk(id,path,f,worker=-1,duration=5,source='jalan'){
 const [x,z,a,d]=along(path,f),speed=distanceTo(path,path.length-1)/duration
 return person(x,z,id,a,sin(6.3*d),0,worker,0,false,false,{
  state:source==='door'?visitState('door',f):source==='exit'?'pulang':source==='line'?'antre':'berjalan',
  distance:d,speed,walking:true,free:true
 })
}
function visitor(id,x,z,age,pad=false,out=false){
 const s=currentRoom
 const paidHere=!out&&changeBills.length>0&&Math.abs(time-passEnd+.78-age)<.17
 const exchange=paidHere&&age<.78
 const t=paidHere&&age<4.18?.21+3.97*clamp((age-.78)/3.4,0,1):age
 const [u,v,a,stride,sit,distance=0,speed=0]=guestPose(x,z,t,pad,out)
 const phase=exchange?'bayar':visitState(out?'exit':'seat',age,sit)
 const pc=pad?s.ps:s.pcs.find(p=>p.id===id)
 const live=phase==='bermain',broken=pc&&(pad?pc.broken:pc.fault)
 const last=live&&!broken&&pc&&pc.left<2.15
 const reaction=last?smoothSeat((2.15-pc.left)/.34)*smoothSeat(pc.left/.43):0
 const game=pad&&live?matchState(37-pc.left,pc.games):null
 const team=x<4.5?0:1
 const win=pad?game?.winner===team:id%3!==1
 const cheer=game&&!broken?game.excitement:0
 const phonesOn=pad?0:out?sin(PI*clamp(age/.46,0,1)):smoothSeat((age-4.39)/.24)*smoothSeat((5-age)/.19)
 const p=person(u,v,id,a,stride,sit,-1,0,pad,false,{
  state:phase,walking:speed>0,speed,distance,free:speed>0&&Math.abs(x-u)>.25&&phase!=='bayar',
  phones:!pad&&(out?age<.23:age>=4.67),phonesOn,
  take:exchange&&(!pad||x<4.5)?sin(PI*clamp(age/.78,0,1)):0,
  joy:Math.max(win?reaction:0,team===game?.goal?cheer:0),
  sad:live&&broken?.78+.18*sin(time*3):Math.max(win?0:reaction,team===game?.goal?0:cheer),
  padSide:team,press:game&&!broken?Math.sin(pc.left*18+team*2.1):0,
  talking:live&&!!broken
 })
 return p
}
function leaving(e){
 if(e.skip){
  const lane=e.x>.5?.88:.14
  const p=walk(e.id,[[e.x,e.z],[lane,2.5],[lane,11.95]],e.t/4.85,-1,4.85,'exit')
  p.sad=smoothSeat(1-e.t/1.4)
 }else visitor(e.id,e.x,e.z,e.t,e.pad,true)
}
function queueActors(s){
 for(const e of s.exits)if(!e.upper)leaving(e)
 if(s.biz&&!isOpen(s))return
 const o=order(s),id=o.id,duration=s.gap||4.2,f=1-s.arrive/duration
 if(s.arrive>0){
  if(f<.28)person(-.57,3.23,id,.23,0,0,-1,0,false,false,{state:'antre'})
  else walk(id,[[-.57,3.23],[-.30,2.46],[0,1.47]],(f-.28)/.72,-1,duration*.72,'line')
  walk(id+1,[[-.48,5.68],[-.50,4.18],[-.57,3.23]],f,-1,duration,'line')
  if(o.pair)walk(id+31,[[.58,11.9],[.57,3.3],[.71,1.7]],f,-1,duration,'line')
 }else {
  const t=s.clockOn?s.ageInLine:time
  const urgent=s.patience<9,paid=mode==='cash'
  const stage=visitState('till',paid?1:t)
  const give=paid||stage!=='bayar'?0:smoothSeat((t-.8)/.47)
  const pocket=smoothSeat((t-.15)/.38)*(1-give)
  person(0,1.47,id,0,0,false,-1,paid?0:o.paid,false,false,{
   state:stage,give,pocket,talking:time%10<3.15,
   sad:urgent?.8:0,glance:urgent?.21*sin(4*time):0
  })
  if(o.pair)person(.71,1.7,id+31,-.23,0,0,-1,0,false,false,{state:'antre',glance:-.54})
  const phone=smoothSeat((sin((time+id)*.88)+.5)*1.6)
  person(-.57,3.23,id+1,.23,0,0,-1,0,false,false,{state:'antre',phone})
 }
 const entering=clamp(s.entry/4,0,1),rush=period(s).rush
 if(rush){
  if(f<1)walk(id+2,[[-.43,7.55],[-.48,5.68]],f,-1,duration,'line')
  else person(-.48,5.68,id+2,0,0,0,-1,0,false,false,{state:'antre',phone:period(s).night?.93:0})
 }
 const next=id+(rush?3:2)
 // Friends arrive together on selected visits. Only the ticket holder enters the billing line.
 socialArrival(s,entering,next,rush)
 if(entering===1)person(-.43,rush?7.55:5.68,next,.12,0,0,-1,0,false,false,{state:'antre',glance:.46*sin(time*.9)})
 else walk(next,[[-.44,11.96],[-.47,8.08],[-.43,rush?7.55:5.68]],entering,-1,4,'door')

}
