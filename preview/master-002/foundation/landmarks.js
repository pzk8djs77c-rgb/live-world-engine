import * as T from './vendor/three.module.min.js';
import {seeded} from './paint.js';
import {Batch} from './geometry.js';
export function landmarks(scene,materials,{shore,trail,height}){
  const rnd=seeded(18144),groups=[];
  const {sin,cos,hypot}=Math;
  function zone(x,z,r){
    const group=new T.Group(),batch=new Batch(group,materials);
    scene.add(group);
    groups.push({group,batch,bounds:new T.Sphere(new T.Vector3(x,4,z),r)});
    return batch;
  }
  let batch=zone(19,49,10);
  const wood='#a46a42',dark='#704735',rock=['#857b78','#998b7c','#aca597','#9b7c6a'];
  // An old humpback timber crossing over the southern fork.
  const deck=t=>1.14-.53*t+.66*(1-t*t);
  for(let i=-13;i<=13;i++){
    const t=i/13,y=deck(t),z=49+t*5.45;
    batch.put('box','solid',i%3?wood:'#b57b4a',19,y,z,2.77,.22,.41,[.097+.24*t,0,0]);
  }
  for(const x of [17.71,20.29])for(let i=-3;i<=3;i++){
    const t=i/3,y=deck(t),z=49+t*5.2;
    batch.put('log','solid',dark,x,(y+.25)/2,z,.113,y+2.17,.113);
    batch.put('crown','drift','#f4faff',x,y+1.27,z,.16,.13,.16);
    if(i<3)for(const h of [.88,.33,-.28]){
      batch.beam([x,y+h,z],[x,deck(t+1/3)+h,z+5.2/3],.11,.12,h>0?wood:dark);
    }
  }
  // Twin outcrops and the natural stone arch above the east road.
  batch=zone(67,14,16);
  const base=height(67,14);
  for(let n=0;n<19;n++){
    const a=n/18*Math.PI,x=67+5.3*Math.cos(a),y=base+7.5*Math.sin(a),z=14+.36*Math.sin(2*a);
    const w=1.41+rnd()*.95,h=1.48+rnd()*.63;
    batch.put('crown','solid',rock[n%4],x,y,z,w,h,2.3+rnd()*.5,[.08,a*.12,a]);
    batch.put('crown','drift','#f5fbff',x,y+h*.75,z,w,.53,2.27);
    if(n>4&&n<14)batch.put('crown','annual','#91a641',x,y+h*.76,z-.12,w,.39,2.02);
  }
  for(const side of [-1,1])for(let j=0;j<20;j++){
    const x=67+side*(4+rnd()*6),z=14+rnd()*6-3,r=1.15+rnd()*1.85;
    batch.put('rock','solid',rock[j%4],x,height(x,z),z,r,r*1.6,r,[0,j,.25]);
  }
  // The landing and its tied rowing boat are scenery only.
  batch=zone(-36,-65,11);
  for(let i=0;i<20;i++){
    const z=-60.5-i*.409;
    batch.put('box','solid',i%3?wood:'#be864f',-36,.66,z,2.27+rnd()*.12,.16,.395);
    batch.put('box','drift','#eff7ff',-36,.746,z,2.32,.19,.41);
  }
  for(const x of [-36.96,-35.04])for(let i=0;i<4;i++){
    const z=-61.1-i*2.35;
    batch.put('log','solid',dark,x,-.18,z,.13,2.93,.13);
    batch.put('crown','drift','#f1f8ff',x,1.31,z,.17,.12,.17);
  }
  const boat=(t,side)=>[-33.8+side*(1-t*t)*.87,.53+.26*t*t,-65.7+t*2.18];
  for(let i=0;i<12;i++){
    const t=i/6-1,u=(i+1)/6-1;
    for(const side of [-1,1]){
      const a=boat(t,side),b=boat(u,side);
      batch.beam(a,b,.12,.13,'#edb552');
      batch.face([a,b,[b[0]-side*.21,-.12,b[2]],[a[0]-side*.21,-.12,a[2]]],[[0,0],[1,0],[1,1],[0,1]],'solid','#994536');
    }
  }
  batch.put('box','solid','#874425',-33.8,.184,-65.7,1.19,.25,2.58);
  for(let i=-1;i<=1;i++)batch.put('box','solid','#e2a963',-33.8,.47,-65.7+i,1.56-.28*i*i,.09,.43);
  batch.beam([-34.49,.62,-64.7],[-33.12,.62,-67.35],.063,.059,'#754230');
  batch.beam([-33.8,.78,-63.52],[-35.04,1.07,-63.45],.028,.028,'#754230');

  // Small patches follow the signed shoreline and the meanders of the trail.
  // Local batches bound the cost of the undergrowth even from the far corners.
  const flowers=['#fff5ce','#ffbd40','#ffa98f','#bb93ff'];
  for(const [a,b,w,h] of [[-36,-74,24,17],[16,47,19,17],[51,51,26,17],[69,10,14,21],
    [-45,51,27,19],[38,-66,22,13],[-77,-8,14,39],[80,-35,17,20]]){
    batch=zone(a,b,hypot(w,h)+6);
    for(let i=0;i<Math.floor(w*h*1.53);i++){
      const x=a+(rnd()-.5)*2*w,z=b+(rnd()-.5)*2*h,d=shore(x,z),y=height(x,z),p=trail(x,z);
      if(z>-51&&z<28&&x>-54&&x<63||hypot(x-19,z-49)<2.4||hypot(x+35,z+64)<3.45||p<1.17)continue;
      if(d<-.73){
        if(d> -2.7&&rnd()<.32)for(let k=0;k<4;k++){
          const r=.14+.25*rnd(),u=x+.93*rnd(),v=z+.77*rnd();
          batch.put('rock','annual','#70a442',u,.06,v,r,.055,r*.94);
          if(!k)batch.put('bud','annual','#ffdedc',u,.16,v,.16,.18,.16);
        }
        continue;
      }
      if(y>9&&rnd()<.8)continue;
      if(d<.85||y>9){
        if(rnd()<.48||y>9){
          const size=(.32+rnd()*.73)*(y>9?1.95:1);
          batch.put('rock','solid',rock[i%4],x,y-size*.19,z,size,size*.91,size*.95,[.15,i,.11]);
          if(size>.57)batch.put('rock','drift','#e6f4ff',x,y+size*.28,z,size*.91,size*.47,size*.85);
        }else for(let j=0;j<4;j++){
          const u=x+rnd()*.62,v=z+rnd()*.45,t=.9+rnd()*.92;
          batch.put('tuft','annual',j%2?'#82a932':'#92b345',u,.27,v,.49,t,.46,[0,i+j,0]);
          if(j<2){
            batch.put('twig','solid','#937339',u,.26,v,.032,1.46,.032);
            batch.put('twig','solid','#824830',u,.99,v,.081,.34,.081);
          }
        }
        continue;
      }
      if(y>9||rnd()>.47)continue;
      if(p>2.42&&i%5===0){
        for(let j=0;j<4;j++){
          const u=x+cos(j*2.35)*.77,v=z+sin(j*2.35)*.78,r=.54+rnd()*.65;
          batch.put('distantCrown','leaf',['#bbd2a4','#e4dfac','#c5dba5','#a0d4bd'][j],u,height(u,v)+.15,v,r,.98*r,r,[0,i,0]);
        }
      }else{
        const tint=flowers[i%4];
        for(let j=0;j<6;j++){
          const u=x+rnd()*1.64-.82,v=z+rnd()*1.55-.76,l=height(u,v);
          batch.put('tuft','annual',j%2?'#95b940':'#649448',u,l+.11,v,.37,.69,.32,[0,j,0]);
          if(j<3)batch.put('bud','annual',tint,u,l+.36,v,.14,.115,.14);
          else batch.put('bud','blossom','#fff5ef',u,l+.36,v,.15,.13,.15);
          if(j%2)batch.put('bud','litter','#ca642a',u,l+.067,v,.24,.046,.16,[0,j,0]);
        }
      }
    }
  }
  for(const {group,batch,bounds} of groups){
    batch.flush({cast:false,receive:false});
    group.traverse(mesh=>{
      if(!mesh.isMesh)return;
      mesh.layers.set(1);
      if(bounds.center.z< -55&&bounds.center.x<0&&mesh.material===materials.solid)mesh.layers.enable(2);
    });
  }
  return (frustum,eye)=>{
    for(const {bounds,group} of groups)group.visible=frustum.intersectsSphere(bounds)&&bounds.distanceToPoint(eye)<82;
  };
}
