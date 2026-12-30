// All surface art is generated once, locally. Keep the same seed on each load.
function walnut(c,w,h){
 let seed=714
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const colors=['#835038','#9c5939','#78412c','#965334']
 fill(c,0,0,w,h,colors[0])
 for(let j=0;j<4;j++){
  const y=j*h/4,b=h/4
  fill(c,0,y,w,b,colors[j])
  const heart=190+rnd()*(w-380)
  for(let k=0;k<165;k++){
   const center=rnd()*b,tone=rnd()
   c.beginPath()
   for(let x=0;x<=w;x+=6){
    const r=(x-heart)/134
    const z=center+(4*sin(x*.013+j)+2*sin(x*.003+k*.026)+
     (center<b*.49?-1:1)*22*Math.exp(-r*r)*Math.exp(-Math.abs(center-b*.49)/22)+
     3*cos(x*.021+center*.06))*sin(center*PI/b)
    c.lineTo(x,y+z+rnd()*.93)
   }
   c.strokeStyle=tone<.50?'#38171834':'#ffc47727';c.lineWidth=.32+rnd()*1.6;c.stroke()
  }
  for(let i=0;i<420;i++)fill(c,rnd()*w,y+rnd()*b,rnd()*59,.45+rnd(),i%3?'#39181137':'#ffdda740')
  fill(c,0,y,w,2,'#351622af');fill(c,0,y+2,w,1,'#ffce915f')
 }
 for(let i=0;i<57;i++){
  const x=rnd()*w,y=rnd()*h
  strokePath(c,[[x,y],[x+5+rnd()*34,y+rnd()*10-5]],'#fff1bd4f',.84)
 }
 haze(c,750,195,498,220,'#241221a8')
 haze(c,1230,145,293,141,'#231021cc')
}
function furnishingArt(){
 art.wood.finish=finish.wood
 art.floor.finish=finish.tile
 art.deskMat.finish=finish.cloth
 art.slats.finish=finish.wood
 art.psWall.finish=finish.concrete
 art.psRug.finish=finish.cloth
 art.topMesh=tex(224,240,(c,w,h)=>{
  fill(c,0,0,w,h,'#1f2234',12)
  for(let j=0;j<12;j++)for(let i=0;i<21;i++)disc(c,10+i*10+4*(j%2),47+j*15,3.8,'#080c1a')
  for(let i=0;i<2;i++)fill(c,14+i*34,216,25,9,'#080b14',2)
  strokePath(c,[[12,25],[212,25]],'#66718a',2)
 })
 art.topMesh.finish=finish.alloy
 art.padBack=tex(320,440,(c,w,h)=>{
  fill(c,0,0,w,h,tint(c,0,0,w,0,['#0a0d1c','#424760','#282a41','#383952','#090e1f']),30)
  for(let j=-7;j<9;j++)for(const d of [-1,1]){
   const start=j*68
   strokePath(c,[[0,start],[w,start+d*340]],'#04071499',7)
   strokePath(c,[[0,start+4],[w,start+4+d*340]],'#b6aed347',3)
   for(let k=0;k<w;k+=9)strokePath(c,[[k,start+k*1.0625*d],[k+4,start+(k+4)*1.0625*d]],'#b5a3caad',1.4)
  }
  for(const x of [9,w-10]){
   fill(c,x-3,0,6,h,'#121221')
   for(let y=5;y<h;y+=10)fill(c,x,y,2,6,'#ccbade')
  }
 })
 art.padBack.finish=finish.leather
 art.wallFelt=tex(352,512,(c,w,h)=>{
  fill(c,0,0,w,h,tint(c,0,0,w,h,['#4b536a','#1f2336','#43455b']))
  for(let i=-500;i<w;i+=32){
   strokePath(c,[[i,0],[i+h,h]],'#13182b',13)
   strokePath(c,[[i,0],[i+h,h]],'#696d862f',5)
   strokePath(c,[[i+9,0],[i+9+h,h]],'#87879a66',3)
  }
  for(let i=0;i<4;i++)disc(c,i%2?w-17:17,i>1?h-17:17,4,'#141727')
 })
 art.wallFelt.finish=finish.concrete
}
function gamingSeat(x,az,color){
 // Keep the seat center and armrest clearance fixed. New lumbar panel follows the recline.
 const close=Math.hypot(camera.x-x,camera.z-az)<(lowSpec?2.7:5.5)
 if(!close)return
 studio.surface(x,.914,az-.367,.401,.573,art.padBack,0,-.11)
 for(const s of [-1,1]){
  roundBox(x+s*.222,.99,az-.355,.063,.725,.095,'#35364d',.027,s*.17,-.11,.35,finish.leather)
  roundBox(x+s*.231,1.32,az-.333,.112,.309,.14,'#282943',.049,s*.2,-.14,.35,finish.leather)
  roundBox(x+s*.136,.627,az-.346,.089,.192,.09,'#48495e',.023,0,-.11,.61,finish.alloy)
  tube(x+s*.135,.612,az-.397,.037,.014,.037,graphite,0,PI/2)
  roundBox(x+s*.277,.562,az+.035,.108,.149,.466,'#292d43',.045,0,-.12,.3,finish.leather)
  roundBox(x+s*.335,.8,az,.108,.044,.314,'#302f40',.021,0,0,.45,finish.leather)
  neon(x+s*.211,1.335,az-.405,.009,.16,.011,color)
 }
 roundBox(x,.79,az-.176,.412,.228,.13,'#343049',.061,0,-.14,.3,finish.leather)
}
