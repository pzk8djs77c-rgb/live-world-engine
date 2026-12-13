import {brush,wood,oak,gold,cream,iron} from './brush.js';
import {seeded} from '../paint.js';
const {sin,cos,PI}=Math;
const brass=0xcb7734, peacock=0x187577, tile=0xb33629,slate=0x334964;
export function landmark(root,paint,floor,region){
 const {put:p,beam,tri,finish}=brush(root,paint);
 const x=0,z=-6.93,y=floor(x,z),front=[PI/2,0,0];
 function lantern(x,y,z){
   p('log',iron,x,y,z,.135,.076,.135);p('log',0xffb343,x,y-.161,z,.095,.257,.095,4);
   p('log',iron,x,y-.31,z,.108,.061,.108);
 }
 function spire(x,h,z,r,c){
   for(let i=0;i<4;i++){
    const s=r*(1-i*.20);
    p('spire',c,x,h+r*(.67+i*.42),z,s,r*1.38,s,5,[0,.39,0]);
    p('drum',i===0?wood:brass,x,h+r*i*.42,z,s,.078,s,0,[0,.39,0]);
   }
   p('log',brass,x,h+2.7*r,z,.042,1.05*r,.042);
   p('rock',gold,x,h+2.63*r,z,.128,.143,.128);
   tri([x,h+3.1*r,z],[x,h+2.82*r,z],[x+.82*r,h+2.98*r,z+.05],tile,7);
 }
 let rotor;
 if(region===1){
   // Clock lodge, projecting belfry and an enamel dial with twelve markers.
   p('box',cream,x,y+1.91,z,1.89,4.24,1.9);
   for(const a of [-1,1])for(const b of [-1,1]){
     p('box',wood,a*.912,y+2,z+b*.92,.17,4.32,.17);
     beam([a*.87,y+1.43,z+b],[a*.12,y+2.36,z+b],.11);
     beam([a*.86,y+1.34,z+b*.94],[a*1.24,y+2.48,z+b*1.16],.14);
   }
   for(const h of [.07,.24,1.26,2.38,2.55,4.11])p('box',h===2.55?brass:wood,0,y+h,z,h>2?2.45:2.08,.14,h>2?2.45:2.08);
   p('box',0x542a20,0,y+.61,z+.96,.65,1.23,.13);
   for(const a of [-1,1]){
     p('box',wood,a*.57,y+1.87,z+1,.37,.74,.1);
     p('box',0xffcb70,a*.57,y+1.88,z+1.06,.231,.59,.045,4);
     lantern(a*.8,y+1.18,z+1.16);
   }
   for(let i=0;i<4;i++){
    const a=PI*.5*i,u=sin(a),v=cos(a),rot=[PI/2,a,0,'YXZ'];
    for(const [t,r,c] of [[1.03,.788,wood],[1.113,.708,gold],[1.16,.644,0xffedb2]]){
      p('drum',c,t*u,y+3.34,z+t*v,r,.098,r,t===1.16?4:0,rot);
    }
    const at=(b,r)=>[1.23*u+sin(b)*v*r,y+3.34+cos(b)*r,z+1.23*v-sin(b)*u*r];
    for(let n=0;n<12;n++)beam(at(n*PI/6,.472),at(n*PI/6,.596),.044,iron);
    beam(at(0,0),at(-1.09,.34),.074,iron);beam(at(0,0),at(.68,.46),.055,iron);
   }
   spire(0,y+4.18,z,1.52,peacock);
 }else if(region===2){
   p('mill',0xffd69a,0,y+1.89,z,1.48,4.35,1.48);
   for(const h of [.19,1.09,2.46,3.8,4.08]){
     const r=1.56-.112*h;p('drum',h===3.8?tile:wood,0,y+h,z,r,.14,r);
   }
   for(let i=0;i<12;i++){
     const a=i*PI/6,u=sin(a),v=cos(a);
     beam([u*1.46,y+.09,z+v*1.46],[u,y+4.1,z+v],.093);
     if(i%2)p('box',0xf3b24d,u*1.21,y+2,z+v*1.21,.35,.57,.15,4,[0,a,0]);
   }
   p('spire',tile,0,y+4.74,z,1.55,1.65,1.55,5);
   const vane=brush(root,paint);
   for(let i=0;i<4;i++){
     const a=i*PI/2,at=(r,w)=>[sin(a)*r+cos(a)*w,cos(a)*r-sin(a)*w,0];
     vane.beam(at(.12,0),at(3.21,0),.108,wood);
     vane.beam(at(.97,.42),at(3.21,.56),.05,wood);
     for(let j=0;j<7;j++){
      const lo=.95+j*.321,h=lo+.326,u=.42+j*.02,c=j===5?tile:cream;
      vane.tri(at(lo,.021),at(h,.021),at(h,u),c,0,1.45);
      vane.tri(at(lo,.021),at(lo,u),at(h,u),c,0,1.45);
      vane.beam(at(lo,0),at(lo,u),.035,oak);
     }
   }
   vane.put('drum',brass,0,0,0,.26,.4,.26,0,front);
   rotor=vane.finish();rotor.position.set(0,y+3.31,z+1.68);
 }else{
   const rock=[0x868092,0xaea5a0,0x88868a,0xb4a995];
   for(const a of [-1,1]){
     const u=1.96*a;
     p('drum',0x898696,u,y+1.62,z,1.02,3.86,1.02);
     for(let j=0;j<8;j++){
       p('drum',rock[j%4],u,y+j*.443,z,1.072,.409,1.072);
       if(j%2)p('box',iron,u,y+.34*j,z+1.06,.158,.52,.06);
     }
     p('drum',wood,u,y+3.29,z,1.21,.26,1.21);
     p('drum',cream,u,y+3.89,z,1.08,.91,1.08);
     for(let i=0;i<8;i++){
       const b=i*PI/4;
       p('box',wood,u+sin(b)*1.05,y+3.89,z+cos(b)*1.05,.14,1.02,.16,0,[0,b,0]);
     }
     spire(u,y+4.33,z,1.42,slate);
     lantern(u,y+2.18,z+1.24);
   }
   p('box',0x918c89,0,y+2.37,z,3.6,.69,1.61);
   for(let i=-3;i<=3;i++)p('box',0xaba6a0,i*.496,y+2.91,z,.306,.56,1.6);
   for(let i=0;i<11;i++){
    const a=(i-5)*.298;
    p('box',rock[i%4],sin(a)*1.11,y+1.14+cos(a)*1.11,z,.34,.36,1.87,0,[0,0,-a]);
   }
   p('box',0x9d2935,0,y+2.56,z+.965,.61,.94,.06);
   p('box',gold,0,y+2.57,z+1.01,.26,.26,.025,0,[0,0,.785]);
 }
 const tower=finish();
 return {tower,rotor};
}
export function courtyard(root,paint,floor,region){
 const {put:p,tri,beam,finish}=brush(root,paint);
 const rnd=seeded(109*region),accents=[[tile,gold,peacock],[0xf47d31,cream,0xbb2744],[0x2d6187,gold,0x912544]][region-1];
 function strand(a,b,count){
   function point(t){return [0,1,2].map(k=>a[k]+(b[k]-a[k])*t-(k===1?.4*sin(t*PI):0))}
   for(let j=0;j<count;j++){
     const start=point(j/count),end=point((j+1)/count),q=point((j+.46)/count);
     beam(start,end,.014,wood);
     q[1]-=.26+.047*sin(j);
     tri(point((j+.12)/count),point((j+.82)/count),q,accents[j%3],7,1.32);
   }
 }
 const h=floor(0,0);
 strand([-1.26,h+2.54,-1],[1.14,h+2.49,-1.27],8);
 strand([-4.39,h+2.05,4.02],[-.47,h+1.81,5.25],10);
 for(const [x,z,height] of [[-4.39,4.02,2.1],[-.47,5.25,1.88],[3.55,1.16,1.67],[-3.66,-.81,1.6],[5.98,2.47,1.7],[-.86,-4.76,1.95]]){
   const y=floor(x,z);
   p('box',wood,x,y+height/2,z,.085,height,.085);
   p('log',iron,x,y+height+.07,z,.135,.14,.135);
   p('log',0xffb336,x,y+height+.25,z,.108,.26,.108,4);
   p('spire',iron,x,y+height+.46,z,.212,.211,.212);
   p('bud',gold,x,y+height+.592,z,.048,.094,.048);
 }
 for(const [x,z] of [[-3.75,3.3],[1.54,2.23],[2.98,2.05],[-2.8,4.85],[3.94,-2.62],[3.81,-2.07],[-5.28,2.34]]){
   if(region===2&&x>0&&z>0)continue;
   const y=floor(x,z);
   p('log',oak,x,y+.226,z,.213,.48,.213);
   for(const t of [.09,.375])p('log',iron,x,y+t,z,.225,.042,.225);
   p('log',0xd0904d,x,y+.471,z,.182,.026,.182);
 }
 for(let j=0;j<8;j++){
   const x=-5.74-(j%3)*.255,z=1.96;
   p('log',j%3?wood:oak,x,floor(x,z)+.13+.204*Math.floor(j/3),z,.134,1.33,.134,0,[PI*.5,0,0]);
   p('log',cream,x,floor(x,z)+.13+.204*Math.floor(j/3),z+.674,.096,.014,.096,0,[PI*.5,0,0]);
 }
 for(let a=0;a<3;a++){
   const x=-1.98+a*.52,z=5.28,y=floor(x,z);
   p('box',oak,x,y+.49,z,.55,.31,.52);
   for(let i=0;i<16;i++)p('bud',[0xff4a21,0xf5bd23,0xa9d330][a],x+(rnd()-.5)*.47,y+.64+rnd()*.113,z+(rnd()-.5)*.46,.079,.081,.077,6);
 }
 // Joinery racks in the forest, a striped bakery counter in the valley,
 // retaining walls and a small masonry yard around the eastern gateway.
 if(region===1){
   for(const z of [-1.52,1.52])p('box',wood,5.95,h+.81,z,.12,1.72,.12);
   for(let j=0;j<4;j++){
     const x=5.81+.096*j;
     p('box',j%2?oak:wood,x,h+1.79-.052*j,0,.148,.085,3.54,0,[0,0,-.37]);
   }
   for(let j=0;j<8;j++)p('box',j%2?oak:wood,6.32+j%2*.25,h+.058+Math.floor(j/2)*.116,0,.245,.11,3.03);
 }else if(region===2){
   for(let i=0;i<6;i++){
     p('flared',i%2?brass:oak,1.99+i%2*.39,h+.228,5.76-Math.floor(i/2)*.413,.206,.45,.206);
     p('rock',0xf3cb6a,1.99+i%2*.39,h+.476,5.76-Math.floor(i/2)*.413,.19,.16,.19,6);
   }
   for(const x of [-3.88,3.88]){
     for(let j=0;j<4;j++){
       p('log',0xc99133,x,h+.414,-4.76+.377*j,.216,.79,.216,6);
       p('log',wood,x,h+.484,-4.76+.377*j,.221,.115,.221);
     }
   }
 }else{
   for(let a of [-1,1])for(let n=0;n<6;n++){
     const x=a*(3.28+.58*n),z=-6.16+.2*n;
     for(let j=0;j<(n%2?3:4);j++){
       p('box',[0x8c8996,0xb8a797,0x948c96][(n+j)%3],x,h+.33*j+.12,z,.563,.309,.72,0,[0,-.24*a,0]);
     }
   }
   for(let j=0;j<9;j++)p('block',j%2?0x978c88:0x685e67,6.26+.26*sin(j),h+.12+.04*j,-1.7+.44*j,.33,.32,.5,0,[0,j,.16]);
 }
 for(let i=0;i<54;i++){
   const x=(rnd()-.5)*10,z=.38*sin(x*.93)+(i%2?.31:-.31)+rnd()*.21;
   p('rock',i%3?0xc99c73:0xffd69d,x,floor(x,z)+.002,z,.046+rnd()*.105,.028,.056+rnd()*.074,0,[0,i,0]);
 }
 return finish();
}
