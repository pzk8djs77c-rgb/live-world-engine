// Courtyard, cave apron and existing bridge decks keep their original meshes.
// This layer only dresses and continues the centre lines in the 019 ring.
import {T,rng} from '../castle021/stone.js'
import {CARAVAN_ROUTES_019 as roads,spurs020,BIOMES_019} from '../world019/biomes.js'
import {expansionHeight019} from '../world019/math.js'
import {sidings,approaches} from './lanes.js'
import {roadside} from './roadside.js'

const {sin,cos,hypot,min,max}=Math
function atlas(){
 const n=128,r=rng(21912),data=new Uint8Array(n*n*4)
 for(const [ch,k] of [[0,8],[1,24],[2,64],[3,128]]){
  const g=Float32Array.from({length:k*k},()=>r()*255)
  const at=(x,y)=>g[x%k+k*(y%k)]
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   const x=i*k/n,y=j*k/n,a=x|0,b=y|0,u=x-a,v=y-b
   data[4*(i+n*j)+ch]=((1-u)*at(a,b)+u*at(a+1,b))*(1-v)+v*((1-u)*at(a,b+1)+u*at(a+1,b+1))
  }
 }
 const tex=new T.DataTexture(data,n,n)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 return tex
}

function roadMaterial(uniforms){
 const mat=new T.MeshLambertMaterial({polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
 mat.customProgramCacheKey=()=>'021c carriageway'
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms)
  s.vertexShader='attribute vec3 surface;varying vec3 lane;varying vec2 along;varying vec3 xyz;\n'+s.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\n lane=surface;along=uv;xyz=position;')
  s.fragmentShader=`varying vec3 lane;varying vec2 along;varying vec3 xyz;
    uniform sampler2D gravel;uniform vec4 climate;uniform float wet,moon;
   `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    // along = lateral offset in half widths, distance in metres.
    vec4 n=texture2D(gravel,xyz.xz*.19);
    vec4 q=texture2D(gravel,xyz.xz*.52);
    float detail=1.-smoothstep(15.,51.,length(cameraPosition-xyz));
    float a=abs(along.x+.086*(n.r-.5)+.058*(n.g-.5));
    float rim=a+.16*(n.g-.5)+.136*(n.b-.5);
    if(rim>.98)discard;
    float verge=smoothstep(.64,1.,rim);
    float trace=abs(a-.45-.025*(n.g-.5));
    float furrow=(1.-smoothstep(.02,.104,trace))*(.48+.52*n.r)*lane.x;
    float scuff=smoothstep(.4,.8,n.g*.58+n.a*.42);
    vec3 earth=mix(vec3(.29,.146,.069),vec3(.632,.425,.228),.19+.44*n.r+.36*n.g);
    earth*=.83+.14*n.b+.19*n.a+.105*detail*(q.a-.5);
    earth*=1.-.33*furrow-.17*verge;
    vec3 flint=mix(vec3(.28,.211,.157),vec3(.61,.532,.414),q.a);
    earth=mix(earth,flint,smoothstep(.79,.94,n.b*.78+q.g*.22)*detail*.88);
    vec2 grid=along*vec2(4.,2.8)+.153*(q.gb-.5);
    grid.x+=mod(floor(grid.y),2.)*.5;
    vec2 cell=abs(fract(grid)-.5);
    float seam=smoothstep(.383,.482,max(cell.x,cell.y)+.11*cell.x*cell.y);
    vec3 paver=mix(vec3(.266,.202,.176),vec3(.492,.414,.322),n.r);
    paver*=(.86+.25*n.g+.14*n.a)*(1.-(.37*seam-.182*cell.y)*detail);
    earth=mix(earth,paver,lane.y);
    vec3 moss=mix(vec3(.068,.119,.047),vec3(.258,.314,.087),n.g);
    moss*=mix(vec3(1.),vec3(1.47,.72,.44),climate.z);
    earth=mix(earth,moss,verge*(.34+.63*scuff)+lane.x*(1.-smoothstep(.0,.25,a))*scuff*.34);
    float pool=smoothstep(.66,.77,n.r*.63+n.g*.28+n.b*.09)*(1.-verge)*wet;
    earth=mix(earth*(1.-.26*wet),vec3(.25,.33,.365)+.184*n.g,pool);
    // Stagger the prints along the path, with occasional gaps in wet dirt or snow.
    float stride=along.y*1.48;
    vec2 foot=vec2((along.x+.15*sin(floor(stride)*3.14159+1.57)-.18*n.r)*11.,(fract(stride)-.49)*5.8);
    float stepMark=(1.-smoothstep(.59,1.05,length(foot)))*smoothstep(.28,.63,n.g)*detail;
    float snow=climate.w*clamp(.65+n.g*.32+verge*.25-furrow*.64,0.,1.);
    diffuseColor.rgb=mix(earth,vec3(.724,.812,.942)*(.81+.3*n.g),snow)*(1.-stepMark*(.11+.19*wet+.25*snow));
   `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    totalEmissiveRadiance+=vec3(.39,.166,.031)*moon*lane.z;
   `)
 }
 return mat
}

