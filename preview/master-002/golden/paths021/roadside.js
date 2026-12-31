// Fixed candidates on the caravan routes, baked by neighbourhood on demand.
import {T,Mason,rng,tau} from '../castle021/stone.js'
import {laneClearance,sidings} from './lanes.js'
const {cos,sin,hypot,atan2,PI}=Math
const bark=0x5c362a,board=0xad6741,stone=0x746777,slate=0x48475f,iron=0x383142,brass=0xc58a44,lit=0xffc36b,leaf=0x46673f
function lamp(m,h=2.2){
 m.post(0,-.27,0,.138,h+.27,bark,0,.084,6)
 m.post(0,-.19,0,.273,.56,stone,0,.225,7)
 m.post(0,h-.19,0,.218,.14,brass,0,.205,7)
 m.post(0,h-.05,0,.154,.394,lit,1,.195,6)
 m.post(0,h+.338,0,.296,.26,slate,0,.044,6)
 for(let i=0;i<4;i++)m.post(.116*cos(i*PI/2),h-.05,.116*sin(i*PI/2),.019,.389,iron,0,.019,4)
}
function sign(m){
 m.post(0,-.19,0,.109,2.38,bark,0,.071,7)
 m.post(0,2.18,0,.182,.34,slate,0,.016,5)
 for(const dir of [-1,1]){
  const y=1.48+dir*.19
  m.box(.12*dir,y,.081,1.19,.296,.103,board)
  m.block([.70*dir,y+.148,.081],[.206,.206,.098],board,0,[0,0,.785])
  m.box(.22*dir,y+.125,.14,.57,.047,.021,0xffd88b)
  for(const s of [-1,1])m.bar([.42*dir,y+.15+s*.091,.157],[.55*dir,y+.15,.157],.026,0xffd88b)
 }
}
function shelter(m){
 // Doorway along local +Z, aligned to the actual station spur.
 for(const x of [-1.46,1.46])for(const z of [-1.07,1.06])m.post(x,-.34,z,.132,2.82,bark,0,.094,6)
 for(const s of [-1,1]){
  m.block([s*.89,2.74,0],[2.015,.16,2.93],0x984436,0,[0,0,-s*.408])
  m.box(s*1.52,2.18,0,.15,.23,2.97,bark)
  for(let i=0;i<5;i++)m.box(s*.48,1.16+i*.202,-1.07,1.49,.165,.088,board)
 }
 m.box(0,3.124,0,.2,.148,2.986,0x743c31)
 for(let j=0;j<7;j++)m.box(0,-.045,1.31+.237*j,2.88,.113,.226,j%2?board:0x9b5430)
 m.box(-.08,.46,-.59,2.48,.134,.435,board)
 for(const x of [-.99,.99])m.box(x,-.1,-.59,.18,.58,.35,bark)
 for(const z of [.23,.93]){
  m.box(-1.04,.015,z,.612,.682,.59,board)
  for(const y of [.12,.56])m.box(-1.04,y,z,.635,.066,.616,bark)
 }
 m.frame(1.48,1.57,0,()=>lamp(m,1.66))
}
function watch(m){
 // Raised, roofed guard shelter and the red-and-blue trail pennant.
 m.box(0,-.84,0,2.52,1.04,2.61,stone)
 for(let i=0;i<9;i++)m.box(0,.19,-1.16+i*.292,2.41,.106,.279,i%2?board:0xbd7741)
 for(const x of [-1,1])for(const z of [-1,1])m.post(x,.15,z,.121,2.76,bark,0,.112,6)
 for(let i=0;i<4;i++)m.box(0,.42+.198*i,-1.04,2.08,.177,.118,board)
 for(const s of [-1,1]){
  m.box(1.02*s,1.07,0,.16,.13,2.27,bark)
  for(const z of [-.61,-.3,0,.3,.61])m.post(s*1.03,.22,z,.047,.89,board,0,.047,5)
  m.block([s*.79,3.01,0],[1.84,.184,3.07],0x384f72,0,[0,0,-s*.55])
 }
 m.post(0,3.39,0,.072,2.43,bark,0,.052,6)
 m.post(0,5.72,0,.119,.27,brass,0,.01,6)
 for(let j=0;j<7;j++){
  const h=.912-j*.077
  m.box(-.09-j*.158,5.51-h,.098*sin(j*.92),.171,h,.055,j===3?0xffc867:0xa12842)
 }
 m.frame(-1.18,1.31,0,()=>lamp(m,1.53))
}
function runestone(m){
 m.post(0,-.49,0,.743,.86,stone,0,.666,8)
 m.post(0,.35,0,.562,2.9,slate,0,.334,6)
 for(const h of [.48,1,2.72,3.27])m.post(0,h,0,.62-.054*h,.124,brass,0,.62-.054*h,6)
 for(const s of [-1,1])m.bone([0,3.39,0],[0,3.39+.72*s,0],.318,.002,0x68bad6,1,5)
 for(let i=0;i<4;i++)m.frame(0,0,i*PI*.5,()=>{
  m.bar([-.154,1.87,.431],[.033,2.24,.434],.035,0x75bfb5,1)
  m.bar([-.154,1.87,.431],[.033,1.55,.434],.035,0x75bfb5,1)
 })
}
function veteran(m,ash=false){
 const wood=ash?0x322c34:0x47313b
 m.bone([0,-.43,0],[.27,1.49,.18],.29,.21,wood,0,6)
 m.bone([.27,1.49,.18],[-.16,2.84,.02],.22,.11,wood,0,6)
 for(let i=0;i<6;i++){
  const a=i*2.39,x=cos(a),z=sin(a),h=1.5+i*.225
  m.bone([.1,.24,0],[x*.87,-.24,z*.87],.132,.014,wood,0,5)
  m.bone([.315-.078*i,h,.107],[x*.841,h+.44,z*.875],.122,.079,wood,0,5)
  m.bone([x*.841,h+.44,z*.875],[x*.72,h+1.31,z*1.08],.079,.012,wood,0,5)
  if(!ash){
   m.oval([x*.805,h+1.1,z*1.04],[.974,.733,.784],i%2?0x364737:0x333e47,0,[.1,a,.18],5)
   m.oval([x*.68,.108,z*.54],[.46,.36,.33],0x36462e,0,[],6)
   for(let j=0;j<3;j++)m.oval([x*.72+j*.094,.415+.095*sin(i*3+j),z*.49],[.089,.091,.084],j%2?0x81182e:0xaf2644,0,[],5)
  }
 }
}
function memorial(m){
 m.box(0,-.27,0,.764,.62,.78,stone)
 m.box(0,.268,0,.527,1.682,.552,slate)
 m.box(0,1.95,0,.742,.143,.752,stone)
 m.post(0,2.09,0,.145,.482,0x81d0af,1,.203,7)
 m.post(0,2.53,0,.335,.436,slate,0,.01,6)
}

