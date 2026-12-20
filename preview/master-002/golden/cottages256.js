import {house} from './cultures270.js';
import {patterns,brodHouse,quay,clock} from './brod270.js';
import {millWheel} from './wheel270.js';
import {floor} from './terrain255.js';
import {batch,collect,finishMaterial} from './craft256.js';
import {lots} from './layout252.js';
import {coreLayout,regionalLayout} from './regional-layout255.js';
import {liveHomes} from '../foundation/buildings.js';
import {visualPlan} from '../foundation/world-art-001a-villages.js';
export async function cottages(scene,U){
 await collect('WoodLog Bag_Open Plant_1 Crate MarketStand_1 Well TreeStump Bench_1');
 const m=finishMaterial(U),{put,beam,lantern,prism,flush}=batch(m),homes=[],sites=[];
 await patterns();clock(scene,m);quay(scene,m);
 let wheel;
 for(let region=0;region<4;region++){
  const plan=region===1?{houses:lots.map((l,i)=>({i,p:[l.x,l.z],w:4.04,h:5.54,d:4.02,yaw:l.yaw})),stations:[]}:region===0?coreLayout(liveHomes.length):regionalLayout(region);
  for(const q of plan.houses){
   const {i,p:[x,z],yaw:a,w,d}=q,y=floor(x,z)-.06;
   if(region===0){
    const mesh=brodHouse(scene,m,q);
    if(i===2)mesh.userData.record=mesh.userData.house;
    if(i===0)wheel=millWheel(scene,mesh);
    homes.push({mesh,i,region});
    continue
   }
   const mesh=house(scene,m,q,region);homes.push({mesh,i,region})
  }
  for(const s of plan.stations){
   const [x,z]=s.p,y=floor(x,z);
   put(s.name,x,z,s.w,s.h,s.d);
   if(s.key==='market'){
    for(let k=-1;k<=1;k++)put(k===0?'Bag_Open':'Crate',x+k*.47,z+.32,.37,.31,.35,.08*k,y+.8);
    lantern(x-.77,y+1.22,z+.51,.114)
   }
   if(s.key==='wood')put('WoodLog',x-.75,z-.81,1.25,.68,.96,.45);
   if(s.key==='field')for(let k=1;k<=3;k++)put('Plant_1',x-k*.61,z,.72,.54,.66,k);
   const obj=flush(scene);sites.push({obj,field:s.key==='field'&&!region});
  }
 }
 return s=>{
  const counts=[s.houses,1,2,3].map((r,i)=>i?visualPlan(s.regional.find(q=>q.region===r)).houses:r);
  for(const h of homes)h.mesh.visible=h.region===1||h.i<counts[h.region];
  const workshop=homes[2].mesh,active=counts[0]===2;
  workshop.visible=counts[0]>=2;
  if(active&&!workshop.userData.place){delete workshop.userData.house;workshop.userData.place='Мастерская мельника'}
  if(!active&&workshop.userData.place){delete workshop.userData.place;workshop.userData.house=workshop.userData.record}
  wheel(s.time);
  for(const t of sites)t.obj.visible=!t.field||s.farms>0;
  return counts
 }
}
