// Local metres. Authored colours are sRGB, kept in display space through the
// stylised lighting pass. The GPU gets one indexed buffer per rigid assembly.
import * as T from '../../foundation/vendor/three.module.min.js'
export {T}
export const V=(...a)=>new T.Vector3(...a),pi=Math.PI,tau=2*pi
export const clamp=(a,b=0,c=1)=>Math.max(b,Math.min(c,a))
export const smooth=x=>(x=clamp(x),x*x*(3-2*x))
export const mix=(a,b,t)=>a+(b-a)*t
export const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
export const root=(parent,name,...pos)=>{const o=new T.Group();o.name=name;parent.add(o);o.position.set(...(pos.length?pos:[0,0,0]));return o}
export function dispose(group){
 const geo=new Set(),mats=new Set()
 group.traverse(o=>{if(o.geometry)geo.add(o.geometry);if(o.material)mats.add(o.material);if(o.isInstancedMesh)o.dispose()})
 for(const g of geo)g.dispose()
 for(const m of mats)if(!m.userData.shared)m.dispose()
 group.removeFromParent()
}
export const color=(x,s=1)=>[(x>>16)*s/255,(x>>8&255)*s/255,(x&255)*s/255]
export const ROCK=1,SKIN=2,METAL=3,JEWEL=4,LIT=5,CLOTH=6,IVORY=7,EYE=8
export class Clay{
 constructor(){this.p=[];this.c=[];this.n=[];this.u=[];this.i=[];this.k=[]}
 add(g,c,k=0,p=[0,0,0],s=[1,1,1],rot=[0,0,0],gain=1){
  const q=rot.isQuaternion?rot:new T.Quaternion().setFromEuler(new T.Euler(...rot))
  const a=g.attributes,v=V(),first=this.p.length/3,ink=color(c,gain)
  if(!a.normal)g.computeVertexNormals()
  for(let i=0;i<a.position.count;i++){
   v.fromBufferAttribute(a.position,i);v.set(v.x*s[0],v.y*s[1],v.z*s[2]).applyQuaternion(q)
   this.p.push(p[0]+v.x,p[1]+v.y,p[2]+v.z);this.k.push(k)
   v.fromBufferAttribute(a.normal,i);v.set(v.x/s[0],v.y/s[1],v.z/s[2]).normalize().applyQuaternion(q)
   this.n.push(v.x,v.y,v.z);this.c.push(...ink)
   this.u.push(a.uv?.getX(i)??0,a.uv?.getY(i)??0)
  }
  if(g.index)for(const j of g.index.array)this.i.push(first+j)
  else for(let j=0;j<a.position.count;j++)this.i.push(first+j)
  return this
 }
 oval(p,s,c,k=0,rot=[0,0,0],d=14){return this.add(unit('s'+d,()=>new T.SphereGeometry(1,d,Math.max(5,d*2/3|0))),c,k,p,s,rot)}
 block(p,s,c,k=0,rot=[0,0,0]){return this.add(unit('b',()=>new T.BoxGeometry()),c,k,p,s,rot)}
 ring(p,r,t,c,k=METAL,rot=[0,0,0],s=[1,1,1],n=24){return this.add(unit('r'+t/r+':'+n,()=>new T.TorusGeometry(1,t/r,6,n)),c,k,p,s.map(x=>r*x),rot)}
 bone(a,b,r,s,c,k=0,d=10){
  const delta=V(...b).sub(V(...a)),l=delta.length(),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),delta.normalize())
  return this.add(unit('c'+d+':'+(s/r).toFixed(3),()=>new T.CylinderGeometry(s/r,1,1,d)),c,k,a.map((v,i)=>(v+b[i])/2),[r,l,r],q)
 }
 tube(points,radii,c,k=0,n=12,d=9){
  const curve=new T.CatmullRomCurve3(points.map(p=>V(...p))),g=new T.TubeGeometry(curve,n,1,d,false)
  const a=g.attributes.position
  for(let j=0;j<=n;j++){
   const v=curve.getPointAt(j/n),t=j*(radii.length-1)/n,i=Math.min(radii.length-2,Math.floor(t)),r=mix(radii[i],radii[i+1],t-i)
   for(let l=j*(d+1);l<(j+1)*(d+1);l++)a.setXYZ(l,mix(v.x,a.getX(l),r),mix(v.y,a.getY(l),r),mix(v.z,a.getZ(l),r))
  }
  g.computeVertexNormals()
  return this.add(g,c,k)
 }
 grid(m,n,fn,c,k=0,flat=false){
  const a=[],u=[],ix=[]
  for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
   a.push(...fn(i/m,j/n));u.push(i/m,j/n)
   const f=j*(m+1)+i
   if(i*j)ix.push(f-m-2,f-m-1,f,f-m-2,f,f-1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(a,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix)
  return this.add(flat?g.toNonIndexed():g,c,k)
 }
 geometry(){
  const g=new T.BufferGeometry()
  for(const [name,data,size] of [['position',this.p,3],['normal',this.n,3],['tint',this.c,3],['uv',this.u,2],['kind',this.k,1]])g.setAttribute(name,new T.Float32BufferAttribute(data,size))
  g.setIndex(this.i);g.computeBoundingSphere();return g
 }
 bake(parent,mat,name=''){
  const mesh=new T.Mesh(this.geometry(),mat);mesh.name=name;parent.add(mesh);return mesh
 }
}
const cache=new Map()
function unit(id,build){if(!cache.has(id))cache.set(id,build());return cache.get(id)}
export function clearTools(){cache.clear()}

