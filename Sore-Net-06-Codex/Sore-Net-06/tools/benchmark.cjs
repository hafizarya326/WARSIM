// Optional Node-only benchmark. Run from the project root after building.
const fs=require('node:fs'),{createCanvas}=require('@napi-rs/canvas')
const canv={world:createCanvas(2,2),hud:createCanvas(2,2),hd:createCanvas(2,2)}
const code=fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0].replace('(()=>{','').replace('})();','')
let events={},memory={}
const env={document:{getElementById:n=>canv[n],createElement:()=>createCanvas(1,1),addEventListener(k,f){events[k]=f}},window:{innerWidth:390,innerHeight:844,devicePixelRatio:2,addEventListener(k,f){events[k]=f}},performance,requestAnimationFrame(){},console,Intl,events,localStorage:{getItem(k){return memory[k]},setItem(k,v){memory[k]=v}},navigator:{maxTouchPoints:0}}
for(const c of Object.values(canv)){c.style={};c.addEventListener=(k,f)=>{events[k]=f}}
Function(...Object.keys(env),code+"\n"+`function bench(tag,moving){
 const data=[]
 for(let j=0;j<38;j++){
  if(moving)camera.yaw=.66*Math.sin(j/20)
  const a=performance.now()
  step(.033);renderWorld(state);drawHud()
  if(j>=8)data.push(performance.now()-a)
 }
 data.sort((a,b)=>a-b)
 console.log(tag,sw,sh,'median ms',data[15].toFixed(2),'p90',data[26].toFixed(2))
}
bench('kasir',false);bench('geser',true)
for(const low of [false,true]){
 lowSpec=low;resize();home();state=fresh()
 state.pcs=Array.from({length:6},(_,id)=>({...machine(),id,age:5,left:40}))
 Object.assign(state.ps,{parts:[0,1,2,3,4],id:6,age:5,left:31})
 state.hired=[true,true];state.served=7;state.entry=4
 bench('ramai',false);bench('ramai geser',true)
}
`)(...Object.values(env))
