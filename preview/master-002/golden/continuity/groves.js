import {penumbra} from './atmosphere.js'
// Fixed 28 m plots independent of the irregular 019 elevation grid.
// Rooted 3D trunks share the witch's painted canopy atlas. Random streams
// depend on plot coordinates only. Nothing here writes into colony state.
import {T,Mason,rng,tau,smooth,clamp} from '../castle021/stone.js'
import {BIOMES_019 as sites,CARAVAN_ROUTES_019 as roads,WORLD019_BOUNDS} from '../world019/biomes.js'
import {coreOutsideDistance} from '../world019/math.js'
import {ground} from '../world019/lattice020.js'
import {laneClearance} from '../paths021/lanes.js'
import {groundPaint} from './soil.js'
const {cos,sin,hypot,min,max,floor}=Math
const size=28,{minX,maxX,minZ,maxZ}=WORLD019_BOUNDS.expanded
const reserved=Object.values(sites).filter(s=>!s.protectedReference).map(s=>[...s.center,
 ({castle_highlands:43,dragon_peaks:30,magic_forest:85,vampire_manor:19,mage_spire:9,old_graveyard:12,werewolf_hollow:11})[s.id]||s.siteRadius])
reserved.push([-400.82,120.42,3.8],[437,664,2.1],[433,668,2.1],[443,669,2.1],[439,673,2.1],
 [462,-371,1.64],[474,-375,1.64],[456,-362,1.64],[442,-368,1.64],[403,-263,4])
