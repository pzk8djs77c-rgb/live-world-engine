import * as T from '../foundation/vendor/three.module.min.js';
import {stationLayout} from './stations252.js';
import {way,floor} from './land252.js';
export function selectResidents(cast,limit=6){
 const adults=cast.map((a,i)=>i).filter(i=>cast[i].p.age>=18),chosen=[];
 function add(i){if(i!==undefined&&!chosen.includes(i)&&chosen.length<limit)chosen.push(i)}
 add(adults.find(i=>cast[i].area==='herb')??adults[0]);
 for(const role of ['wood','craft','field','market','bake','sew'])add(adults.find(i=>cast[i].area===role));
 for(const i of adults)add(i);
 return chosen;
}
export function workCycle(progress,time){
 const clamp=v=>Math.max(0,Math.min(1,v));
 const smooth=x=>(x=clamp(x),x*x*(3-2*x));
 const phase=((time*1.35)%1+1)%1;
 // A slow lift, quick strike, short dwell and recovery. No instantaneous reset.
 const h=phase<.51?smooth(phase/.51):phase<.72?1-smooth((phase-.51)/.21):0;
 return {phase,lift:h,blend:smooth(Math.min(progress,1-progress)*5.5)};
}
const stump=stationLayout(way).find(q=>q.k==='wood'&&q.n===10);
// From the licensed TreeStump GLB's LightWood accessor and root transform.
// The cut face is lower than the branch tip; fitting matches art252.
const cut=stump?{x:stump.x+.063,z:stump.z-.052,y:floor(stump.x,stump.z)+.317}:null;
export function chopPose(a,x,z,time){
 if(a.stage!=='chop'||!cut)return null;
 const cycle=workCycle(Number.isFinite(a.progress)?a.progress:.5,time);
 const dx=x-cut.x,dz=z-cut.z,d=Math.hypot(dx,dz)||1;
 const step=Math.min(.57,Math.max(0,d-.61))*cycle.blend;
 return {...cycle,x:x-dx/d*step,z:z-dz/d*step,yaw:Math.atan2(-dx,-dz)};
}
export function axeContact(model,asset){
 if(!asset||!cut)return null;
 let upper,lower,wrist;
 model.traverse(o=>{
  const n=o.name.toLowerCase().replace(/[^a-z]/g,'');
  if(n==='upperarmr')upper=o;
  if(n==='lowerarmr')lower=o;
  if(n==='handr')wrist=o;
 });
 if(!upper||!lower||!wrist)return null;
 // Blade near the outer edge, in the unscaled GLB root coordinate frame.
 const blade=new T.Vector3(.535,.66,0),tip=new T.Vector3(),pivot=new T.Vector3(),want=new T.Vector3(),from=new T.Vector3(),to=new T.Vector3(),q=new T.Quaternion(),parent=new T.Quaternion(),local=new T.Quaternion(),identity=new T.Quaternion();
 const joints=[wrist,lower,upper];
 return c=>{
  want.set(cut.x,cut.y+.045+c.lift*.91,cut.z);
  // Controlled arm correction over the imported base pose; bounded CCD,
  // not a physics simulation. Never modify the actor's authoritative position.
  for(let n=0;n<3;n++)for(const joint of joints){
   joint.getWorldPosition(pivot);tip.copy(blade);asset.localToWorld(tip);
   from.subVectors(tip,pivot);to.subVectors(want,pivot);
   if(from.lengthSq()<1e-8||to.lengthSq()<1e-8)continue;
   q.setFromUnitVectors(from.normalize(),to.normalize());
   const angle=2*Math.acos(Math.min(1,Math.abs(q.w)));
   q.slerp(identity,1-Math.min(1,.27/Math.max(.0001,angle))*c.blend);
   joint.parent.getWorldQuaternion(parent);
   local.copy(parent).invert().multiply(q).multiply(parent);
   joint.quaternion.premultiply(local).normalize();
   joint.updateMatrixWorld(true);
  }
  tip.copy(blade);asset.localToWorld(tip);
  return {phase:c.phase,lift:c.lift,miss:tip.distanceTo(want),blade:tip.toArray(),target:want.toArray()};
 };
}
