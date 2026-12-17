import * as T from '../vendor/three.module.min.js';
import {surface} from '../wilds230.js';
import {spurs,clear} from '../routes230.js';
import {edges,routeFor,pointAt} from '../roads230.js';
import {palette} from './art.js';
const {sin,cos,hypot,PI}=Math;
import {hearth} from './lodge.js';
import {habitat} from './fauna.js';
import {ravine} from './den.js';
import {estate} from './estate.js';
import {encounters} from './encounters.js';
import {banks} from './sky.js';
export const views=[];
function view(name,key,x,z,r=10,angle=.25,pitch=.32){views.push({name,key,aim:[x,surface(x,z)+1.2,z],angle,pitch,r})}
view('Старый тракт','road',18.4,-53,12,1.35,.37);
view('Южный мост','crossing',16,46,15,1.1);
view('Дом ведьмы','witch',18.72,-59.6,9,-.34,.32);
view('Оленья поляна','glade',23.6,-49,10,.7,.25);
view('Ущелье оборотня','den',54.4,-52,10,0,.24);
view('Багряная усадьба','manor',65.36,-35,18,-.34,.25);
view('Руины святилища','ruins',22.4,-32,11,.2,.3);
view('Лунная ночь','stars',19,-60,18,0,.17);
function lanes(scene){
 const pts=[],col=[],idx=[],color=new T.Color();
 function strip(path,width){
  for(let i=1;i<path.length;i++){
   const p=path[i-1],q=path[i],[x,z]=p,dx=q[0]-x,dz=q[1]-z,len=hypot(dx,dz),steps=Math.ceil(len/.52);
   if(!steps||p.length===3&&q.length===3)continue;
   for(let j=0;j<=steps;j++){
    const u=j/steps;
    for(const k of [-1,-.68,0,.68,1]){
     const a=x+dx*u+k*width*dz/len,b=z+dz*u-k*width*dx/len;
     pts.push(a,surface(a,b)+.047,b);color.set(Math.abs(k)===1?0x997644:k?0xc99a62:0xd9b478).multiplyScalar(.91+.08*sin(a*3+b));
     col.push(color.r,color.g,color.b);const n=pts.length/3-1;
     if(j&&k!==-1)idx.push(n-6,n-5,n,n-6,n,n-1)
    }
   }
  }
 }
 for(const [a,b,path] of edges)strip(path,.86);
 for(const path of spurs.slice(0,-1))strip(path,.46);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
 const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));m.layers.set(1);scene.add(m);return m
}
export function frontier(scene,root){
 const art=palette(scene),{base,box,orb,cone,post,lit,fire,human}=art,road=lanes(scene);
 const logs=edges[0][2],marks=[[17,-55],[30,-60],[66,-46],[14,-26],[-15,33],[16,49],[49,-62],[78,-32]];
 const light=new T.PointLight(0xff9337,1.6,6);light.layers.set(1);scene.add(light);
 const mist=banks(scene),simulate=habitat(),react=encounters(root);
 // setup
 return (s,season,camera,lighting)=>{
  const t=s.dayFraction*60,night=lighting.night>.43,storm=s.weather==='Буря',danger=s.day%4===0||storm;
  const near=(x,z,r=32)=>hypot(x-camera.position.x,z-camera.position.z)<r;
  const people=[],state={danger,storm,night,trips:0};art.begin();
  road.material.color.set(0xffffff).lerp(new T.Color(0xc8dbff),season.snow*.55);
  for(let i=1;i<logs.length;i++){
   const [x,z,y]=logs[i],p=logs[i-1];if(y===undefined||!near(x,z,54))continue;
   base(x,z,Math.atan2(x-p[0],z-p[1]),y);
   box(0,-.055,0,2.13,.14,.42,i%2?0xa06539:0x9c5e33);
   for(const a of [-1,1]){
    box(a,.59,0,.079,.084,.44,0x71442b);
    if(i%4===0)post(a,-.42,0,.099,2.31,.099,0x583620)
   }
  }
  for(const [x,z] of marks)if(near(x,z)){
   base(x+1.23,z);post(0,.84,0,.071,1.8,.07,0x69391f);
   for(let i=0;i<2;i++){box(0,1.53-i*.34,0,.91,.233,.119,i?0x247070:0x984128,0,i-.42);box(i?-.41:.41,1.53-i*.34,.02,.17,.17,.136,0xecc37c,0,i-.42,.78)}
   lit(0,1.89,0,.084,.141,.084,0xffcb72)
  }
  for(const [x,z] of [[18,-52.7],[23,-31],[-26,31]])if(near(x,z)){
   base(x,z);for(const j of [-1,1])box(j*.57,.66,0,.09,1.91,2.52,0xa65730,0,0,j*.663);
   box(0,1.42,0,.111,.11,2.85,0x67391b);base(x+1.67,z);
   for(let i=0;i<9;i++)orb(.4*sin(i*.7),.092,.4*cos(i*.7),.154,.12,.155,0x655052);
   fire(t,1.4);if(x===18){light.position.set(x+1.67,surface(x+1.67,z)+.64,z);light.intensity=night?2:.4}
  }
  light.visible=near(18,-52,30);
  state.snow=season.snow;
  react(art,s,state,near,people);
  state.visit=!storm&&s.day%2===1?(t-17)/3:-1;
  if(near(20,-62))hearth(art,20,-62,t,night,state);
  const animals=simulate(art,s.day*60+t,season,state,near,people);
  react(art,s,state,near,people,animals);
  if(near(55,-55))ravine(art,t);
  if(near(66,-38,37))estate(art,t,s.day,state);
  if(night){
   const [x,z]=[[55,-51],[66,-34],[20,-59],[19.67,-52.7],[24.67,-31],[-24.33,31]].sort(([x,z],[a,b])=>camera.position.distanceToSquared(new T.Vector3(x,3,z))-camera.position.distanceToSquared(new T.Vector3(a,3,b)))[0];
   light.visible=near(x,z,27);light.position.set(x,surface(x,z)+2.4,z);
   light.color.set(x===55?0x87abff:0xff9358);light.distance=11;light.intensity=10+.43*sin(t*9)
   mist(x,surface(x,z),z,t,light.visible)
  }else {light.visible=false;mist(0,0,0,t,false)}
  if(near(23,-34)){
   for(let i=0;i<7;i++){
    const x=23+3.1*cos(PI*i/6),z=-33-3.1*sin(PI*i/6),h=1.6+.83*cos(i*3);
    base(x,z);post(0,h*.45,0,.37,h,.37,0x897d73,0,0,.14*cos(i));
    box(0,h*.94,0,.87,.27,.87,0x726953)
   }
   base(23,-34);box(0,.27,0,1.51,.59,.78,0x645065);orb(0,.94,0,.36,.51,.36,0x396f69);
   if(night)for(let i=0;i<9;i++)lit(1.7*sin(t+i),1+.45*cos(i*4+t),1.24*cos(t+i),.05,.08,.05,0x5fffbf)
  }
  if(night&&s.day%5===3&&s.dayFraction>.78&&near(60,-51)){
   base(60,-51);for(let i=0;i<17;i++)lit(3*sin(i+t),1+.8*sin(i*7+t),3*cos(i+t),.09,.12,.09,0x99ecff)
  }
  // update
  state.parts=art.end();return state
 }
}
