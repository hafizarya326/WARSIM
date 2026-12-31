// Skeletal mixer. Model-space joint rotations, two-link IK and the inverse bind
// transforms from warga.glb feed one GPU palette per character.
const plus3=(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]]
const minus3=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]]
const times3=(v,f)=>[v[0]*f,v[1]*f,v[2]*f]
const blend3=(p,q,t)=>plus3(times3(p,1-t),times3(q,t))
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const len3=v=>Math.sqrt(dot3(v,v))
const unit3=v=>times3(v,1/Math.max(1e-8,len3(v)))
const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const identity3=[1,0,0,0,1,0,0,0,1]
const rotPitch=a=>[1,0,0,0,cos(a),-sin(a),0,sin(a),cos(a)]
const rotYaw=a=>[cos(a),0,-sin(a),0,1,0,sin(a),0,cos(a)]
const rotRoll=a=>[cos(a),-sin(a),0,sin(a),cos(a),0,0,0,1]
const apply3=(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]]
function combine3(a,b){
 const out=[]
 for(let j=0;j<9;j+=3)for(let k=0;k<3;k++)
  out.push(a[j]*b[k]+a[j+1]*b[k+3]+a[j+2]*b[k+6])
 return out
}
function aimBone(bind,v){
 const a=unit3(bind),b=unit3(v),c=dot3(a,b),[x,y,z]=cross3(a,b)
 if(c<-.99999)return rotPitch(PI)
 const f=1/(1+c)
 return [c+x*x*f,x*y*f-z,x*z*f+y,y*x*f+z,c+y*y*f,y*z*f-x,z*x*f-y,z*y*f+x,c+z*z*f]
}
// Law of cosines with a preferred bend plane. Reach is limited to the actual chain.
function twoLink(start,goal,pole,a,b){
 const ray=minus3(goal,start),dir=unit3(ray)
 const reach=clamp(len3(ray),Math.abs(a-b)+.0001,a+b-.00001)
 const mid=(a*a+reach*reach-b*b)/(2*reach)
 const side=unit3(minus3(pole,times3(dir,dot3(pole,dir))))
 const joint=plus3(start,plus3(times3(dir,mid),times3(side,Math.sqrt(Math.max(0,a*a-mid*mid)))))
 return [joint,plus3(start,times3(dir,reach))]
}
// During stance the foot advances in local Z exactly as far as the root moves
// in -Z. During swing it clears the floor and recovers for the next heel strike.
function gait(d,n,speed,h){
 const jog=smoothSeat((speed-1.7)/1.12),cycle=(.97+.44*jog)*h
 const t=(d/cycle+(n>0?.5:0))%1,support=.51-.12*jog
 const u=Math.max(0,(t-support)/(1-support)),lift=sin(u*PI)
 return {z:(t-support*.5-smoothSeat(u))*cycle/h,lift:lift*(.098+.07*jog),swing:cos(t*2*PI),jog}
}
function samplePose(rig,p,actor,t){
 const {h,w}=actor,{id,sit,pad}=p
 const arms=[],points=[],rot=[],hip=.938,step=p.walking?1:0
 const phase=t+id*.831,breath=rig.breath(phase)
 const blink=smoothSeat(1-Math.abs((phase+.81)%3.87-.09)/.085)
 const look=sin(phase*1.11)*.13+.28*sin(phase*.59)*Number(p.state==='antre')
 const wipe=p.wipe||0,joy=p.joy||0,sad=p.sad||0,phone=p.phone||0
 const stride=gait(p.distance,1,p.speed,h),bounce=step*(-.003-.014*stride.jog-.038*stride.swing**2)
 const pelvisY=(hip+bounce)*(1-sit)+(p.rider?.998/h:(pad?.617:.65)/h)*sit
 const lean=.017+.21*sit+.11*stride.jog*step+.93*wipe+.085*phone+.12*sad-.16*joy
 function put(i,r,position){
  const parent=rig.parents[i]
  points[i]=position||plus3(points[parent],apply3(rot[parent],rig.offsets[i]))
  rot[i]=r
 }
 put(0,rotYaw(.065*step*stride.swing),[.012*sin(phase*1.58)*(1-step)*(1-sit),pelvisY,.028*wipe])
 put(1,rotPitch(-lean*.64))
 const upper=combine3(rotYaw(-.114*step*stride.swing+.088*wipe*sin(7*t)),rotPitch(-lean))
 put(2,upper,plus3(points[1],apply3(rot[1],[0,rig.offsets[2][1]+breath,0])))
 put(3,rotPitch(-lean*.46))
 const nod=.025*sin(phase*2.64)-phone*.51-.24*sad-.28*wipe-.067*sit+.11*joy
 put(4,combine3(rotYaw(look*(phone?1-phone:.88)+(p.glance||0)),rotPitch(nod)))
 const say=p.talking?.007*Math.abs(sin(t*14)):.003*joy
 put(5,rot[4],plus3(points[4],apply3(rot[4],[0,rig.offsets[5][1]-say,rig.offsets[5][2]])))
 put(6,combine3(rot[4],[1,0,0,0,1-.97*blink,0,0,0,1]))
 const raise=joy*.007-sad*.004
 put(7,combine3(rot[4],rotRoll(.07*sad)),plus3(points[4],apply3(rot[4],[0,rig.offsets[7][1]+raise,rig.offsets[7][2]])))
 function solve(i,start,end,pole){
  const a=rig.offsets[i+1],b=rig.offsets[i+2]
  const [joint,tip]=twoLink(start,end,pole,len3(a),len3(b))
  put(i,aimBone(a,minus3(joint,start)),start)
  put(i+1,aimBone(b,minus3(tip,joint)),joint)
  return tip
 }
 for(const n of [-1,1]){
  const i=n<0?8:15,leg=i+4,g=gait(p.distance,n,p.speed,h)
  const base=plus3(points[0],apply3(rot[0],rig.offsets[leg]))
  const ankle=blend3([.111*n,.104+g.lift*step,g.z*step+.028*n*(1-step)],
    [.116*n,p.rider?.619/h:.104,p.rider?-.283/h:-.425],sit)
  const foot=solve(leg,base,ankle,[n*.105,0,-1])
  put(leg+2,combine3(rotYaw(n*.082),rotPitch(-.83*g.lift*step)),foot)
  const shoulder=plus3(points[2],apply3(upper,rig.offsets[i]))
  const swing=-g.z*step
  let wrist=[n*(.253+.015*step),.845+.079*step+.15*g.jog*step+.015*sin(phase*1.9+n),-.058+swing*.79-.23*g.jog*step]
  let pitch=.14+.42*step+.92*g.jog*step,roll=0,curl=.27
  const target=(point,weight,angle,fingers=.27,twist=0)=>{
   if(!weight)return
   wrist=blend3(wrist,point,weight);pitch+=(angle-pitch)*weight
   curl+=(fingers-curl)*weight;roll+=(twist-roll)*weight
  }
  if(p.rider)target([n*.227/w,1.202/h,-.348/h],1,1.64,1.32)
  else if(pad){
   // Both wrists stay on the grips through a goal, a loss and a paused game.
   const press=p.press||0
   target([n*.115/w,(1.027+.012*n*press+.235*joy-.055*sad)/h,
    -(.35+.019*press+.023*joy)/h],sit,1.72+.08*press+.26*joy,1.04+.22*n*press,-n*.55)
  }else{
   const mouse=n<0
   const tap=mouse?.003*sin(7*t):.011*sin(17*t+id)
   target([n*(mouse?.21+.018*sin(4*t):.166+.037*sin(5*t))/w,(.888+tap)/h,-(mouse?.49+.019*cos(t*4):.48)/h],sit,1.42,.262,-n*1.42)
  }
  target([.102*n,1.208,-.275],phone,1.97,1.12,n*.06)
  if(p.pocket&&n<0)target([-.17,1.024,-.124],p.pocket,.63,1.04)
  if(p.give&&n<0)target([-.226/w,1.191/h,-.51/h],p.give,1.64,1.29,.05)
  if(p.take&&n>0)target([.217/w,1.175/h,-.503/h],p.take,1.74,1.11)
  if(p.work)target([n*.163,(1.246+.016*sin(t*9+n))/h,-.466+.056*sin(t*8+n)],p.work,1.374,.46,-n*1.236)
  if(n<0)target([-.281+.145*sin(t*9),.87/h,-.492],wipe,1.431,.22,1.27)
  if(p.phonesOn)target([.183*n,points[4][1]-.015,points[4][2]+.003],p.phonesOn,2.65,.69,n*.13)
  if(!pad)target([n*.32,points[2][1]+.575,-.243],joy,2.919,1.65)
  if(!pad&&n>0)target([.053,points[4][1]+.042,points[4][2]-.182],sad,2.57,.58,.75)
  const bend=p.phonesOn||sad&&n>0
  const hand=solve(i,shoulder,wrist,bend?[n*.96,-1,-.46]:[n*.23,-1,.86])
  const palm=combine3(rotPitch(pitch),rotYaw(roll))
  put(i+2,palm,hand)
  put(i+3,combine3(palm,rotRoll(-n*curl)))
  arms.push(hand)
 }
 return {points,rot,arms}
}
function placePose(rig,pose,p,actor,matrices){
 const c=cos(p.a),s=sin(p.a),{h,w}=actor
 const world=[c*w,0,-s*h,0,h,0,s*w,0,c*h],origin=[p.x,p.lift||0,p.z]
 const at=pt=>plus3(origin,apply3(world,pt))
 for(let j=0;j<rig.parents.length;j++){
  const m=combine3(world,pose.rot[j]),v=minus3(at(pose.points[j]),apply3(m,rig.rest[j]))
  const i=j*16
  matrices.set([m[0],m[3],m[6],0,m[1],m[4],m[7],0,m[2],m[5],m[8],0,v[0],v[1],v[2],1],i)
 }
 return at
}

