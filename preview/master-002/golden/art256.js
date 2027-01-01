import {witchGround,raised} from './witchHouse270.js';
import * as T from '../foundation/vendor/three.module.min.js';
import {charms,embers} from './charms.js';
import {get} from './art255.js';
import {sin,cos,hypot,clamp,gap,rng,PI} from './land252.js';
import {floor} from './terrain255.js';
import {project,lots,village} from './layout252.js';
import {stationLayout,styles} from './stations252.js';
import {way} from './land252.js';
const palette={Wood:0x754133,Wood_Side:0xc48e51,Wood_Light:0x9b5632,Stone:0xa8826e,Stone_Light:0xd9b991,Stone_Dark:0x826866,Windows:0xffb757,Plaster:0xffdfa0,RoofTiles:0x407b89,DarkMetal:0x403348,Soup:0x5afdd4,Green:0x73954c,DarkGreen:0x41865a,Rock:0x7d8171};
export async function build(scene,U,trees){
 const data=await Promise.all('House_1 Cauldron Bench_1 Barrel Fence Rock_Moss_1 BushBerries_1 Plant_1 Flowers PineTree_4 TreeStump WoodLog Crate Window_2'.split(' ').map(get));
 const rnd=rng(1821),shadows=[],col=new T.Color(),v=new T.Vector3(),coords=[],ids=[],rgb=[],meta=[];
 function point(x,y,z,c,m=1,role=0){
  col.set(c).multiplyScalar(m);rgb.push(col.r,col.g,col.b);meta.push(role);coords.push(x,y,z);return meta.length-1
 }
 function put(n,x,z,s,sy=s,sz=s,rot=0,lift=0,paint=null,style=null){
  const root=data[n].scene;root.updateMatrixWorld(true);
  const a=sin(rot),b=cos(rot),h=floor(x,z)+lift;
  root.traverse(o=>{
   if(!o.isMesh)return;
   const g=o.geometry,mat=o.material.name,c=paint??style?.[mat]??(mat==="Stone"&&n===1?0x503954:palette[mat]??o.material.color),off=meta.length;
   const map=n===0?[]:null;
   for(let j=0;j<g.attributes.position.count;j++){
    v.fromBufferAttribute(g.attributes.position,j).applyMatrix4(o.matrixWorld);
    const X=v.x*s,Y=v.y*sy,Z=v.z*sz;
    let rise=0,role=0,k=.99;
    if(n===0){
     rise=clamp((Y-2)/2.8)*(.28*(1-cos(Z*1.22))+.12*cos(3*X));
     role=mat==='Windows'?2:mat==='RoofTiles'?1:0;
     if(v.y<.934)continue;
     map[j]=meta.length;
     rise+=raised;
     
     if(role===1)k=.84+.19*sin(17*Z+7*Y);
    }else if(mat==='Green'||mat==='DarkGreen')role=3;
    else if(mat==='Windows'||mat==='Soup'||mat==='Orange')role=2;
    if(scene.userData.atmosphere021c?.seasonsEnabled&&(n===4||n===5))role=5;
    point(x+X*b+Z*a,h+Y+rise,z+Z*b-X*a,role===1&&x>10&&z>25?(style?.RoofTiles??0xac624a):c,k*(.72+.28*clamp(Y*2+.23)),role)
   }
   if(!map){for(const i of g.index.array)ids.push(i+off);return}
   for(let j=0;j<g.index.count;j+=3){
    const tri=[0,1,2].map(k=>map[g.index.array[j+k]]);
    if(tri.includes(undefined))continue;
    ids.push(...tri)
   }
  })
 }
 function limb(x,y,z,r,h,dx,dz,b,c,n=7){
  const k=meta.length;
  for(let i=0;i<2*n;i++){
   const a=i*2*PI/n,q=i>=n?1:0,w=q?b:r;
   point(x+sin(a)*w+q*dx,y+h*q,z+cos(a)*w+q*dz,c,.76+.24*q);
   if(q){const j=i-n,l=(j+1)%n;ids.push(k+j,k+l,k+i,k+i,k+l,k+l+n)}
  }
 }
 charms(point,ids,limb,raised);witchGround(scene,U,floor(0,0));embers(scene,U,raised);
 put(0,0,0,2.38,1.76,1.72,0,-.045);
 for(const s of [-1,1]){
  put(13,.88*s,1.67,2.52,2.88,2.96,0,2.39+raised);
  put(8,.88*s,2.07,.59,.63,.54,.21,2.045+raised,0xff7965)
 }
 shadows.push([0,0,4.5],[-1,.1,3],[.4,1.15,2.32]);
 put(1,.52,3.8,3.25);shadows.push([.52,3.8,.89]);
 put(2,2.56,.54,1.48,1.48,1.48,1.55);
 put(3,1.94,1.82,1.6);put(3,-1.97,1.56,1.75);
 for(const side of [-1,1])for(let i=0;i<3;i++){
  const x=side*(3.92+.19*sin(i)),z=-1.42+1.66*i;
  put(4,x,z,1.82,1.43,1.82,PI*.5+.09*sin(i));shadows.push([x,z,.88])
 }
 for(let i=0;i<18;i++){
  const a=i*2.39,x=(4.4+rnd()*2.9)*cos(a),z=1+(4+rnd()*3.24)*sin(a);
  if(gap(x,z)<1.02||hypot(x-7.85,z-1.72)<2.78)continue;
  const r=.39+rnd()*.71;put(5,x,z,r,r,r,a,-.1);shadows.push([x,z,1.12*r])
 }
 for(const [x,z] of [[-2.55,1.43],[2.46,2.11],[-3.4,4],[3.3,1.72],[-2.1,-1.7]]){
  put(6,x,z,.88,.86,.88,rnd()*5,-.05);shadows.push([x,z,1])
 }
 for(let i=0;i<8;i++){
  const x=-3.29+i%2*.47,z=2.46+Math.floor(i/2)*.49;
  put(7,x,z,.49,.79,.53,i*2,.01);put(8,x,z,.53,.73,.57,i,.01,i%2?0xf98991:0xffde81);shadows.push([x,z,.46])
 }
 for(const [x,z] of [[-3.74,-2.31],[3.6,-2.35],[-5,4.4]])put(9,x,z,1.46,1.47,1.46,x);
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,U);
  s.vertexShader='uniform vec3 focus;attribute float role;varying float typeOf;varying vec3 worldP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n typeOf=role>4.5?5.:role>3.5?0.:role;worldP=position;if(role>3.5&&role<4.5){vec3 ray=cameraPosition-focus;float t=clamp(dot(position.xz-focus.xz,ray.xz)/max(.01,dot(ray.xz,ray.xz)),0.,1.);vec3 at=focus+ray*t;transformed.y-=4.*(1.-smoothstep(.48,1.35,length(at.xz-position.xz)))*smoothstep(0.,.26,t)*(1.-smoothstep(position.y,position.y+1.,at.y));}');
  s.fragmentShader='varying float typeOf;varying vec3 worldP;uniform vec4 season;uniform float night;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   if(typeOf>.9&&typeOf<1.1){
    float row=worldP.y*4.4;
    float cell=fract(worldP.z*2.35+floor(row)*.5);
    float seam=smoothstep(.02,.15,fract(row-.48*(cell-.5)*(cell-.5)));
    outgoingLight*=.65+.37*seam+.1*fract(row);
    outgoingLight+=vec3(.02,.046,.048)*(.3+.7*seam)*(1.-night*.88);
    outgoingLight=mix(outgoingLight,vec3(.69,.85,.96)*(.9+.12*seam)*(1.-night*.74),.86*season.w);
   }
   if(typeOf>1.9&&typeOf<2.1)outgoingLight=diffuseColor.rgb*(1.16+1.1*night);
   if(typeOf>4.5){
    float facing=(vec4(normal,0.)*viewMatrix).y;
    float cap=smoothstep(.36,.79,facing+.07*sin(worldP.x*23.+worldP.z*8.));
    outgoingLight=mix(outgoingLight,vec3(.71,.81,.91)*(1.-night*.74),season.w*cap*.96);
   }
   if(typeOf>2.9&&typeOf<3.1)outgoingLight=mix(outgoingLight*vec3(1.+season.z,.94-.4*season.z,1.),vec3(.71,.85,.92)*(1.-night*.68),season.w*.82);
   #include <opaque_fragment>
  `)
 };
 function finish(){
 const g=new T.BufferGeometry();
 for(const [a,b,n] of [['position',coords,3],['color',rgb,3],['role',meta,1]])g.setAttribute(a,new T.Float32BufferAttribute(b,n));
 g.setIndex(ids);g.computeVertexNormals();
 g.computeBoundingBox();const mesh=new T.Mesh(g,mat);mesh.userData.bounds=g.boundingBox;mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);
 coords.length=rgb.length=ids.length=meta.length=0
 }
 finish();
 for(const [x,z,h] of trees){
  if(hypot(x-6,z-8)>50)continue;
  const start=meta.length;
  limb(x,floor(x,z)-.39,z,h*.042,h*.45,0,0,h*.009,0x684236,5);
  for(let i=5;i<10;i++)meta[start+i]=4;
 }
 finish();
 // Separate each home and the three work sectors for frustum culling.
 for(const {x,z} of lots)shadows.push([x,z,2.85]);
 const bounds=data.map(g=>{g.scene.updateMatrixWorld(true);return new T.Box3().setFromObject(g.scene)});
 const size=new T.Vector3(),center=new T.Vector3();
 function fitted(q){
  const b=bounds[q.n];b.getSize(size);b.getCenter(center);
  // Uniform horizontal fitting preserves the specified footprint after rotation.
  const scale=Math.min(q.w/Math.max(.001,size.x),q.d/Math.max(.001,size.z));
  const vertical=q.h/Math.max(.001,size.y),a=sin(q.rot),c=cos(q.rot);
  const x=q.x-scale*(center.x*c+center.z*a),z=q.z-scale*(center.z*c-center.x*a);
  put(q.n,x,z,scale,vertical,scale,q.rot,-b.min.y*vertical+.012+floor(q.x,q.z)-floor(x,z),q.tint);
  shadows.push([q.x,q.z,Math.max(q.w,q.d)*.68]);
 }
 const fixtures=stationLayout(way);
 for(const group of [['wood','haul','herb'],['craft','repair'],['field','market','bake','sew','water']]){
  for(const q of fixtures)if(group.includes(q.k))fitted(q);
  if(meta.length)finish();
 }
 return shadows
}
