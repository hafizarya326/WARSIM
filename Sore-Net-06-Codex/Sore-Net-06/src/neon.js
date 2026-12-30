// Interior art generated locally at launch. No remote images, shaders, or fonts.
const graphite='#191c30',steel='#353a57',acid='#6cfbea',iris='#a27aff',amber='#ffab57',inked='#101425'
function tint(c,x,y,u,v,colors){
 const g=c.createLinearGradient(x,y,u,v)
 colors.forEach((col,k)=>g.addColorStop(k/(colors.length-1),col));return g
}
function fill(c,x,y,w,h,col,r=0){
 c.fillStyle=col
 if(!r){c.fillRect(x,y,w,h);return}
 c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function stamp(c,t,x,y,n,col='#fff',dir='left',width=3000,bold='bold'){
 c.fillStyle=col;c.textBaseline='middle';c.textAlign=dir;c.font=bold+' '+n+'px "Sore Sans",Arial,sans-serif';c.fillText(t,x,y,width)
}
function disc(c,x,y,r,col){
 c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
}
function haze(c,x,y,w,h,col){
 if(!c.createRadialGradient)return
 c.save();c.translate(x,y);c.scale(w,h)
 const g=c.createRadialGradient(0,0,0,0,0,1)
 if(g){g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');fill(c,-1,-1,2,2,g)}
 c.restore()
}
function strokePath(c,ps,col,size){
 c.strokeStyle=col;c.lineWidth=size;c.beginPath();c.moveTo(...ps[0])
 for(let i=1;i<ps.length;i++)c.lineTo(...ps[i])
 c.stroke()
}
function sunset(c,x,y,r){
 c.save();c.translate(x,y);c.scale(r,r)
 c.beginPath();c.arc(0,0,1,0,PI*2);c.clip()
 const g=tint(c,0,-1,0,1,['#fff2a3','#ffad54','#ff5166'])
 fill(c,-1,-1,2,1.1,g)
 for(let j=0;j<5;j++)fill(c,-1,.17+.175*j,2,.118-j*.008,g)
 c.restore()
}
function skyline(c,w,h,dark=false,seed=0){
 let rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 fill(c,0,0,w,h,tint(c,0,0,0,h,dark?['#101630','#322c67','#714396','#363066']:['#242c75','#ab66bb','#ff916e','#ffc881','#533678']))
 haze(c,w*.65,h*.44,h*.76,h*.76,dark?'#479dff55':'#ffc6848c')
 if(!dark&&seed===720){disc(c,w*.65,h*.44,h*.126,'#ffefbb')}
 for(let j=0;j<76;j++){
  const x=rnd()*w,y=rnd()*.5*h
  fill(c,x,y,1+2*rnd(),2,'#ffffff9b')
  if(!dark)fill(c,x,y,w*(.04+rnd()*.18),2+rnd()*7,'#ffe4ca26',2)
 }
 for(let l=0;l<4;l++){
  let x=-15
  while(x<w){
   const bw=(20+68*rnd())*(w/1000),by=h*(.57+.126*l-rnd()*(.15+.063*l))
   const tone=['#955e98','#593f82','#373469','#1b2248'][l]
   fill(c,x,by,bw,h,tone)
   if(rnd()<.6)fill(c,x+bw*.17,by-9,bw*.62,12,tone)
   if(rnd()<.3){fill(c,x+bw*.43,by-32,3,38,tone);disc(c,x+bw*.43,by-32,2,'#ff7781')}
   for(let j=6;j<bw-3;j+=10)for(let k=8;k+by<h;k+=13)if(rnd()<.42)
    fill(c,x+j,by+k,5,5,rnd()<.58?'#ffcb86bb':'#78deffc0')
   if(l>1&&rnd()<.47)fill(c,x+2,by,3,h,rnd()<.5?'#6bedfa':'#ff659d')
   x+=bw+1
  }
 }
 fill(c,0,0,w,h,tint(c,0,0,w,h,['#463a9977','#00000000','#09234f65']))
}
function neonArt(){
 art.sky=tex(1056,606,(c,w,h)=>skyline(c,w,h,false,53))
 art.sky2=tex(1056,606,(c,w,h)=>skyline(c,w,h,false,720))
 art.night=tex(1056,606,(c,w,h)=>skyline(c,w,h,true,288))
 art.logo=tex(1560,282,(c,w,h)=>{
  fill(c,0,0,w,h,'#101023')
  haze(c,840,138,830,230,'#6a4eee77')
  haze(c,194,137,260,206,'#ff693d55')
  sunset(c,195,140,106)
  c.shadowColor='#668aff';c.shadowBlur=29
  stamp(c,'SORE',363,150,213,'#f6f7ff','left',595,'italic 900')
  c.shadowColor='#7b5dff';stamp(c,'.NET',956,150,213,'#9afcff','left',483,'italic 900')
 })
 art.front=art.logo
 art.wood=tex(1600,386,(c,w,h)=>{
  fill(c,0,0,w,h,tint(c,0,0,0,h,['#563039','#ad6544','#b77950','#754032']))
  for(let j=0;j<1330;j++){
   const x=j*337%w,y=j*121%h
   fill(c,x,y,30+131*(1+sin(j*23)),j%3?1:2,j%2?'#3c171620':'#ffb07121')
  }
  for(let i=1;i<5;i++){fill(c,0,h*i/5,w,2,'#381c2777');fill(c,0,h*i/5+2,w,1,'#ffd49e67')}
  haze(c,660,210,325,180,'#130e1df4');haze(c,1180,217,286,168,'#20112bdd')
  haze(c,354,192,180,175,'#100929d9');haze(c,827,150,380,150,'#8950dc55')
 })
 art.floor=tex(1200,1400,(c,w,h)=>{
  fill(c,0,0,w,h,'#191e35')
  for(let x=0;x<w;x+=100)for(let y=0;y<h;y+=100){
   fill(c,x,y,99,99,tint(c,x,y,x+99,y+99,['#34354c','#2c2e46']))
   fill(c,x,y,99,1,'#464861')
  }
  for(const k of [-1,1]){
   const color=k===1?'#7948fead':'#287addad'
   haze(c,600+420*k,580,400,810,color)
   for(let j=0;j<3;j++)haze(c,600+489*k,256+j*308,200,116,'#ed718857')
   for(let j=0;j<4;j++)fill(c,600+k*(120+j*4),85,2,951,'#aec6ff39')
  }
  for(const [x,z] of seats){
   const u=600+x*100,v=1200-z*100
   haze(c,u,v+51,197,204,'#070918f2');haze(c,u,v+113,88,71,'#030514fc')
   haze(c,u,v+14,125,42,x<0?'#2779e488':'#8954ff88')
  }
  haze(c,600,1020,360,157,'#07102bf2');haze(c,1060,157,201,232,'#cb448781')
  fill(c,39,50,1122,1277,'#0d102019',4)
 })
 art.ceiling=tex(1024,1280,(c,w,h)=>{
  fill(c,0,0,w,h,'#101324')
  for(let x=0;x<w;x+=64)for(let y=0;y<h;y+=64){
   fill(c,x+1,y+1,61,61,'#191c30');fill(c,x+1,y+1,62,2,'#25263c')
  }
  for(const k of [-1,1]){
   for(let i=0;i<4;i++)haze(c,512+k*260,240+245*i,210,151,k<0?'#604bf097':'#9846e294')
   haze(c,512+k*433,640,96,780,'#4776d7a6')
  }
 })
 art.slats=tex(640,420,(c,w,h)=>{
  fill(c,0,0,w,h,'#130f1e')
  for(let i=0;i<32;i++)fill(c,i*20,0,15,h,tint(c,i*20,0,i*20+15,0,['#824741','#553033','#271a25']))
  fill(c,0,0,w,h,tint(c,0,0,0,h,['#04072299','#f571990c','#04041798']))
 })
 art.arcade=tex(1152,648,(c,w,h)=>{
  fill(c,0,0,w,h,tint(c,0,0,w,h,['#0a1332','#443092','#fb6393']))
  haze(c,606,220,451,345,'#ff9345ac');sunset(c,570,258,168)
  for(let k=0;k<2;k++){
   c.fillStyle=k?'#100e30':'#432e72';c.beginPath();c.moveTo(0,h)
   for(let x=0;x<=w;x+=4)c.lineTo(x,382+k*69+32*sin(x*.013+k)+8*sin(x*.063)-.28*Math.abs(x-w/2))
   c.lineTo(w,h);c.fill()
  }
  for(let i=-20;i<=20;i++)strokePath(c,[[570+i*18,435],[570+i*143,648]],'#845bef',3)
  for(let i=0;i<9;i++)fill(c,0,435+i*i*3.4,w,2,'#6258bc')
  stamp(c,'N I G H T   R U N',575,379,72,'#ffffff','center',900,'italic 900')
  stamp(c,'P R E S S    S T A R T',575,545,26,'#e5eaff','center')
 })
 art.keys=tex(740,222,(c,w,h)=>{
  fill(c,0,0,w,h,tint(c,0,0,w,0,['#4affec','#3683ff','#aa50ff','#ff57a1']))
  for(let j=0;j<5;j++)for(let k=0;k<16;k++){
   if(j===4&&k>4&&k<11)continue
   const x=2+k*46,y=2+j*44
   fill(c,x,y,j===4&&k===4?318:43,40,'#1b1b32',6)
   const ch=['1234567890-=   +',' QWERTYUIOP    -',' ASDFGHJKL    OK',' ZXCVBNM,.     ↑','        ALT  ←↓→'][j][k]
   if(ch)stamp(c,ch,x+19,y+19,17,'#e5ebff','center')
  }
 })
 art.cash=bills.map((amt,i)=>tex(480,220,(c,w,h)=>{
  fill(c,0,0,w,h,notes[i])
  for(let k=0;k<26;k++){
   c.lineWidth=1.5;c.strokeStyle='#2830463d';c.beginPath();c.arc(373+21*cos(k*.63),96+23*sin(k*.63),66+18*sin(k*.73),0,PI*2);c.stroke()
  }
  fill(c,8,8,464,204,'#ffffff1f',9);c.strokeStyle='#fff8dd';c.lineWidth=4;c.strokeRect(10,10,460,200)
  stamp(c,'S O R E   /   R U P I A H',28,43,18,inked)
  stamp(c,rp(amt),26,118,71,inked,'left',363)
  stamp(c,'SN   084  216  0'+(i+1),28,180,17,inked)
 }))
 art.slot=bills.map((amt,i)=>tex(198,480,(c,w,h)=>{
  fill(c,0,0,w,h,notes[i]);c.strokeStyle='#ffffffaa';c.lineWidth=4;c.strokeRect(8,8,w-16,h-16)
  for(let k=0;k<21;k++){
   c.strokeStyle='#3241573d';c.lineWidth=2;c.beginPath();c.arc(99+17*sin(k),119+14*cos(k),48+10*sin(k*22),0,PI*2);c.stroke()
  }
  stamp(c,'RP',99,112,37,inked,'center');stamp(c,amt/1000+'K',99,284,92,inked,'center',170)
  stamp(c,'S O R E',99,411,27,inked,'center')
 }))
 art.newMenu=tex(544,602,(c,w,h)=>{
  fill(c,0,0,w,h,'#151728')
  haze(c,210,0,400,240,'#7e549bad');sunset(c,75,87,37);stamp(c,'SORE / BAR',132,92,50,'#ffe7c7','left',367,'italic 900')
  for(const [j,name] of ['Es teh','Mi rebus','Main 1 jam','Paket 3 jam'].entries()){
   const y=209+83*j
   fill(c,37,y-48,w-74,2,'#504053');stamp(c,name,46,y,38,'#fff3df')
   stamp(c,['3K','7K','5K','15K'][j],w-53,y,38,'#ffbd73','right')
  }
  stamp(c,'G A N G    M E L A T I',w/2,543,23,'#89f5e9','center')
 })
 art.chair=tex(240,84,(c,w,h)=>{
  fill(c,0,0,w,h,'#111329');stamp(c,'S / N',120,44,50,'#b2c3ee','center',201,'italic 900')
 })
 art.shop=label('TECH   /   LAB','#1a1935','#73e7ff',640,104)
 art.out=label('KELUAR    ›    TAMAN','#111730','#82efe0')
 art.mat=label('G A N G     M E L A T I','#18192c','#9399ce')
 art.numbers=seats.map((_,i)=>label(pcno(i),'#121528',i<2?'#82eeff':'#cfb6ff',240,72))
 art.wait=label('SLOT   +','#151833','#8591b3')
 art.wallpaper=art.arcade
 art.cup=tex(128,128,(c,w,h)=>{fill(c,0,0,w,h,'#1a243b');sunset(c,64,64,51)})
 art.deskMat=tex(768,386,(c,w,h)=>{
  fill(c,0,0,w,h,tint(c,0,0,w,h,['#242342','#161724','#242035']))
  for(let i=0;i<26;i++)strokePath(c,[[0,300+i*10],[200,138+i*10],[591,223+i*11],[765,61+i*8]],'#64568559',2)
  haze(c,382,140,340,156,'#6931ec55');haze(c,353,300,264,110,'#050614de')
 })
 loungeArt()
}
