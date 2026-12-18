// A+: staged geographic expansion. Coordinates in legacy canonical units.
// Preserve the entire old rectangle and the simulation's existing world bounds.
// These are presentation exploration lands, not yet inhabited economy districts.
import {bounds as legacyBounds,segmentDistance} from '../foundation/geography243.js';
import {river,halfWidth} from '../foundation/land.js';
import {surface as oldSurface,shore as oldShore} from '../foundation/wilds245.js';
export {legacyBounds};
export const expandedBounds=Object.freeze({
 minX:legacyBounds.minX-80,maxX:legacyBounds.maxX+80,
 minZ:legacyBounds.minZ-70,maxZ:legacyBounds.maxZ+70
});
export const envelope=Object.freeze({minX:legacyBounds.minX-144,maxX:legacyBounds.maxX+144,minZ:legacyBounds.minZ-118.5,maxZ:legacyBounds.maxZ+118.5});
export const area=b=>(b.maxX-b.minX)*(b.maxZ-b.minZ);
const {min,max,sin,cos,hypot,exp,abs}=Math;
const clamp=t=>max(0,min(1,t));
const smooth=t=>(t=clamp(t),t*t*(3-2*t));
export const outside=(x,z)=>max(0,legacyBounds.minX-x,x-legacyBounds.maxX,legacyBounds.minZ-z,z-legacyBounds.maxZ);
export const newTrails=[
 [[-76,25],[-101,23],[-126,18],[-143,14],[-166,7],[-190,0],[-208,-18]],
 [[-50,-97],[-73,-113],[-97,-129],[-117,-146],[-133,-167],[-153,-183]],
 [[49,-62],[49,-78],[68,-100],[98,-122],[121,-137],[152,-155],[178,-177]],
 [[88,-59],[112,-65],[138,-76],[165,-89],[192,-105],[210,-127]],
 [[-53,61],[-75,85],[-91,104],[-108,121],[-135,140],[-162,155],[-189,157]],
 [[81,-10],[101,10],[123,39],[146,62],[164,87],[182,112],[205,145]]
];
export const expansionStops={
 west:['Западные предгорья',-190,0,35,.38,.76],
 forest:['Северная чаща',-153,-183,32,.32,.72],
 ridge:['Дальние горы',178,-177,38,.44,.67],
 east:['Восточные пустоши',210,-127,32,.32,.71],
 south:['Южные луга',-189,157,34,.4,.76],
 valley:['Дальняя долина',205,145,35,.36,.78]
};
// Proposed future reservations only: no castle, mage tower, magic or dragon yet.
export const reservations=[
 {key:'castle',x:-190,z:0,radius:20},
 {key:'enchanted-forest',x:-153,z:-183,radius:24},
 {key:'dragon-approach',x:178,z:-177,radius:20},
 {key:'wizard-country',x:205,z:145,radius:20}
];
const bell=(x,z,a,b,w,h)=>exp(-(((x-a)/w)**2+((z-b)/h)**2));
export function shore(x,z){
 // Preserve original river and lake; beyond old bounds extend the main river.
 return outside(x,z)===0?oldShore(x,z):abs(x-river(z))-halfWidth(z);
}
function hills(x,z){
 const wave=2.8+1.25*sin(x*.047+z*.035)+.9*cos(x*.075-z*.051)+.44*sin(x*.18+z*.13);
 return max(.7,wave+11*bell(x,z,-198,-81,35,43)+17*bell(x,z,190,-186,37,29)
  +8*bell(x,z,-200,23,26,34)+6*bell(x,z,205,118,29,39)
  +5*bell(x,z,-108,155,42,19)+4*bell(x,z,-147,-184,40,28));
}
function natural(x,z){
 const bank=shore(x,z),h=hills(x,z);
 return bank<0?max(-1.3,bank*.83):.34+(h-.34)*smooth(bank/5);
}
function blendedHeight(x,z){
 const d=outside(x,z);
 if(d<=5)return oldSurface(x,z);
 const cx=min(legacyBounds.maxX+5,max(legacyBounds.minX-5,x));
 const cz=min(legacyBounds.maxZ+5,max(legacyBounds.minZ-5,z));
 const legacy=oldSurface(cx,cz),h=natural(x,z);
 return legacy+(h-legacy)*smooth((d-5)/38);
}
// Cache segment elevations once, not for each streamed vertex.
const grades=newTrails.flatMap(path=>path.slice(1).map((b,i)=>{
 const a=path[i];return {a,b,A:blendedHeight(...a),B:blendedHeight(...b)};
}));
export function extensionHeight(x,z){
 const d=outside(x,z);
 if(d<=5)return oldSurface(x,z);
 let y=blendedHeight(x,z),best=Infinity,grade=y;
 for(const {a,b,A,B} of grades){
  if(x<min(a[0],b[0])-7||x>max(a[0],b[0])+7||z<min(a[1],b[1])-7||z>max(a[1],b[1])+7)continue;
  const {d:dist,t}=segmentDistance(x,z,a,b);
  if(dist<best){best=dist;grade=A+(B-A)*t}
 }
 if(best<7&&shore(x,z)>1.5)y+=(grade-y)*(1-smooth(best/7))*smooth((d-5)/8);
 return y;
}
