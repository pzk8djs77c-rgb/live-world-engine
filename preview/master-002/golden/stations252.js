import {project,lots,distance,projectPath,roadLocal,lanesLocal} from './layout252.js';
import {jobs} from '../foundation/grove242/village.js';
export const center=project(22,25);
export const market=project(22,30.1);
export const styles=[
 {RoofTiles:0x407b89,Plaster:0xe4cc9d,Wood:0x754133},
 {RoofTiles:0x8c5847,Plaster:0xe8c69b,Wood:0x79513a},
 {RoofTiles:0x5b7460,Plaster:0xe7d8ac,Wood:0x654738},
 {RoofTiles:0x596d83,Plaster:0xd9c19a,Wood:0x80563c}
];
export const modelNames=['House_1','Cauldron','Bench_1','Barrel','Fence','Rock_Moss_1','BushBerries_1','Plant_1','Flowers','PineTree_4','TreeStump','WoodLog','Crate','Window_2'];
export function stationLayout(way){
 const roads=[{p:projectPath(roadLocal),r:1.04},{p:way,r:.69},...lanesLocal.map(p=>({p:projectPath(p),r:.70}))];
 const out=[];
 const safe=(x,z,w,d)=>{
  const radius=Math.hypot(w,d)*.5;
  if(roads.some(q=>distance(x,z,q.p)<q.r+radius+.12))return false;
  if(lots.some(q=>Math.abs(x-q.x)<2.1+w*.5&&Math.abs(z-q.z)<2.16+d*.5))return false;
  if(out.some(q=>Math.hypot(x-q.x,z-q.z)<radius+Math.hypot(q.w,q.d)*.5+.13))return false;
  return true;
 };
 // Existing planner's actual work target; no change to residents or jobs.
 const target=k=>project(jobs[k].target[0]+22,jobs[k].target[1]+25);
 function add(k,n,dx,dz,w,h,d,rot=0,tint=null){
  const [X,Z]=target(k);
  // Try the proposed offset, then a short deterministic search around it.
  for(const [u,v] of [[0,0],[.35,0],[-.35,0],[0,.35],[0,-.35],[.7,0],[-.7,0],[0,.7],[0,-.7],[.7,.7],[-.7,-.7]]){
   const x=X+dx+u,z=Z+dz+v;
   if(safe(x,z,w,d)){out.push({k,n,x,z,w,h,d,rot,tint});return}
  }
 }
 add('wood',10,0,-.5,.63,.54,.63);
 add('wood',11,-1.05,-.85,.95,.58,.7,1.3);
 add('wood',11,-1.05,.55,.92,.4,.65,.25);
 add('craft',2,0,0,1.25,.78,.62,Math.PI*.5);
 add('craft',11,1.0,1.0,.95,.42,.6,.4);
 add('repair',12,0,0,.68,.64,.68);
 add('repair',12,.95,.25,.58,.57,.58);
 add('haul',12,-.55,0,.77,.71,.77);
 add('haul',12,-1.3,-.4,.61,.62,.61);
 add('herb',7,0,0,.48,.52,.45,.5);
 add('herb',7,-.82,-.4,.48,.47,.45,1.2);
 add('herb',8,.65,-.65,.42,.53,.42,0,0xd3a5cc);
 add('herb',8,-.4,1.0,.42,.48,.42,1.1,0xf6d688);
 add('field',7,-.5,-.35,.47,.42,.47);
 add('field',7,-1.1,-.35,.47,.46,.47,1.2);
 add('field',7,-.5,-1.1,.47,.42,.47);
 add('field',7,-1.1,-1.1,.47,.46,.47);
 add('market',12,0,0,.67,.64,.67);
 add('market',3,-.9,.25,.64,.83,.64);
 add('market',12,-.7,-.85,.62,.58,.62);
 add('bake',12,-.55,-.35,.7,.62,.7);
 add('sew',2,.15,-.4,1.14,.72,.56);
 add('water',3,.5,.5,.65,.82,.65);
 return out;
}