export function network({castle021,lair021}){
 const result=[...roads]
 for(const r of spurs020){
  const [x,z]=r.points[0]
  if(castle021&&x===-435)continue
  if(lair021&&x===485)continue
  const continuation=approaches.find(a=>a.points[0][0]===r.points.at(-1)[0]&&a.points[0][1]===r.points.at(-1)[1])
  if(!continuation)result.push(r)
  else {
   const points=continuation.id==='crypt_walk'?[r.points[0],[410,-263],[416.2,-262.46],[419.38,-262.65],[420,-264]]:r.points
   result.push({...continuation,points:[...points,...continuation.points.slice(1)]})
  }
 }
 return [...result,...BIOMES_019.magic_forest.innerTrails,...approaches.filter(r=>r.id.startsWith('ruin_')),...sidings]
}

export function samples({points,width}){
 const path=[],corner=[]
 for(let i=0;i<points.length;i++){
  const [x,z]=points[i]
  if(i===0||i===points.length-1){corner.push([x,z]);continue}
  const [a,b]=points[i-1],[c,d]=points[i+1],m=hypot(a-x,b-z),n=hypot(c-x,d-z)
  const R=min(m*.48,n*.48,1.08*width)
  for(let j=0;j<=6;j++){
   const t=j/6,u=R*(1-t)*(1-t)/m,v=R*t*t/n
   corner.push([x+(a-x)*u+(c-x)*v,z+(b-z)*u+(d-z)*v])
  }
 }
 let s=0
 for(let j=1;j<corner.length;j++){
  const [x,z]=corner[j-1],[a,b]=corner[j],d=hypot(a-x,b-z),n=Math.ceil(d/.82)
  for(let k=j===1?0:1;k<=n;k++)path.push({x:x+(a-x)*k/n,z:z+(b-z)*k/n,s:s+d*k/n})
  s+=d
 }
 for(let i=0;i<path.length;i++){
  const p=path[i],a=path[max(0,i-1)],b=path[min(path.length-1,i+1)]
  const u=b.x-a.x,v=b.z-a.z,l=hypot(u,v)
  p.nx=-v/l;p.nz=u/l;p.left=s-p.s
  p.hw=.5*width*(1+.063*sin(.77*p.s+p.x*.03)+.098*cos(.21*p.s+.15*p.z))
 }
 return path
}

// Tuck a curved, narrowing end underneath the first basalt slabs.
// Only the visual strip moves. Preserve the caravan stop and collision data.
function approach(route,enabled){
 if(!enabled||route.id!=='ne_dragon_pass')return route
 return {...route,apron:true,points:[...route.points.slice(0,-1),[485,-375],[485.48,-378.5]]}
}
function stoneMask(route,p){
 if(route.apron)return .84*max(0,1-p.left/10)
 const [x]=route.points[0]
 if(route.id==='crypt_walk'||route.id==='spire_walk'||x===435||x===433)return .94
 if(route.id?.startsWith('turn_'))return .45*max(0,1-p.left/4)
 return route.target&&['mage_spire','old_graveyard','vampire_manor','castle_highlands'].includes(route.target)?max(0,1-p.left/17):0
}

