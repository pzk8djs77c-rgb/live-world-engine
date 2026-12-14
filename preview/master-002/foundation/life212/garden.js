import {brush,wood,oak,cream,gold} from '../valley170/brush.js';
import {seeded} from '../paint.js';
const {sin,cos,hypot,PI,abs}=Math;
// Irregular canopy clusters and several heights of understorey. The habitat
// is generated once. Vegetation uses reversible season weights in brush.js.
export function garden(root,paint,floor,region){
 const rnd=seeded(717+region),shadows=[],trunks=[];
 const {put,tri,beam,finish}=brush(root,paint);
 const pick=list=>list[Math.floor(rnd()*list.length)];
 const shades=[0x88af32,0x538935,0xa0bc38,0x478746,0x347351,0x799729];
 function tree(x,z,h,fir=false,orchard=false){
  const y=floor(x,z),r=h*(fir?.24:.318);
  shadows.push([x,z,r*1.14]);
  trunks.push({min:[x-.046*h-.18,y-.1,z-.046*h-.18],max:[x+.046*h+.18,y+.75*h+.18,z+.046*h+.18]});
  put('twig',wood,x,y+.31*h,z,.046*h,.74*h,.046*h,0,[.01,0,rnd()*.16-.08]);
  if(fir){
    for(let i=0;i<4;i++){
      const s=(1-i*.173)*r;
      put('fir',[0x174d45,0x22654e,0x397d50,0x579447][i],x,y+h*(.33+.162*i),z,s,h*(.45-.023*i),s,3,[0,i*1.68,0]);
    }
    return;
  }
  const tone=pick(shades),kind=orchard?8:1;
  for(let j=0;j<7;j++){
    const a=2.4*j+h,u=x+sin(a)*r*(j?.63:.05),v=z+cos(a)*r*(j?.63:0);
    const top=y+h*(j?.6+rnd()*.19:.86),s=r*(j?.5+rnd()*.23:.72);
    if(j&&j%2)beam([x,y+.32*h,z],[u,top,v],.048*h,wood);
    put('block',j%3?tone:0x8cbc35,u,top,v,s,s*.94,s,kind,[0,a,.13]);
    for(let k=0;k<14;k++){
      const b=k*2.39,x1=u+.84*s*cos(b),z1=v+s*.81*sin(b),y1=top+s*(.06+rnd()*.74);
      const t=s*(.11+rnd()*.2);
      const chip=orchard&&k%3===0?0xffbe5b:k%3?0xb2d236:0x6bb840;
      tri([x1-t,y1,z1],[x1+t,y1+.05,z1-.07],[x1+.12*s,y1+t*1.7,z1+.08],chip,kind,1.02);
      if(orchard&&k===1)put('bud',0xe55c29,x1,y1-.19,z1,.09,.11,.095,6);
    }
  }
 }
 for(const [x,z,h] of [[-5,-5.24,3.55],[4.51,-4.63,3.37],[-7.95,4.7,3.12],[4.9,4.85,2.77],[-8.75,-1.62,3.1],[7.34,-3.04,3.98]]){
   tree(x,z,h,false,true);
 }
 // Preserve the south-facing camera and east workshop sight lines.
 for(let i=0;i<43;i++){
   const a=i/43*PI*1.57-2.46,r=8.3+rnd()*6.1;
   const x=r*sin(a),z=-r*cos(a);
   if(abs(x)<2.78&&z>-10||x>4.5&&abs(z-(x-4)*.43)<3.15)continue;
   tree(x< -4&&z>0&&z<10?x-4:x,z,2.8+rnd()*3.92,region===3?i%4!==0:region===2?i%4===0:i%3===0,i%9===1);
 }
 for(let j=0;j<40;j++){
   const a=rnd()*PI*2,r=(cos(a)>.85?11:7.8)+rnd()*4.6,x=sin(a)*r,z=cos(a)*r;
   const s=(.11+rnd()**2*.96)*(region===3?1.57:.8);
   put('block',pick([0x706878,0x767380,0xafa38c]),x,floor(x,z)-.1,z,s,s*(.57+rnd()*.55),s*.75,0,[rnd()*.47,a,.21]);
 }
 const canopy=finish();
 const close=brush(root,paint),p=close.put;
 function flowers(x,y,z,r){
   for(let j=0;j<7;j++){
    const a=j*2.4,t=r*(.33+rnd()*.44),u=x+r*.55*cos(a),v=z+r*.6*sin(a);
    p('rock',j%2?0x467c32:0x779529,u,y+t*.49,v,t,t,t*.78,1);
    for(let k=0;k<3;k++){
      const f=.047+rnd()*.042;
      p('bud',pick([0xffc241,0xff724e,0xfffadb,0xffb5c2]),u+f*k*.9,y+t*1.42+f*rnd(),v+f*sin(k*2),f,f*1.12,f,0);
    }
   }
 }
 for(const [x,z] of [[-3.63,-1.23],[-3.72,1.34],[3.91,-1.41],[3.3,1.72],[-3.38,3.79],[1.81,3.22],[-2.65,-4],[2.99,-4.11],[4.2,3.75],[-4.3,4.6],[-1.95,4.12],[.92,5.75],[-5.74,-3.71],[5.41,-2.62],[-.98,-3.49]]){
   if(region===2&&x>0&&z>0)continue;
   flowers(x,floor(x,z),z,.43);shadows.push([x,z,.56]);
 }
 // Raised kitchen gardens with staggered greens and squash.
 for(const side of [-1,1])for(let row=0;row<2;row++){
   const x=side*1.94,z=-4.5-row*.84,y=floor(x,z);
   p('box',0x56372a,x,y+.107,z,2.16,.22,.71);
   for(const a of [-1,1])p('box',oak,x,y+.22,z+a*.34,2.2,.093,.069);
   for(let i=0;i<8;i++){
     const u=x-.93+i*.266,t=.116+rnd()*.052;
     p('rock',row?0x579539:0xb1bd2a,u,y+.31,z,t,.142,t,1);
     if(i%2===1)p('rock',0xf48628,u,y+.37,z+.113,.114,.096,.105,6);
     for(const a of [-1,1])close.tri([u-.088,y+.25,z],[u+.085,y+.28,z],[u+a*.21,y+.57,z+.102],0x87b21e);
   }
 }
 // Meadow clumps with an open centre, wheat crofts outside the fences.
 for(let j=0;j<780;j++){
    const a=j*2.4,r=3.45+rnd()*8.65,x=r*sin(a),z=r*cos(a);
    if(abs(z)<.91||abs(x)<.87||abs(x)<3.96&&abs(z)<3.8||z<0&&abs(x)<3.58&&z>-6)continue;
    const wheat=abs(x)>6.16&&abs(x)<10.4&&abs(z)<5.4&&(region===2||region===1&&x<0);
    const y=floor(x,z),tint=wheat?gold:pick(shades);
    const thick=.104+rnd()*.16;
    for(let k=0;k<(wheat?14:7);k++){
      const u=x+rnd()*.56-.28,v=z+rnd()*.6-.3,h=(wheat?.37:thick)*(.51+rnd()),w=wheat?.042:.049;
      close.tri([u-w,y-.06,v],[u+w,y-.06,v+.045],[u+.15*cos(k),y+h,v+.12*sin(k)],tint,wheat?6:2);
      if(wheat)close.tri([u-w,y+h*.68,v],[u+w,y+h*.78,v+.045],[u+.04,y+h+.19,v+.07],0xffda6d,6);
      if(!wheat&&j%5===1&&k%3===1)p('bud',pick([0xffe6d3,0xff9f37,0x9b86ec,0xffc8cc]),u+.15*cos(k),y+h,v+.12*sin(k),.056,.059,.046,2);
    }
 }
 for(const x of [-4,4])for(let i=0;i<8;i++){
    const z=(i<4?-1:1)*(1.27+(i%4)*1.13),y=floor(x,z);
    p('box',wood,x,y+.27,z,.096,.58,.094);
    if(i%4!==3)for(const h of [.19,.4])p('box',oak,x,y+h,z+Math.sign(z)*.56,.071,.089,1.18);
 }
 const meadow=close.finish();
 return {shadows,canopy,meadow,trunks};
}
