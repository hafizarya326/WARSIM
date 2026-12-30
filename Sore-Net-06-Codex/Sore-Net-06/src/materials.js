// Original deterministic micro-surfaces. ID zero preserves the original lighting path.
const finish={wood:1,glass:2,alloy:3,plastic:4,leather:5,cloth:6,tile:7,concrete:8}
function materialPixels(){
 // 4 x 2 cells. Periodic height with a 16 px wrap border, safe through mip 4.
 const data=new Uint8Array(1024*512*4),size=224
 let seed=706
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const height=new Float32Array(size*size),grain=new Float32Array(height.length)
 const rough=[.43,.12,.34,.72,.49,.89,.38,.84]
 const byte=x=>Math.max(0,Math.min(255,Math.round(x*255)))
 const wave=i=>Math.sin(i*2*Math.PI/size)
 for(let m=0;m<8;m++){
  for(let y=0;y<size;y++){
   const line=rand()-.5
   for(let x=0;x<size;x++){
    const i=y*size+x,noise=rand()-.5
    let h=noise*.04
    switch(m){
     case 0:h=.09*wave(30*y+24*wave(x)+8*wave(3*x+y))+noise*.052;break
     case 1:h=noise*.004;break
     case 2:h=.16*line+.025*noise+.032*wave(71*y+wave(3*x));break
     case 3:h=.052*noise;break
     case 4:h=.035*wave(36*x+24*wave(25*y))+.025*wave(28*y+13*wave(8*x))+.14*noise;break
     case 5:h=.086*wave(64*x)*wave(32*y)+.084*wave(64*y)*wave(32*x)+noise*.055;break
     case 6:h=.018*wave(3*x+20*wave(y))+.035*noise;break
     case 7:h=.12*noise+.08*wave(4*x+62*wave(3*y))+(rand()<.028?-.22:0)
    }
    height[i]=h;grain[i]=noise
   }
  }
  // Hairline scratches, pores and dust agglomerates.
  for(let k=0;k<58;k++){
   const x=Math.floor(rand()*size),y=Math.floor(rand()*size),slope=rand()-.5
   const len=k<8&&m!==5?Math.floor(4+rand()*24):1
   for(let j=0;j<len;j++){
    const q=((y+size+Math.round(j*slope))%size)*size+(x+j)%size
    height[q]+=len===1?.09:-.07;grain[q]=1.4
   }
  }
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
   const u=(x+size-16)%size,v=(y+size-16)%size,i=v*size+u
   const dx=height[v*size+(u+size-1)%size]-height[v*size+(u+1)%size]
   const dy=height[((v+size-1)%size)*size+u]-height[((v+1)%size)*size+u]
   const at=4*((y+256*(m>>2))*1024+(m%4)*256+x)
   data[at]=byte(.5+dx*.55);data[at+1]=byte(.5+dy*.55)
   data[at+2]=byte(rough[m]+grain[i]*.14+height[i]*.39)
   data[at+3]=byte(.96+height[i]*1.1-Math.max(0,grain[i]-.6)*.14)
  }
 }
 return data
}
function bindMaterials(gl,program){
 gl.activeTexture(gl.TEXTURE3)
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1024,512,0,gl.RGBA,gl.UNSIGNED_BYTE,materialPixels())
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,4)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 gl.generateMipmap(gl.TEXTURE_2D)
 gl.uniform1i(gl.getUniformLocation(program,'atlas'),3)
 gl.activeTexture(gl.TEXTURE0)
}
const materialShader=`
 flat in int matID;
 in vec3 shape;
 uniform sampler2D atlas;
 uniform float detailRange;
 // Dominant-axis projection in metres. Apply gradients before wrapping to keep seams out of the mip selection.
 vec4 microSurface(inout vec3 n,vec3 p,float d){
  vec3 axis=abs(n);
  vec3 tangent=axis.x>max(axis.y,axis.z)?vec3(0,0,1):vec3(1,0,0);
  vec3 b=normalize(cross(n,tangent));
  vec3 t=cross(b,n);
  vec2 coord=vec2(dot(p,tangent),axis.y>max(axis.x,axis.z)?p.z:p.y);
  int m=matID-1;
  float scale=m==0?.72:m==1?1.3:m==5?2.75:m==6?.87:m==7?1.14:2.25;
  vec2 uv0=coord*scale;
  vec2 uv1=uv0+.058*sin(uv0.yx*1.87)+.017*sin(uv0.yx*4.76);
  vec2 q=m==2||m==5?uv0:uv1;
  vec2 cell=vec2(m%4,m/4);
  vec2 span=vec2(.21875,.4375);
  vec2 st=(cell+.0625)*vec2(.25,.5)+fract(q)*span;
  vec4 map=textureGrad(atlas,st,dFdx(q)*span,dFdy(q)*span);
  float weight=1.-smoothstep(detailRange*.42,detailRange,d);
  vec2 tilt=(map.rg*2.-1.)*weight;
  n=normalize(n+t*tilt.x+b*tilt.y);
  return vec4(map.b,m==2?.88-.32*smoothstep(.38,.57,map.b):0.,map.a,weight);
 }
 // Cook-Torrance direct highlight with GGX, Schlick Fresnel and Smith visibility.
 vec3 specularBRDF(vec3 n,vec3 v,vec3 l,vec3 f0,float rough){
  vec3 h=normalize(v+l);
  float nl=max(dot(n,l),0.),nv=max(dot(n,v),.025),nh=max(dot(n,h),0.);
  float a=rough*rough,a2=a*a;
  float denom=nh*nh*(a2-1.)+1.;
  float D=a2/(3.14159*denom*denom+.00001);
  float k=(rough+1.)*(rough+1.)*.125;
  float vis=.25/((nv*(1.-k)+k)*(nl*(1.-k)+k));
  vec3 F=f0+(1.-f0)*pow(max(0.,1.-dot(h,v)),5.);
  return min(vec3(.78),F*D*vis*nl);
 }
 vec3 finishSurface(vec3 c,vec3 base,vec3 n,vec3 v,vec4 props,vec3 lightDir,vec3 lamp,vec3 directSun,vec3 strip){
  float rough=clamp(props.x,.11,.94),metal=props.y,ao=props.z;
  vec3 f0=mix(vec3(.04),base*base,metal);
  vec3 r=reflect(-v,n);
  float grazing=pow(max(0.,1.-dot(n,v)),4.);
  vec3 shine=specularBRDF(n,v,lightDir,f0,rough)*lamp+specularBRDF(n,v,normalize(vec3(-shift.x,1.,-shift.y)),f0,rough)*directSun;
  c*=mix(1.,ao,1.08)*(1.-.48*metal);
  c+=shine*.62;
  if(reflections)c+=metal*(vec3(.08,.11,.16)+strip*(.14+.15*r.y)+vec3(.31)*pow(max(0.,r.y),8.))*ao;
  if(matID==2&&reflections){
   // Tinted pane over the component face. Analytic reflections of overhead strips and windows.
   vec2 hit=P.xz+r.xz*clamp((3.94-P.y)/max(.01,r.y),0.,12.);
   float rails=min(abs(abs(hit.x)-1.14),abs(abs(hit.x)-3.8));
   float led=(1.-smoothstep(.008,.105,rails))*smoothstep(.14,.35,r.y);
   float sheen=pow(max(0.,1.-abs(r.x*.51+r.y-.18)),12.);
   float edge=smoothstep(.94,.995,max(abs(shape.x),abs(shape.y)));
   float window=1.-smoothstep(.03,.095,abs(r.x+r.y*.59+.28));
   c=base*vec3(.79,.88,.96)*ao+strip*(led*.33+sheen*.16+grazing*.3)+vec3(.007,.016,.032)+edge*.12;
   c+=vec3(.105,.147,.18)*window*(1.-rough)*(.85-.46*night);
  }else if(matID==7&&reflections&&r.y>.01){
   vec2 hit=P.xz+r.xz*(3.94/r.y);
   float rails=min(abs(abs(hit.x)-1.14),abs(abs(hit.x)-3.8));
   float fade=smoothstep(-2.,1.,hit.y)*(1.-smoothstep(10.,12.,hit.y));
   c+=strip*(.055+.14*grazing)*(1.-smoothstep(.0,.35+rough,rails))*fade*(1.-rough);
  }else if(matID==5||matID==6){
   float edge=max(abs(shape.x),abs(shape.y));
   float seam=1.-smoothstep(.006,.014+fwidth(edge),abs(edge-.915));
   float stitch=smoothstep(.1,.75,sin(117.*(shape.x+shape.y)));
   c+=vec3(.075,.061,.09)*grazing;
   c+=props.w*(vec3(.13,.112,.128)*stitch-.045)*seam;
   c*=1.+props.w*(props.x-(matID==5?.49:.89))*.94;
  }
  return c;
 }
`
export {finish,materialPixels}
