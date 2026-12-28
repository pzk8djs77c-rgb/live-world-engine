import {Mason,finish,pi,tau,oak,edge,iron,gold,light,trim,red,black,rng} from '../castle021/stone.js'
import {windowArch,gable} from '../castle021/citadel.js'
import {dispose} from '../lair021/atelier.js'
const wall=0x89758a,cap=0xb3a0a9,slate=0x463554,bronze=0xad7c49
const {cos,sin}=Math
export function manor(g){
 const kit=finish(),q=new Mason(),rnd=rng(173)
 // Localise the masonry shader and the pools of window light to this estate.
 kit.mat.vertexShader=kit.mat.vertexShader.replace('130.-w.z,w.y-23.5,w.x+465.','55.-w.z,w.y-9.,w.x-460.')
 kit.mat.fragmentShader=kit.mat.fragmentShader.replace('130.-cameraPosition.z,cameraPosition.y-23.5,cameraPosition.x+465.','55.-cameraPosition.z,cameraPosition.y-9.,cameraPosition.x-460.')
 .replace('vec3(1.,.678,.229)','vec3(1.,.235,.108)').replace(/float fires=.*?;/,'float fires=halo(P-vec3(-5.,2.8,0.),.084)+halo(vec3(P.x+10.,P.y-2.1,abs(P.z)-2.),.19);')
 function lancet(x,y,z,w=1,h=2.26){
  windowArch(q,x,y,z,w,h)
  for(const s of [-1,1])q.bar([x+s*w*.49,y+h*.68,z+.113],[x,y+h+.35,z+.113],.079,cap,1)
  q.box(x,y-.22,z,w+.49,.122,.42,slate,1)
 }
 function spire(x,z,r,h){
  q.post(x,-.45,z,r,1+h,wall,1,r,12)
  for(const y of [.1,1.26,h*.57,h-.56,h+.39])q.post(x,y,z,r*1.082,.222,cap,1,r*1.12)
  for(let i=0;i<8;i++)q.frame(x,z,i*pi/4,()=>{
   lancet(0,h-3.42,r*.987,.648,2.117)
   q.box(0,h-.896,r,.24,.822,.393,trim)
  })
  q.post(x,h+.56,z,r*1.286,.42,edge,2,r*1.17)
  q.post(x,h+.95,z,r*1.18,1.91,slate,2,r*.671)
  q.post(x,h+2.86,z,r*.671,3.98,slate,2,.089)
  q.post(x,h+2.86,z,r*.701,.084,bronze,3)
  q.post(x,h+6.78,z,.087,.871,gold,3,.009)
  q.oval([x,h+6.87,z],[.184,.18,.184],bronze,3)
 }
 q.box(0,-.55,0,14.61,8.884,7.77,wall)
 for(const y of [0,.82,4.418,7.88])q.box(0,y,0,14.84,.264,8.08,cap)
 gable(q,0,8.26,0,15,4.86,8.02,slate)
 for(const s of [-1,1]){
  spire(s*6.86,3.12,1.87,s===1?10:8.6)
  spire(s*5.45,-3,1.59,11.86-s*.63)
  for(const x of [2.85,4.42]){
   lancet(s*x,1.49,3.897,.917,2.36)
   lancet(s*x,5.17,3.897,.917,2.117)
  }
  for(let j=0;j<3;j++)q.frame(s*7.31,-2.61+j*1.86,s*pi/2,()=>lancet(0,4.92,0,.81,2.11))
  q.box(s*1.855,.086,4.84,.484,6.268,.593,wall)
  q.post(s*1.855,6.29,4.84,.453,1.61,slate,2,.01,6)
  q.post(s*6.86,1.58,5.03,.122,2.19,black,4)
  q.box(s*6.86,1.85,5.112,.891,1.821,.101,red,6)
  q.ring([s*6.86,2.94,5.189],.271,.038,bronze,3)
 }
 q.box(0,.078,4.366,3.94,7.35,1.364,wall)
 gable(q,0,7.39,4.37,4.05,3.14,1.764,slate)
 windowArch(q,0,.88,5.12,2.28,3.12,true)
 q.box(0,.89,5.22,.066,3.02,.049,black,3)
 for(let j=0;j<6;j++)q.box(0,j*.15,7.13-j*.35,3.33,.16,.403,trim)
 // Fan the gate paving out to meet the lane.
 for(let j=0;j<14;j++)for(let i=-2;i<=2;i++){
  const w=.59+.024*Math.abs(j-7)
  q.box(i*w,-.084,7.53+j*.387,w-.012,.216+.052*j/13,.378,[wall,cap,trim][(i+j+3)%3],1)
 }
 // A red rose window above the porte-cochère.
 q.bone([0,6.18,5.084],[0,6.18,5.19],1.22,1.22,red,8,24)
 q.ring([0,6.18,5.19],1.29,.129,cap,1)
 for(let j=0;j<10;j++){
  const a=j*tau/10
  q.ring([.71*cos(a),6.18+.71*sin(a),5.24],.263,.043,black,3,[0,0,a],[1.92,.81,1],12)
 }
 q.ring([0,6.18,5.27],.293,.067,bronze,3)
 q.box(0,4.32,5.39,4.6,.33,1.166,cap)
 for(const s of [-1,1]){
  for(let j=0;j<19;j++){
   const x=s*(2.15+.49*j)
   q.post(x,0,10,.041,1.68,black,3)
   q.post(x,1.68,10,.114,.28,iron,3,.004,4)
  }
  for(const y of [.42,1.38])q.box(6.5*s,y,10,9.12,.08,.11,iron,3)
  for(const x of [2.12,10.96]){
   q.box(x*s,-.18,10,.72,2.39,.718,wall)
   q.box(x*s,2.2,10,.914,.16,.91,cap)
   q.post(x*s,2.36,10,.207,.551,light,5,.254,6)
   q.post(x*s,2.91,10,.352,.469,edge,3,.01,6)
  }
  for(let j=0;j<12;j++){
   const x=s*(11.31+rnd()*3.24),z=-9+j*1.57,h=3.12+rnd()*4.1
   q.post(x,-.62,z,.174,h,oak,4)
   q.oval([x,h*.54,z],[.892,h*.536,.993],0x21413d,9,[],9)
  }
  for(let j=0;j<29;j++){
   const x=s*(2.78+rnd()*7.09),z=5.81+rnd()*3.19
   q.oval([x,.42,z],[.81,.69,.79],0x3c5637,9,[],7)
   q.oval([x,1.01,z],[.178,.154,.181],red,15,[],6)
  }
 }
 q.bake(g,kit.mat,'Rose window · copper spires · garden')
 return {update(time,night,season){kit.U.t.value=time;kit.U.night.value=night;kit.U.season.value.fromArray(season.weights)},dispose(){dispose(g);kit.dispose()}}
}
