// Render-time state machine. Billing, patience and rental clocks stay authoritative in core.js.
// Reconstruct phases from a v4 save so a reload mid-walk never charges a second time.
const visitStates=['masuk','antre','pesan','bayar','berjalan','duduk','bermain','selesai','pulang']
function visitState(source,age=0,sit=0){
 if(source==='door')return age<1?'masuk':'antre'
 if(source==='line')return 'antre'
 if(source==='till')return age<.8?'pesan':'bayar'
 if(source==='exit')return sit>0?'selesai':'pulang'
 if(age<.53)return 'bayar'
 if(sit<.001)return 'berjalan'
 return age<5?'duduk':'bermain'
}
let crowd=[],currentRoom=null
const crewMemory=new WeakMap()
const poseCache=new Map()
function beginCrowd(s){
 crowd=[];currentRoom=s
}
function person(x,z,id,a=0,motion=0,sitting=false,staffId=-1,offer=0,gamepad=false,rider=false,params={}){
 const actor=cast[staffId<0?id%12:12+staffId]
 const p={x,z,id,a,motion,sit:Number(sitting),staffId,offer,pad:gamepad,rider,actor,
  state:'diam',speed:1.4,distance:time*1.4,walking:motion!==0,free:false,...params}
 if(staffId===2){
  p.work=.5+.48*sin(time*1.75);p.glance=.33*sin(time*.92)
  p.state='melayani'
 }
 crowd.push(p)
 return p
}
function crowdSpace(s,list,player=null){
 const obstacles=player?[...list,{x:player.x,z:player.z,actor:{w:1}}]:list
 // Change only moving roots. Seated guests, money handoffs and work contacts are anchors.
 // Test the swept disc after every correction, including chair motion.
 for(let k=0;k<4;k++)for(let i=0;i<list.length;i++){
  const p=list[i]
  if(!p.free||p.z>11.56||Math.abs(p.x)>5.7)continue
  for(const q of obstacles){
   if(p===q)continue
   const dx=p.x-q.x,dz=p.z-q.z
   if(Math.abs(dx)>.72||Math.abs(dz)>.72)continue
   const dist=Math.hypot(dx,dz),space=(p.actor.w+q.actor.w)*.312
   if(dist>=space)continue
   const push=Math.min(.17,(space-dist)*(q.free?.53:1))
   const ux=dist>.001?dx/dist:p.id%2?1:-1,uz=dist>.001?dz/dist:0
   for(const [u,v] of [[ux,uz],[-uz,ux],[uz,-ux]]){
    const x=p.x+u*push,z=p.z+v*push
    if(floorBlocked(s,(p.x+x)/2,(p.z+z)/2,.307))continue
    if(Math.abs(x)>5.52||z< -1.39||z>11.51||floorBlocked(s,x,z,.307))continue
    p.x=x;p.z=z;break
   }
  }
 }
}
function renderCrowd(s){
 crowdSpace(s,crowd,mode==='room'?camera:null)
 for(const p of crowd){
  const {x,z,id,a,actor,sit,walking}=p
  if(!studio){
   const y=camera.y;camera.y-=p.lift||0
   legacyPerson(x,z,id,a,p.motion,sit,p.staffId,p.offer,p.pad,p.rider);camera.y=y
   continue
  }
  const range=Math.hypot(x-camera.x,z-camera.z)
  if(Math.abs(x)<5.88&&z<11.98&&z> -1.86){
   studio.caster(x,1.15*actor.h-.24*sit,z,.52*actor.w,.808,.321,a)
   studio.caster(x,1.621*actor.h-.26*sit,z,.212,.32,.248,a)
  }
  if(!visible(x,.94+(p.lift||0),z,1.142)||range>32)continue
  const simple=range>(lowSpec?3.6:6.7),interval=simple?(lowSpec?.129:.092):range>4.2?.046:0
  const key=p.staffId>=0?'staff'+p.staffId:id+'-'+p.state
  const rig=studio.actors.rig,now=p.state==='demo'?loungeTime:time
  let cached=poseCache.get(key)
  if(!cached||now<cached.t||now-cached.t>=interval||cached.actor!==actor||Math.abs(sit-cached.sit)>.025){
   cached={pose:samplePose(rig,p,actor,now),t:now,actor,sit}
   poseCache.set(key,cached)
  }
  const matrices=new Float32Array(rig.parents.length*16)
  const at=placePose(rig,cached.pose,p,actor,matrices)
  studio.actors.queue.push({actor,matrices,simple,phones:!!p.phones})
  const {arms,points}=cached.pose
  if(p.rider){
   const [hx,hy,hz]=at(points[4])
   oval(hx,hy+.073,hz,.402,.433,.434,id%2?'#ed7138':'#263c51',a)
   oval(hx+.145*sin(a),hy+.046,hz-.145*cos(a),.405,.185,.271,'#0c1e31',a)
  }
  studio.contact(x,.016,z,.88,.724,.34,a)
  if(range<10&&!p.rider)for(const j of [14,21]){
   const [u,y,v]=at(points[j])
   studio.contact(u,.017,v,.265,.461,clamp(.82-(y-.11)*4,.1,.82),a)
   studio.caster(u,.414,v,.176,.721,.163,a)
  }
  if(p.offer&&p.give>.04){
   const [u,y,v]=at(arms[0]),amount=bills.indexOf(p.offer)
   const up=.064+p.give*.037
   box(u,y+up,v-.089,.301,.131,.009,CREAM,a)
   sign(u,y+up,v-.095,.297,.129,art.cash[amount],a)
  }
  if(p.phone>.48){
   const [u,y,v]=at(plus3(blend3(arms[0],arms[1],.5),[0,.049,-.063]))
   roundBox(u,y,v,.093,.166,.016,inked,.007,a,.29)
   tube(u+.027*cos(a),y+.046,v-.029,.019,.009,.019,steel,a,PI/2)
   glow(u,y,v,.24,.3,'#79ccff',.28,a)
  }
  if(p.pad&&sit>.76&&!p.rider){
   const [u,y,v]=at(blend3(arms[0],arms[1],.5))
   controller(u,y+.013,v+.092,p.padSide,.611,p.press)
  }
  if(p.wipe>.23){
   const [u,,v]=at(arms[0])
   roundBox(u,.813,Math.max(p.workEdge,v+.103),.171,.032,.136,'#78d3c8',.015,.11*sin(7*time))
  }
 }
 for(const [k,c] of poseCache)if(c.t>time||time-c.t>2)poseCache.delete(k)
}
function serveStaff(s){
 let mem=crewMemory.get(s)
 if(!mem){
  mem={t:time,dini:-1.91,task:-1,route:null}
  crewMemory.set(s,mem)
 }
 const dt=clamp(time-mem.t,0,.15)
 mem.t=time
 if(s.hired[0]){
  const cycle=time%17,manual=!s.auto||camera.z<.12
  const work=s.auto&&!s.arrive,rest=!work&&cycle<4.2
  const dest=rest?-2.06:manual?(work?-1.12:-1.58):work?.16:1.085
  const prev=mem.dini,z=-.469
  let x=prev+clamp(dest-prev,-dt*1.21,dt*1.21)
  if(Math.hypot(camera.x-x,camera.z-z)<.57)x=prev
  mem.dini=x
  const moving=Math.abs(dest-x)>.032&&x!==prev
  mem.stride=(mem.stride||0)+Math.abs(x-prev)
  person(x,z,1,moving?Math.sign(dest-x)*PI/2:PI,moving?sin(mem.stride*6.45):0,0,0,0,false,false,{
   state:moving?'berjalan':rest?'istirahat':work?'transaksi':'billing',
   walking:moving,distance:mem.stride,speed:1.21,work:moving||rest?0:.973+.027*sin(5*time),
   talking:work&&s.autoTime>3,glance:rest?.57*sin(time):work?-.18:.26
  })
 }
 if(!s.hired[1])return
 const job=dirty(s)
 if(job>=6&&s.cash>=1000){mem.task=-1;mem.route=null;return}
 if(job>=0&&s.cash>=1000){
  if(mem.task!==job){
   const start=servicePath(job)
   if(mem.resting)start[0]=mem.resting
   mem.resting=null
   if(mem.route){
    // Backtrack along a clear aisle before setting out for a second desk.
    const old=mem.route
    const [u,v,,length]=along(old,mem.fraction||0)
    let i=0
    while(i<old.length-1&&distanceTo(old,i+1)<length)i++
    if(mem.fraction===1&&old.at(-2)[1]===start.at(-2)[1]){
     // Nearby task on the same bank. Use the cross aisle directly.
     start.splice(0,start.length-2,[u,v],old.at(-2))
    }else start.unshift([u,v],...old.slice(1,i+1).reverse())
   }
   mem.route=start;mem.task=job
  }
  const f=mem.fraction=clamp(s.janitor/3.54,0,1)
  if(f<1)walk(0,mem.route,f,1,3.54)
  else {
   mem.route=servicePath(job) // always return to the work post, even after consecutive jobs
   const [x,z]=mem.route.at(-1),wipe=smoothSeat((s.janitor-3.54)/.27)
   person(x,z,0,PI,0,0,1,0,false,false,{state:'membersihkan',wipe,workEdge:seats[job][1]-.451})
  }
 }else if(mem.route){
  mem.task=-1
  mem.fraction=Math.max(0,mem.fraction-dt/3.64)
  if(mem.fraction>0)walk(0,[...mem.route].reverse(),1-mem.fraction,1,3.64)
  else {
   mem.route=null;mem.idleStart=time
   person(...staffHome,0,-1.34,0,0,1,0,false,false,{state:'siaga'})
  }
 }else{
  const t=(time-(mem.idleStart||0))%22
  const rest=clamp((t-10)/1.44,0,1)-clamp((t-18)/1.44,0,1)
  mem.resting=rest?[3.01+.52*rest,1.51-.22*rest]:null
  if(rest>0&&rest<1){
   const way=[staffHome,[3.53,1.29]]
   walk(0,t<17?way:way.reverse(),t<17?rest:1-rest,1,1.44)
  }else person(rest?3.53:staffHome[0],rest?1.29:staffHome[1],0,-1.34,0,0,1,0,false,false,
   {state:rest?'istirahat':'siaga',phone:rest,glance:.25*sin(time*.82)})
 }
}

