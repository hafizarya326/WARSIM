// All amounts in rupiah. Elapsed times in active seconds.
const menus=[
 ['Main 1 jam',1,5000,10000],['2 jam + es teh',2,13000,20000],
 ['Paket 3 jam',3,15000,50000],['1 jam + mi rebus',1,12000,20000],
 ['2 jam + mi rebus',2,17000,20000],['Paket 2 jam',2,10000,50000],
 ['1 jam + es teh',1,8000,10000],['3 jam + es teh',3,18000,50000],
 ['Paket 2 jam',2,10000,10000],['3 jam + mi rebus',3,22000,50000]
]
const guests=['Raka','Ayu','Reza','Nisa','Bagas','Fitri','Dimas','Tari','Ardi','Mila','Beni','Rini']
const bills=[1000,2000,5000,10000,20000,50000]
const seats=[[-4.45,5.3],[-2.31,5.3],[2.31,5.3],[4.45,5.3],[-2.55,8.62],[2.55,8.62]]
const staff=[{name:'Dini',role:'Kasir',unlock:60000,fee:30000,wage:2000},{name:'Bimo',role:'Petugas kebersihan',unlock:125000,fee:45000,wage:1000}]
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const rp=n=>'Rp'+n.toLocaleString('id-ID')
const pcno=n=>'PC '+String(n+1).padStart(2,'0')
const types=['Hemat','Standar','Gaming'],rates=[4000,5000,8000]
const components=['CPU','RAM','VGA','SSD','PSU']
const hardware=[
 [['Duo 45',9,45],['Quad 65',13,65],['Hex 105',21,105]],
 [['4 GB',4],['8 GB',6],['16 GB',10]],
 [['Mini 30',8,30],['Plus 80',12,80],['Pro 185',22,185]],
 [['128 GB',5],['256 GB',7],['512 GB',12]],
 [['150 W',4,150],['240 W',7,240],['400 W',10,400]]
]
const kit=[['Konsol',60000],['TV',45000],['Stik 1',12000],['Stik 2',12000],['Bola Gang',16000]]
const spot={bench:[-4.56,9.48],ps:[4.57,9.47]}
const padSeats=[[4.135,10.23],[5.012,10.23]]
const spec=parts=>{
 if(!Array.isArray(parts)||parts.length!==5||!parts.every(t=>[0,1,2].includes(t)))return null
 const bill=parts.reduce((n,v,i)=>n+hardware[i][v][1]*1000,0)
 const draw=48+hardware[0][parts[0]][2]+hardware[2][parts[2]][2], watts=hardware[4][parts[4]][2]
 const tier=Math.min(...parts.slice(0,4))
 return {bill,draw,watts,tier,rate:rates[tier],weak:watts<draw}
}
function machine(parts=[1,1,1,1,1]) {
 return {id:-1,left:0,age:0,dust:[0,0,0,0,0],power:0,parts:[...parts],fault:'',uses:0,extended:false,ask:false}
}
function fresh(){
 return {v:4,stock:bins(),cart:bins(),spent:0,cash:20000,peak:20000,served:0,own:0,pcs:Array.from({length:4},()=>machine()),
  hired:[false,false],auto:false,wages:0,cleaned:0,arrive:0,autoTime:0,janitor:0,
  visits:guests.map(()=>0),lost:0,elapsed:0,patience:65,entry:0,exits:[],rep:50,
  repairs:0,built:0,bonus:0,extensions:0,earned:0,chosen:-1,clockOn:false,
  ps:{parts:[],due:false,games:0,broken:0,step:0,id:-1,left:0,age:0},
  assembly:{at:-1,parts:[],post:false},priority:0,ageInLine:0}
}
function period(s){
 if(s.biz)return calendar(s)
 const minute=(13*60+Math.floor(s.elapsed*60/22)-660)%900+660
 const hour=Math.floor(minute/60)
 const rush=hour>=13&&hour<16||hour>=20
 return {hour:hour%24,clock:String(hour%24).padStart(2,'0')+'.'+String(minute%60).padStart(2,'0'),
   day:1+Math.floor((s.elapsed/22+2)/15),rush,night:hour>=19,
   label:hour>=20?'Begadang':hour>=19?'Malam':hour>=16?'Sore':hour>=13?'Pulang sekolah':'Siang'}
}
const canPlay=s=>s.ps.parts.length===5&&!s.ps.broken&&s.ps.left===0&&(!s.biz||s.biz.switches.console)
function ready(p){return !p.off&&p.id===-1&&!p.fault&&!p.parts.includes(-1)}
function vacancy(s){return s.pcs.findIndex(ready)}
function equipment(p){
 const full=spec(p.parts)
 if(p.limited&&full?.weak)return {...full,tier:0,rate:rates[0],weak:false,limited:true,draw:123}
 return full||{rate:0,tier:Math.min(...p.parts.slice(0,4).filter(v=>v>=0),2),missing:true,weak:false}
}
// Optional v4 maintenance fields. Legacy machines start with fresh compound.
function telemetry(p,testing=false){
 const m=equipment(p),dust=Math.max(p.dust[0],p.dust[2]),paste=p.paste??100
 const loaded=!!p.left||testing||p.power>0
 const watts=m.missing||p.fault||p.off?0:loaded?m.draw:Math.round(m.draw*.24)
 const heat=watts?Math.round(29+watts*.084+dust*.16+(100-paste)*.135+(p.cabled?0:5)):27
 return {watts,paste,temperature:p.fault==='Panas'?96:heat}
}
function maintain(p,task){
 if(!p||p.id!==-1||p.fault)return false
 if(task==='paste'&&p.parts[0]>=0){p.paste=100;return true}
 if(task==='cables'&&p.parts[4]>=0&&!p.cabled){p.cabled=true;return true}
 return false
}
// Every match is reconstructed from its rental clock. The service and checkout
// pauses freeze the ball, score and both players together, even across reloads.
const goalsAt=[12.4,22.6,33.7]
function matchState(t,games=0){
 const winner=games%2,scorers=[winner,1-winner,winner]
 const score=[0,0]
 let goal=-1,age=Infinity
 for(let k=0;k<goalsAt.length;k++)if(t>=goalsAt[k]){
  goal=scorers[k];score[goal]++;age=t-goalsAt[k]
 }
 const leg=Math.min(2,score[0]+score[1]-(age<2.1?1:0))
 const start=leg?goalsAt[leg-1]+2.1:5
 const progress=clamp((t-start)/(goalsAt[leg]-start),0,1)
 const direction=scorers[leg]?-1:1
 const excitement=age<2.1?Math.min(1,age*5,(2.1-age)*2):0
 return {score,goal,age,leg,progress,direction,excitement,winner}
}
function canRemove(s,i){
 return s.pcs[i]?.id===-1&&s.pcs.some((p,j)=>i!==j&&!p.parts.includes(-1))
}
function swapPart(s,i,j,t){
 const p=s.pcs[i]
 if(!p||p.id!==-1||!Number.isInteger(j)||j<0||j>4||![-1,0,1,2].includes(t))return false
 const old=p.parts[j]
 if(old===t||t<0&&!canRemove(s,i)||t>=0&&!s.stock[j*3+t])return false
 if(old!==-1)s.stock[j*3+old]++
 if(t!==-1)s.stock[j*3+t]--
 if(j===0)p.paste=100
 if(j===4||j===2)p.cabled=false
 p.parts[j]=t;p.dust[j]=0;if(j===4||j===0||j===2)p.limited=false;p.power=ready(p)?4.2:0
 if(ready(p))s.chosen=i
 else if(i===s.chosen)s.chosen=-1
 return true
}
function polish(s,i,j){
 const p=s.pcs[i]
 if(!p||p.id!==-1||!Number.isInteger(j)||j<0||j>4||p.parts[j]===-1)return false
 p.dust[j]=0
 return true
}
function addCash(s,v,category='investment'){
 if(s.biz&&category)s.biz.today[category]+=Math.abs(v)
 s.cash+=v;s.peak=Math.max(s.cash,s.peak)
}
function pcChoice(s,id){
 const open=s.pcs.map((p,i)=>({i,p,level:equipment(p).tier})).filter(o=>ready(o.p))
 if(open.some(o=>o.i===s.chosen))return s.chosen
 const demand=id%3===1?0:2
 if(s.biz&&id>=4){
  const preferred=open.filter(o=>o.level===demand)
  const list=preferred.length?preferred:open
  return list[id%list.length]?.i??-1
 }
 return open.sort((a,b)=>Math.abs(a.level-demand)-Math.abs(b.level-demand))[0]?.i??-1
}
function order(s){
 const id=s.served+s.lost,who=guests[id%guests.length],regular=s.visits[id%guests.length]>0
 if(s.ps.due&&canPlay(s))return {id,who,regular,pair:true,item:'Bola berdua • 2 stik',hours:1,price:12000,paid:20000,i:-1}
 const i=pcChoice(s,id),tier=i<0?1:equipment(s.pcs[i]).tier
 if(s.biz&&id>=4)return businessOrder(s,id,i,tier,who,regular)
 let [item,hours,base,tender]=menus[id%menus.length]
 if(period(s).label==='Begadang'){hours=3;item='Begadang 3 jam';base=15000;tender=50000}
 else if(tier===0)item='Tugas '+hours+' jam'+(base-5000*hours===3000?' + es teh':base>5000*hours?' + mi':'')
 else if(tier===2)item='Mabar '+hours+' jam'+(base-5000*hours===3000?' + es teh':base>5000*hours?' + mi':'')
 const price=base+(rates[tier]-5000)*hours
 const paid=tender>=price?tender:bills.find(n=>n>=price)
 return {id,who,regular,pair:false,item,hours,price,paid,i,tier}
}
function lineNext(s){
 const p=period(s)
 s.arrive=p.rush?4.2:6.6;s.gap=s.arrive;s.autoTime=0;s.entry=0;s.ageInLine=0;s.chosen=-1
 s.patience=(p.rush?29:46)+(s.visits[(s.served+s.lost)%guests.length]?12:0)
 if(s.biz){
  s.biz.mistake=false
  if(s.served+s.lost>=4){
   const speed=(.68+s.rep*.006)*(p.weekend?1.22:1)*(owns(s,'sign')?1.12:1)*(s.biz.event?1.45:1)
   s.arrive=s.gap=clamp(p.gap/speed,3.5,18)
   s.patience+=owns(s,'waiting')?6:0
  }
 }
}
function exitGuest(s,id,x,z,pad=false,skip=false){
 s.exits.push({id,x,z,t:0,pad,skip})
}
function charge(s,id,change,automatic=false){
 if(!isOpen(s))return {ok:false,msg:'Warnet tutup.'}
 const o=order(s),i=o.i
 if(id!==o.id||s.arrive>0||automatic!==s.auto||automatic&&!s.hired[0])return {ok:false,msg:'Pesanan sudah berganti.'}
 if(i<0&&!o.pair)return {ok:false,msg:'Belum ada PC siap pakai.'}
 if(change!==o.paid-o.price){
  if(s.biz)s.biz.mistake=true
  return {ok:false,msg:change>o.paid-o.price?'Kembalian berlebih. Kurangi uangnya.':'Kembalian kurang. Coba hitung lagi.'}
 }
 const wage=automatic?staff[0].wage:0
 if(s.biz)recordSale(s,o,wage)
 addCash(s,o.price-wage,null);s.wages+=wage;s.earned+=o.price
 if(o.pair){
  Object.assign(s.ps,{id,left:37,age:0,due:false,step:0})
 }else{
  const p=s.pcs[i]
  p.paste=Math.max(0,(p.paste??100)-11)
  p.dust=p.dust.map((n,j)=>Math.min(100,n+[22,12,21,13,16][j]))
  p.power=4.2
  Object.assign(p,{id,left:o.hours*22+5,hoursAtStart:o.hours*22+5,age:0,ask:false,extended:false,serviced:false,uses:p.uses+1})
  if(i>=6){p.left+=8;p.hoursAtStart+=8}
  if(s.ps.parts.length===5&&(s.served+1)%3===0)s.ps.due=true
 }
 if(!automatic)s.own++
 s.visits[id%guests.length]++
 if(!s.biz)s.rep=Math.min(100,s.rep+(o.regular?2:1))
 s.served++;s.clockOn=true
 if(s.biz)promote(s)
 lineNext(s)
 return {ok:true,msg:(automatic?'Dini • ':'')+o.who+' • '+(o.pair?'PS':pcno(i))+'  +'+rp(o.price-wage),i,id}
}
function hire(s,i){
 const a=staff[i]
 if(!a||s.hired[i]||s.peak<a.unlock||s.cash<a.fee)return false
 s.hired[i]=true;addCash(s,-a.fee);if(i===0)s.auto=true
 return true
}
function clean(s,i,automatic=false){
 const p=s.pcs[i]
 if(!p||p.id<0||p.left>0||automatic&&(!s.hired[1]||s.cash<1000))return false
 if(automatic){addCash(s,-1000,'salary');s.wages+=1000;if(s.biz)s.biz.xp[1]++}
 if(s.biz)accrue(s,'care',owns(s,'desk')?50:100)
 Object.assign(p,{id:-1,left:0,ask:false,age:0})
 s.cleaned++;s.janitor=0;return true
}
function dirty(s){return s.pcs.findIndex(p=>p.id>=0&&!p.left)}
function extendSession(s,i){
 const p=s.pcs[i]
 if(!p||!p.ask||p.fault||!p.left||p.extended)return false
 p.left+=22;p.ask=false;p.extended=true
 const extra=equipment(p).rate
 s.earned+=extra;s.extensions++;addCash(s,extra,'pc');s.rep=Math.min(100,s.rep+1)
 if(s.biz)s.biz.today.devices[i]+=extra
 return true
}
const bins=()=>Array(15).fill(0)
const unit=k=>hardware[Math.floor(k/3)][k%3][1]*1000
const total=a=>a.reduce((n,b,k)=>n+unit(k)*b,0)
const count=a=>a.reduce((n,q)=>n+q,0)
function put(s,k,n){
 if(!Number.isInteger(k)||k<0||k>=15||!Number.isInteger(n)||s.cart[k]+n<0||s.cart[k]+n>99)return false
 s.cart[k]+=n;return true
}
function bundle(s,t){
 if(![0,1,2].includes(t)||components.some((_,j)=>s.cart[3*j+t]>=99))return false
 components.forEach((_,j)=>put(s,3*j+t,1));return true
}
function checkout(s){
 const cash=total(s.cart)
 if(!cash||s.cash<cash||s.cart.some((n,i)=>n+s.stock[i]>9999))return false
 addCash(s,-cash);s.spent+=cash
 s.stock=s.stock.map((n,i)=>n+s.cart[i]);s.cart=bins()
 return true
}
function undoBuild(s,all=false){
 const a=s.assembly
 if(!a.parts.length)return false
 do{const t=a.parts.pop();s.stock[a.parts.length*3+t]++}while(all&&a.parts.length)
 a.post=false;return true
}
function part(s,t){
 const a=s.assembly
 if(a.parts.length>=5||![0,1,2].includes(t))return false
 const k=a.parts.length*3+t
 if(!s.stock[k])return false
 s.stock[k]--;a.parts.push(t);a.post=false;return true
}
function boot(s){
 const a=s.assembly,m=spec(a.parts)
 if(!m)return false
 a.post=true;return m
}
function deployPC(s){
 const a=s.assembly,m=spec(a.parts)
 if(!a.post||!m)return false
 const i=a.at<0?s.pcs.length:a.at
 if(i>=capacityOf(s)||i>s.pcs.length||i<s.pcs.length&&s.pcs[i].id!==-1)return false
 if(s.pcs[i])s.pcs[i].parts.forEach((t,j)=>{if(t!==-1)s.stock[j*3+t]++})
 s.built++;s.pcs[i]=machine(a.parts);s.pcs[i].power=4.2
 s.chosen=i;s.assembly={at:-1,parts:[],post:false};return true
}
function repairPC(s,i){
 const p=s.pcs[i]
 if(!p?.fault)return false
 if(p.fault==='PSU'){
  const old=p.parts[4]
  if(s.stock[14]||s.cash>=unit(14)){
   if(s.stock[14])s.stock[14]--
   else{
    addCash(s,-unit(14),'care');s.spent+=unit(14)
    if(s.biz)s.biz.today.devices[i]-=unit(14)
   }
   s.stock[12+old]++;p.parts[4]=2;p.limited=false
  }else p.limited=true
 }
 if(s.biz&&s.cash>=700){addCash(s,-700,'care');s.biz.today.devices[i]-=700}
 p.fault='';p.power=4.2;p.dust.fill(0);s.repairs++;return true
}
function buyPart(s,i){
 if(!Number.isInteger(i)||!kit[i]||s.ps.parts.includes(i)||s.cash<kit[i][1])return false
 s.ps.parts.push(i);addCash(s,-kit[i][1])
 if(s.ps.parts.length===5)s.ps.due=true
 return true
}
function fixPad(s,step){
 const p=s.ps
 if(!p.broken||p.step!==step)return false
 if(++p.step===3){
  if(s.biz&&s.cash>=600){addCash(s,-600,'care');s.biz.today.devices[10]-=600}
  p.step=0;p.broken=0;s.repairs++
 }
 return true
}
function milestones(s){
 return [
  ['Operator baru',s.own,4,5000],['PC rakitan pertama',s.built,1,10000],
  ['Lima pelanggan kembali',s.visits.filter(v=>v>1).length,5,20000],
  ['Liga di Gang Melati',s.ps.games,3,25000],
  ['Teknisi andalan',s.repairs,5,35000],
  ['Jam tambahan',s.extensions,4,40000],
  ['Warnet juara',Math.min(s.ps.games,s.served/5|0),10,60000]
 ]
}
function claim(s,i){
 const m=milestones(s)[i]
 if(!m||m[1]<m[2]||(s.bonus&(1<<i)))return false
 s.bonus|=1<<i;addCash(s,m[3],'other');return true
}
// During tender counting only locomotion advances. No rent, queue or wages advance.
function animate(s,dt){
 for(const [i,p] of s.pcs.entries())if(p.left>0)p.age=Math.min(i>=6?13:5,p.age+dt)
 if(s.ps.left>0)s.ps.age=Math.min(5,s.ps.age+dt)
 for(const p of s.pcs)if(p.power>0)p.power=Math.max(0,p.power-dt)
 for(const e of s.exits)e.t+=dt
 if(s.exits.length)s.exits=s.exits.filter(e=>e.t<(e.upper?12:4.85))
 s.entry=Math.min(4,s.entry+dt)
}
function tick(s,dt){
 animate(s,dt)
 if(!s.clockOn&&s.biz&&s.auto)s.clockOn=true
 if(!s.clockOn)return null
 if(s.biz)advanceBusiness(s,dt)
 s.elapsed+=dt
 const open=isOpen(s)
 const prev=s.arrive
 if(open)s.arrive=Math.max(0,s.arrive-dt)
 let result=null
 if(open&&!s.arrive){
  if(prev>0&&s.chosen<0)s.chosen=order(s).i
  s.ageInLine+=dt;s.patience=Math.max(0,s.patience-dt)
  if(!s.patience){
   const o=order(s);exitGuest(s,o.id,0,1.47,false,true)
   if(o.pair)exitGuest(s,o.id+31,.71,1.7,false,true)
   if(s.biz){s.biz.today.lost++;review(s,o.who,24,'Pulang karena antrean terlalu lama.')}
   s.lost++;s.rep=Math.max(0,s.rep-3);lineNext(s)
   result={msg:o.who+' pergi • terlalu lama menunggu'}
  }
 }
 s.pcs.forEach((p,i)=>{
  if(!p.left||p.fault)return
  p.left=Math.max(0,p.left-dt)
  const m=equipment(p)
  if(m.weak&&p.age>=(i>=6?13:5)&&p.left<p.hoursAtStart-(i>=6?14:6))p.fault='PSU'
  if(!m.weak&&(p.uses%5===0||p.dust[0]===100||p.dust[2]===100)&&p.age>=(i>=6?13:5)&&p.left<p.hoursAtStart-(i>=6?17:9)&&!p.serviced)p.fault='Panas'
  if(p.fault){
   if(s.biz){review(s,guests[p.id%12],35,pcno(i)+' berhenti karena '+p.fault+'.');s.rep=Math.max(0,s.rep-1)}
   p.serviced=true;result={msg:pcno(i)+' mati • '+p.fault+' • buka Layanan PC'};return
  }
  if(p.left>0&&p.left<=12&&p.id%3===0&&!p.extended)p.ask=true
  if(!p.left){p.ask=false;exitGuest(s,p.id,deskAt(i)[0],deskAt(i)[1]-1.06);if(i>=6)s.exits.at(-1).upper=true}
 })
 const ps=s.ps
 if(ps.left>0&&!ps.broken){
  ps.left=Math.max(0,ps.left-dt)
  if(ps.left<21&&ps.games%2===1&&!ps.checked){
   ps.broken=1+((ps.games-1)/2%2);ps.checked=true;result={msg:'Stik '+ps.broken+' rusak • buka Pojok PS'}
  }
  if(!ps.left){
   padSeats.forEach(([x,z],i)=>exitGuest(s,ps.id+31*i,x,z,true))
   ps.id=-1;ps.games++;ps.checked=false;ps.due=true
   result={msg:'Pertandingan selesai • '+ps.games+' laga'}
  }
 }
 if(s.hired[1]&&dirty(s)>=0){
  s.janitor=Math.min(dirty(s)>=6?13:5,s.janitor+dt)
  if(s.janitor>=(dirty(s)>=6?13:5)-efficiency(s,1)&&clean(s,dirty(s),true))result={ok:true,msg:'Bimo merapikan meja • −Rp1.000'}
 }
 if(open&&s.auto&&s.arrive===0&&(vacancy(s)>=0||order(s).pair)){
  s.autoTime+=dt
  if(s.autoTime>=5-efficiency(s,0)){
   const o=order(s)
   result=charge(s,o.id,o.paid-o.price,true)
  }
 }
 return result
}
function migrate(s){
 if(s.v===4)return s
 for(const p of s.pcs){p.dust=[0,0,0,0,0];p.power=0}
 const legacy=s.assembly.parts
 s.v=4;s.spent=0;s.stock=bins();s.cart=bins()
 legacy.forEach((t,i)=>s.cart[i*3+t]++)
 s.assembly.parts=[];s.assembly.post=false
 return s
}
function restore(str,invalid=fresh()){
 if(!str||str.length>131072)return invalid
 try{
  let s=JSON.parse(str)
  if(s.biz!==undefined&&(s.v!==4||!validBusiness(s)))return invalid
  const num=n=>Number.isFinite(n)&&n>=0&&n<1e12, int=n=>num(n)&&Number.isSafeInteger(n)
  if(![2,3,4].includes(s.v)||![s.cash,s.peak,s.served,s.own,s.wages,s.cleaned].every(int)||s.peak<s.cash||s.own>s.served||
   !Array.isArray(s.pcs)||s.pcs.length<4||s.pcs.length>capacityOf(s)||!s.pcs.every(p=>((p.id===-1&&p.left===0)||(int(p.id)&&p.id<s.served+(s.lost||0)&&num(p.left)&&p.left<=94))&&(p.off===undefined||typeof p.off==='boolean'&&(!p.off||p.id===-1)))||
   !Array.isArray(s.hired)||s.hired.length!==2||!s.hired.every(x=>typeof x==='boolean')||typeof s.auto!=='boolean'||
   s.auto&&!s.hired[0]||![s.autoTime,s.arrive,s.janitor].every(num)||s.arrive>(s.biz?18:7)||s.autoTime>5||s.janitor>(s.biz?13:5))return invalid
  if(s.v===2){
   const out={...fresh(),...s,v:3,clockOn:s.served>0}
   out.visits=guests.map((_,i)=>Math.max(0,Math.ceil((s.served-i)/guests.length)))
   out.pcs=s.pcs.map(p=>({...machine(),id:p.id,left:p.left,age:5,uses:p.left?1:0,hoursAtStart:p.left}))
   // Run migrated data through the same checks as a current save before
   // offering to replace the active session with it.
   s=out
  }
  const ps=s.ps
  if(!s.pcs.some(p=>spec(p.parts))||!s.pcs.every(p=>(spec(p.parts)||s.v===4&&p.id===-1&&Array.isArray(p.parts)&&p.parts.length===5&&p.parts.every(t=>[-1,0,1,2].includes(t)))&&int(p.uses)&&num(p.age)&&['','PSU','Panas'].includes(p.fault))||
    !Array.isArray(s.visits)||s.visits.length!==guests.length||!s.visits.every(int)||
    ![s.lost,s.repairs,s.built,s.extensions,s.earned,s.rep,s.bonus,ps.games].every(int)||
    ![s.elapsed,s.patience,s.entry,s.ageInLine,ps.left,ps.age].every(num)||s.patience>65||ps.left>37||s.rep>100||s.bonus>127||
    !Number.isInteger(s.chosen)||s.chosen< -1||s.chosen>=s.pcs.length||typeof s.clockOn!=='boolean'||
    typeof ps.due!=='boolean'||typeof s.assembly.post!=='boolean'||
    (ps.left>0&&(!int(ps.id)||ps.parts.length!==5))||(ps.broken&&!ps.left)||(!ps.broken&&ps.step)||
    (s.gap!==undefined&&(!num(s.gap)||s.gap>(s.biz?18:7)))||
    !s.pcs.every(p=>num(p.age)&&(!p.left||num(p.hoursAtStart)))||
    !Array.isArray(ps.parts)||!ps.parts.every(i=>int(i)&&i<5)||new Set(ps.parts).size!==ps.parts.length||
    ![0,1,2].includes(ps.step)||![0,1,2].includes(ps.broken)||!Array.isArray(s.exits)||
    !s.exits.every(e=>num(e.t)&&int(e.id)&&Number.isFinite(e.x)&&Number.isFinite(e.z))||
    !Array.isArray(s.assembly.parts)||s.assembly.parts.length>5||!s.assembly.parts.every(i=>[0,1,2].includes(i))||
    !Number.isInteger(s.assembly.at)||s.assembly.at< -1||s.assembly.at>=capacityOf(s))return invalid
  migrate(s)
  if(!s.pcs.every(p=>(p.paste===undefined||int(p.paste)&&p.paste<=100)&&
    (p.cabled===undefined||typeof p.cabled==='boolean')&&num(p.power)&&p.power<=4.2&&Array.isArray(p.dust)&&p.dust.length===5&&p.dust.every(n=>int(n)&&n<=100))||!int(s.spent)||![s.stock,s.cart].every((a,i)=>Array.isArray(a)&&a.length===15&&a.every(n=>int(n)&&n<=(i?99:10050))))return invalid
  return s
 }catch{return invalid}
}
export {matchState,telemetry,maintain,bundle,ready,canRemove,swapPart,equipment,polish,put,total,count,unit,checkout,undoBuild,fresh,rp,menus,seats,staff,clamp,order,charge,vacancy,dirty,hire,clean,tick,restore,period,part,boot,deployPC,spec,repairPC,buyPart,fixPad,claim,animate,extendSession,milestones}

