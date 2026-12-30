// A half metre grid over the same collision map used for manual travel.
let guide=null
function directions(x,z){
 const qx=Math.round(camera.x*2),qz=Math.round(camera.z*2)
 const hash=(a,b)=>a+24+(b+6)*96,from=hash(qx,qz)
 const seen=new Map([[from,null]]),q=[[qx,qz]]
 for(let i=0;i<q.length;i++){
  const [a,b]=q[i]
  if(Math.hypot(a/2-x,b/2-z)<.39){
   const path=[];let p=[a,b]
   while(p){path.unshift([p[0]/2,p[1]/2]);p=seen.get(hash(...p))}
   if(path.length&&collides(path[0][0],path[0][1]))path.shift()
   return path
  }
  for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const m=a+u,n=b+v,id=hash(m,n)
   if(!seen.has(id)&&!collides(m*.5,n*.5)&&!collides((a+m)*.25,(b+n)*.25)){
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
function streetMap(){
 if(zone()!=='kota'||H<465)return
 const scale=Math.min(1,(W-24)/268),x=W/2,y=W<950?169:68
 if(H<580&&W<950)return
 g.save();g.translate(x,y);g.scale(scale,scale)
 rect(-132,-51,264,102,'#0b2836f0',13)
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
 const px=(camera.x-12)*5.88,py=clamp(22-(camera.z-12)*3.51,-40,39)
 if(guide)for(let k=0;k<guide.path.length;k+=2){
  const [u,v]=guide.path[k]
  if(v>=12)ring((u-12)*5.88,22-(v-12)*3.51,1.7,gold)
 }
 ring(px,py,7,deep);ring(px,py,5,gold)
 g.translate(px,py);g.rotate(camera.yaw);rect(-1.5,-13,3,8,gold,1);g.restore()
}
