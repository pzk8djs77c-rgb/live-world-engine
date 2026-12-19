import * as T from '../foundation/vendor/three.module.min.js';
import {rng,clamp,smooth,gap} from './land252.js';
import {nearby,track,centres} from './parchment256.js';
import {floor} from './terrain255.js';
import {world} from './world255.js';
import {lots} from './layout252.js';
import {coreLayout,regionalLayout} from './regional-layout255.js';
import {liveHomes} from '../foundation/buildings.js';
import {farmLots} from '../foundation/live-layout.js';
const {sin,cos,hypot,min,max,abs}=Math;
const reserve=[...coreLayout(liveHomes.length).blockers,...regionalLayout(2).blockers,...regionalLayout(3).blockers,
 ...lots.map(l=>[l.x-2,l.z-1.95,l.x+2,l.z+1.95]),...farmLots.map(([u,v,w,d])=>{const [x,z]=world(u,v);return [x-w*.54,z-d*.82,x+w*.54,z+d*.82]}),
 [106,48,116,54],[55,-27,65,-21],[-49,178,-45,183]];
const size=14;
function climate(x,z,y){
 if(x>136&&z<40)return [0xbbae64,0xd18d59,0xffcb71,0x985e4b]; // rain shadow
 if(x>48&&z<76)return [0x618873,0x486570,0xb790cc,0x394857];
 if(y>10)return [0x849e82,0x75937a,0xecc2b9,0x4d736a];
 if(x< -124&&z>283)return [0xb5ca5d,0xcac271,0xff957a,0x709445];
 if(x>128&&z>263)return [0x75b480,0x76bd55,0xd9a4f6,0x558959];
 if(x< -146&&z>12)return [0xa7bd64,0x84b257,0xffad6b,0x629454];
 if(z< -48)return [0x65976a,0x6dad87,0x8ddde2,0x3e7758];
 return [0x99c256,0x8ab857,0xffdc97,0x579654]
}
export function meadow(scene,U,material,approved){
 const cells=new Map(),unit=new T.PlaneGeometry(),col=new T.Color(),pt=new T.Vector3(),eyeRay=new T.Vector3();
 const bark=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 bark.onBeforeCompile=s=>{
  Object.assign(s.uniforms,U);
  s.vertexShader='uniform vec3 focus;uniform vec4 season;attribute vec4 axisData; varying float snow;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 ray=cameraPosition-focus;
   vec2 d=axisData.xy-focus.xz;
   float t=clamp(dot(d,ray.xz)/max(.01,dot(ray.xz,ray.xz)),0.,1.);
   vec3 at=focus+ray*t;
   float h=axisData.w;
   float cut=(1.-smoothstep(1.75,4.4,length(at.xz-axisData.xy)))*smoothstep(0.,.26,t)*(1.-smoothstep(axisData.z+h*.68,axisData.z+h+1.5,at.y));
   transformed.y-=h*cut;
   snow=season.w*max(0.,normal.y);
  `);
  s.fragmentShader='varying float snow;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.69,.81,.9),snow);')
 };
 function cell(i,j){
  const rand=rng((Math.imul(i+511,19349663)^Math.imul(j+801,73856093))>>>0);
  const a=i*size,b=j*size,base=[],kind=[],ink=[],box=new T.Box3();
  const pos=[],rgb=[],axis=[],idx=[];
  function brush(x,y,z,w,h,k,c,m=.12){
   base.push(x,y,z);kind.push(w,h,k,m);col.set(c);ink.push(col.r,col.g,col.b);
   box.expandByPoint(pt.set(x,y,z))
  }
  function taper(x,y,z,r,h,dx,dz,r2,c,anchor,n=6){
   let start=pos.length/3;
   col.set(c);
   for(let q=0;q<2;q++)for(let k=0;k<n;k++){
    const t=k*6.2831853/n,R=q?r2:r,v=(.71+q*.26)*(.92+.17*sin(3*t+y));
    pos.push(x+R*cos(t)+q*dx,y+h*q,z+R*sin(t)+q*dz);rgb.push(col.r*v,col.g*v,col.b*v);axis.push(...anchor);
    if(q){let p=start+k,l=start+(k+1)%n;idx.push(p,p+n,l,l,p+n,l+n)}
   }
  }
  function rock(x,y,z,r,high){
   const u=rand()*6.28,ref=[x,z,y,0],h=r*(.52+rand()*.45),ink=high?0x837989:rand()<.4?0x938271:0x797970;
   taper(x,y-h*.52,z,r*.68,h*.94,r*.17,0,r*.88,ink,ref,7);
   taper(x+r*.17,y+h*.42,z,r*.88,h*.48,-r*.22,r*.07,r*.53,ink,ref,7);
   taper(x-r*.05,y+h*.9,z+r*.07,r*.53,h*.11,0,0,0,high?0xaaa3a2:0x86a433,ref,7)
  }
  const inTile=(x,z)=>x>=a&&x<a+size&&z>=b&&z<b+size;
  // A tile spans at most a handful of source forest cells after local expansion.
  const seen=new Set();
  for(let u=0;u<=2;u++)for(let v=0;v<=2;v++)for(const tree of nearby(a+u*7,b+v*7)){
   const {x,z,y,h}=tree;
   if(!inTile(x,z)||seen.has(tree)||scene.userData.graveyardClearing?.(x,z))continue;seen.add(tree);
   const ref=[x,z,y,h],tone=rand()>.84?0xb99572:0x73402b;
   taper(x,y-.34,z,h*.044,h*.71,.055,.04,h*.014,tone,ref);
   for(let k=0;k<3;k++){
    const t=x+2.0944*k,r=h*.14;
    taper(x+cos(t)*r,y-.125,z+sin(t)*r,h*.026,.41,-cos(t)*r,-sin(t)*r,.08,tone,ref,4);
    if(k<2)taper(x,y+h*.23,z,.088,h*.27,cos(t)*r,sin(t)*r,.045,tone,ref,4);
   }
  }
  for(let k=0;k<675;k++){
   let x=a+size*rand(),z=b+size*rand(),y=floor(x,z),d=track(x,z);
   if(scene.userData.graveyardPath?.(x,z)||(scene.userData.graveyardClearing?.(x,z)&&d>.15))continue;
   if(y<.075||hypot(x,z-2)<8.7||d>.74||x> -11&&x<32&&z> -10&&z<26&&gap(x,z)<.97)continue;
   if(reserve.some(([u,v,s,t])=>x>u&&x<s&&z>v&&z<t))continue;
   const field=sin(x*1.15+z*.44)+sin(z*.85-x*.33)+sin(z*1.64+x*.2);
   const hill=y>10,bank=y<.55,dry=x>136&&z<40,village=centres.some(([u,v])=>hypot(x-u,z-v)<10);
   let odds=clamp(.65+.2*field-d*.77+(bank?.26:0)-(hill?.33:dry?.19:0));
   if(rand()>odds)continue;
   let h=(.24+.54*rand())*(bank?1.42:village?.77:1)*(.92+.11*field);
   const yard=scene.userData.graveyardClearing?.(x,z);
   if(yard)h*=.55;
   const palette=yard?[0x537264,0x768052,0xb0a3de,0x395548]:climate(x,z,y),type=yard?.5:rand(),cn=rand()<.5?0:1;
   if(type<(hill?.049:.022)&&d<.22&&!village){
    const r=(.115+rand()**2*.47)*(hill?2.45:bank?1.36:1);
    rock(x,y,z,r,hill||dry);continue
   }
   if(type<.127&&field>.52&&d<.23&&!village&&y>.31){
    const r=.55+rand()*.98;
    brush(x,y-.16,z,r*1.47,r*.95,2,palette[3],.03);
    brush(x-.29,y-.14,z+.22,r*.95,r*.7,3,palette[1],.036);
   }else{
    const flower=field>.72&&rand()<.41;
    brush(x,y-.04,z,h*(bank?.89:1.55),h,flower?6:type<.28?7:5,flower?palette[2]:palette[cn]);
    if(flower)brush(x+.084,y-.045,z,h*.94,h*.76,5,palette[0]);
   }
  }
  const parts=[];
  function add(g,m){const obj=new T.Mesh(g,m);parts.push(obj);scene.add(obj);return obj}
  if(pos.length){
   const g=new T.BufferGeometry();
   for(const [name,data,n] of [['position',pos,3],['color',rgb,3],['axisData',axis,4]])g.setAttribute(name,new T.Float32BufferAttribute(data,n));
   g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();add(g,bark).receiveShadow=true
  }
  if(base.length){
   const g=new T.InstancedBufferGeometry().copy(unit);
   for(const [name,data,n] of [['base',base,3],['kind',kind,4],['ink',ink,3]])g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(data),n));
   g.instanceCount=base.length/3;g.boundingSphere=box.expandByScalar(2).getBoundingSphere(new T.Sphere());add(g,material)
  }
  return {parts,i,j,x:a+7,z:b+7,grass:base.length/3,trunks:seen.size,last:0}
 }
 let n=0;
 return (eye,focus,r,initial=false)=>{
  n++;
  const wait=[],u=Math.floor(focus.x/size),v=Math.floor(focus.z/size);
  let blades=0,trunks=0;
  for(let i=u-3;i<=u+3;i++)for(let j=v-3;j<=v+3;j++){
   const d=hypot(i*size+7-focus.x,j*size+7-focus.z);
   if(d>min(44,r*.45+26))continue;
   const key=i+100*j,q=cells.get(key);
   if(!q)wait.push({key,i,j,d});else q.last=n;
  }
  const cap=initial?wait.length:3;
  for(const {key,i,j} of wait.sort((a,b)=>a.d-b.d).slice(0,cap)){
   const q=cell(i,j);q.last=n;cells.set(key,q)
  }
  for(const q of cells.values()){
   const active=q.last===n;
   if(active){blades+=q.grass;trunks+=q.trunks}
   const d=hypot(q.x-focus.x,q.z-focus.z);
   for(const part of q.parts){
    part.visible=active;
    const g=part.geometry;
    if(g.isInstancedBufferGeometry)g.instanceCount=Math.floor(q.grass*(1-.78*smooth((d-13)/20)))
   }
  }
  if(cells.size>56)for(const [key,q] of [...cells.entries()].sort((a,b)=>a[1].last-b[1].last)){
   if(cells.size<=44||q.last===n)break;
   for(const p of q.parts){scene.remove(p);p.geometry.dispose()}cells.delete(key)
  }
  return {chunks:cells.size,blades,trunks,pending:max(0,wait.length-cap)}
 }
}
