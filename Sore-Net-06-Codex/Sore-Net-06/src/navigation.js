// Metres, same X/Z axes as the meshes. The back of each PC chair faces -Z.
// Rectangular footprints have rounded outside corners once swept by a player.
const cafeBounds=[
 [-.21,.35,4.69,1.01],            // walnut counter
 [-5.195,-1.272,.98,1.204],[-3.869,-1.41,1.71,1.02],         // cooler, coffee bench and snack rack
 [-4.55,11.06,2.35,1.13],        // assembly bench
 [4.565,10.075,2.41,.81],        // sofa
 [3.294,10.037,.093,.823],[5.646,10.29,.358,.35], // partition and end table
 [4.565,11.505,2.62,.52]         // console
]
const cafeCircles=[
 [-3.39,.47,.278],[3.43,-.962,.24], // palms
 [4.34,-.93,.57],[5.16,.53,.59],[4.07,.37,.345], // bean bags and side table
 [-5.48,.27,.237]                // bin
]
const psAisle=10.86
function smoothSeat(t){
 const f=clamp(t,0,1)
 return f*f*(3-2*f)
}
// Slide the chair back BEFORE stepping between the seat and the keyboard.
// s.exits retains the old save coordinates even while the rendered chair rolls.
function chairTravel(s,i){
 const [x,z]=seats[i],p=s.pcs[i]
 let travel=p?.left?smoothSeat((p.age-2.65)/.65)*smoothSeat((5-p.age)/.39):0
 for(const e of s.exits)if(!e.pad&&!e.skip&&e.x===x&&Math.abs(e.z-z+1.06)<.01)
  travel=Math.max(travel,smoothSeat(e.t/.39)*smoothSeat((2.18-e.t)/.55))
 return .52*travel
}
function inFootprint(x,z,r,u,v,w,d){
 const dx=Math.max(0,Math.abs(x-u)-w*.5),dz=Math.max(0,Math.abs(z-v)-d*.5)
 return dx*dx+dz*dz<r*r
}
function floorBlocked(s,x,z,r=.23,swept=false,dini=-1.91){
 if(s.biz&&owns(s,'waiting')&&inFootprint(x,z,r,5.46,2.41,.57,2.04))return true
 if(s.biz&&owns(s,'vip')&&inFootprint(Math.abs(x),z,r,3.68,8.1,.09,2.48))return true
 for(const shape of cafeBounds)if(inFootprint(x,z,r,...shape))return true
 for(const [u,v,k] of cafeCircles)if((x-u)**2+(z-v)**2<(k+r)**2)return true
 for(let i=0;i<seats.length;i++){
  const [u,v]=seats[i]
  if(inFootprint(x,z,r,u,v,2.05,1.05))return true
  // Reserve the full rail for the player, so a customer can never roll into the camera.
  const back=swept?.26:chairTravel(s,i)
  if((swept||s.pcs[i])&&inFootprint(x,z,r,u,v-1.105-back,.78,swept?1.33:.81))return true
 }
 return s.hired[0]&&Math.hypot(x-dini,z+.469)<r+.29
}
const staffHome=[3.01,1.51]
const friendPath=[[2.07,11.15],[.84,10.25],[.84,3.11],[2.92,2.41]]
function servicePath(i){
 const [x,z]=seats[i],lane=Math.sign(x)*.79
 const row=z<7?2.82:6.245,side=x-.738
 return [staffHome,[lane,2.39],[lane,row],[side,row],[side,z-.97]]
}
// PC approaches run across the free space behind each bank and then in
// from the side. The two console players use the aisle in front of the sofa.
function seatRoute(x,z,pad,leaving){
 if(pad){
  const right=x>4.5
  return leaving?[[x,psAisle],[1.51,psAisle],[right?.85:.32,11.14],right?[.79,11.95]:[.16,13.12]]:
   [[right?.71:0,right?1.7:1.47],[.48,2.79],[.54,10.14],[1.43,psAisle],[x,psAisle]]
 }
 const side=Math.sign(x),lane=side*.8,outer=Math.abs(x)>4
 const u=outer?side*3.38:x-side*.91,row=z>6?6.24:2.82
 const branch=[[u,row],[u,z+.159],[x,z+.159]]
 if(leaving)return [...branch.reverse(),[lane,row],[.71,row],[.71,11.95]]
 if(z>6)return [[0,1.47],[.49,2.72],[.49,row],...branch]
 return [[0,1.47],[lane,2.207],...branch]
}
function guestPose(x,z,t,pad=false,out=false){
 const delay=pad&&((x>4.5)===out)?.54:0
 const start=out?.82+delay:.21+delay
 const end=out?4.85:4.18+(pad&&x<4.5?.28:0)
 const phase=out?start-t:t-end
 if(phase>=0){
  // Lower at the edge, then roll forward. The hip sits ahead of the lumbar cushion.
  const sit=smoothSeat(phase/(pad?.54:.43))
  const dz=pad?(psAisle-z)*(1-sit)+.062*sit:.159-.033*sit-.52*(sit-smoothSeat((phase-.43)/.39))
  return [x,z+dz,Math.PI,0,sit]
 }
 if(t<=start)return [x>4.5&&pad?.71:0,x>4.5&&pad?1.7:1.47,0,0,0]
 const route=seatRoute(x,z,pad,out)
 const [u,v,a,d]=along(route,(t-start)/(end-start))
 const speed=distanceTo(route,route.length-1)/(end-start)
 const turn=out?smoothSeat((t-start)/.22):smoothSeat((end-t)/.22)
 const yaw=Math.PI+Math.atan2(Math.sin(a-Math.PI),Math.cos(a-Math.PI))*turn
 return [u,v,yaw,Math.sin(d*6.3)*.42,0,d,speed]
}