function materialFor(uniforms){
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 material.customProgramCacheKey=()=>'roadside021c'
 material.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms)
  s.vertexShader='attribute float kind;varying float lamp,up;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n up=normal.y;lamp=kind;')
  s.fragmentShader='uniform float moon;uniform vec4 climate;varying float lamp,up;\n'+s.fragmentShader
   .replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.828,.94),climate.w*smoothstep(.45,.88,up)*(1.-lamp));')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(1.,.51,.146)*lamp*(.31+1.6*moon);')
 }
 return material
}
export function roadside(group,uniforms,lanes,placement,height){
 const material=materialFor(uniforms),batches=[],waystations=[],signposts=[],lights=[],records=[]
 function queue(x,z,r,name,fn){batches.push({x,z,r,name,fn})}
 function register(x,z,r,name){
  if(records.some(q=>hypot(q.x-x,q.z-z)<q.r+r+.28))return false
  if((name!=='waystation'&&laneClearance(x,z)<r+.29)||!placement.canPlace(x,z,r,{minRoadClearance:.24}))return false
  placement.register('021c-'+name+records.length,x,z,r,name)
  records.push({x,z,r,name})
  return true
 }
 const local=(x,z,r,key,fn,rotation=0)=>{
  if(laneClearance(x,z)<r+.1)return
  if(records.some(q=>hypot(q.x-x,q.z-z)<q.r+r+.21))return
  records.push({x,z,r,name:key})
  queue(x,z,107,key,m=>m.frame(0,0,rotation,()=>fn(m,rng((x*331+z*717)|0))))
 }
 local(-400.82,120.42,1.89,'watch',watch,-.18)
 for(const [x,z] of [[437,664],[433,668],[443,669],[439,673]])local(x,z,.77,'waystone',runestone)
 // Circular fan set under the switchback threshold. It turns the west
 // highway into the exact cross-section of the existing raised stone ramp.
 // Rows are grounded separately so the outer lip cannot hover over the hill.
 if(!lanes.some(({route})=>route.points[0][0]===-435)){
  const Y=height(-435,130)
  queue(-435,130,124,'ramp paving',m=>{
   for(let j=0;j<4;j++){
    const n=6+j*7,R=.284+j*.54,w=tau*R/n
    for(let i=0;i<n;i++){
     const a=tau*(i+.48*(j%2))/n,x=R*sin(a),z=R*cos(a)
     const h=height(x-435,130+z)-Y
     const top=Math.max(h+.047,.096-Math.max(0,R-1.6)*.059)
     m.box(x,h-.16,z,w*1.065,.16+top,.536,[0x9c806e,0xab8b78,0xb09075,0xa98971][(i+j)%4],0,a)
    }
   }
   m.post(0,-.17,0,.151,.266,brass,0,.145,7)
  })
 }
 for(const [x,z] of [[462,-371],[474,-375],[456,-362],[442,-368]])local(x,z,.87,'cinder',m=>veteran(m,true))
 for(const [x,z] of [[443,58],[440,65],[448,61],[446,68],[451,70],[455,70]])local(x,z,1.47,'rose',m=>veteran(m))
 for(const [x,z] of [[403,-261],[403,-265],[414,-261],[414,-265],[418.1,-263],[421.9,-263]])local(x,z,.57,'memorial',memorial)
 for(const {route,path} of lanes){
  if(!route.waystation)continue
  const {id,x,z}=route.waystation,[X,Z]=sidings.find(q=>q.id==='turn_'+id).points[0]
  const angle=atan2(X-x,Z-z)
  if(register(x,z,2.04,'waystation')){
   const y=height(x,z)
   queue(x,z,105,id,m=>m.frame(0,0,angle,()=>shelter(m)))
   waystations.push({x,y,z,id})
   lights.push({x:x+1.48*cos(angle)+1.57*sin(angle),z:z+1.57*cos(angle)-1.48*sin(angle)})
  }
  // One clustered verge batch per short section; it follows each side
  // independently at ground height and stops before intersecting side roads.
  for(let j=0;j<path.length-1;j+=55){
   const {x:x0,z:z0}=path[j]
   queue(x0,z0,72,'verge',m=>{
    const seed=rng((x0*2167+z0*217)|0),g=new T.IcosahedronGeometry(1,0)
    const y0=height(x0,z0)
    for(let i=j;i<Math.min(path.length-1,j+55);i++){
     const p=path[i],side=seed()>.5?1:-1,d=side*(p.hw+.29+seed()*.25)
     const x=p.x+p.nx*d,z=p.z+p.nz*d
     if(laneClearance(x,z)<.18)continue
     const y=height(x,z)-y0
     if(seed()<.55){
      const size=.07+seed()*.17
      m.add(g,i%2?0x948778:0x766871,0,[x-x0,y+.024,z-z0],[size,size*.58,size*.83],[.13,seed()*PI,.16])
     }else{
      for(let k=0;k<4;k++){
       const a=k*2.39
       m.bone([x-x0,y-.06,z-z0],[x-x0+.118*cos(a),y+.15+.23*seed(),z-z0+.118*sin(a)],.038,.002,i%2?0x91a54a:leaf,0,3)
      }
     }
    }
    g.dispose()
   })
  }
  let posted=false
  for(let i=10;i<path.length-5;i+=posted?27:1){
   const p=path[i],side=i%2?1:-1
   const r=posted?.34:.81,d=side*(p.hw+r+.71),x=p.x+d*p.nx,z=p.z+d*p.nz
   if(!register(x,z,r,posted?'lamp':'sign'))continue
   if(!posted){
    queue(x,z,86,'sign',m=>m.frame(0,0,atan2(p.nx,p.nz),()=>sign(m)))
    signposts.push({x,z,routeId:route.id});posted=true
   }else{
    queue(x,z,86,'lamp',m=>lamp(m));lights.push({x,z})
   }
  }
 }
 function update(target,span){
  for(const q of batches){
   const d=hypot(q.x-target.x,q.z-target.z)-span
   if(d<q.r&&!q.mesh){
    const m=new Mason();q.fn(m)
    const geo=m.geometry(),a=geo.attributes.tint
    for(let i=0;i<a.array.length;i++)a.array[i]**=2.16
    geo.setAttribute('color',a);geo.deleteAttribute('tint')
    const o=q.mesh=new T.Mesh(geo,material)
    o.name='021c '+q.name;o.position.set(q.x,height(q.x,q.z),q.z)
    o.receiveShadow=true;o.castShadow=true;group.add(o)
   }
   if(q.mesh){
    q.mesh.visible=d<q.r
    if(d>q.r+95){q.mesh.removeFromParent();q.mesh.geometry.dispose();q.mesh=null}
   }
  }
 }
 function dispose(){
  for(const q of batches)q.mesh?.geometry.dispose()
  material.dispose()
 }
 return {update,dispose,lights,waystations,signposts,records}
}
