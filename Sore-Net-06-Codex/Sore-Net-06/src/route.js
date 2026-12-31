// Quarter-metre samples fit the cross aisles behind the gaming chairs.
let guide=null
function directions(x,z,fromX=camera.x,fromZ=camera.z){
 if(camera.up&&fromX===camera.x&&fromZ===camera.z){
  const first=floorRoute(-6.25,2.5,fromX,fromZ,true)
  const end=floorRoute(x,z,-7,13,false)
  return first.length&&end.length?[...first,[-7,2.5],[-7,13],...end]:[]
 }
 return floorRoute(x,z,fromX,fromZ,false)
}
// Route each segment on its own floor. Planning the crossing from a virtual
// origin must not depend on which floor the player is currently standing on.
function floorRoute(x,z,fromX,fromZ,upper){
 const blocked=(u,v)=>cityBlock(u,v,upper,false)
 const cells=4,step=1/cells
 const qx=Math.round(fromX*cells),qz=Math.round(fromZ*cells)
 const hash=(a,b)=>a+48+(b+12)*192,from=hash(qx,qz)
 const seen=new Map([[from,null]]),q=[[qx,qz]]
 for(let i=0;i<q.length;i++){
  const [a,b]=q[i]
  if(Math.hypot(a*step-x,b*step-z)<.78*step){
   const path=[];let p=[a,b]
   while(p){path.unshift([p[0]*step,p[1]*step]);p=seen.get(hash(...p))}
   if(path.length&&blocked(path[0][0],path[0][1]))path.shift()
   return path
  }
  for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const m=a+u,n=b+v,id=hash(m,n)
   if(!seen.has(id)&&!blocked(m*step,n*step)&&!blocked((a+m)*step/2,(b+n)*step/2)){
    q.push([m,n]);seen.set(id,[a,b])
   }
  }
 }
 return []
}
function navigate(back=false,dest=null){
 const path=dest?directions(dest[0],dest[1]):directions(back?0:24,back?-1:10)
 if(!path.length){note('Geser sedikit lalu coba lagi.');return}
 guide={path,back,dest}
}
function follow(dt){
 if(!guide)return
 const path=guide.path
 let walk=dt*4.55
 while(walk>0&&path.length){
  const dx=path[0][0]-camera.x,dz=path[0][1]-camera.z,d=Math.hypot(dx,dz)
  if(d<.004){path.shift();continue}
  const u=Math.min(walk,d)
  const x=camera.x+dx*u/d,z=camera.z+dz*u/d
  if(collides(x,z)){guide=null;note('Jalur tertutup. Geser lalu coba lagi.');return}
  camera.x=x;camera.z=z;walk-=u
  if(state.biz)elevation()
  if(u>=d-.001)path.shift()
 }
 const aim=path[Math.min(path.length-1,2)]||[camera.x,camera.z+(guide.back?1:-1)]
 const diff=Math.atan2(aim[0]-camera.x,aim[1]-camera.z)-camera.yaw
 camera.yaw+=Math.atan2(sin(diff),cos(diff))*Math.min(1,dt*9)
 camera.tilt+=(.108-camera.tilt)*Math.min(1,dt*7)
 if(!path.length){
  camera.yaw=guide.dest?guide.dest[2]:guide.back?0:PI
  const after=guide.dest?.[3]
  guide=null
  if(after)goBench(after==='ps')
 }
}
// Fixed north-up orientation. The dot and its arrow track the actual camera.
function walkToBay(i){
 const x=bayX(i),cross=x<12?0:24,z=i===0&&state.biz?.branch?34.25:35.5
 if(camera.z>=23.75){
  guide=null;navigate(false,[x,z,0]);if(guide)guide.bay=i
  return
 }
 // Plan both halves through the zebra crossing, using a virtual path origin.
 const first=directions(cross,23),second=directions(cross,32.75,cross,23)
 const end=directions(x,z,cross,32.75)
 if(!first.length||!second.length||!end.length){note('Geser sedikit lalu coba lagi.');return}
 guide={path:[...first,...second,...end],dest:[x,z,0],bay:i}
}
function streetMap(){
 if(zone()!=='kota'||H<465)return
 const scale=Math.min(1,(W-24)/268),x=W/2,y=W<950?193:92
 if(H<580&&W<950)return
 g.save();g.translate(x,y);g.scale(scale,scale)
 rect(-132,-79,264,130,'#0b2836f0',13)
 const labels=['Kos','Warung','Mart','Bengkel','Kopi']
 for(let i=0;i<5;i++){
  const u=(i-2)*48,chosen=guide?.bay===i||camera.z>=34&&Math.abs(camera.x-bayX(i))<4
  rect(u-23,-72,46,24,chosen?gold:'#345468',5)
  text(labels[i],u,-60,10,chosen?deep:milk,'center',41)
  hit('bay'+i,x+(u-24)*scale,y-76*scale,48*scale,32*scale)
 }
 rect(-122,-41,244,18,'#405669',4)
 for(let i=-111;i<115;i+=18)rect(i,-33,10,1.5,'#f6edbe')
 rect(-32,-18,64,48,'#2f765d',7)
 rect(-5,-17,10,47,'#7ab18d',1)
 rect(-31,1,62,8,'#7ab18d',1)
 rect(-119,24,83,19,'#206b72',4);rect(36,24,83,19,'#504583',4)
 text('WARNET',-78,34,11,milk,'center')
 text('TAMAN',0,18,10,milk,'center')
 text('TOKO PC',78,34,11,milk,'center')
 const ring=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,PI*2);g.fillStyle=c;g.fill()}
 ring(0,1,8,'#9adbcf');ring(0,1,5,'#3388b8')
 const mapY=v=>v<=31?clamp(22-(v-12)*3.39,-42,39):-42-(v-31)*3.9
 const px=(camera.x-12)*5.88,py=mapY(camera.z)
 if(guide)for(let k=0;k<guide.path.length;k+=2){
  const [u,v]=guide.path[k]
  if(v>=12)ring((u-12)*5.88,mapY(v),1.7,gold)
 }
 ring(px,py,7,deep);ring(px,py,5,gold)
 g.translate(px,py);g.rotate(camera.yaw);rect(-1.5,-13,3,8,gold,1);g.restore()
}
