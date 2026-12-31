import {T,Clay,dispose,root,smooth} from '../lair021/atelier.js'
import {ground} from '../world019/lattice020.js'
import {waterLevel} from '../terrain255.js'
const {sin,cos,hypot,atan2,PI,min,max,tanh}=Math
// Use unused members of the same wildlife sample as the witch's deer.
// The source home offsets are projected into clearings, like deer #0.
const homes=[
 [-356,120,'deer',2],[335,15,'deer',3],[487,-352,'deer',20],[-36.4,24.8,'deer',21],
 [-342,-249,'wolf',4],[-341,-285,'wolf',5],[51,-296,'fox',11],[-390,96,'fox',24],
 [387,-322,'hare',8],[364,-125,'hare',9],[-356,-299,'hare',10],[-359,120,'hare',22],
 [336,14,'squirrel',23],[-355,121,'squirrel',7]
]
const names={hare:'Заяц',fox:'Лиса',deer:'Олень',wolf:'Волк',squirrel:'Белка',duck:'Утка',bird:'Дрозд',post:'Почтовый голубь'}
export const gladeModels=homes.slice(0,8).map(([,,species],i)=>({
 deer:['Deer',i===1?.323:.382,i%2?0xffdbbc:0xfffefa],fox:['Fox',.234,0xffd0a8],wolf:['Wolf',.396,0xb0bcc6]
}[species]))
const animal=(x,z,species,id,stage,yaw)=>({id,name:names[species],x,z,projected:[x,z],kind:'animal',species,yaw,stage,activity:'fauna'})
export function glades(s,w,season,night){
 const storm=s.weather==='Буря',winter=season.index===3
 const t=(s.day+s.dayFraction)*60
 const beasts=homes.map(([x,z,species,index],i)=>{
  const source=w.wildlife[index]
  const water=i===3
  const rest=storm||winter&&species==='squirrel'
  const stage=rest?'sleep':source.mode
  const k=water?.43:2
  const u=k*tanh((source.x-source.hx)/k),v=k*tanh((source.z-source.hz)/k)
  // At the eastern lake margin grazing deer approach the same shallow
  // bank, without crossing its water plane.
  if(water){
   const f=smooth((sin(.29*t)+.26)*1.5)
   const a=animal(x+.66+u*.36-.88*f,z+v*.39,species,'glade'+index,f>.95&&!rest?'feed':stage,f>.4?-1.99:source.yaw)
   if(f>.95&&!rest)a.caption='На водопое'
   return a
  }
  return animal(x+u,z+v,species,'glade'+index,stage,source.yaw)
 })
 const fowl=[]
 if(!winter&&!storm){
  for(let i=0;i<3;i++){
   const h=(s.day*33+min(33,s.dayFraction*60))*.25-i*.28
   const x=-47+3.1*cos(h)+.51*i,z=24.3+1.73*sin(h)-.53*i
   const duck=animal(x,z,'duck','lakeDuck'+i,night>.6?'sleep':'swim',atan2(-3.1*sin(h),1.73*cos(h)))
   duck.y=waterLevel+.032+.017*sin(4*t+i);fowl.push(duck)
  }
 }
 if(!storm&&night<.7){
  const u=(sin(.165*t-1.6)+1)*.5
  const post=animal(27+43*u,36.8+74*u,'post','pigeon','fly',cos(.165*t-1.6)>0?.527:PI+.527)
  post.y=ground(post.x,post.z)+8+3*sin(PI*u);fowl.push(post)
  for(const [j,[cx,cz]] of [[-355,119],[484,-350],[340,16]].entries()){
   for(let i=0;i<5;i++){
    const a=t*(.289+j*.036)-i*.099+j
    const x=cx+9*cos(a)+i*.76,z=cz+5*sin(a)+i*.33
    const bird=animal(x,z,'bird','thrush'+j+'_'+i,'fly',atan2(-9*sin(a),5*cos(a)))
    bird.y=ground(cx,cz)+7+.37*i+sin(a*3.1+i);fowl.push(bird)
   }
  }
 }
 return {beasts,fowl,butterflies:!storm&&!winter&&night<.34,fireflies:!storm&&season.index===1&&night>.53}
}
function animalShape(key){
 const b=new Clay(),hare=key==='hare',squirrel=key==='squirrel',duck=key==='duck',rodent=hare||squirrel
 const fur=hare?0xa08266:squirrel?0xc65622:duck?0x825232:key==='post'?0xbbc5c6:0x55403a
 const oval=(x,y,z,w,h,d,c,a=0)=>b.oval([x,y,z],[w,h,d],c,0,[a,0,0],8)
 oval(0,.15,0,.146,.14,.245,fur)
 oval(0,.113,.057,.118,.089,.224,0xffe6bd)
 oval(0,.286,.196,.134,.126,.118,duck?0x20624b:fur)
 if(squirrel)b.tube([[0,.18,-.16],[0,.24,-.34],[0,.55,-.33],[0,.57,-.15],[0,.48,-.14]],[.053,.092,.121,.092,.037],0xbe441c,0,11,7)
 else oval(0,.21,-.218,.06,.058,rodent?.061:.176,rodent?0xfff4e3:0x4c3a34,.37)
 oval(0,.255,.305,rodent?.039:.09,rodent?.033:.031,rodent?.021:.102,rodent?0x46272a:0xe79822)
 for(const j of [-1,1]){
  oval(.097*j,.306,.258,.025,.027,.02,0x231a24)
  oval(.099*j,.314,.273,.008,.008,.007,0xfff5df)
  if(rodent){
   oval(.081*j,.42,.154,.046,hare?.161:.073,.044,fur,-.26)
   oval(.081*j,.423,.172,.028,hare?.126:.055,.036,0xe29b8c,-.26)
   for(const z of [-.114,.149])oval(.085*j,.047,z,.06,.041,.117,0xe9c9b0)
  }else if(duck){
   oval(.104*j,.168,-.02,.067,.088,.211,0xb69565)
   oval(.157*j,.15,-.044,.022,.044,.116,0x304866)
  }
 }
 if(key==='post')b.ring([0,.253,.153],.134,.015,0xc99548,0,[PI*.5,0,0])
 return b.geometry()
}
// Small wildlife shares one buffer and material per silhouette. Instancing
// wings separately lets each bird and butterfly keep its own beat.
export function meadow(scene){
 const group=root(scene,'Опушки и Лунное озеро')
 const lit=new T.MeshLambertMaterial({vertexColors:true}),glow=new T.MeshBasicMaterial()
 const pool={},o=new T.Object3D(),c=new T.Color()
 function add(key,n,g,m=lit){
  if(g.attributes.tint){
   const colors=g.attributes.tint
   for(let i=0;i<colors.count;i++){
    c.fromBufferAttribute(colors,i).convertSRGBToLinear()
    colors.setXYZ(i,c.r,c.g,c.b)
   }
   g.setAttribute('color',colors)
  }
  const mesh=new T.InstancedMesh(g,m,n)
  mesh.count=0;mesh.frustumCulled=false;group.add(mesh);pool[key]=mesh
 }
 for(const [key,n] of Object.entries({duck:3,bird:15,post:1,hare:4,squirrel:2}))add(key,n,animalShape(key))
 const wing=new Clay()
 wing.oval([.17,0,0],[.21,.028,.112],0xc6bcbc,0,[0,.15,0],8)
 wing.oval([.4,0,-.074],[.14,.017,.081],0x605158,0,[0,.37,0],8)
 add('wing',32,wing.geometry())
 add('flutter',96,new T.IcosahedronGeometry(1,0),glow)
 function draw(key,x,y,z,yaw,pitch,roll,w=1,h=w,d=w,tint=0xffffff){
  const m=pool[key]
  o.position.set(x,y,z);o.rotation.set(pitch,yaw,roll,'YXZ');o.scale.set(w,h,d);o.updateMatrix()
  m.setMatrixAt(m.count,o.matrix);m.setColorAt(m.count++,c.set(tint))
 }
 function update(data,t,focus,snow){
  for(const m of Object.values(pool))m.count=0
  for(const [i,a] of [...data.beasts.slice(8),...data.fowl].entries()){
   const {x,z,yaw,species,stage}=a
   if(hypot(x-focus.x,z-focus.z)>48)continue
   const fly=stage==='fly',duck=species==='duck'
   const phase=t*(stage==='flee'?15:8)+i*2.7
   const leap=fly||duck||stage==='sleep'||stage==='feed'?0:max(0,sin(phase))
   const y=a.y??ground(x,z)+.034+.147*leap
   draw(species,x,y,z,yaw,stage==='feed'?.27:-.14*leap,0,1,stage==='sleep'?.61:1,1,species==='hare'&&snow>.61?0xfef5e8:0xffffff)
   if(fly)for(const j of [-1,1]){
    draw('wing',x,y+.19,z,yaw+(j<0?PI:0),0,.87*sin(phase*2.68),1,1,1,species==='bird'?0x75626a:0xffffff)
   }
  }
  if(data.butterflies||data.fireflies)for(const [x,z] of [[-355,118],[337,14],[-354,-298],[-46,29],[388,-322],[366,-125]]){
   if(hypot(x-focus.x,z-focus.z)>32)continue
   for(let i=0;i<14;i++){
    const f=t*(.71+i*.021)+i*4.77
    const X=x+3*sin(f)+.88*cos(f*1.6),Z=z+2.7*cos(f*1.53)
    const y=ground(X,Z)+.92+.48*sin(f*2.27)
    if(data.butterflies)for(const j of [-1,1])draw('flutter',X+.044*j,y,Z,f,.18,j*sin(28*t+i),.081,.018,.062,[0xffd058,0xeb9f5a,0x8cddf6][i%3])
    else draw('flutter',X,y,Z,f,0,0,.026+.013*sin(f*6),.036,.036,0xffea83)
   }
  }
  for(const m of Object.values(pool)){
   m.visible=!!m.count
   if(m.visible){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
  }
 }
 return {update,dispose:()=>dispose(group)}
}
