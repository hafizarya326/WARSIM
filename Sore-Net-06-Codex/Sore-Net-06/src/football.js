// Original broadcast for the in-world TV. Units on the pitch are metres.
// Timed passes culminate in three actual shots across opposite goal lines.
function ballPath(game){
 const {leg,progress:t,direction:d,age}=game
 const flank=leg===1?-1:1
 const way=[[0,0,0],[.16,9,7],[.31,16,14],[.47,24,-6],[.67,33,-14],[.82,40,4],[.91,43,3],[1,52.55,-2.7]]
 const i=way.findIndex(k=>k[0]>=t),a=way[Math.max(0,i-1)],b=way[i]
 const u=(t-a[0])/Math.max(.01,b[0]-a[0])
 const inNet=age<2.1
 const x=inNet?52.55+1.15*sin(Math.min(1,age*4)*PI/2):a[1]+(b[1]-a[1])*u
 const y=inNet?-2.7+.63*age:a[2]+(b[2]-a[2])*u
 const lift=inNet?Math.max(0,1.5-age*4)+.45*Math.abs(sin(age*10))*Math.max(0,1-age):
  Math.sin(PI*u)*(i===3||i===5?2.3:i===7?1.25:.29)+(i===7?1.5*u:0)
 return [x*d,y*flank,lift]
}
function matchScreen(t,live,mini=false,games=0){
 const w=mini?512:960,h=w*9/16
 const game=matchState(t,games),[bx,bz,lift]=ballPath(game)
 const {score,progress,direction,age,goal}=game
 const zoom=1+.2*smoothSeat((progress-.55)/.43)
 const track=bx*.54+direction*1.8
 return tex(w,h,c=>{
  c.scale(w/960,h/540)
  const path=(ps,color,width=2)=>strokePath(c,ps,color,width)
  const poly=(pts,color)=>{
   c.fillStyle=color;c.beginPath()
   for(const [x,y] of pts)c.lineTo(x,y)
   c.closePath();c.fill()
  }
  const field=(x,z,y=0)=>{
   const depth=(z+34)/68
   return [480+(x-track)*(8.5+depth*(332+depth*90)/422*5.7)*zoom,95+depth*(332+depth*90)-bz*.79-y*(8+depth*3)]
  }
  const line=(x,z,u,v,col='#edffe2',sz=1.95)=>path([field(x,z),field(u,v)],col,sz)
  const arc=(x,z,r,a=0,b=PI*2)=>path(Array.from({length:49},(_,j)=>field(x+r*cos(a+(b-a)*j/48),z+r*sin(a+(b-a)*j/48))),'#edffe2',2)
  fill(c,0,0,960,540,'#11213c')
  // Camera parallax and small sections of supporters moving in waves.
  for(let j=0;j<6;j++){
   const off=(track*5.3)%33
   for(let i=-6;i<125;i++){
    const x=i*8.4-off+j%2*4
    const f=.5+.5*sin(i*31.72+j*175)
    const y=13+j*9-3.5*sin(t*5+i*.14+j)*game.excitement
    fill(c,x,y,7,8,['#729bff','#617598','#e6e5ef','#d94862','#466ad9'][Math.floor(f*4.95)])
    if(!mini)disc(c,x+3,y-1,2.6,f>.35?'#ebbd9a':'#a16d49')
   }
  }
  fill(c,0,64,960,27,'#262455')
  for(let i=-1;i<=7;i++)stamp(c,i%2?'MELATI FC':'SORE.NET',i*163+37-(track*6%163),78,16,i%2?'#fdf5f1':'#76ffe3','center',133,'italic 900')
  fill(c,0,91,960,449,'#14613e')
  for(let k=-1;k<17;k++){
   const x=k*6.5625-52.5
   poly([field(x,-34),field(x+6.59,-34),field(x+6.59,34),field(x,34)],k%2?'#269052':'#32a05e')
  }
  for(let j=0;j<75;j++)line(-52.5,j*.91-34,52.5,j*.91-34,'#a4eb980d',2)
  line(-52.5,-34,52.5,-34);line(-52.5,34,52.5,34);line(0,-34,0,34)
  arc(0,0,9.15);disc(c,...field(0,0),3,'#edffe2')
  for(const n of [-1,1]){
   const x=n*52.5
   line(x,-34,x,34)
   for(const [l,z] of [[16.5,20.16],[5.5,9.16]]){
    const u=x-n*l
    line(x,-z,u,-z);line(u,-z,u,z);line(u,z,x,z)
   }
   disc(c,...field(n*41.5,0),2.5,'#edffe2')
   arc(n*41.5,0,9.15,n>0?PI-.92:-.92,n>0?PI+.92:.92)
   for(const side of [-1,1]){
    const [u,v]=field(x,34*side)
    fill(c,u,v-16,2,16,'#fff2ce');poly([[u,v-17],[u+10,v-14],[u,v-10]],'#ffc945')
   }
   const back=x+n*(2+((n===direction&&age<.46)?.48*sin(age*7):0))
   for(let j=-4;j<=4;j++){
    const z=j*.915
    path([field(x,z,2.44),field(back,z,2.39),field(back,z)],'#ceefffab',1.1)
   }
   for(let j=0;j<5;j++)path([field(back,-3.66,j*.55),field(back,3.66,j*.55)],'#e6f8ffbd',1)
   for(const z of [-3.66,3.66])path([field(x,z),field(x,z,2.44),field(back,z,2.44),field(back,z)],'#fff',3)
   path([field(x,-3.66,2.44),field(x,3.66,2.44)],'#fff',3.7)
  }
  const players=[]
  for(let team=0;team<2;team++)for(let k=0;k<11;k++){
   const s=team?1:-1,attack=s!==direction
   let x=s*(k<5?28:k<9?9:-10)+bx*.48+3*sin(t*1.5+k*4+team)
   let z=k<5?(k-2.5)*13:k<9?(k-6.5)*15:(k-9.5)*28
   z+=bz*.24+2.6*sin(t*1.27+k+team)
   if(!k){x=s*49;z=clamp(.32*bz,-3.2,3.2)+(s===direction&&progress>.93?2:0)}
   if(k===10){
    x=direction*(Math.min(42,Math.abs(bx))+(attack?-1.3:3.4))
    z=bz+(attack?.9:-2.6)+1.3*sin(t*3)
   }
   players.push({x:clamp(x,-50,50),z,k,team})
  }
  const colors=['#214df1','#e72b52']
  for(const {x,z,k,team} of players.sort((a,b)=>a.z-b.z)){
   const [u,v]=field(x,z)
   if(u< -30||u>990)continue
   const step=sin(t*12+k*4)*5,skin=['#efb285','#a46742','#cf885b'][k%3]
   const shirt=k?colors[team]:'#ffd452',cheer=team===goal?game.excitement:0
   const scale=(1+z*.008)*zoom
   c.save();c.translate(u,v);c.scale(scale,scale)
   fill(c,-9,-2,26,5,'#05234270',2)
   for(const n of [-1,1]){
    path([[3*n,-12],[n*(3+step*.44),-7],[n*(4+step),-1]],k&&team?'#331f49':'#ebf3ff',4)
    fill(c,n*(4+step)-3,-2,7,3,'#10213b',1)
    path([[n*5,-23],[n*(9-step*.52),-15-cheer*18]],skin,3.6)
    path([[n*5,-23],[n*7,-20-cheer*8]],shirt,5)
   }
   fill(c,-6,-15,12,5,team?'#252642':'#f4f7fc',1)
   fill(c,-6.5,-26,13,12,shirt,2)
   fill(c,-6.5,-25,13,1.5,'#ffffda')
   stamp(c,k+1,0,-19,8,'#fff','center')
   disc(c,0,-30,4.7,skin);fill(c,-4.8,-35,9.6,4.8,'#1b1725',2)
   if(k===10&&team===(direction<0?1:0))poly([[-7,-47],[7,-47],[0,-39]],'#ffea6c')
   c.restore()
  }
  const [ax,ay]=field(bx,bz,lift)
  disc(c,...field(bx,bz),6,'#13213e70')
  disc(c,ax,ay-6,7,'#172338');disc(c,ax,ay-6,6,'#fffdf8')
  for(let k=0;k<4;k++)disc(c,ax+4*sin(t*13+k*1.57),ay-6+4*cos(t*13+k*1.57),1.45,'#192645')
  disc(c,ax,ay-6,1.9,'#152142')
  const clock=Math.floor(clamp((t-5)/31,0,1)*5400)
  fill(c,25,18,365,50,'#101933',9)
  for(let j=0;j<2;j++){
   fill(c,31+j*165,24,83,38,colors[j],6)
   stamp(c,j?'MLT':'SRE',72+j*165,44,23,'white','center')
  }
  stamp(c,score.join(' – '),155,44,25,'#fff5bc','center')
  stamp(c,String(Math.floor(clock/60)).padStart(2,'0')+':'+String(clock%60).padStart(2,'0'),334,44,22,'#cff5fd','center')
  fill(c,769,21,163,38,'#101933',6);disc(c,789,40,6,live?'#ff4963':'#ffdf80')
  stamp(c,live?'LANGSUNG':'DEMO',806,41,19,'white')
  fill(c,0,470,960,70,tint(c,0,470,0,540,['#141a3900','#080d28f5']))
  stamp(c,'BOLA GANG   /   LIGA MELATI',30,511,20,'white','left',470,'italic 900')
  if(age<2.1||t>=36){
   const over=t>=36
   c.save();c.translate(480,415);c.scale(1,over?1:.18+.82*game.excitement)
   fill(c,-176,-43,352,86,'#0d1737',14)
   fill(c,-167,-34,8,68,colors[goal],4)
   stamp(c,over?'HASIL AKHIR   '+score.join('  –  '):'GOL!    '+(goal?'MELATI':'SORE'),4,4,39,'#fff','center',302,'italic 900')
   c.restore()
  }
 })
}

