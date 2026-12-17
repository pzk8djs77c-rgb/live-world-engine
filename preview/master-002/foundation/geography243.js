// Original world coordinates, shared by terrain, actors and observer.
export const bounds={"minX":-143,"maxX":145,"minZ":-132,"maxZ":105};
export const den=[76,-110],manor=[122,-53];
export const secretTrails=[[[49,-62],[56,-69],[57,-79],[60,-88],[65,-96],[71,-104],[76,-107]],[[78,-32],[87,-36],[94,-43],[104,-42],[112,-46],[118,-47],[122,-48]]];
const grades=[[null,4,5.2,6.6,7.1,6.7,6.4],[null,3.8,4.6,5.1,5.5,5.8,6]];
export function segmentDistance(x,z,p,q){const dx=q[0]-p[0],dz=q[1]-p[1],l2=dx*dx+dz*dz,t=l2?Math.max(0,Math.min(1,((x-p[0])*dx+(z-p[1])*dz)/l2)):0;return {d:Math.hypot(x-p[0]-t*dx,z-p[1]-t*dz),t}}

export function pathDistance(x,z,path){let d=Infinity;for(let i=1;i<path.length;i++)d=Math.min(d,segmentDistance(x,z,path[i-1],path[i]).d);return d}

export function distanceToTrade(x,z,paths){return Math.min(...paths.map(p=>pathDistance(x,z,p)))}

export function corridor(x,z,baseHeight){let best={d:Infinity,height:baseHeight,fade:0};for(let k=0;k<secretTrails.length;k++){const path=secretTrails[k],ys=grades[k];let length=0;for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]),{d,t}=segmentDistance(x,z,a,b);if(d<best.d){const from=ys[i-1]??ys[i],to=ys[i];best={d,height:from+(to-from)*t,fade:Math.min(1,(length+t*len)/10)}}length+=len}}return best}

export function affected(x,z){return Math.min(pathDistance(x,z,secretTrails[0]),pathDistance(x,z,secretTrails[1]),Math.hypot(x-den[0],z-den[1]),Math.hypot(x-manor[0],z-manor[1]))<22}

export function siteClearance(x,z){return Math.min(Math.hypot(x-den[0],z-den[1])-6.3,Math.hypot(x-manor[0],z-manor[1])-9.2,pathDistance(x,z,secretTrails[0])-1.9,pathDistance(x,z,secretTrails[1])-1.9)}