// Keep a companion beside the incoming ticket holder, then let the friend leave
// along the other side of the aisle. This transient group never occupies a paid PC.
const arrivals=new WeakMap()
function socialArrival(s,f,next,rush){
 if(!s.clockOn)return
 let group=arrivals.get(s)
 if(f<1&&next%3===1&&group?.next!==next){
  group={next,when:time-4*f,z:rush?7.55:5.68}
  arrivals.set(s,group)
 }
 if(!group)return
 const t=time-group.when
 if(t<0||t>=10){arrivals.delete(s);return}
 const line=[[.37,11.96],[.34,8.08],[.33,group.z]]
 let p
 if(t<4)p=walk(group.next+17,line,t/4,-1,4,'door')
 else if(t<6.2)p=person(.33,group.z,group.next+17,-1.2,0,0,-1,0,false,false,{state:'antre',phone:.7,free:true})
 else p=walk(group.next+17,line.reverse(),(t-6.2)/3.8,-1,3.8,'exit')
 p.group=group.next
 p.glance=-.36
}
function cashierHand(f){
 const rig=studio.actors.rig,actor=cast[12]
 const reach=sin(f*PI),z=-.72+1.49*reach
 const pose={points:rig.rest.slice(),rot:rig.rest.map(()=>identity3)}
 const hand=[.249,1.275,z]
 pose.points[10]=hand
 pose.points[9]=[.386,1.253,z-.486]
 pose.points[8]=[.528,1.045,z-1.47]
 for(const j of [8,9]){
  const v=minus3(pose.points[j+1],pose.points[j])
  const m=aimBone(rig.offsets[j+1],v)
  pose.rot[j]=combine3(m,[1,0,0,0,len3(v)/len3(rig.offsets[j+1]),0,0,0,1])
 }
 pose.rot[10]=rotPitch(-1.62)
 pose.points[11]=plus3(hand,apply3(pose.rot[10],rig.offsets[11]))
 pose.rot[11]=combine3(pose.rot[10],rotRoll(.92))
 const matrices=new Float32Array(16*rig.parents.length)
 placePose(rig,pose,{x:0,z:0,a:0},{w:1,h:1},matrices)
 // Sleeve seam vertices originally share weight with the chest. Follow the upper arm instead.
 matrices.copyWithin(2*16,8*16,9*16)
 studio.actors.queue.push({actor,matrices,simple:false,phones:false,player:true})
 const u=f<.5?z+.118:.888+smoothSeat((f-.5)*2)*.446
 for(let i=0;i<changeBills.length;i++){
  const x=.215-i*.041,y=1.323+i*.009
  box(x,y,u+.016*i,.272,.123,.007,CREAM)
  sign(x,y,u+.016*i-.004,.271,.121,art.cash[bills.indexOf(changeBills[i])])
 }
}

