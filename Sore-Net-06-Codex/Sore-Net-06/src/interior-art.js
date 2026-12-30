// Original screen and print graphics for the cafe. Created once with the bundled typeface.
function silhouette(c,points,paint){
 c.beginPath()
 for(const p of points)c.lineTo(...p)
 c.closePath();c.fillStyle=paint;c.fill()
}
function landscape(c,w,h,dusk){
 fill(c,0,0,w,h,tint(c,0,0,0,h,dusk?['#271e53','#be5774','#ffb662','#38234d']:['#111634','#3356b0','#51d8de','#151630']))
 for(let i=0;i<64;i++)disc(c,w*(.5+.49*cos(i*31)),h*(.29+.27*sin(i*57)),i%4===0?1.8:1,'#edffff9a')
 const u=w*(dusk?.65:.36)
 haze(c,u,h*.46,w*.43,h*.41,dusk?'#ff814b99':'#27defc75')
 if(dusk)sunset(c,u,h*.46,w*.17)
 else{
  disc(c,u,h*.46,w*.17,'#a6ffff')
  disc(c,u+w*.05,h*.425,w*.148,'#3779c8')
  strokePath(c,[[u-w*.33,h*.56],[u+w*.33,h*.37]],'#a4faff',3)
 }
 for(let i=0;i<3;i++){
  const y=h*(.55+.078*i),hills=[[0,h]]
  for(let j=0;j<=21;j++)hills.push([j*w/21,y+h*(.08*sin(j*.79+i*4)+.04*cos(j*7.8))])
  silhouette(c,[...hills,[w,h]],(dusk?['#a24a66','#65315a','#211b40']:['#235b86','#1d3965','#131832'])[i])
 }
}
function racing(c,w,h){
 landscape(c,w,h,true)
 const mid=.39*w
 silhouette(c,[[mid-12,h*.65],[mid+12,h*.65],[w,h],[0,h]],'#614771')
 for(const n of [-1,1]){
  strokePath(c,[[mid+n*14,h*.65],[w*.5+n*w*.485,h]],'#ffbc81',4)
  for(let j=0;j<5;j++){
   const d=(j/5)**2,x=mid+d*(.11*w+n*w*.23)
   strokePath(c,[[x,h*(.65+.35*d)],[x+n*d*w*.04,h*(.65+.405*d)]],'#ffd6ad',1+d*6)
  }
 }
 const x=w*.5,y=h*.87
 silhouette(c,[[x-76,y],[x-48,y-29],[x+47,y-29],[x+76,y]],'#ae3554')
 silhouette(c,[[x-55,y-4],[x-37,y-24],[x+37,y-24],[x+55,y-4]],'#321936')
 fill(c,x-77,y-5,154,34,'#161329',9)
 for(const n of [-1,1]){
  fill(c,x+n*49-22,y,44,7,'#ff3c5b',2)
  fill(c,x+n*49-18,y+2,36,2,'#ffebae')
 }
 fill(c,x-14,y+8,28,10,CREAM)
 stamp(c,'02 / 08',18,26,23,milk);stamp(c,'168',w-21,h-35,35,CREAM,'right',91,'italic 900')
 stamp(c,'KM/J',w-21,h-12,13,peach,'right')
}
function platform(c,w,h){
 landscape(c,w,h,false)
 for(let i=0;i<5;i++){
  const x=i*108-10,y=211-28*sin(i*2)
  fill(c,x,y,83,h-y,'#101528')
  fill(c,x,y,83,6,acid)
  for(let k=0;k<3;k++)disc(c,x+13+k*25,y-46,6,gold)
  if(i===2){
   fill(c,x+19,y-21,22,21,RED);fill(c,x+22,y-36,19,16,CREAM)
   fill(c,x+34,y-32,4,6,inked);fill(c,x+17,y-39,27,7,RED)
  }
 }
 stamp(c,'◆  085',20,25,21,gold);stamp(c,'PULAU   03',w-21,25,19,milk,'right')
}
function workstation(c,w,h){
 fill(c,0,0,w,h,'#151929');fill(c,0,0,137,h,'#222840')
 fill(c,0,0,w,28,'#393d55');stamp(c,'Sore    /    Proyek kelas',13,15,13,milk)
 for(let i=0;i<10;i++){
  disc(c,15,47+i*18,4,i%3?amber:acid);fill(c,27,43+i*18,67+22*cos(i*3),5,'#859aba')
 }
 for(let i=0;i<19;i++){
  const x=158+13*(i%5),y=45+i*12
  fill(c,x,y,39,5,i%2?iris:peach);fill(c,x+45,y,88+65*cos(i*2),5,i%3?acid:milk)
 }
 fill(c,0,h-12,w,12,'#306fe0')
}
function interiorArt(){
 art.counterWood=tex(1408,302,(c,w,h)=>{
  c.beginPath();c.roundRect(0,0,w,h,h/2);c.clip()
  walnut(c,w,h)
 })
 art.counterWood.finish=finish.wood
 art.activities=[racing,platform,workstation].map(paint=>tex(512,288,paint))
 art.posters=[true,false].map(warm=>tex(416,640,(c,w,h)=>{
  landscape(c,w,h,warm)
  const col=warm?'#ffa269':acid
  stamp(c,'S O R E    /    P L A Y     +     0'+(warm?1:2),27,45,16,milk)
  stamp(c,warm?'JALUR':'ORBIT',20,121,91,milk,'left',w-48,'italic 900')
  stamp(c,warm?'S E N J A':'T I M U R',28,188,39,col)
  for(let j=0;j<12;j++){
   const y=479+1.14*j*j
   strokePath(c,[[0,y],[w,y]],warm?'#b05267':'#367394',2)
  }
  for(let j=-7;j<=7;j++)strokePath(c,[[197+j*2,479],[200+j*94,h]],col,1.4)
  if(warm){
   silhouette(c,[[187,465],[207,465],[w,640],[0,640]],'#342442')
   for(let j=0;j<5;j++)fill(c,195,483+j*j*8,2+j,6+j*4,CREAM)
  }else{
   silhouette(c,[[259,332],[227,471],[190,418],[133,403]],'#c9edff')
   silhouette(c,[[259,332],[190,418],[203,445]],'#3778af')
   strokePath(c,[[187,421],[64,518]],acid,6)
  }
  fill(c,0,576,w,64,'#121328')
  stamp(c,warm?'BALAP   /   LIGA SABTU':'AKSI   /   MISI BULAN',24,610,19,milk)
  sunset(c,369,608,18)
 }))
 art.acoustic=tex(512,416,(c,w,h)=>{
  const colors=['#454559','#303345','#24283b','#383747']
  for(let j=0;j<4;j++)for(let i=0;i<5;i++){
   const x=i*103,y=j*104,k=(i+2*j)%4
   fill(c,x,y,103,104,colors[k])
   const a=(i+j)%2?103:0
   silhouette(c,[[x,y],[x+103,y],[x+a,y+104]],colors[(k+1)%4])
   strokePath(c,[[x+1,y+102],[x+1,y+1],[x+101,y+1]],'#131528',3)
   strokePath(c,[[x+102-a,y+1],[x+a,y+103]],'#a2a3bc52',1.4)
   for(let t=7;t<101;t+=5)strokePath(c,[[x+t,y+3],[x+t,y+100]],'#0c10232b',2)
  }
 })
 art.acoustic.finish=finish.cloth
 art.price=tex(800,342,(c,w,h)=>{
  fill(c,0,0,w,h,'#101425')
  haze(c,76,56,390,275,'#c660382f')
  sunset(c,61,56,29);stamp(c,'TARIF   /   PER JAM',113,58,32,CREAM)
  stamp(c,'BAR',459,58,32,amber)
  for(let i=0;i<3;i++){
   const y=140+71*i
   fill(c,36,y-37,727,1,'#4e4955')
   stamp(c,types[i],36,y,29,milk)
   stamp(c,rp(rates[i]),372,y,29,acid,'right')
   stamp(c,['Es teh','Mi rebus','PS / laga'][i],459,y,29,milk)
   stamp(c,['3.000','7.000','12.000'][i],761,y,29,gold,'right')
  }
 })
 art.price.emits=true
 art.chill=label('S O R E     /     D I N G I N','#151931','#9df5ff',520,74)
 art.receipt=tex(144,208,(c,w,h)=>{
  fill(c,0,0,w,h,'#f5eddb');stamp(c,'SORE.NET',w/2,25,21,inked,'center')
  stamp(c,'STRUK  /  01',w/2,50,13,graphite,'center')
  for(let i=0;i<6;i++){
   fill(c,14,74+12*i,42+12*cos(i*4),4,'#676571');fill(c,93,74+12*i,35,4,'#595662')
  }
  for(let i=0;i<26;i++)fill(c,20+i*4,162,2+cos(i*3),29,graphite)
 })
 art.packs=['Kriuk','Kopi','Limo'].map((t,i)=>tex(108,152,(c,w,h)=>{
  fill(c,0,0,w,h,tint(c,0,0,w,0,[['#743126','#f68334','#ac3628'],['#291d2c','#975c45','#311c24'],['#164448','#57c3aa','#125054']][i]))
  for(let j=0;j<5;j++)strokePath(c,[[-5,j*13+13],[w+4,j*13+60]],'#ffefb842',4)
  stamp(c,t,51,64,35,'#fff3df','center',97,'italic 900')
  sunset(c,55,110,23)
  for(const y of [6,h-7])fill(c,0,y,w,2,'#ffffff55')
 }))
 art.glazing=tex(220,384,(c,w,h)=>{
  fill(c,0,0,w,h,tint(c,0,0,w,0,['#b7efff47','#5595cc14','#86c5fa28']))
  for(const x of [110,202])silhouette(c,[[x,0],[x+45,0],[x-156,h],[x-201,h]],'#cdfaff32')
 })
 art.bin=label('PILAH','#272c40','#f8c282',150,45)
 art.lounge=label('R U A N G     T U N G G U','#222239','#ffcb82',524,64)
}
