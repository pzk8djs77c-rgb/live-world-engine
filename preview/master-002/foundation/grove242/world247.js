import {camp,firepit,trail} from './path.js?r=242b';
import {camps} from './camps244.js';
import {landscapeRoads} from './landscape244.js';
import {shelter} from './shelter244.js';
import {slate} from './slate.js?r=242b';
import * as T from '../vendor/three.module.min.js';
import {surface} from '../wilds244.js';
import {den,manor,secretTrails} from '../geography243.js';
import {spurs,clear} from '../routes230.js';
import {edges,routeFor,pointAt} from '../roads230.js';
import {palette} from './art244.js';
const {sin,cos,hypot,PI}=Math;
import {hearth} from './lodge.js?r=242b';
import {habitat} from './fauna243.js';
import {architecture} from './architecture247.js';
import {estate} from './estate247.js';
import {encounters} from './encounters243.js';
import {banks} from '../wild230/sky.js';
export const views=[];
function view(name,key,x,z,r=10,angle=.25,pitch=.32){views.push({name,key,aim:[x,surface(x,z)+1.2,z],angle,pitch,r})}
view('Старый тракт','road',15.4,-59.36,11.9,-.21,.67);
view('Южный мост','crossing',16,46,15,1.1);
view('Дом ведьмы','witch',15.15,-85.3,18.4,-.062,.61);
view('Оленья поляна','glade',23.6,-49,10,.7,.25);
view('Ущелье оборотня','den',den[0]-.6,den[1]+3,12,.13,.36);
view('Багряная усадьба','manor',manor[0]-.64,manor[1]+3,20,-.34,.34);
view('Руины святилища','ruins',22.3,-34,11,1.42,.34);
view('Лунная ночь','stars',19,-60,18,0,.17);
view('Охотничья заимка','lodge',-27.48,30,15,-.21,.34);
export function frontier(scene,root){
 const campSites=[camp,...camps],canvasTents=campSites.map((q,i)=>shelter(scene,q,i)),roof=slate(scene),art=palette(scene),{base,box,orb,cone,post,lit,fire,human}=art,road=landscapeRoads(scene);
 const lights=[[den[0],den[1]+4],[manor[0],manor[1]+4],[16,-84],firepit,...camps.map(([x,z])=>[x+1.67,z])];
 const logs=edges[0][2],marks=[[14.6,-55],[30,-60],[66,-46],[14,-26],[-15,33],[16,49],[49,-62],[78,-32],[69,14],[89,-3]];
 const light=new T.PointLight(0xff9337,1.6,6);light.layers.set(1);scene.add(light);
 const clip=new T.Frustum(),vp=new T.Matrix4(),sphere=new T.Sphere();
 const deckPoints=logs.slice(1).filter(p=>p.length>2);
 const mist=banks(scene),simulate=habitat(),react=encounters(root),showArchitecture=architecture(scene);
 // setup
 return (s,season,camera,lighting,exchange,target=camera.position)=>{
  const t=s.dayFraction*60,night=lighting.night>.43,storm=s.weather==='Буря',danger=s.day%4===0||storm;
  const cropped=camera.userData.grove;
  if(cropped)clip.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  const near=(x,z,r=32)=>{
   if(x===16&&z===-87&&hypot(target.x-16,target.z+85)<14)return true;
   if(hypot(x-camera.position.x,z-camera.position.z)>=r)return false;
   if(!cropped||x===16&&z===-87)return true;
   sphere.center.set(x,3,z);sphere.radius=r===23?3.1:5;
   return clip.intersectsSphere(sphere)
  };
  canvasTents.forEach((m,i)=>m.visible=near(...campSites[i]));
  roof(t,lighting.night,near(16,-87),season.snow);const people=[],state={danger,storm,night,trips:0};
  state.landscape=road.update(season,camera,lighting);state.architecture=showArchitecture(near);
  // A visibility mask, not a timer: identical masks keep the static prefix
  // intact even while the clock, NPCs and camera move.
  const key=[+night,...deckPoints.map(([x,z])=>+near(x,z,54)),...marks.map(([x,z])=>+near(x,z)),...campSites.map(([x,z])=>+near(x,z)),+near(16,-87),+near(...den),+near(manor[0],manor[1],37),+near(23,-34),+near(-26,29)].join('');
  art.begin(key,()=>{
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
   for(let i=0;i<2;i++){
    const a=i-.42,d=i?-.41:.41;
    box(0,1.53-i*.34,0,.91,.233,.119,i?0x247070:0x984128,0,a);
    box(d*cos(a),1.53-i*.34,-d*sin(a),.17,.17,.136,0xecc37c,0,a,.78)
   }
   lit(0,1.89,0,.084,.141,.084,0xffcb72)
  }
  for(const [x,z] of campSites)if(near(x,z)){
   {
    base(x,z);
    for(const k of [-1,1]){
     post(0,.82,1.16*k,.055,1.79,.055,0x684125);
     post(.95*k,.149,1.118,.052,.39,.066,0x805631);
     box(.817*k,.37,1.038,.052,.79,.069,0xceb780,0,0,.39*k)
    }
    box(0,.056,-.12,1.69,.105,2.13,0x634131);
    post(0,1.57,0,.047,2.87,.047,0x72503b,PI/2);
    orb(.4,.14,.53,.27,.12,.19,0xc0ad7a);
    lit(-.5,.39,1.036,.084,.144,.082,0xffd054);
    post(-.5,.26,1.036,.13,.072,.126,0x483426)
   }
   if(x!==camp[0]){
    base(x-.9,z-1.6);box(0,.20,0,.61,.4,.48,0x8e6945);box(.05,.42,0,.54,.07,.45,0xa57c53);
    post(-.38,.26,.23,.17,.48,.17,0x846548);post(-.38,.51,.23,.18,.035,.18,0x53472d);
   }
   base(x+1.67,z);
   for(let i=0;i<9;i++)orb(.4*sin(i*.7),.092,.4*cos(i*.7),.154,.12,.155,0x655052);

  }

   if(near(16,-87))hearth(art,16,-87,t,night,state,'static');
   if(near(manor[0],manor[1],37))estate(art,t,s.day,state,'static');
  if(near(23,-34)){
   for(let i=0;i<7;i++){
    const x=23+3.1*cos(PI*i/6),z=-33-3.1*sin(PI*i/6),h=1.6+.83*cos(i*3);
    base(x,z);post(0,h*.45,0,.37,h,.37,0x897d73,0,0,.14*cos(i));
    box(0,h*.94,0,.87,.27,.87,0x726953)
   }
   base(23,-34);box(0,.27,0,1.51,.59,.78,0x645065);orb(0,.94,0,.36,.51,.36,0x396f69);

  }

  if(near(-26,29)){
   // Keep the doorway and the bedrolls separate.
   base(-26,28.26);
   box(0,.84,0,3.2,2.4,2.5,0x895336);
   for(let j=0;j<7;j++)box(0,.14+.28*j,1.25,3.44,.222,.17,0x754128);
   for(const j of [-1,1]){
    box(j*.98,2.53,0,2.81,.16,3.48,0x3f5546,0,0,-.644*j);
    post(j*1.52,1,1.33,.102,2.3,.102,0x452a24)
   }
   for(let j=0;j<6;j++)box(0,2+j*.2,0,3.32-j*.55,.21,2.47,0x8c4c26);
   box(-.56,.83,1.36,.91,1.76,.08,0x432824);
   for(let j=0;j<4;j++)lit(.45+j%2*.29,1.08+Math.floor(j/2)*.34,1.37,.13,.15,.043,night?0xffab43:0x9abdb9);

  }

  });
  for(const [x,z] of campSites)if(near(x,z)){base(x+1.67,z);fire(t,1.4)}
  state.snow=season.snow;
  react(art,s,state,near,people);
  state.steps=people.find(p=>hypot(p.x-target.x,p.z-target.z)<4.5);
  state.visit=exchange?.u??-1;
  if(near(16,-87))hearth(art,16,-87,t,night,state,'dynamic');
  const animals=simulate(art,s.day*60+t,season,state,near,people);
  react(art,s,state,near,people,animals);
  if(near(manor[0],manor[1],37))estate(art,t,s.day,state,'dynamic');
  if(night){
   const dist=([x,z])=>(x-target.x)**2+(z-target.z)**2;
   const [x,z]=lights.reduce((a,b)=>dist(a)<dist(b)?a:b);
   light.visible=near(x,z,27);light.position.set(x,surface(x,z)+(x===16?1.67:2.4),z);
   light.color.set(x===den[0]?0x87abff:0xff9358);light.distance=11;light.intensity=x===16?13:10+.43*sin(t*9)
   mist(x,surface(x,z),z,t,light.visible)
  }else {light.visible=false;mist(0,0,0,t,false)}
  if(near(23,-34)&&night){base(23,-34);
   if(night)for(let i=0;i<9;i++)lit(1.7*sin(t+i),1+.45*cos(i*4+t),1.24*cos(t+i),.05,.08,.05,0x5fffbf)
  }
  if(night&&s.day%5===3&&s.dayFraction>.78&&near(60,-51)){
   base(60,-51);for(let i=0;i<17;i++)lit(3*sin(i+t),1+.8*sin(i*7+t),3*cos(i+t),.09,.12,.09,0x99ecff)
  }
  if(near(-26,29)){
   if(night||storm){base(-24.13,30.13,-.39);human(0x394b31,t,false)}
  }
  // update
  state.parts=art.end();state.buffers=art.stats();return state
 }
}

