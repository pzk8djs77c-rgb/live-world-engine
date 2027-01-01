import {cadence} from './continuity/cadence.js'
import {keyOf} from './continuity/encounters.js'
import {outfit} from './attire270.js';
import {familiar} from './familiar.js';
import {vampireState} from './cemetery255.js';
import {regionalReader} from './regional-life255.js';
import {world as projectWorld} from './world255.js';
import {sites} from '../foundation/world-art-001a-villages.js';
import * as T from '../foundation/vendor/three.module.min.js';
import {visualPlan} from '../foundation/world-art-001a-villages.js';
import {planVillage,DAY} from './village255.js';
import {habitat} from '../foundation/grove242/fauna243.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
import {clone} from './lib/SkeletonUtils.js';
import {get} from './art255.js';
import {floor} from './terrain255.js';
import {sin,cos,hypot,atan2,clamp,smooth} from './land252.js';
import {project} from './layout252.js';
import {selectResidents,chopPose,axeContact} from './actions254.js';

// Read the northern planner as a consumer. Keep all reservations and social pairs
// in the plan even though the visual budget shows just four of its residents.
function adapter(magic){
 let plan,day,weather,history=new Map(),indices=[],sample,previous;
 const animals=habitat(),noDraw=()=>false;
 return (s,season,night)=>{
  if(day!==s.day||weather!==s.weather){
   const data=s.regional.find(q=>q.region===1),roster=visualPlan(data).visible;
   const interruption=plan&&day===s.day&&roster.length===plan.cast.length?
    {...plan.sample(s.dayFraction,season),time:s.dayFraction*DAY}:null;
   if(day+1===s.day){
    const ids=new Set(roster.map(p=>p.id));
    history=new Map([...plan.bonds].filter(([key])=>key.split('/').every(id=>ids.has(id))))
   }else if(day!==s.day)history=new Map();
   plan=planVillage(roster,data,s,history,interruption);day=s.day;weather=s.weather;previous=null;
   indices=selectResidents(plan.cast,6)
  }
  if(previous===s.dayFraction&&sample&&sample.season===season.index)return sample;
  previous=s.dayFraction;
  const frame=plan.sample(previous,season),t=previous*DAY,actors=[];
  const trade=frame.poses.find(q=>q.stage==='trade');
  const f=t>=17&&t<20?15:t>=20?(t-20)%17:t%17;
  const a=trade?0:f<3?f/3:f<9?1:f<12?(12-f)/3:0,walk=!trade&&(f<3||f>=9&&f<12);
  const reach=trade?smooth(Math.min(trade.u,1-trade.u)*5):0;
  actors.push({id:'witch',name:'Ведьма',stage:trade?'trade':walk?'walk':a>.95?'gather':'mix',activity:walk?'walk':'work',
   x:16+.61-3.04*a-.58*reach,z:-87+2.94+.28*a+.18*reach,yaw:trade?-.92:walk&&f>=9?1.69:a>.05?-1.42:-.16,item:'wand'});
  if(magic)actors[0]=magic.flight(actors[0],t);
  for(const i of indices){
   const p=plan.cast[i].p,q=frame.poses[i];
   actors.push({id:p.id,name:p.name,job:p.job,stage:q.stage,activity:q.activity,x:q.x+38,z:q.z-62,yaw:q.yaw,tool:q.tool,progress:q.u,item:q.item,inside:q.inside,caption:q.caption,peer:q.peer,slot:q.slot,needs:q.needs,homeLot:p.homeLot})
  }
  const wildlife=animals(null,day*DAY+t,season,{night:night>.5,storm:weather==='Буря'},noDraw,[]),deer=wildlife[1],beast=wildlife[0];
  // Small visual projection of deer 0's existing home range, with a clear verge.
  actors.push({id:'deer-0',name:'Олень',stage:deer.mode,activity:'fauna',
   x:23.85+2.08*Math.tanh((deer.x-deer.hx)*.21),z:-85.28+1.68*Math.tanh((deer.z-deer.hz)*.22),yaw:deer.yaw});
  const steps=actors.find(a=>a.activity==='walk'&&!a.inside),job=actors.find(a=>a.activity==='work'&&!a.inside);
  return sample={version:1,wildlife,day,fraction:previous,weather,actors,northResidents:plan.cast.map(({p},i)=>({id:p.id,name:p.name,homeLot:p.homeLot,inside:frame.poses[i].inside,region:1,stage:frame.poses[i].stage,activity:frame.poses[i].activity,peer:frame.poses[i].peer,needs:frame.poses[i].needs})),season:season.index,
   beast:{id:'werewolf',name:'Оборотень',x:beast.x,z:beast.z,projected:projectWorld(beast.x,beast.z),yaw:beast.yaw,stage:beast.mode,activity:'fauna',inside:night<=.5},
   events:frame.active.map(e=>({where:e.where,members:e.members,phase:e.phase})),steps:steps&&[steps.x,steps.z],job:job&&[job.x,job.z]}
 }
}
function clipFor(a,speed){
 if(a.activity==='fauna')return ({feed:'Eating',roam:'Walk',flee:'Gallop',hunt:'Gallop',sleep:'Idle_2'})[a.stage]||'Idle';
 if(a.activity==='walk')return speed>2.05?'Running_A':'Walking_A';
 if(['gather','pick','place','garden','plant','reap','sort','unload'].includes(a.stage))return 'PickUp';
 if(['drink','mix','eat','chop','draw'].includes(a.stage))return 'Use_Item';
 if(['sit','rest','warming'].includes(a.stage))return 'Sit_Floor_Idle';
 if(['plane','repair','chisel','bake','sew','offer','take','speak','listen','wave'].includes(a.stage))return 'Interact';
 if(a.activity==='work'||a.activity==='social')return 'Interact';
 return 'Idle'
}
// Track the support vertices of each skinned sole, including the actual blend
// between clips. Sampling the feet costs far less than scanning the full avatar.
function sole(root,surface=floor){
 const contacts=[],v=new T.Vector3();
 root.updateMatrixWorld(true);
 root.traverse(m=>{
  if(!m.isSkinnedMesh||!/Leg|Deer|Horse|Wolf|Fox/.test(m.name))return;
  const cells=new Map(),g=m.geometry.attributes.position;
  for(let i=0;i<g.count;i++){
   m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld);
   if(v.y>.09)continue;
   const k=Math.round(v.x*12)+100*Math.round(v.z*12);
   if(!cells.has(k)||cells.get(k).y>v.y)cells.set(k,{m,i,y:v.y})
  }
  contacts.push(...cells.values())
 });
 return ()=>{
  let off=-Infinity;
  for(const {m,i} of contacts){
   m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld);
   off=Math.max(off,surface(v.x,v.z)-v.y)
  }
  return contacts.length?off:0
 }
}
function shade(){
 const c=document.createElement('canvas');c.width=c.height=64;
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,1,32,32,32);
 g.addColorStop(0,'#2c162ab8');g.addColorStop(.52,'#321d2d63');g.addColorStop(1,'#321d2d00');
 ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
 return new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
}
// Six identical bind spaces in each KayKit adventurer, one rig and one atlas.
function batchSkin(root){
 const parts=[];root.traverse(o=>{if(o.isSkinnedMesh)parts.push(o)});
 if(parts.length!==6)return;
 const m=parts[0];
 if(!parts.every(o=>o.parent===m.parent&&o.material===m.material&&o.matrix.equals(m.matrix)&&o.bindMatrix.equals(m.bindMatrix)&&o.skeleton.bones.every((b,i)=>m.skeleton.bones[i]===b)))return;
 const geo=mergeGeometries(parts.map(o=>o.geometry));
 if(!geo)return;
 m.geometry=geo;m.name='BodyAndLegs';
 for(let i=1;i<parts.length;i++)parts[i].removeFromParent()
}
function actor(scene,glb,scale,ink,shadow,seed,props,count=false,magic=null,surface=floor){
 const model=clone(glb.scene),root=new T.Group(),mixer=new T.AnimationMixer(model),clips={};
 if(count){
  const mantle=new T.Mesh(new T.CylinderGeometry(.28,.6,1.05,12,1,true,1.1,4.08),new T.MeshLambertMaterial({color:0x71142e,side:T.DoubleSide}));
  mantle.position.set(0,.84,-.09);mantle.rotation.x=-.17;root.add(mantle)
 }
 const shape=new T.Mesh(new T.PlaneGeometry(1.34,.93),shadow);
 shape.rotation.x=-Math.PI*.5;model.scale.setScalar(scale);root.add(model);scene.add(root,shape);
 const materials=new Map();
 model.traverse(o=>{
  if(!o.isMesh)return;
  o.frustumCulled=false;o.receiveShadow=true;
  const m=o.material;
  if(!materials.has(m))materials.set(m,new T.MeshLambertMaterial({color:m.color.clone().multiply(new T.Color(ink)),map:m.map,side:m.side}));
  o.material=materials.get(m);
  if(/Shield|Mug|Spellbook|Knife|(?:1H|2H)_Axe/i.test(o.name))o.visible=false;
 });
 for(const clip of glb.animations)clips[clip.name]=mixer.clipAction(clip);
 batchSkin(model);
 const ground=sole(root,surface),bound=new T.Sphere(new T.Vector3(),1.72),wand=model.getObjectByName('1H_Wand'),cup=model.getObjectByName('Mug');
 const hat=model.getObjectByName('Mage_Hat');
 if(hat){hat.rotation.x=-.57;hat.position.y+=.038;hat.scale.multiplyScalar(.94)}
 const hand=model.getObjectByName('handslotr'),held={};
 if(hand&&!hat){
  for(const [key,g,size,dy] of props){
   const asset=g.scene.clone();
   asset.scale.setScalar(size);asset.position.y=dy;asset.visible=false;
   asset.traverse(o=>{
    if(!o.isMesh)return;
    const m=o.material;
    o.material=new T.MeshLambertMaterial({color:m.color,side:m.side});
    if(m.name==='Glass')Object.assign(o.material,{transparent:true,opacity:.27,depthWrite:false});
    if(m.name.startsWith('Liquid')){
     o.material.color.set(0x54fbd2);o.material.emissive.set(0x096657)
    }
   });
   hand.add(asset);held[key]=asset
  }
 }
 const dress=!magic&&!count&&scale>.55&&scale<.7?outfit(model,seed):null;
 let neck
 model.traverse(o=>{if(o.isBone&&/^head$/i.test(o.name))neck=o})
 const ride=magic?.equip(scene,root,model);
 const correctAxe=axeContact(model,held.axe);
 const schedule=cadence(seed)
 let last=null,running=null,heading=0,clock=0,retiring=null,fadeLeft=0;
 return (a,dt,cone)=>{
  if(ride){ride.reset();root.rotation.x=root.rotation.z=0}
  if(!a){schedule(0,0,true);root.visible=shape.visible=false;return}
  clock+=dt;
  delete a.workContact;
  let [x,z]=a.projected??project(a.x-16,a.z+87);
  const chop=correctAxe&&!a.projected?chopPose(a,x,z,clock):null;
  if(chop){x=chop.x;z=chop.z}
  const notice=scene.userData.attention?.get(keyOf(a))
  if(notice){x+=notice.dx;z+=notice.dz}
  const y=surface(x,z)+(a.altitude||0)+(count?Math.max(0,.43-(z-53)*.23):0);a.y=y;a.visualX=x;a.visualZ=z;
  const travel=last?hypot(last.visualX-x,last.visualZ-z):0;
  const speed=dt&&last?travel/dt:a.stage==='visit'?2.4:1.41;
  const key=clipFor(a,speed),was=root.visible;
  bound.center.set(x,y+.74,z);
  root.visible=shape.visible=!a.inside&&cone.intersectsSphere(bound);a.visible=root.visible;
  if(!root.visible){schedule(0,0,true);last=a;return}
  if(dress)dress(a.region??1);
  if(!last||a.id!==last.id||!was||travel>1.3)heading=a.yaw;
  else {const [X,Z]=a.projected?[x+.1*sin(a.yaw),z+.1*cos(a.yaw)]:project(a.x-16+.1*sin(a.yaw),a.z+87+.1*cos(a.yaw)),yaw=atan2(X-x,Z-z);heading+=atan2(sin(yaw-heading),cos(yaw-heading))*(1-Math.exp(-dt*13));}
  if(chop)heading+=atan2(sin(chop.yaw-heading),cos(chop.yaw-heading))*chop.blend;
  const prop=a.stage==='trade'?(a.progress>.54?'potion':'herbs'):a.stage==='chop'?'axe':a.tool||a.item;
  for(const name in held)held[name].visible=prop===name;
  if(cup)cup.visible=a.stage==='eat'||a.stage==='drink';
  if(wand)wand.visible=!a.ride&&a.stage!=='gather';
  const next=clips[key]||clips.Idle;
  if(running!==next){
   const fade=was&&running?.isRunning() ? .23 : 0;
   if(retiring&&retiring!==next)retiring.stop();retiring=null;
   if(running){if(fade){running.fadeOut(fade);retiring=running;fadeLeft=fade}else running.stop()}
   next.reset();if(!running)next.time=seed*next.getClip().duration;
   if(fade)next.fadeIn(fade);
   next.play();running=next
  }
  next.timeScale=/Walk|Running/.test(key)?clamp(speed/(key==='Walk'?.48:key==='Walking_A'?1.36:2.86),.5,1.9):.87+seed*.24;
  const camera=scene.userData.cameraEye
  const step=schedule(dt,camera?camera.distanceToSquared(bound.center):0,!was||!last||last.id!==a.id||notice||chop||ride||retiring||last.clip!==key)
  if(step!==null){
  if(neck&&neck.userData.unposed)neck.quaternion.copy(neck.userData.unposed);
  mixer.update(step*(1-(notice?.strength||0)*.62));
  if(!notice&&neck)neck.userData.unposed=null;
  if(notice&&neck){
   neck.userData.unposed=neck.quaternion.clone()
   const f=notice.strength
   neck.rotation.x-=f*notice.look
   neck.rotation.y+=f*clamp(atan2(sin(notice.yaw-heading),cos(notice.yaw-heading)),-.73,.73)
  }
  }
  if(retiring&&(fadeLeft-=dt)<=0){retiring.stop();retiring=null}
  root.userData.person=a;root.position.set(x,y,z);root.rotation.y=heading+(notice?notice.strength*.64*atan2(sin(notice.yaw-heading),cos(notice.yaw-heading)):0);
  if(step!==null)root.updateMatrixWorld(true);
  const offset=a.altitude>0?0:step===null?last.lift:ground();root.position.y+=offset;
  if(ride){ride.pose(a,a.flightTime);shape.visible=a.altitude<.4||!a.altitude}
  if(chop&&held.axe.visible){root.updateMatrixWorld(true);a.workContact=correctAxe(chop)}
  shape.position.set(x,y+.016,z);
  shape.rotation.order='YXZ';shape.rotation.y=heading;
  a.clip=key;a.lift=offset;a.prop=a.ride?'broom':wand?.visible?'wand':cup?.visible?'mug':held[prop]?prop:null;
  last=a
 }
}
export async function life(scene,eye,dracula=false,magic=null,tradeRoute=false){
 const specs=[['Mage',.628,0xffeee8],['Rogue_Hooded',.661,0xfff6d5],['Barbarian',.652,0xffdec4],['Rogue_Hooded',.611,0xaccaff],['Barbarian',.59,0xffb498],['Rogue_Hooded',.635,0xd3c0ff],['Barbarian',.622,0xc0e2ba],['Deer',.357,0xffffff]];
 const models=await Promise.all(specs.map(s=>get(s[0]))),shadow=shade();
 const props=await Promise.all([['potion','Potion2_Filled',.38,-.31],['herbs','Plant_1',.58,-.03],['axe','Axe_small',.87,.17],['logs','WoodLog',.64,-.09],['boards','WoodLog',.48,-.09],['harvest','Plant_1',.58,-.03],['basket','Crate',.4,-.14],['bucket','Barrel',.33,-.12]].map(async([k,n,s,h])=>[k,await get(n),s,h]));
 const cast=specs.map((s,i)=>actor(scene,models[i],s[1],s[2],shadow,(i*.427)%1,props,false,i===0?magic:null));
 const regionalSpecs=specs.slice(1,7);
 const regionalCast=regionalSpecs.map((s,i)=>actor(scene,models[i+1],s[1],s[2],shadow,(i*.317)%1,props));
 const readRegional=regionalReader(),centres=[{region:0,x:-6,z:1},...sites.filter(s=>s.region!==1)].map(s=>({region:s.region,p:projectWorld(s.x,s.z)}));
 const vampire=actor(scene,models[1],.72,dracula?0xaaa1bd:0x96647b,shadow,.13,[],dracula);
 const wolf=actor(scene,await get('Wolf'),.62,0x77718b,shadow,.31,[]);
 const cat=await familiar(scene,shadow);
 const merchant=tradeRoute?actor(scene,models[1],.68,0xffd393,shadow,.24,[]):null;
 const shop=magic?.apothecary(scene);
 const read=adapter(magic),cone=new T.Frustum(),pv=new T.Matrix4();let last;
 return (s,season,dt,night,delivery,profile)=>{
  let stamp=profile?performance.now():0
  if(shop)shop.visible=hypot(eye.position.x,eye.position.z)<65;
  const world=read(s,season,night),remote=readRegional(s),t=s.day*DAY+s.dayFraction*DAY;
  if(profile){profile.residents=performance.now()-stamp;stamp=performance.now()}
  cone.setFromProjectionMatrix(pv.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse));
  const step=last===undefined?0:clamp(t-last,0,.4);
  for(let i=0;i<cast.length;i++)cast[i](i===cast.length-1?world.actors.at(-1):i<world.actors.length-1?world.actors[i]:null,step,cone);
  if(merchant)merchant(delivery?.person,step,cone);
  const near=centres.map(q=>({...q,d:hypot(eye.position.x-q.p[0],eye.position.z-q.p[1])})).sort((a,b)=>a.d-b.d)[0];
  const roster=near.d<55?remote.actors.filter(a=>a.region===near.region).slice(0,regionalCast.length):[];
  for(let i=0;i<regionalCast.length;i++)regionalCast[i](roster[i]??null,step,cone);
  const nocturnal=vampireState(s.day,s.dayFraction);
  if(dracula)nocturnal.name="Граф Дракула";
  vampire(nocturnal,step,cone);wolf(world.beast,step,cone);
  cat(t,step,cone);last=t;
  if(profile)profile.animation=performance.now()-stamp
  return {...world,actors:[...world.actors,...remote.actors,nocturnal,world.beast],events:[...world.events,...remote.events],regional:{region:roster.length?near.region:null,rendered:roster.filter(a=>a.visible).length,population:remote.actors.length}}
 }
}

// Pool the existing animated residents across the road network. GLB source
// maps and outfit geometry are shared with the village and must stay alive.
export async function roadsideActors(scene,specs,surface){
 const shadow=shade(),bank=await Promise.all(specs.map(s=>get(s[0])))
 const materials=new Set([shadow]),geometries=new Set(),skeletons=new Set(),nodes=[]
 const shared=new Set()
 bank.forEach(g=>g.scene.traverse(n=>{if(n.geometry)shared.add(n.geometry)}))
 const draw=specs.map(([,scale,tint],i)=>{
  const offset=scene.children.length
  const pose=actor(scene,bank[i],scale,tint,shadow,(i*.393+.27)%1,[],false,null,surface)
  for(const n of scene.children.slice(offset)){
   n.visible=false;nodes.push(n)
   n.traverse(o=>{
    if(o.skeleton)skeletons.add(o.skeleton)
    if(o.geometry&&!shared.has(o.geometry))geometries.add(o.geometry)
    if(o.material)materials.add(o.material)
   })
  }
  return pose
 })
 return {draw,dispose(){
  nodes.forEach(o=>o.removeFromParent())
  shadow.map.dispose()
  for(const item of [...geometries,...skeletons,...materials])item.dispose()
 }}
}
