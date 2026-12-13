// Live presentation adapter; never mutates simulation or saved state.
export const extraHomes=[[-16,0,2.7,2.35,2.5,0.2,"#f4c9a4","#77958c"],[-16,-5,2.8,2.55,2.6,-0.19,"#efdcaf","#598b7d"],[-16,-10.5,2.7,2.4,2.5,0.13,"#edc3a9","#77958c"],[-12.5,-15,2.8,2.6,2.7,-0.2,"#e7d2ab","#6d967a"],[-16.7,-16,2.9,2.6,2.5,0.12,"#ffd9b5","#578b82"],[-12.5,-20.4,2.8,2.5,2.7,0.18,"#e8c3ad","#749055"],[-7,-21,2.9,2.7,2.6,-0.28,"#ffd9ad","#4d827d"],[-3.1,-16.8,2.5,2.5,2.5,0.15,"#edc3a9","#7c9a83"]];
// Compact agricultural terraces west of the residential district.
export const farmLots=Array.from({length:10},(_,i)=>[-23.8+(i%2)*3.2,3-Math.floor(i/2)*4.5,2.4,3.2]);
export const yard=[-17.8,7.3,2.4,2.2];
export function inFarm(x,z,pad=0){return farmLots.some(([a,b,w,d])=>Math.abs(x-a)<w/2+pad&&Math.abs(z-b)<d/2+pad)}
export function door(h){let [x,z,w,hh,d,a]=h,front=d/2+.92;return [x+Math.sin(a)*front,z+Math.cos(a)*front]}
export function inLot(x,z,h,pad=.42){let [a,b,w,hh,d,t]=h,X=x-a,Z=z-b,c=Math.cos(t),s=Math.sin(t);return Math.abs(X*c-Z*s)<w/2+pad&&Math.abs(X*s+Z*c)<d/2+pad}
export function navGrid(lots,ground,river,halfWidth){
 const W=55,H=59,step=.7,x0=-29.4,z0=-26;
 const clear=(x,z)=>x<river(z)-halfWidth(z)-.40&&ground(x,z)>.25&&!lots.some(h=>inLot(x,z,h))&&!(Math.abs(x+7.2)<1.45&&Math.abs(z+10.3)<1.45);
 const pts=Array.from({length:W*H},(_,i)=>{let x=x0+i%W*step,z=z0+Math.floor(i/W)*step;return {x,z,open:clear(x,z)}});
 function closest(x,z){let idx=-1,d=Infinity;for(let i=0;i<pts.length;i++){let p=pts[i];if(!p.open)continue;let q=(p.x-x)**2+(p.z-z)**2;if(q<d){d=q;idx=i}}return idx}
 function route(a,b){let from=closest(...a),to=closest(...b);if(from<0||to<0)return [];let prev=new Int32Array(pts.length).fill(-1),q=[from];prev[from]=from;for(let k=0;k<q.length&&prev[to]<0;k++){let i=q[k],c=i%W,r=Math.floor(i/W);for(let n of [c?i-1:-1,c<W-1?i+1:-1,r?i-W:-1,r<H-1?i+W:-1])if(n>=0&&pts[n].open&&prev[n]<0){let a=pts[i],b=pts[n];if(!clear((a.x+b.x)/2,(a.z+b.z)/2))continue;prev[n]=i;q.push(n)}}if(prev[to]<0)return [pts[from]].map(p=>[p.x,p.z]);let path=[];for(let i=to;;i=prev[i]){path.push(pts[i]);if(i===from)break}return path.reverse().map(p=>[p.x,p.z])}
 return {route,closest,pts,clear}
}
export function targetFor(p,lots,phase,farmCount=1){let h=lots[p.home]??lots[0],home=h?door(h):[-4,5],i=Math.abs(p.id),a=p.activity??p.plan??'work';
 if(p.inside||phase==='night'||phase==='morning'||['sleep','morning','rest','care','learn','play'].includes(a))return [home[0]+(i%3-1)*.25,home[1]+(i%2)*.24];
 if(a==='social'||a==='campaign'||phase==='evening')return [-2.8+(i%7)*.35,4.7+(i%3)*.35];
 if(a==='explore')return [-18+(i%4)*.5,-12+(i%5)*.8];
 if(p.job==='фермер'){let n=Math.max(1,Math.min(farmLots.length,Math.floor(farmCount)||1)),[x,z,w,d]=farmLots[i%n];return [x+(i%3-1)*.52,z+d/2+.48+(i%2)*.28]}
 if(p.job==='лесоруб')return [-19+(i%3)*.45,-8+(i%8)*1.1];
 if(p.job==='строитель')return [yard[0]+(i%3-1)*.6,yard[1]+1.8];
 return [-1.4+(i%4)*.36,4.8+(i%3)*.32]
}
export function advance(r,dt,speed=2.9){let budget=Math.max(0,dt)*speed,moved=0;while(r.i<r.path.length&&budget>0){let [x,z]=r.path[r.i],dx=x-r.x,dz=z-r.z,d=Math.hypot(dx,dz);if(d<1e-5){r.i++;continue}let v=Math.min(d,budget);r.x+=dx*v/d;r.z+=dz*v/d;r.yaw=Math.atan2(dx,dz);budget-=v;moved+=v;if(v>=d-1e-5)r.i++}return moved}
