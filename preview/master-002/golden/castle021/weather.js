import {T,Mason,V,root,tau,pi,rng,red,cream,light,gold,iron,edge} from './stone.js'
import {pine} from './rise.js'
const {cos,sin}=Math
export function weather(parent,kit){
 const r=rng(526),m=kit.mat,holly=new Mason()
 pine(holly,8.14,0,9.73,4.42)
 for(let j=0;j<52;j++){
  const y=1+j*.051,a=j*.671,w=(4.53-y)*.349
  holly.oval([8.14+w*sin(a),y,9.73+w*cos(a)],[.087,.104,.087],j%3?gold:red,5,[],6)
 }
 for(let j=0;j<4;j++)holly.block([8.14,4.49,9.73],[.081,.839,.104],gold,5,[0,0,j*pi/4])
 for(const z of [15.48,-3.018])for(let i=0;i<42;i++){
  const x=(i/41-.5)*8.64,y=5.59-.664*Math.abs(sin(x*.747))
  holly.oval([x,y,z],[.134,.124,.148],0x24604a,0,[],6)
  holly.oval([x,y-.134,z+.133],[.069,.102,.069],[red,gold,cream][i%3],5,[],6)
 }
 const winter=holly.bake(parent,m,'Midwinter garlands')
 const flight=new Mason()
 for(const s of [-1,1]){
  flight.bone([0,0,0],[s*.361,.162,.126],.072,.043,edge,0,5)
  flight.bone([s*.361,.162,.126],[s*.633,.031,-.084],.058,.002,edge,0,5)
 }
 flight.oval([0,0,0],[.091,.09,.282],edge,0,[],6)
 const birds=new T.InstancedMesh(flight.geometry(),m,9)
 parent.add(birds)
 // One transparent point batch for smoke, sparks, firelight and petals.
 const n=128,g=new T.BufferGeometry(),a=new Float32Array(n*3),mood=new Float32Array(n*4)
 g.setAttribute('position',new T.BufferAttribute(a,3))
 g.setAttribute('tone',new T.BufferAttribute(mood,4))
 const dust=new T.Points(g,new T.ShaderMaterial({
  transparent:true,depthWrite:false,vertexShader:`attribute vec4 tone;varying vec4 C;void main(){
   C=tone;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
   gl_PointSize=clamp(abs(C.a)*460./max(1.,-p.z),1.,182.);
  }`,fragmentShader:`varying vec4 C;void main(){float d=length(gl_PointCoord-.5);
   gl_FragColor=vec4(C.rgb,(1.-smoothstep(.0,.5,d))*(C.a<0.?.17:.78));}`
 }))
 dust.frustumCulled=false;parent.add(dust)
 const pivot=new T.Object3D()
 return function paint(t,night,season){
  winter.visible=season.snow>.4
  for(let i=0;i<9;i++){
   const u=t*(.173+i*.0016)+i*.343
   pivot.position.set(17*cos(u)+2*i,22.58+sin(u*3)+i%3,15*sin(u)-9)
   pivot.rotation.set(.113,-u,.264*sin(t+i));pivot.scale.y=1+.65*sin(4*t+i)
   pivot.updateMatrix();birds.setMatrixAt(i,pivot.matrix)
  }
  birds.visible=night<.68;birds.instanceMatrix.needsUpdate=true
  let k=0
  function mote(x,y,z,c,b,d,w){
   a[k*3]=x;a[k*3+1]=y;a[k*3+2]=z
   mood[k*4]=c;mood[k*4+1]=b;mood[k*4+2]=d;mood[k*4+3]=w;k++
  }
  for(let i=0;i<19;i++){
   const f=(t*.174+i/19)%1
   mote(11.84+f*f*4,6.69+f*6.53,-3.09+f*.88*sin(t+i*.4),.63,.65,.69,-(1.11+f)*sin(pi*f))
  }
  for(let i=0;i<29;i++){
   const h=(t*.82+i*.213)%1
   mote(10.49+sin(i)*.27,1+h*1.41,-3.09+cos(i)*1.13,1,.65,.13,.048*(1-h))
  }
  for(const s of [-1,1]){
   mote(2.52*s,2.52,16.05,1,.44,.11,-2.14)
   for(const z of [-8.52,-.126,8.52])mote(14.78*s,6.44,z,1,.61,.143,-1.96)
   mote(s*1.7,2.51,-3.76,1,.49,.09,-1.683)
  }
  for(let j=0;j<4;j++)mote(10.26,1.13,-3.91+j*.558,1,.37,.036,-2.16+.163*sin(t*9+j))
  if(season.weights[0]+season.weights[2]>.5||season.snow>.31)for(let i=0;i<60;i++){
   const f=(i*.163+t*.146)%1
   mote(sin(i+f)*11,10-10*f,cos(i*13.4)*10,1,season.snow>.31?1:.64,season.weights[2]>.5?.14:.88,.091)
  }
  g.setDrawRange(0,k);g.attributes.position.needsUpdate=g.attributes.tone.needsUpdate=true
 }
}
