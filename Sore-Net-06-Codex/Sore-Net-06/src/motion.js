// Cuboid with endpoints at two joints, expressed in local Y/Z.
function bone(x,y,z,a,u,y0,z0,y1,z1,w,d,color){
 const l=Math.hypot(y1-y0,z1-z0)||1
 const ny=-(z1-z0)*d/(2*l),nz=(y1-y0)*d/(2*l),c=cos(a),s=sin(a)
 const v=(k,t,n)=>{
  const X=u+k*w/2,Y=(t?y1:y0)+ny*n,Z=(t?z1:z0)+nz*n
  return loc(x+X*c-Z*s,y+Y,z+X*s+Z*c)
 }
 const A=v(-1,0,-1),B=v(1,0,-1),C=v(1,1,-1),D=v(-1,1,-1)
 const E=v(-1,0,1),F=v(1,0,1),G=v(1,1,1),I=v(-1,1,1)
 face(A,B,C,D,rgba(color,.84));face(E,F,G,I,rgba(color,.93))
 face(A,E,I,D,rgba(color,.78));face(B,F,G,C,rgba(color,.72))
 face(D,C,G,I,rgba(color,.87));face(A,B,F,E,rgba(color,1.02))
}
function along(path,f){
 const dist=[]
 let length=0
 for(let i=1;i<path.length;i++){
  const p=path[i-1],q=path[i];length+=Math.hypot(q[0]-p[0],q[1]-p[1]);dist.push(length)
 }
 const pos=length*clamp(f,0,1)
 const i=Math.max(0,dist.findIndex(d=>d>=pos))
 const p=path[i],q=path[i+1],u=(pos-(dist[i-1]||0))/Math.max(.001,dist[i]-(dist[i-1]||0))
 return [p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,Math.atan2(q[0]-p[0],p[1]-q[1]),pos]
}
function walk(id,path,f,worker=-1){
 const [x,z,a,d]=along(path,f)
 person(x,z,id,a,sin(6.3*d),0,worker)
}
function visitor(id,x,z,age,gamepad=false,partner=false){
 const side=Math.sign(x)
 const path=gamepad?[[partner?.71:0,partner?1.7:1.47],[partner?1.21:.38,2.68],[partner?1.21:.38,partner?9.35:9.75],[x,partner?9.35:9.75],[x,z]] :
 [[0,1.47],[side*1.47,2.32],[side*1.32,z-.85],[x,z-.85],[x,z]]
 if(age<.67)person(path[0][0],path[0][1],id)
 else if(age<4.48)walk(id,path,(age-.67)/3.81)
 else person(x,z,id,PI,0,clamp((age-4.48)/.52,0,1),-1,0,gamepad)
}
function leaving(e){
 const {x,z,id,t}=e
 if(t<.52&&!e.skip){person(x,z,id,PI,0,1-t/.52);return}
 let route
 if(e.skip)route=[[x,z],[.69,2.5],[.67,11.95]]
 else if(e.pad){
  const lane=x>4.5?1.01:.22,turn=x>4.5?9.29:9.78
  route=[[x,z],[x,turn],[lane,turn],[lane,11.95]]
 }
 else route=[[x,z],[x,z-.83],[Math.sign(x)*.79,z-.83],[.66,z-.56],[.62,11.95]]
 walk(id,route,(t-(e.skip?0:.52))/(4.85-(e.skip?0:.52)))
}
function queueActors(s){
 const id=order(s).id, f=1-s.arrive/(s.gap||4.2)
 if(s.arrive>0){
  if(f<.28)person(-.57,3.23,id,.23)
  else walk(id,[[-.57,3.23],[-.30,2.46],[0,1.47]],(f-.28)/.72)
  walk(id+1,[[-.48,5.68],[-.50,4.18],[-.57,3.23]],f)
  if(order(s).pair)walk(id+31,[[.58,5.5],[.57,3.3],[.71,1.7]],f)
 }else {
  person(0,1.47,id,0,0,false,-1,mode==='cash'?0:order(s).paid)
  if(order(s).pair)person(.71,1.7,id+31,-.23)
  person(-.57,3.23,id+1,.23)
 }
 const entering=clamp(s.entry/4.0,0,1)
 const rush=period(s).rush
 if(rush){
  if(f<1)walk(id+2,[[-.43,7.55],[-.48,5.68]],f)
  else person(-.48,5.68,id+2,0)
 }
 if(entering===1)person(-.43,rush?7.55:5.68,id+(rush?3:2),.12)
 else walk(id+(rush?3:2),[[-.44,11.96],[-.47,8.08],[-.43,rush?7.55:5.68]],entering)
 for(const e of s.exits)leaving(e)
}
