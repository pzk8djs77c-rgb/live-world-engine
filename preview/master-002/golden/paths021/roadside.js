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
  if((name!=='waystation'&&laneClearance(x,z)<r+.29)||!placement.canPlace(x,z,r,{minRoadClearance:.24}))return false
  placement.register('021c-'+name+records.length,x,z,r,name)
  records.push({x,z,r,name})
  return true
 }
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
