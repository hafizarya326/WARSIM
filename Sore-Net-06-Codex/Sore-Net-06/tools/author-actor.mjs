// Offline authoring source for Sore.net. Run with Node 22+ and the dev tools in assets/README.md.
// Metres. Y is up, bind position faces the player's -Z. Outfits reuse the same skin.
import {createRequire} from 'node:module'
import {deflateSync} from 'node:zlib'
import {mkdir,writeFile} from 'node:fs/promises'
const require=createRequire(import.meta.url)
const {Document,NodeIO,Accessor}=require('@gltf-transform/core')
const {dedup,prune}=require('@gltf-transform/functions')
const validate=require('gltf-validator').validateBytes
const doc=new Document(),buffer=doc.createBuffer('Sore.net')
const {PI,sin,cos,hypot,round,max,min}=Math
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i])
const mul=(a,k)=>a.map(v=>v*k),unit=v=>mul(v,1/(hypot(...v)||1))
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const acc=(name,type,data,n=false)=>doc.createAccessor(name).setType(Accessor.Type[type]).setArray(data).setNormalized(n).setBuffer(buffer)
const skin=doc.createSkin('Sore.Rig'),nodes=[],bind=[],inv=[]
function joint(name,parent,x,y,z){
 const node=doc.createNode(name),p=[x,y,z]
 if(parent>=0)nodes[parent].addChild(node)
 node.setTranslation(parent>=0?sub(p,bind[parent]):p)
 nodes.push(node);bind.push(p);skin.addJoint(node)
 inv.push(1,0,0,0,0,1,0,0,0,0,1,0,-x,-y,-z,1)
 return nodes.length-1
}
const root=joint('Pelvis',-1,0,.938,0),spine=joint('Spine',root,0,1.072,0)
const chest=joint('Chest',spine,0,1.25,0),neck=joint('Neck',chest,0,1.461,0)
const head=joint('Head',neck,0,1.543,.006),jaw=joint('Jaw',head,0,1.56,-.05)
const lids=joint('Lids',head,0,1.624,-.105),brow=joint('Brows',head,0,1.644,-.105)
const rig=[-1,1].map(n=>{
 const label=n<0?'.R':'.L'
 const arm=joint('UpperArm'+label,chest,.206*n,1.395,0)
 const elbow=joint('Forearm'+label,arm,.234*n,1.092,0)
 const hand=joint('Hand'+label,elbow,.234*n,.831,0)
 const grip=joint('Fingers'+label,hand,.234*n,.745,0)
 const thigh=joint('Thigh'+label,root,.098*n,.934,0)
 const knee=joint('Calf'+label,thigh,.098*n,.518,-.014)
 const foot=joint('Foot'+label,knee,.098*n,.104,0)
 return {n,arm,elbow,hand,grip,thigh,knee,foot}
})
skin.setSkeleton(nodes[0]).setInverseBindMatrices(acc('InverseBind','MAT4',new Float32Array(inv)))
// Original woven shoulder patch, PNG compressed with zlib. White (0,0) for non-badge UVs.
function patch(){
 const u32=x=>{const b=Buffer.alloc(4);b.writeUInt32BE(x);return b}
 function chunk(name,bytes){
  const data=Buffer.concat([Buffer.from(name),bytes])
  let c=-1
  for(const byte of data){
   c^=byte
   for(let i=0;i<8;i++)c=(c>>>1)^(c&1?0xedb88320:0)
  }
  return Buffer.concat([u32(bytes.length),data,u32((c^-1)>>>0)])
 }
 const rows=[]
 for(let y=0;y<64;y++){
  rows.push(0)
  for(let x=0;x<64;x++){
   const r=hypot(x-32,y-32)
   const rgb=r>31?[255,255,255]:r>28?[34,38,54]:r>25?[250,202,126]:
    r<18&&(y<32||y%6<4)?[255,237-y*1.8,105]:[23,33,57]
   rows.push(...rgb.map(v=>v-(r<29?((x+2*y)%5)*2:0)))
  }
 }
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
  chunk('IHDR',Buffer.concat([u32(64),u32(64),Buffer.from([8,2,0,0,0])])),
  chunk('IDAT',deflateSync(Buffer.from(rows),{level:9})),chunk('IEND',Buffer.alloc(0))])
}
const print=doc.createTexture('Sunrise').setMimeType('image/png').setImage(patch())
const fabric=doc.createMaterial('Sore.Dye').setBaseColorTexture(print).setDoubleSided(true).setMetallicFactor(0).setRoughnessFactor(.78)
const palette=['ce8b67','251c28','e67535','242842','fbca6e','293449','f6eee6','221629','73332e','c1715e','523127','101626','ffffff','107f89','30364d','bd7959']
const groups=new Map()
let part,level=0
function select(name,detail=0){
 if(!groups.has(name))groups.set(name,{p:[],n:[],j:[],w:[],rgb:[],dye:[],uv:[],idx:[]})
 part=groups.get(name);level=detail
}
function vert(p,normal,j,col,k=1,uv=[0,0]){
 const [a,b,t]=Array.isArray(j)?j:[j,0,0],w=round(t*255)
 part.p.push(...p);part.n.push(...unit(normal));part.j.push(a,b,0,0);part.w.push(255-w,w,0,0)
 const rgb=palette[col].match(/../g).map(x=>min(255,round(255*(parseInt(x,16)/255*k)**2.2)))
 part.rgb.push(...rgb,255);part.dye.push(col,round(k*160),level,uv[0]?1:0);part.uv.push(...uv)
}
function grid(n,m,loop,fn){
 const first=part.p.length/3,cols=n+(loop?0:1)
 for(let i=0;i<m;i++)for(let j=0;j<cols;j++){
  fn(i,j,j/n)
  if(i&&j<n){
   const a=first+(i-1)*cols+j,b=first+(i-1)*cols+(j+1)%cols
   part.idx.push(a,a+cols,b,b,a+cols,b+cols)
  }
 }
}
// Cross sections from the pattern, [height, half width, half depth, centre Z, X, weights, shade].
function loft(col,bone,rows,n=14,warp=null){
 function sample(i,t){
  const [y,w,d,z=0,x=0,j=bone,k=1]=rows[i]
  const p=[x+w*sin(t),y,z-d*cos(t)]
  if(warp)warp(p,t,i)
  return [p,j,k]
 }
 grid(n,rows.length,true,(i,j,u)=>{
  const t=u*2*PI,[p,J,k]=sample(i,t)
  const tangent=sub(sample(i,t+.01)[0],sample(i,t-.01)[0])
  const up=sub(sample(min(rows.length-1,i+1),t)[0],sample(max(i-1,0),t)[0])
  vert(p,cross(up,tangent),J,col,k)
 })
}
// Tapered sweeps for individual digits, hair locks, piping and sewn hems.
function curve(col,j,points,n=6,k=1){
 let axis
 const line=points.map(p=>p.slice(0,3))
 grid(n,points.length,true,(i,h,u)=>{
  const v=unit(sub(line[min(line.length-1,i+1)],line[max(0,i-1)]))
  if(!axis)axis=Math.abs(v[2])<.8?[0,0,1]:[1,0,0]
  const b=unit(cross(v,axis));axis=unit(cross(b,v))
  const nor=add(mul(axis,cos(u*2*PI)),mul(b,-sin(u*2*PI)))
  vert(add(line[i],mul(nor,points[i][3])),nor,points[i][4]??j,col,k)
 })
}
function panel(col,j,points,k=1,logo=false){
 const first=part.p.length/3
 for(let i=0;i<points.length;i++){
  vert(points[i],[0,0,-1],j,col,k,logo?[[.01,.01],[.99,.01],[.99,.99],[.01,.99]][i]:[0,0])
  if(i>=2)part.idx.push(first,first+i,first+i-1)
 }
}
select('Body')
loft(5,root,[[.835,.131,.077],[.879,.171,.117,.014],[.967,.174,.11,.009],[1.036,.148,.092]],18)
loft(2,chest,[
 [.944,.174,.111,0,0,root,.8],[.961,.183,.121,0,0,root,.93],
 [.982,.179,.122,0,0,[root,spine,.3]],[1.017,.172,.114,0,0,[root,spine,.51],.87],
 [1.068,.166,.117,0,0,spine],[1.154,.159,.111,0,0,[spine,chest,.25]],
 [1.231,.175,.117,-.003,0,[spine,chest,.61]],[1.307,.19,.131,-.009],
 [1.372,.204,.121,-.004],[1.402,.223,.108],[1.431,.187,.087],
 [1.463,.094,.079],[1.469,.063,.066]],22,(p,t,i)=>{if(i<5)p[2]+=.004*sin(7*t+i*.38)})
