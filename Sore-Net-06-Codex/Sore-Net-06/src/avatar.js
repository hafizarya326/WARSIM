// Loader for the authored GLB contract. All attributes may be interleaved by glTF Transform.
// Decode once, never fetch at runtime. Canvas-only clients do not allocate the GPU asset.
const warga64='/* WARGA_GLB */'
function readWarga(encoded){
 const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)),view=new DataView(bytes.buffer)
 const word=i=>view.getUint32(i,true)
 if(word(0)!==0x46546c67||word(4)!==2||word(8)!==bytes.length)throw Error('Warga GLB tidak valid')
 const end=20+word(12),bin=end+8,gltf=JSON.parse(new TextDecoder().decode(bytes.subarray(20,end)))
 function data(id){
  const a=gltf.accessors[id],block=gltf.bufferViews[a.bufferView]
  const base=bin+(block.byteOffset||0)+(a.byteOffset||0)
  const n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type]
  const T={5121:Uint8Array,5123:Uint16Array,5126:Float32Array}[a.componentType]
  const stride=(block.byteStride||n*T.BYTES_PER_ELEMENT)/T.BYTES_PER_ELEMENT
  const source=new T(bytes.buffer,base,stride*(a.count-1)+n)
  if(stride===n)return source
  const out=new T(n*a.count)
  for(let i=0;i<a.count;i++)for(let j=0;j<n;j++)out[n*i+j]=source[i*stride+j]
  return out
 }
 const skin=gltf.skins[0],parents=skin.joints.map(()=>-1)
 const offsets=skin.joints.map((id,i)=>{
  const node=gltf.nodes[id]
  for(const kid of node.children||[])parents[skin.joints.indexOf(kid)]=i
  return node.translation||[0,0,0]
 })
 const inv=data(skin.inverseBindMatrices)
 const rest=offsets.map((_,i)=>[-inv[i*16+12],-inv[i*16+13],-inv[i*16+14]])
 const sampler=gltf.animations[0].samplers[0],times=data(sampler.input),values=data(sampler.output)
 function breath(t){
  const u=t%times.at(-1)
  let j=1
  while(j<times.length-1&&times[j]<u)j++
  const f=(u-times[j-1])/(times[j]-times[j-1])
  return values[j*3-2]*(1-f)+values[j*3+1]*f-offsets[2][1]
 }
 const parts=new Map(),v=[]
 for(const mesh of gltf.meshes){
  const p=mesh.primitives[0],a=p.attributes,base=v.length/16
  const [pos,n,ids,weights,dye,uv]=['POSITION','NORMAL','JOINTS_0','WEIGHTS_0','_DYE','TEXCOORD_0'].map(k=>data(a[k]))
  for(let i=0;i<pos.length/3;i++){
   const t=i*3,j=i*4
   // Every vertex has at most two influences. Tests enforce this export contract.
   v.push(pos[t],pos[t+1],pos[t+2],n[t],n[t+1],n[t+2],ids[j],ids[j+1],0,
    weights[j]/255,weights[j+1]/255,0,dye[j],dye[j+1]/160,uv[2*i],uv[2*i+1])
  }
  parts.set(mesh.name,Uint16Array.from(data(p.indices),k=>k+base))
 }
 const image=gltf.bufferViews[gltf.images[0].bufferView],off=bin+image.byteOffset
 return {parents,offsets,rest,inv,breath,parts,vertices:new Float32Array(v),patch:bytes.slice(off,off+image.byteLength)}
}
// Role, height multiplier, breadth, skin, hair, top, contrast, trim, trousers, pattern pieces.
const cast=[
 ['Gamer kompetitif',1.013,1.01,'ce8960','211a22','ef7130','19233b','ffc04c','25334c','Sweep Jersey Badge'],
 ['Pelajar',.938,.89,'efa87a','221720','eef0f5','303e61','ffba59','334572','Pony Part Collar Tie Badge'],
 ['Mahasiswa',.994,.94,'ac6741','161623','4564ad','20243d','8be3e2','32384c','Crop Glasses Badge'],
 ['Pekerja kantoran',.956,.94,'db926a','39272b','d2b1ba','542b55','ffdaa6','282335','Long Part Collar'],
 ['Pelanggan langganan',1.041,1.13,'975131','21191b','168f85','162c44','ffd795','303045','Cap Badge'],
 ['Mahasiswa',.968,.92,'c67b57','4b2920','be5665','472442','fbc49e','47354e','Long Sweep Glasses'],
 ['Pelajar',.975,.91,'bf7953','1c1520','e8edfa','293756','ffa340','334a75','Crop Tie Collar Badge'],
 ['Gamer kompetitif',.984,.902,'e4a075','301a27','874aa9','202335','70eedc','25243a','Pony Sweep Jersey'],
 ['Pekerja kantoran',1.032,1.05,'b76e4a','281b1c','83afcc','2c2f43','cf9147','252533','Part Glasses Collar Tie'],
 ['Pelanggan langganan',.948,1.04,'af6249','251924','df9340','343144','b3ebff','423247','Cap Pony Collar'],
 ['Gamer kompetitif',1.006,.975,'da8955','3c2221','263963','14192f','64ecfc','1d213b','Crop Jersey'],
 ['Mahasiswa',.978,.946,'d69570','201822','30968f','153745','ff9b57','223954','Long Part Badge'],
 ['Dini · kasir',.956,.923,'cb8358','271c27','188882','20223a','ffbb72','22253a','Pony Part Staff Collar'],
 ['Bimo · kebersihan',1.016,1.04,'a35d3c','21191f','18958a','192334','ffbf5b','292b3c','Cap Staff'],
 ['Penjual komputer',.998,1.065,'de9868','23222d','455dc1','282447','82edff','26283b','Crop Glasses Collar Badge']
].map(([role,h,w,skin,hair,top,panel,trim,pants,pieces],i)=>{
 const colors=[skin,hair,top,panel,trim,pants,'fffbef','201421','703129','c16a5c','663926','121626','ffffff','66deed','273645',skin]
 return {i,role,h,w,pieces:pieces.split(' '),colors:new Float32Array(colors.flatMap(c=>c.match(/../g).map(k=>parseInt(k,16)/255)))}
})
function actorGPU(gl,loc){
 const rig=readWarga(warga64),vao=gl.createVertexArray(),cache=new Map(),queue=[]
 const enabled=loc('rigged'),bones=loc('joints[0]'),palette=loc('dyes[0]')
 gl.bindVertexArray(vao)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,rig.vertices,gl.STATIC_DRAW)
 for(const [i,offset,size] of [[0,0,3],[1,3,3],[2,6,3],[3,9,3],[4,12,4]]){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,gl.FLOAT,false,64,offset*4)
 }
 const badge=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,badge)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([245,175,77,255]))
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 const logo=new Image()
 let complete
 const ready=new Promise(resolve=>{complete=resolve})
 logo.onerror=()=>complete(false)
 logo.onload=()=>{
  gl.bindTexture(gl.TEXTURE_2D,badge)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,logo)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  complete(true)
 }
 logo.src='data:image/png;base64,'+btoa(String.fromCharCode(...rig.patch))
 function variant(actor,simple,phones,player){
  const key=player?-1:actor.i*4+2*Number(simple)+Number(phones)
  if(cache.has(key))return cache.get(key)
  const parts=simple?['Body','SimpleFace','Mitten']:['Body','Face','Hands','Trim']
  for(const piece of actor.pieces)if(!simple||!['Badge','Glasses'].includes(piece))parts.push(piece)
  if(phones)parts.push('Headphones')
  const data=new Uint16Array(parts.reduce((n,p)=>n+rig.parts.get(p).length,0))
  let offset=0
  for(const id of parts){data.set(rig.parts.get(id),offset);offset+=rig.parts.get(id).length}
  let count=data.length
  if(player){
   // The cashier sees only the right arm of the same rig during the handoff.
   count=0
   for(let i=0;i<data.length;i+=3){
    const j=rig.vertices[data[i]*16+6]
    if(j>=8&&j<=11){data[count++]=data[i];data[count++]=data[i+1];data[count++]=data[i+2]}
   }
  }
  const element=gl.createBuffer()
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,element)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,data.subarray(0,count),gl.STATIC_DRAW)
  const value={element,count};cache.set(key,value);return value
 }
 function draw(){
  if(!queue.length)return
  gl.bindVertexArray(vao);gl.uniform1i(enabled,1)
  gl.bindTexture(gl.TEXTURE_2D,badge)
  for(const {actor,simple,phones,matrices,player} of queue){
   const {element,count}=variant(actor,simple,phones,player)
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,element)
   gl.uniformMatrix4fv(bones,false,matrices);gl.uniform3fv(palette,actor.colors)
   gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0)
  }
  gl.uniform1i(enabled,0);queue.length=0
 }
 return {rig,queue,draw,ready}
}
