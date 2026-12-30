const notes=['#f4cf9e','#abc6d2','#d9e9a0','#d1b7ed','#86dabc','#9cc8ef']
function decorArt(){
 art.fix=label('SERVIS','#ab3528',CREAM)
}
let invoice='',billTexture
function till(s){
 const o=order(s),str=o.who+o.item+o.price+o.pair+o.paid
 if(invoice!==str){
  invoice=str
  billTexture=tex(814,454,(c,w,h)=>{
   fill(c,0,0,w,h,'#12152c')
   haze(c,644,55,445,343,'#46378199')
   sunset(c,62,55,31)
   stamp(c,'SORE.NET',111,59,42,milk,'left',280,'italic 900')
   fill(c,570,31,207,53,'#212844',21);disc(c,600,57,9,acid)
   stamp(c,'KASIR  01',624,59,27,acid)
   fill(c,38,111,739,2,'#383659')
   stamp(c,o.who+'  ·  '+o.item,39,171,46,'#f8f4ff','left',705)
   stamp(c,rp(o.price),34,273,112,acid,'left',735)
   fill(c,38,356,739,2,'#383659')
   stamp(c,'Tunai',38,404,38,muted);stamp(c,rp(o.paid),771,404,41,gold,'right')
  })
 }
 sign(1.16,1.507,.434,1.009,.557,billTexture)
}
function workshopWorld(s){
 const x=-4.55
 table(x,11.06,2.35,1.13,.80)
 box(x,2.46,11.61,2.32,.47,.08,TEAL)
 sign(x,2.46,11.554,2.24,.40,art.shop)
 box(x,1.45,11.29,1.25,1.29,.36,INK)
 box(x,1.48,11.084,1.11,1.14,.065,'#365369')
 for(let i=0;i<5;i++){
  const piece=s.assembly.parts[i],h=i===2?.186:.136
  const r=piece===undefined?'#1b3444':[MINT,SUN,RED][piece]
  box(x,1.88-i*.211,10.997,i===0?.42:.943,h,.14,r)
 }
 box(x+.87,1.05,10.977,.31,.51,.39,NAVY)
 for(let i=0;i<3;i++)box(x+.87,1.18-.122*i,10.77,.2,.07,.04,[RED,CREAM,TEAL][i])
 for(let i=0;i<4;i++)box(x-.78,.855,10.71+i*.139,.49,.065,.08,i%2?SUN:TEAL)
 loungeWorld(s)
}
function bubble(x,y,z,msg,fill=milk){
 const pos=project(x,y,z)
 if(!pos||pos[0]<10||pos[0]>W-10||pos[1]<5||pos[1]>H-99)return
 const front=z===1.47&&zone()==='warnet',portrait=W<H*.94
 const size=H<515?12:14
 const w=Math.min(W*.64,Math.max(105,msg.length*(size*.51)+27))
 const right=front&&!portrait&&H>=615
 const left=front&&!portrait&&!right&&W>526
 const offset=right?focus*W/sw*.104+w*.5:left?-focus*W/sw*.224-w*.5:0
 const u=clamp(pos[0]+offset,w/2+8,W-w/2-8)
 const ty=left?Math.max(131,pos[1]+focus*W/sw*.143):front?(right?pos[1]+focus*W/sw*.12:pos[1]-42):pos[1]
 const v=clamp(ty,H<515?68:W<660?134:110,H-116)
 if(!right&&!left&&front&&v>pos[1]-32||right&&Math.abs(u-pos[0])<w/2+12||time<until||mode==='cash')return
 if(H<515&&right&&v<110&&u+w/2>W-147)return
 rect(u-w/2,v-15,w,35,'#0c263641',14);rect(u-w/2,v-17,w,33,fill,14)
 g.beginPath()
 if(right){g.moveTo(u-w/2+13,v-1);g.lineTo(u-w/2-10,v+11);g.lineTo(u-w/2+16,v+11)}
 else if(left){g.moveTo(u+w/2-13,v-3);g.lineTo(u+w/2+11,v+11);g.lineTo(u+w/2-16,v+11)}
 else{g.moveTo(u-8,v+13);g.lineTo(u,v+23);g.lineTo(u+7,v+13)}
 g.fillStyle=fill;g.fill()
 text(msg,u,v,size,deep,'center',w-18)
}
function chatting(s){
 if(zone()==='toko'&&camera.z<6.5&&time%12<4){bubble(24,2.035,1.61,count(s.cart)?'Sudah lengkap, Bang?':'Silakan cek rak dulu.');return}
 if(zone()!=='warnet')return
 const near=camera.z<.4,front=order(s)
 const loud=speakingUntil>time
 if(loud){
  const i=s.pcs.findIndex(p=>p.left>0&&p.age>=5)
  if(near||i<0)bubble(-.9,1.96,3.18,'Woi, curang!',gold)
  else bubble(seats[i][0],2.12,seats[i][1]-1.06,'Woi, curang!',gold)
 }else if(near&&s.arrive===0&&time%10<4.25){
  const msg=s.patience<9?'Bang, udah lama nih!':front.pair?'Dua stik ya, Bang!':front.regular?'Seperti biasa, Bang!':period(s).label==='Begadang'?'Paket begadang, Bang!':s.served===0?'Bang, satu jam ya!':'Masih ada yang kosong?'
  bubble(.08,2.026,1.47,msg)
 }
 if(!near){
  s.pcs.forEach((p,i)=>{
   if(!p.left||p.age<4.9)return
   const [x,z]=seats[i]
   const t=(time+i*1.9)%16
   if(p.fault||p.ask||t<2.15)bubble(x,2.183,z-1.05,p.fault?'Bang, PC mati!':p.ask?'Bang, tambah 1 jam!':i%2?'Ayo, serang!':'PC '+(i+1)+' nge-lag!',p.fault?peach:p.ask?gold:milk)
  })
  if(s.ps.left)bubble(4.5,1.89,10.24,s.ps.broken?'Stiknya macet, Bang!':'Oper ke kiri!',gold)
 }
}
