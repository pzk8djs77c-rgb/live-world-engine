import * as T from './vendor/three.module.min.js';
import {Batch} from './geometry.js';
import {ground} from './land.js';
import {farmLots,yard} from './live-layout.js';
import {seeded} from './paint.js';

// Visual representation of the simulation's farm count and public stockpiles.
// No invented production, independent inventories or mutations to saved state.
export function economyLayer(scene,materials,look){
 const fields=[],stacks={food:[],wood:[]};
 function field(i){
  const [x,z,w,d]=farmLots[i],group=new T.Group(),b=new Batch(group,materials),rnd=seeded(912+i*51);
  const p=(X,Z)=>[X,ground(X,Z)+.035,Z];
  for(let row=0;row<5;row++){let X=x-w/2+row*w/5;for(let j=0;j<8;j++){
    let Z=z-d/2+j*d/8,xx=X+w/10,zz=Z+d/16;
    b.face([p(X,Z),p(X+w/5,Z),p(X+w/5,Z+d/8),p(X,Z+d/8)],[[0,0],[1,0],[1,1],[0,1]],'flag',row%2?'#9b7954':'#ae895b');
    let h=.27+rnd()*.23,yy=ground(xx,zz);
    for(let n=0;n<4;n++){
      const cx=xx+(n%2-.5)*.24,cz=zz+(Math.floor(n/2)-.5)*.20;
      b.put('tuft','grain',look.crop,cx,yy+h*.53,cz,.17,h*1.4,.15,[0,rnd()*6,-.13]);
      b.put('rock','grain','#f3cb62',cx+.035,yy+h*1.16,cz,.055,.16,.062,[0,0,-.17]);
    }
    b.put('tuft','grain',j%3?look.crop:'#ebc764',xx,yy+h*.45,zz,.13,h,.15,[0,rnd(),-.17]);
    b.put('rock','grain','#e5bd64',xx+h*.11,yy+h*.91,zz,.059,.13,.06,[0,0,-.24]);
  }}
  b.flush();scene.add(group);return group;
 }
 const [x,z,w,d]=yard,b=new Batch(scene,materials);
 const p=(X,Z)=>[X,ground(X,Z)+.04,Z];
 b.face([p(x-w/2,z-d/2),p(x+w/2,z-d/2),p(x+w/2,z+d/2),p(x-w/2,z+d/2)],[[0,0],[1,0],[1,1],[0,1]],'flag','#c2a57d');
 // Fixed working bench and tool rack in the builder's yard.
 const yy=ground(x,z);b.put('box','solid','#946744',x,yy+.56,z-.65,1.35,.15,.45);
 for(let side of [-1,1])b.put('box','solid','#76543d',x+side*.52,yy+.28,z-.65,.13,.56,.30);
 b.flush();
 for(let kind of ['food','wood'])for(let i=0;i<8;i++){
   let group=new T.Group(),b=new Batch(group,materials),X=x+(kind==='food'?-0.72:.72)+(i%2-.5)*.37,Z=z+.18+(Math.floor(i/2)%2)*.38,Y=ground(X,Z)+.18+Math.floor(i/4)*.36;
   if(kind==='food'){b.put('box','solid','#ae8050',X,Y,Z,.32,.34,.32);b.put('box','solid','#76543d',X,Y+.11,Z,.35,.045,.35);b.put('box','solid','#76543d',X,Y-.11,Z,.35,.045,.35)}
   else{for(let j=0;j<3;j++)b.put('log','solid','#8e6945',X+(j-1)*.095,Y,Z,.065,.37,.065,[Math.PI/2,0,0])}
   b.flush();group.visible=false;scene.add(group);stacks[kind].push(group);
 }
 let previous='';
 return s=>{let n=Math.max(0,Math.min(farmLots.length,Math.floor(s.farms)||0)),food=Math.max(0,Math.min(8,Math.ceil((Number(s.food)||0)/40))),wood=Math.max(0,Math.min(8,Math.ceil((Number(s.wood)||0)/25))),key=[n,food,wood].join(':');
 if(key===previous)return {changed:false,farms:n,food,wood};
 previous=key;for(let i=0;i<n;i++){if(!fields[i])fields[i]=field(i);fields[i].visible=true}for(let i=n;i<fields.length;i++)fields[i].visible=false;
 for(let [kind,count] of [['food',food],['wood',wood]])stacks[kind].forEach((g,i)=>g.visible=i<count);
 return {changed:true,farms:n,food,wood};
 }
}
