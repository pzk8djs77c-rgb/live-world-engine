import {findSite,legal} from './placement270.js';
import * as T from '../foundation/vendor/three.module.min.js';
import {shelter} from '../foundation/grove242/shelter244.js';
import {camp} from '../foundation/grove242/path.js';
import {camps} from '../foundation/grove242/camps244.js';
import {farmLots} from '../foundation/live-layout.js';
import {world,stops} from './world255.js';
import {floor,deckSegments,waterLevel} from './terrain255.js';
import {rng} from './land252.js';
import {batch,collect,finishMaterial} from './craft256.js';
import {track,parchment} from './parchment256.js';
const {sin,cos,hypot,atan2,PI,min,max}=Math;
export async function landmarks(scene,U,trees,{envFlags=null,envPines=null,dracula=false,shrine266=false}={}){
 parchment();
 await collect('Rock_Moss_1 Column Column_Broken Column_Broken2 Bonfire_Lit Bench_1 Crate WoodLog Cart Hay Barrel Fence House_1 Window_2 BirchTree_Dead_1 Willow_1 BushBerries_1 Plant_1 Flowers PineTree_4 CommonTree_3 MarketStand_1 Sawmill Bag_Open');
 const {put,prism,beam,lantern,flush,dot,ids}=batch(finishMaterial(U)),rand=rng(4810),groups=[],plots=[];
 const mute={rocks:!!envFlags?.rocks,gates:!!envFlags?.gates,pines:!!envFlags?.pines};
 function zone(key,x,z){
  const g=new T.Group();scene.add(g);groups.push({key,g,x,z});return g
 }
 // Irregular, bevelled strata. Layered crowns vary by frost line and substrate.
 // PRNG-safe: always consumes identical rand() sequence even when emit=false.
 function stone(x,y,z,r,h,d,tint,moss=false,emit=true){
  const summit=h>3.9&&r>1.12;
  const n=7,a0=rand()*6.28,offset=rand()*.32-.16;
  let last;
  for(let j=0;j<4;j++){
   const ring=[],R=(summit?[1.38,1.16,.54,.11]:[.72,1,.82,.43])[j];
   for(let k=0;k<n;k++){
    const a=6.283*k/n+a0,w=R*(.79+.41*rand());
    const rY=rand(),rL=rand();
    if(emit)ring.push(dot(x+(w*cos(a)+offset*j*.43)*r,y+h*([-.31,.26,.81,1][j]+rY*.128),z+sin(a)*d*w,summit&&j===3&&y>12?0xdee3e6:j===3&&moss?0x859844:tint,.61+.143*j+rL*.11,j===3&&moss?3:0));
   }
   if(emit&&j)for(let k=0;k<n;k++){const l=(k+1)%n;ids.push(last[k],ring[k],last[l],last[l],ring[k],ring[l])}
   last=ring
  }
  if(emit)for(let k=1;k<n-1;k++)ids.push(last[0],last[k+1],last[k])
 }
 function garland(x,y,z,length=1.2,c=0x78913b){
  for(let k=0;k<8;k++){
   const X=x+.09*sin(k*1.6),Z=z+.042*cos(k*1.34);
   prism(X,y-k*length*.119,Z,.134,.18,.087,k%3?c:0x5d733e,k,3,5,.24,.1*cos(k));
   if(k%3===0)prism(X+.08,y-k*length*.119,Z+.06,.048,.075,.05,0xd66f4c,0,0,5)
  }
 }
 const crowns=new Map();
 function grove(x,z,w,h,pine=false){
  const y=floor(x,z),key=Math.floor(x/16)+100*Math.floor(z/16);
  if(!crowns.has(key))crowns.set(key,[]);
  const c=crowns.get(key),a=rand()*6.28,colour=pine?0x38836b:x>100?0x749d50:0x84b95f;
  if(mute.pines&&pine&&envPines){envPines.push({x,z,w,h});return}
  prism(x,y-.34,z,h*.045,h*.55,h*.048,0x70412f,0,5,7,.38);
  if(pine)c.push([x,y+.16,z,w*1.41,h,0,colour,.021]);
  for(let k=0;k<6;k++){
   const t=k*1.257+a,r=k===5?0:w*(pine?.16:.23);
   c.push([x+r*cos(t),y+h*(pine?.15:k===5?.46:.27+.076*sin(t*4.)),z+r*sin(t),
    w*(pine?.83:.91),h*(pine?.55+.116*cos(t*3.):.63),pine?1:2+k%2,colour,.026]);
  }
 }
 function yard(x,z,r,count){
  for(let k=0;k<count;k++){
   const a=k*2.39,w=.65+rand()*.45,X=x+r*cos(a)*w,Z=z+r*sin(a)*w,y=floor(X,Z);
   if(!legal(X,Z,k%4<2?.61:.24,track))continue;
   if(k%4===0)put('BushBerries_1',X,Z,1.15,.84,1.14,k,y-.1);
   else if(k%4===1)stone(X,y-.04,Z,.59,.56,.47,0x897e70,true);
   else put(k%2?'Flowers':'Plant_1',X,Z,.6,.51,.63,a,y-.06,k%2?{all:0xff9f69}:{})
  }
 }
 // The three surveyed decks. Rails move with the profile rather than span bank to bank.
 const spans=[];
 for(const {a,b} of deckSegments()){
  const end=spans.at(-1)?.at(-1);
  if(!end||hypot(end[0]-a[0],end[2]-a[2])>.001)spans.push([a]);
  spans.at(-1).push(b)
 }
 for(const [id,p] of spans.entries()){
  const [u,,v]=p[Math.floor(p.length/2)],group=zone('span'+id,u,v),arched=id===2;
  for(let i=0;i<p.length;i++){
   const [x,y,z]=p[i],q=p[max(i-1,0)],t=p[min(p.length-1,i+1)],a=atan2(t[0]-q[0],t[2]-q[2]),len=hypot(t[0]-q[0],t[2]-q[2])*(i===0||i===p.length-1?1:.5);
   const slope=(t[1]-q[1])/len*(i===0||i===p.length-1?1:.5);
   beam(x,y-.154,z,2.25,.182,len*.958,arched?(i%2?0xa38572:0xb89c84):(i%2?0x985e3a:0xb57646),a,5,slope);
   for(const side of [-1,1]){
    const X=x+side*1.034*cos(a),Z=z-side*1.034*sin(a);
    beam(X,y-.33,Z,.22,.52,len*1.07,arched?0x7d6870:0x714734,a,5,slope);
    beam(X,y+.67,Z,.155,.132,len*1.09,0x75422d,a,5,slope);
    beam(X,y+.29,Z,.08,.08,len*1.08,0x854c36,a,5,slope);
    if(i%Math.ceil(p.length/6)===0||i===p.length-1){
     const R=arched?.24:.165;
     prism(X,-.55,Z,R,y+1.43,R,arched?0x927c74:0x664131,a,0,6);
     prism(X,y+.76,Z,R+.058,.13,R+.058,0xae835b,a,0,6);
     if(i===0||i===p.length-1)lantern(X,y+.89,Z,.17);
     else if(arched)garland(X+side*.19*cos(a),y+.37,Z-side*.19*sin(a),.92)
    }
   }
  }
  for(const [x,y,z] of [p[0],p.at(-1)])yard(x,z,3.8,14);
  flush(group)
 }
 // Signposts stand on the nearest free verge, clear of the swept road.
 for(const [u,v,angle] of [[-12,6,.83],[14,2,-.63],[14,-26,.46],[30,-60,-.81],[49,-62,1.2],[-13,26,-.77],[-26,48,.58],[67,14,.62],[78,-32,.12],[-50,-97,-.66],[88,-59,.63],[17,42,.61],[81,-4,.71]]){
  const spot=findSite(...world(u,v),.97,track,.39);if(!spot)continue;
  const [x,z]=spot,y=floor(x,z),g=zone('sign',x,z);
  beam(x,y-.145,z,.152,2.389,.155,0x684031,angle);
  for(const s of [-1,1]){
   const h=y+1.443+.329*s;
   beam(x+.316*s*cos(angle),h,z-.316*s*sin(angle),1.162,.258,.139,s<0?0x376b61:0x9c5031,angle);
   const p=(a,b)=>dot(x+s*a*cos(angle),h+b,z-s*a*sin(angle),0xffbd66);
   ids.push(p(.87,0),p(1.151,.123),p(.87,.259));
   for(let j=0;j<3;j++)beam(x+s*.203*j*cos(angle)+.086*sin(angle),h+.101,z-s*.203*j*sin(angle)+.086*cos(angle),.139,.053,.042,0xffd686,angle)
  }
  lantern(x,y+2.214,z,.142);flush(g)
 }
 const [gx,gz]=world(67,14),gy=floor(gx,gz),gate=zone('gate',gx,gz);
 for(const side of [-1,1]){
  const X=gx+side*5;
  stone(X,floor(X,gz)-.26,gz,2.31,gy+2.55-floor(X,gz),2.02,0x706773,true,!mute.gates);
  for(let k=0;k<7;k++){
   const x=X+side*(1.55+rand()*2.9),z=gz-3+rand()*6;
   stone(x,floor(x,z)-.17,z,.92+rand(),1.1+3.1*rand(),1.52,0x7f7783,true,!mute.gates)
  }
  grove(X+side*1.59,gz-2.65,4.2,8,true);
  if(!mute.gates)lantern(X-side*1.1,gy+1.94,gz+1.35,.245);
 }
 for(let i=0;i<15;i++){
  const a=i/14*PI,x=gx+4.9*cos(a),z=gz+.43*sin(a*2),y=gy+1.01+5.25*sin(a);
  stone(x,y-.7,z,1.27,1.64,1.5,i%2?0x94877c:0x807980,true,!mute.gates);
  if(!mute.gates&&i%3===1)garland(x+.16,y+.58,z+1.14,1.43);
  if(!mute.gates&&i>4&&i<10)put('Plant_1',x,z,.88,.72,.82,i,y+.95);
 }
 yard(gx,gz,7,30);flush(gate);
 const [rx,rz]=world(23,-34),ruins=zone('ruins',rx,rz);
 for(const [x,z,n,h] of [[-2,-1,'Column',3.3],[2,-1,'Column_Broken',2.24],[-2,2,'Column_Broken2',1.25],[2,2,'Column_Broken',2.05],[0,-2.8,'Column_Broken2',.85]]){
  const [X,Z]=world(23+x,-34+z),y=floor(X,Z);
  put(n,X,Z,1.06,h,1.06,.16*x,y-.13,{all:0xb9a68c});
  garland(X-.17,y+h*.94,Z+.36,h*.67);stone(X-.54,y,Z,.48,.42,.55,0xa59c8d,true)
 }
 for(let j=0;j<18;j++){
  const a=j*6.283/18,x=rx+cos(a)*1.8,z=rz+sin(a)*1.8;
  beam(x,floor(x,z)-.125,z,.56,.18,.33,0xbe9d70,-a)
 }
 const altar=floor(rx,rz);
 for(let j=0;j<3;j++)prism(rx,altar+j*.22,rz,1.04-.21*j,.22,1.04-.21*j,0xb89f78,.2);
 lantern(rx,altar+.66,rz,.31);grove(rx-3.98,rz-3,4,6);yard(rx,rz,4,28);flush(ruins);
 for(const [i,p] of [camp,...camps].entries()){
  const site=findSite(...world(...p),1.79,track,.33,12);
  if(!site)continue;
  const [x,z]=site,q=zone('camp-'+i,x,z),m=shelter(q,p,i);
  m.position.set(x,floor(x,z),z);m.layers.set(0);m.castShadow=true;
  const dir=legal(x+1.94,z,.77,track)?1:-1,X=x+dir*1.94,y=floor(X,z);
  (scene.userData.campFires??=[]).push([X,z]);
  put('Bonfire_Lit',X,z,.94,.86,.92,0,y,{Orange:0xff9827});
  for(let j=0;j<11;j++)stone(X+.57*cos(.571*j),y-.032,z+.54*sin(.571*j),.18,.19,.15,0x766963);
  put('Crate',x-dir*1.42,z+.82,.68,.62,.65,.35);put('Bag_Open',x-dir*1.64,z+1.66,.47,.71,.46,.74);
  put('WoodLog',X,z+1.27,1.3,.51,.72,.17);
  put('Barrel',x-dir*1.7,z-.22,.68,.86,.66);
  put('Bench_1',X+dir*1.3,z,.74,.71,1.42,0);
  yard(x,z,4,20);flush(q)
 }
 const [lx,lz]=world(-26,28.26),ly=floor(lx,lz),lodge=zone('lodge',lx,lz);
 put('House_1',lx,lz,4.19,4.84,3.77,-.05,ly-.29,{roof:0x376450,Plaster:0xe9ad69,Wood:0x603824,bow:.35});
 beam(lx,ly-.88,lz,3.46,.86,3.04,0x745044);
 for(let j=0;j<5;j++)beam(lx,ly+3.32+j*.279,lz-.5,.49,.271,.51,0x92573e);
 beam(lx,ly+4.7,lz-.5,.68,.14,.67,0x543234);
 for(const side of [-1,1]){
  put('Fence',lx+side*2.7,lz+.12,2.8,.89,.16,PI/2);grove(lx+side*3.2,lz-2.05,3.82,6.32,true);
  lantern(lx+side*.94,ly+.85,lz+1.64)
 }
 put('Bench_1',lx+1.92,lz+2.6,1.54,.85,.67,.59);
 put('Cart',lx-2.4,lz+3.36,1.46,1.68,2.35,.48);
 for(let i=0;i<4;i++)put('WoodLog',lx+2.27,lz-1.21+i*.46,.72,.65,1.42,PI*.49);
 yard(lx,lz,4.8,19);flush(lodge);
 const [ax,az]=world(-36,-65),lake=zone('lake-landing',ax,az);
 for(let i=0;i<20;i++){
  const [x,z]=world(-36,-60.5-i*.409);
  beam(x,.594,z,2.28,.13,.642,i%2?0x965733:0xac6c43,i%2?.015:-.015);
  if(i%5===3)for(const d of [-1,1]){
   prism(x+d*.97,-.86,z,.098,2.22,.098,0x69412e,0,0,7);
   prism(x+d*.97,1.08,z,.127,.106,.127,0xc49863);if(i===18)lantern(x+d*.97,1.35,z)
  }
 }
 const [ix,iz]=world(-38,-76);
 put('Willow_1',ix,iz,5.75,6.9,5.72,.44,floor(ix,iz)-.17);
 put('Barrel',ax-.61,az-.3,.64,.78,.62,.34,.73);put('Crate',ax-.52,az-1.06,.64,.54,.67,.18,.73);
 yard(ix,iz,3.52,30);
 for(let k=0;k<43;k++){
  const x=ix+sin(k*1.81)*(4.3+rand()*2),z=iz+cos(k*1.81)*(5.2+rand()*2);
  if(floor(x,z)>.12)continue;
  prism(x,.152,z,.09+rand()*.21,.018,.155,0x668d49,k,3,7);
  if(k%5===0)put('Flowers',x,z,.41,.17,.4,k,.164,{all:0xff9bbb})
 }
 flush(lake);
 const [fx,fz]=world(-23.8,3),farm=zone('farms',fx,fz);
 for(const [u,v,w,d] of farmLots){
  const [x,z]=world(u,v),plot=new T.Group();plots.push(plot);farm.add(plot);
  for(let i=0;i<5;i++)for(let j=0;j<9;j++){
   const X=x+(i-2)*w/5,Z=z+(j-4)*d*1.6/9,Y=floor(X,Z);
   beam(X,Y-.148,Z,w*.092*2,.21,d*.18,0x885436);
   for(let k=0;k<4;k++){
    const H=.41+rand()*.32,A=X+rand()*.22-.11,B=Z+rand()*.32-.16;
    prism(A,Y,B,.022,H,.021,0x9c9935,i,3,4,.63);
    prism(A,Y+H-.05,B,.073,.265,.074,(k+i)%2?0xe7a735:0xe9c55c,i,3,5,.25,.053)
   }
  }
  for(const s of [-1,1])put('Fence',x+s*w*.56,z,4.87,.65,.107,1.57);
  flush(plot)
 }
 for(let k=0;k<3;k++)put('Hay',fx-2.6,fz-2+k*.95,1.47,1.15,.95,k*.135);
 put('Cart',fx-2.67,fz+1.49,1.33,1.56,2.1,.19);grove(fx-4.8,fz-3.64,4.7,6.6);
 yard(fx,fz,4.6,15);flush(farm);
 const village=zone('workshops',22,37);
 put('Sawmill',11.8,32.13,4.31,3.83,3.38,.29);
 put('MarketStand_1',19.66,46.94,2.91,2.66,1.78,PI-.18);
 for(let k=0;k<4;k++)put('WoodLog',10.7+k*.69,34.02,.62,.48,1.42,.09);
 for(let k=0;k<3;k++)put('Hay',23.89+k*.82,27.2,.86,.82,.84,k*.1);
 for(const x of [18.3,25.9])put('Fence',x,27.27,3.48,.8,.148,.014);
 put('Barrel',30.73,34.84,.77,.89,.76);yard(22,36.8,11.38,29);flush(village);
 const brod=zone('orchard',-29,135);
 for(let k=0;k<5;k++)grove(-32.8-1.6*sin(k),140-k*3.4,3.48,4.21);
 put('Fence',-31,139,3.95,.87,.15,1.5);put('Fence',-30.5,141.26,1.62,.83,.15,.07);
 put('WoodLog',-30.58,140.06,1.18,.79,1.21,.17);
 
 const willow=findSite(-23.5,128.8,1.73,track,.5);
 if(willow)put('Willow_1',...willow,4.73,6.03,4.57,.61);
 yard(-25,138,7.15,27);flush(brod);
 for(const k of ['river','stone']){
  const [,u,v]=stops[k],[x,z]=world(u,v),site=zone(k+'-yard',x,z);
  if(k==='stone'){
   for(let i=0;i<16;i++){
    const a=PI*i/15,X=x+9.26*cos(a),Z=z-11.98-4*sin(a);
    stone(X,floor(X,Z)-.32,Z,1.91,2.75+rand()*3.24,2.54,i%2?0x686078:0x897681,true,!mute.rocks)
   }
   for(const s of [-1,1]){beam(x+s*1.69,floor(x,z)-.35,z-9.57,.14,1.75,.14,0x714523);lantern(x+s*1.69,floor(x,z)+1.4,z-9.57)}
  }
  yard(x,z,10.5,28);flush(site)
 }
 for(const [x,z,r] of [[-25,138,4.2],[-29,131,5.6],[-46,221,5.4],[70,121,5.6],[23,36,6.1]]){yard(x,z,r,14);flush(zone('garden',x,z))}
 const [mx,mz]=world(122,-53),my=floor(mx,mz),estate=zone('manor-gardens',mx,mz);
 if(dracula){for(let i=0;i<32;i++)rand()}else{
 for(const s of [-1,1]){
  const X=mx+1.52*s;
  for(const v of [1,2.85]){
   beam(X,my+.17+v,mz+1.584,.41,.66,.02,0xff784d,0,4)
  }
  lantern(mx+.84*s,my+1.54,mz+1.69,.13);
  put('BirchTree_Dead_1',mx+s*7.25,mz+1.2,3.1,5.83,3.5,s);
  put('BirchTree_Dead_1',mx+s*8.74,mz+8.4,4.2,5.2,3.81,s*1.8);
  for(const z of [mz+4.1,mz+7.61])lantern(mx+s*5.18,my+.29,z,.144);
  for(let k=0;k<5;k++){
   const z=mz+2.56+k*1.52;
   put('Fence',mx+8.15*s,z,1.63,.65,.164,PI/2,my,{Wood:0x574049});
   if(k%2===0)lantern(mx+8.15*s,my+.81,z-.76,.119)
  }
  for(let k=0;k<7;k++){
   const z=mz+3.46+k*.94;
   put('Plant_1',mx+4.41*s,z,.77,.73,.77,k,my,{Green:0x734765});
   if(k%2)put('Flowers',mx+4.41*s,z,.79,.69,.79,k,my+.23,{all:0xb53651})
  }
  for(let k=0;k<4;k++)garland(mx+s*(2.43+.25*k),my+5.15,mz+1.36,1.41+rand()*1.42,0x78324c);
  for(let k=0;k<4;k++)grove(mx+s*(4.85+k*1.48),mz-3.55-rand()*3,4.82,7+rand()*2,true);
  put('Fence',mx+s*6.26,mz+10.06,3.74,.98,.14,.08,my,{Wood:0x4a3645})
 }
 for(let k=0;k<26;k++){
  const a=k*2*PI/26;
  prism(mx+.64*cos(a),my+4.89+.63*sin(a),mz+1.61,.083,.15,.084,0xd3a75d,a);
  if(k%2===0)prism(mx+.46*cos(a),my+4.89+.47*sin(a),mz+1.61,.069,.11,.058,0xff7652,a,4)
 }
 flush(estate);
 }
 const [dx,dz]=world(76,-110),dy=floor(dx,dz),den=zone('cave',dx,dz);
 beam(dx,dy+.012,dz-2.2,2.41,2.49,.12,0x241d2a);
 for(const s of [-1,1]){
  for(let k=0;k<17;k++){
   const r=rand(),X=dx+s*(2.44+r*4.85),Z=dz+3.36-rand()*7.43;
   stone(X,floor(X,Z)-.16,Z,.85+r,1.02+rand()*3.92,1.12+r,k%2?0x574f66:0x766c77,k%4>0)
  }
  put('BirchTree_Dead_1',dx+5.48*s,dz+3.53,3.26,5.46,3.34,s);
  grove(dx+3.3*s,dz-3.94,4.13,7.6,true);
  for(let k=0;k<6;k++)garland(dx+(.6+k*.32)*s,dy+3.44,dz+1.64,.8+rand(),0x3e6042)
 }
 for(let k=0;k<6;k++){
  const X=dx+sin(k*1.86)*.38,Z=dz+2.41+k*.67;
  prism(X,floor(X,Z)+.017,Z,.147,.019,.119,0x554237,0,0,7);
  for(let j=0;j<3;j++)prism(X+.119*(j-1),floor(X,Z)+.021,Z-.167,.048,.017,.065,0x59412f,0,0,6)
 }
 yard(dx,dz,6.8,26);flush(den);
 // Regional compositions complement the same spatial scatter. No changes to
 // road grades, quest boundaries, physical objects or resource availability.
 for(const k of ['ridge','east','west','south','valley','forest','peaks','glade']){
  const [,u,v]=stops[k],[x,z]=world(u,v),g=zone(k,x,z);
  if(['ridge','peaks','east','west'].includes(k)){
   const high=k==='peaks'||k==='ridge',warm=k==='east';
   for(let j=0;j<26;j++){
    const a=j*2.39,X=x+cos(a)*(3.1+rand()*9),Z=z-6.3+sin(a)*(1+rand()*6.63);
    if(track(X,Z)>.16||hypot(X-x,Z-z)<3.15)continue;
    const r=rand(),R=1.02+1.74*r,h=(1.74+r*(high?7.88:warm?3.58:2.64));
    const Y=floor(X,Z);
    stone(X,Y-.61,Z,R,h,R*.91,warm?j%2?0xb15b3b:0xc07d53:high?j%2?0x7d7386:0x706880:0x8e8071,!high&&!warm,!(mute.rocks&&high));
    if(high&&h>5)stone(X-.53*R,Y-.43,Z+.28*R,R*.91,h*.66,R*.75,0x776b7b,false,!(mute.rocks&&high))
   }
   if(warm)put('BirchTree_Dead_1',x-3.18,z-.34,3.21,4.6,3,-.24);
   else for(const s of [-1,1])grove(x+4.51*s,z+1.4,3.88,5.73,true)
  }else{
   const deep=k==='forest';
   for(let j=0;j<(deep?11:4);j++){
    const a=j*2.39,X=x+cos(a)*(3+rand()*5),Z=z-5.31+sin(a)*3.3;
    if(track(X,Z)>.3)continue;
    grove(X,Z,4.1+rand(),(deep?7.3:4.7)+rand()*2.2,deep);
   }
   if(k==='valley')put('Willow_1',x+2.76,z-4.87,5.67,7.43,5.4,.62);
   const flower=k==='south'?0xff844a:k==='valley'?0xd987fa:k==='glade'?0xffdf8a:0x99dbf0;
   for(let j=0;j<50;j++){
    const a=j*2.39,r=1.83+rand()*6,X=x+cos(a)*r,Z=z+sin(a)*r;
    if(track(X,Z)>.28)continue;
    put('Flowers',X,Z,.61,.41+rand()*.44,.65,a,floor(X,Z)-.05,{all:flower})
   }
  }
  yard(x,z,5,21);flush(g)
 }
 for(const group of crowns.values())trees.cluster(group);
 return (s,eye)=>{
  let visible=0;const sites=[];
  for(const q of groups){q.g.visible=!(shrine266&&q.key==='ruins')&&hypot(q.x-eye.position.x,q.z-eye.position.z)<78;if(q.g.visible)visible++;sites.push({key:q.key,visible:q.g.visible})}
  const farms=max(0,min(plots.length,Math.floor(s.farms)||0));
  plots.forEach((g,i)=>g.visible=i<farms);
  return {visible,farms,sites};
 }
}