loft(3,chest,[[1.441,.09,.084],[1.464,.092,.081],[1.474,.078,.074]],18)
loft(0,neck,[[1.438,.079,.073,0,0,chest,.7],[1.482,.062,.063,.008,0,[chest,neck,.7],.82],[1.525,.064,.062,.007,0,[neck,head,.35],.76],[1.57,.079,.07,0,0,head]],16)
for(const {n,arm,elbow,hand,grip,thigh,knee,foot} of rig){
 const u=.234*n,x=.098*n
 select('Body')
 loft(5,thigh,[
  [.105,.057,.063,.008,x,foot,.69],[.142,.067,.081,.008,x,[foot,knee,.73]],
  [.182,.064,.077,.013,x,knee,.82],[.222,.068,.074,.008,x,knee],
  [.339,.076,.089,.015,x,knee],[.454,.071,.078,-.005,x,knee,.9],
  [.492,.075,.077,-.014,x,[knee,thigh,.18]],[.525,.075,.082,-.015,x,[knee,thigh,.52]],
  [.566,.078,.08,-.014,x,[knee,thigh,.87],.9],[.672,.086,.092,-.004,x],
  [.791,.093,.108,.002,x],[.872,.096,.117,.004,x,[thigh,root,.23]],
  [.921,.091,.114,.009,x,[thigh,root,.62]],[.969,.067,.091,.007,x,[thigh,root,.96]]],14)
 // Shoe last: narrower heel, asymmetric toe and padded opening.
 const last=(p,t)=>{p[0]-=n*.012*max(0,cos(t));p[0]=x+(p[0]-x)*(1+.16*cos(t))}
 loft(6,foot,[[.005,.053,.137,-.059,x,foot,.68],[.013,.066,.157,-.061,x],[.038,.067,.157,-.061,x],[.045,.064,.153,-.06,x]],16,last)
 loft(3,foot,[[.04,.065,.154,-.06,x],[.067,.066,.151,-.061,x],[.079,.061,.14,-.056,x],[.104,.059,.106,-.026,x],[.148,.06,.085,.004,x],[.158,.046,.065,.005,x]],16,last)
 select('Trim',1)
 for(let i=0;i<4;i++){
  const z=-.164+i*.023,y=.087+.011*i
  curve(6,foot,[[x-.036,y-.01,z,.0035],[x,y,z-.008,.004],[x+.036,y-.01,z,.0035]],5)
 }
 curve(4,foot,[[x+n*.062,.092,.052,.009],[x+n*.067,.072,-.036,.008],[x+n*.056,.074,-.143,.002]])
 select('Body')
 loft(0,arm,[
  [.786,.025,.032,0,u,hand],[.84,.026,.033,0,u,[hand,elbow,.42]],
  [.884,.031,.037,0,u,elbow],[.963,.041,.046,0,u,elbow],
  [1.031,.049,.051,.002,u,elbow],[1.077,.041,.046,.001,u,[elbow,arm,.21]],
  [1.099,.044,.049,.004,u,[elbow,arm,.65]],[1.139,.046,.05,.002,u,arm],
  [1.206,.054,.058,0,u,arm,.8],[1.292,.056,.059,0,u]],12)
 loft(2,arm,[
  [1.169,.069,.074,0,u,arm,.65],[1.183,.073,.08,0,u],
  [1.195,.073,.081,0,u],[1.223,.066,.078,0,u,arm,.87],
  [1.311,.074,.086,0,n*.23],[1.377,.077,.094,0,n*.212,[arm,chest,.15]],
  [1.415,.071,.089,0,n*.204,[arm,chest,.4]],[1.438,.046,.072,0,n*.188,[arm,chest,.69]],
  [1.444,.009,.021,0,n*.173,chest]],14)
 loft(3,arm,[[1.174,.074,.081,0,u],[1.191,.074,.082,0,u]],14)
 loft(0,hand,[[.736,.017,.038,0,u,[hand,grip,.14]],[.749,.021,.043,0,u],[.782,.024,.044,0,u],[.819,.025,.034,0,u],[.848,.023,.032,0,u,[hand,elbow,.47]]],10)
 select('Hands',1)
 for(let d=0;d<4;d++){
  const z=(d-1.5)*.02,h=[.074,.082,.076,.06][d],v=.744-h
  curve(0,grip,[[u,.758,z,.011,hand],[u,.739,z,.0105,[hand,grip,.7]],
   [u-n*.003,v+.034,z*1.06,.0097],[u-n*.009,v+.011,z*1.09,.0085],
   [u-n*.011,v+.004,z*1.09,.0076],[u-n*.012,v,z*1.09,.002]],7)
 }
 curve(0,hand,[[u,.806,-.021,.011],[u-n*.016,.782,-.036,.016],[u-n*.028,.753,-.05,.012],[u-n*.031,.727,-.047,.009],[u-n*.031,.724,-.047,.003]],8)
 select('Mitten')
 loft(0,grip,[[.669,.008,.01,0,u-n*.012],[.68,.012,.031,0,u-n*.006],[.752,.018,.04,0,u]],7)
}