// Optional business ledger on save v4. Activated for live sessions only.
// The old tutorial, rendering fixtures and historical simulations stay isolated.
const upperSeats=[[-3.85,8.7],[-1.35,8.7],[1.35,8.7],[3.85,8.7]]
const deskAt=i=>i<6?seats[i]:upperSeats[i-6]
const owns=(s,k)=>!!s.biz?.owned.includes(k)
const capacityOf=s=>owns(s,'upper')?10:6
const plans=[
 ['Basic',30,3,92,12500],['Regular',75,5,95,24000],['Fast',150,8,97,44000],
 ['Pro',300,10,99,69000],['Enterprise',500,16,100,95000]
]
const renovations=[
 ['floor','Lantai parket',95000,1,'Jalur parket di lorong utama. Kenyamanan +2.'],
 ['wall','Dinding akustik',140000,2,'Panel peredam di sisi bar. Kenyamanan +2.'],
 ['ceiling','Plafon kisi',175000,2,'Kisi kayu melintang di atas kasir. Kenyamanan +2.'],
 ['lights','Lampu LED',125000,2,'Aksen mint, daya lampu turun dari 180 ke 75 W.'],
 ['furniture','Lemari bar',195000,2,'Tambahan lemari camilan. Peluang pesanan ekstra naik.'],
 ['desk','Meja laminasi',275000,3,'Lis meja tembaga. Biaya pembersihan turun 50%.'],
 ['chair','Kursi premium',390000,3,'Bantal leher premium. Kenyamanan +4.'],
 ['ac','AC inverter',320000,3,'Unit kedua yang hemat energi. Daya AC turun 300 W.'],
 ['fan','Kipas dinding',80000,1,'Kipas tambahan. Kenyamanan +2 saat kipas menyala.'],
 ['decor','Dekorasi neon',90000,2,'Instalasi garis senja di ruang tunggu. Kenyamanan +2.'],
 ['sign','Papan nama',230000,3,'Papan baru di fasad. Kedatangan 12% lebih cepat.'],
 ['waiting','Ruang tunggu',365000,4,'Bangku panjang tambahan. Toleransi antrean +6 detik.'],
 ['vip','Ruang VIP',780000,5,'Partisi privat PC 05–06. Pelanggan premium membayar ekstra Rp3.000/jam.'],
 ['upper','Lantai kedua',1800000,6,'Tangga luar di kiri pintu dan empat meja baru. Pasang PC lewat meja rakit.'],
 ['building','Beli bangunan',3400000,6,'Plakat kepemilikan. Bebas sewa Rp36.000 per hari.'],
 ['branch','Cabang Anggrek',4550000,8,'Ruang bersama Kos Anggrek dengan tiga PC dan Rini sebagai operator.']
]
const levels=['Warnet Rintisan','Warnet Gang Melati','Sore.net Gaming','Sore.net Arena','Sore.net Premium','Sore.net Center','Sore.net Esports','Sore.net Empire']
const weekdays=['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu']
function calendar(s,offset=0){
 const minute=780+Math.floor((s.elapsed+offset)*60/22+1e-7)
 const d=Math.floor(minute/1440),hour=Math.floor(minute/60)%24,weekend=d%7>=5
 const band=hour<6||hour>=23?4:hour<10?0:hour<14?1:hour<18?2:3
 return {day:d+1,week:1+Math.floor(d/7),weekday:weekdays[d%7],hour,weekend,band,
  clock:String(hour).padStart(2,'0')+'.'+String(minute%60).padStart(2,'0'),
  rush:band===2||band===3||weekend,night:hour>=18||hour<6,
  label:['Tugas','Jam kerja','Pulang sekolah','Mabar','Begadang'][band],gap:[11,8,5.5,5,9][band]}
}
function isOpen(s,when){
 return !s.biz||(!s.biz.closed&&(s.biz.night||(when||calendar(s)).band!==4))
}
function dayBook(s,day){
 return {day,start:s.cash,end:s.cash,rep:s.rep,finalRep:s.rep,pc:0,ps:0,food:0,drink:0,other:0,
  power:0,net:0,salary:0,supplies:0,care:0,rent:0,investment:0,resale:0,paid:0,clients:0,lost:0,
  busy:0,available:0,devices:Array(11).fill(0),branchGross:0,branchCost:0,branchCount:0}
}
const gross=r=>r.pc+r.ps+r.food+r.drink+r.other+r.branchGross
const expenses=r=>r.power+r.net+r.salary+r.supplies+r.care+r.rent+r.branchCost
const profit=r=>gross(r)-expenses(r)
const efficiency=(s,i)=>s.biz?Math.min(.95,s.biz.xp[i]/75+(s.biz.bonus[i]>0?.4:0)):0
function startBusiness(s){
 if(s.biz)return s
 // Translate the old 15-hour day while preserving the old opening date and hour.
 const old=period(s)
 s.elapsed=((old.day-1)*24+old.hour+(old.hour<2?24:0)-13)*22+s.elapsed%22
 s.biz={version:1,level:1,owned:[],plan:0,closed:false,night:old.hour<6||old.hour>=23,
  switches:{ac:true,fan:true,lights:true,console:true,bar:true},wear:{ac:0,router:0},
  xp:[0,0],hours:[0,0],bonus:[0,0],debt:0,unpaid:0,fractions:{power:0,net:0,salary:0,rent:0,branchCost:0},
  today:dayBook(s,calendar(s).day),history:[],snapshot:null,profit:0,satisfaction:75,reviews:[],
  event:0,events:0,held:0,job:0,mistake:false,branch:null}
 promote(s)
 return s
}
function requirements(s){
 const b=s.biz,net=b.profit+profit(b.today),q=Math.round(b.satisfaction)
 return [
  ['Empat pembayaran manual',s.own>=4],
  ['Reputasi 55 dan satu rakitan',s.rep>=55&&s.built>0],
  ['5 PC, Dini dan laba Rp600.000',s.pcs.length>=5&&s.hired[0]&&net>=600000],
  ['6 PC, 3 laga, kepuasan 68 dan laba Rp2 juta',s.pcs.length>=6&&s.ps.games>=3&&q>=68&&net>=2000000],
  ['VIP, 5 servis, reputasi 70 dan laba Rp4 juta',owns(s,'vip')&&s.rep>=70&&s.repairs>=5&&net>=4000000],
  ['8 PC, jaringan Fast atau lebih dan laba Rp7 juta',s.pcs.length>=8&&b.plan>=2&&net>=7000000],
  ['2 turnamen sukses, kepuasan 75 dan laba Rp12 juta',b.events>=2&&q>=75&&net>=12000000]
 ]
}
function promote(s){
 const b=s.biz
 if(b.level===8)return
 const goals=requirements(s)
 while(goals[b.level-1]?.[1])b.level++
}
function network(s){
 const b=s.biz,plan=plans[b.plan],users=s.pcs.filter(p=>p.left&&!p.fault).length+Number(!!s.ps.left)*2
 const capacity=Math.max(1,plan[2]-(b.wear.router>=80?2:0))
 return {users,capacity,score:clamp(plan[3]-Math.max(0,users-capacity)*13-(b.debt?20:0)-(b.wear.router>=80?10:0),10,100)}
}
function powerUsage(s,open=isOpen(s)){
 const b=s.biz,w=b.switches,playing=!!s.ps.left
 let pc=0,monitor=0
 for(const p of s.pcs){
  if(p.off||equipment(p).missing)continue
  const active=!!p.left&&!p.fault
  pc+=active?equipment(p).draw:p.fault?4:open?42:0
  monitor+=active?32:open?9:0
 }
 return {pc,monitor,console:playing?170:w.console&&open&&s.ps.parts.includes(0)?24:0,
  tv:playing?120:w.console&&open&&s.ps.parts.includes(1)?15:0,
  ac:w.ac&&open?(owns(s,'ac')?540:840)+(b.wear.ac>=80?220:0):0,
  fan:open&&w.fan?(owns(s,'fan')?85:45):0,lights:open&&w.lights?(owns(s,'lights')?75:180):0,router:open?32:8}
}
function comfort(s){
 const b=s.biz,w=b.switches
 return ['floor','wall','ceiling','decor'].filter(k=>owns(s,k)).length*2+(owns(s,'chair')?4:0)+
  (w.ac&&b.wear.ac<80?4:-6)+(w.fan&&owns(s,'fan')?2:0)+(w.lights?0:-7)
}
function businessOrder(s,id,i,tier,who,regular){
 const b=s.biz,p=calendar(s),premium=s.rep>=65&&id%4===0,repeat=regular&&s.rep>=40
 const hours=p.band===4?3:p.band===3||p.weekend?2:1+(id%3===0?1:0)
 const extra=b.switches.bar&&(id*37%100)<(s.rep*.6+(owns(s,'furniture')?20:0)+(repeat?8:0))?(id%2?3000:7000):0
 const vip=premium&&(i===4||i===5)&&owns(s,'vip')
 const price=hours*(rates[tier]+(vip?3000:premium?1000:0)) + extra+(b.event?2000:0)
 const item=(b.event?'Turnamen':vip?'VIP':premium?'Premium':p.label)+' '+hours+' jam'+(extra===3000?' + es teh':extra?' + mi':'')
 const paid=[10000,20000,50000,100000].find(n=>n>=price)
 return {id,who,regular:repeat,pair:false,item,hours,price,paid,i,tier,extra}
}
function accrue(s,key,cost){
 const b=s.biz
 if(!cost)return
 if(!Number.isInteger(cost)){
  cost+=b.fractions[key]
  b.fractions[key]=cost-Math.floor(cost)
  cost=Math.floor(cost)
 }
 b.today[key]+=cost;b.unpaid+=cost
}
function settle(s,final=false){
 const b=s.biz,paid=Math.min(s.cash,b.debt+b.unpaid)
 const rest=b.debt+b.unpaid-paid
 b.debt=final?rest:Math.max(0,b.debt-paid);b.unpaid=rest-b.debt
 s.cash-=paid;b.today.paid+=paid
 return paid
}
function review(s,who,score,text){
 const b=s.biz
 b.satisfaction=.82*b.satisfaction+.18*score
 b.reviews.unshift({who,score,text,day:b.today.day})
 b.reviews.length=Math.min(8,b.reviews.length)
}
function recordSale(s,o,wage){
 const b=s.biz,r=b.today,net=network(s),wait=s.ageInLine,mess=s.pcs.filter(p=>p.id>=0&&!p.left).length
 const extra=o.extra??(o.pair?0:o.price-rates[o.tier]*o.hours)
 const key=o.pair?'ps':'pc'
 r[key]+=o.price-extra;r.salary+=wage;r.clients+=o.pair?2:1
 r.devices[o.pair?10:o.i]+=o.price-extra-wage
 if(wage)b.xp[0]++
 if(extra){r[extra===3000?'drink':'food']+=extra;accrue(s,'supplies',extra===3000?1200:3200)}
 const friendly=wage?b.bonus[0]>0:!b.mistake&&wait<8
 const score=clamp(Math.round(78+comfort(s)+(friendly?5:0)+(o.tier||0)*3+(extra?3:0)-
  Math.min(30,wait*.85)-(100-net.score)*.56-mess*4-(b.mistake?14:0)-(b.switches.bar?0:5)),5,100)
 const text=b.mistake?'Kembalian sempat salah.':wait>15?'Menunggu lama di kasir.':net.users>net.capacity?'Koneksi melambat saat penuh.':
  mess?'Masih ada meja kotor.':comfort(s)<0?'Ruangan kurang nyaman.':!b.switches.bar?'Bar tutup.':extra?'Pesanan bar dilayani.':friendly?'Dilayani cepat dan ramah.':'Pembayaran selesai.'
 review(s,o.who,score,text)
 s.rep=clamp(s.rep+(score>=76?o.regular?2:1:score<55?-2:0),0,100)
 if(b.event)b.held++
}
function operateBranch(s,h,open){
 const b=s.biz,c=b.branch,r=b.today
 if(!c)return
 const work=open&&c.staff
 const cost=(900+Number(work)*3400+c.seats.filter(v=>v>0).length*380)*h
 accrue(s,'branchCost',cost)
 c.cost+=cost
 for(let j=0;j<3;j++)c.seats[j]=Math.max(0,c.seats[j]-h)
 if(!work)return
 c.next-=h
 if(c.next>0)return
 c.next=(c.premium?.95:.63)*(1.25-c.rep/200)
 const i=c.seats.indexOf(0)
 if(i<0){c.rep=Math.max(0,c.rep-2);c.lost++;return}
 c.seats[i]=1+c.served%2
 const total=c.seats[i]*(c.premium?8000:5000)
 c.served++;c.rep=Math.min(100,c.rep+1);c.gross+=total
 r.branchCount++;addCash(s,total,'branchGross')
}
function meter(s,seconds,p){
 const b=s.biz,h=seconds/22,r=b.today,open=isOpen(s,p),w=powerUsage(s,open)
 const watts=Object.values(w).reduce((a,v)=>a+v,0)
 accrue(s,'power',watts*h*1.1)
 accrue(s,'net',plans[b.plan][4]*h/24)
 if(!owns(s,'building'))accrue(s,'rent',36000*h/24)
 if(open){
  r.available+=s.pcs.length*seconds
  b.wear.router=Math.min(100,b.wear.router+h*.38)
  if(w.ac)b.wear.ac=Math.min(100,b.wear.ac+h*.58)
  for(let i=0;i<2;i++)if(s.hired[i]){
   const hours=b.hours[i],overtime=Math.max(0,hours+h-8)-Math.max(0,hours-8)
   accrue(s,'salary',h*480+overtime*240)
   b.hours[i]+=h;b.bonus[i]=Math.max(0,b.bonus[i]-h)
  }
 }
 for(const [i,pc] of s.pcs.entries())if(pc.left&&!pc.fault){
  if(open)r.busy+=seconds
  r.devices[i]-=(equipment(pc).draw+32)*h*1.1
 }
 if(s.ps.left)r.devices[10]-=290*h*1.1
 operateBranch(s,h,open)
 if(open&&b.event){
  b.event=Math.max(0,b.event-seconds)
  if(!b.event&&b.held>=3){b.events++;addCash(s,42000,'other');s.rep=Math.min(100,s.rep+2)}
 }
}
function snapshot(s){
 const r=s.biz.today
 return {...r,end:s.cash,finalRep:s.rep,devices:r.devices.map(Math.round)}
}
function advanceBusiness(s,dt){
 const b=s.biz
 let used=0
 while(used<dt-1e-10){
  const p=calendar(s,used),clock=13+(s.elapsed+used)/22
  const next=Math.floor(clock+1e-8)+1,span=Math.min(dt-used,(next-clock)*22)
  meter(s,span,p);used+=span
  if(Math.abs(clock+span/22-next)<1e-8){
   if(next%24===23&&!b.night)b.snapshot=snapshot(s)
   if(next%24===0){
    settle(s,true)
    const report=snapshot(s)
    b.history.unshift(report);if(b.history.length>28)b.history.pop()
    b.profit+=profit(report);b.today=dayBook(s,p.day+1);b.hours=[0,0]
    if(b.debt)s.rep=Math.max(0,s.rep-3)
   }
   promote(s)
  }
 }
 b.job=Math.max(0,b.job-dt)
}

