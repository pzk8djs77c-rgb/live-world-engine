import {keyOf,temperament} from './encounters.js'
import {districts270} from '../placement270.js'
import {smooth} from '../lair021/atelier.js'
const {hypot,min,max,atan2,cos,sin}=Math
const place=a=>a.projected||[a.visualX??a.x,a.visualZ??a.z]
// Build once per simulation update. Preserve original tie order at cell edges.
export function localIndex(people){
 const cells=new Map(),cell=v=>Math.floor(v/8),key=(i,j)=>i*65536+j
 for(let i=0;i<people.length;i++){
  const [x,z]=place(people[i])
  if(!Number.isFinite(x+z))continue
  const k=key(cell(x),cell(z))
  if(!cells.has(k))cells.set(k,[])
  cells.get(k).push(i)
 }
 return (x,z,r)=>{
  const found=[]
  if(!Number.isFinite(x+z))return found
  for(let i=cell(x-r);i<=cell(x+r);i++)for(let j=cell(z-r);j<=cell(z+r);j++){
   const bucket=cells.get(key(i,j))
   if(bucket)found.push(...bucket)
  }
  return found.sort((a,b)=>a-b).map(i=>people[i])
 }
}
export function neighbours(){
 const events=new Map()
 return function update(t,world,traffic,wild,season,night,storm,fires,active){
  const people=[...world.actors,...traffic.actors].filter(a=>!a.inside&&a.activity!=='fauna'&&a.id!=null)
  const nearby=localIndex(people)
  const wagon=traffic.delivery
  for(const a of people){
   const [x,z]=place(a),id=keyOf(a)
   if(!Number.isFinite(x+z)||active.has(id))continue
   let e=events.get(id)
   if(!e||t>=e.cooldown||e.start>t+2){
    let target,caption,amount=.42,span=1.86
    const k=temperament(id)
    const door=districts270[a.region??1]?.houses[a.homeLot]?.door
    if(storm&&door){
     target=door;caption='Спешит под крышу';span=3
    }else if(!a.roadside&&hypot(x-wagon.x,z-wagon.z)<3.2&&wagon.speed>.25){
     const u=(x-wagon.x)*cos(wagon.yaw)-(z-wagon.z)*sin(wagon.yaw)<0?-1:1
     target=[x+u*cos(wagon.yaw),z-u*sin(wagon.yaw)];caption='Пропускает повозку';amount=.73
    }else if(season.index===3&&(target=fires.find(([X,Z])=>hypot(x-X,z-Z)<6))){
     caption='Греется у костра';amount=.75;span=3.1
    }else if(a.peer!=null||a.kind==='traveller'){
     const friend=nearby(x,z,3).find(b=>b!==a&&(a.peer===b.id||a.kind==='traveller')&&hypot(x-place(b)[0],z-place(b)[1])<3)
     if(friend){target=place(friend);caption=a.peer!=null?'Беседует с соседом':'Здоровается';amount=0}
    }else if(night<.12&&season.index===1&&door&&a.activity==='idle'&&k>.35){
     target=door;caption='Отдыхает в тени';amount=.33;span=3.5
    }
    if(!target)continue
    const yaw=atan2(target[0]-x,target[1]-z)
    e={yaw,caption,amount:min(amount,hypot(x-target[0],z-target[1])*.35),start:t+k*.31,end:t+span+k*.46,cooldown:t+6+k*4}
    events.set(id,e)
   }
   if(t<e.start||t>e.end)continue
   const strength=smooth((t-e.start)/.55)*smooth((e.end-t)/.8)
   active.set(id,{strength,yaw:e.yaw,caption:e.caption,look:.04,dx:e.amount*sin(e.yaw)*strength,dz:e.amount*cos(e.yaw)*strength})
  }
  for(const bird of wild.fowl)if(bird.species==='bird'){
   let d=10
   for(const a of nearby(bird.x,bird.z,7)){const [x,z]=place(a);d=min(d,hypot(bird.x-x,bird.z-z))}
   bird.y+=3*smooth((7-d)/6)
  }
  for(const [id,e] of events)if(t-e.end>60)events.delete(id)
 }
}
