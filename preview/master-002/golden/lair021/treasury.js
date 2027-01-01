import {T,V,Clay,pi,tau,clamp,smooth,mix,rng,root,ROCK,JEWEL,METAL,LIT} from './atelier.js'
const {cos,sin,abs,exp,hypot}=Math
export function bed(x,z){
 const t=1-(x/5.79)**2-(z/4.55)**2
 const core=smooth(t*.99)
 const drift=exp(-((x-3.1)**2+(z-2.1)**2)*.34)+exp(-((x+3.45)**2+(z-.24)**2)*.61)
 return .152+1.94*core+.43*drift+.063*core*(sin(4.3*x+z*2)+cos(5*z-x*3))
}
const gold=0xffc043,pale=0xffdf83,brass=0xc37a29,silver=0xd4e1f3,wood=0x61332c,iron=0x493438
export function treasury(parent,mat){
 const g=root(parent,'Treasure · the Sunken Crown',0,0,-9.5),b=new Clay(),rand=rng(141),pick=a=>a[Math.floor(rand()*a.length)]
 const gems=[0x19dcc6,0xc453f8,0xff2750,0x24adff,0x4cea9c,0x9924de],alloy=[gold,pale,0xe29d33,0xffce52,0xe7a232,silver,0xe69527]
 const fast=mat.userData.vault
 const count=4360,die=new Clay().bone([0,-.153,0],[0,.153,0],1,1,0xffffff,METAL,8).geometry()
 // The underside is buried. Cull it at assembly instead of shading it.
 if(fast){
  // The flat octagonal face has a constant normal and colour. Fan from an
  // existing rim vertex, preserving every rim and all 4,360 transforms.
  const indices=Array.from(die.index.array.subarray(0,48))
  for(let i=1;i<7;i++)indices.push(26,26+i,27+i)
  die.setIndex(indices)
 }else die.setDrawRange(0,8*9)
 const coins=new T.InstancedMesh(die,mat,count)
 const temp=new T.Object3D(),col=new T.Color()
 let n=0
 function coin(x,y,z,r,rx,rz){
  temp.position.set(x,y,z);temp.scale.setScalar(r);temp.rotation.set(rx,rand()*tau,rz,'ZXY')
  temp.updateMatrix();coins.setMatrixAt(n,temp.matrix)
  const c=pick(alloy)
  col.setRGB((c>>16)/255,(c>>8&255)/255,(c&255)/255);coins.setColorAt(n++,col)
 }
 // Discrete staggered piles and distinct rims. Sparse tessellated pieces
 // between the coins use varied alloys and heights rather than one sheet.
 const facets=new T.IcosahedronGeometry(1,0)
 const base=new Clay(),deep=[]
 const matrix=new T.Matrix4(),rotation=new T.Quaternion(),position=V(),scale=V(.39,.19,.36)
 const angle=new T.Euler()
 for(let i=0;i<1400;i++){
  const a=rand()*tau,r=Math.sqrt(rand()),x=5.47*r*cos(a),z=4.4*r*sin(a)
  if(bed(x,z)<.28)continue
  const c=pick([0xa66023,0xc88029,0xbc6c1a,0xcd8b2f]),y=bed(x,z)-.233
  if(fast)deep.push([x,y,z,a,c])
  else base.add(facets,c,METAL,[x,y,z],[.39,.19,.36],[0,a,0])
 }
 if(fast){
  // One shared facet mesh instead of over sixty thousand expanded vertices.
  const die=base.add(facets,0xffffff,METAL).geometry()
  const layer=new T.InstancedMesh(die,mat,deep.length)
  deep.forEach(([x,y,z,a,c],i)=>{
   rotation.setFromEuler(angle.set(0,a,0))
   layer.setMatrixAt(i,matrix.compose(position.set(x,y,z),rotation,scale))
   layer.setColorAt(i,col.setRGB((c>>16)/255,(c>>8&255)/255,(c&255)/255))
  })
  layer.name='Deep layers · hammered metal'
  layer.renderOrder=1;layer.computeBoundingSphere();g.add(layer)
 }else base.bake(g,mat,'Deep layers · hammered metal')
 for(let j=0;j<68;j++){
  const x=rand()*9.92-4.96,z=rand()*7.8-3.9
  if(hypot(x,z)<2.65)continue
  const h=3+Math.floor(rand()*11),r=.088+rand()*.041
  for(let i=0;i<h;i++)coin(x+.006*rand(),bed(x,z)+.019+r*.299*i,z,r,0,0)
  b.ring([x,bed(x,z)+.019+r*(.299*h-.14),z],r*.72,.008,pale,METAL,[pi/2,0,0],undefined,10)
 }
 
 while(n<count){
  const a=rand()*tau,r=Math.sqrt(rand())*(rand()<.085?1.26:1),x=5.15*r*cos(a),z=4.19*r*sin(a)
  const y=bed(x,z),dx=(bed(x+.14,z)-bed(x-.14,z))/.28,dz=(bed(x,z+.14)-bed(x,z-.14))/.28
  const spread=y>.31?.132:.033
  coin(x,Math.max(.209,y)+rand()*spread-.031,z,.061+rand()*.077,-Math.atan(dz)+(rand()-.5)*spread*3.18,Math.atan(dx)+(rand()-.5)*spread*3.18)
 }
 coins.name='Struck crowns and florins';coins.computeBoundingSphere();g.add(coins)
 function gem(x,y,z,r,c){
  b.bone([x,y-r*.41,z],[x,y+r*.28,z],.005,r,c,JEWEL,6)
  b.bone([x,y+r*.28,z],[x,y+r*.73,z],r,r*.48,c,JEWEL,6)
 }
 for(let i=0;i<94;i++){
  const x=rand()*10-5,z=rand()*8-4,r=.065+rand()**2*.18
  gem(x,bed(x,z)+r*.53+.052,z,r,pick(gems))
 }
 function chest(x,z,a,open){
  const c=new Clay(),y=bed(x,z)-.085
  c.block([0,.36,0],[1.44,.78,.85],wood)
  for(const s of [-1,1]){
   for(let j=0;j<4;j++)c.block([0,.102+j*.176,s*.44],[1.46,.158,.039],j%2?0x883b25:0x9e4827)
   c.block([s*.522,.36,0],[.104,.77,.94],brass,METAL)
   for(let j=0;j<3;j++)c.oval([s*.522,.127+.26*j,.483],[.031,.031,.023],pale,METAL,[],7)
  }
  for(const v of [.023,.705])c.block([0,v,0],[1.53,.1,.962],gold,METAL)
  c.block([0,.639,.494],[.27,.291,.067],pale,METAL);c.oval([0,.666,.532],[.044,.076,.01],iron)
  const lid=new Clay()
  for(let i=0;i<10;i++){
   const theta=(i+.5)*pi/10,h=.392*sin(theta),u=.46*cos(theta)
   lid.block([0,h,u-.46],[1.48,.142,.093],i%2?wood:0xa04721,0,[-theta,0,0])
   for(const s of [-1,1])lid.block([s*.54,h,u-.46],[.115,.151,.118],gold,METAL,[-theta,0,0])
  }
  for(const s of [-1,1])lid.grid(12,1,(u,v)=>[s*.743,.38*sin(pi*u)*v,.46*cos(pi*u)-.46],brass,METAL)
  if(open)for(let i=0;i<68;i++)c.add(facets,i%6?pick(alloy):pick(gems),i%6?METAL:JEWEL,[rand()*1.25-.62,.76+rand()*.136,rand()*.69-.33],[.137,.083,.122],[0,i,0])
  if(fast){
   // Static chests, hinges and ornaments share the crown draw. Apply the
   // lid pivot before the chest orientation, as in the unbatched assembly.
   const v=V(),hinge=new T.Quaternion().setFromEuler(angle.set(open?1.31:0,0,0))
   rotation.setFromEuler(angle.set(0,a,0))
   for(const part of [c,lid]){
    const first=b.p.length/3
    for(let i=0;i<part.p.length;i+=3){
     v.fromArray(part.p,i)
     if(part===lid){v.applyQuaternion(hinge);v.y+=.777;v.z-=.46}
     v.applyQuaternion(rotation);b.p.push(v.x+x,v.y+y,v.z+z)
     v.fromArray(part.n,i)
     if(part===lid)v.applyQuaternion(hinge)
     v.applyQuaternion(rotation);b.n.push(v.x,v.y,v.z)
    }
    for(const i of part.i)b.i.push(i+first)
    b.u.push(...part.u);b.c.push(...part.c);b.k.push(...part.k)
   }
   return
  }
  const o=root(g,'Oak and brass',x,y,z);o.rotation.y=a
  c.bake(o,mat)
  const l=lid.bake(o,mat);l.position.set(0,.777,-.46);l.rotation.x=open?1.31:0
 }
 chest(-4.42,1.81,.47,true);chest(4.48,1.3,-.48,false);chest(3.55,3.54,-.27,true);chest(-4.55,-2.14,.18,false)
 for(let i=0;i<22;i++){
  const x=3.41+rand()*1.46,z=-1.38+rand()*1.84
  b.block([x,bed(x,z)+.094+rand()*.17,z],[.56,.156,.23],i%5?gold:silver,METAL,[.19,rand()*2,.12])
 }
 function cup(x,z,c){
  const h=bed(x,z)+.041
  for(const [a,d,r,s] of [[0,.09,.186,.067],[.09,.38,.04,.05],[.38,.47,.057,.168],[.47,.72,.168,.226]])b.bone([x,h+a,z],[x,h+d,z],r,s,c,METAL,12)
  b.ring([x,h+.72,z],.219,.032,pale,METAL,[pi/2,0,0])
  b.oval([x,h+.72,z],[.187,.012,.187],0x77331c)
 }
 cup(2.06,3.35,silver);cup(-3.01,2.95,gold);cup(-3.46,3.36,silver)
 const X=-1.72,Z=3.76,Y=bed(X,Z)+.047
 for(let i=0;i<12;i++){
  const a=i*tau/12,x=X+.399*cos(a),z=Z+.399*sin(a)
  b.bone([x,Y+.18,z],[x+.053*cos(a),Y+(i%2?.427:.586),z+.053*sin(a)],.117,.012,gold,METAL,5)
  b.oval([x+.053*cos(a),Y+(i%2?.427:.586),z+.053*sin(a)],[.046,.048,.046],pale,METAL,[],7)
  b.oval([X+.425*cos(a),Y+.149,Z+.425*sin(a)],[.056,.086,.057],gems[i%3],JEWEL,[],8)
 }
 b.bone([X,Y,Z],[X,Y+.252,Z],.38,.404,gold,METAL,16)
 for(const h of [0,.246])b.ring([X,Y+h,Z],.403,.044,pale,METAL,[pi/2,0,0])
 for(let i=0;i<48;i++){
  const a=i*tau/48,x=.51+.93*cos(a),z=3.62+.51*sin(a)
  b.oval([x,bed(x,z)+.117,z],[.061,.061,.061],i%7?0xffedd6:gold,METAL,[],7)
 }
 // Twin orreries flank the bed.
 for(const s of [-1,1]){
  const x=s*5.19,z=-1.67,h=bed(x,z)
  b.bone([x,h,z],[x,h+1.43,z],.38,.177,brass,METAL,8)
  for(const a of [-.7,.7])b.ring([x,h+2.01,z],.574,.038,gold,METAL,[.18,a,a])
  gem(x,h+1.98,z,.313,0x25dadd)
 }
 b.bake(g,mat,'Treasures · crown · gems · silver · orreries')
 // The last die strikes have individual rest transforms. Only this small
 // interval of the instance buffer needs uploading during a contact.
 const moved=74,first=count-moved,rest=coins.instanceMatrix.array.slice(first*16)
 const m=new T.Matrix4(),roll=new T.Matrix4()
 let shifted=false
 return {count,coins,update(z,actor,t=0){
  g.visible=z<24;coins.count=z<1?count:Math.floor(mix(count,1800,smooth((z-1)/7)))
  const load=actor?.settle||0
  if(!load&&!shifted)return
  shifted=load>0
  for(let i=0;i<moved;i++){
   m.fromArray(rest,i*16)
   const k=load*clamp((3.1-hypot(m.elements[12]-actor?.x,m.elements[14]-actor?.z-9.5))/2)
   if(k>0){
    const v=Math.abs(sin(t*11+i*3.13))*k
    m.multiply(roll.makeRotationX(.86*v))
    m.elements[13]+=.17*v;m.elements[12]+=.09*k*cos(i)
   }
   coins.setMatrixAt(first+i,m)
  }
  coins.instanceMatrix.addUpdateRange?.(first*16,moved*16)
  coins.instanceMatrix.needsUpdate=true
 }}

}
