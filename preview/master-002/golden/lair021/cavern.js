import {partition} from './interior.js'
import {ground} from '../world019/lattice020.js'
import {T,V,Clay,pi,tau,clamp,smooth,mix,rng,root,ROCK,JEWEL,METAL,LIT} from './atelier.js'
const {cos,sin,abs,pow}=Math
export const center=z=>z>0&&z<14?1.69*sin(tau*z/14)*sin(pi*z/14):0
export const width=z=>4.26+1.39*smooth((z+2)/6)*smooth((14-z)/4)+6.8*smooth((3-z)/8)+1.54*smooth((z-10)/4)-8*smooth((-z-15)/7)
export const height=z=>6.45+.84*smooth((z+2)/6)*smooth((14-z)/4)+5.9*smooth((4-z)/10)+2.25*smooth((z-10)/4)-5*smooth((-z-15)/7)
export function cave(parent,mat){
 const flags=new URLSearchParams(globalThis.location?.search)
 const ridge=flags.get('continuity021c')!=='0'&&flags.get('roads021c')!=='0'&&flags.get('paths021')!=='0'
 const cave=root(parent,'Basalt · vaulted passage'),b=new Clay(),outside=new Clay(),rand=rng(774),choose=a=>a[Math.floor(rand()*a.length)]
 // Depth-test the distant vault behind Vesper and the gold, not vice versa.
 if(mat.userData.vault)cave.renderOrder=2
 const palette=[0x564f5e,0x646276,0x656378,0x44485c,0x55516a,0x6a6270]
 const basalt=new T.DodecahedronGeometry(1,0),crag=new T.IcosahedronGeometry(1,0)
 const rock=(g,x,y,z,w,h,d,c,a=0)=>g.add(rand()<.69?basalt:crag,c,ROCK,[x,y,z],[w,h,d],[(rand()-.5)*.24,rand()*tau,a])
 function crystal(g,x,y,z,h,lean=0){
  const c=choose([0x56b6ca,0x6ab4e9,0x9587e8,0x6bded3])
  g.bone([x,y,z],[x+h*lean,y+.78*h,z],h*.137,h*.132,c,JEWEL,5)
  g.bone([x+h*lean,y+.78*h,z],[x+lean*1.24*h,y+h,z],h*.132,.002,0xb0ecea,JEWEL,5)
 }
 function flame(g,x,y,z){
  g.bone([x,y-.4,z],[x,y,z],.17,.36,0x523e36,METAL,8)
  g.ring([x,y,z],.36,.05,0xefaf4d,METAL,[pi/2,0,0])
  for(let i=0;i<5;i++)g.oval([x+.15*cos(i*3),y+.14,z+.132*sin(i*3)],[.132,.17+rand()*.31,.127],i%2?0xff932d:0xffdd66,LIT,[0,0,.26*cos(i)],8)
 }
 function spire(g,x,y,z,h,r,dir){
  const a=[x,y,z],v=[x+.06*h,y+dir*h*.28,z+.074*h],w=[x+.077*h,y+dir*h,z+.085*h]
  const c=choose(palette)
  g.bone(a,v,r,r*.49,c,ROCK,7);g.bone(v,w,r*.49,.017,c,ROCK,7)
 }
 // Irregular rings welded longitudinally. Lower edges continue below the floor.
 function vault(u,v){
  const z=14-36*v,t=pi*u,bulge=.24*sin(19*t+.48*z)+.27*sin(z*1.47+3*t)+.18*sin(6.88*t-2.67*z)
  return [center(z)+cos(t)*(width(z)+bulge),-.45+(height(z)+.45+bulge)*pow(Math.max(0,sin(t)),.675),z]
 }
 b.grid(40,68,vault,0x50516a,ROCK,true)
 b.grid(40,1,(u,v)=>{const a=vault(u,1);a[1]=mix(-.5,a[1],v);return a},0x434056,ROCK)
 b.grid(50,82,(u,v)=>{const x=(u-.5)*24,z=14-v*37;return [x,.177+.039*sin(x*2+z)+.036*sin(z*1.4)+.011*sin(8*x),z]},0x474456,ROCK,true)
 for(let i=0;i<370;i++){
  const z=13.8-35*rand(),s=rand()<.5?1:-1,r=.5+rand()*1.41
  const y=rand()*height(z)*.86
  rock(b,center(z)+s*width(z)*(1.09-.32*(y/height(z))**3),y,z,r,r*(1.21+rand()),r*1.12,choose(palette),s*(rand()-.65)*.6)
 }
 for(let i=0;i<182;i++){
  const z=13-33*rand(),s=rand()<.5?1:-1,u=.18+rand()*.67,x=center(z)+s*u*width(z),h=height(z)*pow(1-u*u,.34)
  const tip=1.3+rand()*(z>0?1.4:3.58),rim=.18+.75*rand();spire(b,x,h+1.04,z,z>-3?Math.max(.69,Math.min(tip,h-4.47)):tip,rim,-1)
  if(i<82)spire(b,center(z)+s*width(z)*(.77+.21*rand()),-.05,z,.5+rand()*2.9,.26+.47*rand(),1)
 }
 for(let i=0;i<55;i++){
  const z=13-31*rand(),x=center(z)+(rand()<.5?-1:1)*width(z)*(.72+rand()*.19)
  for(let j=0;j<4;j++)crystal(b,x+.52*rand(),.05,z+rand()*.5,.34+rand()*1.44,.68*rand()-.34)
 }
 for(let i=0;i<425;i++){
  const z=13-33*rand(),x=center(z)+(rand()<.5?-1:1)*width(z)*(.59+rand()*.35),r=.085+rand()**2*.65
  rock(b,x,.098,z,r,r*.89,r*1.36,choose(palette))
 }
 // Shallow steps, stone ribs and gilded wayfinders.
 for(const z of [11.4,5.1,-.38,-12.3])for(const s of [-1,1]){
  const x=center(z)+s*(width(z)*.74)
  b.bone([x,-.22,z],[x,1.55,z],.42,.235,0x634f55,ROCK,6)
  for(const y of [.39,1.18])b.bone([x,y,z],[x,y+.11,z],.37,.37,0xf5bd55,METAL,7)
  flame(b,x,1.77,z)
 }
 for(let j=0;j<16;j++){
  const z=13.71-j*.84,x=center(z)
  for(const s of [-1,1])b.add(basalt,0x796967,ROCK,[x+s*(1.44+rand()*.35),.166,z],[.39+rand()*.39,.105,.46],[0,rand(),0])
 }
 b.bake(cave,mat,'Inner wall · floor · calcite')
 // The return of the arch is sampled from the last open section, including
 // irregularities. All exterior rocks sit outside this opening.
 outside.grid(40,5,(u,v)=>{
  const [x,y,z]=vault(u,0)
  return [x*(1+1.34*v),y*(1+.87*v)-.63*v,z-3*v+.44*sin(17*u+v*2)*v]
 },0x6e6271,ROCK,true)
 for(let j=0;j<25;j++){
  const a=j*pi/24,x=cos(a)*6.97,y=pow(sin(a),.73)*9.44
  rock(outside,x,y,13.55+rand()*.48,1.57+rand()*.72,1.52+rand()*.81,1.6+rand()*1.31,choose(palette),-a)
 }
 for(let i=0;i<85;i++){
  const z=10-rand()*31, w=width(z), h=height(z)
  if(i%3===0)rock(outside,(rand()-.5)*13,h+4.4,z,4.6,4.4,5.42,choose(palette))
  const s=i%2?1:-1
  rock(outside,s*(w+4.4+rand()*5.6),2,z,4.64,7+rand()*7,4.37,choose(palette),s*.17)
 }
 for(const s of [-1,1]){
  for(let i=0;i<23;i++){
   const x=s*(7.93+rand()*11),z=11+rand()*6.2,h=2+rand()*9
   rock(outside,x,h*.21,z,2.1,h*.86,2.4,choose(palette),s*.29)
   if(i%3===0)rock(outside,x,h*.53,z,1.65,h*.178,1.65,0x526946,s*.11)
  }
  for(let i=0;i<18;i++){
   const x=s*(5.55+rand()*9),z=16+rand()*8,h=1.84+rand()*5
   outside.bone([x,-.7,z],[x,h*.78,z],.18,.076,0x48342e,ROCK)
   if(ridge){
    // Down-swept branch fans leave openings between the lower whorls.
    for(let k=0;k<19;k++){
     const a=2.4*k+i,u=k/19,span=h*(.24-.195*u),l=h*(.18+.743*u)
     const ex=x+cos(a)*span,ez=z+sin(a)*span
     outside.grid(4,2,(v,q)=>{
      const t=a+.92*(v-.5),r=span*q*(1+.14*cos(v*14+k))
      return [x+cos(t)*r,l+h*(.12-.14*q-.051*abs(v-.5)),z+sin(t)*r]
     },[0x254244,0x27615a,0x387567,0x579076][Math.floor(u*4)],ROCK,true)
     if(k<6)outside.bone([x,l,z],[ex,l-.03*h,ez],.056,.011,0x56352e,ROCK,4)
    }
   }else for(let j=0;j<4;j++)outside.bone([x,h*(.12+j*.175),z],[x,h*(.66+j*.129),z],h*(.244-j*.035),.025,[0x204949,0x27615a,0x387567,0x579076][j],0,9)
  }
  const x=s*4.68
  for(let j=0;j<8;j++){
   const r=j<2?.83:j===7?.64:.52
   outside.bone([x,j*.44-.24,15.46],[x,j*.44+.199,15.46],r,r*.964,j%2?0x867778:0x938481,ROCK,7)
  }
  flame(outside,x,3.54,15.46)
  for(let i=0;i<14;i++)crystal(outside,s*(4.67+rand()*1.92),0,15+rand()*2.53,.61+rand()*1.25,rand()*.6-.3)
  for(let i=0;i<125;i++){
   const z=15+rand()*15,x=1.51+rand()**1.5*8,r=(.12+rand()**2*.63)*Math.min(1,x/4)
   rock(outside,s*x+.82*sin((z-14)*pi/16),.08,z,r,r*.69,r,choose(palette))
  }
 }
 for(let i=0;i<15;i++){
  const z=14+i*1.11,x=.82*sin((z-14)*pi/16)
  outside.add(basalt,[0x967964,0xa68668,0xb99772,0xc3a17b][Math.max(0,i-11)],ROCK,[x,.115-Math.max(0,i-10)*.037,z],[1.84+rand()*.28,.205,1.26+rand()*.43],[0,0,0])
 }
 if(ridge&&flags.get('apron021c')!=='0'){
  // Small weathered fragments set into the joints. Use an isolated seed so
  // the existing mountain, crystals and cave silhouette remain identical.
  const dice=rng(78463),shale=[0xa8856b,0x897064,0xc0a482,0x8e8072,0xb09272]
  for(let i=0;i<122;i++){
   const t=dice()*Math.PI*2,r=1.2+dice()*2.2
   const x=-.56+r*cos(t),z=29.54+r*.69*sin(t),w=.041+dice()**2*.185
   const y=ground(485+x,-405+z)-19.5
   outside.add(basalt,shale[i%5],ROCK,[x,y+.025,z],[w,w*.39,w*.79],[0,dice()*Math.PI,.08])
  }
 }
 // Variations in the rock face with narrow seams, mineral inclusions and scree.
 for(let i=0;i<140;i++){
  const t=rand()*pi,z=15.16+.31*rand(),x=7.76*cos(t),y=9.79*pow(sin(t),.73)
  rock(outside,x,y,z,.15+rand()*.45,.09+rand()*.204,.62,choose(palette),t-pi/2)
 }
 if(ridge){
  // Continue the folded basalt on both sides. The highest spurs stay
  // behind the cave, outside the take-off corridor and the flight circuit.
  const dice=rng(87031)
  for(const sign of [-1,1])for(let i=0;i<18;i++){
   const t=i/17,x=sign*(14+30*t),z=-25+26*t+3*sin(i*.7)
   const base=ground(485+x,-405+z)-19.5
   const h=(1-t)*14+2.5+3*dice()
   for(let j=0;j<3;j++){
    const scale=1-j*.21
    outside.add(basalt,palette[(i+j*3)%6],ROCK,[x-sign*j*.48,base+h*(.065+j*.253),z],
      [scale*(4+dice()),h*.395,scale*6.7],[.14,sign*.39,sign*.33])
   }
   // Slant down towards the camera too, avoiding unsupported shelves
   // when viewed along the axis of the pass.
   for(let j=0;j<4;j++){
    const Z=z+5.5+j*4.6,X=x+sign*(.65*j+1.5*sin(2*i))
    const y=ground(485+X,-405+Z)-19.5
    const cap=(.85+.22*dice())*(h*.62+2.7)*(1-j*.21)
    outside.add(basalt,palette[(i+j*2)%6],ROCK,[X,y+cap*.14-.4,Z],
     [5.1-.42*j,cap,5.9-j*.42],[.07,sign*.15,sign*.22])
   }
   for(let j=0;j<4;j++){
    const X=x+sign*(2+5*dice()),Z=z+5+7*dice(),r=.61+1.94*dice()
    rock(outside,X,ground(485+X,-405+Z)-19.5,Z,r,r*.79,r*1.14,choose(palette))
   }
  }
 }
 outside.bake(cave,mat,'Mountain · gateway · path')
 if(mat.userData.vault)for(const mesh of cave.children)partition(mesh.geometry)
 return cave
}
