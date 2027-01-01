// Midwinter ornaments in metres, attached to the same houses the colony shows.
// No planner geometry, colliders, calendar, random state or save keys are changed.
import {T,V,Clay,tau} from '../lair021/atelier.js'
import {ground} from '../world019/lattice020.js'
import {districts270} from '../placement270.js'
import {waterLevel} from '../terrain255.js'
const {sin,cos,hypot}=Math
const snow=0xf5fbff,ice=0xb6d5e6,evergreen=0x164637,gold=0xffc963,ruby=0xbd2c37
const schemes=[ruby,0x297488,0xdb4431,0x5d4286,0x745198]
const ball=(m,p,r,c,light=0)=>m.oval(p,[r,r,r],c,light,[],6)
function garland(m,z,y,length,accent){
 const curve=u=>[length*(u-.5),y-.23*sin(Math.PI*u),z]
 for(let j=0;j<14;j++){
  const p=curve((j+.5)/14)
  m.oval(p,[length/18,.076,.085],j%2?evergreen:0x2d6851,0,[],6)
  if(j%2)ball(m,[p[0],p[1]-.06,z+.062],.054,j%4===1?accent:gold,j%4===1?0:1)
  if(j%3===0)m.bone([p[0],y+.04,z-.068],[p[0],y-.15-.17*(j%4)/3,z-.068],.047,.004,ice,0,5)
 }
}
function wreath(m,z,accent){
 m.ring([0,1.77,z+.063],.252,.068,evergreen,0,[],[1,1,1],14)
 for(let j=0;j<12;j++){
  const a=j*tau/12
  ball(m,[.254*cos(a),1.77+.254*sin(a),z+.132],j%3?.031:.047,j%3?ruby:gold)
 }
 for(const s of [-1,1]){
  m.oval([s*.073,2.008,z+.149],[.09,.062,.047],accent,0,[0,0,s*.32],6)
  m.block([s*.053,1.917,z+.139],[.05,.156,.016],accent,0,[0,0,s*.29])
 }
 ball(m,[0,2.005,z+.189],.046,gold)
}
function snowman(m,x,y,z,accent){
 const lump=(dx,dy,dz,r,c)=>ball(m,[x+dx,y+dy,z+dz],r,c)
 lump(0,.239,0,.316,snow);lump(0,.623,0,.231,snow);lump(0,.912,0,.158,snow)
 m.bone([x,y+.742,z],[x,y+.819,z],.212,.159,accent,0,9)
 m.block([x+.081,y+.667,z+.214],[.077,.238,.063],accent,0,[0,0,.29])
 m.bone([x,y+1.021,z],[x,y+1.218,z],.155,.017,accent,0,8)
 lump(0,1.217,0,.058,snow)
 for(const s of [-1,1]){
  lump(s*.061,.946,.14,.022,0x342230)
  m.bone([x+s*.2,y+.608,z],[x+s*.425,y+.774,z-.08],.021,.009,0x54352a,0,5)
 }
 m.bone([x,y+.909,z+.134],[x+.047,y+.911,z+.284],.036,.003,0xe4722a,0,5)
 for(let j=0;j<2;j++)lump(0,.528+j*.104,.219,.026,0x382735)
}
function tree(m,x,y,z,height,accent){
 const at=(u,v,w)=>[x+height*u,y+height*v,z+height*w]
 m.bone(at(0,0,0),at(0,.3,0),height*.049,height*.041,0x7d482a,0,8)
 for(let layer=0;layer<4;layer++){
  const top=.54+layer*.148,w=.263-layer*.046
  for(let j=0;j<10;j++){
   const a=j*tau/10+layer*.32
   const branch=(l,h)=>at(w*l*cos(a),top-h,w*l*sin(a))
   m.bone(branch(.98,.322),branch(.04,0),height*.103*(1-layer*.136),.001,layer%2?0x256049:evergreen,0,6)
   m.oval(branch(1,.26),[w*.51*height,.034*height,w*.31*height],snow,0,[0,-a,-.4],6)
   if(!(j%2))ball(m,branch(1.38,.323),height*.027,(j+layer)%3?gold:accent,(j+layer)%3?1:0)
  }
 }
 for(let j=0;j<4;j++)m.block(at(0,1.024,0),[height*.025,height*.165,.048],gold,1,[0,0,j*Math.PI/4])
}
function facade(region,i){
 const m=new Clay(),witch=region===4,accent=schemes[region]
 const z=[i===0?1.69:i%3===2?1.91:1.27,1.48,i===1?1.43:1.34,1.425,1.44][region]
 const w=[i===0?1.69:1.265,1.55,1.43,1.51,1.78][region]
 wreath(m,z,accent)
 const mill=region===0&&i===0
 garland(m,z+(mill?1.043:witch?.302:region===1?.59:.167),mill?2.54:2.68,w*1.88,accent)
 for(const side of [-1,1]){
  for(let k=0;k<3;k++){
   const u=(k-1)*.17
   m.oval([side*(w-.11+u),.024,z+.17-.47*u],[.33,.16+.063*k,.326],k===0?ice:snow,0,[],7)
  }
 }
 if(i===0||witch) snowman(m,-w+.02,.136,z+.471,accent)
 return m
}
function market(station,region){
 const m=new Clay(),w=station.w*.5,d=station.d*.5,accent=schemes[region]
 garland(m,d,2.18,2*w,accent)
 // A potted spruce on the counter's far corner leaves the delivery lane clear.
 m.bone([w-.21,.81,.22],[w-.21,1.019,.22],.119,.15,0x99422d,0,8)
 tree(m,w-.21,1.017,.22,.93,accent)
 for(let j=0;j<3;j++){
  const x=-w+.224+j*.332,h=.209+j*.059
  m.block([x,.826+h/2,d-.29],[.306,h,.261],j%2?0x39576a:accent)
  m.block([x,.826+h/2,d-.29],[.052,h+.011,.268],gold)
 }
 return m
}
function tracks(group){
 const count=232,mat=new T.MeshBasicMaterial({color:0x7190af,transparent:true,opacity:.48,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
 const g=new T.CircleGeometry(1,8);g.rotateX(-Math.PI/2)
 const marks=new T.InstancedMesh(g,mat,count)
 marks.name='Snow impressions';marks.count=0;marks.frustumCulled=false;group.add(marks)
 const last=new Map(),obj=new T.Object3D(),ages=new Float64Array(count)
 let cursor=0,time=-1
 function print(x,z,a,w,l,t){
  const y=ground(x,z)
  if(y<waterLevel)return
  obj.position.set(x,y+.031,z)
  obj.rotation.set(Math.atan((ground(x,z-.12)-ground(x,z+.12))/.24),0,Math.atan((ground(x+.12,z)-ground(x-.12,z))/.24))
  obj.rotateY(a);obj.scale.set(w,1,l);obj.updateMatrix()
  ages[cursor]=t;marks.setMatrixAt(cursor,obj.matrix);marks.count=Math.max(marks.count,cursor+1)
  cursor=(cursor+1)%count
 }
 function clear(){last.clear();marks.count=cursor=0;ages.fill(0);time=-1}
 function update(t,focus,actors){
  if(t-time<.095&&time<=t)return
  if(time>t||t-time>1)clear()
  time=t
  for(const a of actors){
   if(a.inside||!['resident','animal','traveller','merchant','caravan','knight'].includes(a.kind)||hypot(a.x-focus.x,a.z-focus.z)>26)continue
   if(a.kind==='knight'&&a.x< -446)continue
   const p=last.get(a.id),cart=a.kind==='caravan'
   if(!p||t-p.t>1.3){last.set(a.id,{x:a.x,z:a.z,t,side:1});continue}
   const d=hypot(a.x-p.x,a.z-p.z)
   if(d<(cart?.22:.397))continue
   const angle=Math.atan2(a.x-p.x,a.z-p.z)
   if(d<3)for(const side of cart?[-1,1]:[p.side]){
    const radius=side*(cart?.59:.096)
    print(a.x+radius*cos(angle),a.z-radius*sin(angle),angle,cart?.067:.072,cart?Math.min(.6,.11+d*.56):a.kind==='animal'?.091:.13,t)
   }
   Object.assign(p,{x:a.x,z:a.z,t,side:-p.side})
  }
  for(let i=0;i<marks.count;i++)if(ages[i]&&t-ages[i]>15){
   ages[i]=0;marks.setMatrixAt(i,obj.matrix.makeScale(0,0,0))
  }
  marks.instanceMatrix.needsUpdate=true
 }
 return {marks,update,clear}
}
export function festival(scene){
 const group=new T.Group();group.name='Midwinter';scene.add(group)
 const material=new T.MeshLambertMaterial({vertexColors:true}),glow={value:.4}
 material.onBeforeCompile=s=>{
  s.uniforms.holidayLight=glow
  s.vertexShader='attribute float kind;varying float lamp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n lamp=kind;')
  s.fragmentShader='uniform float holidayLight;varying float lamp;\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=lamp*holidayLight*vec3(1.,.51,.1);\n#include <opaque_fragment>')
 }
 const decor=[],queue=[],steps=tracks(group)
 function build(clay,name,owner){
  const g=clay.geometry()
  const colors=g.attributes.tint
  for(let i=0;i<colors.array.length;i++)colors.array[i]=Math.pow(colors.array[i],2.2)
  g.setAttribute('color',colors);g.deleteAttribute('tint')
  const mesh=new T.Mesh(g,material);mesh.name=name;group.add(mesh)
  if(owner){mesh.position.copy(owner.position);mesh.rotation.copy(owner.rotation)}
  decor.push({mesh,owner});return mesh
 }
 function gather(){
  for(const obj of scene.children){
   const h=obj.userData.house||obj.userData.record
   if(Number.isInteger(h?.region)&&Number.isInteger(h?.i)||obj.name==='WitchGround')queue.push({owner:obj,create:()=>build(facade(h?.region??4,h?.i??0),'Holly · '+obj.name,obj)})
  }
  for(const [region,d] of districts270.entries()){
   const station=d.stations.find(a=>a.key==='market')
   if(!station)continue
   const [x,z]=station.p
   queue.push({owner:{position:V(x,ground(x,z),z),visible:true},create:()=>build(market(station,region),'December fair').position.set(x,ground(x,z),z)})
  }
  const m=new Clay()
  // Keep the bridge and garrison route clear. Gate decorations hang on the towers.
  for(const side of [-1,1]){
   for(let j=-5;j<=5;j++){
    const a=j*.244,x=side*3.656+1.958*sin(a),z=13.747+1.958*cos(a)
    m.oval([x,5.749,z],[.39,.133,.178],snow,0,[0,a,0],7)
    if(j%2)m.bone([x,5.702,z],[x,5.304+.142*cos(j),z],.066,.001,ice,0,5)
   }
  }
  const gate=build(m,'Highland gate frost')
  gate.rotation.y=Math.PI/2;gate.position.set(-465,23.5,130)
  const spruce=new Clay();tree(spruce,0,0,0,2.85,schemes[4])
  const x=-2.69,z=1.01
  build(spruce,'Witch’s lantern fir').position.set(x,ground(x,z),z)
 }
 let prepared=false
 function update(s,season,night,eye,focus,actors=[]){
  const enabled=season.snow>.27
  if(!enabled){if(group.visible)steps.clear();group.visible=false;return}
  group.visible=true
  if(!prepared){gather();prepared=true}
  glow.value=.31+.76*night
  for(let k=0;k<2;k++){
   const i=queue.findIndex(q=>q.owner.visible&&q.owner.position.distanceToSquared(focus)<65*65)
   if(i<0)break
   queue.splice(i,1)[0].create()
  }
  for(const {mesh,owner} of decor){
   mesh.visible=(!owner||owner.visible)&&mesh.position.distanceToSquared(focus)<75*75
   if(mesh.name==='Highland gate frost')mesh.visible&&=!!scene.getObjectByName('Court of the Kestrel')
  }
  steps.update((s.day+s.dayFraction)*60,focus,actors)
 }
 function dispose(){
  for(const {mesh} of decor)mesh.geometry.dispose()
  steps.marks.dispose();steps.marks.geometry.dispose();steps.marks.material.dispose()
  material.dispose();group.removeFromParent();decor.length=queue.length=0;steps.clear()
 }
 return {update,dispose}
}