for(const {waystation:s} of roads)reserved.push([s.x,s.z,6])
export function clear(x,z){
 return x>minX+1&&x<maxX-1&&z>minZ+1&&z<maxZ-1&&coreOutsideDistance(x,z)>0&&
 !reserved.some(([a,b,r])=>(x-a)**2+(z-b)**2<r*r)
}
export function plot(i,j){
 const r=rng(Math.imul(i+517,918273)^Math.imul(j+653,789427)),trees=[],herbs=[],forms=[]
 for(let a=0;a<8;a++)for(let b=0;b<8;b++){
  const x=(i+(a+.11+.78*r())/8)*size,z=(j+(b+.11+.78*r())/8)*size
  if(!clear(x,z))continue
  const gap=laneClearance(x,z)
  if(gap<.68)continue
  const y=ground(x,z)
  if(y<.19)continue
  const slope=hypot(ground(x+.98,z)-y,ground(x,z+.98)-y)
  const edge=smooth((hypot(485-x,z+405)-28)/105)
  const alpine=max(1-edge,smooth((y-6)/10),smooth((slope-.16)/.44))
  const damp=clamp(.42+.24*cos(z*.062+x*.097)+.18*sin(z*.134-x*.073)+.48*smooth((2.3-y)/1.9)-alpine*.62)
  const patch=.44+.256*cos(x*.137+z*.073)+.23*sin(z*.176-x*.082)+.14*sin(z*.04+x*.032)
  const density=clamp(patch*.85+.18*damp,.075,.94)*(1-alpine*.52)
  const n=r()
  if(gap>2.25&&n<density&&slope<.69){
   const cold=clamp(.2+alpine*.8+(z< -196?.25:0)+(x< -367?.15:0))
   const species=r()<cold?(r()<.57?0:1):damp>.79?4:r()<.46?3:2
   const h=(species<2?6.6:5.25)*(.54+.83*r())*(1-.18*alpine)*min(1,gap/3.3)
   trees.push({x,y,z,h,species,a:r()*tau,shade:r()})
  }else if(gap>2.1&&r()<.064+alpine*.54){
   const scale=(.39+r()**2*.91)*(.74+alpine*1.38)
   forms.push([x,y,z,min(scale,gap*.47),r()*tau,3])
  }else if(gap>2.4&&damp>.3&&r()<.067)forms.push([x,y,z,.54+.6*r(),tau*r(),r()<.5?4:5])
  if(gap>1.3&&r()<.3*patch+.12*damp)herbs.push([x,y-.09,z,1.19+r(),.52+r()*.72,3,0x598545,.032])
  const color=r()<.5?0x91b656:0x74a460
  const s=.26+.5*r()
  herbs.push([x,y-.036,z,s*1.34,s,damp>.64?7:n<.34?6:5,n<.34&&damp<=.64?0xffde90:color,.12])
  if(gap>1.55&&r()<.42){
   const dx=x+r()-.5,dz=z+r()-.5
   herbs.push([dx,ground(dx,dz)-.055,dz,s*1.2,s*.75,r()<.25?6:5,0xa9bf58,.109])
   if(r()<.15)forms.push([x,y,z,.57+r()*.47,tau*r(),6])
  }
 }
 return {trees,herbs,forms}
}
function template(type){
 const m=new Mason(),rock=new T.IcosahedronGeometry(1,0),r=rng(type+7824)
 const lump=(p,s,c,a=0)=>m.add(rock,c,0,p,s,[.07,a,.14])
 if(type<3){
  const pale=type===2,c=pale?0xd4c19e:0x70462f,h=type===0?.8:.64
  const line=[[0,-.06,0],[.01,.22,-.019],[-.021,.39,.01],[.018,h,.032]]
  const width=pale?.024:.036
  for(let i=0;i<3;i++)m.bone(line[i],line[i+1],width*(1.22-.29*i),width*(.93-.29*i),c,0,6)
  for(let i=0;i<5;i++){
   const a=i*2.39,x=cos(a),z=sin(a)
   m.bone([0,.086,0],[x*.158,-.03,z*.158],.035,.007,c,0,4)
   m.bone([0,.19+.05*i,0],[x*.19,.39+.054*i,z*.18],.017,.005,c,0,4)
  }
  if(pale)for(let k=0;k<6;k++)lump([.02*cos(3*k),.08+k*.039,.018*sin(3*k)],[.019,.008,.013],0x534539,k)
 }else if(type===3){
  for(let i=0;i<4;i++){
   const x=.148*i
   lump([x,.32*i-.14,.13*sin(i)],[1.24-i*.136,.53,.85-i*.073],i%2?0x726374:0x8b7b76,.13)
   lump([x-.25,.32*i+.18,.28],[.64,.112,.44],0x667143)
  }
  for(let j=0;j<5;j++)lump([cos(2.4*j)*1.1,.06,sin(2.4*j)*1.04],[.32,.19,.24],0x897a72,j)
 }else if(type<6){
  const a=type===4?[0,.54,0]:[1.04,.18,.13],b=type===4?[0,-.17,0]:[-.94,.07,0]
  m.bone(b,a,.245,.201,0x744331,0,8)
  m.bone(a,[a[0]+(type===4?0:.02),a[1]+.01,a[2]],.164,.162,0xe3aa70,0,8)
  m.bone([0,.09,0],[.42,.51,-.17],.09,.043,0x684032,0,5)
  lump([-.12,.33,.13],[.35,.112,.19],0x829e41)
 }else{
  for(let j=0;j<4;j++){
   const x=r()-.5,z=r()-.5,h=.12+r()*.18
   m.post(x,-.05,z,.028,h+.04,0xf5ebce,0,.03,4)
   lump([x,h,z],[.115,.08,.105],0xda4c31)
   m.bone([x,0,z],[x+.23,.06,z+.05],.015,.007,0x87523b,0,3)
   lump([x+.09,.018,z+.08],[.085,.019,.04],0xce833c,j)
  }
 }
 rock.dispose()
 const g=m.geometry(),a=g.attributes.tint
 for(let k=0;k<a.array.length;k++)a.array[k]=a.array[k]**2.15
 g.setAttribute('color',a);g.deleteAttribute('kind');g.deleteAttribute('tint')
 return g
}
function crowns({x,y,z,h,species:k,a,shade},out){
 const tint=[[0x357565,0x486f5b],[0x457b68,0x54835e],[0x79a24d,0x588f48],[0x97ba59,0x85af65],[0x589366,0x70a96c]][k][+(shade>.49)]
 const leaf=(w,v,i,dx,dy,dz)=>out.push([x+h*dx,y+h*dy,z+h*dz,w*h,v*h,i,tint,.023])
 if(k<2)leaf(k===0?.79:.65,k===0?1:.86,k,0,k===0?.03:.17,0)
 else leaf(k===3?.52:.7,.63,2,0,.41,0)
 for(let j=0;j<(k===4?7:4);j++){
  const t=a+j*2.4,d=k<2?.107:k===3?.117:.203
  leaf(k===0?.44:k===1?.36:k===4?.31:.53,k===4?.66:.43+.19*sin(t)**2,k<2?k:2+j%2,
   d*cos(t),k===4?.07+.19*shade:k===0?.11+.04*j:.24+.06*j,d*sin(t))
 }
}
export function groves(scene,groundMaterial){
 const season={value:new T.Vector4(0,1,0,0)},focus={value:new T.Vector3()}
 const air=scene.userData.atmosphere021c,shade=air?.lightEnabled?penumbra():null
 const release=groundPaint(groundMaterial,season,shade)
 const shapes=Array.from({length:7},(_,i)=>template(i)),bark=new T.MeshLambertMaterial({vertexColors:true})
 bark.customProgramCacheKey=()=> 'branch021c'
 bark.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{lookAtGrove:focus,climate:season})
  s.vertexShader='uniform vec3 lookAtGrove; varying float snow;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 base=instanceMatrix[3].xyz;
   vec3 ray=cameraPosition-lookAtGrove;
   float t=clamp(dot((base-lookAtGrove).xz,ray.xz)/max(.001,dot(ray.xz,ray.xz)),0.,1.);
   vec3 at=lookAtGrove+t*ray;
   float h=length(instanceMatrix[1].xyz);
   float cover=(1.-smoothstep(1.7,4.4,length(at.xz-base.xz)))*smoothstep(0.,.26,t)*(1.-smoothstep(.63,1.24,(at.y-base.y)/h));
   transformed.y-=cover*.9;
   snow=max(0.,normal.y);
  `)
  s.fragmentShader='uniform vec4 climate; varying float snow;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.71,.83,.94),climate.w*snow);')
 }
 const compact=new URLSearchParams(globalThis.location?.search).get('graphics021c')!=='0'
 const pools=shapes.map(g=>{
  g.computeBoundingSphere()
  return {g,mesh:null,count:0,lists:[]}
 })
 const plane=new T.Matrix4(),frustum=new T.Frustum()
 // One instance stream per shared shape. Matrices stay on the CPU until the
 // set of visible plots changes, and are reused while the camera is still.
 function pack(pool){
  const count=pool.count
  let mesh=pool.mesh
  if(!count){if(mesh)mesh.visible=false;pool.last=[];return}
  if(!mesh||mesh.instanceMatrix.count<count){
   if(mesh){mesh.removeFromParent();mesh.dispose()}
   mesh=pool.mesh=new T.InstancedMesh(pool.g,bark,Math.max(32,2**Math.ceil(Math.log2(count))))
   mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   mesh.receiveShadow=true;scene.add(mesh);pool.last=[]
  }
  mesh.visible=true;mesh.count=count
  if(!pool.changed&&pool.last.length===pool.lists.length&&pool.last.every((l,j)=>l===pool.lists[j]))return
  let i=0
  for(const a of pool.lists){
   for(let j=0;j<a.count;j++){
    const start=a.indices[j]*16
    for(let k=0;k<16;k++)mesh.instanceMatrix.array[i++]=a.matrices[start+k]
   }
  }
  mesh.instanceMatrix.clearUpdateRanges();mesh.instanceMatrix.addUpdateRange(0,i)
  mesh.instanceMatrix.needsUpdate=true
  pool.last=pool.lists.slice()
 }
 const plots=new Map(),unit=new T.PlaneGeometry(),obj=new T.Object3D(),color=new T.Color(),pt=new T.Vector3()
 function batch(rows,group,level){
  if(!rows.length)return
  const g=new T.InstancedBufferGeometry().copy(unit),base=[],kind=[],ink=[],box=new T.Box3()
  for(const [x,y,z,w,h,k,c,m] of rows){
   base.push(x,y,z);kind.push(w,h,k,m);color.setHex(c);ink.push(color.r,color.g,color.b);box.expandByPoint(pt.set(x,y,z))
  }
  for(const [name,data,n] of [['base',base,3],['kind',kind,4],['ink',ink,3]])g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(data),n))
  g.instanceCount=rows.length;g.boundingSphere=box.expandByScalar(10).getBoundingSphere(new T.Sphere())
  const o=new T.Mesh(g,scene.userData.canopy021c);o.userData.level=level;group.add(o)
 }
 function grow(i,j){
  const {trees,herbs,forms}=plot(i,j),group=new T.Group(),crown=[],detail=[]
  if(shade)group.canopy=trees
  group.name='021C coppice '+i+','+j
  for(const tree of trees){
   const {x,y,z,h,a,species}=tree
   const leaves=[];crowns(tree,leaves)
   crown.push(leaves[0]);detail.push(...leaves.slice(1))
   forms.push([x,y,z,h,a,species<2?0:species===3?2:1])
  }
  if(compact){
   // Prefixes of a single atlas draw, ordered by detail tier.
   for(const a of detail)a[7]=-a[7]
   const lengths=[crown.length,crown.length+detail.length,crown.length+detail.length+herbs.length]
   batch([...crown,...detail,...herbs],group,0)
   if(group.children[0])group.children[0].userData.prefixes=lengths
   group.forms=[]
   group.boundingSphere=new T.Sphere(new T.Vector3((i+.5)*size,0,(j+.5)*size),27)
   const box=new T.Box3()
   for(const [x,y,z] of forms)box.expandByPoint(pt.set(x,y,z))
   if(forms.length)box.expandByScalar(10).getBoundingSphere(group.boundingSphere)
  }else {batch(crown,group,0);batch(detail,group,1);batch(herbs,group,2)}
  shapes.forEach((g,k)=>{
   const list=forms.filter(v=>v[5]===k)
   if(!list.length)return
   if(compact){
    const matrices=new Float32Array(list.length*16),bounds=[]
    list.forEach(([x,y,z,h,a],n)=>{
     obj.position.set(x,y,z);obj.rotation.y=a;obj.scale.setScalar(h);obj.updateMatrix();obj.matrix.toArray(matrices,n*16)
     const sphere=g.boundingSphere.clone().applyMatrix4(obj.matrix)
     sphere.radius+=1 // room for the shader lowering an occluding trunk
     bounds.push(sphere)
    })
    group.forms.push({k,matrices,bounds,indices:new Uint16Array(list.length),count:0,level:k===3?1:k===6?3:2})
    return
   }
   const o=new T.InstancedMesh(g,bark,list.length)
   list.forEach(([x,y,z,h,a],n)=>{
    obj.position.set(x,y,z);obj.rotation.y=a;obj.scale.setScalar(h);obj.updateMatrix();o.setMatrixAt(n,obj.matrix)
   })
   o.userData.level=k===3?1:k===6?3:2;o.receiveShadow=true;o.computeBoundingSphere();group.add(o)
  })
  scene.add(group)
  return group
 }
 function drop(g){
  for(const o of g.children)if(o.isInstancedMesh)o.dispose();else o.geometry.dispose()
  g.removeFromParent()
 }
 let turn=0
 function update(eye,target){
  if(!target||!scene.userData.canopy021c)return {}
  focus.value.copy(target);turn++
  const quality=scene.userData.quality021c
  const span=eye.position.distanceTo(target),range=min(161,46+span*.71)*(quality?.distance??1)
  const q=floor(target.x/size),u=floor(target.z/size),n=Math.ceil(range/size)+1
  const pending=[]
  for(let i=q-n;i<=q+n;i++)for(let j=u-n;j<=u+n;j++){
   const x=(i+.5)*size,z=(j+.5)*size
   if(x<minX-14||x>maxX+14||z<minZ-14||z>maxZ+14)continue
   if(coreOutsideDistance(x,z)===0&&coreOutsideDistance(x-14,z-14)===0&&coreOutsideDistance(x+14,z+14)===0)continue
   const d=hypot(x-target.x,z-target.z)-19.8
   if(d>range)continue
   const k=i*100+j,g=plots.get(k)
   if(!g)pending.push({i,j,k,d})
   else {g.userData.turn=turn;g.userData.d=d}
  }
  pending.sort((a,b)=>a.d-b.d)
  const cap=span>80?7:4
  for(let m=0;m<min(cap,pending.length);m++){
   const {k,i,j,d}=pending[m]
   const g=grow(i,j);g.userData={turn,d};plots.set(k,g)
  }
  const limits=[range,(40+span*.32)*(quality?.detail??1),(span>90?12:32)*max(1,quality?.density??1),span>42?0:14]
  if(compact){
   frustum.setFromProjectionMatrix(plane.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse))
   for(const pool of pools){pool.lists.length=0;pool.count=0;pool.changed=false}
   const falloff=scene.userData.canopy021c.uniforms?.crownFalloff
   if(falloff)falloff.value=limits[1]
  }
  for(const [k,g] of plots){
   const {turn:last,d}=g.userData
   g.visible=last===turn
   if(g.visible&&compact){
    const mesh=g.children[0]
    if(mesh){
     const tiers=mesh.userData.prefixes
     const density=d>12?min(1,quality?.density??1):1
     mesh.geometry.instanceCount=d<limits[2]?tiers[1]+Math.round((tiers[2]-tiers[1])*density):tiers[d<limits[1]?1:0]
    }
    if(frustum.intersectsSphere(g.boundingSphere))for(const a of g.forms){
     if(d>=limits[a.level])continue
     const pool=pools[a.k]
     let count=0
     for(let q=0;q<a.bounds.length;q++)if(frustum.intersectsSphere(a.bounds[q])){
      if(a.indices[count]!==q)pool.changed=true
      a.indices[count++]=q
     }
     if(a.count!==count)pool.changed=true
     a.count=count
     if(count){pool.lists.push(a);pool.count+=count}
    }
   }else if(g.visible)for(const o of g.children)o.visible=d<limits[o.userData.level]
   else if(turn-last>28||plots.size>160){drop(g);plots.delete(k)}
  }
  if(compact)for(const pool of pools)pack(pool)
  shade?.update(plots,target,pending.length>0,air.projection)
  return {groveCells:plots.size,waitingGroves:max(0,pending.length-cap)}
 }
 return {season,update,dispose(){
  for(const g of plots.values())drop(g)
  for(const pool of pools)if(pool.mesh){pool.mesh.removeFromParent();pool.mesh.dispose();pool.last=[];pool.lists.length=0}
  shade?.dispose();plots.clear();shapes.forEach(g=>g.dispose());unit.dispose();bark.dispose();release()
 }}
}