// Jawline, cheek, orbital ridge and forehead sections. The front of the face
// flattens across the eyes, unlike the nearly circular rear skull.
select('Body')
loft(0,head,[
 [1.496,.016,.026,-.054,0,[head,jaw,.53],.78],[1.501,.038,.053,-.041,0,[head,jaw,.56],.88],
 [1.511,.059,.073,-.026,0,[head,jaw,.47]],[1.531,.076,.093,-.01,0,[head,jaw,.26]],
 [1.55,.085,.107,.002],[1.579,.095,.116,.008],[1.6,.102,.121,.009],
 [1.616,.102,.121,.012],[1.631,.1,.119,.013],[1.645,.101,.124,.01],
 [1.67,.102,.122,.012],[1.704,.098,.115,.015],[1.733,.074,.093,.019],
 [1.752,.048,.058,.019],[1.759,.004,.009,.019]],32,(p,t,i)=>{
  if(cos(t)<=0)return
  p[2]-=.029*(1-cos(t))*cos(t)
  if(i===7||i===8)p[2]+=.005*Math.exp(-(((Math.abs(p[0])-.043)/.026)**2))
 })
select('Face',1)
loft(0,head,[[1.567,.006,.005,-.109],[1.573,.017,.013,-.114,0,head,.85],
 [1.581,.019,.019,-.116],[1.588,.014,.021,-.117],[1.599,.012,.018,-.112],
 [1.627,.01,.01,-.106],[1.646,.019,.01,-.102]],12)
