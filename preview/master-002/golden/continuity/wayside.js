import {neighbours} from './neighbours.js'
// Stateless schedules evaluated against the colony calendar. Reopening an
// area, pausing and restoring a save never reset the journeys.
import {encounters} from './encounters.js'
import * as T from '../../foundation/vendor/three.module.min.js'
import {roads,line,world} from '../world255.js'
import {roundBends} from '../placement270.js'
import {ground} from '../world019/lattice020.js'
import {CARAVAN_ROUTES_019 as routes} from '../world019/biomes.js'
import {caravan,journey} from '../trader268.js'
import {glades,gladeModels,meadow} from './glades.js'
import {roadsideActors} from '../life255.js'

const {sin,cos,hypot,atan2,PI,min,max,floor}=Math
const clamp=t=>max(0,min(1,t))
const smooth=t=>(t=clamp(t),t*t*(3-2*t))
function road(points){
 const control=points.flatMap(([x,z],i)=>{
  if(i===points.length-1)return [new T.Vector3(x,0,z)]
  const [a,b]=points[i+1],n=Math.ceil(hypot(a-x,b-z)/2.5)
  return Array.from({length:n},(_,j)=>new T.Vector3(x+(a-x)*j/n,0,z+(b-z)*j/n))
 })
 const spline=new T.CatmullRomCurve3(control)
 spline.arcLengthDivisions=control.length*7
 const length=spline.getLength()
 return {length,at:d=>spline.getPointAt(clamp(d/length))}
}
// The fourth road connects the eastern opening of the market to the
// north entrance of Stone. Leave both busy town centres free.
const followRoad=new URLSearchParams(globalThis.location?.search).get('cart021c')!=='0'
function tradeRoad(){
 const legacy=line(roads[3]).slice(12,-10)
 if(!followRoad)return road(legacy)
 // The paint mask rounds the bends *after* projecting each control point.
 // Preserve the village clearances by projecting both old stops onto that line.
 const path=roundBends(roads[3].map(p=>world(...p)))
 function nearest([x,z]){
  let best=Infinity,stop
  for(let i=1;i<path.length;i++){
   const [a,b]=path[i-1],[u,v]=path[i],dx=u-a,dz=v-b
   const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1))
   const p=[a+dx*t,b+dz*t],d=hypot(x-p[0],z-p[1])
   if(d<best){best=d;stop={i,p}}
  }
  return stop
 }
 const start=nearest(legacy[0]),end=nearest(legacy.at(-1))
 return road([start.p,...path.slice(start.i,end.i),end.p])
}
const stone={...tradeRoad(),ends:['Северный лес','Каменный край']}
const tracks=routes.map(({points,width,id},i)=>{
 const path=road(points)
 return {...path,id,days:Math.ceil(path.length/59),verge:width*.26,phase:(i*17+2)%100/100}
})
const ramp=t=>t<=0?0:t<1?.5*t*t:t-.5
const destinations=['Замок рыцарей','Магический лес','Башня магов','Особняк вампира','Кладбище','Драконий перевал','Северная тропа']
function walk({id,phase,length,days,at,verge},i,s){
 const n=s.day-1+floor(days*phase),reverse=floor(n/days)%2
 const clock=s.dayFraction*60-1.6-3*phase
 const u=(ramp(clock)-ramp(clock-28))/28
 const distance=2+(length-4)*((n%days+u)/days)
 const d=reverse?length-distance:distance
 const p=at(d),a=at(d-.55),b=at(d+.55)
 const angle=atan2(b.x-a.x,b.z-a.z)
 const rest=clock<=0||clock>=29
 const yaw=angle+PI*(reverse+(n%days===days-1?smooth((clock-33)/4):0))
 const x=p.x+verge*cos(angle),z=p.z-verge*sin(angle)
 const courier=i%3===0
 return {id:'walker_'+id,name:courier?'Посыльный':'Путник',kind:'traveller',projected:[x,z],
  region:i%4,job:courier?'посыльный':'путник',x,z,yaw,stage:rest?'sit':'walk',activity:rest?'idle':'walk',
  caption:rest?'Привал':reverse?'К развилке':destinations[i]}
}
export function commerce(s){
 const delivery=journey(s.day,s.dayFraction,stone)
 const {person,yaw,x,z,work,load}=delivery
 Object.assign(person,{x:person.projected[0],z:person.projected[1],id:'stoneTrader',name:'Купчиха',kind:'merchant',region:3})
 const horse={id:'stoneHorse',name:'Гнедая лошадь',kind:'animal',yaw,activity:'fauna',
  x:x+2.01*sin(yaw),z:z+2.01*cos(yaw),stage:delivery.speed>.2?'roam':work>5?'feed':'idle'}
 horse.projected=[horse.x,horse.z]
 const travellers=tracks.map((road,i)=>walk(road,i,s))
 // A partner approaches the unloading point from the actual market road.
 const dawn=followRoad&&delivery.t<5
 const u=smooth((work-2)/3)*(1-smooth((work-9)/3))*(dawn?smooth(delivery.t/1.5):1)
 const near=!dawn&&work>4.8&&work<9.3
 const dx=(.72*cos(yaw)-1.9*sin(yaw))*(1-u),dz=1.35*u-(.72*sin(yaw)+1.9*cos(yaw))*(1-u)
 const porter={id:'stonePorter',kind:'traveller',name:'Погонщик',job:'погонщик',region:1,
   x:person.x+dx,z:person.z+dz,yaw:near?PI:yaw,stage:near?'listen':load==='rest'?'sit':'walk',
   activity:near?'social':load==='rest'?'idle':'walk'}
 if(followRoad&&work<2){
  // Sample an independent point on the verge. Rigidly offsetting a cart's
  // tangent pushes the porter through the bushes on a tight inside turn.
  const behind=delivery.d-delivery.sign*1.9,p=stone.at(behind)
  const onRoad=stone.length*clamp(behind/stone.length)
  const a=stone.at(onRoad-.6),b=stone.at(onRoad+.6)
  const angle=atan2(b.x-a.x,b.z-a.z),extra=behind-onRoad
  const w=1-smooth(work/2)
  porter.x+=(p.x+cos(angle)+extra*sin(angle)-porter.x)*w
  porter.z+=(p.z-sin(angle)+extra*cos(angle)-porter.z)*w
  porter.yaw+=w*atan2(sin(angle-yaw+(delivery.sign<0?PI:0)),cos(angle-yaw+(delivery.sign<0?PI:0)))
 }
 porter.projected=[porter.x,porter.z]
 if(near){
  Object.assign(person,{activity:'social',stage:'speak',caption:'Обсуждает доставку',yaw:0,peer:porter.id})
  porter.peer=person.id
 }
 const actors=[person,horse,porter,...travellers]
 const markers=[{id:'wagon021c',x,z,y:delivery.y,kind:'caravan',name:'Обоз · '+delivery.destination,activity:person.caption},
  ...actors.map(a=>({id:a.id,x:a.x,z:a.z,kind:a.kind,job:a.job,name:a.name,activity:a.caption||a.activity,yaw:a.yaw}))]
 return {delivery,actors,markers}
}
export async function countryside(scene){
 const caravanRoot=new T.Group()
 caravanRoot.name='Обоз Каменного края'
 scene.add(caravanRoot)
 const wagon=caravan(caravanRoot,true)
 const specs=[['Rogue_Hooded',.641,0xffd0ad],['Horse',.368,0xffe6c1],['Barbarian',.626,0xbbd8e6],
  ...tracks.map((r,i)=>[i%2?'Barbarian':'Rogue_Hooded',.586+r.phase*.071,[0xf4deb7,0xb5c9db,0xd3c4ef][i%3]])]
 const flags=new URLSearchParams(globalThis.location?.search)
 const watch=flags.get('reactions021c')!=='0'?encounters():null
 const social=flags.get('neighbours021c')!=='0'?neighbours():null
 const gestures=scene.userData.attention=watch?.active||new Map()
 const fauna=meadow(scene)
 const pool=await roadsideActors(scene,[...specs,...gladeModels],ground)
 const cone=new T.Frustum(),pv=new T.Matrix4()
 let last,delay=0
 function update(s,w,season,night,eye,focus,poses,flight){
  const t=(s.day+s.dayFraction)*60
  const step=last==null?0:max(0,min(.4,t-last));last=t
  const caution=watch?.active.get('stoneTrader')
  delay=max(0,min(s.dayFraction*60,delay+step*(caution?.strength>.48?1:-.39)))
  const state=commerce({...s,dayFraction:s.dayFraction-delay/60})
  if(caution?.strength>.48)state.delivery.speed=0
  for(const a of state.actors)a.roadside=true
  const wildlife=glades(s,w,season,night)
  const d=poses.find(p=>p.kind==='dragon')
  const overhead=d&&['taking_off','flying','landing'].includes(d.state)
  const dragon=!overhead?null:flight?{x:485+flight.x,y:19.5+flight.y,z:-405+flight.z,yaw:flight.yaw,flap:flight.flap}:d.position
  const responses=watch?.update(t,dragon,[...w.actors,...state.actors,...wildlife.beasts,...wildlife.fowl,...poses.filter(p=>p.kind==='knight')],s.weather==='Буря')
  if(!watch)gestures.clear()
  social?.(t,w,state,wildlife,season,night,s.weather==='Буря',scene.userData.campFires||[],gestures)
  state.actors.push(...wildlife.beasts.slice(0,gladeModels.length))
  for(const a of [...wildlife.beasts,...wildlife.fowl])if(a.species!=='bird')
   state.markers.push({id:a.id,name:a.name,kind:a.kind,x:a.x,z:a.z,y:a.y,yaw:a.yaw,activity:a.caption||a.stage})
  fauna.update(wildlife,t,focus,season.snow)
  wagon(state.delivery,focus)
  cone.setFromProjectionMatrix(pv.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse))
  for(const [i,a] of state.actors.entries()){
   const close=hypot(a.x-focus.x,a.z-focus.z)<(i<3?55:48)
   pool.draw[i](close?a:null,step,cone)
  }
  return {markers:state.markers,responses:gestures}
 }
 return {update,dispose(){
  delete scene.userData.attention;fauna.dispose();pool.dispose();caravanRoot.removeFromParent()
  caravanRoot.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
 }}
}
