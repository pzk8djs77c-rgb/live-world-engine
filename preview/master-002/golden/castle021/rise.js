import {ground} from '../world019/index.js'
import {Mason,T,V,pi,tau,rng,root,wall,trim,gold,oak,wood,light,red,cream,clamp} from './stone.js'
const {cos,sin,abs}=Math
export const road=new T.CatmullRomCurve3([[0,-9.736,30],[-5.7,-8.32,31.7],[-12.6,-6.59,32.8],[-17,-5.24,29.3],[-15.1,-3.96,24.53],[-8,-2.14,22.72],[-2.15,-.52,22.65],[0,.028,21],[0,.028,14.18]].map(v=>V(...v)))
export function pine(b,x,y,z,h){
 b.post(x,y,z,.064*h,h*.83,oak,4,.023*h,6)
 for(let j=0;j<4;j++){
  const radius=h*(.293-.047*j)
  b.grid(13,1,(u,v)=>{
   const a=tau*u,skirt=(1-v)*radius*(.91+.127*sin(a*5+j+x))
   return [x+sin(a)*skirt+sin(x+j)*h*.021,y+h*(.181+j*.145+.037*sin(a*6+j)*(1-v)+v*(.474-j*.034)),z+cos(a)*skirt]
  },[0x1b4941,0x276253,0x327351,0x527b48][j],9,true)
 }
}
export function ridge(parent,m){
 let b=new Mason();const rock=new T.DodecahedronGeometry(1,0),r=rng(814)
 const land=(x,z)=>ground(z-465,130-x)-23.5
 const colors=[0x595066,0x716374,0x645967,0x827271,0x98877d]
 function lump(x,y,z,w,h,d,c){b.add(rock,c,7,[x,y,z],[w,h,d],[.19*r(),r()*pi,.22*r()])}
 // Underlay follows the height field beneath streamed tiles at high viewpoints.
 b.grid(60,60,(u,v)=>{
  const x=(u-.5)*122,z=(v-.5)*122
  return [x,land(x,z)-.13-12*Math.max(0,Math.hypot(u-.5,v-.5)-.38),z]
 },0x50724e,9)
 // Near and far ridgelines behind the western edge. Avoid placing props
 // or trees across the approach to the old highway on the east.
 for(let l=0;l<2;l++){
  const heights=Array.from({length:105},(_,i)=>6+9*l+5*sin(i*.36)+4*cos(i*.77)+r()*5)
  b.grid(104,5,(u,v)=>{
   const a=u*3.92-1.96,j=Math.round(u*104),d=64+32*l-23*v+3*sin(j*.47)+2*v*cos(j*.53)
   return [d*sin(a),heights[j]-(heights[j]+19)*v,-d*cos(a)]
  },l?0x788494:0x526372,14,true)
 }
 b.box(0,-12.4,0,33.91,12.35,27.56,0x5c5663,7)
 for(let i=0;i<145;i++){
  const a=i/145*tau,s=Math.max(abs(sin(a)),abs(cos(a))),x=sin(a)*16.42/s,z=cos(a)*13.49/s
  const w=2.15+r()*2.2,top=-.32-r()*2.32
  lump(x,-6.46,z,w,6.45+top,w*.92,colors[i%5])
  const h=-3.13-r()*4.1
  const X=x*1.17,Z=z*1.18
  lump(X,h-3.98,Z,3.54,4.52,3.35,colors[(i+2)%5])
  if(i%4===0&&!(Z>9&&abs(X)<6))pine(b,X,h-.73,Z,1.84+r()*3.58)
  if(i%3===0)lump(X,h+.04,Z,1.55,.59,1.65,0x637d49)
 }
 // Old western highway arrives from local +Z. One shared curve guides
 // the paved ascent, retaining structure, railings and the patrol.
 const roadPoint=(u,off=0,h=0)=>{
  const p=road.getPointAt(u),t=road.getTangentAt(u);return [p.x+off*t.z,p.y+h,p.z-off*t.x]
 }
 b.grid(130,3,(u,v)=>roadPoint(u,(v-.5)*3.54),0xb89678,11)
 for(const s of [-1,1]){
  b.grid(117,5,(u,v)=>{
   const p=roadPoint(u*.842,s*(1.74+.79*v));p[1]-=v*(p[1]+11.57);return p
  },0x8e807b,1,true)
  for(let j=0;j<36;j++){
   const u=.047+j*.88/36,a=road.getTangentAt(u)
   if(u>.84)continue
   const [x,y,z]=roadPoint(u,s*1.666,-.16)
   b.box(x,y,z,.31,.52,1.08,trim,1,Math.atan2(a.x,a.z))
   if(j%3===0&&u>.15){
    const [X,Y,Z]=roadPoint(u,s*1.83,-.27),h=Y+11.47
    b.post(X,Y-h,Z,.916,h,trim,1,.415,8)
    b.post(X,Y-.41,Z,.61,.41,wall,1,.64,8)
    const [a,,c]=roadPoint(u,s*2.35)
    lump(a,Y-h*.8,c,2.1,h*.64,2.09,colors[j%5])
    if(u>.41&&j%2)pine(b,a,Y-h*.34,c,1.81+r()*1.85)
   }
   if(j%3===0){b.post(x,y,z,.26,.88,wall,1,.21,6);b.post(x,y+.88,z,.29,.12,cream,1,.225,6)}
  }
 }
 const cliff=b.bake(parent,m,'Ravine and mountain silhouettes')
 b=new Mason()
 for(let i=0;i<314;i++){
  const a=r()*tau,rad=25+r()*31,x=rad*sin(a),z=rad*cos(a)
  if(z>15&&abs(x)<23||z>19&&abs(x)<8)continue
  const y=land(x,z)
  if(i%3)pine(b,x,y-.26,z,2.3+r()*5.13);else lump(x,y-.33,z,1.92,r()*2.97,1.33,colors[i%5])
 }
 const forest=b.bake(parent,m,'Pine belt')
 b=new Mason()
 // Drawbridge hinges and the rampart's two chain runs.
 for(let j=0;j<26;j++)b.box(0,-.309,14.13+j*.273,3.84,.388,.264,j%3?oak:wood,4)
 for(const s of [-1,1]){
  b.box(s*1.86,-.42,17.54,.21,.64,7.37,0x42353a,4)
  b.bar([1.93*s,5.56,14.91],[1.84*s,.11,20.78],.072,0x39303a,3)
  for(let i=0;i<=6;i++)b.post(s*1.83,-.04,14.58+i,.085,.96,oak,4)
  b.bar([1.83*s,.88,14.45],[1.83*s,.88,20.66],.073,wood)
 }
 // Approach sign, lean-to, fire pit and observation shelf.
 const y=land(3,29)
 // Short grass tufts, heather and windbreaks cluster around the camp.
 // Sample each base independently, clear both the bends and legacy road.
 const trail=road.getSpacedPoints(90)
 for(let i=0;i<198;i++){
  const x=r()*37-17,z=22+r()*25,Y=land(x,z)
  if(Math.abs(x-.16*(z-30))<2.6||Math.hypot(x-7.5,z-28)<4.1||trail.some(p=>Math.hypot(x-p.x,z-p.z)<3.19))continue
  if(i%6===0&&Math.abs(x)>8.06){pine(b,x,Y-.14,z,2.71+r()*3.43);continue}
  if(i%3===0){lump(x,Y-.187,z,.68,.44,.49,0x697549)}
  for(let j=0;j<4;j++){
   const h=.29+r()*.29,dx=x+r()*.69,dz=z+r()*.52
   b.bone([dx,Y-.08,dz],[dx+.073,Y+h,dz-.156],.128,.006,j===2?0xa2a34a:0x73893d,9,3)
  }
 }
 for(const s of [-1,1]){
  b.bar([6.1+s*1.52,land(6.1+s*1.52,29)+.23,28.2],[6.1+s*1.52,land(6.1+s*1.52,29)+.23,30.23],.207,wood)
  b.bar([9,y+1.663,28+s*1.54],[11.03,land(11,28),28+s*2.39],.035,cream)
 }
 b.box(9,y,27.17,2.87,.179,2.02,oak,4)
 b.box(10.72,land(10.72,28.75),28.75,.927,.94,.88,wood,4)
 b.post(2.94,y,29,.102,2.33,oak,4)
 for(const j of [0,1])b.box(2.94,y+1.36+j*.51,29,1.72,.35,.122,j?0x29615c:0x9a3934,4,j*.35)
 for(const s of [-1,1]){
  b.block([9+s*.811,y+.86,28],[2.52,.118,3.3],red,6,[0,0,-s*.813])
  b.post(9,y-.12,28+s*1.64,.09,2.02,oak,4)
 }
 for(let i=0;i<9;i++)lump(6+.58*cos(i*.698),land(6,29),29+.58*sin(i*.698),.32,.228,.23,trim)
 b.post(6,y,29,.32,.82,light,5,.008,7)
 b.box(17,-4,4,4.44,4.02,5.12,trim)
 for(let j=-2;j<=2;j++)b.box(18.86,0,4+j,.53,1.14,.65,wall)
 const crossing=b.bake(parent,m,'Drawbridge and travellers')
 return eye=>{
  const inside=Math.abs(eye.x)<15&&Math.abs(eye.z)<12&&eye.y<5
  forest.visible=cliff.visible=!inside
  crossing.visible=!inside||eye.z>4
 }
}