function lens(j,col,x,y,z,w,h,bend=0,k=1){
 const count=16,first=part.p.length/3
 const dot=(a,b)=>vert([x+w*a,y+h*b,z+bend*a+.001*(a*a+b*b)],unit([.28*a,.28*b,-1]),j,col,k)
 dot(0,0)
 for(let i=0;i<count;i++){
  dot(cos(i*2*PI/count),sin(i*2*PI/count))
  part.idx.push(first,first+1+(i+1)%count,first+1+i)
 }
}
for(const n of [-1,1]){
 select('Body')
 loft(0,head,[[1.565,.006,.009,.005,n*.098],[1.571,.011,.015,.006,n*.103],[1.599,.016,.021,.009,n*.106],[1.623,.014,.022,.01,n*.107],[1.633,.008,.016,.011,n*.103],[1.636,.003,.005,.012,n*.101]],9)
 select('Face',1)
 curve(15,head,[[n*.107,1.579,-.009,.003],[n*.115,1.601,-.01,.004],[n*.115,1.62,-.006,.004],[n*.105,1.626,-.004,.002]])
 lens(head,8,.011*n,1.576,-.129,.004,.002,.001*n)
 const points=[],low=[]
 grid(12,4,false,(i,j,t)=>{
  const p=sin(t*PI),v=i/3
  const x=n*(.018+.048*t),z=-.112+.021*t*t-.004*p
  const up=1.619+.004*t+.013*p,down=1.619+.004*t-.009*p
  vert([x,down+(up-down)*v,z+.002*(v-.5)**2],[x*3,(v-.5)*.45,-1],lids,6)
  if(i===3){points.push([x,up,z-.002,.0015+.001*p]);low.push([x,down,z-.0007,.0012])}
 })
 const x=n*.041
 lens(lids,7,x,1.623,-.115,.011,.0107,.004*n)
 lens(lids,10,x,1.622,-.116,.0092,.009,.004*n)
 lens(lids,7,x,1.623,-.117,.0055,.007,.002*n)
 lens(lids,12,x-.003,1.626,-.12,.0028,.0028)
 curve(7,lids,points,5);curve(15,lids,low,4)
 curve(1,brow,[[.016*n,1.643,-.113,.0022],[.029*n,1.649,-.113,.0047],[.051*n,1.651,-.105,.0049],[.066*n,1.647,-.094,.003],[.078*n,1.643,-.084,.0007]])
 curve(0,head,[[.009*n,1.574,-.113,.006],[.018*n,1.577,-.116,.007],[.02*n,1.584,-.109,.004]],6,.95)
}
curve(8,head,[[-.033,1.548,-.1,.0006],[-.019,1.545,-.106,.0035],[-.007,1.546,-.11,.004],[0,1.545,-.111,.003],[.007,1.546,-.11,.004],[.019,1.545,-.106,.0035],[.033,1.548,-.1,.0006]])
curve(9,jaw,[[-.027,1.544,-.104,.001],[-.013,1.539,-.108,.004],[0,1.538,-.109,.0045],[.013,1.539,-.108,.004],[.027,1.544,-.104,.001]])
select('SimpleFace')
for(const n of [-1,1]){
 lens(head,7,.041*n,1.622,-.111,.01,.006,.003*n)
 curve(1,head,[[.02*n,1.644,-.113,.003],[.049*n,1.649,-.105,.005],[.066*n,1.645,-.093,.002]],4)
}
curve(8,head,[[-.03,1.546,-.102,.001],[0,1.541,-.11,.004],[.03,1.546,-.102,.001]],5)
// Sculpted hair cap and combed strands, ponytail, long cut and layered fringe.
select('Body')
loft(1,head,[[1.565,.082,.095,.022],[1.61,.106,.126,.018],[1.654,.111,.128,.02],[1.685,.113,.133,.019],[1.72,.103,.128,.016],[1.752,.075,.099,.014],[1.771,.043,.058,.015],[1.78,.005,.006,.017]],24,
 (p,t,i)=>{p[1]+=max(0,cos(t)+.15)**.6*[.099,.064,.037,.014,.004,0,0,0][i]})
