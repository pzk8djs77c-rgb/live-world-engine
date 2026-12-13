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
 const houses=Math.min(4,Math.ceil(households.length/3));
 const homeMap=new Map(households.map((h,i)=>[h.id,Math.min(3,Math.floor(i/3))]));
 return {houses,population:people.length,visible:people.slice().sort((a,b)=>a.id.localeCompare(b.id)).slice(0,16).map(p=>({...p,homeLot:Math.max(0,Math.min(houses-1,homeMap.get(p.household)??0))}))};
}
const clamp=v=>Math.max(0,Math.min(1,v));
const stations={
 'фермер':[0,-5.2],'рыбак':[0,5.2],'лесоруб':[-5.2,0],
 'плотник':[5.2,0],'каменщик':[5.2,0],'ремесленник':[5.2,0],'торговец':[0,4.65],'ребёнок':[0,-4.65]
};
function walk(points,u){
 const distances=[];let total=0;for(let i=1;i<points.length;i++){total+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);distances.push(total)}
 let d=clamp(u)*total;
 for(let i=0;i<distances.length;i++)if(d<=distances[i]||i===distances.length-1){
  const a=points[i],b=points[i+1],start=i?distances[i-1]:0,t=clamp((d-start)/Math.max(.0001,distances[i]-start));
  return {x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,yaw:Math.atan2(b[0]-a[0],b[1]-a[1])};
 }
 return {x:points[0][0],z:points[0][1],yaw:0};
}
export function residentRoutine(p,dayFraction){
 const n=Number(String(p.id).replace(/^R/,''))||0,phase=clamp(dayFraction+((n%7)-3)*.005);
 const [hx,hz]=lots[p.homeLot]??lots[0],door=[hx,hz<0?-.65:3.75],junction=[0,door[1]],center=[0,0];
 const child=p.age<18,job=child?'ребёнок':p.job,station=stations[job]??stations['ремесленник'];
 const offset=((n%5)-2)*.12,work=[station[0]+(station[0]===0?offset:0),station[1]+(station[1]===0?offset:0)];
 const via=[door,junction,center,work],home=[center,junction,door];
 const at=(a,activity,inside=false,yaw=0)=>({x:a[0],z:a[1],activity,inside,yaw});
 const moving=(points,u)=>({...walk(points,u),activity:'walk',inside:false});
 if(phase<.08)return at(door,'home',true);
 if(phase<.19)return moving(via,(phase-.08)/.11);
 if(phase<.45)return at(work,child?'play':'work',false,Math.atan2(station[0],station[1]));
 if(phase<.54)return moving([work,center],(phase-.45)/.09);
 if(phase<.61)return at(center,'social',false,n*2.399963);
 if(phase<.72)return moving(home,(phase-.61)/.11);
 return at(door,'home',true);
}
// WORLD ART-001A: timber cottages, within existing house footprints.
export function forestHouse(i){
 const eave=[1.58,1.78,1.48,1.66][i%4],rise=[1.12,.88,1.04,.96][i%4];
 const pieces=[];
 const add=(x,y,z,sx,sy,sz,tint)=>pieces.push({x,y,z,sx,sy,sz,tint});
 const timber=[0x694831,0x76513a,0x634936,0x805b40][i%4],stone=0x9b9987;
 add(0,.11,0,2.22,.22,2.13,stone);
 for(let k=0;k<6;k++){
  const y=.32+k*(eave-.40)/6;
  for(const z of [-1.079,1.079])add(0,y,z,2.21,.035,.035,timber);
  for(const x of [-1.129,1.129])add(x,y,0,.035,.035,2.12,timber);
 }
 for(const x of [-1.09,1.09])for(const z of [-1.04,1.04])add(x,eave*.5,z,.075,eave,.075,timber);
 for(const side of [-1,1]){
  const x=side*.65;
  for(const dx of [-.24,.24])add(x+dx,.96,1.10,.10,.41,.035,0x597c67);
  add(x,.74,1.10,.46,.075,.04,timber);
 }
 add(0,.81,1.10,.53,.07,.045,timber);
 add(0,.10,1.12,.64,.12,.08,stone);
 add(.73,eave+rise*.57, -.5,.34,.10,.36,stone);
 return {eave,rise,pieces};
}
function roofGeometry(){
 const s=new T.Shape();s.moveTo(-1.28,0);s.lineTo(1.28,0);s.lineTo(0,.95);s.closePath();
 const g=new T.ExtrudeGeometry(s,{depth:2.55,bevelEnabled:false});g.translate(0,0,-1.275);return g;
}
export function createVillages(scene,ground){
 const box=new T.BoxGeometry(1,1,1),roof=roofGeometry(),head=new T.IcosahedronGeometry(.11,1),body=new T.CylinderGeometry(.11,.15,.38,6);
 const obj=new T.Object3D(),color=new T.Color(),groups=[];
 function mesh(group,geo,material,count){const m=new T.InstancedMesh(geo,material,count);m.count=0;m.frustumCulled=false;group.add(m);return m}
 function put(m,n,x,y,z,sx=1,sy=1,sz=1,yaw=0,roll=0){obj.position.set(x,y,z);obj.rotation.set(0,yaw,roll);obj.scale.set(sx,sy,sz);obj.updateMatrix();m.setMatrixAt(n,obj.matrix)}
 function finish(m,count){m.count=count;m.instanceMatrix.needsUpdate=true}
 const material=(c,extra={})=>new T.MeshLambertMaterial({color:c,...extra});
 const dark=material(0x584333),windowMat=material(0xffc674,{emissive:0xd38132,emissiveIntensity:.3}),snowMat=material(0xe8f1f5),skin=material(0xd9ac84),cloth=material(0xffffff);
 for(const site of sites){
  const g=new T.Group();scene.add(g);g.visible=false;
  const wall=mesh(g,box,material(site.wall),4),roofs=mesh(g,roof,material(site.roof),4),snow=mesh(g,roof,snowMat,4),doors=mesh(g,box,dark,4),windows=mesh(g,box,windowMat,8),chimney=mesh(g,box,dark,4);
  const heads=mesh(g,head,skin,16),bodies=mesh(g,body,cloth,16),limbs=mesh(g,box,cloth,64),tools=mesh(g,box,material(0x775331),16),props=mesh(g,box,cloth,12);
  const trim=site.region===1?mesh(g,box,cloth,192):null;
  if(site.region===1){wall.material.color.setHex(0xb78d63);roofs.material.color.setHex(0x455b48)}
  // Small work stations, within the prepared clearing. Reuse one colored mesh.
  const pieces=[
   [.88,-5.0,.95,.18,1.05,0x806344],[-.88,-5.0,.95,.18,1.05,0x806344],
   [.88,-5.0,.80,.23,.90,0xa6a64c],[-.88,-5.0,.80,.23,.90,0x91a345],
   [-5.0,.82,1.1,.24,.31,0x805939],[-5.0,1.16,1.1,.24,.31,0x94613a],
   [-5.0,.99,.88,.22,.30,0xa67b4c],[.85,5.1,.75,.49,.63,0x856445],
   [.85,5.1,.58,.12,.48,0xb5b7a0],[5.05,.9,1.04,.55,.60,0x916d48],
   [5.05,.9,.80,.15,.65,0xa78a66],[5.05,-.91,.73,.45,.65,0x858d87]
  ];
  pieces.forEach(([dx,dz,sx,sy,sz,tint],i)=>{
    const x=site.x+dx,z=site.z+dz,y=ground(x,z);
    const lift=[2,3,6,8,10].includes(i)?(i===10?.55:i===8?.49:i===6?.24:.18):0;
    put(props,i,x,y+sy/2+lift,z,sx,sy,sz);props.setColorAt(i,color.set(tint));
  });finish(props,pieces.length);props.instanceColor.needsUpdate=true;
  groups.push({site,g,wall,roofs,snow,doors,windows,chimney,heads,bodies,limbs,tools,props,trim,lastHouses:-1});
 }
 return function updateVillages(regions,season,camera,dayFraction){
  let houses=0,residents=0,working=0,walking=0,playing=0,social=0,indoors=0;
  for(const a of groups){
   const {site,g,wall,roofs,snow,doors,windows,chimney,heads,bodies,limbs,tools,props,trim}=a;
   const data=regions?.find(r=>r.region===site.region);
   if(a.data!==data||!a.plan){a.data=data;a.plan=visualPlan(data)}
   const plan=a.plan;
   const distance=Math.hypot(camera.position.x-site.x,camera.position.z-site.z);
   houses+=plan.houses;g.visible=plan.houses>0&&distance<95;
   if(!g.visible)continue;
   if(plan.houses!==a.lastHouses){
    let trimCount=0;
    for(let i=0;i<plan.houses;i++){
     const [dx,dz]=lots[i],x=site.x+dx,z=site.z+dz,y=ground(x,z);
     const art=trim?forestHouse(i):null,eave=art?.eave??1.58,rise=art?.rise??.95;
     put(wall,i,x,y+eave*.5-.02,z,2.25,eave,2.15);
     put(roofs,i,x,y+eave-.05,z,1,rise/.95,1);
     put(snow,i,x,y+eave,z,1.012,rise/.95*1.035,1.012);
     if(art)for(const p of art.pieces){
      put(trim,trimCount,x+p.x,y+p.y,z+p.z,p.sx,p.sy,p.sz);
      trim.setColorAt(trimCount++,color.set(p.tint));
     }
     put(doors,i,x,y+.38,z+1.09,.43,.76,.045);
     for(let k=0;k<2;k++)put(windows,i*2+k,x+(k?1:-1)*.65,y+.96,z+1.095,.35,.37,.045);
     put(chimney,i,x+.73,y+(art?eave+rise*.57-.34:2.03),z-.5,.28,.7,.32);
    }
    for(const m of [wall,roofs,snow,doors,chimney])finish(m,plan.houses);finish(windows,plan.houses*2);
    if(trim){finish(trim,trimCount);if(trim.instanceColor)trim.instanceColor.needsUpdate=true}
    a.lastHouses=plan.houses;
   }
   snow.visible=(season?.snow??0)>.2;
   if(trim)trim.visible=distance<52;
   let count=0,toolCount=0;props.visible=distance<52;
   if(distance<40)for(const p of plan.visible){
    const pose=residentRoutine(p,dayFraction);
    if(pose.inside){indoors++;continue}
    const {x:dx,z:dz,yaw,activity}=pose,x=site.x+dx,z=site.z+dz,y=ground(x,z)+(season?.snow??0)*.10,scale=p.age<18?.72:1;
    const n=Number(String(p.id).replace(/^R/,''))||0,wave=Math.sin(dayFraction*720+n*.8);
    const bob=(activity==='walk'||activity==='play')?Math.abs(wave)*.025:0;
    put(bodies,count,x,y+(.23+bob)*scale,z,scale,scale,scale,yaw);
    put(heads,count,x,y+(.48+bob)*scale,z,scale,scale,scale,yaw);
    const tint=color.setHSL((n*.137)%1,.40,.42);bodies.setColorAt(count,tint);
    for(let k=0;k<4;k++){
     const side=k%2?1:-1,arm=k<2,dx=side*(arm?.15:.072)*scale,offset=arm&&activity==='work'?.085*wave*scale:0;
     const xx=x+dx*Math.cos(yaw)+offset*Math.sin(yaw),zz=z-dx*Math.sin(yaw)+offset*Math.cos(yaw);
     put(limbs,count*4+k,xx,y+(arm?.29:.10)*scale,zz,.065*scale,(arm?.19:.18)*scale,.075*scale,yaw,arm?side*(activity==='work'?.5+.65*wave:.16):side*(activity==='walk'?.24*wave:.03));
     limbs.setColorAt(count*4+k,tint);
    }
    if(activity==='work'){
     working++;
     if(p.job!=='торговец'){
      put(tools,toolCount++,x+.20*scale*Math.cos(yaw),y+(.31+.07*wave)*scale,z-.20*scale*Math.sin(yaw),.035,.31*scale,.035,yaw,.4+.5*wave);
     }
    }else if(activity==='walk')walking++;else if(activity==='play')playing++;else if(activity==='social')social++;
    count++;
   }
   finish(heads,count);finish(bodies,count);finish(limbs,count*4);finish(tools,toolCount);
   if(bodies.instanceColor)bodies.instanceColor.needsUpdate=true;if(limbs.instanceColor)limbs.instanceColor.needsUpdate=true;
   residents+=count;
  }
  return {houses,residents,working,walking,playing,social,indoors};
 };
}
