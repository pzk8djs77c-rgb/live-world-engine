import * as T from '../foundation/vendor/three.module.min.js';
import {batch,finishMaterial} from './craft256.js';
import {floor} from './terrain255.js';
const {sin,cos,PI}=Math;
const timber=0x663829,oak=0x975032,edge=0x512d28,brass=0xf0af51;
export function millWheel(scene,house){
 const root=new T.Group();scene.add(root);root.position.copy(house.position);root.rotation.y=house.rotation.y;
 const wheel=new T.Group();root.add(wheel);wheel.name='MillWheel270';
 wheel.position.set(2.63,.526,0);
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const b=batch(m);
 const rod=(a,c,r,col)=>{
  const A=new T.Vector3(...a),B=new T.Vector3(...c),dir=B.clone().sub(A);
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.clone().normalize());
  const g=new T.BoxGeometry(r,dir.length()+.045,r);g.applyQuaternion(q);g.translate(...A.lerp(B,.5).toArray());
  const k=b.dot(...g.attributes.position.array.slice(0,3),col);
  for(let i=3;i<g.attributes.position.array.length;i+=3)b.dot(...g.attributes.position.array.slice(i,i+3),col);
  for(const n of g.index.array)b.ids.push(k+n);g.dispose();
 };
 rod([-1.16,0,0],[.62,0,0],.31,timber);
 for(let j=0;j<16;j++){
  const p=(s,k,r=1.61)=>[s,r*cos(k*PI/8),r*sin(k*PI/8)];
  for(const s of [-.36,.36]){
   rod(p(s,j),p(s,j+1),.141,timber);
   if(j%2===0)rod([s,0,0],p(s,j),.105,oak);
  }
  rod(p(-.46,j,1.64),p(.46,j,1.64),.23,j%2?oak:0xb97844);
 }
 b.flush(wheel).castShadow=false;
 return (t)=>{root.visible=house.visible;wheel.rotation.x=-t*.455};
}