for(const n of [-1,1]){
 curve(1,head,[[n*.095,1.601,-.039,.003],[n*.098,1.641,-.043,.013],[n*.089,1.703,-.03,.023]],8)
 select('Long')
 loft(1,head,[[1.391,.01,.027,.035,n*.112],[1.454,.043,.083,.061,n*.108],[1.55,.043,.114,.056,n*.098],[1.66,.036,.099,.039,n*.089],[1.726,.014,.06,.035,n*.075]],12)
 select('Body')
}
select('Long')
loft(1,head,[[1.397,.032,.021,.122],[1.447,.111,.05,.111],[1.55,.128,.075,.094],[1.653,.112,.068,.082],[1.725,.088,.057,.062]],16)
select('Pony')
curve(1,head,[[0,1.697,.118,.028],[0,1.679,.162,.061],[.018,1.63,.184,.053],[.024,1.538,.195,.042],[.047,1.434,.16,.03],[.081,1.393,.14,.004]],12)
curve(4,head,[[0,1.692,.127,.043],[0,1.688,.14,.044]],10)
select('Sweep')
for(let i=0;i<9;i++){
 const k=i/8,y=.005*sin(i*4)
 curve(1,head,[[.069,1.708,.025,.012],[.051,1.744,-.024,.035],[.012,1.754,-.064,.03],
  [-.064+.122*k,1.729+y,-.094,.029],[-.093+.109*k,1.694+y,-.072-.047*k,.017],
  [-.086+.089*k,1.637+.053*k+y,-.082-.047*k,.001]],8,.85+.33*k)
}
select('Part')
for(const n of [-1,1])for(let i=0;i<5;i++){
 const r=i*.007
 curve(1,head,[[.012,1.752,.052,.013],[n*(.035+r),1.757,-.024,.032],[n*(.052+r),1.737,-.084,.023],
  [n*(.068+r),1.69,-.094+i*.01,.019],[n*(.089+r*.39),1.621+i*.006,-.068+i*.01,.002]],8,.93+i*.082)
}
select('Crop')
for(let i=-5;i<=5;i++){
 const t=i*.23
 curve(1,head,[[sin(t)*.098,1.668+.008*cos(21*t),-.115*cos(t),.008],[sin(t)*.095,1.705,-.107*cos(t),.025],
 [sin(t)*.082,1.752,-.086*cos(t),.024],[sin(t)*.078+.027,1.776+.012*cos(10*t),-.034*cos(t),.002]],7,.92+.18*cos(4*t))
}
select('Glasses',1)
for(const n of [-1,1]){
 const rim=[]
 for(let i=0;i<=20;i++){
  const a=i*PI/10
  rim.push([n*(.043+.035*cos(a)),1.621+.024*sin(a),-.126+.008*cos(a),.0027])
 }
 curve(7,head,rim,5)
 curve(7,head,[[n*.076,1.628,-.119,.003],[n*.099,1.627,-.084,.003],[n*.112,1.62,.008,.002]])
}
curve(7,head,[[-.01,1.629,-.133,.002],[0,1.631,-.133,.0025],[.01,1.629,-.133,.002]])
select('Cap')
loft(3,head,[[1.676,.119,.144,.006],[1.702,.122,.149,.009],[1.75,.105,.134,.013],[1.782,.071,.104,.016],[1.797,.011,.02,.017]],22)
loft(4,head,[[1.681,.113,.095,-.122],[1.688,.114,.095,-.122],[1.693,.102,.083,-.122]],20,(p,t)=>{p[1]-=.023*sin(t)**2})
panel(12,head,[[-.024,1.754,-.14],[.024,1.754,-.14],[.024,1.706,-.144],[-.024,1.706,-.144]],1,true)

