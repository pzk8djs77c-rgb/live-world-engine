import {surface} from '../wilds243.js';
import {manor,secretTrails} from '../geography243.js';
const {sin,cos,PI}=Math;
export function estate(A,t,day,state,mode='all'){
 const {base,orb,post,cone,box,human,lit}=A;
 const slate=0x342c47,stone=0x726079,rose=0xe07756;
 if(mode!=='dynamic'){
 base(...manor);box(0,1.52,0,5.75,4.27,3,stone);
 for(let i=0;i<2;i++)box(0,4.26,i?-.91:.91,6.11,.24,2.77,slate,i?-.83:.83);
 for(const j of [-1,1]){
  post(j*2.67,2.1,1,.91,5.79,.837,0x64566e);
  for(let i=0;i<3;i++)post(j*2.67,1.95+i*1.49,1,.926,.16,.87,slate);
  cone(j*2.67,6.39,1,1.22,3.2,1.21,slate);
  lit(j*2.67,8,1,.068,.15,.077,rose);
  for(const x of [1.32,2.67])for(let i=0;i<2;i++){
   const y=1.14+1.69*i,z=x>2?1.82:1.55;
   box(j*x,y,z,.51,1.17,.132,slate);
   for(const a of [-1,1])lit(j*x+.1*a,y,z+.065,.072,.46,.046,state.night?rose:0x603954)
  }
  for(let i=0;i<4;i++){
   const x=j*(2.4+.42*sin(i)),z=2.74+i*.91;
   post(x,.14,z,.27,.87,.23,0x807681,0,0,.18*sin(i));
   box(x,.66,z,.073,.48,.082,slate);box(x,.72,z,.27,.073,.082,slate);
   orb(x+.28,.02,z,.38,.31,.39,0x35413b);
   post(x-.32,.17,z,.039,.41,.039,0xf6cb8c);lit(x-.32,.398,z,.047,.093,.051,0xff9836)
  }
 }
 box(0,1.04,1.553,1.3,2.29,.21,0x321f32);
 orb(0,3.34,1.554,.57,.58,.106,slate);lit(0,3.34,1.67,.43,.43,.034,0xb93954);
 for(let j=0;j<4;j++)box(0,3.34,1.713,.04,.89,.028,slate,0,0,j*PI/4);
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