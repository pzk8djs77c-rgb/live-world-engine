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
// Join settlement axes through the actual openings. Keep deck data intact.
export const roads=edges.map(e=>e[2].slice());
roads[0]=[...roads[0].slice(0,roads[0].findIndex(([x])=>x>87.5)),[88,-3],[88,-10],[81,-10]];
roads[2][1]=[-12,6.37];roads[2].splice(-2,0,[-26,44]);
export const villageLanes=sites.flatMap(({x,z})=>[[[x-6,z],[x+6,z]],[[x,z-5],[x,z+7]]]);
export const legacyTrails=[trail,...secretTrails,...spurs.slice(0,6),
 [[-26,54],[-32,54],[-37,60],[-53,61],[-68,51],[-76,25]],[[14,2],[13,13],[12,26],[14,34],[17,42]],
 [[-15,-49],[-16,-54],[-26,-57],[-38,-57],[-49,-62],[-57,-73],[-60,-78],[-53,-82],[-60,-86],[-52,-91],[-57,-94],[-50,-97]],
 [[-69,-24],[-72,-11],[-76,5],[-69,26],[-59,43],[-53,61]],
 [[-8,4.7],[-6.9,1],[-6.97,-3.3],[-5.46,-6.27],[-5.71,-10.34],[-9.98,-12],[-10.22,-16.55],[-10,-22.87],[-15,-24],[-15,-49]],[[-13,26],[-36,26],[-59,43]],[[-38,-57],[-36,-60.5]],[[-13,14],[-19.45,3],[-18.12,-6.2],[-19.47,-13.21],[-22,-16]],
 [[14,-26],[27,-27]],[[66,-46],[76,-52],[88,-59]],...villageLanes];
const climbs=newTrails.map(p=>p.slice());
climbs[0].splice(2,1,[-120,13],[-133,20],[-130,11]);
climbs[1].splice(1,0,[-61,-96],[-56,-103],[-69,-103]);
climbs[2].splice(2,0,[57,-83],[52,-89],[63,-92]);
climbs[3].splice(1,1,[104,-60],[104,-67],[115,-64],[119,-70],[127,-68]);
climbs[5].splice(1,0,[81,-3],[90,1]);
climbs[5].splice(4,0,[113,17],[108,23],[119,25],[114,30]);
export const trails=[...legacyTrails,...climbs];
// End the two northern spurs on the outside of the original clearings.
trails[3]=[[30,-60],[23,-60],[20.5,-60],[20,-62]];
trails[8]=[[17,-55],[21,-52],[24,-49]];
export function line(points){
 const out=[world(...points[0])];
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[u,v]=points[i],n=Math.ceil(Math.hypot(u-x,v-z)/.75);
  for(let j=1;j<=n;j++)out.push(world(x+(u-x)*j/n,z+(v-z)*j/n))
 }
 return out
}
export {distance}
