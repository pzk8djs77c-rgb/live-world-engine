import * as T from './vendor/three.module.min.js';
import {shapes} from './geometry.js';
import {ground} from './land.js';

const limit=12,coats=['#88739b','#be704e','#82955c','#51888a','#cb954b','#797ea1'];
// The district has its own street layout. Project live route coordinates onto a
// walkable lane, preserving each resident's identity, movement and indoor state.
function street(p){
  const u=T.MathUtils.clamp((p.x-75)/450,0,1),x=-11.6+u*13.9;
  return [x,4.52+.42*Math.sin(x*.72)+T.MathUtils.clamp((p.y-240)/260,-.45,.45)];
}

export function residentLayer(scene,materials){
  const previous=new Map(),tmp=new T.Object3D(),frame=new T.Object3D(),colour=new T.Color(),groups={};
  for(const [shape,maxParts] of [['log',2],['rock',5],['box',4]]){
    const mesh=new T.InstancedMesh(shapes[shape],materials.solid,limit*maxParts);
    mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
    mesh.receiveShadow=true;scene.add(mesh);groups[shape]=mesh;
  }
  function part(shape,c,x,y,z,w,h,d,pitch=0){
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(pitch,0,0);tmp.updateMatrix();
    tmp.matrix.premultiply(frame.matrix);
    const mesh=groups[shape],index=mesh.count++;
    mesh.setMatrixAt(index,tmp.matrix);mesh.setColorAt(index,colour.set(c));
  }
  return (people,t)=>{
    Object.values(groups).forEach(m=>m.count=0);
    const ids=new Set();
    for(const p of people.slice(0,limit)){
      ids.add(p.id);const [x,z]=street(p),old=previous.get(p.id);
      const moving=old&&Math.hypot(old.x-x,old.z-z)>.00028;
      const yaw=moving?Math.atan2(x-old.x,z-old.z):old?.yaw??0;
      previous.set(p.id,{x,z,yaw});if(p.inside)continue;
      const step=moving?Math.sin(t*7.4+p.id):0,coat=coats[Math.abs(p.id)%coats.length];
      frame.position.set(x,ground(x,z)+.035+Math.abs(step)*.018,z);
      frame.rotation.y=yaw;frame.scale.setScalar(.85);frame.updateMatrix();
      part('log',coat,0,.49,0,.146,.36,.13);
      part('rock','#e3ad84',0,.78,0,.124,.153,.115);
      part('rock','#715242',0,.87,-.008,.131,.086,.124);
      if(p.id%3===0){part('log','#cead65',0,.88,0,.177,.034,.17);part('rock','#c39955',0,.925,0,.121,.068,.12)}
      for(const sign of [-1,1]){
        const swing=sign*step;
        part('box',coat,sign*.15,.50,-swing*.045,.077,.24,.077,swing*.39);
        part('box','#675c53',sign*.068,.215,swing*.055,.09,.26,.09,-swing*.43);
        part('rock','#654a38',sign*.068,.072,.036+swing*.105,.069,.056,.104);
      }
    }
    for(const id of previous.keys())if(!ids.has(id))previous.delete(id);
    for(const mesh of Object.values(groups)){
      mesh.instanceMatrix.needsUpdate=true;
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    }
  };
}
