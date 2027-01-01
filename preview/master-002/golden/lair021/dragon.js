import {leg} from './kinetics.js'
import {T,V,Clay,pi,tau,root,mix,clamp,smooth,SKIN,METAL,IVORY,CLOTH} from './atelier.js'
import {green,jade,shadow,sea,celadon,face} from './crown.js'
import {bed} from './treasury.js'
const {cos,sin,abs}=Math
const horn=0xebad5c,ivory=0xffe6aa
function skin(parent,mat,name,make,third=false){
 // Morph homologous sections only. All controls share the same ring indices.
 const shape=key=>{const b=new Clay();make(b,key);return b.geometry()}
 const g=shape(0),end=shape(1)
 // Keep only the two mutable arrays as rest data. All wing, tail and neck
 // UVs, hues, scales and indices are invariant across the authored poses.
 const start=mat.userData.vault?{attributes:{position:g.attributes.position.clone(),normal:g.attributes.normal.clone()}}:shape(0)
 if(mat.userData.vault)for(const a of [g.attributes.position,g.attributes.normal])a.setUsage(T.DynamicDrawUsage)
 const mesh=new T.Mesh(g,mat);mesh.name=name;parent.add(mesh)
 const morph=g=>({position:g.attributes.position,normal:g.attributes.normal})
 const rest=start.attributes,raised=morph(end),travel=third?morph(shape(2)):null
 g.boundingSphere.radius+=8
 let last=-1,lastRun=-1
 return {mesh,bend(v,run=0){
  if(abs(last-v)<.0008&&abs(lastRun-run)<.0008)return
  last=v;lastRun=run
  for(const name of ['position','normal']){
   const attr=g.attributes[name],a=rest[name].array,b=raised[name].array
   const w=travel?.[name].array
   for(let i=0;i<a.length;i++)attr.array[i]=w?mix(mix(a[i],b[i],v),w[i],run):mix(a[i],b[i],v)
   attr.needsUpdate=true
  }
 }}
}
function wing(parent,mat,s){
 const base=root(parent,'Folded wing',-1,3.376,-.38+s*.63)
 const sail=skin(base,mat,'Membrane and articulated fingers',(b,spread)=>{
  const hand=spread?[-.82,1.14,s*2.7]:s<0?[-.47,1.92,-.42]:[.54,1.64,.36]
  const end=spread?[[-1.31,1.04,s*6.6],[.51,.64,s*6.25],[2.29,.21,s*5.36],[3.11,-.19,s*3.74],[3,-.39,s*1.48],[1.84,-.23,0]]:
   [[2.24,1.23,s*.62],[3.12,.813,s*.66],[3.69,.122,s*.61],[3.75,-.542,s*.463],[3.11,-.85,s*.21],[1.84,-.23,0]]
  function point(i,t,u){
   const f=Math.sin(u*pi)*t*t,curve=Math.sin(t*pi)
   const p=end[i].map((x,j)=>mix(x,end[i+1][j],u))
   return [mix(hand[0],p[0],t)-.286*f+.125*curve,mix(hand[1],p[1],t)+.416*curve+.14*f,s*(mix(abs(hand[2]),abs(p[2]),t)+.127*curve-.145*f-.2*f*spread)]
  }
  b.tube([[0,0,0],[-.32,.82,s*.23],hand],[.296,.194,.14],green,SKIN,14,12)
  b.tube([[-.327,.786,s*.23],[-.58,1.027,s*.238],[-.63,1.33,s*.241]],[.117,.076,.002],ivory,IVORY)
  b.tube([hand,[hand[0]+.14,hand[1]+.31,hand[2]+s*.04],[hand[0]+.37,hand[1]+.45,hand[2]+s*.08]],[.127,.074,.002],horn,IVORY)
  for(let i=0;i<end.length-1;i++){
   const k=i===0?0xc57139:i===1?0xb85632:i===2?0xa64a35:i===3?0x913737:0x682d36
   b.grid(14,7,(t,u)=>point(i,t,u),k,CLOTH)
   b.tube(Array.from({length:9},(_,j)=>point(i,j/8,0)),[i?.064:.142,.064,.017],i?0x664234:green,SKIN,15,7)
   b.tube(Array.from({length:7},(_,j)=>point(i,1,j/6)),[.032,.036,.03],0xe09b45,IVORY,9,6)
   for(let j=1;j<=2;j++)b.tube(Array.from({length:7},(_,l)=>point(i,.34+.64*l/6,j*.333)),[.011,.008,.002],0xeea65c,CLOTH,7,4)
  }
 })
 return (open,time,breath,phase,clearance,stroke)=>{
  sail.bend(open)
  base.position.y=3.38+breath*.076
  base.rotation.x=s*mix(.069+.052*sin(.91*time+s*.23)+.067*smooth(1-abs(time%17-8)/.5),Math.min(.135+clearance*.61,stroke??.155-.56*sin(phase)-.06*sin(2*phase)),open)
  base.rotation.z=(s<0?.163:-.082)*(1-open)+.024*breath
  base.rotation.y=s*(.047+.05*cos(time*.72))*(1-open)
 }
}
function paw(parent,mat,s,front){
 const x=front?-1.27:1.26,z=-.38+s*.79
 const base=root(parent,'Haunch',x,2.86,z),upper=new Clay()
 upper.oval([0,-.268,0],front?[.498,.693,.477]:[.775,.835,.638],green,SKIN,[0,.02,front?-.29:.38],17)
 upper.oval([-.098,-.552,s*.071],[.369,.526,.414],sea,SKIN,[0,.14,-.38])
 for(let i=0;i<4;i++)upper.oval([.13*i-.37,-.237+.11*sin(i),s*(front?.386:.521)],[.124,.167,.089],i%2?jade:celadon,SKIN,[0,0,-.39],9)
 upper.bake(base,mat)
 const lower=root(parent,'Forearm'),arm=new Clay()
 arm.bone([0,0,0],[0,1,0],.221,.325,sea,SKIN,13)
 arm.oval([0,.784,0],[.314,.236,.315],sea,SKIN)
 arm.bake(lower,mat)
 const foot=root(parent,'Talons'),p=new Clay()
 p.oval([0,.126,.024],[.409,.255,.46],green,SKIN,[.084,0,0],16)
 for(let i=-1;i<=1;i++){
  const h=.375-.07*abs(i)
  p.oval([i*.23,.111,h],[.164,.164,.25],jade,SKIN,[0,.16*i,0],13)
  p.tube([[i*.23,.144,h+.105],[i*.26,.147,h+.266],[i*.304,.019,h+.409]],[.111,.079,.003],ivory,IVORY,8,7)
  p.oval([i*.199,.286,h*.614],[.117,.051,.157],celadon,SKIN,[],9)
 }
 p.bake(foot,mat)
 const rest=front?(s>0?[-.476,1.497]:[-2.292,1.72]):(s>0?[1.029,.964]:[1.93,-1.462])
 const heel=bed(...rest)+.174
 const solve=leg(parent,base,lower,foot,x,z,s,front)
 return (run,cycle,air,frame)=>{
  const f=cycle+(front===(s>0)?pi:0)
  base.rotation.z=run*mix(.36*cos(f),.54,air)
  foot.position.set(mix(rest[0],mix(x-.14-.518*sin(f),x+.395,air),run),mix(heel,mix(1.457+.34*Math.max(0,cos(f)),2.054,air),run),mix(rest[1],z+.117*s,run))
  foot.rotation.y=mix(front?(s>0?.46:-.32):-.87,-pi/2,run)
  foot.rotation.x=air*.72
  lower.position.copy(foot.position);lower.position.y+=.106
  const delta=V(x+.217*cos(f)*run,2.477,z).sub(lower.position)
  lower.scale.y=delta.length();lower.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize())
  if(frame)solve(frame,run)
 }
}
export function dragon(parent,mat){
 const body=root(parent,'Vesper · mountain',0,0,-9.5)
 const ribs=root(body,'Breathing chest',0,2.772,-.389),b=new Clay()
 b.oval([.33,.047,0],[1.956,1.137,1.275],green,SKIN,[0,-.055,0],32)
 b.oval([-.875,.075,-.036],[1.298,1.145,1.11],sea,SKIN,[],25)
 for(let j=-7;j<=7;j++){
  const x=.228*j,u=x/1.94,y=Math.sqrt(1-u*u)
  b.oval([x,-.477,.051],[.309,.68*y,1.156*y],j%2?0xc48e43:0xdfa759,IVORY,[0,0,.147],12)
  b.tube([[x,.874*y,0],[x+.09,1.306*y,0],[x+.38,1.57*y,0]],[.178,.134,.001],j%2?horn:0xcb7737,IVORY,7,6)
 }
 // Overlapping shields on the flanks, staggered across the ribcage.
 for(const s of [-1,1])for(let row=0;row<5;row++)for(let j=-6;j<=7;j++){
  const x=.223*j+(row%2)*.103,y=.832-row*.248
  const z=Math.sqrt(Math.max(.02,1-((x-.3)/1.978)**2-(y/1.22)**2))*1.278
  b.oval([x,y,s*z],[.173,.177,.04],[sea,green,jade,sea,green][(j+row+8)%5],SKIN,[-.694*y*s,x*s*.25,.68],8)
 }
 b.bake(ribs,mat,'Pectorals and keeled scales')
 const skull=face(body,mat),wings=[wing(body,mat,-1),wing(body,mat,1)]
 const legs=[-1,1].flatMap(s=>[paw(body,mat,s,false),paw(body,mat,s,true)])
 const neck=skin(body,mat,'Nape and throat',(c,rise)=>{
  const path=rise===2?[[-.97,2.93,-.38],[-1.68,3.04,-.38],[-2.15,3.52,-.38],[-2.61,3.87,-.38],[-3.14,3.97,-.38]]:rise?[[-.97,2.93,-.33],[-1.71,3.19,-.227],[-2.31,3.81,.128],[-2.32,4.21,.556],[-1.95,4.49,1.098]]:
   [[-.97,2.93,-.33],[-1.75,2.78,-.207],[-2.27,2.515,.292],[-2.126,2.33,.969],[-1.5,2.37,1.503]]
  c.tube(path,[.807,.786,.712,.625,.562],sea,SKIN,28,21)
  const curve=new T.CatmullRomCurve3(path.map(q=>V(...q)))
  for(let i=0;i<10;i++){
   const u=(i+.33)/10,p=curve.getPointAt(u),x=p.x-(rise===2?0:.33)*sin(u*pi),y=p.y+.483,z=p.z-(rise===2?0:.248)
   c.tube([[x,y,z],[x+(rise===2?.18:-.203),y+.252,z-.09],[x+(rise===2?.35:-.36),y+.557,z-(rise===2?0:.236)]],[.181,.107,.005],i%2?horn:0xdc813b,IVORY,7,7)
   const q=curve.getPointAt((i+.51)/10)
   c.oval([q.x+(rise===2?-.18:.283),q.y-(rise===2?.507:rise?.247:.405),q.z+(rise===2?0:.289)],[.396,.263,.277],horn,IVORY,[0,.44,.28],10)
  }
 },true)
 const tail=skin(body,mat,'Coiled tail',(c,walking)=>{
  const path=walking?[[1.21,2.86,-.45],[2.314,2.52,-.483],[3.32,2.08,-.274],[4.28,1.883,.039],[5.159,1.896,.47],[5.94,1.99,.936],[6.79,2.38,1.058]]:
   [[1.21,2.86,-.45],[2.289,2.464,-.629],[3.14,2.131,.059],[3.247,2.074,1.29],[2.644,1.947,2.296],[1.782,1.479,2.992],[.49,1.134,3.349]]
  c.tube(path,[.86,.676,.474,.374,.274,.197,.058],sea,SKIN,42,18)
  const crv=new T.CatmullRomCurve3(path.map(q=>V(...q)))
  for(let i=0;i<22;i++){
   const u=(i+.13)/23,p=crv.getPointAt(u),v=crv.getTangentAt(u),r=.745*(1-u)**1.353+.11
   const x=p.x,y=p.y+r*.8,z=p.z
   c.tube([[x,y,z],[x+.121*v.x,y+r*.48,z+.121*v.z],[x+.272*v.x,y+r*.77,z+.272*v.z]],[.035+r*.212,.042+r*.076,.002],i%3?jade:horn,IVORY,6,6)
   if(i%3===0)c.bone(crv.getPointAt(u).toArray(),crv.getPointAt(u+.011).toArray(),r*1.034,r*1.043,i%2?celadon:0xb58b50,IVORY,12)
  }
  const end=path.at(-1)
  c.oval(end,[.348,.113,.191],horn,IVORY,[0,.11,.08],9)
 })
 let lift=0,pace=0,air=0,shift=0
 function animate(d,dt,t,move=0,fly=0,frame){
  const level=d.state==='sleeping'?0:1
  lift=mix(lift,frame?.settle?level-.39*frame.settle:level,1-Math.exp(-dt*(level?1.42:.976)))
  pace=move;air=fly
  const breath=sin(t*(frame?1.17:1.38)),f=frame?frame.stride*tau:t*5.29
  ribs.scale.y=1+.046*breath;ribs.scale.z=1+.026*breath
  ribs.position.y=2.772+.039*breath
  neck.bend(lift,pace);tail.bend(pace)
  tail.mesh.rotation.y=.041*sin(.917*t)+.096*pace*sin(2.42*t)
  tail.mesh.position.y=.044*sin(t*1.16)
  shift=mix(shift,d.pose==='sprawled'?.083:0,1-Math.exp(-dt*1.17))
  skull.head.position.set(mix(mix(-1.413,-1.926,lift)+shift,-3.22,pace),mix(2.29+2.176*lift,3.97,pace)+.034*breath,mix(1.681-.456*lift,-.38,pace))
  skull.head.rotation.set(mix(.157+.16*lift,.112-.084*air,pace)+.023*breath,mix(.655-.468*lift+.133*lift*sin(t*.71),-pi/2+.033*sin(t*1.3),pace),mix(-.131+.187*lift,0,pace)+.02*breath,'YXZ')
  skull.blink(clamp(lift*2.9)*(1-smooth(1-abs((t+1.6)%4.8-2.4)/.145)),t)
  if(frame){
   const {load,lead,bank,pitch,trail}=frame
   const sleep=1-lift,roll=.022*sin(.38*t)*sleep
   ribs.rotation.x=.043*load+roll
   ribs.rotation.z=.026*pace*sin(2*f)+.084*frame.touchdown
   ribs.position.z=-.389+.068*load
   tail.mesh.rotation.y+=trail+.059*sleep*sin(t*.58)
   tail.mesh.rotation.z=.071*pace*sin(f-1)+.46*pitch
   neck.mesh.rotation.y=.35*lead
   neck.mesh.rotation.z=.18*pitch+.023*breath
   skull.head.position.applyQuaternion(neck.mesh.quaternion)
   skull.head.rotation.y+=lead+.044*sin(.42*t)*sleep
   skull.head.rotation.z+=.51*bank+roll
   skull.head.rotation.x+=.088*frame.touchdown+.43*pitch-.053*sin(.64*t)*sleep
   const peek=.55*smooth(1-abs((t+4)%23-12)/.74)*sleep
   skull.blink(Math.max(peek,clamp(lift*2.9)*(1-smooth(1-abs((t+1.6)%4.8-2.4)/.145))),t,.018*(1+breath)+.107*lift*(1-pace))
  }
  if(frame?.compression){
   ribs.rotation.z-=.067*frame.compression
   ribs.position.x=.12*frame.compression
  }else ribs.position.x=0
  const stretch=d.state==='waking'&&frame?.air===0?Math.sin(pi*clamp(d.phaseSeconds/3.25)):0
  for(const w of wings)w(Math.max(air,.105*stretch),t,breath,t*4.77,smooth((body.position.y+.72)/5.8),frame?.stroke)
  for(const l of legs)l(pace,f,frame?.air??air,frame)
 }
 return {body,animate,alert:()=>lift}
}
