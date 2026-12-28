import {T,Mason,rng,tau} from '../castle021/stone.js'
import {CARAVAN_ROUTES_019 as roads,spurs020,BIOMES_019} from '../world019/biomes.js'
import {segmentDist} from '../world019/math.js'
const {cos,sin,hypot}=Math
const corridors=[...roads,...spurs020].flatMap(r=>r.points.slice(1).map(([x,z],i)=>[...r.points[i],x,z,r.width/2]))
export function onOuterTrail(x,z){
 if(x>-284&&x<258&&z>-159&&z<460)return false
 return corridors.some(([a,b,c,d,w])=>segmentDist(x,z,a,b,c,d)<w+1.24)
}
const clearings=[...Object.values(BIOMES_019).filter(b=>!b.protectedReference).map(b=>[...b.center,b.id==='castle_highlands'?44:b.id==='dragon_peaks'?32:b.id==='magic_forest'?100:b.siteRadius+4]),...roads.map(r=>[r.waystation.x,r.waystation.z,6])]
function model(i){
 const g=new Mason(),r=rng(618+i),rock=new T.IcosahedronGeometry(1,0)
 const lump=(p,s,c)=>g.add(rock,c,0,p,s,[r()*.5,r()*3,.14])
 if(i<2){
  g.post(0,-.7,0,.19,4.6,0x684131,0,.06,6)
  if(!i)for(let j=0;j<4;j++)g.grid(10,1,(u,v)=>{
   const a=tau*u,d=(1-v)*(1.56-.26*j)*(1+.115*cos(5*a))
   return [sin(a)*d,.92+j*.89+v*(2.61-j*.21)+.214*(1-v)*cos(5*a),cos(a)*d]
  },[0x1d483c,0x276252,0x337454,0x649051][j],0,true)
  else for(let j=0;j<7;j++){
   const x=cos(2.4*j)*1.33,z=sin(2.4*j)*1.33
   if(j<3)g.bar([0,1.34+.16*j,0],[x,3+.21*j,z],.081,0x604437,0)
   lump([x,3.11+.239*j,z],[1.32,1.43,1.52],[0x587a31,0x69933c,0x85a542][j%3])
  }
  for(let j=0;j<3;j++)lump([cos(j*2.1)*.52,.11,sin(j*2.1)*.52],[.75,.4,.78],0x384f30)
 }else if(i===2){
  for(let j=0;j<5;j++)lump([cos(2*j)*.83,.24,sin(2*j)*.71],[.72+r(),.48+r()*1.64,.74+r()],[0x645968,0x807578,0x697251][j%3])
 }else{
  for(let j=0;j<9;j++){
   const x=cos(j*2.4)*r()*1.55,z=sin(j*2.4)*r()*1.55
   g.bone([x,-.21,z],[x+.123,.15+r()*.54,z-.11],.148,.003,j%2?0x88aa40:0x567b39,0,3)
   if(j%4===0)lump([x,.37,z],[.122,.13,.117],i===3?0xffc549:0xe8cafa)
  }
 }
 const geo=g.geometry(),c=geo.attributes.tint
 for(let j=0;j<c.array.length;j++)c.array[j]**=2.1
 geo.setAttribute('color',c);geo.deleteAttribute('tint');geo.deleteAttribute('kind');return geo
}
export function woodland(){
 const shapes=[0,1,2,3,4].map(model),mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const season={value:new T.Vector4(0,1,0,0)}
 mat.onBeforeCompile=s=>{
  s.uniforms.climate=season
  s.fragmentShader='uniform vec4 climate;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   if(diffuseColor.g>diffuseColor.r){
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(diffuseColor.g*1.67,diffuseColor.g*.5,.024),climate.z);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.71,.81,.94),climate.w*.87);
   }`)
 }
 function populate(mesh,xs,zs,heights){
  const r=rng((xs[0]*27391+zs[0]*701)|0),lists=Array.from({length:20},()=>[])
  const obj=new T.Object3D()
  for(let j=1;j<zs.length-1;j+=2)for(let i=1;i<xs.length-1;i+=2){
   const x=xs[i],z=zs[j]
   if(!(x>258&&z<132||x< -284&&z>32&&z<230||z< -159&&x>123))continue
   if(clearings.some(([a,b,d])=>hypot(a-x,b-z)<d))continue
   const near=Math.min(...corridors.map(([a,b,c,d,w])=>segmentDist(x,z,a,b,c,d)-w))
   if(near<1.58||near>16&&r()<.41)continue
   const patch=.44+.24*sin(.153*x+.05*z)+.27*cos(.138*z-.073*x)
   const mountain=z< -310||x< -375
   let id=r()<patch*.62?(r()< (mountain?.88:.38)?0:1):r()<(mountain?.22:.07)?2:3+(r()>.5?1:0)
   if(near<3.12)id=3
   if(id>=3&&near>7&&r()>.22)continue
   const h=heights[j*xs.length+i],size=.57+r()*.79
   obj.position.set(x+(r()-.5)*1.13,h,z+(r()-.5)*1.13)
   obj.rotation.y=r()*tau;obj.scale.setScalar(id===2?size*(mountain?1.32:.68):size)
   obj.updateMatrix();lists[id+5*(Number(i>xs.length/2)+2*Number(j>zs.length/2))].push(obj.matrix.clone())
  }
  lists.forEach((list,i)=>{
   if(!list.length)return
   const o=new T.InstancedMesh(shapes[i%5],mat,list.length)
   list.forEach((v,j)=>o.setMatrixAt(j,v))
   o.userData.meadow=i%5>=3;o.computeBoundingSphere();mesh.add(o)
  })
 }
 return {populate,season,dispose(){shapes.forEach(g=>g.dispose());mat.dispose()}}
}
export function mottled(mat,season,road=false){
 mat.customProgramCacheKey=()=>road?'trail021':'glen021'
 mat.onBeforeCompile=s=>{
  s.uniforms.climate=season
  s.vertexShader='varying vec3 pathP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npathP=position;')
  s.fragmentShader=`varying vec3 pathP;uniform vec4 climate;
  float hashG(vec2 p){return fract(sin(dot(mod(p,83.),vec2(33.54,57.16)))*13792.6);}
  float grainG(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hashG(i),hashG(i+vec2(1,0)),u.x),mix(hashG(i+vec2(0,1)),hashG(i+1.),u.x),u.y);}
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 q=pathP.xz;
   float mask=max(smoothstep(258.,274.,q.x)*(1.-smoothstep(80.,160.,q.y)),max((1.-smoothstep(-300.,-284.,q.x))*(1.-smoothstep(60.,109.,abs(q.y-130.))),smoothstep(122.,208.,q.x)*(1.-smoothstep(-181.,-159.,q.y))));
   float stroke=grainG(q*.19)*.46+grainG(q*.79)*.34+grainG(q*5.2)*.2;
   vec3 tint=${road?'diffuseColor.rgb*(.43+stroke*1.06)':'mix(vec3(.032,.086,.049),vec3(.278,.438,.092),smoothstep(.19,.89,stroke))'};
   ${road?'':'tint=mix(tint,vec3(.243,.215,.266)*(.49+stroke),smoothstep(8.,20.,pathP.y+stroke*6.));tint*=mix(vec3(1.),vec3(1.48,.79,.55),climate.z);'}
   tint=mix(tint,vec3(.72,.83,.94)*(.71+.52*stroke),climate.w*${road?'.51':'.92'});
   diffuseColor.rgb=mix(diffuseColor.rgb,tint,mask);
  `)
 }
}
