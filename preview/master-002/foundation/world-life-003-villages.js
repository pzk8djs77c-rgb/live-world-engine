import * as T from './vendor/three.module.min.js';

// Sites correspond exactly to MASTER-003B reserved clearings.
export const sites=[
 {region:1,name:'Северный лес',key:'forest-village',x:38,z:-62,wall:0xd9c4a0,roof:0x42645e},
 {region:2,name:'Речная долина',key:'river-village',x:-26,z:54,wall:0xf0d6aa,roof:0x9b5138},
 {region:3,name:'Каменный край',key:'stone-village',x:81,z:-10,wall:0xaeb5ae,roof:0x576b83}
];
export const lots=[[-2.15,-2.15],[2.15,-2.15],[-2.15,2.15],[2.15,2.15]];
export function visualPlan(data){
 const people=Array.isArray(data?.people)?data.people:[];
 const households=Array.isArray(data?.households)?data.households:[];
 const population=people.length;
 return {houses:Math.min(4,Math.ceil(households.length/3)),population,visible:people.slice().sort((a,b)=>a.id.localeCompare(b.id)).slice(0,16)};
}
export function residentPosition(id,dayFraction){
 const n=Number(String(id).replace(/^R/,''))||0,phase=((n*0.61803398875+dayFraction*(1.3+(n%3)*.14))%1+1)%1;
 // Cross-shaped village paths, never through cottage footprints.
 const u=phase*4,segment=Math.floor(u),t=u-segment;
 const ends=[[0,-3.45],[3.45,0],[0,3.45],[-3.45,0]];
 const a=ends[segment],b=ends[(segment+1)%4];
 return t<.5?[a[0]*(1-2*t),a[1]*(1-2*t)]:[b[0]*(2*t-1),b[1]*(2*t-1)];
}
function roofGeometry(){
 const s=new T.Shape();s.moveTo(-1.28,0);s.lineTo(1.28,0);s.lineTo(0,.95);s.closePath();
 const g=new T.ExtrudeGeometry(s,{depth:2.55,bevelEnabled:false});g.translate(0,0,-1.275);return g;
}
export function createVillages(scene,ground){
 const box=new T.BoxGeometry(1,1,1),roof=roofGeometry(),head=new T.IcosahedronGeometry(.11,1),body=new T.CylinderGeometry(.11,.15,.38,6);
 const obj=new T.Object3D(),color=new T.Color(),groups=[];
 function mesh(group,geo,material,count){const m=new T.InstancedMesh(geo,material,count);m.count=0;m.frustumCulled=false;group.add(m);return m}
 function put(m,n,x,y,z,sx=1,sy=1,sz=1){obj.position.set(x,y,z);obj.rotation.set(0,0,0);obj.scale.set(sx,sy,sz);obj.updateMatrix();m.setMatrixAt(n,obj.matrix)}
 function finish(m,count){m.count=count;m.instanceMatrix.needsUpdate=true}
 const material=(c,extra={})=>new T.MeshLambertMaterial({color:c,...extra});
 const dark=material(0x584333),windowMat=material(0xffc674,{emissive:0xd38132,emissiveIntensity:.3}),snowMat=material(0xe8f1f5),skin=material(0xd9ac84),cloth=material(0xffffff);
 for(const site of sites){
  const g=new T.Group();scene.add(g);g.visible=false;
  const wall=mesh(g,box,material(site.wall),4),roofs=mesh(g,roof,material(site.roof),4),snow=mesh(g,roof,snowMat,4),doors=mesh(g,box,dark,4),windows=mesh(g,box,windowMat,8),chimney=mesh(g,box,dark,4);
  const heads=mesh(g,head,skin,16),bodies=mesh(g,body,cloth,16);
  groups.push({site,g,wall,roofs,snow,doors,windows,chimney,heads,bodies,lastHouses:-1});
 }
 return function updateVillages(regions,season,camera,dayFraction){
  let houses=0,residents=0;
  for(const a of groups){
   const {site,g,wall,roofs,snow,doors,windows,chimney,heads,bodies}=a;
   const data=regions?.find(r=>r.region===site.region);
   if(a.data!==data||!a.plan){a.data=data;a.plan=visualPlan(data)}
   const plan=a.plan;
   const distance=Math.hypot(camera.position.x-site.x,camera.position.z-site.z);
   houses+=plan.houses;g.visible=plan.houses>0&&distance<95;
   if(!g.visible)continue;
   if(plan.houses!==a.lastHouses){
    for(let i=0;i<plan.houses;i++){
     const [dx,dz]=lots[i],x=site.x+dx,z=site.z+dz,y=ground(x,z);
     put(wall,i,x,y+.77,z,2.25,1.58,2.15);
     put(roofs,i,x,y+1.53,z);
     put(snow,i,x,y+1.58,z,1.012,1.035,1.012);
     put(doors,i,x,y+.38,z+1.09,.43,.76,.045);
     for(let k=0;k<2;k++)put(windows,i*2+k,x+(k?1:-1)*.65,y+.96,z+1.095,.35,.37,.045);
     put(chimney,i,x+.73,y+2.03,z-.5,.28,.7,.32);
    }
    for(const m of [wall,roofs,snow,doors,chimney])finish(m,plan.houses);finish(windows,plan.houses*2);
    a.lastHouses=plan.houses;
   }
   snow.visible=(season?.snow??0)>.2;
   let count=0;
   if(distance<40)for(const p of plan.visible){
    const [dx,dz]=residentPosition(p.id,dayFraction),x=site.x+dx,z=site.z+dz,y=ground(x,z),scale=p.age<18?.72:1;
    put(bodies,count,x,y+.23*scale,z,scale,scale,scale);
    put(heads,count,x,y+.48*scale,z,scale,scale,scale);
    const n=Number(String(p.id).replace(/^R/,''))||0;
    bodies.setColorAt(count,color.setHSL((n*.137)%1,.40,.42));count++;
   }
   finish(heads,count);finish(bodies,count);if(bodies.instanceColor)bodies.instanceColor.needsUpdate=true;
   residents+=count;
  }
  return {houses,residents};
 };
}