for(const n of [-1,1]){
 select('Collar')
 panel(6,chest,[[.007*n,1.422,-.11],[.061*n,1.485,-.068],[.103*n,1.436,-.094],[.068*n,1.377,-.128]],.94)
 select('Jersey')
 panel(3,chest,[[n*.172,1.411,-.078],[n*.12,1.421,-.1],[n*.077,1.357,-.129],[n*.148,1.313,-.097]])
 curve(4,chest,[[n*.034,1.41,-.116,.004],[n*.086,1.339,-.131,.005],[n*.151,1.287,-.099,.004]])
 select('Staff')
 curve(4,chest,[[n*.073,1.462,-.067,.011],[n*.101,1.411,-.097,.011],[n*.107,1.324,-.124,.012]])
}
select('Tie')
panel(3,chest,[[-.028,1.425,-.112],[.028,1.425,-.112],[.013,1.392,-.145],[-.013,1.392,-.145]])
panel(3,chest,[[-.013,1.397,-.144],[.013,1.397,-.144],[.023,1.235,-.151],[0,1.205,-.146],[-.023,1.235,-.151]])
select('Staff')
loft(3,chest,[[.921,.194,.133,0,0,root],[.961,.197,.139,0,0,root],[.982,.193,.14,0,0,[root,spine,.3]],[1.017,.185,.133,0,0,[root,spine,.51]],[1.068,.179,.135,0,0,spine],[1.148,.172,.128,0,0,[spine,chest,.24]]],22)
panel(3,chest,[[-.124,1.339,-.151],[.124,1.339,-.151],[.146,1.107,-.153],[-.146,1.107,-.153]])
panel(12,chest,[[-.041,1.302,-.157],[.041,1.302,-.157],[.041,1.22,-.151],[-.041,1.22,-.151]],1,true)
select('Badge',1)
panel(12,chest,[[.062,1.371,-.137],[.117,1.371,-.111],[.117,1.316,-.118],[.062,1.316,-.138]],1,true)
select('Headphones')
const band=[]
for(let i=0;i<=16;i++){
 const t=i*PI/16
 band.push([.133*cos(t),1.612+.207*sin(t),.004,.016])
}
curve(11,head,band,8)
for(const n of [-1,1]){
 curve(11,head,[[n*.098,1.599,.003,.045],[n*.11,1.599,.003,.065],[n*.142,1.599,.003,.063],[n*.159,1.599,.003,.05],[n*.16,1.599,.003,.002]],16)
 curve(4,head,[[n*.158,1.599,.003,.034],[n*.162,1.599,.003,.034],[n*.164,1.599,.003,.024]],16)
}
curve(11,head,[[-.143,1.577,.003,.007],[-.144,1.532,-.049,.006],[-.09,1.527,-.12,.005],[-.048,1.532,-.126,.009]])
// Keep a compact rest pose and an actual breathing channel in the asset.
// Additional actions and IK are layered by the game at runtime.
const sampler=doc.createAnimationSampler().setInput(acc('Seconds','SCALAR',new Float32Array([0,.75,1.5,2.25,3])))
 .setOutput(acc('ChestLift','VEC3',new Float32Array([0,.178,0,0,.181,0,0,.185,0,0,.181,0,0,.178,0])))