function manage(s,action,key){
 const b=s.biz
 if(!b)return false
 const spend=(n,kind='investment')=>{
  if(s.cash<n)return false
  addCash(s,-n,kind);return true
 }
 if(action==='buy'){
  const u=renovations.find(v=>v[0]===key)
  if(!u||owns(s,key)||b.level<u[3]||b.debt||!spend(u[2]))return false
  b.owned.push(key)
  if(key==='branch')b.branch={staff:true,premium:false,seats:[0,0,0],rep:60,next:0,served:0,lost:0,gross:0,cost:0}
 }else if(action==='plan'){
  if(!Number.isInteger(key)||!plans[key]||key===b.plan)return false
  b.plan=key
 }else if(action==='toggle'){
  if(!Object.hasOwn(b.switches,key)||key==='console'&&s.ps.left)return false
  b.switches[key]=!b.switches[key]
 }else if(action==='power'){
  const p=s.pcs[key]
  if(!p||p.id>=0||equipment(p).missing)return false
  p.off=!p.off
 }else if(action==='branch'){
  if(!b.branch||!['premium','staff'].includes(key))return false
  b.branch[key]=!b.branch[key]
 }else if(action==='night')b.night=!b.night
 else if(action==='doors'){
  b.closed=!b.closed
  if(b.closed){s.clockOn=true;settle(s,true);b.snapshot=snapshot(s)}
  else if(calendar(s).band===4)b.night=true
 }else if(action==='pay')return !!settle(s)
 else if(action==='bonus'){
  if(!s.hired[key]||b.bonus[key]||!spend(4500,'salary'))return false
  b.bonus[key]=8
 }else if(action==='maintain'){
  if(!['ac','router'].includes(key)||b.wear[key]<20||!spend(key==='ac'?16000:9000,'care'))return false
  b.wear[key]=0
 }else if(action==='event'){
  if(b.level<7||s.rep<65||!isOpen(s)||b.event||!spend(30000,'care'))return false
  b.event=88;b.held=0
 }else if(action==='job'){
  if(b.job||s.cash>=10000)return false
  b.job=66;s.clockOn=true;addCash(s,5000,'other')
 }else if(action==='sell'){
  if(!Number.isInteger(key)||!s.stock[key])return false
  s.stock[key]--;addCash(s,unit(key)*.5,'resale')
 }else return false
 promote(s)
 return true
}
function validBusiness(s){
 const b=s.biz,int=v=>Number.isSafeInteger(v)&&v>=0&&v<1e12
 const num=(v,max=1e12)=>Number.isFinite(v)&&v>=0&&v<=max
 const array=(a,n,test)=>Array.isArray(a)&&a.length===n&&a.every(v=>test(v))
 const book=r=>r&&Object.keys(dayBook(s,1)).every(k=>k==='devices'?array(r[k],11,x=>num(Math.abs(x))&&typeof x==='number'):
  k==='busy'||k==='available'?num(r[k]):int(r[k]))
 if(!b||b.version!==1||!int(b.level)||b.level<1||b.level>8||!int(b.plan)||!plans[b.plan]||
  !Array.isArray(b.owned)||!b.owned.every(k=>renovations.some(u=>u[0]===k&&u[3]<=b.level))||new Set(b.owned).size!==b.owned.length||
  !book(b.today)||b.today.day!==calendar(s).day||!Array.isArray(b.history)||b.history.length>28||!b.history.every(book)||b.snapshot!==null&&!book(b.snapshot)||
  ![b.closed,b.night,b.mistake,...['ac','fan','lights','console','bar'].map(k=>b.switches[k])].every(x=>typeof x==='boolean')||
  !['ac','router'].every(k=>num(b.wear[k],100))||!['power','net','salary','rent','branchCost'].every(k=>num(b.fractions[k],1))||
  !array(b.xp,2,int)||!array(b.hours,2,x=>num(x,25))||!array(b.bonus,2,x=>num(x,8))||
  ![b.debt,b.unpaid,b.events,b.held].every(int)||!Number.isSafeInteger(b.profit)||!num(b.satisfaction,100)||!num(b.event,88)||!num(b.job,66)||
  !Array.isArray(b.reviews)||b.reviews.length>8||!b.reviews.every(v=>typeof v.who==='string'&&typeof v.text==='string'&&int(v.day)&&num(v.score,100)))return false
 const c=b.branch
 if(!owns(s,'branch'))return c===null
 return !!c&&typeof c.staff==='boolean'&&typeof c.premium==='boolean'&&array(c.seats,3,v=>num(v,2))&&num(c.rep,100)&&
  num(c.next,2)&&num(c.cost)&&[c.served,c.lost,c.gross].every(int)
}
export {startBusiness,manage,profit,expenses,gross,network,powerUsage,levels,requirements,renovations,plans,calendar,capacityOf,deskAt,isOpen,snapshot}
