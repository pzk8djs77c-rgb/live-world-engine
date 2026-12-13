import * as T from './vendor/three.module.min.js';
import {seeded} from './paint.js';
import {Batch} from './geometry.js';
export function landmarks(scene,materials,{shore,trail,height}){
  const rnd=seeded(18144),group=new T.Group(),batch=new Batch(group,materials);
  scene.add(group);
  const wood='#a46a42',dark='#704735',rock=['#857b78','#998b7c','#aca597','#9b7c6a'];
  // An old humpback timber crossing over the southern fork.
  const deck=t=>1.35+.68*(1-t*t);
  for(let i=-13;i<=13;i++){
    const t=i/13,y=deck(t),z=49+t*5.45;
    batch.put('box','solid',i%3?wood:'#b57b4a',19,y,z,2.77,.22,.41,[.25*t,0,0]);
  }
  for(const x of [17.71,20.29])for(let i=-3;i<=3;i++){
    const t=i/3,y=deck(t),z=49+t*5.2;
    batch.put('log','solid',dark,x,(y+.56)/2,z,.113,y+1.86,.113);
    batch.put('crown','drift','#f4faff',x,y+1.27,z,.16,.13,.16);
    if(i<3)for(const h of [.88,.33,-.28]){
      batch.beam([x,y+h,z],[x,deck(t+1/3)+h,z+5.2/3],.11,.12,h>0?wood:dark);
    }
  }
  // Twin outcrops and the natural stone arch above the east road.
  const base=height(67,14);
  for(let n=0;n<19;n++){
    const a=n/18*Math.PI,x=67+5.3*Math.cos(a),y=base+7.5*Math.sin(a),z=14+.36*Math.sin(2*a);
    const w=1.58+rnd()*.56,h=1.59+rnd()*.45;
    batch.put('crown','solid',rock[n%4],x,y,z,w,h,2.3+rnd()*.5,[.08,a*.12,a]);
    batch.put('crown','drift','#f5fbff',x,y+h*.75,z,w,.53,2.27);
    if(n>4&&n<14)batch.put('crown','annual','#91a641',x,y+h*.76,z-.12,w,.39,2.02);
  }
  for(const side of [-1,1])for(let j=0;j<20;j++){
    const x=67+side*(4+rnd()*6),z=14+rnd()*6-3,r=1.15+rnd()*1.85;
    batch.put('rock','solid',rock[j%4],x,height(x,z),z,r,r*1.6,r,[0,j,.25]);
  }
  batch.flush();
  group.traverse(mesh=>{if(mesh.isMesh)mesh.layers.set(1)});
  return ()=>{};
}
