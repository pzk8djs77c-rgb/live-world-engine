import {surface} from '../wilds243.js';
import {manor,secretTrails} from '../geography243.js';
const {sin,cos,PI}=Math;
export function estate(A,t,day,state,mode='all'){
 const {base,orb,post,cone,box,human,lit}=A;
 const slate=0x342c47,stone=0x726079,rose=0xe07756;
 if(mode!=='dynamic'&&state.night){
  base(...manor);
  for(const side of [-1,1])for(const y of [1.45,3.29]){
   lit(side*1.52,y,1.646,.15,.25,.024,0xb05b48);
  }
 }
 if(mode==='static'||!state.night)return;
 const visit=day%3===2,p=visit?[[manor[0],manor[1]+2],...secretTrails[1].slice(-4).reverse()]:[[manor[0],manor[1]+2],[manor[0],manor[1]+4],[manor[0]+1.91,manor[1]+5],[manor[0]+1.91,manor[1]+5],[manor[0]-1,manor[1]+3]];
 const f=Math.max(0,Math.min(1,(t-32)/26)),d=4*(1-Math.abs(2*f-1)),i=Math.min(3,Math.floor(d)),u=d-i;
 const [x,z]=p[i],[dx,dz]=[p[i+1][0]-x,p[i+1][1]-z];
 state.vampire={x:x+dx*u,z:z+dz*u,goal:visit?'Ночной обход усадьбы':'Хранитель склепа'};
 base(state.vampire.x,state.vampire.z,Math.atan2(dx,dz)+(f>.5?PI:0));
 human(0x581331,t,!!(dx||dz),2);
 box(.279,.44,.1,.041,.88,.041,0xc0ad89);lit(.279,.94,.1,.062,.1,.059,0xe83963)
}