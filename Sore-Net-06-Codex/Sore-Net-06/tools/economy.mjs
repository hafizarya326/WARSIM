import fs from 'node:fs'
import assert from 'node:assert/strict'
const old=process.argv.includes('--before')
const legacy=fs.readFileSync('Sore-Net-07.html','utf8').split('// All amounts in rupiah.')[1].split('// Only the renderer reads')[0]
const api=old?Function('//'+legacy+'\nreturn {machine,fresh,order,charge,tick,clean,hire,repairPC,fixPad,extendSession,claim,bundle,checkout,part,boot,deployPC,buyPart,restore}')():await import('../src/core.js')
const seeds=[17,2026,48271],rows=[]
function run(cash,staff,size,seed,growth=false){
 let n=seed
 const random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 const s=api.fresh()
 s.cash=s.peak=cash
 while(s.pcs.length<size)s.pcs.push(old?api.machine():api.fresh().pcs[0])
 if(!old){
  api.startBusiness(s)
  if(size>6){s.biz.owned.push('upper');s.biz.level=6}
 }
 const rig=t=>{
  if(!api.bundle(s,t)||!api.checkout(s))throw Error('checkout')
  for(let i=0;i<5;i++)assert.ok(api.part(s,t))
  assert.ok(api.boot(s)&&api.deployPC(s))
 }
 let busy=0,capacity=0,awards=0,payback=null,goals=null,upgrades=null,empire=null,hireAt=null,next=0
 const levels=[0],horizon=growth?300:120
 for(let j=1;j<=horizon*300;j++){
  const t=j/5
  if(t>=next){
   next=t+1+random()*3
   for(const [i,p] of s.pcs.entries()){
    if(p.fault)api.repairPC(s,i)
    else if(!p.left&&p.id>=0&&!s.hired[1])api.clean(s,i)
    else if(growth&&p.ask)api.extendSession(s,i)
   }
   if(s.ps.broken)for(let i=0;i<3;i++)api.fixPad(s,i)
   if(!s.auto&&!s.arrive){
    const o=api.order(s)
    api.charge(s,o.id,o.paid-o.price)
   }
   if(staff&&s.own>=4){
    for(let i=0;i<2;i++)if(!s.hired[i])api.hire(s,i)
    if(s.hired[1])hireAt??=t
   }
   if(growth){
    for(let i=0;i<7;i++){
     const balance=s.cash
     if(api.claim(s,i))awards+=s.cash-balance
    }
    if(s.bonus===127)goals??=t
    if(s.hired[1]){
     if(s.pcs.length<(s.biz?.owned.includes('upper')?10:6)&&s.cash>95000)rig(2)
     else if(s.ps.parts.length<5&&s.cash>80000)api.buyPart(s,s.ps.parts.length)
     else if(s.ps.parts.length===5){
      const replace=s.pcs.findIndex(p=>p.id<0&&p.parts.includes(1))
      if(replace>=0&&s.cash>95000){s.assembly.at=replace;rig(2)}
      const equipped=s.pcs.every(p=>p.parts.every(t=>t===2))
      if(old){if(equipped&&s.pcs.length===6)upgrades??=t}
      else{
       const b=s.biz
       if(b.plan<4&&s.cash>85000&&s.pcs.length>api.plans[b.plan][2])api.manage(s,'plan',b.plan+1)
       if(!b.night)api.manage(s,'night')
       for(const key of ['ac','router'])if(b.wear[key]>60)api.manage(s,'maintain',key)
       if(b.level>=7&&!b.event&&s.cash>70000)api.manage(s,'event')
       for(const [key,,price] of api.renovations)if(s.cash>price+30000)api.manage(s,'buy',key)
       if(b.owned.includes('branch'))empire??=t
       if(equipped&&s.pcs.length===10&&b.owned.length===api.renovations.length)upgrades??=t
      }
     }
    }
   }
  }
  api.tick(s,.2)
  if(growth&&s.biz)while(s.biz.level>levels.length)levels.push(t)
  busy+=s.pcs.filter(p=>p.left&&!p.fault).length;capacity+=s.pcs.length
  const net=old?s.earned+awards-s.wages:s.biz.profit+api.profit(s.biz.today)
  if(net>=cash)payback??=t
  if(j%4500===0&&[15,30,60,120,180,240,300].includes(j/300)){
   assert.ok(s.cash>=0&&api.restore(JSON.stringify(s),null),'save '+j)
   const events=42000*(s.biz?.events||0),sales=s.earned+(s.biz?.branch?.gross||0)
   const transactions=s.served+(s.biz?.branch?.served||0)
   rows.push({cash,staff,size,seed,growth,minutes:j/300,gross:sales+awards+events,sales,awards,events,net,transactions,avg:Math.round(sales/Math.max(1,transactions)),occupancy:+(100*busy/capacity).toFixed(2),balance:s.cash,lost:s.lost,rep:s.rep,hireAt,payback,goals,upgrades,empire,levels:[...levels],level:s.biz?.level,pcs:s.pcs.length,debt:s.biz?.debt||0})
  }
 }
}
for(const seed of seeds){
 for(const cash of [20000,200000])for(const staff of [false,true])for(const size of old?[4,6]:[4,6,10])run(cash,staff,size,seed)
 run(20000,true,4,seed,true)
}
fs.mkdirSync('docs/business',{recursive:true})
fs.writeFileSync('docs/business/'+(old?'before':'after')+'.json',JSON.stringify(rows,null,1)+'\n')
console.table(rows.filter(r=>r.growth&&r.minutes===300))
console.log(rows.length)
