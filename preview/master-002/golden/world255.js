// Canonical simulation metres -> Build 254 presentation -> canonical metres.
// Northern layout is unchanged. Widen lots locally around the two other villages.
import {project as north,unproject as reverse,roadLocal,lanesLocal,distance} from './layout252.js';
import {bounds,den,manor,secretTrails} from '../foundation/geography243.js';
import {expandedBounds,newTrails,expansionStops} from './expanse255.js';
import {edges} from '../foundation/roads230.js';
import {spurs} from '../foundation/routes230.js';
import {camp,trail} from '../foundation/grove242/path.js';
import {camps} from '../foundation/grove242/camps244.js';
import {sites} from '../foundation/world-art-001a-villages.js';
export const districts=sites;
export const fields=[[...den,7,6.4],[...manor,12,6],[-26,54,10,2.1],[81,-10,10,3.2],[38,-62,9,3.3],[23,-34,5,2.5],[-26,28,4,2.4],[...camp,3,1.9],...camps.map(q=>[...q,3,2.4])];
function stretch(x,z,inv){
 for(const site of sites.slice(1)){
  const s=Math.min(1,Math.max(0,(22-Math.abs(z-site.z))/10))*.6;
  const c=site.x-16,d=Math.abs(x-c),a=8*(inv?1+s:1);
  if(d>=20||!s)continue;
  const v=inv?8:8*(1+s);
  return c+Math.sign(x-c)*(d<a?d*v/a:v+(20-v)*(d-a)/(20-a))
 }
 return x
}
export function project(x,z){return north(stretch(x,z-87,false),z)}
export function unproject(x,z){const [u,v]=reverse(x,z);return [stretch(u,v-87,true),v]}
export function world(x,z){return project(x-16,z+87)}
export function local(x,z){const [u,v]=unproject(x,z);return [u+16,v-87]}
export const legacyLimits=[...world(bounds.minX,bounds.minZ),...world(bounds.maxX,bounds.maxZ)];
export const limits=[...world(expandedBounds.minX,expandedBounds.minZ),...world(expandedBounds.maxX,expandedBounds.maxZ)];
export const mark=(x,z,r=22,a=.32,p=.64)=>[...world(x,z),r,a,p];
export const stops={
 home:['Ивовый Брод',-6,1,29,.33,.79],bridge:['Каменный мост',5,6.25,18,.4,.7],farms:['Поля',-22,-3,26,.36,.83],
 lake:['Лунное озеро',-36,-70,38,.22,.71],gate:['Каменные врата',67,14,24,.24,.52],peaks:['Зубцы великана',49,-78,40,.5,.5],
 road:['Старый тракт',15.3,-60.65,14,-.38,.54],glade:['Оленья поляна',24,-49,15,.41,.53],ruins:['Руины святилища',23,-34,16,.21,.56],
 lodge:['Охотничья заимка',-26,30,22,.35,.61],crossing:['Южный мост',16,49,22,.94,.62],
 river:['Речная долина',-26,54,30,.38,.83],stone:['Каменный край',81,-10,32,.32,.88],
 den:['Ущелье оборотня',den[0],den[1]+1.5,17,.24,.39],manor:['Багряная усадьба',manor[0],manor[1]+1.65,27,.29,.45],...expansionStops
};
export const roads=edges.map(e=>e[2]);
export const villageLanes=sites.flatMap(({x,z})=>[[[x-6,z],[x+6,z]],[[x,z-5],[x,z+7]]]);
export const legacyTrails=[trail,...secretTrails,...spurs.slice(0,6),
 [[-26,54],[-34,60],[-53,61],[-68,51],[-76,25]],[[12,26],[14,34],[19,41],[19,49],[18,57],[29,65],[48,61],[60,47],[64,29],[67,14],[76,3],[81,-10]],
 [[-15,-49],[-16,-54],[-26,-57],[-38,-57],[-49,-62],[-57,-73],[-57,-86],[-50,-97]],
 [[-69,-24],[-72,-11],[-76,5],[-69,26],[-59,43],[-53,61]],
 [[-8,4.7],[-10,-10],[-15,-24],[-15,-49]],[[-13,26],[-36,26],[-59,43]],[[-38,-57],[-36,-65]],[[-13,14],[-22,3],[-22,-16]],
 [[14,-26],[27,-27]],[[66,-46],[76,-52],[88,-59]],...villageLanes];
export const trails=[...legacyTrails,...newTrails];
export function line(points){
 const out=[world(...points[0])];
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[u,v]=points[i],n=Math.ceil(Math.hypot(u-x,v-z)/.75);
  for(let j=1;j<=n;j++)out.push(world(x+(u-x)*j/n,z+(v-z)*j/n))
 }
 return out
}
export {distance}
