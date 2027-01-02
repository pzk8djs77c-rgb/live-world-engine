import {Mason,finish,pi,oak,edge,black,gold,cream,iron,trim} from '../castle021/stone.js'
import {windowArch,gable} from '../castle021/citadel.js'
const slate=0x354267, stone=0x92899b,brass=0xc19047
export const craftEnabled=()=>new URLSearchParams(globalThis.location?.search).get('craft021c')!=='0'
// Cladding for the existing plinths, using the castle's brick, wood and
// hammered metal shader. All carvings at each site share a single draw.
export function craft(){
 const kit=finish()
 function chapel(g){
  const q=new Mason()
  q.box(0,-.52,-4.5,5.37,3.8,6.32,stone)
  for(const y of [.08,.66,3.07])q.box(0,y,-4.5,5.65,.18,6.57,trim)
  gable(q,0,3.26,-4.5,5.84,2.52,6.54,slate)
  for(const side of [-1,1]){
   for(const z of [-1.46,-4.56,-7.5]){
    const x=side*2.59
    q.box(x,-.34,z,.57,3.81,.59,trim)
    q.box(x,2.92,z,.73,.24,.74,cream)
    q.post(x,3.28,z,.37,1.31,slate,2,.014,5)
   }
   for(const z of [-3.02,-6])q.frame(side*2.699,z,side*pi/2,()=>windowArch(q,0,1.2,0,.76,1.48))
   windowArch(q,side*1.78,1.25,-1.299,.52,1.38)
   q.box(side*1.12,-.15,-1.13,.37,3.43,.57,stone)
   q.box(side*1.12,2.84,-1.13,.54,.24,.64,cream)
   q.post(side*1.12,1.45,-.75,.13,.69,brass,3)
   q.post(side*1.12,2.11,-.75,.177,.34,0xffac47,8)
   q.post(side*1.12,2.45,-.75,.214,.22,slate,2,.023)
   for(let i=0;i<4;i++){
    const x=side*(3.74+.46*Math.sin(i*3)),z=1.12+i*1.66
    q.box(x,-.38,z,1.02,.58,.68,trim)
    q.box(x,.18,z,.67,.95,.25,stone)
    q.oval([x,1.1,z],[.34,.32,.13],stone,1,[],8)
    q.box(x,.58,z+.14,.079,.53,.038,black,3)
    q.box(x,.85,z+.14,.34,.074,.04,black,3)
    q.oval([x+.27,.22,z+.28],[.28,.29,.26],0x627541,9,[],6)
   }
  }
  for(let i=0;i<3;i++)q.box(0,i*.135,-.38-i*.31,2.71-.14*i,.16,.357,trim)
  windowArch(q,0,.44,-1.024,1.72,2.48,true)
  q.box(0,.42,-.942,.075,2.43,.095,black,3)
  for(const s of [-1,1])q.ring([s*.18,1.41,-.839],.088,.024,brass,3)
  q.oval([0,4.07,-1.18],[.48,.48,.074],0xffc375,8,[],12)
  q.ring([0,4.07,-1.089],.5,.088,slate,3)
  for(let i=0;i<4;i++)q.block([0,4.07,-1.065],[.05,.94,.06],brass,3,[0,0,i*pi/4])
  q.post(0,5.68,-1.51,.062,1.21,brass,3)
  q.box(0,6.48,-1.51,.61,.094,.1,brass,3)
  return q.bake(g,kit.mat,'Chapel · rose glass and memorial garden')
 }
 function observatory(g){
  const q=new Mason()
  q.post(0,-.43,0,4.35,2.55,stone,1,3.69,10)
  q.post(0,1.97,0,3.36,12.12,stone,1,2.67,10)
  for(const [y,r] of [[.13,4.29],[1.9,3.78],[5.29,3.34],[9.75,3.1],[13.62,3.24],[14.54,3.98]]){
   q.post(0,y,0,r,.228,cream,1,r+.057,10)
   q.post(0,y+.23,0,r+.069,.072,brass,3,r+.052,10)
  }
  for(let i=0;i<10;i++)q.frame(0,0,i*pi/5,()=>{
   q.bar([0,13.54,2.58],[0,14.4,3.84],.136,trim,1)
   q.post(0,14.66,3.752,.083,.9,brass,3)
   q.bar([0,15.46,3.752],[2.206,15.46,3.035],.057,brass,3)
   if(i%2===0)windowArch(q,0,10.43,2.911,.87,2.17)
   else windowArch(q,0,6.37,3.124,.93,2.54)
   q.bar([0,14.75,3.62],[0,20.17,.35],.045,brass,3)
  })
  q.post(0,14.84,0,3.61,5.61,0x40518d,2,.21,10)
  for(const y of [16.12,18.43,20.18])q.post(0,y,0,3.7-(y-14.84)*.606,.125,brass,3)
  q.frame(0,0,-pi/2,()=>{
   q.box(0,-.29,3.7,2.66,3.58,1.13,stone)
   gable(q,0,3.19,3.61,3,1.87,1.82,slate)
   windowArch(q,0,.14,4.304,1.58,2.72,true)
   q.box(0,.09,4.46,2.21,.13,.68,trim)
   q.ring([0,3.75,4.56],.334,.071,gold,3)
  })
  return q.bake(g,kit.mat,'Star chart observatory · brass gallery')
 }
 return {observatory,chapel,update(t,n,s){kit.U.t.value=t;kit.U.night.value=n;kit.U.season.value.fromArray(s.weights)},dispose:kit.dispose}
}
