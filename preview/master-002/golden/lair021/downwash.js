import {T,V,rng,root,smooth,clamp} from './atelier.js'
import {tread,launchEnabled} from './kinetics.js'
// Follows the projected local pose. One shadow, one dust plume and one
// instanced batch of leaves. Assets belong to the existing cave group.
export function downwash(parent){
 if(!launchEnabled)return null
 const g=root(parent,'Wind under the sails'),seed=rng(9137),o=new T.Object3D()
 const shade=new T.Mesh(new T.PlaneGeometry(1,1,16,10),new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{opacity:{value:0},span:{value:0}},
  vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform float opacity,span;void main(){
    float body=length(v*vec2(2.33,5.1)),wings=length(vec2((v.x+.11-.3*abs(v.y))*6.8,v.y*2.15));
    float a=1.-smoothstep(.26,1.,min(body,mix(2.,wings,span)));
    gl_FragColor=vec4(.048,.042,.09,opacity*a);
  }`}))
 shade.rotation.x=-Math.PI*.5;shade.renderOrder=2;g.add(shade)
 const leaves=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshLambertMaterial(),45)
 leaves.frustumCulled=false;g.add(leaves)
 const particles=Array.from({length:84},(_,i)=>{
  if(i<45)leaves.setColorAt(i,new T.Color([0x947231,0x829742,0x506033][i%3]))
  return [seed()*6.28,seed()*4.6,seed()*2.9,seed()]
 })
 const dust=new T.Points(new T.BufferGeometry(),new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{amount:{value:0}},
  vertexShader:`void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
  gl_PointSize=clamp(670./max(1.,-p.z),1.,135.);}`,
  fragmentShader:'uniform float amount;void main(){float a=1.-smoothstep(.12,.49,length(gl_PointCoord-.5));gl_FragColor=vec4(.81,.72,.56,a*.16*amount);}'
 }))
 const points=new T.Float32BufferAttribute(new Float32Array(particles.length*3),3)
 dust.geometry.setAttribute('position',points);dust.frustumCulled=false;g.add(dust)
 // Tufts root on the shoulder. The wind pulse reaches outer blades later.
 const blades=new T.InstancedMesh(new T.ConeGeometry(.035,.49,4).translate(0,.23,0),new T.MeshLambertMaterial(),96)
 blades.frustumCulled=false;g.add(blades)
 const bases=Array.from({length:96},(_,i)=>{
  const x=(i%2?-1:1)*(4.5+seed()*2),z=23+4*seed()
  blades.setColorAt(i,new T.Color([0x63753b,0x566338,0x839052][i%3]))
  return [x,tread(x,z),z]
 })
 let last=-1,previous=-1
 return (a,t,state)=>{
  g.visible=a.z>12&&a.travel>.04
  if(!g.visible)return
  shade.visible=a.z>14
  const spread=a.wings
  shade.scale.set(10,9+10*spread,1)
  shade.position.set(a.x,tread(a.x,a.z)+.059,a.z)
  shade.rotation.z=-a.yaw
  shade.material.uniforms.opacity.value=.37/(1+.08*Math.max(0,a.y))
  shade.material.uniforms.span.value=spread
  if(last===t)return
  last=t
  const force=a.wash||0
  dust.visible=leaves.visible=force>.015
  if(!dust.visible&&previous===0)return
  previous=force
  bases.forEach(([x,y,z],i)=>{
   o.position.set(x,y,z);o.rotation.set(.16*Math.sin(i),0,Math.sign(x)*(-.22-.99*force)+.22*Math.sin(1.7*i))
   o.scale.setScalar(1+.26*Math.cos(i));o.updateMatrix();blades.setMatrixAt(i,o.matrix)
  })
  blades.instanceMatrix.needsUpdate=true
  if(!dust.visible)return
  dust.material.uniforms.amount.value=force
  particles.forEach(([angle,r,h,lag],i)=>{
   const u=(lag+t*.82)%1,v=(2+r)*(.61+u)
   const x=Math.sin(angle)*v,z=27+Math.cos(angle)*v,y=.06+force*(.3+h)*4*u*(1-u)
   points.setXYZ(i,x,y,z)
   if(i<leaves.count){
    o.position.set(x,y,z);o.rotation.set(3*t+angle,2*t+lag,t*5)
    o.scale.set(.156,.019,.081).multiplyScalar(Math.sin(Math.PI*u)*force)
    o.updateMatrix();leaves.setMatrixAt(i,o.matrix)
   }
  })
  leaves.instanceMatrix.needsUpdate=true;points.needsUpdate=true
 }
}
