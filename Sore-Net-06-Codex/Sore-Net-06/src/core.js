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
 const minute=(13*60+Math.floor(s.elapsed*60/22)-660)%900+660
 const hour=Math.floor(minute/60)
 const rush=hour>=13&&hour<16||hour>=20
 return {hour:hour%24,clock:String(hour%24).padStart(2,'0')+'.'+String(minute%60).padStart(2,'0'),
   day:1+Math.floor((s.elapsed/22+2)/15),rush,night:hour>=19,
   label:hour>=20?'Begadang':hour>=19?'Malam':hour>=16?'Sore':hour>=13?'Pulang sekolah':'Siang'}
}
const canPlay=s=>s.ps.parts.length===5&&!s.ps.broken&&s.ps.left===0
function ready(p){return p.id===-1&&!p.fault&&!p.parts.includes(-1)}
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
 const watts=m.missing||p.fault?0:loaded?m.draw:Math.round(m.draw*.24)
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
function addCash(s,v){s.cash+=v;s.peak=Math.max(s.cash,s.peak)}
function pcChoice(s,id){
 const open=s.pcs.map((p,i)=>({i,p,level:equipment(p).tier})).filter(o=>ready(o.p))
 if(open.some(o=>o.i===s.chosen))return s.chosen
 const demand=id%3===1?0:2
 return open.sort((a,b)=>Math.abs(a.level-demand)-Math.abs(b.level-demand))[0]?.i??-1
}
function order(s){
 const id=s.served+s.lost,who=guests[id%guests.length],regular=s.visits[id%guests.length]>0
 if(s.ps.due&&canPlay(s))return {id,who,regular,pair:true,item:'Bola berdua • 2 stik',hours:1,price:12000,paid:20000,i:-1}
 const i=pcChoice(s,id),tier=i<0?1:equipment(s.pcs[i]).tier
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
}
function exitGuest(s,id,x,z,pad=false,skip=false){
 s.exits.push({id,x,z,t:0,pad,skip})
}
function charge(s,id,change,automatic=false){
 const o=order(s),i=o.i
 if(id!==o.id||s.arrive>0||automatic!==s.auto||automatic&&!s.hired[0])return {ok:false,msg:'Pesanan sudah berganti.'}
 if(i<0&&!o.pair)return {ok:false,msg:'Belum ada PC siap pakai.'}
 if(change!==o.paid-o.price)return {ok:false,msg:change>o.paid-o.price?'Kembalian berlebih. Kurangi uangnya.':'Kembalian kurang. Coba hitung lagi.'}
 const wage=automatic?staff[0].wage:0
 addCash(s,o.price-wage);s.wages+=wage;s.earned+=o.price
 if(o.pair){
  Object.assign(s.ps,{id,left:37,age:0,due:false,step:0})
 }else{
  const p=s.pcs[i]
  p.paste=Math.max(0,(p.paste??100)-11)
  p.dust=p.dust.map((n,j)=>Math.min(100,n+[22,12,21,13,16][j]))
  p.power=4.2
  Object.assign(p,{id,left:o.hours*22+5,hoursAtStart:o.hours*22+5,age:0,ask:false,extended:false,serviced:false,uses:p.uses+1})
  if(s.ps.parts.length===5&&(s.served+1)%3===0)s.ps.due=true
 }
 if(!automatic)s.own++
 s.visits[id%guests.length]++
 s.rep=Math.min(100,s.rep+(o.regular?2:1));s.served++;s.clockOn=true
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
 if(automatic){addCash(s,-1000);s.wages+=1000}
 Object.assign(p,{id:-1,left:0,ask:false,age:0})
 s.cleaned++;s.janitor=0;return true
}
function dirty(s){return s.pcs.findIndex(p=>p.id>=0&&!p.left)}
function extendSession(s,i){
 const p=s.pcs[i]
 if(!p||!p.ask||p.fault||!p.left||p.extended)return false
 p.left+=22;p.ask=false;p.extended=true
 const extra=equipment(p).rate
 s.earned+=extra;s.extensions++;addCash(s,extra);s.rep=Math.min(100,s.rep+1)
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
 if(i>=6||i>s.pcs.length||i<s.pcs.length&&s.pcs[i].id!==-1)return false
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
   else{addCash(s,-unit(14));s.spent+=unit(14)}
   s.stock[12+old]++;p.parts[4]=2;p.limited=false
  }else p.limited=true
 }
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
 if(++p.step===3){p.step=0;p.broken=0;s.repairs++}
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
 s.bonus|=1<<i;addCash(s,m[3]);return true
}
// During tender counting only locomotion advances. No rent, queue or wages advance.
function animate(s,dt){
 for(const p of [...s.pcs,s.ps])if(p.left>0)p.age=Math.min(5,p.age+dt)
 for(const p of s.pcs)if(p.power>0)p.power=Math.max(0,p.power-dt)
 for(const e of s.exits)e.t+=dt
 if(s.exits.length)s.exits=s.exits.filter(e=>e.t<4.85)
 s.entry=Math.min(4,s.entry+dt)
}
function tick(s,dt){
 animate(s,dt)
 if(!s.clockOn)return null
 s.elapsed+=dt
 const prev=s.arrive
 s.arrive=Math.max(0,s.arrive-dt)
 let result=null
 if(!s.arrive){
  if(prev>0&&s.chosen<0)s.chosen=order(s).i
  s.ageInLine+=dt;s.patience=Math.max(0,s.patience-dt)
  if(!s.patience){
   const o=order(s);exitGuest(s,o.id,0,1.47,false,true)
   if(o.pair)exitGuest(s,o.id+31,.71,1.7,false,true)
   s.lost++;s.rep=Math.max(0,s.rep-3);lineNext(s)
   result={msg:o.who+' pergi • terlalu lama menunggu'}
  }
 }
 s.pcs.forEach((p,i)=>{
  if(!p.left||p.fault)return
  p.left=Math.max(0,p.left-dt)
  const m=equipment(p)
  if(m.weak&&p.age>=5&&p.left<p.hoursAtStart-6)p.fault='PSU'
  if(!m.weak&&(p.uses%5===0||p.dust[0]===100||p.dust[2]===100)&&p.age>=5&&p.left<p.hoursAtStart-9&&!p.serviced)p.fault='Panas'
  if(p.fault){p.serviced=true;result={msg:pcno(i)+' mati • '+p.fault+' • buka Layanan PC'};return}
  if(p.left>0&&p.left<=12&&p.id%3===0&&!p.extended)p.ask=true
  if(!p.left){p.ask=false;exitGuest(s,p.id,seats[i][0],seats[i][1]-1.06)}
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
  s.janitor=Math.min(5,s.janitor+dt)
  if(s.janitor>=5&&clean(s,dirty(s),true))result={ok:true,msg:'Bimo merapikan meja • −Rp1.000'}
 }
 if(s.auto&&s.arrive===0&&(vacancy(s)>=0||order(s).pair)){
  s.autoTime+=dt
  if(s.autoTime>=5){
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
 if(!str||str.length>18000)return invalid
 try{
  let s=JSON.parse(str)
  const num=n=>Number.isFinite(n)&&n>=0&&n<1e12, int=n=>num(n)&&Number.isSafeInteger(n)
  if(![2,3,4].includes(s.v)||![s.cash,s.peak,s.served,s.own,s.wages,s.cleaned].every(int)||s.peak<s.cash||s.own>s.served||
   !Array.isArray(s.pcs)||s.pcs.length<4||s.pcs.length>6||!s.pcs.every(p=>((p.id===-1&&p.left===0)||(int(p.id)&&p.id<s.served+(s.lost||0)&&num(p.left)&&p.left<=94)))||
   !Array.isArray(s.hired)||s.hired.length!==2||!s.hired.every(x=>typeof x==='boolean')||typeof s.auto!=='boolean'||
   s.auto&&!s.hired[0]||![s.autoTime,s.arrive,s.janitor].every(num)||s.arrive>7||s.autoTime>5||s.janitor>5)return invalid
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
    (s.gap!==undefined&&(!num(s.gap)||s.gap>7))||
    !s.pcs.every(p=>num(p.age)&&(!p.left||num(p.hoursAtStart)))||
    !Array.isArray(ps.parts)||!ps.parts.every(i=>int(i)&&i<5)||new Set(ps.parts).size!==ps.parts.length||
    ![0,1,2].includes(ps.step)||![0,1,2].includes(ps.broken)||!Array.isArray(s.exits)||
    !s.exits.every(e=>num(e.t)&&int(e.id)&&Number.isFinite(e.x)&&Number.isFinite(e.z))||
    !Array.isArray(s.assembly.parts)||s.assembly.parts.length>5||!s.assembly.parts.every(i=>[0,1,2].includes(i))||
    !Number.isInteger(s.assembly.at)||s.assembly.at< -1||s.assembly.at>5)return invalid
  migrate(s)
  if(!s.pcs.every(p=>(p.paste===undefined||int(p.paste)&&p.paste<=100)&&
    (p.cabled===undefined||typeof p.cabled==='boolean')&&num(p.power)&&p.power<=4.2&&Array.isArray(p.dust)&&p.dust.length===5&&p.dust.every(n=>int(n)&&n<=100))||!int(s.spent)||![s.stock,s.cart].every((a,i)=>Array.isArray(a)&&a.length===15&&a.every(n=>int(n)&&n<=(i?99:10050))))return invalid
  return s
 }catch{return invalid}
}
export {matchState,telemetry,maintain,bundle,ready,canRemove,swapPart,equipment,polish,put,total,count,unit,checkout,undoBuild,fresh,rp,menus,seats,staff,clamp,order,charge,vacancy,dirty,hire,clean,tick,restore,period,part,boot,deployPC,spec,repairPC,buyPart,fixPad,claim,animate,extendSession,milestones}
