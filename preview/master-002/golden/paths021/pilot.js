import {landmarks} from './sheet.js'
import {clearance,travel,views} from '../castle021/camera.js'
import {local,xyz} from '../castle021/stone.js'
import {districts270} from '../placement270.js'
import {ground} from '../world019/lattice020.js'
const smooth=t=>t*t*(3-2*t)
const cave=k=>k==='hoard'||k==='dragon_peaks'
const roofs=[...Object.values(districts270).flatMap(d=>d.houses.map(h=>[...h.p,4.6,8.6])),
 [460,55,11,15],[455,680,9,34],[111,51,10,19],[485,-412,22,25]]
// 48 sightline samples per frame. Conservative buckets retain every roof
// whose padded footprint can contribute, including across negative grid cells.
const tile=x=>Math.floor(x/32),key=(i,j)=>i*1024+j,buckets=new Map(),empty=[]
for(const roof of roofs){
 const [x,z,r]=roof,w=r+2
 roof[3]+=ground(x,z)
 for(let i=tile(x-w);i<=tile(x+w);i++)for(let j=tile(z-w);j<=tile(z+w);j++){
  const id=key(i,j)
  if(!buckets.has(id))buckets.set(id,[])
  buckets.get(id).push(roof)
 }
}
export function arc(a,b,limit){
 const length=Math.hypot(a.x-b.x,a.z-b.z)
 const rise=Math.min(.28*length,Math.max(0,limit-Math.max(a.r,b.r)))
 // At high altitude a larger world distance subtends the same view angle.
 // Keep local pans slow. Longer journeys can cover more ground at the apex.
 const speed=89+Math.min(112,length*.094)
 const duration=Math.min(12,.88+length/speed+Math.abs(a.r-b.r)*.008)
 return {duration,at(out,t){
  const u=smooth(t)
  for(const k of ['x','z','r','p','a'])out[k]=a[k]+(b[k]-a[k])*u
  out.r+=rise*Math.sin(Math.PI*u)
 }}
}
export function pilot({root,picker,presets,eye,focus,cam,runtime},signal){
 const {assist,pose,to}=cam,original=picker.onchange,sites=landmarks(presets,picker)
 let trip,arrive,replay=false,transition,lastId=picker.value,fromRoad=false
 let previous
 // Take a durable snapshot only at a change of destination.
 const remember=()=>previous&&{eye:previous.eye.clone(),focus:previous.focus.clone(),fov:previous.fov}
 assist.enabled=true
 assist.territory=(x,z)=>{
  let min=94,found
  for(const s of sites){
   const d=Math.hypot(x-s.x,z-s.z)
   if(d<min){min=d;found=s.name}
  }
  return found
 }
 assist.roof=(x,z)=>{
  let h=0
  for(const [a,b,r,y] of buckets.get(key(tile(x),tile(z)))||empty){
   if(Math.abs(x-a)>r+2||Math.abs(z-b)>r+2)continue
   h=Math.max(h,y*smooth(Math.min(1,Math.max(0,(r+2-Math.hypot(x-a,z-b))/2))))
  }
  return h
 }
 const preload=runtime.camera.prefetch
 function stop(){
  assist.cancelFollow?.()
  if(trip||arrive){
   trip=arrive=null;assist.flying=false;preload?.(null);Object.assign(to,pose)
  }
 }
 assist.stop=stop
 for(const id of ['plus','minus','tilt'])root.querySelector('#'+id).addEventListener('click',()=>{if(assist.flying)stop()},{capture:true,signal})
 root.addEventListener('lair-arrive',()=>{fromRoad=true},{signal})
 picker.onchange=e=>{
  const id=picker.value
  if(replay)return
  stop()
  const direct=fromRoad&&cave(id);fromRoad=false
  if(!presets[id]||direct||views[id]&&views[lastId]||cave(id)&&cave(lastId)){
   lastId=id;return original(e)
  }
  if(views[lastId]||cave(lastId)){
   const exit=views[lastId]?'foothills021':'pass021'
   cam.aim(...presets[exit],true)
   transition={...remember(),time:0,castle:!!views[lastId]}
  }
  const aim=views[id]?'foothills021':cave(id)?'pass021':id
  const [x,z,r,a,p]=presets[aim]
  cam.aim(x,z,r*(eye.aspect>1?.77:1),a,p)
  picker.value=lastId='free021'
  trip={...arc({...pose},{...to},cam.maxRange),id,elapsed:0}
  assist.flying=true;preload?.({x,z})
 }
 assist.fly=dt=>{
  if(!trip)return false
  if(transition)return true
  const t=Math.min(1,(trip.elapsed+=dt)/trip.duration)
  trip.at(pose,t)
  if(t===1){arrive=trip.id;trip=null}
  return true
 }
 function frame(dt){
  if(transition){
   const a=transition,u=Math.min(1,(a.time+=dt)/2.05),f=smooth(u)
   if(a.eye){
    if(a.castle){
     const x=local(a.eye),y=local(eye.position)
     eye.position.copy(xyz(...travel(x,y,u,clearance(x,y)).toArray()))
    }else eye.position.lerp(a.eye,1-f)
    focus.lerp(a.focus,1-f)
    eye.fov=a.fov*(1-f)+(eye.aspect<1?46:37)*f
    if(views[picker.value])eye.fov=a.fov*(1-f)+(eye.aspect<.86?Math.min(83,views[picker.value][3]+23):views[picker.value][3])*f
    eye.updateProjectionMatrix();eye.lookAt(focus);eye.updateMatrixWorld()
   }
   if(u===1)transition=null
  }
  previous??={eye:eye.position.clone(),focus:focus.clone()}
  previous.eye.copy(eye.position);previous.focus.copy(focus);previous.fov=eye.fov
  if(!arrive)return
  const id=arrive;arrive=null;assist.flying=false;preload?.(null)
  if(views[id])transition={...remember(),time:0,castle:true}
  if(cave(id)){root.dispatchEvent(new CustomEvent('lair-arrive',{detail:remember()}));fromRoad=false}
  picker.value=lastId=id;replay=true
  try{picker.dispatchEvent(new Event('change'))}finally{replay=false}
 }
 return {frame}
}
