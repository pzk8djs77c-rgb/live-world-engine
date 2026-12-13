import * as T from './vendor/three.module.min.js';
import {shapes} from './geometry.js';
import {ground,river,halfWidth} from './land.js';
import {navGrid,targetFor,advance} from './live-layout.js';

const limit=12,coats=['#88739b','#be704e','#82955c','#51888a','#cb954b','#797ea1'];
// The district has its own street layout. Project live route coordinates onto a
// walkable lane, preserving each resident's identity, movement and indoor state.
function street(p){
  const u=T.MathUtils.clamp((p.x-75)/450,0,1),x=-11.6+u*13.9;
  return [x,4.52+.42*Math.sin(x*.72)+T.MathUtils.clamp((p.y-240)/260,-.45,.45)];
}

export function residentLayer(scene,materials,live=false,lots=[]){
  const capacity=live?64:limit,nav=live?navGrid(lots,ground,river,halfWidth):null;let prevTime=null;
  const previous=new Map(),tmp=new T.Object3D(),frame=new T.Object3D(),colour=new T.Color(),groups={};
  for(const [shape,maxParts] of [['log',2],['rock',5],['box',live?7:4]]){
    const mesh=new T.InstancedMesh(shapes[shape],materials.solid,capacity*maxParts);
    mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
    mesh.receiveShadow=true;scene.add(mesh);groups[shape]=mesh;
  }
  function part(shape,c,x,y,z,w,h,d,pitch=0){
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(pitch,0,0);tmp.updateMatrix();
    tmp.matrix.premultiply(frame.matrix);
    const mesh=groups[shape],index=mesh.count++;
    mesh.setMatrixAt(index,tmp.matrix);mesh.setColorAt(index,colour.set(c));
  }
  return (people,t,phase='day',count=lots.length,farmCount=1,snow=0)=>{
    Object.values(groups).forEach(m=>m.count=0);
    const ids=new Set();
    const dt=prevTime===null?0:Math.min(.4,Math.max(0,t-prevTime));prevTime=t;let drawn=0;
    for(const p of people.slice(0,capacity)){
      ids.add(p.id);let x,z,yaw,moving;
      if(live){let target=targetFor(p,lots.slice(0,count),phase,farmCount),key=target.join(':')+':'+phase,old=previous.get(p.id);if(!old){let start=nav.pts[nav.closest(...target)];old={x:start.x,z:start.z,yaw:0,key:'',path:[],i:0}}if(old.key!==key){old.key=key;old.path=nav.route([old.x,old.z],target);old.i=0}moving=advance(old,dt)>1e-5;x=old.x;z=old.z;yaw=old.yaw;previous.set(p.id,old);if(p.inside&&old.i>=old.path.length){continue}}
      else{[x,z]=street(p);let old=previous.get(p.id);moving=old&&Math.hypot(old.x-x,old.z-z)>.00028;yaw=moving?Math.atan2(x-old.x,z-old.z):old?.yaw??0;previous.set(p.id,{x,z,yaw});if(p.inside)continue}drawn++;
      const step=moving?Math.sin(t*7.4+p.id):0,coat=coats[Math.abs(p.id)%coats.length];
      frame.position.set(x,ground(x,z)+.035+Math.abs(step)*.018+snow*.09,z);
      frame.rotation.y=yaw;frame.scale.setScalar(live&&p.age<18?.62:.85);frame.updateMatrix();
      part('log',coat,0,.49,0,.146,.36,.13);
      part('rock','#e3ad84',0,.78,0,.124,.153,.115);
      part('rock','#715242',0,.87,-.008,.131,.086,.124);
      if(p.id%3===0){part('log','#cead65',0,.88,0,.177,.034,.17);part('rock','#c39955',0,.925,0,.121,.068,.12)}
      for(const sign of [-1,1]){
        const working=live&&!moving&&phase==='day'&&(p.activity??p.plan)==='work'&&p.age>=18;const swing=working&&sign===1?Math.sin(t*4+p.id)*.8:sign*step;
        part('box',coat,sign*.15,.50,-swing*.045,.077,.24,.077,swing*.39);
        part('box','#675c53',sign*.068,.215,swing*.055,.09,.26,.09,-swing*.43);
        part('rock','#654a38',sign*.068,.072,.036+swing*.105,.069,.056,.104);
      }
      if(live&&!moving&&phase==='day'&&(p.activity??p.plan)==='work'&&p.age>=18&&['фермер','лесоруб','строитель'].includes(p.job)){let swing=Math.sin(t*4+p.id)*.8;part('box','#936b43',.18,.44,.17,.035,.43,.035,swing);part('box','#9ca49a',.18,.64,.17,.15,.06,.055,swing)}
    }
    for(const id of previous.keys())if(!ids.has(id))previous.delete(id);
    for(const mesh of Object.values(groups)){
      mesh.instanceMatrix.needsUpdate=true;
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    }
    return drawn;
  };
}
