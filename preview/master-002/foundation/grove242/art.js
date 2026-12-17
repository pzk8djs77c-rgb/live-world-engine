import * as T from '../vendor/three.module.min.js';
import {surface} from '../wilds242.js?r=242b';
export function staticRanges(){
 let key=null,prefix=null,dirty=true;
 return {
  begin(next,counts,build){
   dirty=prefix===null||next!==key;
   if(dirty){counts.fill(0);build();prefix=counts.slice();key=next}
   else for(let i=0;i<counts.length;i++)counts[i]=prefix[i];
   return dirty;
  },
  ranges(counts){return counts.map((n,i)=>({start:dirty?0:prefix[i],count:dirty?n:Math.max(0,n-prefix[i])}))},
  get prefix(){return prefix?.slice()||[]},
  get dirty(){return dirty}
 };
}

export function palette(scene){
 const solid=new T.MeshLambertMaterial(),light=new T.MeshBasicMaterial(),o=new T.Object3D(),c=new T.Color();
 function batch(g,n,mat=solid){
  const m=new T.InstancedMesh(g,mat,n);scene.add(m);m.count=0;m.frustumCulled=false;m.layers.set(1);
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);return m
 }
 const shapes=[batch(new T.BoxGeometry(),1300),batch(new T.SphereGeometry(1,8,5),1300),batch(new T.CylinderGeometry(.8,1,1,9),730),batch(new T.ConeGeometry(1,1,9),350),batch(new T.SphereGeometry(1,7,5),280,light)];
 let origin=[0,0,0],yaw=0;
 function base(x,z,angle=0,y=surface(x,z)){origin=[x,y,z];yaw=angle}
 function piece(k,x,y,z,w,h,d,col,rx=0,ry=0,rz=0){
  const m=shapes[k],a=Math.sin(yaw),b=Math.cos(yaw);
  if(m.count>=m.instanceMatrix.count)throw Error('Art batch overflow '+k);
  o.position.set(origin[0]+x*b+z*a,origin[1]+y,origin[2]+z*b-x*a);
  o.rotation.set(rx,yaw+ry,rz,'YXZ');o.scale.set(w,h,d);o.updateMatrix();
  m.setMatrixAt(m.count,o.matrix);m.setColorAt(m.count++,c.set(col))
 }
 const [box,orb,post,cone,lit]=shapes.map((_,i)=>(...args)=>piece(i,...args));
 function fire(t,k=1){
  for(let i=0;i<4;i++)lit(.07*Math.sin(i*4)*k,(.16+i*.044)*k,0,.085*k,(.13+.055*Math.sin(t*7+i))*k,.08*k,i%2?0xffbe40:0xff6928,0,0,.31*Math.sin(i+t))
 }
 function human(col,t,walk,hat=0,act=''){
  const stride=walk?.5*Math.sin(t*10):0,h=.68+.024*Math.abs(stride)+.01*Math.sin(t*3);
  for(const j of [-1,1]){
   post(j*.085,.196,.1*j*stride,.066,.36,.065,0x443044,j*stride);
   orb(j*.085,.068,.043+.17*j*stride,.074,.065,.11,0x432627);
   const swing=act==='mix'||act==='trade'?-.99+.29*Math.sin(t*5+j):-.16-j*stride;
   post(j*.142,h-.119,.01-.12*Math.sin(swing),.059,.282,.061,col,swing,0,.17*j);
   orb(j*.158,h-.117-.14*Math.cos(swing),.01-.255*Math.sin(swing),.052,.058,.053,0xe7a674)
  }
  post(0,h-.19,0,.178,.4,.136,col);post(0,h-.189,0,.172,.051,.14,0x54352a);
  orb(0,h+.129,0,.17,.18,.16,0xf1ad78);orb(0,h+.182,-.049,.185,.16,.152,hat===1?0x542646:0x362333);
  for(const j of [-1,1])orb(.069*j,h+.13,.143,.019,.027,.014,0x271726);
  post(0,h+.014,0,.173,.068,.152,hat===2?0xa81032:0xe79839);
  if(hat===1){
   post(0,.35,-.036,.233,.37,.186,0x522854);
   post(0,.213,-.04,.245,.034,.206,0xd99054);
   for(const j of [-1,1])orb(.149*j,.804,.01,.054,.184,.128,0x6a3641);
   post(0,h+.25,0,.363,.041,.333,col);cone(-.04,h+.45,0,.224,.49,.21,col,0,0,.22);
   post(-.011,h+.302,0,.22,.059,.21,0xd18c35);orb(-.13,h+.66,0,.064,.128,.057,col,0,0,.9)
  }else if(hat===2){
   cone(0,h-.206,-.103,.347,.756,.164,0x381533);for(const j of [-1,1])lit(.069*j,h+.13,.156,.013,.012,.008,0xff3d33)
  }else {orb(0,h+.253,0,.201,.105,.18,col);box(0,h-.16,-.17,.23,.27,.12,0xa06433)}
 }
 const cache=staticRanges();let rebuilt=false,upload=0;
 function begin(key,build){
  const counts=shapes.map(m=>m.count);
  rebuilt=cache.begin(key,counts,()=>{
   shapes.forEach(m=>m.count=0);
   build();
   shapes.forEach((m,i)=>counts[i]=m.count);
  });
  shapes.forEach((m,i)=>m.count=counts[i]);
 }
 function end(){
  const counts=shapes.map(m=>m.count),ranges=cache.ranges(counts);upload=0;
  shapes.forEach((m,i)=>{
   m.visible=!!m.count;
   const {start,count}=ranges[i];
   if(count)for(const a of [m.instanceMatrix,m.instanceColor]){
    a.clearUpdateRanges();a.addUpdateRange(start*a.itemSize,count*a.itemSize);a.needsUpdate=true;
    upload+=count*a.itemSize*a.array.BYTES_PER_ELEMENT;
   }
  });
  return counts;
 }
 function stats(){return {staticRebuilt:rebuilt,staticParts:cache.prefix.reduce((a,b)=>a+b,0),uploadBytes:upload}}
 return {base,box,orb,post,cone,lit,human,fire,begin,end,stats}
}

