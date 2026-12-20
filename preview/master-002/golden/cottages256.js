import {patterns,brodHouse,quay,clock} from './brod270.js';
import {millWheel} from './wheel270.js';
import {floor} from './terrain255.js';
import {batch,collect,finishMaterial} from './craft256.js';
import {lots} from './layout252.js';
import {coreLayout,regionalLayout} from './regional-layout255.js';
import {liveHomes} from '../foundation/buildings.js';
import {visualPlan} from '../foundation/world-art-001a-villages.js';
const {cos,sin,PI}=Math;
const roofs=[[0x357682,0xb75938,0x5c784c,0x994847],[0x336a73,0x93513c,0x557447,0x405e80],[0x4b8c89,0xc65839,0x556b82,0x907349],[0x4e5e81,0x733e51,0x386069,0x885856]];
const plans=[['House_2','Blacksmith','House_1','Inn'],['House_1','House_2','Inn','Blacksmith'],['Inn','House_1','Blacksmith','House_2'],['Blacksmith','Inn','House_2','House_1']];
export async function cottages(scene,U){
 await collect('House_1 House_2 Inn Blacksmith Barrel WoodLog Bag_Open Window_2 Fence Plant_1 Flowers Crate BushBerries_1 MarketStand_1 Well TreeStump Bench_1 Bell_Tower Mill WallEntrance Hay Sawmill');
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
   const n=(i+Math.floor(i/4))%4,name=plans[region][n],stone=region===3;
   const h=Math.max(3.92,q.h)*(name==='Inn'?1.025:name==='Blacksmith'?.88:1);
   const style={roof:roofs[region][n],Wood:stone?0x563344:0x774131,Plaster:stone?0xdbb397:region===2?0xffdda1:0xffdeaf,Beige:0xf6d192,Stone:stone?0x746779:0xb68663,bow:.16+.12*(n%2)};
   const P=(u,v)=>[x+cos(a)*u+sin(a)*v,z+cos(a)*v-sin(a)*u];
   const box=(u,v,t,W,H,D,C,K)=>{const [X,Z]=P(u,v);beam(X,y+t,Z,W,H,D,C,a,K)};
   const add=(N,u,v,t,W,H,D,rot=0,st={})=>put(N,...P(u,v),W,H,D,a+rot,y+t,st);
   const depth=region===0?2.36:.55;
   box(0,0,-depth,w*.81,depth+.14,d*.78,stone?0x726875:0x926455);
   if(region===0&&i===0)for(let k=0;k<4;k++){
    box(0,0,-1.16+.25*k,w*.84,.215,d*.8,k%2?0x78615e:0x967465);
    box((k-1.5)*.99,d*.4,-1.48,.21,1.58,.23,0x684338)
   }
   put(name,x,z,w,h,d,a,y,style);
   // Front stoop on the known door axis. Keep the centre free of decoration.
   for(let l=0;l<2;l++)box(0,d*.42+l*.16,-.03,1.02+l*.15,.22-.08*l,.41,0xb38560);
   if(n===0||n===2){
    const u=(n===0?-1:1)*w*.26,v=-.052*d;
    box(u,v,h*.54,.47,h*.43,.5,stone?0x897580:0x9c5e47);
    for(let k=0;k<4;k++)box(u,v,h*.72+k*.27,.49,.055,.52,0xc18a6c);
    box(u,v,h*.965,.65,.16,.68,0x603e41);box(u,v,h*.965+.15,.48,.015,.51,0x3e3133)
   }
   if(n===1||n===3){
    for(const s of [-1,1])box(s*.82,d*.47,.055,.114,1.64,.114,0x794329);
    box(0,d*.43,1.66,1.98,.14,.81,style.roof,1);
    for(let k=0;k<7;k++)box((k-3)*.286,d*.43,1.81,.23,.05,.79,style.roof,1);
   }
   if(region===2||name==='House_1')add('Window_2',.235*w,.415*d,h*.43,.71,.79,.25);
   const side=i%2?1:-1;
   add('Barrel',side*w*.427,d*.43,0,.49,.71,.49,.31);
   if(stone)add('Crate',-side*w*.378,.43*d,0,.64,.59,.56,.14);
   else add('BushBerries_1',-side*w*.388,.422*d,0,.82,.83,.83);
   const [X,Z]=P(.73,d*.467);lantern(X,y+1.06,Z,.119);
   if(region===1||region===2)add('Fence',side*(w*.5+.37),-.22,0,2.38,.83,.13,PI/2);
   if(region===1||region===0)add('WoodLog',-side*w*.399,-.43*d,.02,.72,.72,1.03,PI/2);
   if(region===3){for(let k=0;k<4;k++)box(-side*.424*w,.026*d,k*.36,.34,.31,1.7,0x726578)}
   for(let k=0;k<4;k++){
    const u=side*(w*.49+.21),v=(k-1.5)*.51;
    add('Plant_1',u,v,0,.44,.47,.44,k);
    add('Flowers',u,v,.13,.43,.48,.42,k*.9,{all:[0xff815b,0xffc745,0xf5b3cc,0xe68c62][(k+i)%4],role:3})
   }
   for(let k=-5;k<=5;k++){
    const [X,Z]=P(k*w*.079,d*.516);
    prism(X,y+h*.48-.22*cos(k*.55),Z,.081,.136,.081,[0xffb431,0xff6242,0x82e8ce][(k+6)%3],0,6,6)
   }
   const mesh=flush(scene);mesh.userData.house={i,region,x,z};homes.push({mesh,i,region})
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
