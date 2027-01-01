// The manager chooses a rare long sortie. Only one 019 clock drives both
// the authoritative position and sub-tick presentation, including off camera.
import {T,V,clamp,smooth} from '../lair021/atelier.js'
import {ground} from '../world019/lattice020.js'
const line=new T.CatmullRomCurve3([
 [485,22.2,-375],[485,38,-323],[385,48,-168],[185,42,-40],[24,32,36],
 [-21,33,136],[-170,44,174],[-344,49,121],[-452,68,124],[-502,69,67],
 [-449,61,-5],[-234,48,-61],[12,39,-116],[223,51,-211],[390,54,-301],
 [469,38,-318],[485,22.04,-366.62]
].map(p=>V(...p)))
line.arcLengthDivisions=1200
const length=line.getLength()
export const duration=Math.ceil(length/15)+4
const cache=[]
function sample(i){
 if(cache[i])return cache[i]
 const sec=i/24,u=clamp(sec/duration)
 const ramp=t=>t<5?t*t/20+t*.5:t-1.25
 const distance=(sec<duration/2?ramp(sec):duration-2.5-ramp(duration-sec))/(duration-2.5)
 const p=line.getPointAt(clamp(distance)),v=line.getTangentAt(clamp(distance))
 const wind=Math.sin(sec*.34)*smooth(sec/6)*smooth((duration-sec)/6)
 p.x+=wind*.88;p.y+=wind*.47
 p.y=Math.max(p.y,ground(p.x,p.z)+2.35)
 return cache[i]={x:p.x,y:p.y,z:p.z,yaw:Math.atan2(v.z,-v.x),pitch:Math.asin(v.y)*.65}
}
export function sortie(sec){
 const t=clamp(sec/duration)*duration,i=Math.floor(t*24),a=sample(i),b=sample(i+1)
 const p={},k=t*24-i
 for(const key of ['x','y','z','pitch'])p[key]=a[key]+k*(b[key]-a[key])
 const turn=b.yaw-a.yaw
 p.yaw=a.yaw+Math.atan2(Math.sin(turn),Math.cos(turn))*k
 return p
}
export function patrolPose(t,out){
 const a=sortie(t),b=sortie(t+.32),turn=b.yaw-a.yaw
 const weight=clamp(.39+a.pitch+.3*Math.sin(t*.61)+.31*Math.abs(turn))
 Object.assign(out,{x:a.x-485,y:a.y-19.5,z:a.z+405,yaw:a.yaw,pitch:a.pitch,
  bank:clamp(-Math.atan2(Math.sin(turn),Math.cos(turn))*4,-.64,.64),
  beat:t*3.6,frequency:.573,flap:weight,stroke:.075-.61*weight*Math.sin(t*3.6)})
}