// Tiled strata at five frequencies. RG encode the tangent slopes, B the
// albedo, A roughness. CPU generation runs once per local resource lifetime.
let rockPixels
function strata(reuse){
 const N=256,data=reuse&&rockPixels||new Uint8Array(N*N*4)
 if(!reuse||!rockPixels){
 const height=new Float32Array(N*N),rand=rng(219)
 for(let f=4;f<=128;f*=2){
  const noise=Float32Array.from({length:f*f},()=>rand()-.5)
  const at=(a,b)=>noise[(b%f)*f+(a%f)]
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   const x=i*f/N,y=j*f/N,u=x|0,v=y|0,r=smooth(x-u)
   height[j*N+i]+=mix(mix(at(u,v),at(u+1,v),r),mix(at(u,v+1),at(u+1,v+1),r),smooth(y-v))*(4/f)**.72
  }
 }
 for(let i=0;i<N*N;i++){
  const h=height[i],x=i%N
  data.set([clamp(.5+(h-height[i+(x===255?-255:1)])*3)*255,clamp(.5+(h-height[(i+N)%(N*N)])*3)*255,clamp(.5+h*.78)*255,clamp(.72-h*.44)*255],i*4)
 }
 if(reuse)rockPixels=data // One immutable 256 KiB tile, no GL handles.
 }
 const m=new T.DataTexture(data,N,N);m.wrapS=m.wrapT=T.RepeatWrapping;m.magFilter=T.LinearFilter;m.minFilter=T.LinearMipmapLinearFilter;m.generateMipmaps=true;m.needsUpdate=true
 return m
}
export function materials(){
 const params=new URLSearchParams(globalThis.location?.search)
 const fast=['vault021c','paths021','continuity021c','cave021c'].every(k=>params.get(k)!=='0')
 const map=strata(fast)
 const uniforms={wash:{value:0},stone:{value:map},clock:{value:0},night:{value:0},iris:{value:0},dragon:{value:V(0,2.38,-9.5)},sleeping:{value:1},origin:{value:V(485,19.5,-405)}}
 const mat=new T.ShaderMaterial({defines:fast?{VAULT:1}:{},uniforms,side:T.DoubleSide,vertexShader:`
 attribute vec3 tint;attribute float kind;
 uniform vec3 origin;uniform float wash;
 varying vec3 P,N,C;varying float K;varying vec2 U;
 void main(){
  vec3 n=normal;vec4 p=vec4(position,1.);C=tint;
  #ifdef USE_INSTANCING
   p=instanceMatrix*p;
   mat3 im=mat3(instanceMatrix);
   n=im*(n/vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2])));
  #endif
  #ifdef USE_INSTANCING_COLOR
   C*=instanceColor;
  #endif
  vec4 w=modelMatrix*p; P=w.xyz-origin;
  if(wash>0.&&P.z>16.&&P.z<24.5&&abs(P.x)>5.&&P.y>.3&&C.g>C.r*1.1){
   float wind=wash*smoothstep(.3,4.,P.y)*(1.-smoothstep(6.,15.,abs(P.x)));
   w.x+=.38*sign(P.x)*wind;w.y-=.22*wind;
  }
  N=normalize((vec4(normalMatrix*n,0.)*viewMatrix).xyz);
  #if !defined(VAULT) || !defined(USE_INSTANCING)
   K=kind; U=uv;
  #endif
   gl_Position=projectionMatrix*viewMatrix*w;
 }`,fragmentShader:`
 varying vec3 P,N,C;
 // Both instanced meshes use solid metal throughout. The compiler strips
 // stone samples, skin grooves, per-pixel torchlight and cloth shading.
 #if defined(VAULT) && defined(USE_INSTANCING)
  const float K=3.;const vec2 U=vec2(0.);
 #else
  varying float K;varying vec2 U;
 #endif
 uniform vec3 origin,dragon;
 uniform float clock,night,iris,sleeping;
 uniform sampler2D stone;
 float sq(float x){return x*x;}
 float spot(vec3 n,vec3 l){return max(0.,dot(n,l));}
 void main(){
  vec3 V=normalize(cameraPosition-origin-P),n=normalize(N);
  if(dot(n,V)<0.)n=-n;
  vec3 base=C;
  float rough=.64,metal=0.,shine=.12,lit=0.;
  float inner=1.-smoothstep(10.,16.,P.z);
  float hall=1.-smoothstep(-6.,3.,P.z);
  if(K>.5&&K<1.5){
   vec3 a=abs(n);vec2 uv=a.y>.69?P.xz:(a.x>a.z?P.zy:P.xy);
   uv*=vec2(.21,.32);
   vec4 m=texture2D(stone,uv),q=texture2D(stone,uv*3.65);
   vec2 dn=(m.xy-.5)*.49+(q.xy-.5)*.21;
   float vein=abs(fract(P.y*.66+P.x*.132+m.z*.44+q.z*.145)-.5);
   base*=.59+.49*m.z+.27*q.z+.065*(1.-smoothstep(.0,.04,vein));
   n=normalize(n+(a.y>.69?vec3(dn.x,0.,dn.y):(a.x>a.z?vec3(0.,dn.y,dn.x):vec3(dn,0.))));
   rough=m.w;shine=.115;
  }else if(K>1.5&&K<2.5){
   vec2 g=U*vec2(24.,14.);
   vec2 p=fract(g)-.5,q=fract(g+.5)-.5;
   vec2 m=dot(p,p)<dot(q,q)?p:q;
   float arc=m.y+1.6*m.x*m.x;
   float cut=smoothstep(.22,.38,arc);
   base*=.835-cut*.055+.056*(.5-m.y);
   n=normalize(n+vec3(m.x,-m.y,m.x)*.057);shine=.24;rough=.43;
  }else if(K>2.5&&K<3.5){metal=1.;rough=.22;shine=.92;}
  else if(K>3.5&&K<4.5){metal=.44;shine=1.;rough=.15;lit=.29;}
  else if(K>4.5&&K<5.5){lit=1.;}
  else if(K>5.5&&K<6.5){base*=.84+.27*texture2D(stone,U*3.).z;shine=.18;}
  else if(K>6.5){shine=.34;rough=.35;if(K>7.5)lit=.68;}
  vec3 L=normalize(vec3(-.57,.79,.46)),B=normalize(vec3(.48,.73,-.78));
  vec3 R=reflect(-V,n);
  float rim=pow(1.-abs(dot(n,V)),3.);
  vec3 cool=vec3(.39,.76,1.);
  vec3 warm=vec3(1.,.61,.25);
  float key=spot(n,L),back=spot(n,B);
  float gold=hall*exp(-.027*dot(P.xz-vec2(0.,-9.5),P.xz-vec2(0.,-9.5)))*exp(-.23*max(0.,P.y-2.));
  float torch=exp(-.55*length(vec3(abs(P.x)-4.5,P.y-2.,P.z-15.)))+
   exp(-.52*length(vec3(abs(P.x)-3.5,P.y-1.6,P.z-5.)));
  float ao=mix(.59,1.,smoothstep(.0,1.9,P.y));
  float shadow=0.;
  #ifdef VAULT
  if(K<1.5||K>2.5){
  #endif
  shadow=exp(-sq((P.x-dragon.x)/2.54)-sq((P.z-dragon.z)/1.69))*smoothstep(-.28,.2,dragon.y-P.y);
  vec2 rel=P.xz-dragon.xz;
  shadow=max(shadow,.98*exp(-sq((rel.x+1.31)/1.44)-sq((rel.y-1.94)/.95))*sleeping);
  shadow=max(shadow,.86*exp(-sq((length((rel-vec2(.32,.44))*vec2(.86,1.))-2.57)/.51))*smoothstep(-.64,.52,rel.x)*sleeping);
  #ifdef VAULT
  }
  #else
  if(K>1.5&&K<2.5)shadow=0.;
  #endif
  vec3 outLight=(vec3(.44,.49,.59)+vec3(.78,.66,.48)*key+cool*back*.18)*mix(1.,.54,night);
  vec3 inLight=vec3(.195,.242,.345)+vec3(.66,.79,.98)*key*(.45+.56*hall)+cool*back*.63+
    warm*gold*(.27+.63*spot(n,normalize(vec3(-.35,-.65,.76))))+warm*torch*1.65;
  vec3 light=mix(outLight,inLight,inner)*ao*(1.-.56*shadow);
  float gloss=mix(120.,9.,rough);
  vec3 spec=(vec3(1.,.93,.74)*pow(spot(R,L),gloss)+cool*pow(spot(R,B),gloss*.43))*shine;
  vec3 col=light*base+spec+cool*rim*(.12+.27*back)*inner;
  if(metal>.0){
    float strip=smoothstep(.18,.37,R.y)-smoothstep(.58,.68,R.y);
    float env=.52+.31*R.y+.46*strip+.34*smoothstep(.77,1.,abs(R.x))+.15*sin(R.z*8.5+P.x*.3);
    vec3 gleam=base*(env+.16*key+.015)*(.95-shadow*.69)+spec*.71*(1.-shadow*.75)+vec3(1.,.86,.51)*(.33*rim+.17*strip);
    gleam+=vec3(.39,.25,.13)*pow(spot(R,normalize(vec3(.32,.68,.77))),72.);col=mix(col,gleam/(1.+.29*max(gleam-vec3(.62),vec3(0.))),metal);
  }
  if(K>2.5&&K<4.5)col*=1.-shadow*.33;
  if(K>1.5&&K<2.5)col+=vec3(.08,.034,.01)*max(0.,-n.y);
  col=mix(col,base*1.14,lit);
  if(K>.5&&K<1.5&&P.y<.34)col+=warm*gold*.38;
  
  float depth=length(cameraPosition-origin-P);
  float fog=inner*.47*smoothstep(8.,29.,depth)+(1.-inner)*.44*smoothstep(37.,77.,depth);
  col=mix(col,vec3(.18,.285,.405),fog);
  col*=1.+.055*iris*inner;
  gl_FragColor=vec4(col,1.);
 }`})
 mat.userData.shared=true;mat.userData.vault=fast
 return {mat,uniforms,dispose(){mat.dispose();map.dispose();clearTools()}}
}