const channel=doc.createAnimationChannel().setTargetNode(nodes[chest]).setTargetPath('translation').setSampler(sampler)
doc.createAnimation('Idle').addSampler(sampler).addChannel(channel)
const garments={}
for(const [name,g] of groups){
 const p=doc.createPrimitive().setMaterial(fabric)
 for(const [semantic,type,array,normalized] of [
  ['POSITION','VEC3',new Float32Array(g.p)],['NORMAL','VEC3',new Float32Array(g.n)],
  ['COLOR_0','VEC4',new Uint8Array(g.rgb),true],['_DYE','VEC4',new Uint8Array(g.dye)],
  ['JOINTS_0','VEC4',new Uint8Array(g.j)],['WEIGHTS_0','VEC4',new Uint8Array(g.w),true],
  ['TEXCOORD_0','VEC2',new Float32Array(g.uv)]
 ])p.setAttribute(semantic,acc(semantic,type,array,normalized))
 p.setIndices(acc('Faces','SCALAR',new Uint16Array(g.idx)))
 garments[name]=doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(p)).setSkin(skin)
}
for(const [name,parts] of Object.entries({
 Raka:['Face','Trim','Hands','Sweep','Jersey','Badge'],Dini:['Face','Trim','Hands','Part','Pony','Staff'],
 Siswa:['Face','Hands','Crop','Collar','Tie','Badge','Glasses'],Pemain:['Face','Hands','Long','Part','Headphones'],
 Low:['SimpleFace','Mitten','Cap']
})){
 const scene=doc.createScene(name).addChild(nodes[0]).addChild(garments.Body)
 for(const id of parts)scene.addChild(garments[id])
 if(name==='Raka')doc.getRoot().setDefaultScene(scene)
}
await doc.transform(dedup(),prune())
const data=await new NodeIO().writeBinary(doc)
const result=await validate(data,{maxIssues:50})
console.log(data.length,'bytes',result.issues.numErrors,'errors',result.issues.numWarnings,'warnings',result.issues.messages.slice(0,3))
if(result.issues.numErrors)throw Error('Invalid GLB')
await mkdir('assets',{recursive:true})
await writeFile('assets/warga.glb',data)

