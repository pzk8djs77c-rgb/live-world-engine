import {ground} from '../world019/lattice020.js'
import {districts270} from '../placement270.js'
import {personId} from '../paths021/portraits.js'
const {hypot,atan2,sin,cos,min,max}=Math
const smooth=x=>(x=max(0,min(1,x)),x*x*(3-2*x))
export const keyOf=a=>a.roadside||a.kind||a.species?a.id:personId(a)
export function temperament(id){
 let k=37
 for(const c of String(id))k=(k*31+c.charCodeAt(0))%65521
 return (Math.sin(k*133.21)+1)*.5
}
// Transient motion envelopes. The simulation owns schedules and destinations.
export function encounters(){
 const memory=new Map(),active=new Map()
 let last=0
 function update(t,dragon,actors,storm=false){
  if(t<last)memory.clear()
  last=t;active.clear()
  for(const a of actors){
   if(a.inside||a.visible===false&&a.kind==='knight')continue
   const id=keyOf(a),[x,z]=a.projected||[a.visualX??a.position?.x??a.x,a.visualZ??a.position?.z??a.z]
   if(!Number.isFinite(x+z))continue
   let m=memory.get(id)
   if(dragon&&(!m||m.next<t)){
    const dx=dragon.x-x,dz=dragon.z-z
    if(Math.abs(dx)>88||Math.abs(dz)>88)continue
    const h=dragon.y-ground(x,z),d=hypot(dx,dz,h*.83),k=temperament(id)
    const forward=-(dx*cos(dragon.yaw||0)*-1+dz*sin(dragon.yaw||0))/max(1,hypot(dx,dz))
    const seen=ground(x+dx*.42,z+dz*.42)<ground(x,z)+1.8+h*.42
    const range=(48+22*k+8*forward+14*(dragon.flap??.5))*(storm?.74:1)*(seen?1:.64)
    const attention=(a.activity==='work'?.88:1)/min(1.35,1+.07*(m?.count||0))
    if(d>range*attention)continue
    const start=t+.12+k*.86
    m={start,end:start+2.6+2.8*k,next:start+32,count:(m?.count||0)+1,yaw:atan2(dx,dz),k}
    memory.set(id,m)
   }
   if(!m||t<m.start||t>m.end)continue
   if(dragon)m.yaw=atan2(dragon.x-x,dragon.z-z)
   const age=t-m.start,strength=smooth(age/.56)*smooth((m.end-t)/1.44)
   const knight=a.kind==='knight',beast=a.species||a.id==='stoneHorse'
   const caption=knight?id==='knight0'?'Подаёт сигнал':'На страже':beast?'Встревожен':a.kind==='merchant'?'Успокаивает лошадь':m.k>.62?'«Дракон над нами!»':'Смотрит в небо'
   const q={strength,age,yaw:m.yaw,caption,dx:0,dz:0,look:.58,signal:id==='knight0'}
   if(a.species==='bird'||a.species==='post')a.y+=strength*(3+3*m.k)
   else if(a.species&&a.species!=='duck'){
    const run=strength*(a.species==='hare'?1.5:3.3)*smooth(age/1.26)
    const X=x-run*sin(q.yaw),Z=z-run*cos(q.yaw)
    if(ground(X,Z)>.55){a.x=X;a.z=Z;a.projected=[X,Z]}
    a.stage=age<.5?'idle':age<2.6?'flee':a.species==='hare'?'sleep':'roam'
    a.yaw=q.yaw+Math.PI
   }else if(!knight&&m.k>.55&&a.homeLot!=null){
    const door=districts270[a.region??1]?.houses[a.homeLot]?.door
    if(door){
     const u=min(.35,.68/max(.1,hypot(door[0]-x,door[1]-z)))*strength
     q.dx=(door[0]-x)*u;q.dz=(door[1]-z)*u
    }
   }
   active.set(id,q)
  }
  for(const [id,m] of memory)if(t-m.next>900)memory.delete(id)
  return active
 }
 return {update,active}
}