function pavement(route,path,height,lights){
 const vertices=[],lane=[],uv=[],faces=[]
 const wheel=route.width>=2.55?1:route.width>=2?.46:0
 for(const p of path){
  const base=vertices.length/3,masonry=stoneMask(route,p)
  for(let j=-3;j<=3;j++){
   const off=p.hw*(j/3)*1.12,x=p.x+p.nx*off,z=p.z+p.nz*off
   const apron=route.id==='west_castle_road'?max(0,1-p.left/4):0
   const y=height(x,z)+.046-.019*Math.abs(j/3)+.052*apron
   let glow=0
   for(const lamp of lights){
    const dx=x-lamp.x,dz=z-lamp.z
    if(Math.abs(dx)<6&&Math.abs(dz)<6)glow=max(glow,Math.exp(-.205*(dx*dx+dz*dz)))
   }
   vertices.push(x,y,z);uv.push(j/3*1.12,p.s);lane.push(wheel,masonry,glow)
   if(base>0&&j>-3){
    const v=base+3+j
    faces.push(v-8,v-7,v,v-8,v,v-1)
   }
  }
 }
 const g=new T.BufferGeometry()
 for(const [key,a,n] of [['position',vertices,3],['uv',uv,2],['surface',lane,3]])g.setAttribute(key,new T.Float32BufferAttribute(a,n))
 g.setIndex(faces);g.computeVertexNormals();g.computeBoundingSphere()
 return g
}

export function createRoads(scene,U,placement,legacyHeightFn){
 const group=new T.Group()
 group.name='world019-infrastructure';scene.add(group)
 const height=(x,z)=>expansionHeight019(x,z,legacyHeightFn)
 const uniforms={gravel:{value:atlas()},wet:{value:0},moon:{value:0},clock:{value:0},
  climate:U.pathSeason??{value:new T.Vector4(0,1,0,0)}}
 const material=roadMaterial(uniforms)
 const curve=U.lair021&&new URLSearchParams(globalThis.location?.search).get('apron021c')!=='0'
 const lanes=network(U).map(original=>{
  const route=approach(original,curve),path=samples(route)
  if(route.apron)for(const p of path)p.hw*=1-.36*max(0,1-p.left/6)
  return {route,path}
 })
 const props=roadside(group,uniforms,lanes,placement,height)
 const sectors=[]
 let count=0,last
 for(const {route,path} of lanes){
  count+=path.length-1
  for(let j=0;j<path.length-1;j+=96){
   const section=path.slice(j,j+97),centre=section[section.length>>1]
   sectors.push({route,section,centre,radius:(section.at(-1).s-section[0].s)*.5+3})
  }
 }
 function update(eye,season,time=0,night=0,focus,rain=false){
  if(season?.weights)uniforms.climate.value.fromArray(season.weights)
  const dt=last==null||time<last?Infinity:time-last
  last=time;uniforms.clock.value=time;uniforms.moon.value=night
  uniforms.wet.value+=(Number(rain)-uniforms.wet.value)*(1-Math.exp(-dt/(rain?1.1:9)))
  const target=focus||eye.position,span=hypot(target.x-eye.position.x,target.z-eye.position.z)
  const range=74+span
  let pending=0,active=0,nearest,closest=Infinity
  for(const row of sectors){
   const {centre,radius,mesh}=row
   const d=hypot(centre.x-target.x,centre.z-target.z)-radius
   if(mesh){
    mesh.visible=d<range
    if(mesh.visible)active++
    if(d>range+95){mesh.removeFromParent();mesh.geometry.dispose();row.mesh=null}
   }else if(d<range+23){
    pending++
    if(d<closest){nearest=row;closest=d}
   }
  }
  if(nearest){
   const {route,section}=nearest
   const geo=pavement(route,section,height,props.lights)
   const m=nearest.mesh=new T.Mesh(geo,material)
   m.name='world019-caravan-roads';m.receiveShadow=true;m.userData.route=route.id||'spur'
   group.add(m);pending--;active++
  }
  props.update(target,span)
  return {roadSegments:count,waystations:props.waystations.length,signposts:props.signposts.length,
   pendingRoadSectors:pending,roadSectors:active}
 }
 function dispose(){
  for(const row of sectors)row.mesh?.geometry.dispose()
  props.dispose();uniforms.gravel.value.dispose();material.dispose()
  scene.remove(group)
 }
 return {group,update,dispose,waystations:props.waystations,signposts:props.signposts,records:props.records}
}
